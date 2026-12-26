import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { computeLcr, type LcrParams } from '../../data/physics/lcrData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createBrassMaterial,
  createBrushedMetalMaterial,
  createStudioEnvironment,
  createStudioFloor,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface LcrCanvasProps {
  params: LcrParams
  playing: boolean
  speedMul: 0.5 | 1 | 1.5
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.35
const DEFAULT_CAM_DIR = new THREE.Vector3(0.28, 0.22, 0.93).normalize()

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

function makeVectorArrow(color: string, radius = 0.045) {
  const g = new THREE.Group()
  const mat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, metalness: 0.1, clearcoat: 0.32 })
  const shaftGeo = new THREE.CylinderGeometry(radius, radius, 1, 16)
  shaftGeo.translate(0, 0.5, 0)
  const headGeo = new THREE.ConeGeometry(radius * 2.5, 0.24, 18)
  const shaft = new THREE.Mesh(shaftGeo, mat)
  const head = new THREE.Mesh(headGeo, mat)
  g.add(shaft, head)
  return { group: g, shaft, head, mat, shaftGeo, headGeo }
}

function setArrowLength(
  arrow: ReturnType<typeof makeVectorArrow>,
  len: number,
  angleZ: number,
  visible = true,
) {
  arrow.group.visible = visible && len > 0.16
  if (!arrow.group.visible) return
  arrow.group.rotation.z = angleZ - Math.PI / 2
  const sLen = Math.max(0.05, len - 0.2)
  arrow.shaft.scale.set(1, sLen, 1)
  arrow.head.position.set(0, Math.max(0.12, len - 0.12), 0)
}

function makeLabel(text: string, color: string, bg: string, scaleX = 1.05): THREE.Sprite {
  const tex = makeRetinaTextTexture(text, color, bg)
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
  const sp = new THREE.Sprite(mat)
  sp.scale.set(scaleX, scaleX * 0.32, 1)
  sp.renderOrder = 20
  return sp
}

export function LcrCanvas({
  params,
  playing,
  speedMul,
  isDark,
  resetTrigger,
  autoRotate,
}: LcrCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)
  const phaseRef = useRef(0)

  const latestRef = useRef({ params, playing, speedMul, isDark, autoRotate })
  latestRef.current = { params, playing, speedMul, isDark, autoRotate }

  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    controls: OrbitControls
    profile: StudioProfile
    envTex: THREE.Texture
    floor: StudioFloorHandle
    fitCamera: () => void
  } | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    if (!detectWebGL()) {
      setWebglOk(false)
      return
    }

    const profile = detectStudioProfile()
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' })
    configureStudioRenderer(renderer, profile)
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 420)
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const envTex = createStudioEnvironment(renderer)
    scene.environment = envTex
    applyStudioDepthFog(scene, isDark, profile)
    addStudioLighting(scene)

    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || 640) / Math.max(1, container.clientHeight || 420),
      0.1,
      100,
    )
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 4.2
    controls.maxDistance = 16
    controls.autoRotate = autoRotate
    controls.autoRotateSpeed = 0.45

    const floor = createStudioFloor(STUDIO_FLOOR_Y, isDark, profile, 3.2)
    scene.add(floor.group)

    // Brushed metal phasor dial ring in XY plane
    const dialGroup = new THREE.Group()
    const ringMat = createBrushedMetalMaterial(isDark ? '#4F5E57' : '#85938C')
    const dialRing = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.04, 16, 64), ringMat)
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.015, 12, 48), ringMat)
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), createBrassMaterial(isDark))
    dialGroup.add(dialRing, innerRing, hub)

    // Crosshairs
    const axisMat = new THREE.MeshBasicMaterial({ color: isDark ? '#3D4C44' : '#B6C4BC' })
    const hAxis = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.016, 0.016), axisMat)
    const vAxis = new THREE.Mesh(new THREE.BoxGeometry(0.016, 4.3, 0.016), axisMat)
    dialGroup.add(hAxis, vAxis)
    scene.add(dialGroup)

    // Rotating phasor group
    const phasorGroup = new THREE.Group()
    scene.add(phasorGroup)

    const vrArrow = makeVectorArrow(isDark ? '#20A889' : '#087F70', 0.045) // VR (in phase with I)
    const vlArrow = makeVectorArrow('#4A7AB5', 0.042) // VL (+90 deg)
    const vcArrow = makeVectorArrow('#B4652A', 0.042) // VC (-90 deg)
    const vArrow = makeVectorArrow(isDark ? '#F1F5F2' : '#1E2723', 0.055) // Resultant V
    const iArrow = makeVectorArrow(isDark ? '#6EE0C1' : '#0A685B', 0.028) // Current direction indicator
    iArrow.group.position.z = 0.08
    vrArrow.group.position.z = 0.03
    vlArrow.group.position.z = -0.02
    vcArrow.group.position.z = -0.02
    vArrow.group.position.z = 0.06
    phasorGroup.add(vrArrow.group, vlArrow.group, vcArrow.group, vArrow.group, iArrow.group)

    const lblBg = isDark ? 'rgba(20,28,24,0.88)' : 'rgba(248,250,248,0.92)'
    const lVR = makeLabel('Vʀ / I', isDark ? '#20A889' : '#087F70', lblBg, 0.92)
    const lVL = makeLabel('Vʟ', '#4A7AB5', lblBg, 0.62)
    const lVC = makeLabel('Vᴄ', '#B4652A', lblBg, 0.62)
    const lV = makeLabel('V', isDark ? '#F1F5F2' : '#171B1A', lblBg, 0.56)
    phasorGroup.add(lVR, lVL, lVC, lV)

    const fitCamera = () => {
      const box = new THREE.Box3(
        new THREE.Vector3(-2.45, -2.45, -0.8),
        new THREE.Vector3(2.45, 2.45, 0.8),
      )
      const size = box.getSize(new THREE.Vector3())
      const radius = size.length() * 0.5
      const vFov = THREE.MathUtils.degToRad(camera.fov)
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect)
      const dist = Math.max(radius / Math.sin(vFov / 2), radius / Math.sin(hFov / 2)) * 0.88
      controls.target.set(0, 0, 0)
      camera.position.copy(controls.target).addScaledVector(DEFAULT_CAM_DIR, dist)
      controls.update()
    }
    fitCamera()

    stateRef.current = { renderer, scene, camera, controls, profile, envTex, floor, fitCamera }

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth
      const h = container.clientHeight
      if (w < 10 || h < 10) return
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
      fitCamera()
    })
    ro.observe(container)

    let lastTime = performance.now()
    let rafId = 0
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate)
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now

      const cur = latestRef.current
      const info = computeLcr(cur.params)
      if (cur.playing) {
        const visualOmega = 0.7 + (cur.params.freqHz / 400) * 2.2
        phaseRef.current = (phaseRef.current + dt * visualOmega * cur.speedMul) % (Math.PI * 2)
      }

      const maxV = Math.max(info.vrV, info.vlV, info.vcV, 100, 1)
      const scale = 1.85 / maxV
      const lenVR = info.vrV * scale
      const lenVL = info.vlV * scale
      const lenVC = info.vcV * scale
      const lenV = Math.hypot(info.vrV, info.vlV - info.vcV) * scale

      const ang = phaseRef.current
      setArrowLength(vrArrow, lenVR, ang)
      setArrowLength(iArrow, Math.min(1.9, lenVR + 0.3), ang)
      setArrowLength(vlArrow, lenVL, ang + Math.PI / 2)
      setArrowLength(vcArrow, lenVC, ang - Math.PI / 2)
      setArrowLength(vArrow, lenV, ang + info.phiRad)

      const placeLbl = (sp: THREE.Sprite, r: number, a: number) => {
        sp.position.set(Math.cos(a) * (r + 0.32), Math.sin(a) * (r + 0.32), 0.12)
      }
      placeLbl(lVR, lenVR, ang)
      placeLbl(lVL, lenVL, ang + Math.PI / 2)
      placeLbl(lVC, lenVC, ang - Math.PI / 2)
      placeLbl(lV, lenV, ang + info.phiRad)
      lVL.visible = lenVL > 0.2
      lVC.visible = lenVC > 0.2

      vrArrow.mat.color.set(cur.isDark ? '#20A889' : '#087F70')
      vArrow.mat.color.set(cur.isDark ? '#F1F5F2' : '#1E2723')

      controls.update()
      renderer.render(scene, camera)
    }
    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
      controls.dispose()
      floor.dispose()
      envTex.dispose()
      ringMat.dispose()
      axisMat.dispose()
      ;[vrArrow, vlArrow, vcArrow, vArrow, iArrow].forEach((a) => {
        a.shaftGeo.dispose()
        a.headGeo.dispose()
        a.mat.dispose()
      })
      ;[lVR, lVL, lVC, lV].forEach((s) => {
        s.material.map?.dispose()
        s.material.dispose()
      })
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
      stateRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const s = stateRef.current
    if (!s) return
    applyStudioDepthFog(s.scene, isDark, s.profile)
  }, [isDark])

  useEffect(() => {
    const s = stateRef.current
    if (!s) return
    s.controls.autoRotate = autoRotate
  }, [autoRotate])

  useEffect(() => {
    if (resetTrigger > 0) stateRef.current?.fitCamera()
  }, [resetTrigger])

  if (!webglOk) {
    return (
      <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-[#D5DFD9] bg-[#F4F7F5] p-6 text-center dark:border-[#344139] dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL is unavailable on this browser
        </p>
        <p className="mt-1.5 max-w-sm text-xs text-[#434D48] dark:text-[#AAB7AE]">
          You can still adjust R, L, C, and frequency to inspect the resonance curve, f₀, and Q factor in the controls panel.
        </p>
      </div>
    )
  }

  return <div ref={containerRef} className="h-full w-full touch-none" />
}
