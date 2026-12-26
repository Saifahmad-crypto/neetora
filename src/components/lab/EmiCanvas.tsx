import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { EmiTab, GeneratorParams } from '../../data/physics/emiData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
  createBrushedMetalMaterial,
  createCopperMaterial,
  createStudioEnvironment,
  createStudioFloor,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface EmiCanvasProps {
  tab: EmiTab
  // Tab 1 (Faraday / Lenz)
  magnetPole: 'N' | 'S'
  magnetPos: number // -1 (far) .. 1 (inside coil)
  inducedEmf: number // -1 .. 1 normalized for needle deflection
  // Tab 2 (AC Generator)
  genParams: GeneratorParams
  angleDeg: number
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.35
const DEFAULT_CAM_DIR = new THREE.Vector3(0.42, 0.34, 0.84).normalize()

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

function createLabel(text: string, fg: string, bg: string, border: string, scale = 0.56): THREE.Sprite {
  const tex = makeRetinaTextTexture(text, fg, bg, border, 60)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(scale * 1.4, scale * 0.7, 1)
  sprite.renderOrder = 14
  return sprite
}

function disposeGroup(group: THREE.Group) {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose()
      if (obj.material instanceof THREE.Material) obj.material.dispose()
    }
    if (obj instanceof THREE.Line) {
      obj.geometry?.dispose()
      if (obj.material instanceof THREE.Material) obj.material.dispose()
    }
    if (obj instanceof THREE.Sprite) {
      obj.material.map?.dispose()
      obj.material.dispose()
    }
  })
}

export function EmiCanvas({
  tab,
  magnetPole,
  magnetPos,
  inducedEmf,
  angleDeg,
  isDark,
  resetTrigger,
  autoRotate,
}: EmiCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGL())
  const latestRef = useRef({ tab, magnetPos, inducedEmf, angleDeg, isDark })
  latestRef.current = { tab, magnetPos, inducedEmf, angleDeg, isDark }

  const stateRef = useRef<{
    scene?: THREE.Scene
    camera?: THREE.PerspectiveCamera
    renderer?: THREE.WebGLRenderer
    controls?: OrbitControls
    contentGroup?: THREE.Group
    floor?: StudioFloorHandle
    profile?: StudioProfile
    magnetGroup?: THREE.Group
    needlePivot?: THREE.Group
    coilRotor?: THREE.Group
    targetCamPos?: THREE.Vector3
  }>({})

  const fitCamera = (instant = false) => {
    const st = stateRef.current
    const container = containerRef.current
    if (!st.camera || !st.controls || !container) return
    const w = container.clientWidth || 320
    const h = Math.max(container.clientHeight || 360, 1)
    const aspect = w / h
    const radius = latestRef.current.tab === 'faraday' ? 3.35 : 2.95
    const vFov = THREE.MathUtils.degToRad(st.camera.fov)
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(aspect, 0.55))
    const half = Math.min(vFov, hFov) / 2
    const dist = THREE.MathUtils.clamp((radius / Math.sin(half)) * 1.15, 5.5, 16.5)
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

    const floor = createStudioFloor(STUDIO_FLOOR_Y, latestRef.current.isDark, profile, 3.0)
    scene.add(floor.group)

    const camera = new THREE.PerspectiveCamera(38, w0 / h0, 0.1, 60)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.065
    controls.enablePan = false
    controls.autoRotate = false
    controls.autoRotateSpeed = 1.0
    controls.minDistance = 3.5
    controls.maxDistance = 18
    controls.rotateSpeed = 0.72
    controls.zoomSpeed = 0.85

    const contentGroup = new THREE.Group()
    scene.add(contentGroup)

    stateRef.current.scene = scene
    stateRef.current.camera = camera
    stateRef.current.renderer = renderer
    stateRef.current.controls = controls
    stateRef.current.contentGroup = contentGroup
    stateRef.current.floor = floor
    stateRef.current.profile = profile

    fitCamera(true)

    let rafId = 0
    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const st = stateRef.current
      const { magnetPos: mp, inducedEmf: emfVal, angleDeg: deg } = latestRef.current

      if (st.magnetGroup) {
        // Move magnet from x = -3.0 (outside) to x = -0.7 (inside coil)
        const targetX = -2.8 + (mp + 1) * 1.05
        st.magnetGroup.position.x += (targetX - st.magnetGroup.position.x) * 0.18
      }
      if (st.needlePivot) {
        const targetRot = -THREE.MathUtils.clamp(emfVal, -1, 1) * 1.1
        st.needlePivot.rotation.z += (targetRot - st.needlePivot.rotation.z) * 0.18
      }
      if (st.coilRotor) {
        // 0° = coil face normal aligned with +X (max flux, zero emf)
        st.coilRotor.rotation.z = THREE.MathUtils.degToRad(deg)
      }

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
      if (stateRef.current.contentGroup) disposeGroup(stateRef.current.contentGroup)
      renderer.dispose()
    }
  }, [webglOk])

  useEffect(() => {
    const st = stateRef.current
    if (!st.scene || !st.contentGroup || !st.profile) return

    applyStudioDepthFog(st.scene, isDark, st.profile)
    st.floor?.updateTheme(isDark)

    disposeGroup(st.contentGroup)
    st.contentGroup.clear()
    st.magnetGroup = undefined
    st.needlePivot = undefined
    st.coilRotor = undefined

    const copperMat = createCopperMaterial()
    const nMat = createAtomMaterial(isDark ? '#C97A71' : '#B8645B')
    const sMat = createAtomMaterial(isDark ? '#7490A8' : '#5B758C')
    const metalMat = createBrushedMetalMaterial(isDark ? '#5A6B64' : '#3C4A44')
    const bg = isDark ? '#19221E' : '#FFFFFF'
    const border = isDark ? '#344139' : '#D5DFD9'

    if (tab === 'faraday') {
      // Copper coil on right
      const curvePts: THREE.Vector3[] = []
      const turns = 7
      for (let i = 0; i <= 140; i++) {
        const t = i / 140
        const a = t * turns * Math.PI * 2
        curvePts.push(new THREE.Vector3(0.1 + t * 2.2, Math.cos(a) * 0.92, Math.sin(a) * 0.92))
      }
      const coilGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePts), 120, 0.06, 12, false)
      st.contentGroup.add(new THREE.Mesh(coilGeo, copperMat))

      // Bar magnet on left (flips N/S based on magnetPole)
      const magnetGroup = new THREE.Group()
      magnetGroup.position.set(-2.2, 0, 0)
      const halfGeo = new THREE.BoxGeometry(0.95, 0.56, 0.56)
      const frontIsN = magnetPole === 'N'
      const backHalf = new THREE.Mesh(halfGeo, frontIsN ? sMat : nMat)
      backHalf.position.x = -0.475
      const frontHalf = new THREE.Mesh(halfGeo, frontIsN ? nMat : sMat)
      frontHalf.position.x = 0.475
      magnetGroup.add(backHalf, frontHalf)

      const backLbl = createLabel(frontIsN ? 'S' : 'N', '#F8FAF8', 'transparent', 'transparent', 0.36)
      backLbl.position.set(-0.475, 0.55, 0)
      const frontLbl = createLabel(frontIsN ? 'N' : 'S', '#F8FAF8', 'transparent', 'transparent', 0.36)
      frontLbl.position.set(0.475, 0.55, 0)
      magnetGroup.add(backLbl, frontLbl)
      st.contentGroup.add(magnetGroup)
      st.magnetGroup = magnetGroup

      // Galvanometer dial mounted above the coil
      const dial = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68, 0.68, 0.12, 36),
        createAtomMaterial(isDark ? '#19221E' : '#F8FAF8'),
      )
      dial.rotation.x = Math.PI / 2
      dial.position.set(1.2, 1.72, 0)
      st.contentGroup.add(dial)

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.045, 14, 36), metalMat)
      rim.position.set(1.2, 1.72, 0.05)
      st.contentGroup.add(rim)

      const needlePivot = new THREE.Group()
      needlePivot.position.set(1.2, 1.72, 0.1)
      const needle = new THREE.Mesh(
        new THREE.BoxGeometry(0.045, 0.52, 0.02),
        createAtomMaterial(isDark ? '#2BC29F' : '#087F70'),
      )
      needle.position.y = 0.22
      needlePivot.add(needle)
      st.contentGroup.add(needlePivot)
      st.needlePivot = needlePivot

      const gLbl = createLabel('G', isDark ? '#2BC29F' : '#087F70', bg, border, 0.36)
      gLbl.position.set(1.2, 2.6, 0)
      st.contentGroup.add(gLbl)
    } else {
      // AC Generator: N & S pole shoes + rotating copper rectangular coil
      const poleGeo = new THREE.BoxGeometry(0.7, 2.3, 2.0)
      const nPole = new THREE.Mesh(poleGeo, nMat)
      nPole.position.set(-2.2, 0, 0)
      const sPole = new THREE.Mesh(poleGeo, sMat)
      sPole.position.set(2.2, 0, 0)
      st.contentGroup.add(nPole, sPole)

      const nLbl = createLabel('N', '#F8FAF8', 'transparent', 'transparent', 0.44)
      nLbl.position.set(-2.2, 1.48, 0)
      const sLbl = createLabel('S', '#F8FAF8', 'transparent', 'transparent', 0.44)
      sLbl.position.set(2.2, 1.48, 0)
      st.contentGroup.add(nLbl, sLbl)

      // Horizontal B field guide lines
      const bMat = new THREE.LineBasicMaterial({ color: isDark ? 0x6f8078 : 0x8ea098, transparent: true, opacity: 0.45 })
      ;[-0.65, 0, 0.65].forEach((y) => {
        const geo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(-1.82, y, 0),
          new THREE.Vector3(1.82, y, 0),
        ])
        st.contentGroup!.add(new THREE.Line(geo, bMat))
      })

      // Rotating copper coil loop
      const coilRotor = new THREE.Group()
      const framePts = [
        new THREE.Vector3(-0.95, 0, -0.78),
        new THREE.Vector3(0.95, 0, -0.78),
        new THREE.Vector3(0.95, 0, 0.78),
        new THREE.Vector3(-0.95, 0, 0.78),
        new THREE.Vector3(-0.95, 0, -0.78),
      ]
      const loopCurve = new THREE.CatmullRomCurve3(framePts, false, 'catmullrom', 0.05)
      const loopMesh = new THREE.Mesh(
        new THREE.TubeGeometry(loopCurve, 64, 0.075, 12, false),
        copperMat,
      )
      coilRotor.add(loopMesh)

      // Normal vector arrow (perpendicular to coil plane)
      const normArrow = new THREE.ArrowHelper(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(0, 0, 0),
        1.25,
        isDark ? 0x2bc29f : 0x087f70,
        0.24,
        0.14,
      )
      coilRotor.add(normArrow)

      // Axle shaft along Z
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.5, 16), metalMat)
      shaft.rotation.x = Math.PI / 2
      coilRotor.add(shaft)

      st.contentGroup.add(coilRotor)
      st.coilRotor = coilRotor
    }

    fitCamera(true)
  }, [tab, magnetPole, isDark, webglOk])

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
          WebGL could not be initialized. You can still use the sliders and
          synced flux/emf graphs in the panel.
        </p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label={tab === 'faraday' ? '3D Faraday and Lenz law coil' : '3D AC generator'}
    />
  )
}
