import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { computeCapacitor, type CapacitorParams } from '../../data/physics/capacitorData'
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

interface CapacitorCanvasProps {
  params: CapacitorParams
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.25
const DEFAULT_CAM_DIR = new THREE.Vector3(0.24, 0.28, 0.93).normalize()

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
  scale = 0.4,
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

export function CapacitorCanvas({
  params,
  isDark,
  resetTrigger,
  autoRotate,
}: CapacitorCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const propsRef = useRef({ params, isDark, autoRotate })
  propsRef.current = { params, isDark, autoRotate }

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
    const { params: p, isDark: dark } = propsRef.current
    const { modelGroup } = st
    clearGroup(modelGroup)

    const readout = computeCapacitor(p)
    const fgText = dark ? '#F1F5F2' : '#171B1A'
    const bgBadge = dark ? 'rgba(20, 28, 24, 0.90)' : 'rgba(255, 255, 255, 0.94)'
    const borderBadge = dark ? '#344139' : '#C8D6CE'
    const teal = dark ? '#20A889' : '#087F70'
    const amber = dark ? '#E09A63' : '#B4652A'

    const metalMat = createBrushedMetalMaterial(dark ? '#9BA8A6' : '#6A7A73')
    const copperMat = createCopperMaterial()
    const brassMat = createBrassMaterial(dark)
    const slabMat = createFrostedOrbitalMaterial(amber, 0.42)

    // Grounded lab plinth
    modelGroup.add(createLabPlinth(6.6, 3.0, -1.9, dark))

    const plateSize = 1.65 + ((p.areaCm2 - 40) / 160) * 1.15 // scales with A
    const halfGap = 0.55 + ((p.separationMm - 1.0) / 4.0) * 1.15 // scales with d
    const plateGeo = new THREE.BoxGeometry(0.14, plateSize, plateSize * 0.9)

    const pLeft = new THREE.Mesh(plateGeo, metalMat)
    pLeft.position.set(-halfGap, 0, 0)
    const pRight = new THREE.Mesh(plateGeo, metalMat)
    pRight.position.set(halfGap, 0, 0)
    modelGroup.add(pLeft, pRight)

    // +Q / -Q labels on plates
    const plusLbl = makeSprite('+Q', amber, 0.4, bgBadge, borderBadge, 46)
    plusLbl.position.set(-halfGap - 0.15, plateSize / 2 + 0.36, 0)
    const minusLbl = makeSprite('−Q', teal, 0.4, bgBadge, borderBadge, 46)
    minusLbl.position.set(halfGap + 0.15, plateSize / 2 + 0.36, 0)
    modelGroup.add(plusLbl, minusLbl)

    // Dielectric slab sliding in/out vertically
    if (p.slabInsert > 0.02 && p.dielectricK > 1) {
      const slabW = Math.max(0.2, halfGap * 2 - 0.22)
      const slabGeo = new THREE.BoxGeometry(slabW, plateSize * 0.92, plateSize * 0.84)
      const slab = new THREE.Mesh(slabGeo, slabMat)
      slab.position.y = (1 - p.slabInsert) * (plateSize + 0.85)
      modelGroup.add(slab)
      const kLbl = makeSprite(`K = ${p.dielectricK.toFixed(1)}`, fgText, 0.44, bgBadge, borderBadge, 38)
      kLbl.position.set(0, slab.position.y + plateSize * 0.55, 0.4)
      modelGroup.add(kLbl)
    }

    // Electric field lines (+ -> -) between plates
    const eNorm = Math.min(1, readout.eFieldVpm / 12000)
    const fieldMat = createAtomMaterial(teal)
    fieldMat.transparent = true
    fieldMat.opacity = 0.25 + eNorm * 0.65
    ;[-0.45, 0, 0.45].forEach((yOff) => {
      const len = Math.max(0.35, halfGap * 2 - 0.38)
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, len, 8), fieldMat)
      shaft.rotation.z = -Math.PI / 2
      shaft.position.set(-0.08, yOff * plateSize * 0.5, 0.45)
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.18, 10), fieldMat)
      tip.rotation.z = -Math.PI / 2
      tip.position.set(halfGap - 0.24, yOff * plateSize * 0.5, 0.45)
      modelGroup.add(shaft, tip)
    })

    // Copper leads & brass posts connecting down to plinth
    const leadGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.35, 10)
    const lL = new THREE.Mesh(leadGeo, copperMat)
    lL.position.set(-halfGap, -plateSize / 2 - 0.55, 0)
    const lR = new THREE.Mesh(leadGeo, copperMat)
    lR.position.set(halfGap, -plateSize / 2 - 0.55, 0)
    const bpGeo = new THREE.CylinderGeometry(0.09, 0.1, 0.18, 20)
    const bpL = new THREE.Mesh(bpGeo, brassMat)
    bpL.position.set(-halfGap, -1.7, 0)
    const bpR = new THREE.Mesh(bpGeo, brassMat)
    bpR.position.set(halfGap, -1.7, 0)
    modelGroup.add(lL, lR, bpL, bpR)

    // Battery status badge
    const batLbl = makeSprite(
      p.batteryConnected ? `Battery ON (${readout.voltageV.toFixed(1)} V)` : `Battery OFF (Q fixed)`,
      fgText,
      0.56,
      bgBadge,
      borderBadge,
      32,
    )
    batLbl.position.set(0, -1.55, 1.05)
    modelGroup.add(batLbl)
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
    camera.position.set(2.1, 2.3, 8.2)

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
    controls.minDistance = 4.0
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
  }, [params, isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    st.controls.target.set(0, 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, 8.6)
    st.controls.update()
  }, [resetTrigger])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          You can still adjust area, separation, and dielectric K to inspect C, Q, V, E, and stored energy.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
