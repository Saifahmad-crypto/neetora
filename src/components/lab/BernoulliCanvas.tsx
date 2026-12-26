import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { computeBernoulli, type BernoulliParams } from '../../data/physics/bernoulliData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createBrassMaterial,
  createBrushedMetalMaterial,
  createLabPlinth,
  createStudioEnvironment,
  createStudioFloor,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface BernoulliCanvasProps {
  params: BernoulliParams
  playing: boolean
  speedMul: 0.5 | 1 | 1.5
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.2
const PIPE_X_MIN = -3.1
const PIPE_X_MAX = 3.1
const SEC1_X = -1.85
const SEC2_X = 1.85
const DEFAULT_CAM_DIR = new THREE.Vector3(0.18, 0.24, 0.95).normalize()
const PARTICLE_COUNT = 54

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

function smoothStep(t: number): number {
  const c = Math.max(0, Math.min(1, t))
  return c * c * (3 - 2 * c)
}

function pipeProfileAtX(x: number, r1Visual: number, r2Visual: number, h2Visual: number) {
  // Smooth transition between x = -0.95 and x = +0.95
  const u = smoothStep((x - -0.95) / 1.9)
  return {
    r: r1Visual + (r2Visual - r1Visual) * u,
    y: -0.55 + h2Visual * u,
  }
}

function buildPipeGeometry(r1V: number, r2V: number, h2V: number, xSegs = 48, rSegs = 28): THREE.BufferGeometry {
  const positions: number[] = []
  const indices: number[] = []
  for (let i = 0; i <= xSegs; i++) {
    const x = PIPE_X_MIN + (i / xSegs) * (PIPE_X_MAX - PIPE_X_MIN)
    const { r, y } = pipeProfileAtX(x, r1V, r2V, h2V)
    for (let j = 0; j <= rSegs; j++) {
      const ang = (j / rSegs) * Math.PI * 2
      positions.push(x, y + Math.cos(ang) * r, Math.sin(ang) * r)
    }
  }
  const stride = rSegs + 1
  for (let i = 0; i < xSegs; i++) {
    for (let j = 0; j < rSegs; j++) {
      const a = i * stride + j
      const b = a + stride
      const c = b + 1
      const d = a + 1
      indices.push(a, b, d, b, c, d)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

function makeSprite(text: string, color: string, bg: string, scaleX = 1.65): THREE.Sprite {
  const tex = makeRetinaTextTexture(text, color, bg)
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
  const sp = new THREE.Sprite(mat)
  sp.scale.set(scaleX, scaleX * 0.27, 1)
  sp.renderOrder = 20
  return sp
}

interface Tracer {
  u: number // 0..1 along pipe length
  rFrac: number
  ang: number
}

export function BernoulliCanvas({
  params,
  playing,
  speedMul,
  isDark,
  resetTrigger,
  autoRotate,
}: BernoulliCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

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
    pipeMesh: THREE.Mesh
    fluidMesh: THREE.Mesh
    ring1: THREE.Mesh
    ring2: THREE.Mesh
    tube1Glass: THREE.Mesh
    tube2Glass: THREE.Mesh
    tube1Col: THREE.Mesh
    tube2Col: THREE.Mesh
    lbl1: THREE.Sprite
    lbl2: THREE.Sprite
    tracers: Tracer[]
    tracerMeshes: THREE.Mesh[]
    lastGeomKey: string
    lastLbl1: string
    lastLbl2: string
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
    controls.minDistance = 4.6
    controls.maxDistance = 18
    controls.autoRotate = autoRotate
    controls.autoRotateSpeed = 0.4

    const floor = createStudioFloor(STUDIO_FLOOR_Y, isDark, profile, 4.3)
    scene.add(floor.group)

    const plinth = createLabPlinth(7.2, 2.2, STUDIO_FLOOR_Y + 0.08, isDark, 0.16)
    scene.add(plinth)

    // Translucent glass pipe + inner water volume
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: isDark ? '#A5B9B1' : '#C8DBD3',
      transparent: true,
      opacity: isDark ? 0.22 : 0.28,
      roughness: 0.15,
      metalness: 0.04,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const fluidMat = new THREE.MeshPhysicalMaterial({
      color: isDark ? '#20A889' : '#087F70',
      transparent: true,
      opacity: isDark ? 0.22 : 0.18,
      roughness: 0.25,
      metalness: 0.02,
      side: THREE.DoubleSide,
      depthWrite: false,
    })

    const r1Init = 0.28 + (params.r1Cm - 2.5) * 0.045
    const r2Init = 0.28 + (params.r2Cm - 2.5) * 0.045
    const h2Init = params.h2M * 0.42

    const pipeMesh = new THREE.Mesh(buildPipeGeometry(r1Init, r2Init, h2Init), glassMat)
    scene.add(pipeMesh)

    const fluidMesh = new THREE.Mesh(buildPipeGeometry(r1Init * 0.94, r2Init * 0.94, h2Init, 40, 22), fluidMat)
    scene.add(fluidMesh)

    // Brass flanges marking Section 1 & Section 2
    const brassMat = createBrassMaterial(isDark)
    const ringGeo = new THREE.TorusGeometry(1, 0.045, 12, 32)
    const ring1 = new THREE.Mesh(ringGeo, brassMat)
    ring1.rotation.y = Math.PI / 2
    const ring2 = new THREE.Mesh(ringGeo, brassMat)
    ring2.rotation.y = Math.PI / 2
    scene.add(ring1, ring2)

    // Vertical piezometer pressure tubes
    const tubeGlassMat = new THREE.MeshPhysicalMaterial({
      color: isDark ? '#B7C8C1' : '#D2E2DC',
      transparent: true,
      opacity: isDark ? 0.22 : 0.30,
      roughness: 0.12,
      depthWrite: false,
    })
    const tubeColMat = new THREE.MeshPhysicalMaterial({
      color: isDark ? '#20A889' : '#087F70',
      roughness: 0.28,
      metalness: 0.05,
      transparent: true,
      opacity: 0.85,
    })
    const tubeGeo = new THREE.CylinderGeometry(0.11, 0.11, 2.2, 18)
    tubeGeo.translate(0, 1.1, 0)
    const colGeo = new THREE.CylinderGeometry(0.085, 0.085, 1, 16)
    colGeo.translate(0, 0.5, 0)

    const tube1Glass = new THREE.Mesh(tubeGeo, tubeGlassMat)
    const tube2Glass = new THREE.Mesh(tubeGeo, tubeGlassMat)
    const tube1Col = new THREE.Mesh(colGeo, tubeColMat)
    const tube2Col = new THREE.Mesh(colGeo, tubeColMat)
    scene.add(tube1Glass, tube2Glass, tube1Col, tube2Col)

    // Subtle mounting bracket base posts
    const postMat = createBrushedMetalMaterial(isDark ? '#586660' : '#7B8A82')
    const post1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.25, 14), postMat)
    post1.position.set(SEC1_X, -1.5, 0)
    scene.add(post1)

    // Labels
    const lblBg = isDark ? 'rgba(20,28,24,0.88)' : 'rgba(248,250,248,0.92)'
    const lblFg = isDark ? '#E8EEEC' : '#171B1A'
    const lbl1 = makeSprite('P₁ = 160 kPa', lblFg, lblBg, 1.75)
    const lbl2 = makeSprite('P₂ = 156 kPa', lblFg, lblBg, 1.75)
    scene.add(lbl1, lbl2)

    // Flow tracer beads
    const beadGeo = new THREE.SphereGeometry(0.055, 10, 8)
    const beadMat = new THREE.MeshPhysicalMaterial({
      color: isDark ? '#F1F5F2' : '#FFFFFF',
      roughness: 0.25,
      clearcoat: 0.4,
    })
    const tracers: Tracer[] = []
    const tracerMeshes: THREE.Mesh[] = []
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const tr: Tracer = {
        u: Math.random(),
        rFrac: 0.15 + Math.random() * 0.65,
        ang: Math.random() * Math.PI * 2,
      }
      const m = new THREE.Mesh(beadGeo, beadMat)
      scene.add(m)
      tracers.push(tr)
      tracerMeshes.push(m)
    }

    const fitCamera = () => {
      const box = new THREE.Box3(
        new THREE.Vector3(-3.6, -1.8, -1.2),
        new THREE.Vector3(3.6, 2.75, 1.2),
      )
      const size = box.getSize(new THREE.Vector3())
      const radius = size.length() * 0.5
      const vFov = THREE.MathUtils.degToRad(camera.fov)
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect)
      const dist = Math.max(radius / Math.sin(vFov / 2), radius / Math.sin(hFov / 2)) * 0.88
      controls.target.set(0, 0.35, 0)
      camera.position.copy(controls.target).addScaledVector(DEFAULT_CAM_DIR, dist)
      controls.update()
    }
    fitCamera()

    stateRef.current = {
      renderer,
      scene,
      camera,
      controls,
      profile,
      envTex,
      floor,
      pipeMesh,
      fluidMesh,
      ring1,
      ring2,
      tube1Glass,
      tube2Glass,
      tube1Col,
      tube2Col,
      lbl1,
      lbl2,
      tracers,
      tracerMeshes,
      lastGeomKey: '',
      lastLbl1: '',
      lastLbl2: '',
      fitCamera,
    }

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
      const info = computeBernoulli(cur.params)
      const r1V = 0.28 + (cur.params.r1Cm - 2.5) * 0.045
      const r2V = 0.28 + (cur.params.r2Cm - 2.5) * 0.045
      const h2V = cur.params.h2M * 0.42

      const st = stateRef.current
      if (!st) return

      const geomKey = `${r1V.toFixed(3)}|${r2V.toFixed(3)}|${h2V.toFixed(3)}`
      if (st.lastGeomKey !== geomKey) {
        st.lastGeomKey = geomKey
        const oldPipe = pipeMesh.geometry
        const oldFluid = fluidMesh.geometry
        pipeMesh.geometry = buildPipeGeometry(r1V, r2V, h2V)
        fluidMesh.geometry = buildPipeGeometry(r1V * 0.94, r2V * 0.94, h2V, 40, 22)
        oldPipe.dispose()
        oldFluid.dispose()
      }

      const sec1 = pipeProfileAtX(SEC1_X, r1V, r2V, h2V)
      const sec2 = pipeProfileAtX(SEC2_X, r1V, r2V, h2V)
      ring1.position.set(SEC1_X, sec1.y, 0)
      ring1.scale.set(sec1.r + 0.02, sec1.r + 0.02, 1)
      ring2.position.set(SEC2_X, sec2.y, 0)
      ring2.scale.set(sec2.r + 0.02, sec2.r + 0.02, 1)

      // Piezometer columns (height proportional to P)
      const col1H = Math.max(0.06, Math.min(2.1, (info.p1Kpa / 170) * 1.95))
      const col2H = Math.max(0.04, Math.min(2.1, (info.p2Kpa / 170) * 1.95))

      tube1Glass.position.set(SEC1_X, sec1.y + sec1.r * 0.92, 0)
      tube1Col.position.set(SEC1_X, sec1.y + sec1.r * 0.92, 0)
      tube1Col.scale.set(1, col1H, 1)

      tube2Glass.position.set(SEC2_X, sec2.y + sec2.r * 0.92, 0)
      tube2Col.position.set(SEC2_X, sec2.y + sec2.r * 0.92, 0)
      tube2Col.scale.set(1, col2H, 1)

      lbl1.position.set(SEC1_X, sec1.y + sec1.r * 0.92 + 2.45, 0)
      lbl2.position.set(SEC2_X, sec2.y + sec2.r * 0.92 + 2.45, 0)

      const t1 = `P₁ = ${info.p1Kpa.toFixed(0)} kPa`
      const t2 = `P₂ = ${info.p2Kpa.toFixed(0)} kPa`
      const fg = cur.isDark ? '#E8EEEC' : '#171B1A'
      const bg = cur.isDark ? 'rgba(20,28,24,0.88)' : 'rgba(248,250,248,0.92)'
      if (st.lastLbl1 !== t1) {
        st.lastLbl1 = t1
        const old = lbl1.material.map
        lbl1.material.map = makeRetinaTextTexture(t1, fg, bg)
        old?.dispose()
      }
      if (st.lastLbl2 !== t2) {
        st.lastLbl2 = t2
        const old = lbl2.material.map
        lbl2.material.map = makeRetinaTextTexture(t2, fg, bg)
        old?.dispose()
      }

      // Advance tracers by local continuity speed v(x) = v1 * (r1 / r(x))^2
      const qUnit = info.v1Ms * r1V * r1V
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const tr = tracers[i]
        const x0 = PIPE_X_MIN + tr.u * (PIPE_X_MAX - PIPE_X_MIN)
        const pr0 = pipeProfileAtX(x0, r1V, r2V, h2V)
        if (cur.playing) {
          const vLocal = qUnit / (pr0.r * pr0.r)
          tr.u = (tr.u + dt * cur.speedMul * 0.08 * vLocal) % 1
        }
        const x = PIPE_X_MIN + tr.u * (PIPE_X_MAX - PIPE_X_MIN)
        const pr = pipeProfileAtX(x, r1V, r2V, h2V)
        const rad = pr.r * 0.85 * tr.rFrac
        tracerMeshes[i].position.set(x, pr.y + Math.cos(tr.ang) * rad, Math.sin(tr.ang) * rad)
      }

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
      pipeMesh.geometry.dispose()
      fluidMesh.geometry.dispose()
      ringGeo.dispose()
      tubeGeo.dispose()
      colGeo.dispose()
      beadGeo.dispose()
      glassMat.dispose()
      fluidMat.dispose()
      brassMat.dispose()
      tubeGlassMat.dispose()
      tubeColMat.dispose()
      postMat.dispose()
      beadMat.dispose()
      lbl1.material.map?.dispose()
      lbl1.material.dispose()
      lbl2.material.map?.dispose()
      lbl2.material.dispose()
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
    s.lastLbl1 = ''
    s.lastLbl2 = ''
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
          You can still adjust pipe radii, height, and speed to verify Continuity and Bernoulli readouts in the controls panel.
        </p>
      </div>
    )
  }

  return <div ref={containerRef} className="h-full w-full touch-none" />
}
