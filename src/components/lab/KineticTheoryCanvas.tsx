import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { computeKineticReadout, type KineticParams } from '../../data/physics/kineticTheoryData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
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

interface KineticTheoryCanvasProps {
  params: KineticParams
  playing: boolean
  speedMul: 0.5 | 1 | 1.5
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.2
const BOX_W = 3.2
const BOX_D = 2.6
const BASE_Y = -1.35
const DEFAULT_CAM_DIR = new THREE.Vector3(0.45, 0.32, 0.83).normalize()
const MAX_PARTICLES = 64

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

interface Particle {
  pos: THREE.Vector3
  vel: THREE.Vector3
}

export function KineticTheoryCanvas({
  params,
  playing,
  speedMul,
  isDark,
  resetTrigger,
  autoRotate,
}: KineticTheoryCanvasProps) {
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
    pistonGroup: THREE.Group
    edgesLine: THREE.LineSegments
    glassMesh: THREE.Mesh
    particles: Particle[]
    meshes: THREE.Mesh[]
    particleMat: THREE.MeshPhysicalMaterial
    pLabel: THREE.Sprite
    lastLabelText: string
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
    controls.autoRotateSpeed = 0.55

    const floor = createStudioFloor(STUDIO_FLOOR_Y, isDark, profile, 3.6)
    scene.add(floor.group)

    const plinth = createLabPlinth(BOX_W + 1.0, BOX_D + 1.0, STUDIO_FLOOR_Y + 0.09, isDark, 0.18)
    scene.add(plinth)

    // Base metal plate under chamber
    const baseMat = createBrushedMetalMaterial(isDark ? '#495650' : '#7C8A82')
    const chamberBase = new THREE.Mesh(new THREE.BoxGeometry(BOX_W + 0.16, 0.16, BOX_D + 0.16), baseMat)
    chamberBase.position.set(0, BASE_Y - 0.08, 0)
    scene.add(chamberBase)

    // Translucent chamber walls
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: isDark ? '#9FB5AC' : '#CFE0D9',
      transparent: true,
      opacity: isDark ? 0.12 : 0.16,
      roughness: 0.18,
      metalness: 0.02,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
    const glassGeo = new THREE.BoxGeometry(BOX_W, 1, BOX_D)
    const glassMesh = new THREE.Mesh(glassGeo, glassMat)
    scene.add(glassMesh)

    // Chamber frame edges
    const edgesMat = new THREE.LineBasicMaterial({ color: isDark ? '#687C72' : '#53625B' })
    const edgesLine = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(BOX_W, 1, BOX_D)), edgesMat)
    scene.add(edgesLine)

    // Movable top piston
    const pistonGroup = new THREE.Group()
    const pistonPlate = new THREE.Mesh(
      new THREE.BoxGeometry(BOX_W - 0.04, 0.18, BOX_D - 0.04),
      createBrushedMetalMaterial(isDark ? '#6E7D75' : '#95A29B'),
    )
    const pistonRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 1.35, profile.latheSegs),
      createBrassMaterial(isDark),
    )
    pistonRod.position.y = 0.72
    const pistonCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.12, profile.latheSegs),
      createBrassMaterial(isDark),
    )
    pistonCap.position.y = 1.4
    pistonGroup.add(pistonPlate, pistonRod, pistonCap)
    scene.add(pistonGroup)

    // Pressure readout sprite floating above piston
    const pTex = makeRetinaTextTexture('P = 249 kPa', isDark ? '#E8EEEC' : '#171B1A', isDark ? 'rgba(20,28,24,0.88)' : 'rgba(248,250,248,0.92)')
    const pSpriteMat = new THREE.SpriteMaterial({ map: pTex, transparent: true, depthTest: false })
    const pLabel = new THREE.Sprite(pSpriteMat)
    pLabel.scale.set(2.1, 0.48, 1)
    pLabel.renderOrder = 20
    scene.add(pLabel)

    // Gas particles pool
    const sphereGeo = new THREE.SphereGeometry(0.11, Math.min(20, profile.sphereSegW), Math.min(16, profile.sphereSegH))
    const initReadout = computeKineticReadout(params)
    const particleMat = createAtomMaterial(isDark ? initReadout.gas.colorDark : initReadout.gas.colorLight)

    const particles: Particle[] = []
    const meshes: THREE.Mesh[] = []
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const dir = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize()
      const spd = 0.65 + Math.random() * 0.75
      const p: Particle = {
        pos: new THREE.Vector3(
          (Math.random() - 0.5) * (BOX_W - 0.4),
          BASE_Y + 0.25 + Math.random() * 1.4,
          (Math.random() - 0.5) * (BOX_D - 0.4),
        ),
        vel: dir.multiplyScalar(spd),
      }
      const mesh = new THREE.Mesh(sphereGeo, particleMat)
      mesh.position.copy(p.pos)
      scene.add(mesh)
      particles.push(p)
      meshes.push(mesh)
    }

    const fitCamera = () => {
      const box = new THREE.Box3(
        new THREE.Vector3(-BOX_W * 0.75, -1.9, -BOX_D * 0.75),
        new THREE.Vector3(BOX_W * 0.75, 2.35, BOX_D * 0.75),
      )
      const size = box.getSize(new THREE.Vector3())
      const radius = size.length() * 0.5
      const vFov = THREE.MathUtils.degToRad(camera.fov)
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect)
      const dist = Math.max(radius / Math.sin(vFov / 2), radius / Math.sin(hFov / 2)) * 0.96
      controls.target.set(0, 0.25, 0)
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
      pistonGroup,
      edgesLine,
      glassMesh,
      particles,
      meshes,
      particleMat,
      pLabel,
      lastLabelText: '',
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
      const info = computeKineticReadout(cur.params)
      // Box height scales smoothly with Volume (10..40 L -> 1.15..3.0 units)
      const boxH = 1.15 + ((cur.params.volumeL - 10) / 30) * 1.85
      const topY = BASE_Y + boxH

      glassMesh.scale.set(1, boxH, 1)
      glassMesh.position.y = BASE_Y + boxH * 0.5
      edgesLine.scale.set(1, boxH, 1)
      edgesLine.position.y = BASE_Y + boxH * 0.5
      pistonGroup.position.y = topY + 0.09
      pLabel.position.set(0, topY + 1.85, 0)

      particleMat.color.set(cur.isDark ? info.gas.colorDark : info.gas.colorLight)

      // Update floating pressure label only when text changes
      const labelText = `P = ${info.pressureKpa.toFixed(0)} kPa`
      if (stateRef.current && stateRef.current.lastLabelText !== labelText) {
        stateRef.current.lastLabelText = labelText
        const oldMap = pSpriteMat.map
        pSpriteMat.map = makeRetinaTextTexture(
          labelText,
          cur.isDark ? '#E8EEEC' : '#171B1A',
          cur.isDark ? 'rgba(20,28,24,0.88)' : 'rgba(248,250,248,0.92)',
        )
        oldMap?.dispose()
      }

      // Speed factor proportional to v_rms
      const speedScale = cur.playing ? (info.vRms / 420) * 2.2 * cur.speedMul : 0
      const halfW = BOX_W * 0.5 - 0.13
      const halfD = BOX_D * 0.5 - 0.13
      const minY = BASE_Y + 0.12
      const maxY = topY - 0.12

      for (let i = 0; i < MAX_PARTICLES; i++) {
        const mesh = meshes[i]
        const active = i < info.particleCount
        mesh.visible = active
        if (!active) continue

        const p = particles[i]
        if (speedScale > 0) {
          p.pos.addScaledVector(p.vel, dt * speedScale)
          if (p.pos.x > halfW) { p.pos.x = halfW; p.vel.x = -Math.abs(p.vel.x) }
          else if (p.pos.x < -halfW) { p.pos.x = -halfW; p.vel.x = Math.abs(p.vel.x) }
          if (p.pos.z > halfD) { p.pos.z = halfD; p.vel.z = -Math.abs(p.vel.z) }
          else if (p.pos.z < -halfD) { p.pos.z = -halfD; p.vel.z = Math.abs(p.vel.z) }
          if (p.pos.y > maxY) { p.pos.y = maxY; p.vel.y = -Math.abs(p.vel.y) }
          else if (p.pos.y < minY) { p.pos.y = minY; p.vel.y = Math.abs(p.vel.y) }
        } else if (p.pos.y > maxY) {
          p.pos.y = maxY
        }
        mesh.position.copy(p.pos)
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
      sphereGeo.dispose()
      glassGeo.dispose()
      glassMat.dispose()
      edgesMat.dispose()
      baseMat.dispose()
      particleMat.dispose()
      pSpriteMat.map?.dispose()
      pSpriteMat.dispose()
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
    s.lastLabelText = ''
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
          You can still adjust T, V, n and inspect the Maxwell–Boltzmann speed distribution and pressure readouts in the controls panel.
        </p>
      </div>
    )
  }

  return <div ref={containerRef} className="h-full w-full touch-none" />
}
