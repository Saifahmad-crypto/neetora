import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { CurrentFieldParams } from '../../data/physics/currentFieldData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
  createCopperMaterial,
  createStudioEnvironment,
  createStudioFloor,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface CurrentFieldCanvasProps {
  params: CurrentFieldParams
  playing: boolean
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.4
const DEFAULT_CAM_DIR = new THREE.Vector3(0.58, 0.36, 0.73).normalize()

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

function createTagSprite(text: string, fg: string, bg: string, border: string): THREE.Sprite {
  const tex = makeRetinaTextTexture(text, fg, bg, border, 58)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(0.78, 0.39, 1)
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

export function CurrentFieldCanvas({
  params,
  playing,
  isDark,
  resetTrigger,
  autoRotate,
}: CurrentFieldCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGL())
  const latestRef = useRef({ params, playing, isDark })
  latestRef.current = { params, playing, isDark }

  const stateRef = useRef<{
    scene?: THREE.Scene
    camera?: THREE.PerspectiveCamera
    renderer?: THREE.WebGLRenderer
    controls?: OrbitControls
    contentGroup?: THREE.Group
    floor?: StudioFloorHandle
    profile?: StudioProfile
    currentDots: THREE.Mesh[]
    probeMesh?: THREE.Mesh
    probeLabel?: THREE.Sprite
    targetCamPos?: THREE.Vector3
    phase: number
  }>({ currentDots: [], phase: 0 })

  const fitCamera = (instant = false) => {
    const st = stateRef.current
    const container = containerRef.current
    if (!st.camera || !st.controls || !container) return
    const w = container.clientWidth || 320
    const h = Math.max(container.clientHeight || 360, 1)
    const aspect = w / h
    const radius = 3.1
    const vFov = THREE.MathUtils.degToRad(st.camera.fov)
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(aspect, 0.55))
    const half = Math.min(vFov, hFov) / 2
    const dist = THREE.MathUtils.clamp((radius / Math.sin(half)) * 1.16, 5.6, 16)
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

    const floor = createStudioFloor(STUDIO_FLOOR_Y, latestRef.current.isDark, profile, 2.75)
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

    let lastTs = performance.now()
    let rafId = 0
    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate)
      const dt = Math.min((now - lastTs) / 1000, 0.05)
      lastTs = now
      const st = stateRef.current
      const { params: p, playing: isPlay } = latestRef.current
      const dirSign = p.reversed ? -1 : 1
      if (isPlay) st.phase = (st.phase + dt * 0.35 * dirSign * Math.max(0.6, p.currentA / 4) + 1) % 1

      // Animate conventional current dots
      const dots = st.currentDots
      if (p.tab === 'straight') {
        dots.forEach((dot, i) => {
          const t = (st.phase + i / dots.length) % 1
          dot.position.set(0, -2.0 + t * 4.0, 0)
        })
        if (st.probeMesh && st.probeLabel) {
          const rVis = THREE.MathUtils.clamp((p.probeRCm / 10) * 1.9, 0.55, 2.05)
          st.probeMesh.position.set(rVis, 0, 0)
          st.probeLabel.position.set(rVis, 0.42, 0)
        }
      } else if (p.tab === 'loop') {
        const R = 1.45
        dots.forEach((dot, i) => {
          const t = (st.phase + i / dots.length) % 1
          const ang = t * Math.PI * 2
          dot.position.set(Math.cos(ang) * R, 0, Math.sin(ang) * R)
        })
        if (st.probeMesh && st.probeLabel) {
          st.probeMesh.position.set(0, 0, 0)
          st.probeLabel.position.set(0, 0.44, 0)
        }
      } else {
        const turns = 6
        const len = 3.4
        const rad = 1.0
        dots.forEach((dot, i) => {
          const t = (st.phase + i / dots.length) % 1
          const ang = t * turns * Math.PI * 2
          dot.position.set(-len / 2 + t * len, Math.cos(ang) * rad, Math.sin(ang) * rad)
        })
        if (st.probeMesh && st.probeLabel) {
          const x = p.solenoidProbeZ * 1.35
          st.probeMesh.position.set(x, 0, 0)
          st.probeLabel.position.set(x, 0.42, 0)
        }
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
    rafId = window.requestAnimationFrame(animate)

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
    st.currentDots = []

    const copperMat = createCopperMaterial()
    const bHex = isDark ? 0x2bc29f : 0x087f70
    const bMat = new THREE.LineBasicMaterial({ color: bHex, transparent: true, opacity: 0.78 })
    const dotMat = new THREE.MeshStandardMaterial({
      color: isDark ? '#F1F5F2' : '#171B1A',
      roughness: 0.4,
      metalness: 0.1,
    })
    const probeMat = createAtomMaterial(isDark ? '#D49A6A' : '#C48A5A')
    const dirSign = params.reversed ? -1 : 1
    const bg = isDark ? '#19221E' : '#FFFFFF'
    const border = isDark ? '#344139' : '#D5DFD9'
    const dotGeo = new THREE.SphereGeometry(0.11, 16, 12)

    if (params.tab === 'straight') {
      // Vertical copper wire
      const wire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.085, 4.2, st.profile.lowEnd ? 14 : 24),
        copperMat,
      )
      st.contentGroup.add(wire)

      // Concentric circular B field rings with arrows
      ;[0.85, 1.45, 2.0].forEach((r) => {
        const pts: THREE.Vector3[] = []
        for (let i = 0; i <= 48; i++) {
          const a = (i / 48) * Math.PI * 2
          pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r))
        }
        st.contentGroup!.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), bMat))
        const arrowDir = new THREE.Vector3(0, 0, -dirSign)
        st.contentGroup!.add(
          new THREE.ArrowHelper(arrowDir, new THREE.Vector3(r, 0, 0), 0.35, bHex, 0.2, 0.12),
        )
      })

      for (let i = 0; i < 6; i++) {
        const m = new THREE.Mesh(dotGeo, dotMat)
        st.contentGroup.add(m)
        st.currentDots.push(m)
      }
    } else if (params.tab === 'loop') {
      const R = 1.45
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(R, 0.085, st.profile.lowEnd ? 14 : 24, st.profile.lowEnd ? 36 : 64),
        copperMat,
      )
      ring.rotation.x = Math.PI / 2
      st.contentGroup.add(ring)

      // Axial B arrow at center
      st.contentGroup.add(
        new THREE.ArrowHelper(
          new THREE.Vector3(0, dirSign, 0),
          new THREE.Vector3(0, -1.1 * dirSign, 0),
          2.2,
          bHex,
          0.26,
          0.16,
        ),
      )

      // Dipole-like B loops threading the ring
      ;[0.75, -0.75].forEach((side) => {
        const curve = new THREE.EllipseCurve(side * 1.15, 0, 0.85, 1.35, 0, Math.PI * 2, false, 0)
        const pts = curve.getPoints(40).map((p) => new THREE.Vector3(p.x, p.y, 0))
        st.contentGroup!.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), bMat))
      })

      for (let i = 0; i < 8; i++) {
        const m = new THREE.Mesh(dotGeo, dotMat)
        st.contentGroup.add(m)
        st.currentDots.push(m)
      }
    } else {
      // Copper helical solenoid coil along X-axis
      const turns = 6
      const len = 3.4
      const rad = 1.0
      const curvePts: THREE.Vector3[] = []
      for (let i = 0; i <= 140; i++) {
        const t = i / 140
        const a = t * turns * Math.PI * 2
        curvePts.push(new THREE.Vector3(-len / 2 + t * len, Math.cos(a) * rad, Math.sin(a) * rad))
      }
      const coilCurve = new THREE.CatmullRomCurve3(curvePts)
      const coilGeo = new THREE.TubeGeometry(coilCurve, st.profile.lowEnd ? 90 : 150, 0.065, 12, false)
      st.contentGroup.add(new THREE.Mesh(coilGeo, copperMat))

      // Uniform interior field lines with direction arrows
      ;[-0.45, 0, 0.45].forEach((yOff) => {
        st.contentGroup!.add(
          new THREE.ArrowHelper(
            new THREE.Vector3(dirSign, 0, 0),
            new THREE.Vector3(-1.9 * dirSign, yOff, 0),
            3.8,
            bHex,
            0.24,
            0.13,
          ),
        )
      })

      for (let i = 0; i < 10; i++) {
        const m = new THREE.Mesh(dotGeo, dotMat)
        st.contentGroup.add(m)
        st.currentDots.push(m)
      }
    }

    // Movable Probe marker
    const probeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 16), probeMat)
    const probeLabel = createTagSprite('Probe', isDark ? '#E3B287' : '#8F5A32', bg, border)
    st.contentGroup.add(probeMesh, probeLabel)
    st.probeMesh = probeMesh
    st.probeLabel = probeLabel
  }, [params.tab, params.reversed, isDark, webglOk])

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
          WebGL could not be initialized. You can still use the sliders and live
          B-field formula readouts in the panel.
        </p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label={`3D magnetic field of ${params.tab}`}
    />
  )
}
