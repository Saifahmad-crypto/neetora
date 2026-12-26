import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { GaussMode } from '../../data/physics/gaussData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
  createFrostedOrbitalMaterial,
  createStudioEnvironment,
  createStudioFloor,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface GaussCanvasProps {
  mode: GaussMode
  surfaceRadius: number // 0.7..2.5
  surfaceOffset: number // -2.4..2.4 (for point charge)
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.35
const DEFAULT_CAM_DIR = new THREE.Vector3(0.28, 0.3, 0.91).normalize()
const SHELL_RADIUS = 1.6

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

function addArrow(
  group: THREE.Group,
  start: THREE.Vector3,
  dir: THREE.Vector3,
  length: number,
  color: string | number,
  radius = 0.024,
) {
  const unit = dir.clone().normalize()
  const mat = createAtomMaterial(color)
  const headLen = Math.min(0.22, length * 0.35)
  const shaftLen = Math.max(0.05, length - headLen)
  const g = new THREE.Group()
  g.position.copy(start)
  g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, shaftLen, 8), mat)
  shaft.position.y = shaftLen / 2
  const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.5, headLen, 10), mat)
  head.position.y = shaftLen + headLen / 2
  g.add(shaft, head)
  group.add(g)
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

export function GaussCanvas({
  mode,
  surfaceRadius,
  surfaceOffset,
  isDark,
  resetTrigger,
  autoRotate,
}: GaussCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const propsRef = useRef({ mode, surfaceRadius, surfaceOffset, isDark, autoRotate })
  propsRef.current = { mode, surfaceRadius, surfaceOffset, isDark, autoRotate }

  const stateRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    envTex: THREE.Texture
    floor: StudioFloorHandle
    modelGroup: THREE.Group
    profile: StudioProfile
    lastMode: GaussMode | ''
  } | null>(null)

  const rebuildScene = () => {
    const st = stateRef.current
    if (!st) return
    const { mode: activeMode, surfaceRadius: sR, surfaceOffset: sOff, isDark: dark } = propsRef.current
    const { modelGroup, profile } = st
    clearGroup(modelGroup)

    const fgText = dark ? '#F1F5F2' : '#171B1A'
    const bgBadge = dark ? 'rgba(20, 28, 24, 0.90)' : 'rgba(255, 255, 255, 0.94)'
    const borderBadge = dark ? '#344139' : '#C8D6CE'
    const teal = dark ? '#20A889' : '#087F70'
    const amber = dark ? '#E09A63' : '#B4652A'
    const chargeMat = createAtomMaterial(amber)
    const gaussMat = createFrostedOrbitalMaterial(teal, 0.22)
    const wireEdgeMat = new THREE.LineBasicMaterial({
      color: teal,
      transparent: true,
      opacity: 0.48,
    })

    if (activeMode === 'point') {
      // Point charge +q at origin
      const qMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, profile.sphereSegW, profile.sphereSegH),
        chargeMat,
      )
      modelGroup.add(qMesh)
      modelGroup.add(makeSprite('+q', '#FFFFFF', 0.3))

      // Radial field lines
      const dirs = [
        new THREE.Vector3(1, 0, 0),
        new THREE.Vector3(-1, 0, 0),
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(0, -1, 0),
        new THREE.Vector3(0, 0, 1),
        new THREE.Vector3(0, 0, -1),
        new THREE.Vector3(1, 1, 0).normalize(),
        new THREE.Vector3(-1, 1, 0).normalize(),
        new THREE.Vector3(1, -1, 0).normalize(),
        new THREE.Vector3(-1, -1, 0).normalize(),
      ]
      dirs.forEach((d) => addArrow(modelGroup, d.clone().multiplyScalar(0.32), d, 2.35, amber))

      // Movable spherical Gaussian surface
      const gSphereGeo = new THREE.SphereGeometry(sR, profile.sphereSegW, profile.sphereSegH)
      const gSphere = new THREE.Mesh(gSphereGeo, gaussMat)
      gSphere.position.x = sOff
      modelGroup.add(gSphere)

      const inside = Math.abs(sOff) < sR
      const lbl = makeSprite(inside ? 'Φ = q / ε₀' : 'Φ = 0 (outside)', fgText, 0.56, bgBadge, borderBadge, 34)
      lbl.position.set(sOff, sR + 0.45, 0)
      modelGroup.add(lbl)
    } else if (activeMode === 'line') {
      // Charged wire along y-axis
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.6, 16), chargeMat)
      modelGroup.add(wire)

      // Radial field arrows outward from wire
      ;[-1.1, 0, 1.1].forEach((y) => {
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3
          const d = new THREE.Vector3(Math.cos(a), 0, Math.sin(a))
          addArrow(modelGroup, new THREE.Vector3(d.x * 0.14, y, d.z * 0.14), d, 2.1, amber)
        }
      })

      // Cylindrical Gaussian surface
      const cylGeo = new THREE.CylinderGeometry(sR * 0.85, sR * 0.85, 2.8, 32, 1, false)
      const cyl = new THREE.Mesh(cylGeo, gaussMat)
      modelGroup.add(cyl)
      modelGroup.add(new THREE.LineSegments(new THREE.EdgesGeometry(cylGeo), wireEdgeMat))

      const lbl = makeSprite('Φ = λL / ε₀', fgText, 0.54, bgBadge, borderBadge, 36)
      lbl.position.set(0, 1.85, 0)
      modelGroup.add(lbl)
    } else if (activeMode === 'sheet') {
      // Plane charged sheet in y-z plane
      const sheet = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 3.8, 3.6),
        createFrostedOrbitalMaterial(amber, 0.42),
      )
      modelGroup.add(sheet)

      // Perpendicular field lines on both sides
      ;[-0.85, 0, 0.85].forEach((y) => {
        ;[-0.85, 0.85].forEach((z) => {
          addArrow(modelGroup, new THREE.Vector3(0.12, y, z), new THREE.Vector3(1, 0, 0), 2.1, amber)
          addArrow(modelGroup, new THREE.Vector3(-0.12, y, z), new THREE.Vector3(-1, 0, 0), 2.1, amber)
        })
      })

      // Cylindrical pillbox Gaussian surface piercing sheet
      const pillGeo = new THREE.CylinderGeometry(0.75, 0.75, sR * 1.9, 28)
      pillGeo.rotateZ(Math.PI / 2)
      const pill = new THREE.Mesh(pillGeo, gaussMat)
      modelGroup.add(pill)
      modelGroup.add(new THREE.LineSegments(new THREE.EdgesGeometry(pillGeo), wireEdgeMat))

      const lbl = makeSprite('Φ = σA / ε₀', fgText, 0.54, bgBadge, borderBadge, 36)
      lbl.position.set(0, 1.4, 0)
      modelGroup.add(lbl)
    } else {
      // Charged hollow spherical shell (R = 1.6)
      const shell = new THREE.Mesh(
        new THREE.SphereGeometry(SHELL_RADIUS, profile.sphereSegW, profile.sphereSegH),
        createFrostedOrbitalMaterial(amber, 0.34),
      )
      modelGroup.add(shell)

      // Outward field lines ONLY outside shell
      const dirs = [
        new THREE.Vector3(1, 0, 0),
        new THREE.Vector3(-1, 0, 0),
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(0, -1, 0),
        new THREE.Vector3(0, 0, 1),
        new THREE.Vector3(0, 0, -1),
      ]
      dirs.forEach((d) => addArrow(modelGroup, d.clone().multiplyScalar(SHELL_RADIUS + 0.08), d, 1.35, amber))

      // Movable concentric Gaussian surface (r < R vs r >= R)
      const gSphere = new THREE.Mesh(
        new THREE.SphereGeometry(sR, profile.sphereSegW, profile.sphereSegH),
        gaussMat,
      )
      modelGroup.add(gSphere)

      const insideShell = sR < SHELL_RADIUS
      const lbl = makeSprite(
        insideShell ? 'r < R: E = 0, Φ = 0' : 'r ≥ R: Φ = Q / ε₀',
        fgText,
        0.58,
        bgBadge,
        borderBadge,
        32,
      )
      lbl.position.set(0, Math.max(sR, SHELL_RADIUS) + 0.55, 0)
      modelGroup.add(lbl)
    }

    if (st.lastMode !== activeMode) {
      st.lastMode = activeMode
      st.controls.target.set(0, 0, 0)
      st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, 8.8)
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
    camera.position.set(2.4, 2.6, 8.0)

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
    controls.maxDistance = 18

    stateRef.current = { scene, camera, renderer, controls, envTex, floor, modelGroup, profile, lastMode: '' }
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
  }, [mode, surfaceRadius, surfaceOffset, isDark])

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
          You can still switch Gauss Law cases and review flux Φ = q/ε₀ and electric field formulas in the panel.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
