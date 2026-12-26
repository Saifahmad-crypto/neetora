import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { DipoleMoleculeId } from '../../data/chemistry/dipoleData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
  createBondMaterial,
  createFrostedOrbitalMaterial,
  createStudioEnvironment,
  createStudioFloor,
  createTeardropGeometry,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface DipoleCanvasProps {
  moleculeId: DipoleMoleculeId
  compareMode: boolean // side-by-side NH3 vs NF3
  sumProgress: number // 0..1 animates vector sum / resultant reveal
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.35
const DEFAULT_CAM_DIR = new THREE.Vector3(0.22, 0.24, 0.94).normalize()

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
  scale = 0.36,
  bg?: string,
  border?: string,
  fontSize = 46,
): THREE.Sprite {
  const tex = makeRetinaTextTexture(text, fg, bg, border, fontSize)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const sp = new THREE.Sprite(mat)
  sp.scale.set(scale * 1.65, scale * 0.82, 1)
  sp.renderOrder = 14
  return sp
}

function addBond(group: THREE.Group, a: THREE.Vector3, b: THREE.Vector3, radius: number, mat: THREE.Material) {
  const diff = new THREE.Vector3().subVectors(b, a)
  const len = Math.max(diff.length(), 0.02)
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 14), mat)
  mesh.position.copy(a).addScaledVector(diff, 0.5)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize())
  group.add(mesh)
}

/** Draws a classic chemistry dipole arrow (+→) from start in direction dir. */
function addDipoleArrow(
  group: THREE.Group,
  start: THREE.Vector3,
  dir: THREE.Vector3,
  length: number,
  color: string | number,
  radius = 0.036,
  withCrossTail = true,
) {
  const unit = dir.clone().normalize()
  const mat = createAtomMaterial(color)
  const headLen = Math.min(0.28, length * 0.38)
  const shaftLen = Math.max(0.08, length - headLen)

  const arrowGroup = new THREE.Group()
  arrowGroup.position.copy(start)
  arrowGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit)

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, shaftLen, 12), mat)
  shaft.position.y = shaftLen / 2
  arrowGroup.add(shaft)

  const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.4, headLen, 14), mat)
  head.position.y = shaftLen + headLen / 2
  arrowGroup.add(head)

  if (withCrossTail) {
    const cross = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.72, radius * 0.72, radius * 5.2, 10),
      mat,
    )
    cross.rotation.z = Math.PI / 2
    cross.position.y = shaftLen * 0.18
    arrowGroup.add(cross)
  }

  group.add(arrowGroup)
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

function buildDipoleMolecule(
  molId: DipoleMoleculeId,
  sumT: number,
  dark: boolean,
  profile: StudioProfile,
): THREE.Group {
  const g = new THREE.Group()
  const fgText = dark ? '#F1F5F2' : '#171B1A'
  const bgBadge = dark ? 'rgba(20, 28, 24, 0.9)' : 'rgba(255, 255, 255, 0.94)'
  const borderBadge = dark ? '#344139' : '#C8D6CE'
  const teal = dark ? '#20A889' : '#087F70'
  const amber = dark ? '#E09A63' : '#B4652A'
  const resultCol = dark ? '#CF6B62' : '#B24A42'

  const centerMat = createAtomMaterial(teal)
  const outerMat = createAtomMaterial(dark ? '#E8EEEC' : '#F8FAF8')
  const bondMat = createBondMaterial(dark ? '#7E8C84' : '#9AA8A0')
  const lpMat = createFrostedOrbitalMaterial(teal, 0.34)

  const cGeo = new THREE.SphereGeometry(0.38, profile.sphereSegW, profile.sphereSegH)
  const oGeo = new THREE.SphereGeometry(0.24, profile.sphereSegW, profile.sphereSegH)

  const centerLabel =
    molId === 'CO2' || molId === 'CH4'
      ? 'C'
      : molId === 'H2O'
        ? 'O'
        : molId === 'BF3'
          ? 'B'
          : 'N'
  const outerLabel =
    molId === 'CO2'
      ? 'O'
      : molId === 'BF3' || molId === 'NF3'
        ? 'F'
        : 'H'

  const cMesh = new THREE.Mesh(cGeo, centerMat)
  g.add(cMesh)
  g.add(makeSprite(centerLabel, '#FFFFFF', 0.34))

  let bondVecs: THREE.Vector3[] = []
  let arrowsTowardCenter = true
  let lpVecs: THREE.Vector3[] = []
  let netDir = new THREE.Vector3(0, 1, 0)
  let netLen = 0

  if (molId === 'CO2') {
    bondVecs = [new THREE.Vector3(-1.6, 0, 0), new THREE.Vector3(1.6, 0, 0)]
    arrowsTowardCenter = false
    netLen = 0
  } else if (molId === 'BF3') {
    bondVecs = [0, 1, 2].map((i) => {
      const a = (i * 2 * Math.PI) / 3 + Math.PI / 2
      return new THREE.Vector3(Math.cos(a) * 1.55, Math.sin(a) * 1.55, 0)
    })
    arrowsTowardCenter = false
    netLen = 0
  } else if (molId === 'CH4') {
    bondVecs = [
      new THREE.Vector3(1, 1, 1),
      new THREE.Vector3(1, -1, -1),
      new THREE.Vector3(-1, 1, -1),
      new THREE.Vector3(-1, -1, 1),
    ].map((v) => v.normalize().multiplyScalar(1.5))
    arrowsTowardCenter = true
    netLen = 0
  } else if (molId === 'H2O') {
    const half = ((104.5 / 2) * Math.PI) / 180
    bondVecs = [
      new THREE.Vector3(-Math.sin(half) * 1.45, -Math.cos(half) * 1.45, 0),
      new THREE.Vector3(Math.sin(half) * 1.45, -Math.cos(half) * 1.45, 0),
    ]
    arrowsTowardCenter = true
    lpVecs = [
      new THREE.Vector3(0, 0.72, 0.65).normalize(),
      new THREE.Vector3(0, 0.72, -0.65).normalize(),
    ]
    netDir = new THREE.Vector3(0, 1, 0)
    netLen = 1.65
  } else if (molId === 'NH3') {
    bondVecs = [0, 1, 2].map((i) => {
      const a = (i * 2 * Math.PI) / 3
      return new THREE.Vector3(Math.cos(a) * 1.32, -0.58, Math.sin(a) * 1.32)
    })
    arrowsTowardCenter = true // N > H, so bond dipoles point UP toward N
    lpVecs = [new THREE.Vector3(0, 1, 0)]
    netDir = new THREE.Vector3(0, 1, 0)
    netLen = 1.75
  } else {
    // NF3
    bondVecs = [0, 1, 2].map((i) => {
      const a = (i * 2 * Math.PI) / 3
      return new THREE.Vector3(Math.cos(a) * 1.38, -0.62, Math.sin(a) * 1.38)
    })
    arrowsTowardCenter = false // F > N, so bond dipoles point DOWN toward F
    lpVecs = [new THREE.Vector3(0, 1, 0)]
    netDir = new THREE.Vector3(0, -1, 0)
    netLen = 0.68
  }

  // Outer atoms, bonds, and bond dipole arrows
  bondVecs.forEach((pos) => {
    const atom = new THREE.Mesh(oGeo, outerMat)
    atom.position.copy(pos)
    g.add(atom)
    addBond(g, new THREE.Vector3(0, 0, 0), pos, 0.06, bondMat)
    const lbl = makeSprite(outerLabel, '#171B1A', 0.26)
    lbl.position.copy(pos)
    g.add(lbl)

    const dir = arrowsTowardCenter ? pos.clone().negate().normalize() : pos.clone().normalize()
    const offset = new THREE.Vector3(0, 0.22, 0.2)
    const base = arrowsTowardCenter
      ? pos.clone().multiplyScalar(0.86).add(offset)
      : pos.clone().multiplyScalar(0.24).add(offset)
    addDipoleArrow(g, base, dir, 0.92, amber, 0.032, true)
  })

  // Lone pairs & lone-pair orbital dipole
  lpVecs.forEach((dir) => {
    const lobe = new THREE.Mesh(createTeardropGeometry(1.18, 0.36, profile.latheSegs), lpMat)
    lobe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
    g.add(lobe)
    addDipoleArrow(g, dir.clone().multiplyScalar(0.45), dir, 0.98, teal, 0.03, true)
  })

  // Animated resultant vector sum reveal
  const showSum = Math.max(0, Math.min(1, sumT))
  if (showSum > 0.05) {
    if (netLen > 0) {
      const scaledLen = netLen * showSum
      addDipoleArrow(
        g,
        new THREE.Vector3(1.65, -0.2, 0),
        netDir,
        Math.max(0.35, scaledLen),
        resultCol,
        0.052,
        false,
      )
      if (showSum > 0.45) {
        const resLbl = makeSprite(
          molId === 'NH3'
            ? 'μ = 1.47 D ↑'
            : molId === 'NF3'
              ? 'μ = 0.23 D ↓'
              : 'μ = 1.85 D ↑',
          fgText,
          0.46,
          bgBadge,
          borderBadge,
          36,
        )
        resLbl.position.set(1.65, netDir.y * (scaledLen * 0.5 + 0.45), 0.1)
        g.add(resLbl)
      }
    } else if (showSum > 0.35) {
      const zeroLbl = makeSprite('μ_net = 0 (Cancel!)', fgText, 0.56, bgBadge, borderBadge, 34)
      zeroLbl.position.set(0, 1.85, 0)
      g.add(zeroLbl)
    }
  }

  return g
}

export function DipoleCanvas({
  moleculeId,
  compareMode,
  sumProgress,
  isDark,
  resetTrigger,
  autoRotate,
}: DipoleCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const propsRef = useRef({ moleculeId, compareMode, sumProgress, isDark, autoRotate })
  propsRef.current = { moleculeId, compareMode, sumProgress, isDark, autoRotate }

  const stateRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    envTex: THREE.Texture
    floor: StudioFloorHandle
    modelGroup: THREE.Group
    profile: StudioProfile
    lastKey: string
  } | null>(null)

  const rebuildScene = () => {
    const st = stateRef.current
    if (!st) return
    const { moleculeId: molId, compareMode: cmp, sumProgress: sumT, isDark: dark } = propsRef.current
    const { modelGroup, profile } = st
    clearGroup(modelGroup)

    const fgText = dark ? '#F1F5F2' : '#171B1A'
    const bgBadge = dark ? 'rgba(20, 28, 24, 0.90)' : 'rgba(255, 255, 255, 0.94)'
    const borderBadge = dark ? '#344139' : '#C8D6CE'

    if (cmp) {
      const nh3 = buildDipoleMolecule('NH3', sumT, dark, profile)
      nh3.position.set(-2.35, 0, 0)
      const nf3 = buildDipoleMolecule('NF3', sumT, dark, profile)
      nf3.position.set(2.05, 0, 0)
      modelGroup.add(nh3, nf3)

      const l1 = makeSprite('NH₃ (adds · 1.47 D)', fgText, 0.54, bgBadge, borderBadge, 34)
      l1.position.set(-2.35, -1.65, 0)
      const l2 = makeSprite('NF₃ (opposes · 0.23 D)', fgText, 0.56, bgBadge, borderBadge, 34)
      l2.position.set(2.05, -1.65, 0)
      modelGroup.add(l1, l2)
    } else {
      modelGroup.add(buildDipoleMolecule(molId, sumT, dark, profile))
    }

    const fitKey = `${cmp ? 'cmp' : molId}`
    if (st.lastKey !== fitKey) {
      st.lastKey = fitKey
      const dist = cmp ? 10.6 : 7.6
      st.controls.target.set(cmp ? 0 : 0.3, 0, 0)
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
    const scene = new THREE.Scene()
    applyStudioDepthFog(scene, propsRef.current.isDark, profile)

    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(mount.clientWidth, 1) / Math.max(mount.clientHeight, 1),
      0.1,
      100,
    )
    camera.position.set(1.8, 1.9, 7.6)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    configureStudioRenderer(renderer, profile)
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    const envTex = createStudioEnvironment(renderer)
    scene.environment = envTex
    addStudioLighting(scene)

    const floor = createStudioFloor(STUDIO_FLOOR_Y, propsRef.current.isDark, profile, 3.6)
    scene.add(floor.group)

    const modelGroup = new THREE.Group()
    scene.add(modelGroup)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 3.5
    controls.maxDistance = 16

    stateRef.current = {
      scene,
      camera,
      renderer,
      controls,
      envTex,
      floor,
      modelGroup,
      profile,
      lastKey: '',
    }
    rebuildScene()

    let rafId = 0
    const animate = () => {
      rafId = requestAnimationFrame(animate)
      controls.autoRotate = propsRef.current.autoRotate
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
      controls.dispose()
      clearGroup(modelGroup)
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
    applyStudioDepthFog(st.scene, isDark, st.profile)
    st.floor.updateTheme(isDark)
    rebuildScene()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moleculeId, compareMode, sumProgress, isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    const dist = compareMode ? 10.6 : 7.6
    st.controls.target.set(compareMode ? 0 : 0.3, 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, dist)
    st.controls.update()
  }, [resetTrigger, compareMode])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          You can still compare dipole values and NH₃ vs NF₃ explanations in the panel.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
