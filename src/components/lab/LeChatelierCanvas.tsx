import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { ConcSample } from '../../data/chemistry/leChatelierData'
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

interface LeChatelierCanvasProps {
  concentrations: ConcSample
  pressureAtm: number
  tempK: number
  catalystOn: boolean
  animPhase: number
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.25
const DEFAULT_CAM_DIR = new THREE.Vector3(0.18, 0.28, 0.94).normalize()
const CYL_RADIUS = 1.65
const BASE_Y = -1.62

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
  fontSize = 42,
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

export function LeChatelierCanvas({
  concentrations,
  pressureAtm,
  tempK,
  catalystOn,
  animPhase,
  isDark,
  resetTrigger,
  autoRotate,
}: LeChatelierCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const propsRef = useRef({
    concentrations,
    pressureAtm,
    tempK,
    catalystOn,
    animPhase,
    isDark,
    autoRotate,
  })
  propsRef.current = { concentrations, pressureAtm, tempK, catalystOn, animPhase, isDark, autoRotate }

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
    const { concentrations: conc, pressureAtm: pAtm, tempK: tK, catalystOn: cat, animPhase: phase, isDark: dark } =
      propsRef.current
    const { modelGroup, profile } = st
    clearGroup(modelGroup)

    const fgText = dark ? '#F1F5F2' : '#171B1A'
    const bgBadge = dark ? 'rgba(20, 28, 24, 0.90)' : 'rgba(255, 255, 255, 0.94)'
    const borderBadge = dark ? '#344139' : '#C8D6CE'
    const glassMat = createFrostedOrbitalMaterial(dark ? '#9EC8BE' : '#CFE2DC', 0.16)
    const metalMat = createBrushedMetalMaterial(dark ? '#8B9A94' : '#5E6C66')
    const n2Mat = createAtomMaterial(dark ? '#6A98C4' : '#3E6B96')
    const h2Mat = createAtomMaterial(dark ? '#E8EEEC' : '#F8FAF8')
    const nh3Mat = createAtomMaterial(dark ? '#20A889' : '#087F70')
    const catMat = createBrushedMetalMaterial(dark ? '#B87333' : '#965D27')

    // Grounded lab plinth
    modelGroup.add(createLabPlinth(5.2, 4.2, -1.9, dark))

    // Cylinder height reflects inverse pressure (Boyle's law: higher P -> smaller volume!)
    const gasHeight = Math.max(1.25, Math.min(2.75, 2.75 - ((pAtm - 50) / 250) * 1.45))
    const outerH = 3.05

    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(CYL_RADIUS, CYL_RADIUS, outerH, 36, 1, true),
      glassMat,
    )
    cyl.position.y = BASE_Y + outerH / 2
    modelGroup.add(cyl)

    // Bottom rim
    const bottomRim = new THREE.Mesh(
      new THREE.CylinderGeometry(CYL_RADIUS + 0.04, CYL_RADIUS + 0.04, 0.1, 36),
      metalMat,
    )
    bottomRim.position.y = BASE_Y - 0.05
    modelGroup.add(bottomRim)

    // Optional Fe catalyst bed
    if (cat) {
      const bed = new THREE.Mesh(
        new THREE.CylinderGeometry(CYL_RADIUS - 0.12, CYL_RADIUS - 0.12, 0.12, 32),
        catMat,
      )
      bed.position.y = BASE_Y + 0.06
      modelGroup.add(bed)
      const catLbl = makeSprite('Fe Catalyst', fgText, 0.42, bgBadge, borderBadge, 36)
      catLbl.position.set(0, BASE_Y + 0.18, CYL_RADIUS + 0.42)
      modelGroup.add(catLbl)
    }

    // Movable brushed-metal piston
    const pistonY = BASE_Y + gasHeight
    const pistonHead = new THREE.Mesh(
      new THREE.CylinderGeometry(CYL_RADIUS - 0.05, CYL_RADIUS - 0.05, 0.18, 36),
      metalMat,
    )
    pistonHead.position.y = pistonY + 0.09
    const pistonRod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.4, 20), metalMat)
    pistonRod.position.y = pistonY + 0.85
    modelGroup.add(pistonHead, pistonRod)

    // Particle counts synced to live [N2], [H2], [NH3]
    const nCount = Math.max(2, Math.round(conc.n2 * 10))
    const hCount = Math.max(2, Math.round(conc.h2 * 12))
    const aCount = Math.max(2, Math.round(conc.nh3 * 12))
    const tempSpeed = Math.sqrt(Math.max(300, tK) / 500)

    const placeSpecies = (
      count: number,
      radius: number,
      mat: THREE.Material,
      seedOffset: number,
    ) => {
      const geo = new THREE.SphereGeometry(radius, profile.lowEnd ? 12 : 18, profile.lowEnd ? 10 : 14)
      for (let i = 0; i < count; i++) {
        const s = i + seedOffset * 13.7
        const t = phase * tempSpeed * 0.45 + s
        const ang = (s * 2.3999) + Math.sin(t * 0.5) * 0.65
        const rad = (0.28 + ((i * 0.37) % 0.72)) * (CYL_RADIUS - 0.35)
        const yNorm = 0.5 + 0.42 * Math.sin(t * 0.85 + s * 1.1)
        const y = BASE_Y + 0.25 + yNorm * Math.max(0.5, gasHeight - 0.5)
        const m = new THREE.Mesh(geo, mat)
        m.position.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad)
        modelGroup.add(m)
      }
    }

    placeSpecies(nCount, 0.145, n2Mat, 1)
    placeSpecies(hCount, 0.095, h2Mat, 2)
    placeSpecies(aCount, 0.135, nh3Mat, 3)

    // Labels
    const pLbl = makeSprite(`P = ${pAtm} atm · T = ${tK} K`, fgText, 0.62, bgBadge, borderBadge, 32)
    pLbl.position.set(0, pistonY + 1.85, 0)
    modelGroup.add(pLbl)
    const rxnLbl = makeSprite('N₂ + 3H₂ ⇌ 2NH₃', fgText, 0.56, bgBadge, borderBadge, 34)
    rxnLbl.position.set(0, BASE_Y - 0.45, CYL_RADIUS + 0.55)
    modelGroup.add(rxnLbl)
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
    camera.position.set(1.4, 2.2, 8.6)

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
  }, [concentrations, pressureAtm, tempK, catalystOn, animPhase, isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    st.controls.target.set(0, 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, 8.8)
    st.controls.update()
  }, [resetTrigger])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          You can still change concentration, pressure, temperature, and catalyst and watch the live graph.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
