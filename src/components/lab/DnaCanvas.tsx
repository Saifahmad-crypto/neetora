import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  DNA_BASE_PAIRS,
  DNA_CODONS,
  DNA_PARTS,
  type DnaPartInfo,
  type DnaTab,
} from '../../data/biology/dnaData'
import {
  FpsQualityGuard,
  addCartoonOutline,
  addNeonEdges,
  applyLabStyleEnvironment,
  attachVisibilityPause,
  createLabStyleFloor,
  createLabStyleLights,
  createStyledLabelSprite,
  createTokenMaterial,
  getLabTheme,
  type LabStyle,
  type LabThemeTokens,
  type SemanticToken,
  type StyleFloorHandle,
  type StyleLightsHandle,
} from './labTheme'
import {
  configureStudioRenderer,
  createStudioEnvironment,
  detectStudioProfile,
  type StudioProfile,
} from './studioSetup'

interface DnaCanvasProps {
  tab: DnaTab
  step: number
  playing: boolean
  speedMul: 0.5 | 1 | 1.5
  labStyle: LabStyle
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
  onSelectPart?: (part: DnaPartInfo) => void
}

const STUDIO_FLOOR_Y = -2.55
const DEFAULT_CAM_DIR = new THREE.Vector3(0.28, 0.16, 0.94).normalize()
// B-DNA authentic groove offset (~140 deg instead of flat 180 deg)
const GROOVE_OFFSET = (144 * Math.PI) / 180

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const c = document.createElement('canvas')
    return Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

function tagPart(obj: THREE.Object3D, partId: string) {
  obj.userData.dnaPartId = partId
}

function styleMesh(
  mesh: THREE.Mesh,
  token: SemanticToken,
  theme: LabThemeTokens,
  partId: string,
  outlineScale = 1.06,
): THREE.Mesh {
  tagPart(mesh, partId)
  if (theme.style === 'cartoon') {
    addCartoonOutline(mesh, theme.outlineColor, outlineScale)
  } else if (theme.style === 'neon') {
    addNeonEdges(mesh, theme.emissive[token] ?? theme.edgeColor, 0.42, 32)
  }
  return mesh
}

function clearGroup(group: THREE.Group): void {
  const mats = new Set<THREE.Material>()
  const geos = new Set<THREE.BufferGeometry>()
  const texs = new Set<THREE.Texture>()
  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (mesh.geometry) geos.add(mesh.geometry)
    if (mesh.material) {
      const m = mesh.material as THREE.Material
      mats.add(m)
      const map = (m as THREE.SpriteMaterial).map
      if (map) texs.add(map)
    }
  })
  while (group.children.length > 0) group.remove(group.children[0])
  geos.forEach((g) => g.dispose())
  mats.forEach((m) => m.dispose())
  texs.forEach((t) => t.dispose())
}

function baseToken(base: 'A' | 'T' | 'G' | 'C'): SemanticToken {
  if (base === 'A') return 'atomPrimary'
  if (base === 'T') return 'vectorPrimary'
  if (base === 'G') return 'chargeNeg'
  return 'chargePos'
}

function isPurine(base: 'A' | 'T' | 'G' | 'C'): boolean {
  return base === 'A' || base === 'G'
}

function addSmoothTube(
  parent: THREE.Group,
  pts: THREE.Vector3[],
  radius: number,
  mat: THREE.Material,
  theme: LabThemeTokens,
  partId: string,
  radialSegs = 16,
) {
  const curve = new THREE.CatmullRomCurve3(pts)
  const geo = new THREE.TubeGeometry(curve, Math.max(48, pts.length * 6), radius, radialSegs, false)
  const mesh = new THREE.Mesh(geo, mat)
  styleMesh(mesh, 'bond', theme, partId, 1.08)
  parent.add(mesh)
}

function addRod(
  parent: THREE.Group,
  a: THREE.Vector3,
  b: THREE.Vector3,
  radius: number,
  mat: THREE.Material,
  token: SemanticToken,
  theme: LabThemeTokens,
  partId: string,
) {
  const diff = new THREE.Vector3().subVectors(b, a)
  const len = Math.max(0.02, diff.length())
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 14), mat)
  mesh.position.copy(a).addScaledVector(diff, 0.5)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize())
  styleMesh(mesh, token, theme, partId, 1.1)
  parent.add(mesh)
}

/** Creates a pentagon ring geometry representing deoxyribose sugar. */
function createSugarGeometry(radius = 0.145, depth = 0.055): THREE.ExtrudeGeometry {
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
    bevelSize: 0.014,
    bevelThickness: 0.014,
  })
  geo.center()
  return geo
}

/** Builds a sculpted nucleotide base bar (longer double-ring purine vs shorter single-ring pyrimidine). */
function addBaseBar(
  parent: THREE.Group,
  from: THREE.Vector3,
  to: THREE.Vector3,
  base: 'A' | 'T' | 'G' | 'C',
  theme: LabThemeTokens,
  segW: number,
) {
  const token = baseToken(base)
  const mat = createTokenMaterial(token, theme)
  const diff = new THREE.Vector3().subVectors(to, from)
  const len = Math.max(0.08, diff.length())
  const purine = isPurine(base)

  const g = new THREE.Group()
  g.position.copy(from).addScaledVector(diff, 0.5)
  g.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), diff.clone().normalize())

  // Rounded capsule body for clean organic silhouette
  const capRadius = purine ? 0.082 : 0.072
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(capRadius, Math.max(0.04, len - capRadius * 1.6), 6, Math.min(14, segW)),
    mat,
  )
  body.rotation.z = Math.PI / 2
  body.scale.set(1, 1, 0.65) // flatter nitrogenous base plate look
  styleMesh(body, token, theme, `base${base}`, 1.07)
  g.add(body)

  // Purine subtle second-ring collar to visually distinguish A/G from T/C
  if (purine) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.07, 6), mat)
    ring.rotation.x = Math.PI / 2
    ring.position.x = -len * 0.18
    styleMesh(ring, token, theme, `base${base}`, 1.07)
    g.add(ring)
  }

  parent.add(g)
}

function buildStructureScene(
  group: THREE.Group,
  step: number,
  theme: LabThemeTokens,
  profile: StudioProfile,
) {
  const count = 14
  const pitch = 3.65 // 10 base pairs per full turn
  const dy = pitch / 10
  const radius = 1.02
  const y0 = -((count - 1) * dy) * 0.5

  const s1Pts: THREE.Vector3[] = []
  const s2Pts: THREE.Vector3[] = []
  const bb1Mat = createTokenMaterial('apparatusMetal', theme)
  const bb2Mat = createTokenMaterial('bond', theme)
  const phosMat = createTokenMaterial('apparatusBrass', theme)
  const sugarMat = createTokenMaterial('atomSecondary', theme)
  const hBondMat = createTokenMaterial('orbitalA', theme, { transparent: true, opacity: 0.78 })

  const phosGeo = new THREE.SphereGeometry(0.12, Math.min(20, profile.sphereSegW), Math.min(14, profile.sphereSegH))
  const sugarGeo = createSugarGeometry(0.125, 0.045)
  const hbGeo = new THREE.SphereGeometry(0.032, 10, 8)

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

    // Phosphate bead right at backbone node
    const ph1 = new THREE.Mesh(phosGeo, phosMat)
    ph1.position.copy(p1)
    styleMesh(ph1, 'apparatusBrass', theme, 'backbone', 1.08)
    group.add(ph1)

    const ph2 = new THREE.Mesh(phosGeo, phosMat)
    ph2.position.copy(p2)
    styleMesh(ph2, 'apparatusBrass', theme, 'backbone', 1.08)
    group.add(ph2)

    // Deoxyribose pentose sugar tucked slightly inward along the rung
    const dir = new THREE.Vector3().subVectors(p2, p1).normalize()
    const sg1Pos = p1.clone().addScaledVector(dir, 0.22)
    const sg2Pos = p2.clone().addScaledVector(dir, -0.22)

    const sg1 = new THREE.Mesh(sugarGeo, sugarMat)
    sg1.position.copy(sg1Pos)
    sg1.lookAt(p2)
    styleMesh(sg1, 'atomSecondary', theme, 'backbone', 1.07)
    group.add(sg1)

    const sg2 = new THREE.Mesh(sugarGeo, sugarMat)
    sg2.position.copy(sg2Pos)
    sg2.lookAt(p1)
    styleMesh(sg2, 'atomSecondary', theme, 'backbone', 1.07)
    group.add(sg2)

    if (step >= 1) {
      const bp = DNA_BASE_PAIRS[i % DNA_BASE_PAIRS.length]
      const span = sg1Pos.distanceTo(sg2Pos)
      const leftRatio = isPurine(bp.left) ? 0.48 : 0.34
      const rightRatio = isPurine(bp.right) ? 0.48 : 0.34

      const leftEnd = sg1Pos.clone().addScaledVector(dir, span * leftRatio)
      const rightEnd = sg2Pos.clone().addScaledVector(dir, -span * rightRatio)

      addBaseBar(group, sg1Pos, leftEnd, bp.left, theme, profile.sphereSegW)
      addBaseBar(group, sg2Pos, rightEnd, bp.right, theme, profile.sphereSegW)

      // 2 hydrogen bond dashes for A=T, 3 for G≡C
      const hPart = bp.hBonds === 2 ? 'hbond2' : 'hbond3'
      const hMid = new THREE.Vector3().addVectors(leftEnd, rightEnd).multiplyScalar(0.5)
      const upOffsets = bp.hBonds === 2 ? [-0.055, 0.055] : [-0.08, 0, 0.08]
      upOffsets.forEach((yOff) => {
        const dot1 = new THREE.Mesh(hbGeo, hBondMat)
        dot1.position.copy(hMid).add(new THREE.Vector3(0, yOff, 0)).addScaledVector(dir, -0.05)
        const dot2 = new THREE.Mesh(hbGeo, hBondMat)
        dot2.position.copy(hMid).add(new THREE.Vector3(0, yOff, 0)).addScaledVector(dir, 0.05)
        tagPart(dot1, hPart)
        tagPart(dot2, hPart)
        group.add(dot1, dot2)
      })
    }
  }

  // Smooth continuous ribbon backbones
  addSmoothTube(group, s1Pts, 0.068, bb1Mat, theme, 'backbone', 18)
  addSmoothTube(group, s2Pts, 0.068, bb2Mat, theme, 'backbone', 18)

  // Clean antiparallel 5' / 3' end markers
  const l5a = createStyledLabelSprite("5′", theme, 'badge', 0.24, 42)
  l5a.position.copy(s1Pts[0]).add(new THREE.Vector3(0, -0.34, 0))
  const l3a = createStyledLabelSprite("3′", theme, 'badge', 0.24, 42)
  l3a.position.copy(s1Pts[count - 1]).add(new THREE.Vector3(0, 0.34, 0))
  const l3b = createStyledLabelSprite("3′", theme, 'badge', 0.24, 42)
  l3b.position.copy(s2Pts[0]).add(new THREE.Vector3(0, -0.34, 0))
  const l5b = createStyledLabelSprite("5′", theme, 'badge', 0.24, 42)
  l5b.position.copy(s2Pts[count - 1]).add(new THREE.Vector3(0, 0.34, 0))
  group.add(l5a, l3a, l3b, l5b)

  if (step >= 2) {
    const brMat = createTokenMaterial('apparatusBrass', theme)
    const bx = 1.62
    const bTop = y0 + 10 * dy
    addRod(group, new THREE.Vector3(bx, y0, 0), new THREE.Vector3(bx, bTop, 0), 0.02, brMat, 'apparatusBrass', theme, 'backbone')
    addRod(group, new THREE.Vector3(bx - 0.14, y0, 0), new THREE.Vector3(bx + 0.14, y0, 0), 0.02, brMat, 'apparatusBrass', theme, 'backbone')
    addRod(group, new THREE.Vector3(bx - 0.14, bTop, 0), new THREE.Vector3(bx + 0.14, bTop, 0), 0.02, brMat, 'apparatusBrass', theme, 'backbone')
    const pLbl = createStyledLabelSprite('3.4 nm (10 bp)', theme, 'badge', 0.44, 34)
    pLbl.position.set(bx + 0.72, (y0 + bTop) * 0.5, 0)
    group.add(pLbl)
  }

  if (step >= 1) {
    const leg = createStyledLabelSprite('A=T (2) · G≡C (3)', theme, 'badge', 0.46, 32)
    leg.position.set(0, y0 - 0.78, 0)
    group.add(leg)
  }
}

function buildReplicationScene(group: THREE.Group, step: number, theme: LabThemeTokens, profile: StudioProfile) {
  const parentMat = createTokenMaterial('apparatusMetal', theme)
  const newMat = createTokenMaterial('atomPrimary', theme)
  const primerMat = createTokenMaterial('vectorPrimary', theme)
  const enzymeMat = createTokenMaterial('atomHighlight', theme)
  const polMat = createTokenMaterial('chargeNeg', theme)
  const ligMat = createTokenMaterial('vectorResultant', theme)

  // Left parental twisted double helix
  const trunkTop: THREE.Vector3[] = []
  const trunkBot: THREE.Vector3[] = []
  for (let i = 0; i <= 16; i++) {
    const t = i / 16
    const x = -3.1 + t * 2.55
    const a = t * Math.PI * 2.2
    const p1 = new THREE.Vector3(x, Math.sin(a) * 0.36, Math.cos(a) * 0.36)
    const p2 = new THREE.Vector3(x, Math.sin(a + GROOVE_OFFSET) * 0.36, Math.cos(a + GROOVE_OFFSET) * 0.36)
    trunkTop.push(p1)
    trunkBot.push(p2)
    if (i % 2 === 0 && i < 16) {
      addRod(group, p1, p2, 0.032, createTokenMaterial('atomSecondary', theme), 'atomSecondary', theme, 'hbond2')
    }
  }
  addSmoothTube(group, trunkTop, 0.075, parentMat, theme, 'backbone')
  addSmoothTube(group, trunkBot, 0.075, parentMat, theme, 'backbone')

  // Gently curving Y-fork arms
  const forkTop: THREE.Vector3[] = []
  const forkBot: THREE.Vector3[] = []
  const spread = step >= 5 ? 1.28 : 1.08
  for (let i = 0; i <= 14; i++) {
    const t = i / 14
    const x = -0.55 + t * 3.45
    const yOff = 0.22 + Math.pow(t, 0.85) * spread
    forkTop.push(new THREE.Vector3(x, yOff, Math.sin(t * 2) * 0.08))
    forkBot.push(new THREE.Vector3(x, -yOff, -Math.sin(t * 2) * 0.08))
  }
  addSmoothTube(group, forkTop, 0.075, parentMat, theme, 'backbone')
  addSmoothTube(group, forkBot, 0.075, parentMat, theme, 'backbone')

  // Sculpted 6-subunit Helicase ring (hexameric donut)
  const heliGroup = new THREE.Group()
  heliGroup.position.set(-0.52, 0, 0)
  heliGroup.rotation.y = Math.PI / 2
  const subGeo = new THREE.SphereGeometry(0.19, Math.min(18, profile.sphereSegW), 14)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    const sub = new THREE.Mesh(subGeo, enzymeMat)
    sub.position.set(Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0)
    styleMesh(sub, 'atomHighlight', theme, 'helicase', 1.07)
    heliGroup.add(sub)
  }
  group.add(heliGroup)
  const hLbl = createStyledLabelSprite('Helicase', theme, 'badge', 0.34, 34)
  hLbl.position.set(-0.52, 0.88, 0)
  group.add(hLbl)

  if (step >= 1) {
    const p1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.32, 6, 12), primerMat)
    p1.rotation.z = Math.PI / 2 - 0.3
    p1.position.set(2.38, 1.05, 0)
    styleMesh(p1, 'vectorPrimary', theme, 'primer', 1.08)
    group.add(p1)

    const p2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.32, 6, 12), primerMat)
    p2.rotation.z = Math.PI / 2 + 0.3
    p2.position.set(0.28, -0.34, 0)
    styleMesh(p2, 'vectorPrimary', theme, 'primer', 1.08)
    group.add(p2)

    const pLbl = createStyledLabelSprite('RNA primer', theme, 'badge', 0.34, 32)
    pLbl.position.set(2.38, 1.56, 0)
    group.add(pLbl)
  }

  if (step >= 2) {
    const leadPts = [
      new THREE.Vector3(2.2, 0.92, 0),
      new THREE.Vector3(0.95, 0.5, 0),
      new THREE.Vector3(-0.15, 0.16, 0),
    ]
    addSmoothTube(group, leadPts, 0.072, newMat, theme, 'leading')
    // Bilobed DNA Polymerase
    const polGroup = new THREE.Group()
    polGroup.position.set(-0.08, 0.28, 0.24)
    const lobe1 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), polMat)
    const lobe2 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), polMat)
    lobe2.position.set(0.18, -0.06, -0.08)
    styleMesh(lobe1, 'chargeNeg', theme, 'dnaPol', 1.08)
    styleMesh(lobe2, 'chargeNeg', theme, 'dnaPol', 1.08)
    polGroup.add(lobe1, lobe2)
    group.add(polGroup)
    const lLbl = createStyledLabelSprite('Leading (5′→3′)', theme, 'badge', 0.42, 32)
    lLbl.position.set(0.95, 1.48, 0)
    group.add(lLbl)
  }

  if (step >= 3 && step < 4) {
    ;[
      [0.35, 0.95],
      [1.18, 1.8],
      [2.02, 2.58],
    ].forEach(([a, b]) => {
      const ya = -(0.22 + Math.pow((a + 0.55) / 3.45, 0.85) * spread) + 0.2
      const yb = -(0.22 + Math.pow((b + 0.55) / 3.45, 0.85) * spread) + 0.2
      addSmoothTube(group, [new THREE.Vector3(a, ya, 0), new THREE.Vector3(b, yb, 0)], 0.072, newMat, theme, 'okazaki')
    })
    const oLbl = createStyledLabelSprite('Okazaki fragments', theme, 'badge', 0.44, 32)
    oLbl.position.set(1.25, -1.66, 0)
    group.add(oLbl)
  }

  if (step >= 4) {
    const lagPts = [
      new THREE.Vector3(-0.15, -0.16, 0),
      new THREE.Vector3(1.1, -0.62, 0),
      new THREE.Vector3(2.58, -1.04, 0),
    ]
    addSmoothTube(group, lagPts, 0.072, newMat, theme, 'newStrand')
    const lig = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.075, 12, 22), ligMat)
    lig.position.set(1.1, -0.62, 0.16)
    styleMesh(lig, 'vectorResultant', theme, 'ligase', 1.09)
    group.add(lig)
    const lLbl = createStyledLabelSprite('DNA Ligase seals', theme, 'badge', 0.44, 32)
    lLbl.position.set(1.1, -1.66, 0)
    group.add(lLbl)
  }

  if (step >= 5) {
    const sLbl = createStyledLabelSprite('Semiconservative: 1 old + 1 new', theme, 'badge', 0.56, 30)
    sLbl.position.set(0.2, 1.98, 0)
    group.add(sLbl)
  }
}

function buildTranscriptionScene(group: THREE.Group, step: number, theme: LabThemeTokens) {
  const dnaMat = createTokenMaterial('apparatusMetal', theme)
  const rnaMat = createTokenMaterial('atomPrimary', theme)
  const intronMat = createTokenMaterial('chargePos', theme)
  const rnaPolMat = createTokenMaterial('atomHighlight', theme)
  const capMat = createTokenMaterial('apparatusBrass', theme)
  const tailMat = createTokenMaterial('vectorPrimary', theme)

  const topPts: THREE.Vector3[] = []
  const botPts: THREE.Vector3[] = []
  for (let i = 0; i <= 20; i++) {
    const x = -2.9 + (i / 20) * 5.8
    const bubble = Math.max(0, 1 - Math.pow(x / 1.45, 2)) * 0.72
    topPts.push(new THREE.Vector3(x, 0.34 + bubble, 0))
    botPts.push(new THREE.Vector3(x, -0.34 - bubble, 0))
  }
  addSmoothTube(group, topPts, 0.075, dnaMat, theme, 'backbone')
  addSmoothTube(group, botPts, 0.075, dnaMat, theme, 'template')

  const tLbl = createStyledLabelSprite('Template (3′→5′)', theme, 'badge', 0.42, 32)
  tLbl.position.set(-1.65, -0.98, 0)
  group.add(tLbl)

  if (step <= 2) {
    const polX = step === 0 ? -0.9 : step === 1 ? 0.1 : 1.1
    const polG = new THREE.Group()
    polG.position.set(polX, 0.02, 0.08)
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), rnaPolMat)
    body.scale.set(1.32, 0.92, 0.85)
    const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 12, 24, Math.PI * 1.4), rnaPolMat)
    clamp.position.set(0.2, 0, 0.28)
    styleMesh(body, 'atomHighlight', theme, 'rnaPol', 1.06)
    styleMesh(clamp, 'atomHighlight', theme, 'rnaPol', 1.06)
    polG.add(body, clamp)
    group.add(polG)

    const pLbl = createStyledLabelSprite('RNA Polymerase', theme, 'badge', 0.44, 32)
    pLbl.position.set(polX, 1.46, 0)
    group.add(pLbl)
  }

  if (step >= 1 && step <= 3) {
    const len = step === 1 ? 1.9 : 3.35
    const mPts = [
      new THREE.Vector3(-1.45, -0.85, 0.2),
      new THREE.Vector3(-0.35, -1.42, 0.26),
      new THREE.Vector3(-1.45 + len, -1.52, 0.26),
    ]
    addSmoothTube(group, mPts, 0.08, rnaMat, theme, 'mrna')

    if (step === 3) {
      const cap = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), capMat)
      cap.position.set(-1.68, -0.78, 0.2)
      styleMesh(cap, 'apparatusBrass', theme, 'cap', 1.09)
      group.add(cap)
      const cLbl = createStyledLabelSprite('5′ Cap', theme, 'badge', 0.3, 34)
      cLbl.position.set(-1.68, -1.28, 0.2)
      group.add(cLbl)

      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.65, 6, 12), tailMat)
      tail.rotation.z = Math.PI / 2
      tail.position.set(2.2, -1.52, 0.26)
      styleMesh(tail, 'vectorPrimary', theme, 'tail', 1.08)
      group.add(tail)
      const aLbl = createStyledLabelSprite('3′ Poly-A tail', theme, 'badge', 0.42, 32)
      aLbl.position.set(2.2, -2.02, 0.26)
      group.add(aLbl)
    }
  }

  if (step >= 4) {
    ;[-1.4, 0, 1.4].forEach((x, idx) => {
      const ex = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.82, 6, 14), rnaMat)
      ex.rotation.z = Math.PI / 2
      ex.position.set(x, -1.46, 0.16)
      styleMesh(ex, 'atomPrimary', theme, 'exon', 1.07)
      group.add(ex)
      const l = createStyledLabelSprite(`Exon ${idx + 1}`, theme, 'badge', 0.3, 32)
      l.position.set(x, -1.9, 0.16)
      group.add(l)
    })
    ;[-0.7, 0.7].forEach((x) => {
      const intr = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 12, 24), intronMat)
      intr.position.set(x, -0.78, 0.25)
      styleMesh(intr, 'chargePos', theme, 'intron', 1.08)
      group.add(intr)
    })
    const iLbl = createStyledLabelSprite('Introns removed → Mature mRNA', theme, 'badge', 0.56, 30)
    iLbl.position.set(0, -0.15, 0.25)
    group.add(iLbl)
  }
}

function buildTranslationScene(group: THREE.Group, step: number, theme: LabThemeTokens) {
  const mrnaMat = createTokenMaterial('atomPrimary', theme)
  const riboMat = createTokenMaterial('apparatusMetal', theme)
  const trnaMat = createTokenMaterial('vectorPrimary', theme)
  const aaMat = createTokenMaterial('chargePos', theme)
  const codonMat = createTokenMaterial('chargeNeg', theme)

  const mrna = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 5.4, 6, 14), mrnaMat)
  mrna.rotation.z = Math.PI / 2
  mrna.position.set(0, -0.65, 0)
  styleMesh(mrna, 'atomPrimary', theme, 'mrna', 1.05)
  group.add(mrna)

  DNA_CODONS.forEach((c, i) => {
    const x = -2.0 + i * 1.0
    const block = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.54, 6, 12), codonMat)
    block.rotation.z = Math.PI / 2
    block.position.set(x, -0.5, 0)
    styleMesh(block, 'chargeNeg', theme, 'codon', 1.06)
    group.add(block)
    const lbl = createStyledLabelSprite(c.codon, theme, 'badge', 0.28, 36)
    lbl.position.set(x, -1.06, 0)
    group.add(lbl)
  })

  const riboIdx = Math.min(4, step)
  const rx = -2.0 + riboIdx * 1.0

  const smallSub = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 16), riboMat)
  smallSub.scale.set(1.28, 0.48, 0.88)
  smallSub.position.set(rx, -0.84, 0)
  styleMesh(smallSub, 'apparatusMetal', theme, 'ribosome', 1.05)
  group.add(smallSub)

  if (step >= 1) {
    const largeSub = new THREE.Mesh(new THREE.SphereGeometry(0.88, 26, 18), riboMat)
    largeSub.scale.set(1.22, 0.72, 0.82)
    largeSub.position.set(rx, 0.28, -0.14)
    styleMesh(largeSub, 'apparatusMetal', theme, 'ribosome', 1.05)
    group.add(largeSub)
  }

  // Sculpted L-shaped tRNA adapter
  if (step < 4) {
    const tPts = [
      new THREE.Vector3(rx, -0.35, 0.34),
      new THREE.Vector3(rx, 0.32, 0.34),
      new THREE.Vector3(rx - 0.18, 0.82, 0.3),
    ]
    addSmoothTube(group, tPts, 0.11, trnaMat, theme, 'trna', 14)
    const acLbl = createStyledLabelSprite(`tRNA (${DNA_CODONS[riboIdx].anticodon})`, theme, 'badge', 0.38, 32)
    acLbl.position.set(rx + 0.18, 0.62, 0.56)
    group.add(acLbl)
  }

  const chainLen = step === 0 ? 1 : step === 1 ? 2 : step === 2 ? 3 : 4
  const chainPts: THREE.Vector3[] = []
  for (let i = 0; i < chainLen; i++) {
    const p = new THREE.Vector3(rx - i * 0.44, 1.18 + Math.sin(i * 0.9) * 0.16, 0.24)
    chainPts.push(p)
    const aa = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 14), aaMat)
    aa.position.copy(p)
    styleMesh(aa, 'chargePos', theme, 'peptide', 1.08)
    group.add(aa)
  }
  if (chainPts.length > 1) {
    addSmoothTube(group, chainPts, 0.048, aaMat, theme, 'peptide', 12)
  }

  if (step >= 4) {
    const sLbl = createStyledLabelSprite('Stop (UAA) · Released', theme, 'badge', 0.48, 30)
    sLbl.position.set(0.1, 1.88, 0.2)
    group.add(sLbl)
  }
}

export function DnaCanvas({
  tab,
  step,
  playing,
  speedMul,
  labStyle,
  isDark,
  resetTrigger,
  autoRotate,
  onSelectPart,
}: DnaCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)
  const onSelectRef = useRef(onSelectPart)
  onSelectRef.current = onSelectPart

  const propsRef = useRef({ tab, step, playing, speedMul, labStyle, isDark, autoRotate })
  propsRef.current = { tab, step, playing, speedMul, labStyle, isDark, autoRotate }

  const stateRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    envTex: THREE.Texture
    lights: StyleLightsHandle
    floor: StyleFloorHandle
    modelGroup: THREE.Group
    profile: StudioProfile
    fpsGuard: FpsQualityGuard
    active: boolean
    lastTab: string
  } | null>(null)

  const rebuild = () => {
    const st = stateRef.current
    if (!st) return
    const cur = propsRef.current
    const theme = getLabTheme(cur.labStyle, cur.isDark)
    clearGroup(st.modelGroup)

    if (cur.tab === 'structure') buildStructureScene(st.modelGroup, cur.step, theme, st.profile)
    else if (cur.tab === 'replication') buildReplicationScene(st.modelGroup, cur.step, theme, st.profile)
    else if (cur.tab === 'transcription') buildTranscriptionScene(st.modelGroup, cur.step, theme)
    else buildTranslationScene(st.modelGroup, cur.step, theme)

    if (st.lastTab !== cur.tab) {
      st.lastTab = cur.tab
      const dist = cur.tab === 'structure' ? 8.1 : 8.5
      st.controls.target.set(cur.tab === 'structure' ? 0.35 : 0, 0, 0)
      st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, dist)
      st.controls.update()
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
    const initTheme = getLabTheme(propsRef.current.labStyle, propsRef.current.isDark)
    const scene = new THREE.Scene()
    scene.userData.__nativeLabTheme = true

    const camera = new THREE.PerspectiveCamera(
      38,
      Math.max(mount.clientWidth, 1) / Math.max(mount.clientHeight, 1),
      0.1,
      100,
    )
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    configureStudioRenderer(renderer, profile)
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    const envTex = createStudioEnvironment(renderer)
    applyLabStyleEnvironment(scene, renderer, envTex, initTheme, profile)
    const lights = createLabStyleLights(scene, initTheme)
    const floor = createLabStyleFloor(STUDIO_FLOOR_Y, initTheme, 3.6)
    scene.add(floor.group)

    const modelGroup = new THREE.Group()
    scene.add(modelGroup)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 4.0
    controls.maxDistance = 16

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let downX = 0
    let downY = 0
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX
      downY = e.clientY
    }
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(modelGroup.children, true)
      for (const hit of hits) {
        let cur: THREE.Object3D | null = hit.object
        while (cur) {
          const id = cur.userData.dnaPartId as string | undefined
          if (id && DNA_PARTS[id]) {
            onSelectRef.current?.(DNA_PARTS[id])
            return
          }
          cur = cur.parent
        }
      }
    }
    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    renderer.domElement.addEventListener('pointerup', onPointerUp)

    const fpsGuard = new FpsQualityGuard()
    stateRef.current = {
      scene,
      camera,
      renderer,
      controls,
      envTex,
      lights,
      floor,
      modelGroup,
      profile,
      fpsGuard,
      active: true,
      lastTab: '',
    }
    rebuild()

    const detachVis = attachVisibilityPause(mount, (active) => {
      if (stateRef.current) stateRef.current.active = active
    })

    let lastTime = performance.now()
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

      if (!st.fpsGuard.degraded && st.fpsGuard.sample(dt)) {
        st.floor.update(getLabTheme(propsRef.current.labStyle, propsRef.current.isDark), false)
      }

      if (propsRef.current.playing && propsRef.current.tab === 'structure') {
        st.modelGroup.rotation.y += dt * 0.48 * propsRef.current.speedMul
      }
      controls.autoRotate = propsRef.current.autoRotate
      controls.update()
      renderer.render(scene, camera)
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
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('pointerup', onPointerUp)
      controls.dispose()
      clearGroup(modelGroup)
      lights.dispose()
      floor.dispose()
      envTex.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement)
      stateRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const st = stateRef.current
    if (!st) return
    const theme = getLabTheme(labStyle, isDark)
    applyLabStyleEnvironment(st.scene, st.renderer, st.envTex, theme, st.profile)
    st.lights.update(theme)
    st.floor.update(theme, !st.fpsGuard.degraded)
    rebuild()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, step, labStyle, isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    const dist = tab === 'structure' ? 8.1 : 8.5
    st.controls.target.set(tab === 'structure' ? 0.35 : 0, 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, dist)
    st.controls.update()
  }, [resetTrigger, tab])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          You can still step through DNA Structure, Replication, Transcription, and Translation in the controls panel.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
