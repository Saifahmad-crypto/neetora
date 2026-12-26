import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { computeOsmosis } from '../../data/chemistry/osmosisData'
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

interface OsmosisCanvasProps {
  concentrationM: number
  tempK: number
  appliedPressureAtm: number
  animPhase: number
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.25
const DEFAULT_CAM_DIR = new THREE.Vector3(0.14, 0.24, 0.96).normalize()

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
  fontSize = 44,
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

export function OsmosisCanvas({
  concentrationM,
  tempK,
  appliedPressureAtm,
  animPhase,
  isDark,
  resetTrigger,
  autoRotate,
}: OsmosisCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const propsRef = useRef({
    concentrationM,
    tempK,
    appliedPressureAtm,
    animPhase,
    isDark,
    autoRotate,
  })
  propsRef.current = { concentrationM, tempK, appliedPressureAtm, animPhase, isDark, autoRotate }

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
    const { concentrationM: conc, tempK: tK, appliedPressureAtm: pApp, animPhase: phase, isDark: dark } =
      propsRef.current
    const { modelGroup, profile } = st
    clearGroup(modelGroup)

    const readout = computeOsmosis(conc, tK, pApp)
    const fgText = dark ? '#F1F5F2' : '#171B1A'
    const bgBadge = dark ? 'rgba(20, 28, 24, 0.90)' : 'rgba(255, 255, 255, 0.94)'
    const borderBadge = dark ? '#344139' : '#C8D6CE'
    const teal = dark ? '#20A889' : '#087F70'
    const amber = dark ? '#E09A63' : '#B4652A'

    const glassMat = createFrostedOrbitalMaterial(dark ? '#9EC8BE' : '#CFE2DC', 0.16)
    const leftWaterMat = createFrostedOrbitalMaterial(dark ? '#4B96B0' : '#7CBCD2', 0.28)
    const rightSolMat = createFrostedOrbitalMaterial(dark ? '#4B8E82' : '#76B5A8', 0.30)
    const spmMat = createFrostedOrbitalMaterial(dark ? '#D9E5DF' : '#8FA39B', 0.48)
    const metalMat = createBrushedMetalMaterial(dark ? '#8B9A94' : '#5E6C66')
    const solventMat = createAtomMaterial(dark ? '#62B8D4' : '#3C8BA6')
    const soluteMat = createAtomMaterial(amber)

    // Grounded lab plinth
    modelGroup.add(createLabPlinth(6.4, 2.8, -1.9, dark))

    // Outer glass tank
    const tankW = 5.4
    const tankH = 2.6
    const tankD = 1.9
    const tank = new THREE.Mesh(new THREE.BoxGeometry(tankW, tankH, tankD), glassMat)
    tank.position.y = -0.45
    modelGroup.add(tank)

    // Semipermeable membrane (SPM) dividing center x = 0
    const spm = new THREE.Mesh(new THREE.BoxGeometry(0.12, tankH - 0.1, tankD - 0.1), spmMat)
    spm.position.y = -0.45
    modelGroup.add(spm)

    // Liquid levels react gently to Osmosis vs Reverse Osmosis
    const levelShift =
      readout.mode === 'osmosis'
        ? 0.28
        : readout.mode === 'reverse'
          ? -0.22
          : 0
    const leftH = 1.55 - levelShift * 0.55
    const rightH = 1.55 + levelShift * 0.55

    const leftLiq = new THREE.Mesh(
      new THREE.BoxGeometry(tankW / 2 - 0.14, leftH, tankD - 0.18),
      leftWaterMat,
    )
    leftLiq.position.set(-tankW / 4 - 0.02, -1.7 + leftH / 2, 0)
    const rightLiq = new THREE.Mesh(
      new THREE.BoxGeometry(tankW / 2 - 0.14, rightH, tankD - 0.18),
      rightSolMat,
    )
    rightLiq.position.set(tankW / 4 + 0.02, -1.7 + rightH / 2, 0)
    modelGroup.add(leftLiq, rightLiq)

    // Pressure piston resting on right compartment
    const pistonY = -1.7 + rightH + 0.12
    const pistonHead = new THREE.Mesh(
      new THREE.BoxGeometry(tankW / 2 - 0.2, 0.18, tankD - 0.24),
      metalMat,
    )
    pistonHead.position.set(tankW / 4 + 0.02, pistonY, 0)
    const pistonRod = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.35, 20), metalMat)
    pistonRod.position.set(tankW / 4 + 0.02, pistonY + 0.72, 0)
    modelGroup.add(pistonHead, pistonRod)

    // Downward pressure arrow when P > 0
    if (pApp > 0.2) {
      const arrowLen = Math.min(0.95, 0.25 + (pApp / 25) * 0.7)
      const pShaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, arrowLen, 12),
        createAtomMaterial(teal),
      )
      pShaft.position.set(tankW / 4 + 0.68, pistonY + 0.55 + arrowLen / 2, 0)
      const pHead = new THREE.Mesh(
        new THREE.ConeGeometry(0.13, 0.26, 14),
        createAtomMaterial(teal),
      )
      pHead.rotation.z = Math.PI
      pHead.position.set(tankW / 4 + 0.68, pistonY + 0.45, 0)
      modelGroup.add(pShaft, pHead)
    }

    // Large amber solute particles (trapped in right compartment!)
    const soluteCount = Math.max(4, Math.min(18, Math.round(conc * 22)))
    const sGeo = new THREE.SphereGeometry(0.135, profile.sphereSegW, profile.sphereSegH)
    for (let i = 0; i < soluteCount; i++) {
      const rx = 0.42 + ((i * 0.67) % 1.95)
      const ry = -1.45 + ((i * 0.41) % Math.max(0.45, rightH - 0.3))
      const rz = -0.58 + ((i * 0.53) % 1.15)
      const sm = new THREE.Mesh(sGeo, soluteMat)
      sm.position.set(rx, ry, rz)
      modelGroup.add(sm)
    }

    // Small water solvent spheres drifting across membrane
    const wGeo = new THREE.SphereGeometry(0.085, 14, 12)
    const flowSign = readout.mode === 'osmosis' ? 1 : readout.mode === 'reverse' ? -1 : 0
    for (let i = 0; i < 6; i++) {
      let x = -1.2 + ((i / 6) + flowSign * phase * 0.14) % 1 * 2.4
      if (flowSign === 0) x = -0.6 + (i % 2) * 1.2 + Math.sin(phase + i) * 0.18
      if (x < -1.8) x += 3.6
      if (x > 1.8) x -= 3.6
      const y = -1.35 + (i % 3) * 0.42
      const z = ((i % 2) - 0.5) * 0.55
      const wm = new THREE.Mesh(wGeo, solventMat)
      wm.position.set(x, y, z)
      modelGroup.add(wm)
    }

    // Labels
    const lLbl = makeSprite('Pure Solvent', fgText, 0.48, bgBadge, borderBadge, 36)
    lLbl.position.set(-tankW / 4, 1.22, 0)
    const rLbl = makeSprite(`P = ${pApp.toFixed(1)} atm`, fgText, 0.48, bgBadge, borderBadge, 36)
    rLbl.position.set(tankW / 4 + 0.02, pistonY + 1.65, 0)
    const spmLbl = makeSprite('SPM', fgText, 0.34, bgBadge, borderBadge, 46)
    spmLbl.position.set(0, 1.18, 0)
    const statusLbl = makeSprite(readout.modeLabel, fgText, 0.62, bgBadge, borderBadge, 30)
    statusLbl.position.set(0, -1.6, 1.22)
    modelGroup.add(lLbl, rLbl, spmLbl, statusLbl)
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
    camera.position.set(1.2, 2.2, 9.2)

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
    controls.minDistance = 4.2
    controls.maxDistance = 16
    controls.target.set(0, 0, 0)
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
  }, [concentrationM, tempK, appliedPressureAtm, animPhase, isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    st.controls.target.set(0, 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, 9.4)
    st.controls.update()
  }, [resetTrigger])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          You can still adjust C, T, and pressure P to calculate π = CRT in the panel.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
