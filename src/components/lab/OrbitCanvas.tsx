import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { computeOrbitReadout } from '../../data/physics/orbitData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
  createBrushedMetalMaterial,
  createFrostedOrbitalMaterial,
  createStudioEnvironment,
  createStudioFloor,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface OrbitCanvasProps {
  vRatio: number // v / v_o
  thetaRad: number // orbital anomaly
  showKeplerAreas: boolean
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.35
const DEFAULT_CAM_DIR = new THREE.Vector3(0.18, 0.68, 0.71).normalize()
const R0 = 1.65 // launch distance from Earth center
const EARTH_R = 0.82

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
  sp.scale.set(scale * 1.6, scale * 0.8, 1)
  sp.renderOrder = 14
  return sp
}

function polarRadius(vRatio: number, theta: number): number {
  const p = R0 * vRatio * vRatio
  const e = vRatio * vRatio - 1 // signed eccentricity (negative => periapsis at pi, positive => periapsis at 0)
  const denom = 1 + e * Math.cos(theta)
  if (denom <= 0.14) return 8.2
  return Math.min(8.2, p / denom)
}

function addSectorMesh(
  group: THREE.Group,
  vRatio: number,
  startAngle: number,
  endAngle: number,
  mat: THREE.Material,
) {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  const segs = 18
  for (let i = 0; i <= segs; i++) {
    const a = startAngle + (i / segs) * (endAngle - startAngle)
    const r = polarRadius(vRatio, a)
    shape.lineTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  shape.closePath()
  const geo = new THREE.ShapeGeometry(shape)
  geo.rotateX(-Math.PI / 2)
  const mesh = new THREE.Mesh(geo, mat)
  mesh.position.y = -0.02
  group.add(mesh)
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

export function OrbitCanvas({
  vRatio,
  thetaRad,
  showKeplerAreas,
  isDark,
  resetTrigger,
  autoRotate,
}: OrbitCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const propsRef = useRef({ vRatio, thetaRad, showKeplerAreas, isDark, autoRotate })
  propsRef.current = { vRatio, thetaRad, showKeplerAreas, isDark, autoRotate }

  const stateRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    envTex: THREE.Texture
    floor: StudioFloorHandle
    modelGroup: THREE.Group
    profile: StudioProfile
    lastType: string
  } | null>(null)

  const rebuildScene = () => {
    const st = stateRef.current
    if (!st) return
    const { vRatio: vr, thetaRad: theta, showKeplerAreas: showKepler, isDark: dark } = propsRef.current
    const { modelGroup, profile } = st
    clearGroup(modelGroup)

    const readout = computeOrbitReadout(vr)
    const fgText = dark ? '#F1F5F2' : '#171B1A'
    const bgBadge = dark ? 'rgba(20, 28, 24, 0.90)' : 'rgba(255, 255, 255, 0.94)'
    const borderBadge = dark ? '#344139' : '#C8D6CE'
    const teal = dark ? '#20A889' : '#087F70'
    const amber = dark ? '#E09A63' : '#B4652A'

    // Earth & subtle atmosphere
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(EARTH_R, profile.sphereSegW, profile.sphereSegH),
      createAtomMaterial(dark ? '#3C759E' : '#4E8EB8'),
    )
    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(EARTH_R * 1.12, profile.sphereSegW, profile.sphereSegH),
      createFrostedOrbitalMaterial(dark ? '#6CAAD0' : '#96CBE8', 0.2),
    )
    modelGroup.add(earth, atmo)
    const eLbl = makeSprite('Earth', '#FFFFFF', 0.34)
    modelGroup.add(eLbl)

    // Build trajectory curve
    const pts: THREE.Vector3[] = []
    if (readout.type === 'escape') {
      for (let i = -38; i <= 38; i++) {
        const a = (i / 38) * Math.PI * 0.62
        const r = polarRadius(vr, a)
        if (r < 6.8) pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r))
      }
    } else if (readout.type === 'fall') {
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * Math.PI
        const r = polarRadius(vr, a)
        pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r))
        if (r <= EARTH_R * 0.98) break
      }
    } else {
      for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2
        const r = Math.min(5.2, polarRadius(vr, a))
        pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r))
      }
    }

    if (pts.length > 2) {
      const pathCurve = new THREE.CatmullRomCurve3(pts)
      const pathColor = readout.type === 'fall' ? '#CF6B62' : readout.type === 'escape' ? amber : teal
      modelGroup.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(pathCurve, 72, 0.026, 8, false),
          createAtomMaterial(pathColor),
        ),
      )
    }

    // Kepler's 2nd Law equal-area sectors (for elliptical / circular orbits)
    if (showKepler && (readout.type === 'elliptical' || readout.type === 'circular')) {
      const secMat = new THREE.MeshBasicMaterial({
        color: teal,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
      const secMat2 = new THREE.MeshBasicMaterial({
        color: amber,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
      // Equal area swept over equal Δt: Δθ_apogee = Δθ_perigee * (r_p/r_a)^2
      const rp = polarRadius(vr, 0)
      const ra = polarRadius(vr, Math.PI)
      const dTheta1 = 0.42
      const dTheta2 = Math.max(0.08, Math.min(0.65, dTheta1 * (rp / ra) * (rp / ra)))
      addSectorMesh(modelGroup, vr, -dTheta1 / 2, dTheta1 / 2, secMat)
      addSectorMesh(modelGroup, vr, Math.PI - dTheta2 / 2, Math.PI + dTheta2 / 2, secMat2)

      const kLbl = makeSprite('Equal areas in equal Δt', fgText, 0.62, bgBadge, borderBadge, 30)
      kLbl.position.set(0, 1.55, 0)
      modelGroup.add(kLbl)
    }

    // Satellite position
    const satAngle =
      readout.type === 'escape'
        ? Math.min(1.6, Math.max(-1.6, Math.sin(theta * 0.5) * 1.45))
        : readout.type === 'fall'
          ? (theta % Math.PI)
          : theta
    let satR = polarRadius(vr, satAngle)
    if (readout.type === 'fall' && satR < EARTH_R) satR = EARTH_R * 1.02
    const satPos = new THREE.Vector3(Math.cos(satAngle) * satR, 0, Math.sin(satAngle) * satR)

    const sat = new THREE.Group()
    sat.position.copy(satPos)
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, profile.sphereSegW, profile.sphereSegH),
      createBrushedMetalMaterial(dark ? '#D1B36A' : '#B89444'),
    )
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.04, 0.18),
      createAtomMaterial(teal),
    )
    sat.add(body, panel)
    modelGroup.add(sat)

    // Radius vector line (Earth -> Satellite)
    modelGroup.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), satPos]),
        new THREE.LineBasicMaterial({ color: dark ? '#8EA098' : '#58665E', transparent: true, opacity: 0.6 }),
      ),
    )

    const modeLbl = makeSprite(readout.label, fgText, 0.58, bgBadge, borderBadge, 34)
    modeLbl.position.set(0, -1.65, 0)
    modelGroup.add(modeLbl)

    if (st.lastType !== readout.type) {
      st.lastType = readout.type
      const dist = readout.type === 'elliptical' ? 11.2 : readout.type === 'escape' ? 12.0 : 8.6
      st.controls.target.set(readout.type === 'elliptical' ? -0.6 : 0, 0, 0)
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
    camera.position.set(1.6, 5.8, 6.2)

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
    controls.minDistance = 4.0
    controls.maxDistance = 22

    stateRef.current = { scene, camera, renderer, controls, envTex, floor, modelGroup, profile, lastType: '' }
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
  }, [vRatio, thetaRad, showKeplerAreas, isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    const readout = computeOrbitReadout(vRatio)
    const dist = readout.type === 'elliptical' ? 11.2 : readout.type === 'escape' ? 12.0 : 8.6
    st.controls.target.set(readout.type === 'elliptical' ? -0.6 : 0, 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, dist)
    st.controls.update()
  }, [resetTrigger, vRatio])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          You can still adjust launch speed to inspect orbital period, escape velocity, and energy bars.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
