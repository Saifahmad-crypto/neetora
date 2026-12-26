import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { CftGeometry, CftOrbitalId } from '../../data/chemistry/cftData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
  createBrushedMetalMaterial,
  createFrostedOrbitalMaterial,
  createStudioEnvironment,
  createStudioFloor,
  createTeardropGeometry,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface CftCanvasProps {
  geometry: CftGeometry
  orbitalId: CftOrbitalId
  ligandApproach: number // 0 (far) .. 1 (close)
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.35
const DEFAULT_CAM_DIR = new THREE.Vector3(0.46, 0.36, 0.81).normalize()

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

function addAxisLine(group: THREE.Group, from: THREE.Vector3, to: THREE.Vector3, color: string | number) {
  const geo = new THREE.BufferGeometry().setFromPoints([from, to])
  group.add(
    new THREE.Line(
      geo,
      new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55 }),
    ),
  )
}

export function CftCanvas({
  geometry,
  orbitalId,
  ligandApproach,
  isDark,
  resetTrigger,
  autoRotate,
}: CftCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const propsRef = useRef({ geometry, orbitalId, ligandApproach, isDark, autoRotate })
  propsRef.current = { geometry, orbitalId, ligandApproach, isDark, autoRotate }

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
    const { geometry: geoMode, orbitalId: orb, ligandApproach: app, isDark: dark } = propsRef.current
    const { modelGroup, profile } = st
    clearGroup(modelGroup)

    const fgText = dark ? '#F1F5F2' : '#171B1A'
    const muted = dark ? '#7E8F86' : '#6A7871'
    const bgBadge = dark ? 'rgba(20, 28, 24, 0.88)' : 'rgba(255, 255, 255, 0.92)'
    const borderBadge = dark ? '#344139' : '#C8D6CE'
    const plusMat = createFrostedOrbitalMaterial(dark ? '#20A889' : '#087F70', 0.38)
    const minusMat = createFrostedOrbitalMaterial(dark ? '#CF7A5C' : '#B56347', 0.38)
    const metalMat = createBrushedMetalMaterial(dark ? '#AAB7AE' : '#58665E')
    const ligandMat = createAtomMaterial(dark ? '#E09A63' : '#B4652A')

    // x, y, z axes
    addAxisLine(modelGroup, new THREE.Vector3(-2.8, 0, 0), new THREE.Vector3(2.8, 0, 0), muted)
    addAxisLine(modelGroup, new THREE.Vector3(0, -2.5, 0), new THREE.Vector3(0, 2.5, 0), muted)
    addAxisLine(modelGroup, new THREE.Vector3(0, 0, -2.8), new THREE.Vector3(0, 0, 2.8), muted)
    const xL = makeSprite('x', muted, 0.28)
    xL.position.set(2.95, 0, 0)
    const yL = makeSprite('z', muted, 0.28) // physics/chem convention: vertical axis = z
    yL.position.set(0, 2.68, 0)
    const zL = makeSprite('y', muted, 0.28)
    zL.position.set(0, 0, 2.95)
    modelGroup.add(xL, yL, zL)

    // Central metal ion M
    const metal = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, profile.sphereSegW, profile.sphereSegH),
      metalMat,
    )
    modelGroup.add(metal)
    modelGroup.add(makeSprite('M', '#FFFFFF', 0.26))

    // Draw selected d orbital lobes (using vertical = z axis convention for chem)
    const lobeGeo = createTeardropGeometry(1.58, 0.44, profile.latheSegs)
    const addLobe = (dir: THREE.Vector3, mat: THREE.Material) => {
      const m = new THREE.Mesh(lobeGeo, mat)
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())
      modelGroup.add(m)
    }

    if (orb === 'dz2') {
      addLobe(new THREE.Vector3(0, 1, 0), plusMat)
      addLobe(new THREE.Vector3(0, -1, 0), plusMat)
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(0.76, 0.24, profile.lowEnd ? 14 : 20, 48),
        minusMat,
      )
      torus.rotation.x = Math.PI / 2
      modelGroup.add(torus)
    } else if (orb === 'dx2y2') {
      addLobe(new THREE.Vector3(1, 0, 0), plusMat)
      addLobe(new THREE.Vector3(-1, 0, 0), plusMat)
      addLobe(new THREE.Vector3(0, 0, 1), minusMat)
      addLobe(new THREE.Vector3(0, 0, -1), minusMat)
    } else if (orb === 'dxy') {
      addLobe(new THREE.Vector3(1, 0, 1), plusMat)
      addLobe(new THREE.Vector3(-1, 0, -1), plusMat)
      addLobe(new THREE.Vector3(1, 0, -1), minusMat)
      addLobe(new THREE.Vector3(-1, 0, 1), minusMat)
    } else if (orb === 'dxz') {
      addLobe(new THREE.Vector3(1, 1, 0), plusMat)
      addLobe(new THREE.Vector3(-1, -1, 0), plusMat)
      addLobe(new THREE.Vector3(1, -1, 0), minusMat)
      addLobe(new THREE.Vector3(-1, 1, 0), minusMat)
    } else {
      // dyz
      addLobe(new THREE.Vector3(0, 1, 1), plusMat)
      addLobe(new THREE.Vector3(0, -1, -1), plusMat)
      addLobe(new THREE.Vector3(0, 1, -1), minusMat)
      addLobe(new THREE.Vector3(0, -1, 1), minusMat)
    }

    // Approaching ligands
    const dist = 3.05 - Math.max(0, Math.min(1, app)) * 1.15 // 3.05 (far) -> 1.90 (close)
    const dirs =
      geoMode === 'octahedral'
        ? [
            new THREE.Vector3(1, 0, 0),
            new THREE.Vector3(-1, 0, 0),
            new THREE.Vector3(0, 1, 0),
            new THREE.Vector3(0, -1, 0),
            new THREE.Vector3(0, 0, 1),
            new THREE.Vector3(0, 0, -1),
          ]
        : [
            new THREE.Vector3(1, 1, 1).normalize(),
            new THREE.Vector3(1, -1, -1).normalize(),
            new THREE.Vector3(-1, 1, -1).normalize(),
            new THREE.Vector3(-1, -1, 1).normalize(),
          ]

    const ligGeo = new THREE.SphereGeometry(0.22, profile.sphereSegW, profile.sphereSegH)
    dirs.forEach((d) => {
      const pos = d.clone().multiplyScalar(dist)
      const lig = new THREE.Mesh(ligGeo, ligandMat)
      lig.position.copy(pos)
      modelGroup.add(lig)
      const lbl = makeSprite('L', '#FFFFFF', 0.24)
      lbl.position.copy(pos)
      modelGroup.add(lbl)
    })

    const isRepelled =
      (geoMode === 'octahedral' && (orb === 'dx2y2' || orb === 'dz2')) ||
      (geoMode === 'tetrahedral' && (orb === 'dxy' || orb === 'dyz' || orb === 'dxz'))
    const badgeText = isRepelled
      ? 'Higher energy (greater repulsion)'
      : 'Lower energy (less repulsion)'
    const badge = makeSprite(badgeText, fgText, 0.58, bgBadge, borderBadge, 30)
    badge.position.set(0, -2.05, 0)
    modelGroup.add(badge)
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
    camera.position.set(3.8, 3.0, 6.8)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    configureStudioRenderer(renderer, profile)
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    const envTex = createStudioEnvironment(renderer)
    scene.environment = envTex
    addStudioLighting(scene)

    const floor = createStudioFloor(STUDIO_FLOOR_Y, propsRef.current.isDark, profile, 3.5)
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
  }, [geometry, orbitalId, ligandApproach, isDark])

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
          You can still inspect the t₂g / eg splitting diagram, CFSE, and magnetic moment in the panel.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
