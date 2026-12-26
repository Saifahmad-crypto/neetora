import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { computeBohrTransition } from '../../data/physics/bohrData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
  createBrushedMetalMaterial,
  createStudioEnvironment,
  createStudioFloor,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface BohrCanvasProps {
  nInitial: number
  nFinal: number
  jumpProgress: number // 0..1 (1 => settled on nFinal)
  orbitPhase: number
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.35
const DEFAULT_CAM_DIR = new THREE.Vector3(0.08, 0.56, 0.82).normalize()

function orbitRadius(n: number): number {
  return 0.65 + (n - 1) * 0.52 // n=1..6 spaced cleanly for readability
}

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
  scale = 0.34,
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
  sp.scale.set(scale * 1.55, scale * 0.78, 1)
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

export function BohrCanvas({
  nInitial,
  nFinal,
  jumpProgress,
  orbitPhase,
  isDark,
  resetTrigger,
  autoRotate,
}: BohrCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const propsRef = useRef({ nInitial, nFinal, jumpProgress, orbitPhase, isDark, autoRotate })
  propsRef.current = { nInitial, nFinal, jumpProgress, orbitPhase, isDark, autoRotate }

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
    const {
      nInitial: ni,
      nFinal: nf,
      jumpProgress: jp,
      orbitPhase: ph,
      isDark: dark,
    } = propsRef.current
    const { modelGroup, profile } = st
    clearGroup(modelGroup)

    const fgText = dark ? '#F1F5F2' : '#171B1A'
    const bgBadge = dark ? 'rgba(20, 28, 24, 0.88)' : 'rgba(255, 255, 255, 0.92)'
    const borderBadge = dark ? '#344139' : '#C8D6CE'
    const teal = dark ? '#20A889' : '#087F70'
    const mutedRing = dark ? '#415048' : '#BAC8C0'
    const transition = computeBohrTransition(ni, nf)

    // Nucleus (p+)
    const nuc = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, profile.sphereSegW, profile.sphereSegH),
      createAtomMaterial(dark ? '#CF6B62' : '#B24A42'),
    )
    modelGroup.add(nuc)
    modelGroup.add(makeSprite('p⁺', '#FFFFFF', 0.34))

    // Orbits n = 1..6
    for (let n = 1; n <= 6; n++) {
      const r = orbitRadius(n)
      const isActive = n === ni || n === nf
      const ringMat = createBrushedMetalMaterial(isActive ? teal : mutedRing)
      ringMat.transparent = !isActive
      ringMat.opacity = isActive ? 0.92 : 0.45
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, isActive ? 0.026 : 0.014, 10, 72), ringMat)
      ring.rotation.x = Math.PI / 2
      modelGroup.add(ring)

      const nLbl = makeSprite(`n=${n}`, isActive ? fgText : mutedRing, 0.28, isActive ? bgBadge : undefined, isActive ? borderBadge : undefined, 46)
      nLbl.position.set(r, 0.14, 0)
      modelGroup.add(nLbl)
    }

    // Electron interpolating between r(ni) and r(nf)
    const rStart = orbitRadius(ni)
    const rEnd = orbitRadius(nf)
    const clampedJ = Math.max(0, Math.min(1, jp))
    const rCurr = rStart + (rEnd - rStart) * clampedJ
    const ex = Math.cos(ph) * rCurr
    const ez = Math.sin(ph) * rCurr

    const elec = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, profile.sphereSegW, profile.sphereSegH),
      createAtomMaterial(teal),
    )
    elec.position.set(ex, 0, ez)
    modelGroup.add(elec)
    const eLbl = makeSprite('e⁻', fgText, 0.28, bgBadge, borderBadge)
    eLbl.position.set(ex, 0.34, ez)
    modelGroup.add(eLbl)

    // Emitted photon wave packet moving radially outward after jump begins
    if (transition.deltaEEv > 0 && clampedJ > 0.15) {
      const emitT = (clampedJ - 0.15) / 0.85
      const pDist = rCurr + 0.35 + emitT * 2.4
      const dir = new THREE.Vector3(Math.cos(ph), 0.18, Math.sin(ph)).normalize()
      const pts: THREE.Vector3[] = []
      const perp = new THREE.Vector3(-dir.z, 0, dir.x).normalize()
      for (let i = 0; i <= 20; i++) {
        const s = i / 20
        const pos = dir.clone().multiplyScalar(pDist + s * 0.9)
        pos.addScaledVector(perp, Math.sin(s * Math.PI * 4) * 0.14)
        pts.push(pos)
      }
      const waveCurve = new THREE.CatmullRomCurve3(pts)
      const photonMesh = new THREE.Mesh(
        new THREE.TubeGeometry(waveCurve, 28, 0.036, 8, false),
        createAtomMaterial(transition.photonColor),
      )
      modelGroup.add(photonMesh)

      const phLbl = makeSprite(
        `${transition.seriesName} · ${Math.round(transition.wavelengthNm)} nm`,
        fgText,
        0.52,
        bgBadge,
        borderBadge,
        36,
      )
      phLbl.position.copy(dir.clone().multiplyScalar(pDist + 0.5)).add(new THREE.Vector3(0, 0.45, 0))
      modelGroup.add(phLbl)
    }

    // Model badge (explicitly stating it is a model)
    const modelLbl = makeSprite('Bohr Model (Hydrogen)', fgText, 0.58, bgBadge, borderBadge, 36)
    modelLbl.position.set(0, 2.35, 0)
    modelGroup.add(modelLbl)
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
    camera.position.set(0.8, 5.2, 7.6)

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
    controls.maxDistance = 18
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
  }, [nInitial, nFinal, jumpProgress, orbitPhase, isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    st.controls.target.set(0, 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, 9.2)
    st.controls.update()
  }, [resetTrigger])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          You can still select transitions (n = 1..6) and read E = −13.6/n² eV and spectral series in the panel.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
