import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  computePhotoelectric,
  freqToPhotonHex,
  type MetalSpec,
} from '../../data/physics/photoelectricData'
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

interface PhotoelectricCanvasProps {
  freq14: number
  intensityPct: number
  voltageV: number
  metal: MetalSpec
  animPhase: number
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.2
const DEFAULT_CAM_DIR = new THREE.Vector3(0.18, 0.28, 0.94).normalize()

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
  scale = 0.42,
  bg?: string,
  border?: string,
  fontSize = 48,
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

export function PhotoelectricCanvas({
  freq14,
  intensityPct,
  voltageV,
  metal,
  animPhase,
  isDark,
  resetTrigger,
  autoRotate,
}: PhotoelectricCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const propsRef = useRef({ freq14, intensityPct, voltageV, metal, animPhase, isDark, autoRotate })
  propsRef.current = { freq14, intensityPct, voltageV, metal, animPhase, isDark, autoRotate }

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
    const { freq14: f14, intensityPct: inten, voltageV: vCol, metal: m, animPhase: phase, isDark: dark } = propsRef.current
    const { modelGroup, profile } = st
    clearGroup(modelGroup)

    const fgText = dark ? '#F1F5F2' : '#171B1A'
    const bgBadge = dark ? 'rgba(20, 28, 24, 0.88)' : 'rgba(255, 255, 255, 0.92)'
    const borderBadge = dark ? '#344139' : '#C8D6CE'
    const teal = dark ? '#20A889' : '#087F70'
    const photonHex = freqToPhotonHex(f14)
    const readout = computePhotoelectric(f14, inten, vCol, m)

    const tubeMat = createFrostedOrbitalMaterial(dark ? '#9EC8BE' : '#B7D4CC', 0.14)
    const metalEmitMat = createBrushedMetalMaterial(m.color)
    const metalColMat = createBrushedMetalMaterial(dark ? '#6E7C75' : '#8A9891')
    const copperMat = createCopperMaterial()
    const photonMat = createAtomMaterial(photonHex)
    const elecMat = createAtomMaterial(teal)

    // Grounded lab plinth + twin tube cradle stands + brass binding posts
    const brassMat = createBrassMaterial(dark)
    modelGroup.add(createLabPlinth(6.4, 2.8, -1.9, dark))
    const cradleGeo = new THREE.BoxGeometry(0.28, 0.42, 1.8)
    const crL = new THREE.Mesh(cradleGeo, metalColMat)
    crL.position.set(-1.6, -1.58, 0)
    const crR = new THREE.Mesh(cradleGeo, metalColMat)
    crR.position.set(1.6, -1.58, 0)
    const bpGeo = new THREE.CylinderGeometry(0.085, 0.095, 0.18, 22)
    const bpL = new THREE.Mesh(bpGeo, brassMat)
    bpL.position.set(-2.6, -1.7, 0.85)
    const bpR = new THREE.Mesh(bpGeo, brassMat)
    bpR.position.set(2.6, -1.7, 0.85)
    modelGroup.add(crL, crR, bpL, bpR)

    // Evacuated glass cylinder
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(1.55, 1.55, 5.2, 32, 1, true),
      tubeMat,
    )
    tube.rotation.z = Math.PI / 2
    modelGroup.add(tube)

    // Emitter plate (left) & Collector plate (right)
    const plateGeo = new THREE.BoxGeometry(0.16, 1.85, 1.45)
    const emitter = new THREE.Mesh(plateGeo, metalEmitMat)
    emitter.position.set(-1.95, 0, 0)
    const collector = new THREE.Mesh(plateGeo, metalColMat)
    collector.position.set(1.95, 0, 0)
    modelGroup.add(emitter, collector)

    // Copper leads
    const leadGeo = new THREE.CylinderGeometry(0.05, 0.05, 1.0, 10)
    leadGeo.rotateZ(Math.PI / 2)
    const leadL = new THREE.Mesh(leadGeo, copperMat)
    leadL.position.set(-2.5, 0, 0)
    const leadR = new THREE.Mesh(leadGeo, copperMat)
    leadR.position.set(2.5, 0, 0)
    modelGroup.add(leadL, leadR)

    const eLbl = makeSprite(`Emitter (${m.symbol})`, fgText, 0.52, bgBadge, borderBadge, 38)
    eLbl.position.set(-1.95, -1.35, 0)
    const cLbl = makeSprite('Collector', fgText, 0.48, bgBadge, borderBadge, 40)
    cLbl.position.set(1.95, -1.35, 0)
    modelGroup.add(eLbl, cLbl)

    // Incoming photons angled down onto emitter
    const photonCount = Math.max(1, Math.round((inten / 100) * 6))
    const phGeo = new THREE.SphereGeometry(0.12, profile.sphereSegW, profile.sphereSegH)
    for (let i = 0; i < photonCount; i++) {
      const t = (phase * 0.6 + i / photonCount) % 1
      const x = -0.3 - t * 1.65
      const y = 2.1 - t * 2.1 + ((i % 3) - 1) * 0.18
      const ph = new THREE.Mesh(phGeo, photonMat)
      ph.position.set(x, y, ((i % 2) - 0.5) * 0.35)
      modelGroup.add(ph)
    }

    const nuLbl = makeSprite(`hν = ${readout.photonEnergyEv.toFixed(2)} eV`, fgText, 0.52, bgBadge, borderBadge, 38)
    nuLbl.position.set(-0.6, 2.15, 0)
    modelGroup.add(nuLbl)

    // Photoelectrons (emitted only if ν > ν0)
    if (readout.emits) {
      const eCount = Math.max(1, Math.round((inten / 100) * 7))
      const elGeo = new THREE.SphereGeometry(0.105, profile.sphereSegW, profile.sphereSegH)
      const stopped = vCol <= -readout.stoppingPotentialV
      for (let i = 0; i < eCount; i++) {
        const t = (phase * 0.75 + i / eCount) % 1
        // If voltage < -V0, electrons turn back before reaching collector
        const maxTravel = stopped ? 1.85 : 3.72
        const prog = stopped ? Math.sin(t * Math.PI) : t
        const x = -1.82 + prog * maxTravel
        const y = ((i % 3) - 1) * 0.42
        const z = ((i % 2) - 0.5) * 0.36
        const el = new THREE.Mesh(elGeo, elecMat)
        el.position.set(x, y, z)
        modelGroup.add(el)
      }
      if (stopped) {
        const stopLbl = makeSprite('Stopped (V ≤ −V₀)', fgText, 0.56, bgBadge, borderBadge, 36)
        stopLbl.position.set(0, 1.35, 0)
        modelGroup.add(stopLbl)
      }
    } else {
      const noLbl = makeSprite('ν < ν₀ (No emission)', fgText, 0.56, bgBadge, borderBadge, 36)
      noLbl.position.set(0, 1.15, 0)
      modelGroup.add(noLbl)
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
    camera.position.set(1.4, 2.2, 8.8)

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
  }, [freq14, intensityPct, voltageV, metal, animPhase, isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    st.controls.target.set(0, 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, 8.9)
    st.controls.update()
  }, [resetTrigger])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          You can still use the metal, frequency, intensity controls and graphs in the panel.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
