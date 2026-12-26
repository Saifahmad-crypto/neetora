import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { computeDaniellReadout } from '../../data/chemistry/daniellData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
  createBrassMaterial,
  createBrushedMetalMaterial,
  createCopperMaterial,
  createFrostedOrbitalMaterial,
  createLabPlinth,
  createStudioEnvironment,
  createStudioFloor,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface DaniellCanvasProps {
  extVoltageV: number
  animPhase: number
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.2
const DEFAULT_CAM_DIR = new THREE.Vector3(0.14, 0.28, 0.95).normalize()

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

export function DaniellCanvas({
  extVoltageV,
  animPhase,
  isDark,
  resetTrigger,
  autoRotate,
}: DaniellCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const propsRef = useRef({ extVoltageV, animPhase, isDark, autoRotate })
  propsRef.current = { extVoltageV, animPhase, isDark, autoRotate }

  const stateRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    envTex: THREE.Texture
    floor: StudioFloorHandle
    modelGroup: THREE.Group
    profile: StudioProfile
  } | null>(null)

  const rebuildScene = () => {
    const st = stateRef.current
    if (!st) return
    const { extVoltageV: vExt, animPhase: phase, isDark: dark } = propsRef.current
    const { modelGroup, profile } = st
    clearGroup(modelGroup)

    const readout = computeDaniellReadout(vExt)
    const fgText = dark ? '#F1F5F2' : '#171B1A'
    const bgBadge = dark ? 'rgba(20, 28, 24, 0.88)' : 'rgba(255, 255, 255, 0.92)'
    const borderBadge = dark ? '#344139' : '#C8D6CE'
    const teal = dark ? '#20A889' : '#087F70'
    const amber = dark ? '#E09A63' : '#B4652A'

    const glassMat = createFrostedOrbitalMaterial(dark ? '#9EC8BE' : '#CBE0DA', 0.16)
    const znSolMat = createFrostedOrbitalMaterial(dark ? '#8FA3A0' : '#DCE8E5', 0.24)
    const cuSolMat = createFrostedOrbitalMaterial(dark ? '#3C7BA6' : '#5EA4CE', 0.30)
    const znMat = createBrushedMetalMaterial(dark ? '#9BA8A6' : '#859390')
    const cuMat = createCopperMaterial()
    const bridgeMat = createFrostedOrbitalMaterial(dark ? '#B8C8C4' : '#DCE6E2', 0.34)
    const eMat = createAtomMaterial(teal)
    const kIonMat = createAtomMaterial(amber)
    const clIonMat = createAtomMaterial(dark ? '#79A59B' : '#4C7A70')

    const beakerX = 2.05
    const brassMat = createBrassMaterial(dark)

    // Grounded lab plinth under both beakers
    modelGroup.add(createLabPlinth(6.8, 3.0, -1.94, dark))

    // Beakers (glass outer shell + solution inside + glass rim lip)
    const bGeo = new THREE.CylinderGeometry(1.18, 1.12, 2.2, 36, 1, true)
    const bBaseGeo = new THREE.CylinderGeometry(1.12, 1.12, 0.08, 36)
    const sGeo = new THREE.CylinderGeometry(1.10, 1.07, 1.45, 32)
    const rimGeo = new THREE.TorusGeometry(1.18, 0.042, 12, 40)

    const bLeft = new THREE.Mesh(bGeo, glassMat)
    bLeft.position.set(-beakerX, -0.7, 0)
    const bLeftBase = new THREE.Mesh(bBaseGeo, glassMat)
    bLeftBase.position.set(-beakerX, -1.78, 0)
    const bLeftRim = new THREE.Mesh(rimGeo, glassMat)
    bLeftRim.rotation.x = Math.PI / 2
    bLeftRim.position.set(-beakerX, 0.4, 0)
    const sLeft = new THREE.Mesh(sGeo, znSolMat)
    sLeft.position.set(-beakerX, -1.0, 0)

    const bRight = new THREE.Mesh(bGeo, glassMat)
    bRight.position.set(beakerX, -0.7, 0)
    const bRightBase = new THREE.Mesh(bBaseGeo, glassMat)
    bRightBase.position.set(beakerX, -1.78, 0)
    const bRightRim = new THREE.Mesh(rimGeo, glassMat)
    bRightRim.rotation.x = Math.PI / 2
    bRightRim.position.set(beakerX, 0.4, 0)
    const sRight = new THREE.Mesh(sGeo, cuSolMat)
    sRight.position.set(beakerX, -1.0, 0)
    modelGroup.add(bLeft, bLeftBase, bLeftRim, sLeft, bRight, bRightBase, bRightRim, sRight)

    // Brass electrode clamps on top of electrodes
    const clampGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.16, 20)
    const cL = new THREE.Mesh(clampGeo, brassMat)
    cL.position.set(-beakerX - 0.52, 0.72, 0)
    const cR = new THREE.Mesh(clampGeo, brassMat)
    cR.position.set(beakerX + 0.52, 0.72, 0)
    modelGroup.add(cL, cR)

    // Electrodes: Zn (left), Cu (right)
    const eGeo = new THREE.BoxGeometry(0.42, 2.1, 0.14)
    const znPlate = new THREE.Mesh(eGeo, znMat)
    znPlate.position.set(-beakerX - 0.52, -0.35, 0)
    const cuPlate = new THREE.Mesh(eGeo, cuMat)
    cuPlate.position.set(beakerX + 0.52, -0.35, 0)
    modelGroup.add(znPlate, cuPlate)

    // Inverted U-tube Salt Bridge
    const bridgeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-beakerX + 0.45, -1.15, 0),
      new THREE.Vector3(-beakerX + 0.45, 0.55, 0),
      new THREE.Vector3(-0.6, 0.85, 0),
      new THREE.Vector3(0.6, 0.85, 0),
      new THREE.Vector3(beakerX - 0.45, 0.55, 0),
      new THREE.Vector3(beakerX - 0.45, -1.15, 0),
    ])
    const bridgeMesh = new THREE.Mesh(new THREE.TubeGeometry(bridgeCurve, 44, 0.18, 16, false), bridgeMat)
    modelGroup.add(bridgeMesh)

    // External curved wire arching to voltmeter
    const wireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-beakerX - 0.52, 0.72, 0),
      new THREE.Vector3(-beakerX - 0.52, 1.95, 0),
      new THREE.Vector3(-0.7, 2.15, 0),
      new THREE.Vector3(0.7, 2.15, 0),
      new THREE.Vector3(beakerX + 0.52, 1.95, 0),
      new THREE.Vector3(beakerX + 0.52, 0.72, 0),
    ])
    const wireMesh = new THREE.Mesh(new THREE.TubeGeometry(wireCurve, 48, 0.042, 10, false), cuMat)
    modelGroup.add(wireMesh)

    // Voltmeter dial housing at top center
    const meter = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.22, 28), createBrushedMetalMaterial(dark ? '#2A3530' : '#E8EEEC'))
    meter.rotation.x = Math.PI / 2
    meter.position.set(0, 2.15, 0)
    modelGroup.add(meter)
    const meterLbl = makeSprite(
      readout.mode === 'equilibrium'
        ? '0.00 V'
        : `${readout.mode === 'galvanic' ? '+' : '−'}${readout.netVoltageV.toFixed(2)} V`,
      fgText,
      0.46,
      bgBadge,
      borderBadge,
      44,
    )
    meterLbl.position.set(0, 2.15, 0.25)
    modelGroup.add(meterLbl)

    // Animated electrons along wire
    if (readout.mode !== 'equilibrium') {
      const flowSign = readout.mode === 'galvanic' ? 1 : -1
      const eGeoSmall = new THREE.SphereGeometry(0.095, profile.sphereSegW, profile.sphereSegH)
      for (let i = 0; i < 6; i++) {
        let t = (i / 6 + flowSign * phase * 0.16) % 1
        if (t < 0) t += 1
        const pt = wireCurve.getPoint(t)
        const dot = new THREE.Mesh(eGeoSmall, eMat)
        dot.position.copy(pt)
        modelGroup.add(dot)
      }

      // Salt bridge ions (K+ and Cl-) migrating
      const ionGeo = new THREE.SphereGeometry(0.085, 14, 12)
      for (let i = 0; i < 3; i++) {
        let tK = (i / 3 + flowSign * phase * 0.12) % 1
        if (tK < 0) tK += 1
        const kDot = new THREE.Mesh(ionGeo, kIonMat)
        kDot.position.copy(bridgeCurve.getPoint(tK))
        kDot.position.z = 0.08
        modelGroup.add(kDot)

        let tCl = (i / 3 - flowSign * phase * 0.12) % 1
        if (tCl < 0) tCl += 1
        const clDot = new THREE.Mesh(ionGeo, clIonMat)
        clDot.position.copy(bridgeCurve.getPoint(tCl))
        clDot.position.z = -0.08
        modelGroup.add(clDot)
      }
    }

    // Labels
    const znLbl = makeSprite(readout.znRole.split('·')[0].trim(), fgText, 0.54, bgBadge, borderBadge, 36)
    znLbl.position.set(-beakerX, 1.38, 0.2)
    const cuLbl = makeSprite(readout.cuRole.split('·')[0].trim(), fgText, 0.54, bgBadge, borderBadge, 36)
    cuLbl.position.set(beakerX, 1.38, 0.2)
    const sbLbl = makeSprite('Salt bridge (KCl)', fgText, 0.52, bgBadge, borderBadge, 34)
    sbLbl.position.set(0, 1.25, 0.2)
    const znSolLbl = makeSprite('ZnSO₄ (aq)', fgText, 0.44)
    znSolLbl.position.set(-beakerX, -1.98, 0.6)
    const cuSolLbl = makeSprite('CuSO₄ (aq)', fgText, 0.44)
    cuSolLbl.position.set(beakerX, -1.98, 0.6)
    modelGroup.add(znLbl, cuLbl, sbLbl, znSolLbl, cuSolLbl)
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
    camera.position.set(1.2, 2.4, 9.6)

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
    controls.minDistance = 4.2
    controls.maxDistance = 18
    controls.target.set(0, 0.1, 0)
    controls.update()

    stateRef.current = { scene, camera, renderer, controls, envTex, floor, modelGroup, profile }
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
  }, [extVoltageV, animPhase, isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    st.controls.target.set(0, 0.1, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, 9.8)
    st.controls.update()
  }, [resetTrigger])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          You can still adjust external voltage and review half-reactions and cell polarity in the panel.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
