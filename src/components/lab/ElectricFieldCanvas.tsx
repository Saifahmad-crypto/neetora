import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { DipoleParams, ElectricMode } from '../../data/physics/electricFieldData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
  createBondMaterial,
  createStudioEnvironment,
  createStudioFloor,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface ElectricFieldCanvasProps {
  mode: ElectricMode
  separation: number // 1.4..3.8 for like charges
  dipoleParams: DipoleParams
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

interface ChargePt {
  pos: THREE.Vector3
  q: number
}

const STUDIO_FLOOR_Y = -2.4
const DEFAULT_CAM_DIR = new THREE.Vector3(0.28, 0.34, 0.9).normalize()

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

function createTagSprite(text: string, fg: string, bg: string, border: string, scale = 0.48): THREE.Sprite {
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

function fieldAt(charges: ChargePt[], pt: THREE.Vector3): THREE.Vector3 {
  const out = new THREE.Vector3()
  const tmp = new THREE.Vector3()
  for (const c of charges) {
    tmp.subVectors(pt, c.pos)
    const r2 = tmp.lengthSq()
    if (r2 < 0.04) return new THREE.Vector3()
    const invR3 = c.q / (r2 * Math.sqrt(r2))
    out.addScaledVector(tmp, invR3)
  }
  return out
}

function traceFieldLine(
  charges: ChargePt[],
  start: THREE.Vector3,
  sign: 1 | -1,
  maxSteps = 90,
  stepSize = 0.14,
): THREE.Vector3[] {
  const pts = [start.clone()]
  const cur = start.clone()
  for (let i = 0; i < maxSteps; i++) {
    const e = fieldAt(charges, cur)
    const mag = e.length()
    if (mag < 0.01) break
    e.divideScalar(mag).multiplyScalar(stepSize * sign)
    cur.add(e)
    if (cur.length() > 3.6) break
    // Stop when reaching an opposite charge
    if (charges.some((c) => c.pos.distanceTo(cur) < 0.34)) {
      pts.push(cur.clone())
      break
    }
    pts.push(cur.clone())
  }
  return pts
}

export function ElectricFieldCanvas({
  mode,
  separation,
  dipoleParams,
  isDark,
  resetTrigger,
  autoRotate,
}: ElectricFieldCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGL())
  const latestRef = useRef({ isDark })
  latestRef.current = { isDark }

  const stateRef = useRef<{
    scene?: THREE.Scene
    camera?: THREE.PerspectiveCamera
    renderer?: THREE.WebGLRenderer
    controls?: OrbitControls
    contentGroup?: THREE.Group
    floor?: StudioFloorHandle
    profile?: StudioProfile
    targetCamPos?: THREE.Vector3
  }>({})

  const fitCamera = (instant = false) => {
    const st = stateRef.current
    const container = containerRef.current
    if (!st.camera || !st.controls || !container) return
    const w = container.clientWidth || 320
    const h = Math.max(container.clientHeight || 360, 1)
    const aspect = w / h
    const radius = 3.25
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

    const floor = createStudioFloor(STUDIO_FLOOR_Y, latestRef.current.isDark, profile, 2.85)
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

    stateRef.current = { scene, camera, renderer, controls, contentGroup, floor, profile }
    fitCamera(true)

    let rafId = 0
    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const st = stateRef.current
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

    const posMat = createAtomMaterial(isDark ? '#C97A71' : '#B8645B')
    const negMat = createAtomMaterial(isDark ? '#20A889' : '#087F70')
    const rodMat = createBondMaterial(isDark ? '#697871' : '#8A9690')
    const lineHex = isDark ? 0x8ea39a : 0x4e6e66
    const lineMat = new THREE.LineBasicMaterial({
      color: lineHex,
      transparent: true,
      opacity: 0.72,
    })
    const bg = isDark ? '#19221E' : '#FFFFFF'
    const border = isDark ? '#344139' : '#D5DFD9'
    const qGeo = new THREE.SphereGeometry(0.32, st.profile.sphereSegW, st.profile.sphereSegH)

    const addCharge = (pos: THREE.Vector3, q: number, text: string) => {
      const m = new THREE.Mesh(qGeo, q >= 0 ? posMat : negMat)
      m.position.copy(pos)
      st.contentGroup!.add(m)
      const lbl = createTagSprite(text, '#F8FAF8', 'transparent', 'transparent', 0.42)
      lbl.position.copy(pos)
      st.contentGroup!.add(lbl)
    }

    if (mode === 'single') {
      const charges: ChargePt[] = [{ pos: new THREE.Vector3(0, 0, 0), q: 1 }]
      addCharge(charges[0].pos, 1, '+q')

      // Radial 3D field lines
      const dirs: THREE.Vector3[] = [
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
      dirs.forEach((d) => {
        const arrow = new THREE.ArrowHelper(d, d.clone().multiplyScalar(0.36), 2.1, lineHex, 0.2, 0.12)
        st.contentGroup!.add(arrow)
      })
    } else if (mode === 'like') {
      const half = separation / 2
      const charges: ChargePt[] = [
        { pos: new THREE.Vector3(-half, 0, 0), q: 1 },
        { pos: new THREE.Vector3(half, 0, 0), q: 1 },
      ]
      addCharge(charges[0].pos, 1, '+q')
      addCharge(charges[1].pos, 1, '+q')

      const seedAngles = [0, 45, 90, 135, 180, 225, 270, 315]
      charges.forEach((c) => {
        seedAngles.forEach((deg) => {
          const rad = (deg * Math.PI) / 180
          const start = c.pos.clone().add(new THREE.Vector3(Math.cos(rad) * 0.36, Math.sin(rad) * 0.36, 0))
          const pts = traceFieldLine(charges, start, 1, 70, 0.12)
          if (pts.length > 2) {
            st.contentGroup!.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat))
          }
        })
      })
    } else {
      // Dipole in uniform electric field E along +x
      const half = Math.max(0.75, dipoleParams.twoA * 0.6)
      const rad = (dipoleParams.thetaDeg * Math.PI) / 180
      const pDir = new THREE.Vector3(Math.cos(rad), Math.sin(rad), 0)
      const posP = pDir.clone().multiplyScalar(half)
      const posN = pDir.clone().multiplyScalar(-half)

      // Subtle horizontal uniform E field arrows
      const eArrowMat = isDark ? 0x6f8078 : 0x8ea098
      ;[-1.6, -0.8, 0, 0.8, 1.6].forEach((y) => {
        st.contentGroup!.add(
          new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(-2.6, y, -0.5), 5.2, eArrowMat, 0.2, 0.11),
        )
      })
      const eLbl = createTagSprite('E', isDark ? '#AAB7AE' : '#434D48', bg, border, 0.42)
      eLbl.position.set(2.85, 1.6, -0.5)
      st.contentGroup.add(eLbl)

      // Connecting rod
      const diff = new THREE.Vector3().subVectors(posP, posN)
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.065, diff.length(), 16),
        rodMat,
      )
      rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.clone().normalize())
      st.contentGroup.add(rod)

      addCharge(posP, 1, '+q')
      addCharge(posN, -1, '−q')

      // Dipole moment vector p (-q -> +q)
      st.contentGroup.add(
        new THREE.ArrowHelper(pDir, posN.clone().multiplyScalar(0.6), half * 1.2, isDark ? 0x2bc29f : 0x087f70, 0.22, 0.13),
      )

      // Force couple arrows F+ (+x) and F- (-x)
      const fLen = THREE.MathUtils.clamp(dipoleParams.E * 0.65, 0.7, 1.35)
      st.contentGroup.add(
        new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), posP, fLen, isDark ? 0xef7777 : 0xc04a42, 0.2, 0.11),
        new THREE.ArrowHelper(new THREE.Vector3(-1, 0, 0), posN, fLen, isDark ? 0x2bc29f : 0x087f70, 0.2, 0.11),
      )
      const fPlusLbl = createTagSprite('+qE', isDark ? '#EF7777' : '#C04A42', bg, border, 0.4)
      fPlusLbl.position.copy(posP).add(new THREE.Vector3(fLen + 0.35, 0.2, 0))
      const fMinusLbl = createTagSprite('−qE', isDark ? '#2BC29F' : '#087F70', bg, border, 0.4)
      fMinusLbl.position.copy(posN).add(new THREE.Vector3(-fLen - 0.35, -0.2, 0))
      st.contentGroup.add(fPlusLbl, fMinusLbl)

      // Curved field lines connecting +q to -q locally
      const charges: ChargePt[] = [
        { pos: posP, q: 1 },
        { pos: posN, q: -1 },
      ]
      ;[-120, -60, 0, 60, 120].forEach((degOff) => {
        const a = rad + (degOff * Math.PI) / 180
        const start = posP.clone().add(new THREE.Vector3(Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0))
        const pts = traceFieldLine(charges, start, 1, 80, 0.1)
        if (pts.length > 2) {
          st.contentGroup!.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat))
        }
      })
    }
  }, [mode, separation, dipoleParams, isDark, webglOk])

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
          WebGL could not be initialized. You can still inspect dipole moment,
          torque, and potential energy readouts in the panel.
        </p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label={`3D electric field ${mode} simulation`}
    />
  )
}
