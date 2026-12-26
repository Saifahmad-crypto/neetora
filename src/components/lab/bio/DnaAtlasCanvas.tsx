import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  getBioAtlasPalette,
  type BioAtlasPalette,
} from '../../../data/biology/bioAtlasTheme'
import {
  DNA_BASE_PAIRS,
  DNA_CODONS,
  DNA_PARTS,
  type DnaTab,
} from '../../../data/biology/dnaData'
import {
  FpsQualityGuard,
  attachVisibilityPause,
  getToonGradientMap,
  type LabStyle,
} from '../labTheme'
import {
  configureStudioRenderer,
  createStudioEnvironment,
  detectStudioProfile,
  type StudioProfile,
} from '../studioSetup'

export interface LeaderAnchor {
  id: string // dnaPartId
  label: string
  x: number // px inside container
  y: number
  labelX: number
  labelY: number
  side: 'left' | 'right'
  visible: boolean
}

interface DnaAtlasCanvasProps {
  tab: DnaTab
  step: number
  playing: boolean
  speedMul: 0.5 | 1 | 1.5
  labStyle: LabStyle
  isDark: boolean
  selectedPartId: string | null
  resetTrigger: number
  onSelectPart: (partId: string | null) => void
  onAnchorsUpdate: (anchors: LeaderAnchor[]) => void
}

interface RawAnchor {
  partId: string
  label: string
  worldPos: THREE.Vector3
  side: 'left' | 'right'
  offsetY: number
}

const GROOVE_OFFSET = (144 * Math.PI) / 180
const DEFAULT_CAM_DIR = new THREE.Vector3(0.24, 0.14, 0.96).normalize()

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const c = document.createElement('canvas')
    return Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

function makeBioMaterial(
  hex: string,
  palette: BioAtlasPalette,
  opts: { opacity?: number; translucent?: boolean; roughness?: number } = {},
): THREE.Material {
  const translucent = opts.translucent ?? false
  const opacity = opts.opacity ?? 1

  if (palette.style === 'cartoon') {
    return new THREE.MeshToonMaterial({
      color: hex,
      gradientMap: getToonGradientMap(),
      transparent: true,
      opacity: translucent ? Math.min(0.68, opacity) : 1,
      depthWrite: !translucent,
    })
  }

  if (palette.style === 'neon') {
    // Fluorescence microscope fluorophore shader feel (translucent emissive glow)
    return new THREE.MeshPhysicalMaterial({
      color: hex,
      emissive: hex,
      emissiveIntensity: translucent ? 0.55 : 0.72,
      roughness: 0.28,
      metalness: 0.05,
      transparent: true,
      opacity: translucent ? Math.max(0.32, opacity) : 0.92,
      depthWrite: !translucent,
    })
  }

  // Realistic — soft translucent organic tissue
  return new THREE.MeshPhysicalMaterial({
    color: hex,
    roughness: opts.roughness ?? (translucent ? 0.32 : 0.42),
    metalness: 0.0,
    clearcoat: 0.28,
    clearcoatRoughness: 0.42,
    transparent: true,
    opacity: translucent ? opacity : 0.96,
    envMapIntensity: 0.55,
    depthWrite: !translucent,
  })
}

function addOutlineIfCartoon(mesh: THREE.Mesh, palette: BioAtlasPalette, scale = 1.07) {
  if (palette.style !== 'cartoon') return
  const outMat = new THREE.MeshBasicMaterial({
    color: palette.isDarkField ? '#0B120F' : '#26332D',
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.9,
  })
  const out = new THREE.Mesh(mesh.geometry, outMat)
  out.scale.setScalar(scale)
  out.userData.isOutline = true
  mesh.add(out)
}

function clearGroup(group: THREE.Group): void {
  const mats = new Set<THREE.Material>()
  const geos = new Set<THREE.BufferGeometry>()
  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (mesh.geometry) geos.add(mesh.geometry)
    if (mesh.material) {
      const m = mesh.material as THREE.Material
      mats.add(m)
    }
  })
  while (group.children.length > 0) group.remove(group.children[0])
  geos.forEach((g) => g.dispose())
  mats.forEach((m) => m.dispose())
}

function addTube(
  parent: THREE.Group,
  pts: THREE.Vector3[],
  radius: number,
  mat: THREE.Material,
  palette: BioAtlasPalette,
  partId: string,
  radialSegs = 18,
) {
  const curve = new THREE.CatmullRomCurve3(pts)
  const geo = new THREE.TubeGeometry(curve, Math.max(48, pts.length * 6), radius, radialSegs, false)
  const mesh = new THREE.Mesh(geo, mat)
  mesh.userData.dnaPartId = partId
  mesh.userData.baseOpacity = mat.opacity
  addOutlineIfCartoon(mesh, palette, 1.09)
  parent.add(mesh)
  return mesh
}

function addRod(
  parent: THREE.Group,
  a: THREE.Vector3,
  b: THREE.Vector3,
  radius: number,
  mat: THREE.Material,
  palette: BioAtlasPalette,
  partId: string,
) {
  const diff = new THREE.Vector3().subVectors(b, a)
  const len = Math.max(0.02, diff.length())
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 14), mat)
  mesh.position.copy(a).addScaledVector(diff, 0.5)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize())
  mesh.userData.dnaPartId = partId
  mesh.userData.baseOpacity = mat.opacity
  addOutlineIfCartoon(mesh, palette, 1.1)
  parent.add(mesh)
}

function createSugarGeometry(radius = 0.135, depth = 0.05): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2
    const x = Math.cos(a) * radius
    const y = Math.sin(a) * radius
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  shape.closePath()
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.016,
    bevelThickness: 0.016,
  })
  geo.center()
  return geo
}

function addBaseBar(
  parent: THREE.Group,
  from: THREE.Vector3,
  to: THREE.Vector3,
  base: 'A' | 'T' | 'G' | 'C',
  palette: BioAtlasPalette,
  segW: number,
) {
  const hex =
    base === 'A' ? palette.baseA : base === 'T' ? palette.baseT : base === 'G' ? palette.baseG : palette.baseC
  const mat = makeBioMaterial(hex, palette, { opacity: 0.94, roughness: 0.36 })
  const diff = new THREE.Vector3().subVectors(to, from)
  const len = Math.max(0.08, diff.length())
  const purine = base === 'A' || base === 'G'

  const g = new THREE.Group()
  g.position.copy(from).addScaledVector(diff, 0.5)
  g.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), diff.clone().normalize())

  const capR = purine ? 0.086 : 0.076
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(capR, Math.max(0.04, len - capR * 1.5), 6, Math.min(16, segW)),
    mat,
  )
  body.rotation.z = Math.PI / 2
  body.scale.set(1, 1, 0.62)
  body.userData.dnaPartId = `base${base}`
  body.userData.baseOpacity = mat.opacity
  addOutlineIfCartoon(body, palette, 1.08)
  g.add(body)

  if (purine) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.068, 6), mat)
    ring.rotation.x = Math.PI / 2
    ring.position.x = -len * 0.16
    ring.userData.dnaPartId = `base${base}`
    ring.userData.baseOpacity = mat.opacity
    addOutlineIfCartoon(ring, palette, 1.08)
    g.add(ring)
  }

  parent.add(g)
}

function buildDnaAtlasScene(
  group: THREE.Group,
  tab: DnaTab,
  step: number,
  palette: BioAtlasPalette,
  profile: StudioProfile,
): RawAnchor[] {
  const anchors: RawAnchor[] = []

  if (tab === 'structure') {
    const count = 14
    const pitch = 3.7
    const dy = pitch / 10
    const radius = 1.04
    const y0 = -((count - 1) * dy) * 0.5

    const s1Pts: THREE.Vector3[] = []
    const s2Pts: THREE.Vector3[] = []
    const bbAMat = makeBioMaterial(palette.backboneA, palette, { opacity: 0.92 })
    const bbBMat = makeBioMaterial(palette.backboneB, palette, { opacity: 0.92 })
    const phosMat = makeBioMaterial(palette.phosphate, palette, { opacity: 0.96, roughness: 0.3 })
    const sugarMat = makeBioMaterial(palette.sugar, palette, { opacity: 0.94, roughness: 0.4 })
    const hbMat = makeBioMaterial(palette.hbond, palette, { translucent: true, opacity: 0.72 })

    const phosGeo = new THREE.SphereGeometry(0.125, Math.min(20, profile.sphereSegW), Math.min(14, profile.sphereSegH))
    const sugarGeo = createSugarGeometry(0.13, 0.048)
    const hbGeo = new THREE.SphereGeometry(0.036, 10, 8)

    for (let i = 0; i < count; i++) {
      const theta = (i * 2 * Math.PI) / 10
      const y = y0 + i * dy
      const p1 = new THREE.Vector3(Math.cos(theta) * radius, y, Math.sin(theta) * radius)
      const p2 = new THREE.Vector3(
        Math.cos(theta + GROOVE_OFFSET) * radius,
        y,
        Math.sin(theta + GROOVE_OFFSET) * radius,
      )
      s1Pts.push(p1)
      s2Pts.push(p2)

      const ph1 = new THREE.Mesh(phosGeo, phosMat)
      ph1.position.copy(p1)
      ph1.userData.dnaPartId = 'phosphate'
      ph1.userData.baseOpacity = phosMat.opacity
      addOutlineIfCartoon(ph1, palette, 1.09)
      group.add(ph1)

      const ph2 = new THREE.Mesh(phosGeo, phosMat)
      ph2.position.copy(p2)
      ph2.userData.dnaPartId = 'phosphate'
      ph2.userData.baseOpacity = phosMat.opacity
      addOutlineIfCartoon(ph2, palette, 1.09)
      group.add(ph2)

      const dir = new THREE.Vector3().subVectors(p2, p1).normalize()
      const sg1Pos = p1.clone().addScaledVector(dir, 0.24)
      const sg2Pos = p2.clone().addScaledVector(dir, -0.24)

      const sg1 = new THREE.Mesh(sugarGeo, sugarMat)
      sg1.position.copy(sg1Pos)
      sg1.lookAt(p2)
      sg1.userData.dnaPartId = 'sugar'
      sg1.userData.baseOpacity = sugarMat.opacity
      addOutlineIfCartoon(sg1, palette, 1.08)
      group.add(sg1)

      const sg2 = new THREE.Mesh(sugarGeo, sugarMat)
      sg2.position.copy(sg2Pos)
      sg2.lookAt(p1)
      sg2.userData.dnaPartId = 'sugar'
      sg2.userData.baseOpacity = sugarMat.opacity
      addOutlineIfCartoon(sg2, palette, 1.08)
      group.add(sg2)

      if (i === 9) {
        anchors.push({ partId: 'phosphate', label: 'Phosphate', worldPos: p1.clone(), side: 'right', offsetY: -12 })
      }
      if (i === 5) {
        anchors.push({ partId: 'sugar', label: 'Deoxyribose', worldPos: sg2Pos.clone(), side: 'left', offsetY: 16 })
      }

      if (step >= 1) {
        const bp = DNA_BASE_PAIRS[i % DNA_BASE_PAIRS.length]
        const span = sg1Pos.distanceTo(sg2Pos)
        const leftR = bp.left === 'A' || bp.left === 'G' ? 0.48 : 0.34
        const rightR = bp.right === 'A' || bp.right === 'G' ? 0.48 : 0.34
        const leftEnd = sg1Pos.clone().addScaledVector(dir, span * leftR)
        const rightEnd = sg2Pos.clone().addScaledVector(dir, -span * rightR)

        addBaseBar(group, sg1Pos, leftEnd, bp.left, palette, profile.sphereSegW)
        addBaseBar(group, sg2Pos, rightEnd, bp.right, palette, profile.sphereSegW)

        const hPart = bp.hBonds === 2 ? 'hbond2' : 'hbond3'
        const hMid = new THREE.Vector3().addVectors(leftEnd, rightEnd).multiplyScalar(0.5)
        const offs = bp.hBonds === 2 ? [-0.055, 0.055] : [-0.085, 0, 0.085]
        offs.forEach((o) => {
          const d = new THREE.Mesh(hbGeo, hbMat)
          d.position.copy(hMid).add(new THREE.Vector3(0, o, 0))
          d.userData.dnaPartId = hPart
          d.userData.baseOpacity = hbMat.opacity
          group.add(d)
        })

        if (i === 6) {
          anchors.push({
            partId: hPart,
            label: bp.hBonds === 2 ? 'A=T · 2 H-bonds' : 'G≡C · 3 H-bonds',
            worldPos: hMid.clone(),
            side: 'right',
            offsetY: 18,
          })
        }
        if (i === 10) {
          anchors.push({
            partId: `base${bp.left}`,
            label: bp.left === 'A' ? 'Adenine (A)' : bp.left === 'G' ? 'Guanine (G)' : bp.left === 'T' ? 'Thymine (T)' : 'Cytosine (C)',
            worldPos: sg1Pos.clone().lerp(leftEnd, 0.5),
            side: 'left',
            offsetY: -10,
          })
        }
      }
    }

    addTube(group, s1Pts, 0.072, bbAMat, palette, 'backbone')
    addTube(group, s2Pts, 0.072, bbBMat, palette, 'backbone')
    anchors.push({
      partId: 'backbone',
      label: '5′ → 3′ Backbone',
      worldPos: s1Pts[2].clone(),
      side: 'left',
      offsetY: 22,
    })

    if (step >= 2) {
      const brMat = makeBioMaterial(palette.phosphate, palette, { opacity: 0.78 })
      const bx = 1.65
      const bTop = y0 + 10 * dy
      addRod(group, new THREE.Vector3(bx, y0, 0), new THREE.Vector3(bx, bTop, 0), 0.016, brMat, palette, 'backbone')
      addRod(group, new THREE.Vector3(bx - 0.14, y0, 0), new THREE.Vector3(bx + 0.14, y0, 0), 0.016, brMat, palette, 'backbone')
      addRod(group, new THREE.Vector3(bx - 0.14, bTop, 0), new THREE.Vector3(bx + 0.14, bTop, 0), 0.016, brMat, palette, 'backbone')
      anchors.push({
        partId: 'backbone',
        label: 'Pitch 3.4 nm (10 bp)',
        worldPos: new THREE.Vector3(bx, (y0 + bTop) * 0.5, 0),
        side: 'right',
        offsetY: 0,
      })
    }
    return anchors
  }

  if (tab === 'replication') {
    const parentMat = makeBioMaterial(palette.backboneA, palette, { opacity: 0.92 })
    const newMat = makeBioMaterial(palette.rna, palette, { opacity: 0.95 })
    const primerMat = makeBioMaterial(palette.primer, palette)
    const heliMat = makeBioMaterial(palette.enzyme, palette, { opacity: 0.92 })
    const polMat = makeBioMaterial(palette.polymerase, palette, { opacity: 0.94 })
    const ligMat = makeBioMaterial(palette.ligase, palette)

    const trunkA: THREE.Vector3[] = []
    const trunkB: THREE.Vector3[] = []
    for (let i = 0; i <= 16; i++) {
      const t = i / 16
      const x = -3.0 + t * 2.45
      const a = t * Math.PI * 2.1
      const p1 = new THREE.Vector3(x, Math.sin(a) * 0.36, Math.cos(a) * 0.36)
      const p2 = new THREE.Vector3(x, Math.sin(a + GROOVE_OFFSET) * 0.36, Math.cos(a + GROOVE_OFFSET) * 0.36)
      trunkA.push(p1)
      trunkB.push(p2)
    }
    addTube(group, trunkA, 0.078, parentMat, palette, 'backbone')
    addTube(group, trunkB, 0.078, parentMat, palette, 'backbone')

    const forkTop: THREE.Vector3[] = []
    const forkBot: THREE.Vector3[] = []
    const spread = step >= 5 ? 1.25 : 1.05
    for (let i = 0; i <= 14; i++) {
      const t = i / 14
      const x = -0.55 + t * 3.45
      const yOff = 0.22 + Math.pow(t, 0.85) * spread
      forkTop.push(new THREE.Vector3(x, yOff, 0))
      forkBot.push(new THREE.Vector3(x, -yOff, 0))
    }
    addTube(group, forkTop, 0.078, parentMat, palette, 'backbone')
    addTube(group, forkBot, 0.078, parentMat, palette, 'backbone')

    // Hexameric Helicase
    const heliGroup = new THREE.Group()
    heliGroup.position.set(-0.52, 0, 0)
    heliGroup.rotation.y = Math.PI / 2
    const subGeo = new THREE.SphereGeometry(0.19, 18, 14)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      const s = new THREE.Mesh(subGeo, heliMat)
      s.position.set(Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0)
      s.userData.dnaPartId = 'helicase'
      s.userData.baseOpacity = heliMat.opacity
      addOutlineIfCartoon(s, palette, 1.08)
      heliGroup.add(s)
    }
    group.add(heliGroup)
    anchors.push({ partId: 'helicase', label: 'Helicase', worldPos: new THREE.Vector3(-0.52, 0.45, 0), side: 'left', offsetY: -18 })

    if (step >= 1) {
      const p1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 6, 12), primerMat)
      p1.rotation.z = Math.PI / 2 - 0.3
      p1.position.set(2.38, 1.02, 0)
      p1.userData.dnaPartId = 'primer'
      p1.userData.baseOpacity = 1
      addOutlineIfCartoon(p1, palette, 1.09)
      group.add(p1)
      anchors.push({ partId: 'primer', label: 'RNA Primer', worldPos: p1.position.clone(), side: 'right', offsetY: -18 })
    }

    if (step >= 2) {
      addTube(group, [new THREE.Vector3(2.2, 0.92, 0), new THREE.Vector3(0.95, 0.5, 0), new THREE.Vector3(-0.15, 0.16, 0)], 0.074, newMat, palette, 'leading')
      const pol = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 14), polMat)
      pol.position.set(-0.08, 0.28, 0.22)
      pol.userData.dnaPartId = 'dnaPol'
      pol.userData.baseOpacity = polMat.opacity
      addOutlineIfCartoon(pol, palette, 1.09)
      group.add(pol)
      anchors.push({ partId: 'leading', label: 'Leading (5′→3′)', worldPos: new THREE.Vector3(1.1, 0.55, 0), side: 'right', offsetY: 10 })
      anchors.push({ partId: 'dnaPol', label: 'DNA Pol III', worldPos: pol.position.clone(), side: 'left', offsetY: 18 })
    }

    if (step >= 3 && step < 4) {
      ;[
        [0.35, 0.95],
        [1.18, 1.8],
        [2.02, 2.58],
      ].forEach(([a, b]) => {
        const ya = -(0.22 + Math.pow((a + 0.55) / 3.45, 0.85) * spread) + 0.2
        const yb = -(0.22 + Math.pow((b + 0.55) / 3.45, 0.85) * spread) + 0.2
        addTube(group, [new THREE.Vector3(a, ya, 0), new THREE.Vector3(b, yb, 0)], 0.074, newMat, palette, 'okazaki')
      })
      anchors.push({ partId: 'okazaki', label: 'Okazaki Fragments', worldPos: new THREE.Vector3(1.45, -0.62, 0), side: 'right', offsetY: 20 })
    }

    if (step >= 4) {
      addTube(group, [new THREE.Vector3(-0.15, -0.16, 0), new THREE.Vector3(1.1, -0.62, 0), new THREE.Vector3(2.58, -1.04, 0)], 0.074, newMat, palette, 'newStrand')
      const lig = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.075, 12, 22), ligMat)
      lig.position.set(1.1, -0.62, 0.16)
      lig.userData.dnaPartId = 'ligase'
      lig.userData.baseOpacity = 1
      addOutlineIfCartoon(lig, palette, 1.09)
      group.add(lig)
      anchors.push({ partId: 'ligase', label: 'DNA Ligase', worldPos: lig.position.clone(), side: 'right', offsetY: 18 })
    }

    if (step >= 5) {
      anchors.push({ partId: 'newStrand', label: 'Semiconservative', worldPos: new THREE.Vector3(2.2, -0.95, 0), side: 'left', offsetY: 18 })
    }
    return anchors
  }

  if (tab === 'transcription') {
    const dnaMat = makeBioMaterial(palette.backboneA, palette, { opacity: 0.92 })
    const rnaMat = makeBioMaterial(palette.rna, palette, { opacity: 0.95 })
    const intronMat = makeBioMaterial(palette.intron, palette)
    const polMat = makeBioMaterial(palette.enzyme, palette, { opacity: 0.92 })
    const capMat = makeBioMaterial(palette.cap, palette)
    const tailMat = makeBioMaterial(palette.primer, palette)

    const topPts: THREE.Vector3[] = []
    const botPts: THREE.Vector3[] = []
    for (let i = 0; i <= 20; i++) {
      const x = -2.9 + (i / 20) * 5.8
      const b = Math.max(0, 1 - Math.pow(x / 1.45, 2)) * 0.72
      topPts.push(new THREE.Vector3(x, 0.32 + b, 0))
      botPts.push(new THREE.Vector3(x, -0.32 - b, 0))
    }
    addTube(group, topPts, 0.075, dnaMat, palette, 'backbone')
    addTube(group, botPts, 0.075, dnaMat, palette, 'template')
    anchors.push({ partId: 'template', label: 'Template (3′→5′)', worldPos: new THREE.Vector3(-1.5, -0.55, 0), side: 'left', offsetY: 10 })

    if (step <= 2) {
      const polX = step === 0 ? -0.85 : step === 1 ? 0.1 : 1.05
      const pol = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), polMat)
      pol.scale.set(1.3, 0.9, 0.85)
      pol.position.set(polX, 0.04, 0.08)
      pol.userData.dnaPartId = 'rnaPol'
      pol.userData.baseOpacity = polMat.opacity
      addOutlineIfCartoon(pol, palette, 1.07)
      group.add(pol)
      anchors.push({ partId: 'rnaPol', label: 'RNA Polymerase', worldPos: pol.position.clone(), side: 'right', offsetY: -22 })
    }

    if (step >= 1 && step <= 3) {
      const len = step === 1 ? 1.9 : 3.35
      addTube(
        group,
        [new THREE.Vector3(-1.45, -0.82, 0.2), new THREE.Vector3(-0.35, -1.42, 0.26), new THREE.Vector3(-1.45 + len, -1.5, 0.26)],
        0.08,
        rnaMat,
        palette,
        'mrna',
      )
      anchors.push({ partId: 'mrna', label: 'pre-mRNA (5′→3′)', worldPos: new THREE.Vector3(-0.2, -1.42, 0.26), side: 'left', offsetY: 22 })

      if (step === 3) {
        const cap = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), capMat)
        cap.position.set(-1.68, -0.78, 0.2)
        cap.userData.dnaPartId = 'cap'
        cap.userData.baseOpacity = 1
        addOutlineIfCartoon(cap, palette, 1.09)
        group.add(cap)
        anchors.push({ partId: 'cap', label: '5′ Cap (m⁷G)', worldPos: cap.position.clone(), side: 'left', offsetY: -12 })

        const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.65, 6, 12), tailMat)
        tail.rotation.z = Math.PI / 2
        tail.position.set(2.2, -1.5, 0.26)
        tail.userData.dnaPartId = 'tail'
        tail.userData.baseOpacity = 1
        addOutlineIfCartoon(tail, palette, 1.09)
        group.add(tail)
        anchors.push({ partId: 'tail', label: '3′ Poly-A Tail', worldPos: tail.position.clone(), side: 'right', offsetY: 16 })
      }
    }

    if (step >= 4) {
      ;[-1.4, 0, 1.4].forEach((x) => {
        const ex = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.82, 6, 14), rnaMat)
        ex.rotation.z = Math.PI / 2
        ex.position.set(x, -1.46, 0.16)
        ex.userData.dnaPartId = 'exon'
        ex.userData.baseOpacity = 1
        addOutlineIfCartoon(ex, palette, 1.08)
        group.add(ex)
      })
      ;[-0.7, 0.7].forEach((x) => {
        const intr = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 12, 24), intronMat)
        intr.position.set(x, -0.76, 0.25)
        intr.userData.dnaPartId = 'intron'
        intr.userData.baseOpacity = 1
        addOutlineIfCartoon(intr, palette, 1.09)
        group.add(intr)
      })
      anchors.push({ partId: 'exon', label: 'Exons (Joined)', worldPos: new THREE.Vector3(1.4, -1.46, 0.16), side: 'right', offsetY: 16 })
      anchors.push({ partId: 'intron', label: 'Intron (Removed)', worldPos: new THREE.Vector3(-0.7, -0.6, 0.25), side: 'left', offsetY: -18 })
    }
    return anchors
  }

  // Translation
  const mrnaMat = makeBioMaterial(palette.rna, palette)
  const riboMat = makeBioMaterial(palette.ribosome, palette, { translucent: true, opacity: 0.78 })
  const trnaMat = makeBioMaterial(palette.primer, palette)
  const aaMat = makeBioMaterial(palette.peptide, palette)
  const codonMat = makeBioMaterial(palette.polymerase, palette)

  const mrna = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 5.4, 6, 14), mrnaMat)
  mrna.rotation.z = Math.PI / 2
  mrna.position.set(0, -0.65, 0)
  mrna.userData.dnaPartId = 'mrna'
  mrna.userData.baseOpacity = 1
  addOutlineIfCartoon(mrna, palette, 1.05)
  group.add(mrna)

  DNA_CODONS.forEach((_, i) => {
    const x = -2.0 + i * 1.0
    const blk = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.54, 6, 12), codonMat)
    blk.rotation.z = Math.PI / 2
    blk.position.set(x, -0.5, 0)
    blk.userData.dnaPartId = 'codon'
    blk.userData.baseOpacity = 1
    addOutlineIfCartoon(blk, palette, 1.07)
    group.add(blk)
  })

  const rx = -2.0 + Math.min(4, step) * 1.0
  const smallSub = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 16), riboMat)
  smallSub.scale.set(1.28, 0.48, 0.88)
  smallSub.position.set(rx, -0.84, 0)
  smallSub.userData.dnaPartId = 'ribosome'
  smallSub.userData.baseOpacity = riboMat.opacity
  group.add(smallSub)

  if (step >= 1) {
    const largeSub = new THREE.Mesh(new THREE.SphereGeometry(0.88, 26, 18), riboMat)
    largeSub.scale.set(1.22, 0.72, 0.82)
    largeSub.position.set(rx, 0.28, -0.14)
    largeSub.userData.dnaPartId = 'ribosome'
    largeSub.userData.baseOpacity = riboMat.opacity
    group.add(largeSub)
  }
  anchors.push({ partId: 'ribosome', label: 'Ribosome', worldPos: new THREE.Vector3(rx, -0.84, 0), side: 'left', offsetY: 22 })
  anchors.push({ partId: 'codon', label: `Codon ${DNA_CODONS[Math.min(4, step)].codon}`, worldPos: new THREE.Vector3(rx, -0.5, 0.2), side: 'right', offsetY: 20 })

  if (step < 4) {
    const tPts = [new THREE.Vector3(rx, -0.35, 0.34), new THREE.Vector3(rx, 0.32, 0.34), new THREE.Vector3(rx - 0.18, 0.82, 0.3)]
    addTube(group, tPts, 0.11, trnaMat, palette, 'trna', 14)
    anchors.push({ partId: 'trna', label: `tRNA (${DNA_CODONS[Math.min(4, step)].anticodon})`, worldPos: new THREE.Vector3(rx, 0.35, 0.35), side: 'right', offsetY: -12 })
  }

  const chainLen = step === 0 ? 1 : step === 1 ? 2 : step === 2 ? 3 : 4
  const cPts: THREE.Vector3[] = []
  for (let i = 0; i < chainLen; i++) {
    const p = new THREE.Vector3(rx - i * 0.44, 1.18 + Math.sin(i * 0.9) * 0.16, 0.24)
    cPts.push(p)
    const aa = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 14), aaMat)
    aa.position.copy(p)
    aa.userData.dnaPartId = 'peptide'
    aa.userData.baseOpacity = 1
    addOutlineIfCartoon(aa, palette, 1.09)
    group.add(aa)
  }
  if (cPts.length > 1) addTube(group, cPts, 0.048, aaMat, palette, 'peptide', 12)
  anchors.push({ partId: 'peptide', label: 'Polypeptide', worldPos: cPts[cPts.length - 1].clone(), side: 'left', offsetY: -16 })

  return anchors
}

export function DnaAtlasCanvas({
  tab,
  step,
  playing,
  speedMul,
  labStyle,
  isDark,
  selectedPartId,
  resetTrigger,
  onSelectPart,
  onAnchorsUpdate,
}: DnaAtlasCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const cbRef = useRef({ onSelectPart, onAnchorsUpdate })
  cbRef.current = { onSelectPart, onAnchorsUpdate }
  const propsRef = useRef({ tab, step, playing, speedMul, labStyle, isDark, selectedPartId })
  propsRef.current = { tab, step, playing, speedMul, labStyle, isDark, selectedPartId }

  const stateRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    envTex: THREE.Texture
    modelGroup: THREE.Group
    hemi: THREE.HemisphereLight
    key: THREE.DirectionalLight
    rim: THREE.DirectionalLight
    anchors: RawAnchor[]
    profile: StudioProfile
    fpsGuard: FpsQualityGuard
    active: boolean
    lastTab: string
    camGoalPos: THREE.Vector3 | null
    camGoalTarget: THREE.Vector3 | null
  } | null>(null)

  const applyFocusFade = (selected: string | null) => {
    const st = stateRef.current
    if (!st) return
    st.modelGroup.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return
      const mat = obj.material as THREE.Material
      if (!mat) return
      const baseOp = (obj.userData.baseOpacity as number | undefined) ?? 1
      const partId = obj.userData.dnaPartId as string | undefined
      if (!selected) {
        mat.opacity = obj.userData.isOutline ? 0.9 : baseOp
      } else if (partId === selected) {
        mat.opacity = Math.min(1, baseOp + 0.08)
      } else {
        mat.opacity = obj.userData.isOutline ? 0.12 : Math.min(0.16, baseOp * 0.22)
      }
    })
  }

  const updateCameraForStyle = (palette: BioAtlasPalette) => {
    const st = stateRef.current
    if (!st) return
    st.scene.background = new THREE.Color(palette.bg)
    st.scene.fog = new THREE.Fog(palette.fogColor, 11, 24)
    st.scene.environment = palette.style === 'cartoon' ? null : st.envTex
    st.renderer.toneMapping =
      palette.style === 'cartoon' ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping
    st.renderer.toneMappingExposure = palette.style === 'neon' ? 1.06 : 1.0

    if (palette.style === 'neon') {
      st.hemi.color.set('#5C9EE6')
      st.hemi.groundColor.set('#050911')
      st.hemi.intensity = 0.45
      st.key.color.set('#B4DCFF')
      st.key.intensity = 0.85
      st.rim.color.set('#2CE6B8')
      st.rim.intensity = 1.25
    } else if (palette.style === 'cartoon') {
      st.hemi.color.set('#FFFFFF')
      st.hemi.groundColor.set(palette.isDarkField ? '#2A3A34' : '#DDD9CC')
      st.hemi.intensity = 1.05
      st.key.color.set('#FFFFFF')
      st.key.intensity = 1.15
      st.rim.intensity = 0.25
    } else {
      st.hemi.color.set('#FFFFFF')
      st.hemi.groundColor.set(palette.isDarkField ? '#16211D' : '#C8CFC4')
      st.hemi.intensity = palette.isDarkField ? 0.72 : 0.92
      st.key.color.set('#FFFDF6')
      st.key.intensity = 1.25
      st.rim.color.set('#CFE6DD')
      st.rim.intensity = 0.65
    }
  }

  const rebuild = () => {
    const st = stateRef.current
    if (!st) return
    const cur = propsRef.current
    const palette = getBioAtlasPalette(cur.labStyle, cur.isDark)
    updateCameraForStyle(palette)
    clearGroup(st.modelGroup)
    st.anchors = buildDnaAtlasScene(st.modelGroup, cur.tab, cur.step, palette, st.profile)
    applyFocusFade(cur.selectedPartId)

    if (st.lastTab !== cur.tab) {
      st.lastTab = cur.tab
      const dist = cur.tab === 'structure' ? 7.6 : 8.2
      st.camGoalTarget = new THREE.Vector3(0, 0, 0)
      st.camGoalPos = st.camGoalTarget.clone().addScaledVector(DEFAULT_CAM_DIR, dist)
    }
  }

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    if (!detectWebGL()) {
      setWebglOk(false)
      return
    }

    const profile = detectStudioProfile()
    const palette = getBioAtlasPalette(propsRef.current.labStyle, propsRef.current.isDark)
    const scene = new THREE.Scene()
    scene.userData.__nativeLabTheme = true

    const camera = new THREE.PerspectiveCamera(
      38,
      Math.max(mount.clientWidth, 1) / Math.max(mount.clientHeight, 1),
      0.1,
      100,
    )
    camera.position.set(1.8, 1.0, 7.6)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    configureStudioRenderer(renderer, profile)
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    const envTex = createStudioEnvironment(renderer)
    const hemi = new THREE.HemisphereLight('#FFFFFF', '#C8CFC4', 0.9)
    const key = new THREE.DirectionalLight('#FFFDF6', 1.25)
    key.position.set(5, 7, 6)
    const rim = new THREE.DirectionalLight('#CFE6DD', 0.65)
    rim.position.set(-5, 3, -5)
    scene.add(hemi, key, rim)

    const modelGroup = new THREE.Group()
    scene.add(modelGroup)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 2.6
    controls.maxDistance = 14

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let downX = 0
    let downY = 0
    const onDown = (e: PointerEvent) => {
      downX = e.clientX
      downY = e.clientY
    }
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(modelGroup.children, true)
      for (const hit of hits) {
        let obj: THREE.Object3D | null = hit.object
        while (obj) {
          const id = obj.userData.dnaPartId as string | undefined
          if (id && DNA_PARTS[id]) {
            cbRef.current.onSelectPart(id)
            return
          }
          obj = obj.parent
        }
      }
    }
    renderer.domElement.addEventListener('pointerdown', onDown)
    renderer.domElement.addEventListener('pointerup', onUp)

    const fpsGuard = new FpsQualityGuard()
    stateRef.current = {
      scene,
      camera,
      renderer,
      controls,
      envTex,
      modelGroup,
      hemi,
      key,
      rim,
      anchors: [],
      profile,
      fpsGuard,
      active: true,
      lastTab: '',
      camGoalPos: null,
      camGoalTarget: null,
    }
    updateCameraForStyle(palette)
    rebuild()

    const detachVis = attachVisibilityPause(mount, (active) => {
      if (stateRef.current) stateRef.current.active = active
    })

    const tmpWorld = new THREE.Vector3()
    const tmpProj = new THREE.Vector3()
    let lastTime = performance.now()
    let elapsed = 0
    let frameSkip = 0
    let rafId = 0

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate)
      const st = stateRef.current
      if (!st || !st.active) {
        lastTime = now
        return
      }
      const dt = Math.min(0.1, (now - lastTime) / 1000)
      lastTime = now
      elapsed += dt
      st.fpsGuard.sample(dt)

      // Gentle organic living motion (calm breathing float + soft helix rotation)
      st.modelGroup.position.y = Math.sin(elapsed * 1.1) * 0.08
      if (propsRef.current.playing && propsRef.current.tab === 'structure' && !propsRef.current.selectedPartId) {
        st.modelGroup.rotation.y += dt * 0.36 * propsRef.current.speedMul
      }

      // Smooth focus zoom easing
      if (st.camGoalPos && st.camGoalTarget) {
        camera.position.lerp(st.camGoalPos, Math.min(1, dt * 4.5))
        controls.target.lerp(st.camGoalTarget, Math.min(1, dt * 4.5))
        if (camera.position.distanceTo(st.camGoalPos) < 0.04) {
          st.camGoalPos = null
          st.camGoalTarget = null
        }
      }

      controls.update()
      renderer.render(scene, camera)

      // Project leader-line anchors smoothly (every 2 frames to save mobile CPU)
      frameSkip = (frameSkip + 1) % 2
      if (frameSkip === 0) {
        const w = mount.clientWidth || 1
        const h = mount.clientHeight || 1
        const padX = w < 480 ? 12 : 24
        const projected: LeaderAnchor[] = st.anchors.map((a) => {
          tmpWorld.copy(a.worldPos).applyMatrix4(st.modelGroup.matrixWorld)
          tmpProj.copy(tmpWorld).project(camera)
          const x = (tmpProj.x * 0.5 + 0.5) * w
          const y = (-tmpProj.y * 0.5 + 0.5) * h
          const edgeOffset = w < 480 ? 52 : 108
          const labelX =
            a.side === 'left'
              ? Math.max(padX + 64, x - edgeOffset)
              : Math.min(w - padX - 64, x + edgeOffset)
          const labelY = Math.max(104, Math.min(h - 130, y + a.offsetY))
          return {
            id: a.partId,
            label: a.label,
            x,
            y,
            labelX,
            labelY,
            side: a.side,
            visible: tmpProj.z < 1 && x > -20 && x < w + 20 && y > -20 && y < h + 20,
          }
        })
        cbRef.current.onAnchorsUpdate(projected)
      }
    }
    rafId = requestAnimationFrame(animate)

    const ro = new ResizeObserver(() => {
      const w = Math.max(mount.clientWidth, 1)
      const h = Math.max(mount.clientHeight, 1)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    })
    ro.observe(mount)

    return () => {
      cancelAnimationFrame(rafId)
      detachVis()
      ro.disconnect()
      renderer.domElement.removeEventListener('pointerdown', onDown)
      renderer.domElement.removeEventListener('pointerup', onUp)
      controls.dispose()
      clearGroup(modelGroup)
      envTex.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement)
      stateRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    rebuild()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, step, labStyle, isDark])

  // Smooth zoom + fade rest when a part is tapped
  useEffect(() => {
    const st = stateRef.current
    if (!st) return
    applyFocusFade(selectedPartId)
    if (!selectedPartId) {
      const dist = tab === 'structure' ? 7.6 : 8.2
      st.camGoalTarget = new THREE.Vector3(0, 0, 0)
      st.camGoalPos = st.camGoalTarget.clone().addScaledVector(DEFAULT_CAM_DIR, dist)
      return
    }
    const anchor = st.anchors.find((a) => a.partId === selectedPartId)
    if (anchor) {
      const worldTarget = anchor.worldPos.clone().applyMatrix4(st.modelGroup.matrixWorld)
      const dir = st.camera.position.clone().sub(st.controls.target).normalize()
      st.camGoalTarget = worldTarget
      st.camGoalPos = worldTarget.clone().addScaledVector(dir, 3.85)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPartId])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    const dist = tab === 'structure' ? 7.6 : 8.2
    st.camGoalTarget = new THREE.Vector3(0, 0, 0)
    st.camGoalPos = st.camGoalTarget.clone().addScaledVector(DEFAULT_CAM_DIR, dist)
  }, [resetTrigger, tab])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
        <p className="text-sm font-semibold">WebGL unavailable on this device</p>
        <p className="mt-1 max-w-xs text-xs opacity-75">
          Tap any timeline stage below to read the full NCERT notes and PYQs.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
