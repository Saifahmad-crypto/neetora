import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  ROLLING_BODIES,
  computeRollingStats,
} from '../../data/physics/rotationalData'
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

interface RotationalCanvasProps {
  inclineDeg: number
  lengthM: number
  massKg: number
  radiusScale: number
  simTime: number
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.35
const DEFAULT_CAM_DIR = new THREE.Vector3(0.48, 0.36, 0.8).normalize()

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

function createLaneLabel(text: string, fg: string, bg: string, border: string): THREE.Sprite {
  const tex = makeRetinaTextTexture(text, fg, bg, border, 54)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(0.95, 0.48, 1)
  sprite.renderOrder = 12
  return sprite
}

function disposeGroup(group: THREE.Group) {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose()
      if (obj.material instanceof THREE.Material) obj.material.dispose()
    }
    if (obj instanceof THREE.Sprite) {
      obj.material.map?.dispose()
      obj.material.dispose()
    }
  })
}

export function RotationalCanvas({
  inclineDeg,
  lengthM,
  radiusScale,
  simTime,
  isDark,
  resetTrigger,
  autoRotate,
}: RotationalCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGL())
  const latestRef = useRef({ inclineDeg, lengthM, radiusScale, simTime, isDark })
  latestRef.current = { inclineDeg, lengthM, radiusScale, simTime, isDark }

  const stateRef = useRef<{
    scene?: THREE.Scene
    camera?: THREE.PerspectiveCamera
    renderer?: THREE.WebGLRenderer
    controls?: OrbitControls
    rampGroup?: THREE.Group
    floor?: StudioFloorHandle
    profile?: StudioProfile
    bodies: Array<{
      id: string
      group: THREE.Group
      spinner: THREE.Group
      z: number
      radiusVis: number
    }>
    targetCamPos?: THREE.Vector3
  }>({ bodies: [] })

  const fitCamera = (instant = false) => {
    const st = stateRef.current
    const container = containerRef.current
    if (!st.camera || !st.controls || !container) return
    const w = container.clientWidth || 320
    const h = Math.max(container.clientHeight || 360, 1)
    const aspect = w / h
    const radius = 3.85
    const vFov = THREE.MathUtils.degToRad(st.camera.fov)
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(aspect, 0.55))
    const half = Math.min(vFov, hFov) / 2
    const dist = THREE.MathUtils.clamp((radius / Math.sin(half)) * 1.15, 6.4, 18)
    const nextPos = DEFAULT_CAM_DIR.clone().multiplyScalar(dist)
    if (instant) {
      st.camera.position.copy(nextPos)
      st.controls.target.set(0, 0, 0)
      st.targetCamPos = undefined
      st.controls.update()
    } else {
      st.targetCamPos = nextPos
    }
  }

  useEffect(() => {
    const container = containerRef.current
    if (!container || !webglOk) return

    const profile = detectStudioProfile()
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: profile.lowEnd ? 'low-power' : 'default',
      })
    } catch {
      setWebglOk(false)
      return
    }

    configureStudioRenderer(renderer, profile)
    const w0 = container.clientWidth || 320
    const h0 = Math.max(container.clientHeight || 360, 1)
    renderer.setSize(w0, h0)
    container.innerHTML = ''
    container.appendChild(renderer.domElement)
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.touchAction = 'none'

    const scene = new THREE.Scene()
    const envTex = createStudioEnvironment(renderer)
    scene.environment = envTex
    applyStudioDepthFog(scene, latestRef.current.isDark, profile)
    addStudioLighting(scene)

    const floor = createStudioFloor(STUDIO_FLOOR_Y, latestRef.current.isDark, profile, 3.6)
    scene.add(floor.group)

    const camera = new THREE.PerspectiveCamera(38, w0 / h0, 0.1, 60)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.065
    controls.enablePan = false
    controls.autoRotate = false
    controls.autoRotateSpeed = 1.0
    controls.minDistance = 4.0
    controls.maxDistance = 20
    controls.rotateSpeed = 0.72
    controls.zoomSpeed = 0.85

    const rampGroup = new THREE.Group()
    scene.add(rampGroup)

    stateRef.current = { scene, camera, renderer, controls, rampGroup, floor, profile, bodies: [] }
    fitCamera(true)

    let rafId = 0
    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const st = stateRef.current
      const { inclineDeg: deg, lengthM: L, simTime: t } = latestRef.current
      const rampVisLen = 5.4

      st.bodies.forEach((b) => {
        const spec = ROLLING_BODIES.find((r) => r.id === b.id)
        if (!spec) return
        const { accel } = computeRollingStats(spec, deg, L)
        const sMeters = Math.min(L, 0.5 * accel * t * t)
        const frac = sMeters / Math.max(L, 0.1)
        const x = -rampVisLen / 2 + 0.4 + frac * (rampVisLen - 0.8)
        b.group.position.set(x, b.radiusVis + 0.09, b.z)
        b.spinner.rotation.z = -(sMeters / Math.max(b.radiusVis, 0.12))
      })

      if (st.targetCamPos) {
        camera.position.lerp(st.targetCamPos, 0.12)
        controls.target.lerp(new THREE.Vector3(0, 0, 0), 0.12)
        if (camera.position.distanceTo(st.targetCamPos) < 0.03) {
          camera.position.copy(st.targetCamPos)
          controls.target.set(0, 0, 0)
          st.targetCamPos = undefined
        }
      }

      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    const onControlStart = () => {
      stateRef.current.targetCamPos = undefined
      controls.autoRotate = false
    }
    controls.addEventListener('start', onControlStart)

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return
      const w = container.clientWidth || 320
      const h = Math.max(container.clientHeight || 360, 1)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
      fitCamera(true)
    })
    resizeObserver.observe(container)

    return () => {
      window.cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      controls.removeEventListener('start', onControlStart)
      controls.dispose()
      floor.dispose()
      envTex.dispose()
      if (stateRef.current.rampGroup) disposeGroup(stateRef.current.rampGroup)
      renderer.dispose()
    }
  }, [webglOk])

  useEffect(() => {
    const st = stateRef.current
    if (!st.scene || !st.rampGroup || !st.profile) return

    applyStudioDepthFog(st.scene, isDark, st.profile)
    st.floor?.updateTheme(isDark)

    disposeGroup(st.rampGroup)
    st.rampGroup.clear()
    st.bodies = []

    const rampVisLen = 5.4
    const rampWidth = 3.5
    const rampMat = createBrushedMetalMaterial(isDark ? '#3B4842' : '#C5D2CB')
    const lineMat = createAtomMaterial(isDark ? '#F1F5F2' : '#171B1A')
    const bg = isDark ? '#19221E' : '#FFFFFF'
    const border = isDark ? '#344139' : '#D5DFD9'

    // Incline plane tilted down to the right (+x)
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(rampVisLen, 0.16, rampWidth), rampMat)
    st.rampGroup.add(ramp)

    // Finish line marker strip
    const finish = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.18, rampWidth - 0.1),
      createAtomMaterial(isDark ? '#20A889' : '#087F70'),
    )
    finish.position.set(rampVisLen / 2 - 0.4, 0.01, 0)
    st.rampGroup.add(finish)

    const radiusVis = 0.25 * radiusScale
    const laneZs = [-1.2, -0.4, 0.4, 1.2]

    ROLLING_BODIES.forEach((spec, idx) => {
      const mat = createAtomMaterial(isDark ? spec.colorDark : spec.colorLight)
      const group = new THREE.Group()
      const spinner = new THREE.Group()

      if (spec.id === 'solid_sphere') {
        spinner.add(new THREE.Mesh(new THREE.SphereGeometry(radiusVis, 28, 20), mat))
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(radiusVis * 2.04, 0.045, 0.06),
          lineMat,
        )
        spinner.add(stripe)
      } else if (spec.id === 'hollow_sphere') {
        const shellMat = createAtomMaterial(isDark ? spec.colorDark : spec.colorLight)
        shellMat.transparent = true
        shellMat.opacity = 0.74
        spinner.add(new THREE.Mesh(new THREE.SphereGeometry(radiusVis, 28, 20), shellMat))
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(radiusVis * 2.04, 0.045, 0.06),
          lineMat,
        )
        spinner.add(stripe)
      } else if (spec.id === 'disc') {
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radiusVis, radiusVis, 0.18, 32), mat)
        cyl.rotation.x = Math.PI / 2
        spinner.add(cyl)
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(radiusVis * 1.9, 0.045, 0.22), lineMat)
        spinner.add(spoke)
      } else {
        const torus = new THREE.Mesh(new THREE.TorusGeometry(radiusVis * 0.84, radiusVis * 0.17, 16, 36), mat)
        spinner.add(torus)
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(radiusVis * 1.65, 0.04, 0.12), lineMat)
        spinner.add(spoke)
      }

      group.add(spinner)
      const lbl = createLaneLabel(spec.shortLabel, isDark ? '#F1F5F2' : '#171B1A', bg, border)
      lbl.position.set(0, radiusVis + 0.38, 0)
      group.add(lbl)

      st.rampGroup!.add(group)
      st.bodies.push({ id: spec.id, group, spinner, z: laneZs[idx], radiusVis })
    })

    st.rampGroup.rotation.z = -THREE.MathUtils.degToRad(inclineDeg)
    st.rampGroup.position.set(0, 0.15, 0)
  }, [inclineDeg, radiusScale, isDark, webglOk])

  useEffect(() => {
    if (resetTrigger === 0) return
    fitCamera(false)
  }, [resetTrigger])

  useEffect(() => {
    const st = stateRef.current
    if (st.controls) st.controls.autoRotate = autoRotate
  }, [autoRotate, webglOk])

  if (!webglOk) {
    return (
      <div
        role="status"
        className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-[#D5DFD9] bg-[#F3F7F4] p-6 text-center dark:border-[#344139] dark:bg-[#141C18]"
      >
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          3D view is unavailable on this browser
        </p>
        <p className="mt-1.5 max-w-sm text-xs text-[#434D48] dark:text-[#AAB7AE]">
          WebGL could not be initialized. You can still inspect I, acceleration,
          and finishing order in the panel.
        </p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label="3D rotational motion rolling race down an incline"
    />
  )
}
