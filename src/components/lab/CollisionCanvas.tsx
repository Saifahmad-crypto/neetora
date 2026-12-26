import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { activeActivationEnergy } from '../../data/chemistry/collisionData'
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

interface CollisionCanvasProps {
  tempK: number
  moleculeCount: number
  catalystOn: boolean
  playing: boolean
  speed: 0.5 | 1 | 1.5
  counterResetTrigger: number
  onStatsChange: (stats: { total: number; effective: number; lastOutcome: string }) => void
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.2
const DEFAULT_CAM_DIR = new THREE.Vector3(0.24, 0.28, 0.93).normalize()
const HALF_X = 2.35
const HALF_Y = 1.55
const HALF_Z = 1.55
const MOL_RADIUS = 0.19

interface Particle {
  group: THREE.Group
  body: THREE.Mesh
  pos: THREE.Vector3
  vel: THREE.Vector3
  dir: THREE.Vector3
  reactedTimer: number
  cooldown: number
}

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
  scale = 0.5,
  bg?: string,
  border?: string,
  fontSize = 36,
): THREE.Sprite {
  const tex = makeRetinaTextTexture(text, fg, bg, border, fontSize)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const sp = new THREE.Sprite(mat)
  sp.scale.set(scale * 1.85, scale * 0.85, 1)
  sp.renderOrder = 14
  return sp
}

export function CollisionCanvas({
  tempK,
  moleculeCount,
  catalystOn,
  playing,
  speed,
  counterResetTrigger,
  onStatsChange,
  isDark,
  resetTrigger,
  autoRotate,
}: CollisionCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const propsRef = useRef({
    tempK,
    moleculeCount,
    catalystOn,
    playing,
    speed,
    onStatsChange,
    isDark,
    autoRotate,
  })
  propsRef.current = {
    tempK,
    moleculeCount,
    catalystOn,
    playing,
    speed,
    onStatsChange,
    isDark,
    autoRotate,
  }

  const statsRef = useRef({ total: 0, effective: 0, lastOutcome: 'Waiting for collision...' })
  const particlesRef = useRef<Particle[]>([])
  const stateRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    envTex: THREE.Texture
    floor: StudioFloorHandle
    boxEdgeMat: THREE.LineBasicMaterial
    labelGroup: THREE.Group
    particleGroup: THREE.Group
    profile: StudioProfile
    reactantMat: THREE.MeshPhysicalMaterial
    capMat: THREE.MeshPhysicalMaterial
    productMat: THREE.MeshPhysicalMaterial
    bodyGeo: THREE.SphereGeometry
    capGeo: THREE.SphereGeometry
  } | null>(null)

  const syncParticleCount = () => {
    const st = stateRef.current
    if (!st) return
    const target = Math.max(8, Math.min(40, propsRef.current.moleculeCount))
    const list = particlesRef.current

    while (list.length > target) {
      const p = list.pop()!
      st.particleGroup.remove(p.group)
    }

    while (list.length < target) {
      const g = new THREE.Group()
      const body = new THREE.Mesh(st.bodyGeo, st.reactantMat)
      const cap = new THREE.Mesh(st.capGeo, st.capMat)
      cap.position.set(0, MOL_RADIUS * 0.92, 0)
      g.add(body, cap)

      const pos = new THREE.Vector3(
        (Math.random() * 2 - 1) * (HALF_X - 0.35),
        (Math.random() * 2 - 1) * (HALF_Y - 0.35),
        (Math.random() * 2 - 1) * (HALF_Z - 0.35),
      )
      const vel = new THREE.Vector3(
        Math.random() * 2 - 1,
        Math.random() * 2 - 1,
        Math.random() * 2 - 1,
      )
        .normalize()
        .multiplyScalar(0.65 + Math.random() * 0.85)
      const dir = new THREE.Vector3(
        Math.random() * 2 - 1,
        Math.random() * 2 - 1,
        Math.random() * 2 - 1,
      ).normalize()

      g.position.copy(pos)
      g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
      st.particleGroup.add(g)
      list.push({ group: g, body, pos, vel, dir, reactedTimer: 0, cooldown: 0 })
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
    camera.position.set(2.1, 2.3, 8.2)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    configureStudioRenderer(renderer, profile)
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    const envTex = createStudioEnvironment(renderer)
    scene.environment = envTex
    addStudioLighting(scene)

    const floor = createStudioFloor(STUDIO_FLOOR_Y, propsRef.current.isDark, profile, 3.6)
    scene.add(floor.group)

    // Wireframe reaction box
    const boxGeo = new THREE.BoxGeometry(HALF_X * 2, HALF_Y * 2, HALF_Z * 2)
    const edgeGeo = new THREE.EdgesGeometry(boxGeo)
    const boxEdgeMat = new THREE.LineBasicMaterial({
      color: propsRef.current.isDark ? '#586A60' : '#8EA197',
      transparent: true,
      opacity: 0.72,
    })
    scene.add(new THREE.LineSegments(edgeGeo, boxEdgeMat))
    boxGeo.dispose()

    const labelGroup = new THREE.Group()
    const badge = makeSprite(
      'Collision Theory (Simplified Model)',
      propsRef.current.isDark ? '#F1F5F2' : '#171B1A',
      0.66,
      propsRef.current.isDark ? 'rgba(20, 28, 24, 0.88)' : 'rgba(255, 255, 255, 0.92)',
      propsRef.current.isDark ? '#344139' : '#C8D6CE',
      30,
    )
    badge.position.set(0, HALF_Y + 0.45, 0)
    labelGroup.add(badge)
    scene.add(labelGroup)

    const particleGroup = new THREE.Group()
    scene.add(particleGroup)

    const reactantMat = createAtomMaterial(propsRef.current.isDark ? '#20A889' : '#087F70')
    const capMat = createAtomMaterial(propsRef.current.isDark ? '#E8EEEC' : '#F8FAF8')
    const productMat = createAtomMaterial(propsRef.current.isDark ? '#E09A63' : '#B4652A')
    const bodyGeo = new THREE.SphereGeometry(MOL_RADIUS, profile.lowEnd ? 14 : 20, profile.lowEnd ? 10 : 14)
    const capGeo = new THREE.SphereGeometry(MOL_RADIUS * 0.44, 12, 10)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 4.2
    controls.maxDistance = 16
    controls.target.set(0, 0, 0)
    controls.update()

    stateRef.current = {
      scene,
      camera,
      renderer,
      controls,
      envTex,
      floor,
      boxEdgeMat,
      labelGroup,
      particleGroup,
      profile,
      reactantMat,
      capMat,
      productMat,
      bodyGeo,
      capGeo,
    }

    syncParticleCount()

    let rafId = 0
    let lastTime = performance.now()
    let lastReport = 0
    const diff = new THREE.Vector3()
    const tempNormal = new THREE.Vector3()

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate)
      const rawDt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now

      const { tempK: tK, catalystOn: cat, playing: isPlaying, speed: spd, onStatsChange: report } = propsRef.current
      const list = particlesRef.current

      if (isPlaying) {
        const tempScale = Math.sqrt(Math.max(200, tK) / 300)
        const dt = rawDt * spd * tempScale * 1.45
        const ea = activeActivationEnergy(cat)

        for (let i = 0; i < list.length; i++) {
          const p = list[i]
          p.pos.addScaledVector(p.vel, dt)
          if (p.cooldown > 0) p.cooldown -= rawDt
          if (p.reactedTimer > 0) {
            p.reactedTimer -= rawDt
            if (p.reactedTimer <= 0) p.body.material = reactantMat
          }

          if (p.pos.x > HALF_X - MOL_RADIUS) { p.pos.x = HALF_X - MOL_RADIUS; p.vel.x *= -1 }
          if (p.pos.x < -HALF_X + MOL_RADIUS) { p.pos.x = -HALF_X + MOL_RADIUS; p.vel.x *= -1 }
          if (p.pos.y > HALF_Y - MOL_RADIUS) { p.pos.y = HALF_Y - MOL_RADIUS; p.vel.y *= -1 }
          if (p.pos.y < -HALF_Y + MOL_RADIUS) { p.pos.y = -HALF_Y + MOL_RADIUS; p.vel.y *= -1 }
          if (p.pos.z > HALF_Z - MOL_RADIUS) { p.pos.z = HALF_Z - MOL_RADIUS; p.vel.z *= -1 }
          if (p.pos.z < -HALF_Z + MOL_RADIUS) { p.pos.z = -HALF_Z + MOL_RADIUS; p.vel.z *= -1 }

          p.group.position.copy(p.pos)
        }

        // Pairwise elastic collisions
        const minDist = MOL_RADIUS * 2.15
        for (let i = 0; i < list.length; i++) {
          const a = list[i]
          for (let j = i + 1; j < list.length; j++) {
            const b = list[j]
            diff.subVectors(b.pos, a.pos)
            const dist = diff.length()
            if (dist < minDist && dist > 0.001) {
              tempNormal.copy(diff).divideScalar(dist)
              const overlap = (minDist - dist) * 0.5
              a.pos.addScaledVector(tempNormal, -overlap)
              b.pos.addScaledVector(tempNormal, overlap)

              const vRel = new THREE.Vector3().subVectors(a.vel, b.vel)
              const relAlongN = vRel.dot(tempNormal)
              if (relAlongN > 0) {
                a.vel.addScaledVector(tempNormal, -relAlongN)
                b.vel.addScaledVector(tempNormal, relAlongN)

                if (a.cooldown <= 0 && b.cooldown <= 0) {
                  a.cooldown = 0.25
                  b.cooldown = 0.25
                  statsRef.current.total += 1

                  // Qualitative kinetic energy scaled with T & relative speed
                  const energyEst = relAlongN * relAlongN * (tK / 11.5)
                  const aligned = a.dir.dot(b.dir) < 0.25 // orientation steric check
                  if (energyEst >= ea && aligned) {
                    statsRef.current.effective += 1
                    statsRef.current.lastOutcome = 'Effective! (E ≥ Eₐ & oriented)'
                    a.reactedTimer = 0.55
                    b.reactedTimer = 0.55
                    a.body.material = productMat
                    b.body.material = productMat
                  } else if (energyEst < ea) {
                    statsRef.current.lastOutcome = 'Too low energy (E < Eₐ)'
                  } else {
                    statsRef.current.lastOutcome = 'Improper orientation'
                  }
                }
              }
            }
          }
        }

        if (now - lastReport > 220) {
          lastReport = now
          report({ ...statsRef.current })
        }
      }

      controls.autoRotate = propsRef.current.autoRotate
      controls.update()
      renderer.render(scene, camera)
    }
    rafId = requestAnimationFrame(animate)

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
      floor.dispose()
      envTex.dispose()
      edgeGeo.dispose()
      boxEdgeMat.dispose()
      bodyGeo.dispose()
      capGeo.dispose()
      reactantMat.dispose()
      capMat.dispose()
      productMat.dispose()
      renderer.dispose()
      particlesRef.current = []
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement)
      stateRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    syncParticleCount()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moleculeCount])

  useEffect(() => {
    statsRef.current = { total: 0, effective: 0, lastOutcome: 'Waiting for collision...' }
    propsRef.current.onStatsChange({ ...statsRef.current })
  }, [counterResetTrigger])

  useEffect(() => {
    const st = stateRef.current
    if (!st) return
    applyStudioDepthFog(st.scene, isDark, st.profile)
    st.floor.updateTheme(isDark)
    st.boxEdgeMat.color.set(isDark ? '#586A60' : '#8EA197')
    st.reactantMat.color.set(isDark ? '#20A889' : '#087F70')
    st.productMat.color.set(isDark ? '#E09A63' : '#B4652A')
  }, [isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    st.controls.target.set(0, 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, 8.6)
    st.controls.update()
  }, [resetTrigger])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          You can still adjust temperature, concentration, and catalyst to inspect the energy distribution graph.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
