import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  computeMagneticReadout,
  type MagneticParams,
} from '../../data/physics/magneticChargeData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
  createStudioEnvironment,
  createStudioFloor,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface MagneticChargeCanvasProps {
  params: MagneticParams
  playing: boolean
  speed: 0.5 | 1 | 1.5
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.45
const DEFAULT_CAM_DIR = new THREE.Vector3(0.62, 0.34, 0.71).normalize()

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
  const tex = makeRetinaTextTexture(text, fg, bg, border, 68)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(0.62, 0.31, 1)
  sprite.renderOrder = 14
  return sprite
}

export function MagneticChargeCanvas({
  params,
  playing,
  speed,
  isDark,
  resetTrigger,
  autoRotate,
}: MagneticChargeCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGL())
  const latestRef = useRef({ params, playing, speed, isDark })
  latestRef.current = { params, playing, speed, isDark }

  const stateRef = useRef<{
    scene?: THREE.Scene
    camera?: THREE.PerspectiveCamera
    renderer?: THREE.WebGLRenderer
    controls?: OrbitControls
    floor?: StudioFloorHandle
    profile?: StudioProfile
    particle?: THREE.Mesh
    particleMat?: THREE.MeshPhysicalMaterial
    particleLabel?: THREE.Sprite
    trailLine?: THREE.Line
    trailPositions?: Float32Array
    vArrow?: THREE.ArrowHelper
    bArrow?: THREE.ArrowHelper
    fArrow?: THREE.ArrowHelper
    vLabel?: THREE.Sprite
    bLabel?: THREE.Sprite
    fLabel?: THREE.Sprite
    fieldGroup?: THREE.Group
    targetCamPos?: THREE.Vector3
    simTime: number
  }>({ simTime: 0 })

  const fitCamera = (instant = false) => {
    const st = stateRef.current
    const container = containerRef.current
    if (!st.camera || !st.controls || !container) return
    const w = container.clientWidth || 320
    const h = Math.max(container.clientHeight || 360, 1)
    const aspect = w / h
    const radius = 3.2
    const vFov = THREE.MathUtils.degToRad(st.camera.fov)
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(aspect, 0.55))
    const half = Math.min(vFov, hFov) / 2
    const dist = THREE.MathUtils.clamp((radius / Math.sin(half)) * 1.15, 5.8, 16.5)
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

    const floor = createStudioFloor(STUDIO_FLOOR_Y, latestRef.current.isDark, profile, 2.8)
    scene.add(floor.group)

    const camera = new THREE.PerspectiveCamera(38, w0 / h0, 0.1, 60)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.065
    controls.enablePan = false
    controls.autoRotate = false
    controls.autoRotateSpeed = 1.0
    controls.minDistance = 3.5
    controls.maxDistance = 20
    controls.rotateSpeed = 0.72
    controls.zoomSpeed = 0.85

    // Subtle vertical B-field guide lines along +y
    const fieldGroup = new THREE.Group()
    const fieldMat = new THREE.LineBasicMaterial({
      color: latestRef.current.isDark ? 0x5c7269 : 0x8ea098,
      transparent: true,
      opacity: 0.42,
    })
    const coords = [-2.0, 0, 2.0]
    coords.forEach((x) => {
      coords.forEach((z) => {
        const geo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(x, -2.3, z),
          new THREE.Vector3(x, 2.3, z),
        ])
        fieldGroup.add(new THREE.Line(geo, fieldMat))
      })
    })
    scene.add(fieldGroup)

    // Charged particle
    const particleMat = createAtomMaterial('#087F70')
    const particleGeo = new THREE.SphereGeometry(0.24, profile.sphereSegW, profile.sphereSegH)
    const particle = new THREE.Mesh(particleGeo, particleMat)
    scene.add(particle)

    const bg = latestRef.current.isDark ? '#19221E' : '#FFFFFF'
    const border = latestRef.current.isDark ? '#344139' : '#D5DFD9'
    const particleLabel = createTagSprite('+q', '#087F70', bg, border)
    scene.add(particleLabel)

    // Trajectory trail
    const maxPts = 180
    const trailPositions = new Float32Array(maxPts * 3)
    const trailGeo = new THREE.BufferGeometry()
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3))
    const trailMat = new THREE.LineBasicMaterial({
      color: 0x087f70,
      transparent: true,
      opacity: 0.85,
    })
    const trailLine = new THREE.Line(trailGeo, trailMat)
    scene.add(trailLine)

    // Live vector arrows (v, B, F)
    const vArrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1.1, 0x087f70, 0.24, 0.14)
    const bArrow = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(), 0.95, 0x5c6b64, 0.2, 0.12)
    const fArrow = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(), 0.95, 0xb86f52, 0.22, 0.13)
    scene.add(vArrow, bArrow, fArrow)

    const vLabel = createTagSprite('v', '#087F70', bg, border)
    const bLabel = createTagSprite('B', '#5C6B64', bg, border)
    const fLabel = createTagSprite('F', '#B86F52', bg, border)
    scene.add(vLabel, bLabel, fLabel)

    stateRef.current = {
      scene,
      camera,
      renderer,
      controls,
      floor,
      profile,
      particle,
      particleMat,
      particleLabel,
      trailLine,
      trailPositions,
      vArrow,
      bArrow,
      fArrow,
      vLabel,
      bLabel,
      fLabel,
      fieldGroup,
      simTime: 0,
    }

    fitCamera(true)

    let lastTs = performance.now()
    let rafId = 0

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate)
      const dt = Math.min((now - lastTs) / 1000, 0.05)
      lastTs = now

      const st = stateRef.current
      const { params: p, playing: isPlay, speed: spd, isDark: dark } = latestRef.current
      const ro = computeMagneticReadout(p)
      if (isPlay) st.simTime += dt * spd * 1.15

      // Visual scaling keeps straight line, circle, and helix clearly framed inside the studio box
      const qSign = p.q >= 0 ? 1 : -1
      const rVis = ro.pathType === 'Straight line' ? 0 : THREE.MathUtils.clamp(ro.radius * 0.42, 0.55, 1.85)
      const omegaVis = ro.omega * 0.65 * qSign
      const vParVis = ro.vPar * 0.45

      const posAt = (t: number) => {
        const angle = omegaVis * t
        const x = rVis * Math.cos(angle)
        const z = rVis * Math.sin(angle)
        // Loop y cleanly inside [-1.85, 1.85] for helix & straight line
        let y = 0
        if (ro.pathType !== 'Circle') {
          const span = 3.6
          const raw = (vParVis * t) % span
          y = ((raw + span) % span) - span / 2
        }
        return new THREE.Vector3(x, y, z)
      }

      const pNow = posAt(st.simTime)
      if (st.particle) {
        st.particle.position.copy(pNow)
        st.particleMat?.color.set(
          p.q >= 0
            ? dark ? '#20A889' : '#087F70'
            : dark ? '#C98367' : '#B86F52',
        )
      }
      if (st.particleLabel) {
        st.particleLabel.position.set(pNow.x, pNow.y + 0.42, pNow.z)
      }

      // Compute trail (avoid vertical wrap jump line)
      if (st.trailPositions && st.trailLine) {
        const trailSpan = ro.pathType === 'Circle' ? (2 * Math.PI) / Math.max(Math.abs(omegaVis), 0.25) : 3.2
        for (let i = 0; i < maxPts; i++) {
          const frac = i / (maxPts - 1)
          const pt = posAt(st.simTime - (1 - frac) * trailSpan)
          st.trailPositions[i * 3] = pt.x
          st.trailPositions[i * 3 + 1] = pt.y
          st.trailPositions[i * 3 + 2] = pt.z
        }
        st.trailLine.geometry.attributes.position.needsUpdate = true
      }

      // Velocity, B-field, and Force vectors at particle
      const angle = omegaVis * st.simTime
      const vDir = new THREE.Vector3(
        -Math.sin(angle) * rVis * Math.sign(omegaVis || 1),
        vParVis,
        Math.cos(angle) * rVis * Math.sign(omegaVis || 1),
      )
      if (vDir.lengthSq() < 1e-4) vDir.set(0, p.thetaDeg > 90 ? -1 : 1, 0)
      vDir.normalize()

      const bDir = new THREE.Vector3(0, 1, 0)
      const fVec = new THREE.Vector3().crossVectors(vDir, bDir).multiplyScalar(qSign)
      const fMag = fVec.length()

      if (st.vArrow && st.vLabel) {
        st.vArrow.position.copy(pNow)
        st.vArrow.setDirection(vDir)
        st.vArrow.setLength(1.1, 0.22, 0.13)
        st.vLabel.position.copy(pNow).addScaledVector(vDir, 1.32)
      }
      if (st.bArrow && st.bLabel) {
        st.bArrow.position.copy(pNow)
        st.bArrow.setDirection(bDir)
        st.bArrow.setLength(0.95, 0.19, 0.11)
        st.bLabel.position.copy(pNow).addScaledVector(bDir, 1.18)
      }
      if (st.fArrow && st.fLabel) {
        const showF = fMag > 0.08
        st.fArrow.visible = showF
        st.fLabel.visible = showF
        if (showF) {
          const fDir = fVec.clone().normalize()
          st.fArrow.position.copy(pNow)
          st.fArrow.setDirection(fDir)
          st.fArrow.setLength(0.95, 0.21, 0.12)
          st.fLabel.position.copy(pNow).addScaledVector(fDir, 1.18)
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
      particleGeo.dispose()
      particleMat.dispose()
      trailGeo.dispose()
      trailMat.dispose()
      fieldMat.dispose()
      renderer.dispose()
    }
  }, [webglOk])

  useEffect(() => {
    const st = stateRef.current
    if (!st.scene || !st.profile) return
    applyStudioDepthFog(st.scene, isDark, st.profile)
    st.floor?.updateTheme(isDark)
    if (st.trailLine) {
      ;(st.trailLine.material as THREE.LineBasicMaterial).color.set(
        isDark ? '#20A889' : '#087F70',
      )
    }
  }, [isDark, webglOk])

  useEffect(() => {
    const st = stateRef.current
    if (!st.particleLabel) return
    const bg = isDark ? '#19221E' : '#FFFFFF'
    const border = isDark ? '#344139' : '#D5DFD9'
    const fg = params.q >= 0 ? (isDark ? '#2BC29F' : '#087F70') : isDark ? '#E3A48A' : '#B86F52'
    const mat = st.particleLabel.material as THREE.SpriteMaterial
    mat.map?.dispose()
    mat.map = makeRetinaTextTexture(params.q >= 0 ? '+q' : '−q', fg, bg, border, 68)
    mat.needsUpdate = true
  }, [params.q, isDark, webglOk])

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
          readouts for radius, period, and pitch.
        </p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label="3D simulation of a charge moving in a uniform magnetic field"
    />
  )
}
