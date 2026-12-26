import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  computeProjectile,
  projectilePosAt,
  type ProjectileTab,
} from '../../data/physics/projectileData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
  createBrushedMetalMaterial,
  createLabPlinth,
  createStudioEnvironment,
  createStudioFloor,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface ProjectileCanvasProps {
  tab: ProjectileTab
  speed: number
  angleDeg: number
  gravity: number
  projTime: number
  circAngle: number
  stringCut: boolean
  cutTime: number
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.25
const DEFAULT_CAM_DIR = new THREE.Vector3(0.14, 0.28, 0.95).normalize()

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
  scale = 0.4,
  bg?: string,
  border?: string,
  fontSize = 46,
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

function addVectorArrow(
  group: THREE.Group,
  start: THREE.Vector3,
  vec: THREE.Vector3,
  color: string | number,
  radius = 0.036,
) {
  const len = vec.length()
  if (len < 0.08) return
  const unit = vec.clone().normalize()
  const mat = createAtomMaterial(color)
  const headLen = Math.min(0.26, len * 0.36)
  const shaftLen = Math.max(0.04, len - headLen)

  const ag = new THREE.Group()
  ag.position.copy(start)
  ag.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit)

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, shaftLen, 10), mat)
  shaft.position.y = shaftLen / 2
  const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.4, headLen, 12), mat)
  head.position.y = shaftLen + headLen / 2
  ag.add(shaft, head)
  group.add(ag)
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

export function ProjectileCanvas({
  tab,
  speed,
  angleDeg,
  gravity,
  projTime,
  circAngle,
  stringCut,
  cutTime,
  isDark,
  resetTrigger,
  autoRotate,
}: ProjectileCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const propsRef = useRef({
    tab,
    speed,
    angleDeg,
    gravity,
    projTime,
    circAngle,
    stringCut,
    cutTime,
    isDark,
    autoRotate,
  })
  propsRef.current = { tab, speed, angleDeg, gravity, projTime, circAngle, stringCut, cutTime, isDark, autoRotate }

  const stateRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    envTex: THREE.Texture
    floor: StudioFloorHandle
    modelGroup: THREE.Group
    profile: StudioProfile
    lastTab: ProjectileTab | ''
  } | null>(null)

  const rebuildScene = () => {
    const st = stateRef.current
    if (!st) return
    const {
      tab: activeTab,
      speed: u,
      angleDeg: theta,
      gravity: g,
      projTime: pTime,
      circAngle: cAng,
      stringCut: isCut,
      cutTime: cTime,
      isDark: dark,
    } = propsRef.current
    const { modelGroup, profile } = st
    clearGroup(modelGroup)

    const fgText = dark ? '#F1F5F2' : '#171B1A'
    const bgBadge = dark ? 'rgba(20, 28, 24, 0.90)' : 'rgba(255, 255, 255, 0.94)'
    const borderBadge = dark ? '#344139' : '#C8D6CE'
    const teal = dark ? '#20A889' : '#087F70'
    const amber = dark ? '#E09A63' : '#B4652A'
    const coral = dark ? '#CF6B62' : '#B24A42'
    const metalMat = createBrushedMetalMaterial(dark ? '#8B9A94' : '#5E6C66')

    if (activeTab === 'projectile') {
      const readout = computeProjectile(u, theta, g)
      const scale = Math.min(0.11, 6.4 / Math.max(12, readout.range))
      const xOff = -Math.min(3.2, (readout.range * scale) / 2)
      const yOff = -1.35

      modelGroup.add(createLabPlinth(7.6, 2.2, -1.62, dark, 0.18))

      // Trajectory parabola
      const pts: THREE.Vector3[] = []
      const steps = 48
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * readout.timeOfFlight
        const p = projectilePosAt(u, theta, g, t)
        pts.push(new THREE.Vector3(xOff + p.x * scale, yOff + Math.min(3.5, p.y * scale), 0))
      }
      const pathCurve = new THREE.CatmullRomCurve3(pts)
      modelGroup.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(pathCurve, 56, 0.025, 8, false),
          createAtomMaterial(dark ? '#6E8278' : '#8BA096'),
        ),
      )

      // Current projectile position & velocity components
      const curT = Math.min(readout.timeOfFlight, Math.max(0, pTime))
      const cur = projectilePosAt(u, theta, g, curT)
      const ballPos = new THREE.Vector3(xOff + cur.x * scale, yOff + Math.min(3.5, cur.y * scale), 0)
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, profile.sphereSegW, profile.sphereSegH),
        createAtomMaterial(teal),
      )
      ball.position.copy(ballPos)
      modelGroup.add(ball)

      const vScale = 0.055
      addVectorArrow(modelGroup, ballPos, new THREE.Vector3(cur.vx * vScale, 0, 0), amber, 0.03)
      addVectorArrow(modelGroup, ballPos, new THREE.Vector3(0, cur.vy * vScale, 0), coral, 0.03)
      addVectorArrow(modelGroup, ballPos, new THREE.Vector3(cur.vx * vScale, cur.vy * vScale, 0), teal, 0.034)

      const vxLbl = makeSprite('vₓ', amber, 0.28)
      vxLbl.position.copy(ballPos).add(new THREE.Vector3(cur.vx * vScale + 0.22, -0.18, 0))
      const vyLbl = makeSprite('vᵧ', coral, 0.28)
      vyLbl.position.copy(ballPos).add(new THREE.Vector3(-0.24, cur.vy * vScale, 0))
      modelGroup.add(vxLbl, vyLbl)

      const rangeLbl = makeSprite(`R = ${readout.range.toFixed(1)} m`, fgText, 0.5, bgBadge, borderBadge, 36)
      rangeLbl.position.set(0, -1.9, 0.65)
      const hLbl = makeSprite(`H = ${readout.maxHeight.toFixed(1)} m`, fgText, 0.5, bgBadge, borderBadge, 36)
      hLbl.position.set(0, Math.min(2.6, yOff + readout.maxHeight * scale + 0.45), 0)
      modelGroup.add(rangeLbl, hLbl)
    } else {
      // CIRCULAR MOTION + STRING CUT (Newton's 1st Law tangent motion)
      const radius = 2.05
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.022, 10, 64),
        new THREE.MeshBasicMaterial({ color: dark ? '#4E5F56' : '#A9B8B0', transparent: true, opacity: 0.55 }),
      )
      ring.rotation.x = Math.PI / 2
      modelGroup.add(ring)

      const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.34, 24), metalMat)
      modelGroup.add(pivot)
      const cLbl = makeSprite('O', fgText, 0.3, bgBadge, borderBadge)
      cLbl.position.set(0, 0.46, 0)
      modelGroup.add(cLbl)

      const cx = Math.cos(cAng) * radius
      const cz = Math.sin(cAng) * radius
      const tangDir = new THREE.Vector3(-Math.sin(cAng), 0, Math.cos(cAng)).normalize()
      const radIn = new THREE.Vector3(-Math.cos(cAng), 0, -Math.sin(cAng)).normalize()

      const ballPos = isCut
        ? new THREE.Vector3(cx, 0, cz).addScaledVector(tangDir, cTime * 2.4)
        : new THREE.Vector3(cx, 0, cz)

      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, profile.sphereSegW, profile.sphereSegH),
        createAtomMaterial(teal),
      )
      ball.position.copy(ballPos)
      modelGroup.add(ball)

      if (!isCut) {
        // String from center to ball
        const strPts = [new THREE.Vector3(0, 0, 0), ballPos]
        modelGroup.add(
          new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(strPts),
            new THREE.LineBasicMaterial({ color: dark ? '#E8EEEC' : '#434D48' }),
          ),
        )
        // Centripetal acceleration arrow pointing inward
        addVectorArrow(modelGroup, ballPos, radIn.clone().multiplyScalar(1.25), teal, 0.036)
        const acLbl = makeSprite('a_c', fgText, 0.34, bgBadge, borderBadge, 44)
        acLbl.position.copy(ballPos).addScaledVector(radIn, 0.72).add(new THREE.Vector3(0, 0.38, 0))
        modelGroup.add(acLbl)
      } else {
        // Dashed tangent path showing straight-line inertia
        const pathEnd = new THREE.Vector3(cx, 0, cz).addScaledVector(tangDir, 3.6)
        const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(cx, 0, cz), pathEnd])
        const line = new THREE.Line(
          geo,
          new THREE.LineDashedMaterial({ color: amber, dashSize: 0.16, gapSize: 0.1 }),
        )
        line.computeLineDistances()
        modelGroup.add(line)

        const cutLbl = makeSprite('String cut! Straight tangent', fgText, 0.58, bgBadge, borderBadge, 32)
        cutLbl.position.set(0, 1.45, 0)
        modelGroup.add(cutLbl)
      }

      // Tangential velocity vector arrow
      addVectorArrow(modelGroup, ballPos, tangDir.clone().multiplyScalar(1.35), amber, 0.036)
      const vLbl = makeSprite('v', fgText, 0.34, bgBadge, borderBadge, 44)
      vLbl.position.copy(ballPos).addScaledVector(tangDir, 1.48).add(new THREE.Vector3(0, 0.32, 0))
      modelGroup.add(vLbl)
    }

    if (st.lastTab !== activeTab) {
      st.lastTab = activeTab
      const dist = activeTab === 'projectile' ? 8.8 : 7.8
      st.controls.target.set(0, activeTab === 'projectile' ? -0.1 : 0, 0)
      st.camera.position.copy(st.controls.target).addScaledVector(
        activeTab === 'projectile'
          ? DEFAULT_CAM_DIR
          : new THREE.Vector3(0.2, 0.72, 0.66).normalize(),
        dist,
      )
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
    camera.position.set(1.2, 2.2, 8.6)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    configureStudioRenderer(renderer, profile)
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    const envTex = createStudioEnvironment(renderer)
    scene.environment = envTex
    addStudioLighting(scene)

    const floor = createStudioFloor(STUDIO_FLOOR_Y, propsRef.current.isDark, profile, 3.6)
    scene.add(floor.group)

    const modelGroup = new THREE.Group()
    scene.add(modelGroup)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 4.0
    controls.maxDistance = 18

    stateRef.current = { scene, camera, renderer, controls, envTex, floor, modelGroup, profile, lastTab: '' }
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
  }, [tab, speed, angleDeg, gravity, projTime, circAngle, stringCut, cutTime, isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    const dist = tab === 'projectile' ? 8.8 : 7.8
    st.controls.target.set(0, tab === 'projectile' ? -0.1 : 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(
      tab === 'projectile'
        ? DEFAULT_CAM_DIR
        : new THREE.Vector3(0.2, 0.72, 0.66).normalize(),
      dist,
    )
    st.controls.update()
  }, [resetTrigger, tab])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          You can still adjust angle, speed, and g to calculate Range, Height, and Time of flight.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
