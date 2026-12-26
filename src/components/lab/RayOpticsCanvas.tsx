import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  PRISM_ANGLE_DEG,
  PRISM_MEAN_N,
  computeOpticsReadout,
  computePrismRay,
  computePrismSpectrum,
  isLensTab,
  type RayOpticsTab,
} from '../../data/physics/rayOpticsData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
  createBrushedMetalMaterial,
  createFrostedOrbitalMaterial,
  createLabPlinth,
  createStudioEnvironment,
  createStudioFloor,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface RayOpticsCanvasProps {
  tab: RayOpticsTab
  objectDist: number
  onObjectDistChange: (nextDist: number) => void
  focalLengthAbs: number
  incidenceDeg: number
  dispersion: boolean
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.35
const DEFAULT_CAM_DIR = new THREE.Vector3(0.08, 0.22, 0.97).normalize()
const OBJECT_HEIGHT = 1.12

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    )
  } catch {
    return false
  }
}

function makeSprite(
  text: string,
  fg: string,
  scale = 0.44,
  bg?: string,
  border?: string,
  fontSize = 54,
): THREE.Sprite {
  const tex = makeRetinaTextTexture(text, fg, bg, border, fontSize)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const sp = new THREE.Sprite(mat)
  sp.scale.set(scale * 1.6, scale * 0.8, 1)
  sp.renderOrder = 14
  return sp
}

function makeTubeRay(
  a: THREE.Vector3,
  b: THREE.Vector3,
  color: string | number,
  radius = 0.028,
  opacity = 0.95,
): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(b, a)
  const len = Math.max(dir.length(), 0.02)
  const geo = new THREE.CylinderGeometry(radius, radius, len, 10)
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: opacity < 1,
    opacity,
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.position.copy(a).addScaledVector(dir, 0.5)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
  return mesh
}

function makeDashedLine(
  a: THREE.Vector3,
  b: THREE.Vector3,
  color: string | number,
  opacity = 0.72,
): THREE.Line {
  const geo = new THREE.BufferGeometry().setFromPoints([a, b])
  const mat = new THREE.LineDashedMaterial({
    color,
    dashSize: 0.16,
    gapSize: 0.11,
    transparent: true,
    opacity,
  })
  const line = new THREE.Line(geo, mat)
  line.computeLineDistances()
  return line
}

function buildArrowVertical(
  x: number,
  height: number,
  color: string | number,
  radius = 0.055,
  opacity = 1,
): THREE.Group {
  const g = new THREE.Group()
  g.position.set(x, 0, 0)
  const sign = height >= 0 ? 1 : -1
  const absH = Math.max(Math.abs(height), 0.18)
  const headH = Math.min(0.28, absH * 0.35)
  const shaftH = Math.max(0.05, absH - headH)

  const mat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.38,
    metalness: 0.08,
    clearcoat: 0.2,
    transparent: opacity < 1,
    opacity,
  })

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, shaftH, 14), mat)
  shaft.position.y = sign * (shaftH / 2)
  g.add(shaft)

  const cone = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.25, headH, 16), mat)
  cone.position.y = sign * (shaftH + headH / 2)
  if (sign < 0) cone.rotation.z = Math.PI
  g.add(cone)

  return g
}

function buildLensMesh(
  isConvex: boolean,
  glassMat: THREE.Material,
  rimMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group()
  const halfH = 1.65
  const pts: THREE.Vector2[] = []
  const steps = 20
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const y = -halfH + t * halfH * 2
    const norm = y / halfH
    const thickness = isConvex
      ? 0.06 + 0.26 * (1 - norm * norm)
      : 0.07 + 0.22 * (norm * norm)
    pts.push(new THREE.Vector2(thickness, y))
  }
  const shape = new THREE.Shape()
  shape.moveTo(pts[0].x, pts[0].y)
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i].x, pts[i].y)
  for (let i = pts.length - 1; i >= 0; i--) shape.lineTo(-pts[i].x, pts[i].y)
  shape.closePath()

  const depth = 0.55
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.025,
    bevelThickness: 0.025,
    bevelSegments: 3,
  })
  geo.translate(0, 0, -depth / 2)
  const lensMesh = new THREE.Mesh(geo, glassMat)
  g.add(lensMesh)

  // Subtle top/bottom holder caps
  const capGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.62, 16)
  capGeo.rotateX(Math.PI / 2)
  const topCap = new THREE.Mesh(capGeo, rimMat)
  topCap.position.y = halfH + 0.04
  g.add(topCap)
  const botCap = new THREE.Mesh(capGeo, rimMat)
  botCap.position.y = -halfH - 0.04
  g.add(botCap)

  return g
}

function buildMirrorMesh(
  isConvex: boolean,
  mirrorMat: THREE.Material,
  backMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group()
  const halfH = 1.65
  const curveSign = isConvex ? -1 : 1
  const pts: THREE.Vector2[] = []
  const steps = 22
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const y = -halfH + t * halfH * 2
    const norm = y / halfH
    const x = curveSign * (0.28 * norm * norm)
    pts.push(new THREE.Vector2(x, y))
  }
  const thickness = 0.14
  const shape = new THREE.Shape()
  shape.moveTo(pts[0].x, pts[0].y)
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i].x, pts[i].y)
  for (let i = pts.length - 1; i >= 0; i--) shape.lineTo(pts[i].x + thickness, pts[i].y)
  shape.closePath()

  const depth = 0.68
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false })
  geo.translate(0, 0, -depth / 2)
  const frontMesh = new THREE.Mesh(geo, mirrorMat)
  g.add(frontMesh)

  // Thin brushed metal backing indicator behind the mirror (+x side)
  const backGeo = new THREE.BoxGeometry(0.06, halfH * 2, depth + 0.02)
  const back = new THREE.Mesh(backGeo, backMat)
  back.position.set(isConvex ? 0.14 : 0.38, 0, 0)
  g.add(back)

  return g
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

function fitCamera(
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls,
  viewDir: THREE.Vector3,
  distance: number,
  targetY = 0.15,
): void {
  controls.target.set(0, targetY, 0)
  camera.position.copy(controls.target).addScaledVector(viewDir, distance)
  controls.update()
}

export function RayOpticsCanvas({
  tab,
  objectDist,
  onObjectDistChange,
  focalLengthAbs,
  incidenceDeg,
  dispersion,
  isDark,
  resetTrigger,
  autoRotate,
}: RayOpticsCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const dragStateRef = useRef<{ active: boolean }>({ active: false })
  const propsRef = useRef({
    tab,
    objectDist,
    onObjectDistChange,
    focalLengthAbs,
    incidenceDeg,
    dispersion,
    isDark,
    autoRotate,
  })
  propsRef.current = {
    tab,
    objectDist,
    onObjectDistChange,
    focalLengthAbs,
    incidenceDeg,
    dispersion,
    isDark,
    autoRotate,
  }

  const stateRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    envTex: THREE.Texture
    floor: StudioFloorHandle
    modelGroup: THREE.Group
    objectHitRef: THREE.Mesh | null
    profile: StudioProfile
    lastTab: RayOpticsTab | ''
  } | null>(null)

  const rebuildScene = () => {
    const st = stateRef.current
    if (!st) return
    const {
      tab: activeTab,
      objectDist: objDist,
      focalLengthAbs: absF,
      incidenceDeg: iDeg,
      dispersion: showDispersion,
      isDark: dark,
    } = propsRef.current
    const { modelGroup } = st

    clearGroup(modelGroup)
    st.objectHitRef = null

    const fgText = dark ? '#F1F5F2' : '#171B1A'
    const mutedText = dark ? '#AAB7AE' : '#434D48'
    const bgBadge = dark ? 'rgba(20, 28, 24, 0.88)' : 'rgba(255, 255, 255, 0.92)'
    const borderBadge = dark ? '#344139' : '#C8D6CE'
    const teal = dark ? '#20A889' : '#087F70'
    const amber = dark ? '#E09A63' : '#B4652A'
    const axisColor = dark ? '#4E5E55' : '#A9B7AF'
    const metalColor = dark ? '#6E7C75' : '#8A9891'
    const rayMain = dark ? '#5FD0B6' : '#087F70'
    const rayAlt = dark ? '#E0A46B' : '#B86A2E'

    const metalMat = createBrushedMetalMaterial(metalColor)
    const glassMat = createFrostedOrbitalMaterial(dark ? '#9EC8BE' : '#7BAFA3', 0.34)
    const mirrorMat = createBrushedMetalMaterial(dark ? '#C9D6D0' : '#DCE5E0')
    mirrorMat.roughness = 0.16
    mirrorMat.metalness = 0.94

    if (activeTab !== 'prism') {
      const isLens = isLensTab(activeTab)
      const isConvex = activeTab === 'convex-lens' || activeTab === 'convex-mirror'
      const readout = computeOpticsReadout(activeTab, objDist, OBJECT_HEIGHT, absF)

      // Grounded optical bench rail under lenses / mirrors
      modelGroup.add(createLabPlinth(11.8, 1.85, -1.96, dark, 0.2))

      // Principal axis line
      const axis = makeTubeRay(new THREE.Vector3(-6.2, 0, 0), new THREE.Vector3(6.2, 0, 0), axisColor, 0.018, 0.85)
      modelGroup.add(axis)

      // Subtle bench ticks
      for (const tx of [-2 * absF, -absF, absF, 2 * absF]) {
        const tick = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.22, 10), metalMat)
        tick.position.set(tx, 0, 0)
        modelGroup.add(tick)
      }

      // Labels for O/P, F, 2F/C
      const centerLbl = makeSprite(isLens ? 'O' : 'P', mutedText, 0.36)
      centerLbl.position.set(0, -0.45, 0.12)
      modelGroup.add(centerLbl)

      const fLeftLbl = makeSprite(isLens ? 'F' : activeTab === 'concave-mirror' ? 'F' : '', mutedText, 0.36)
      if (isLens || activeTab === 'concave-mirror') {
        fLeftLbl.position.set(-absF, -0.45, 0)
        modelGroup.add(fLeftLbl)
      }
      const fRightLbl = makeSprite(isLens || activeTab === 'convex-mirror' ? 'F' : '', mutedText, 0.36)
      if (isLens || activeTab === 'convex-mirror') {
        fRightLbl.position.set(absF, -0.45, 0)
        modelGroup.add(fRightLbl)
      }
      const cLeftLbl = makeSprite(isLens ? '2F' : activeTab === 'concave-mirror' ? 'C' : '', mutedText, 0.36)
      if (isLens || activeTab === 'concave-mirror') {
        cLeftLbl.position.set(-2 * absF, -0.45, 0)
        modelGroup.add(cLeftLbl)
      }
      const cRightLbl = makeSprite(isLens ? '2F' : activeTab === 'convex-mirror' ? 'C' : '', mutedText, 0.36)
      if (isLens || activeTab === 'convex-mirror') {
        cRightLbl.position.set(2 * absF, -0.45, 0)
        modelGroup.add(cRightLbl)
      }

      // Optical element at x = 0
      if (isLens) {
        modelGroup.add(buildLensMesh(isConvex, glassMat, metalMat))
      } else {
        modelGroup.add(buildMirrorMesh(isConvex, mirrorMat, metalMat))
      }

      // Draggable object at x = u
      const objX = readout.u
      const objArrow = buildArrowVertical(objX, OBJECT_HEIGHT, teal, 0.055, 1)
      modelGroup.add(objArrow)

      const objBase = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 18, 14),
        createAtomMaterial(teal),
      )
      objBase.position.set(objX, 0, 0)
      modelGroup.add(objBase)

      // Invisible generous grab cylinder for easy touch/mouse drag
      const hitMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.45, OBJECT_HEIGHT + 0.9, 10),
        new THREE.MeshBasicMaterial({ visible: false }),
      )
      hitMesh.position.set(objX, OBJECT_HEIGHT / 2, 0)
      modelGroup.add(hitMesh)
      st.objectHitRef = hitMesh

      const objLbl = makeSprite('Object', fgText, 0.46, bgBadge, borderBadge, 46)
      objLbl.position.set(objX, OBJECT_HEIGHT + 0.42, 0)
      modelGroup.add(objLbl)

      const objTip = new THREE.Vector3(objX, OBJECT_HEIGHT, 0)
      const hitParallel = new THREE.Vector3(0, OBJECT_HEIGHT, 0)
      const polePt = new THREE.Vector3(0, 0, 0)

      // Principal rays
      // Ray 1: Parallel to principal axis
      modelGroup.add(makeTubeRay(objTip, hitParallel, rayMain, 0.026, 0.95))
      // Ray 2: Through O (lens) or P (mirror)
      modelGroup.add(makeTubeRay(objTip, polePt, rayAlt, 0.026, 0.92))

      if (isLens) {
        const f = readout.f
        // Ray 1 after lens
        if (f > 0) {
          // Convex lens: passes through +f on right
          const dir1 = new THREE.Vector3(f, -OBJECT_HEIGHT, 0).normalize()
          modelGroup.add(makeTubeRay(hitParallel, hitParallel.clone().addScaledVector(dir1, 6.2), rayMain, 0.025, 0.9))
          if (readout.isVirtual) {
            modelGroup.add(makeDashedLine(hitParallel, hitParallel.clone().addScaledVector(dir1, -5.2), rayMain, 0.65))
          }
        } else {
          // Concave lens: appears to come from f on left (x = f < 0)
          const dir1 = new THREE.Vector3(0 - f, OBJECT_HEIGHT, 0).normalize()
          modelGroup.add(makeTubeRay(hitParallel, hitParallel.clone().addScaledVector(dir1, 5.8), rayMain, 0.025, 0.9))
          modelGroup.add(makeDashedLine(hitParallel, new THREE.Vector3(f, 0, 0), rayMain, 0.72))
        }

        // Ray 2 straight through O
        const dir2 = new THREE.Vector3(-objX, -OBJECT_HEIGHT, 0).normalize()
        modelGroup.add(makeTubeRay(polePt, polePt.clone().addScaledVector(dir2, 6.2), rayAlt, 0.024, 0.88))
        if (readout.isVirtual) {
          modelGroup.add(makeDashedLine(polePt, polePt.clone().addScaledVector(dir2, -5.2), rayAlt, 0.65))
        }
      } else {
        const f = readout.f // negative for concave, positive for convex
        // Ray 1 reflects at x = 0 toward/away from focus F
        if (f < 0) {
          // Concave mirror: reflects through F (x = f < 0)
          const dir1 = new THREE.Vector3(f, -OBJECT_HEIGHT, 0).normalize()
          modelGroup.add(makeTubeRay(hitParallel, hitParallel.clone().addScaledVector(dir1, 6.2), rayMain, 0.025, 0.9))
          if (readout.isVirtual) {
            modelGroup.add(makeDashedLine(hitParallel, hitParallel.clone().addScaledVector(dir1, -5.2), rayMain, 0.65))
          }
        } else {
          // Convex mirror: reflects as if coming from F (x = +f behind mirror)
          const dir1 = new THREE.Vector3(-f, OBJECT_HEIGHT, 0).normalize()
          modelGroup.add(makeTubeRay(hitParallel, hitParallel.clone().addScaledVector(dir1, 5.8), rayMain, 0.025, 0.9))
          modelGroup.add(makeDashedLine(hitParallel, new THREE.Vector3(f, 0, 0), rayMain, 0.72))
        }

        // Ray 2 reflects symmetrically off pole P
        const dir2 = new THREE.Vector3(objX, -OBJECT_HEIGHT, 0).normalize()
        modelGroup.add(makeTubeRay(polePt, polePt.clone().addScaledVector(dir2, 6.0), rayAlt, 0.024, 0.88))
        if (readout.isVirtual) {
          modelGroup.add(makeDashedLine(polePt, polePt.clone().addScaledVector(dir2, -5.0), rayAlt, 0.65))
        }
      }

      // Draw image arrow if not at infinity & within display range
      if (!readout.atInfinity && readout.v !== null && readout.imageHeight !== null) {
        const clampedV = Math.max(-5.8, Math.min(5.8, readout.v))
        const clampedH = Math.max(-2.15, Math.min(2.15, readout.imageHeight))
        const imgOpacity = readout.isVirtual ? 0.62 : 0.98
        const imgArrow = buildArrowVertical(clampedV, clampedH, amber, 0.052, imgOpacity)
        modelGroup.add(imgArrow)

        const imgLbl = makeSprite(
          readout.isVirtual ? 'Virtual Image' : 'Real Image',
          fgText,
          0.48,
          bgBadge,
          borderBadge,
          40,
        )
        imgLbl.position.set(clampedV, clampedH + (clampedH >= 0 ? 0.42 : -0.44), 0.1)
        modelGroup.add(imgLbl)
      }
    } else {
      // PRISM MODE
      modelGroup.add(createLabPlinth(5.8, 2.4, -1.96, dark, 0.2))
      const side = 3.1
      const h = (Math.sqrt(3) / 2) * side
      const apex = new THREE.Vector2(0, (2 / 3) * h)
      const leftBase = new THREE.Vector2(-side / 2, -(1 / 3) * h)
      const rightBase = new THREE.Vector2(side / 2, -(1 / 3) * h)

      const shape = new THREE.Shape()
      shape.moveTo(apex.x, apex.y)
      shape.lineTo(leftBase.x, leftBase.y)
      shape.lineTo(rightBase.x, rightBase.y)
      shape.closePath()

      const depth = 1.25
      const prismGeo = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelSize: 0.025,
        bevelThickness: 0.025,
        bevelSegments: 2,
      })
      prismGeo.translate(0, 0, -depth / 2)
      const prismMesh = new THREE.Mesh(prismGeo, glassMat)
      modelGroup.add(prismMesh)

      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(prismGeo),
        new THREE.LineBasicMaterial({
          color: dark ? '#79A59B' : '#4C7A70',
          transparent: true,
          opacity: 0.55,
        }),
      )
      modelGroup.add(edges)

      const apexLbl = makeSprite(`A = ${PRISM_ANGLE_DEG}°`, fgText, 0.48, bgBadge, borderBadge, 44)
      apexLbl.position.set(0, apex.y + 0.48, 0)
      modelGroup.add(apexLbl)

      // Entry point on left face (slightly above midpoint for visual clarity)
      const entryT = 0.54
      const entry = new THREE.Vector2().lerpVectors(leftBase, apex, entryT)
      const entryPt = new THREE.Vector3(entry.x, entry.y, 0)

      // Left face outward normal (perpendicular to leftBase -> apex)
      const leftEdge = new THREE.Vector2().subVectors(apex, leftBase).normalize()
      const leftNormalOut = new THREE.Vector2(-leftEdge.y, leftEdge.x).normalize()
      if (leftNormalOut.x > 0) leftNormalOut.negate()
      const leftNormalIn = leftNormalOut.clone().negate()

      // Right face outward normal (perpendicular to apex -> rightBase)
      const rightEdge = new THREE.Vector2().subVectors(rightBase, apex).normalize()
      const rightNormalOut = new THREE.Vector2(-rightEdge.y, rightEdge.x).normalize()
      if (rightNormalOut.x < 0) rightNormalOut.negate()

      // Draw normal at entry
      modelGroup.add(
        makeDashedLine(
          new THREE.Vector3(entry.x + leftNormalOut.x * 1.1, entry.y + leftNormalOut.y * 1.1, 0),
          new THREE.Vector3(entry.x + leftNormalIn.x * 1.1, entry.y + leftNormalIn.y * 1.1, 0),
          mutedText,
          0.6,
        ),
      )

      // Incident ray (below normal -> bent upward into prism)
      const iRad = (iDeg * Math.PI) / 180
      const rotIn = (v: THREE.Vector2, rad: number) =>
        new THREE.Vector2(
          v.x * Math.cos(rad) - v.y * Math.sin(rad),
          v.x * Math.sin(rad) + v.y * Math.cos(rad),
        )
      // Incident ray comes from lower-left at angle i from outward normal
      const incFromDir = rotIn(leftNormalOut, iRad).normalize()
      const incStart = new THREE.Vector3(
        entry.x + incFromDir.x * 3.1,
        entry.y + incFromDir.y * 3.1,
        0,
      )
      modelGroup.add(
        makeTubeRay(
          incStart,
          entryPt,
          showDispersion ? (dark ? '#F5F7F6' : '#66736C') : rayMain,
          showDispersion ? 0.042 : 0.032,
          0.95,
        ),
      )

      const incLbl = makeSprite(showDispersion ? 'White light' : `i = ${Math.round(iDeg)}°`, fgText, 0.48, bgBadge, borderBadge, 42)
      incLbl.position.set(incStart.x + 0.55, incStart.y + 0.36, 0.1)
      modelGroup.add(incLbl)

      // Helper to intersect ray (origin, dir) with right face segment (apex -> rightBase)
      const intersectRightFace = (orig: THREE.Vector2, dir: THREE.Vector2): THREE.Vector2 => {
        const sDir = new THREE.Vector2().subVectors(rightBase, apex)
        const denom = dir.x * sDir.y - dir.y * sDir.x
        if (Math.abs(denom) < 1e-5) return new THREE.Vector2(rightBase.x * 0.6, entry.y)
        const diff = new THREE.Vector2().subVectors(apex, orig)
        const t = (diff.x * sDir.y - diff.y * sDir.x) / denom
        return orig.clone().addScaledVector(dir, Math.max(0.2, t))
      }

      if (showDispersion) {
        // Projection screen on the right
        const screenX = 4.1
        const screenMat = new THREE.MeshPhysicalMaterial({
          color: dark ? '#202B26' : '#FFFFFF',
          roughness: 0.9,
          metalness: 0.0,
        })
        const screen = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.2, 1.5), screenMat)
        screen.position.set(screenX, -0.45, 0)
        modelGroup.add(screen)

        const bands = computePrismSpectrum(iDeg, PRISM_ANGLE_DEG)
        bands.forEach((band, idx) => {
          const r1Rad = (band.result.r1Deg * Math.PI) / 180
          const insideDir = rotIn(leftNormalIn, -r1Rad).normalize()
          const exitPt2 = intersectRightFace(entry, insideDir)
          const exitPt = new THREE.Vector3(exitPt2.x, exitPt2.y, 0)
          modelGroup.add(makeTubeRay(entryPt, exitPt, band.color, 0.022, 0.9))

          if (!band.result.tir && band.result.eDeg !== null) {
            const eRad = (band.result.eDeg * Math.PI) / 180
            const outDir = rotIn(rightNormalOut, -eRad).normalize()
            const tScreen = (screenX - exitPt2.x) / Math.max(0.1, outDir.x)
            const hitScreen = new THREE.Vector3(
              screenX - 0.07,
              exitPt2.y + outDir.y * tScreen,
              (idx - 3) * 0.02,
            )
            modelGroup.add(makeTubeRay(exitPt, hitScreen, band.color, 0.024, 0.95))
          }
        })

        const specLbl = makeSprite('VIBGYOR', fgText, 0.48, bgBadge, borderBadge, 44)
        specLbl.position.set(screenX, 1.4, 0)
        modelGroup.add(specLbl)
      } else {
        const res = computePrismRay(iDeg, PRISM_MEAN_N, PRISM_ANGLE_DEG)
        const r1Rad = (res.r1Deg * Math.PI) / 180
        const insideDir = rotIn(leftNormalIn, -r1Rad).normalize()
        const exitPt2 = intersectRightFace(entry, insideDir)
        const exitPt = new THREE.Vector3(exitPt2.x, exitPt2.y, 0)
        modelGroup.add(makeTubeRay(entryPt, exitPt, rayAlt, 0.032, 0.95))

        // Draw exit normal
        modelGroup.add(
          makeDashedLine(
            new THREE.Vector3(exitPt2.x + rightNormalOut.x * 1.1, exitPt2.y + rightNormalOut.y * 1.1, 0),
            new THREE.Vector3(exitPt2.x - rightNormalOut.x * 1.0, exitPt2.y - rightNormalOut.y * 1.0, 0),
            mutedText,
            0.6,
          ),
        )

        if (!res.tir && res.eDeg !== null && res.deviationDeg !== null) {
          const eRad = (res.eDeg * Math.PI) / 180
          const outDir = rotIn(rightNormalOut, -eRad).normalize()
          const outEnd = new THREE.Vector3(
            exitPt2.x + outDir.x * 3.1,
            exitPt2.y + outDir.y * 3.1,
            0,
          )
          modelGroup.add(makeTubeRay(exitPt, outEnd, rayMain, 0.032, 0.95))

          const devLbl = makeSprite(`δ = ${res.deviationDeg.toFixed(1)}°`, fgText, 0.5, bgBadge, borderBadge, 44)
          devLbl.position.set(outEnd.x - 0.5, outEnd.y + 0.42, 0.1)
          modelGroup.add(devLbl)
        } else {
          const tirLbl = makeSprite('Total Internal Reflection', amber, 0.56, bgBadge, borderBadge, 34)
          tirLbl.position.set(exitPt2.x + 1.2, exitPt2.y + 0.5, 0.1)
          modelGroup.add(tirLbl)
        }
      }
    }

    if (st.lastTab !== activeTab) {
      st.lastTab = activeTab
      fitCamera(
        st.camera,
        st.controls,
        DEFAULT_CAM_DIR,
        activeTab === 'prism' ? 9.4 : 11.4,
        activeTab === 'prism' ? 0.1 : 0.15,
      )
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
    const scene = new THREE.Scene()
    applyStudioDepthFog(scene, propsRef.current.isDark, profile)

    const camera = new THREE.PerspectiveCamera(
      38,
      Math.max(mount.clientWidth, 1) / Math.max(mount.clientHeight, 1),
      0.1,
      100,
    )
    camera.position.set(0.8, 2.2, 11.2)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    configureStudioRenderer(renderer, profile)
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    const envTex = createStudioEnvironment(renderer)
    scene.environment = envTex
    addStudioLighting(scene)

    const floor = createStudioFloor(STUDIO_FLOOR_Y, propsRef.current.isDark, profile, 3.8)
    scene.add(floor.group)

    const modelGroup = new THREE.Group()
    scene.add(modelGroup)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 4.5
    controls.maxDistance = 20
    controls.autoRotateSpeed = 1.0

    stateRef.current = {
      scene,
      camera,
      renderer,
      controls,
      envTex,
      floor,
      modelGroup,
      objectHitRef: null,
      profile,
      lastTab: '',
    }

    rebuildScene()

    // Pointer drag for object along principal axis
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    const planeZ0 = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
    const hitPt = new THREE.Vector3()

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1
    }

    const onPointerDown = (ev: PointerEvent) => {
      const st = stateRef.current
      if (!st || !st.objectHitRef || propsRef.current.tab === 'prism') return
      updatePointer(ev)
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObject(st.objectHitRef, false)
      if (hits.length > 0) {
        dragStateRef.current.active = true
        controls.enabled = false
        renderer.domElement.style.cursor = 'grabbing'
      }
    }

    const onPointerMove = (ev: PointerEvent) => {
      if (!dragStateRef.current.active) return
      updatePointer(ev)
      raycaster.setFromCamera(pointer, camera)
      if (raycaster.ray.intersectPlane(planeZ0, hitPt)) {
        const nextDist = Math.max(0.6, Math.min(5.6, -hitPt.x))
        propsRef.current.onObjectDistChange(Number(nextDist.toFixed(2)))
      }
    }

    const onPointerUp = () => {
      if (!dragStateRef.current.active) return
      dragStateRef.current.active = false
      controls.enabled = true
      renderer.domElement.style.cursor = ''
    }

    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)

    let rafId = 0
    const animate = () => {
      rafId = requestAnimationFrame(animate)
      controls.autoRotate = propsRef.current.autoRotate && !dragStateRef.current.active
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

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
      ro.disconnect()
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      controls.dispose()
      clearGroup(modelGroup)
      floor.dispose()
      envTex.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement)
      }
      stateRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const st = stateRef.current
    if (!st) return
    applyStudioDepthFog(st.scene, isDark, st.profile)
    st.floor.updateTheme(isDark)
    rebuildScene()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, objectDist, focalLengthAbs, incidenceDeg, dispersion, isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    fitCamera(
      st.camera,
      st.controls,
      DEFAULT_CAM_DIR,
      tab === 'prism' ? 9.4 : 11.4,
      tab === 'prism' ? 0.1 : 0.15,
    )
  }, [resetTrigger, tab])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          Use the distance/incidence sliders, image calculator, and deviation graph in the panel.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
