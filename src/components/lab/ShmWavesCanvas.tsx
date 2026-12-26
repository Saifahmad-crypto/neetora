import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { ShmMode, WaveType } from '../../data/physics/shmWavesData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
  createBondMaterial,
  createBrushedMetalMaterial,
  createStudioEnvironment,
  createStudioFloor,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface ShmWavesCanvasProps {
  mode: ShmMode
  waveType: WaveType
  phaseRad: number
  amplitudeScale: number // normalized 0.4..1.5
  harmonicN: number // 1..4 for standing wave
  wavelengthM: number
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.35
const DEFAULT_CAM_DIR = new THREE.Vector3(0.16, 0.24, 0.96).normalize()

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
  scale = 0.42,
  bg?: string,
  border?: string,
  fontSize = 52,
): THREE.Sprite {
  const tex = makeRetinaTextTexture(text, fg, bg, border, fontSize)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const sp = new THREE.Sprite(mat)
  sp.scale.set(scale * 1.45, scale * 0.72, 1)
  sp.renderOrder = 14
  return sp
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

function makeLine(a: THREE.Vector3, b: THREE.Vector3, color: string | number, dashed = false) {
  const geo = new THREE.BufferGeometry().setFromPoints([a, b])
  const mat = dashed
    ? new THREE.LineDashedMaterial({ color, dashSize: 0.14, gapSize: 0.1, transparent: true, opacity: 0.72 })
    : new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.75 })
  const line = new THREE.Line(geo, mat)
  if (dashed) line.computeLineDistances()
  return line
}

export function ShmWavesCanvas({
  mode,
  waveType,
  phaseRad,
  amplitudeScale,
  harmonicN,
  wavelengthM,
  isDark,
  resetTrigger,
  autoRotate,
}: ShmWavesCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const propsRef = useRef({
    mode,
    waveType,
    phaseRad,
    amplitudeScale,
    harmonicN,
    wavelengthM,
    isDark,
    autoRotate,
  })
  propsRef.current = {
    mode,
    waveType,
    phaseRad,
    amplitudeScale,
    harmonicN,
    wavelengthM,
    isDark,
    autoRotate,
  }

  const stateRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    envTex: THREE.Texture
    floor: StudioFloorHandle
    modelGroup: THREE.Group
    profile: StudioProfile
    lastKey: string
  } | null>(null)

  const rebuildScene = () => {
    const st = stateRef.current
    if (!st) return
    const {
      mode: activeMode,
      waveType: wType,
      phaseRad: phase,
      amplitudeScale: amp,
      harmonicN: harmN,
      wavelengthM: wlM,
      isDark: dark,
    } = propsRef.current
    const { modelGroup, profile } = st

    clearGroup(modelGroup)

    const teal = dark ? '#20A889' : '#087F70'
    const amber = dark ? '#E09A63' : '#B4652A'
    const fgText = dark ? '#F1F5F2' : '#171B1A'
    const muted = dark ? '#8E9D95' : '#64726B'
    const bgBadge = dark ? 'rgba(20, 28, 24, 0.88)' : 'rgba(255, 255, 255, 0.92)'
    const borderBadge = dark ? '#344139' : '#C8D6CE'
    const metalMat = createBrushedMetalMaterial(dark ? '#6E7C75' : '#8A9891')
    const blockMat = createAtomMaterial(teal)
    const accentMat = createAtomMaterial(amber)
    const bondMat = createBondMaterial(dark ? '#A0B0A8' : '#707F77')

    if (activeMode === 'spring') {
      const wallX = -3.8
      const eqX = 0.2
      const disp = amp * 1.45 * Math.cos(phase)
      const blockX = eqX + disp

      // Wall anchor
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.2, 1.8), metalMat)
      wall.position.set(wallX, 0.2, 0)
      modelGroup.add(wall)

      // Smooth floor rail under block
      const rail = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.14, 1.6), metalMat)
      rail.position.set(0.3, -0.58, 0)
      modelGroup.add(rail)

      // Mean position & ±A ticks
      modelGroup.add(makeLine(new THREE.Vector3(eqX, -0.5, 0.86), new THREE.Vector3(eqX, 1.15, 0.86), muted, true))
      const lbl0 = makeSprite('x = 0', fgText, 0.36, bgBadge, borderBadge)
      lbl0.position.set(eqX, -0.95, 0.6)
      modelGroup.add(lbl0)
      const lblMinus = makeSprite('−A', muted, 0.34)
      lblMinus.position.set(eqX - amp * 1.45, -0.95, 0.6)
      modelGroup.add(lblMinus)
      const lblPlus = makeSprite('+A', muted, 0.34)
      lblPlus.position.set(eqX + amp * 1.45, -0.95, 0.6)
      modelGroup.add(lblPlus)

      // Helical spring
      const startX = wallX + 0.16
      const endX = blockX - 0.52
      const coils = 10
      const pts: THREE.Vector3[] = []
      const steps = coils * 10
      for (let i = 0; i <= steps; i++) {
        const t = i / steps
        const x = startX + t * (endX - startX)
        const ang = t * coils * Math.PI * 2
        const r = t > 0.04 && t < 0.96 ? 0.34 : 0
        pts.push(new THREE.Vector3(x, Math.sin(ang) * r, Math.cos(ang) * r))
      }
      const springCurve = new THREE.CatmullRomCurve3(pts)
      const springMesh = new THREE.Mesh(
        new THREE.TubeGeometry(springCurve, steps, 0.045, 8, false),
        bondMat,
      )
      modelGroup.add(springMesh)

      // Mass block m
      const block = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 1.0), blockMat)
      block.position.set(blockX, 0, 0)
      modelGroup.add(block)
      const mLbl = makeSprite('m', '#FFFFFF', 0.42)
      mLbl.position.set(blockX, 0, 0.58)
      modelGroup.add(mLbl)

      // Restoring force arrow (opposite to displacement)
      if (Math.abs(disp) > 0.12) {
        const fDir = -Math.sign(disp)
        const fLen = Math.min(1.4, Math.abs(disp) * 0.72)
        const fShaft = new THREE.Mesh(
          new THREE.CylinderGeometry(0.045, 0.045, fLen, 10),
          accentMat,
        )
        fShaft.rotation.z = -Math.PI / 2
        fShaft.position.set(blockX + fDir * (0.55 + fLen / 2), 0.78, 0)
        modelGroup.add(fShaft)
        const fCone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 12), accentMat)
        fCone.rotation.z = fDir > 0 ? -Math.PI / 2 : Math.PI / 2
        fCone.position.set(blockX + fDir * (0.55 + fLen + 0.1), 0.78, 0)
        modelGroup.add(fCone)
        const fLbl = makeSprite('F = −kx', fgText, 0.42, bgBadge, borderBadge, 42)
        fLbl.position.set(blockX + fDir * (0.55 + fLen / 2), 1.25, 0)
        modelGroup.add(fLbl)
      }
    } else if (activeMode === 'pendulum') {
      const pivotY = 2.0
      const len = 3.2
      const thetaMax = Math.min(0.62, amp * 0.36)
      const theta = thetaMax * Math.cos(phase)

      const beam = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 0.9), metalMat)
      beam.position.set(0, pivotY + 0.08, 0)
      modelGroup.add(beam)

      const pivot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), metalMat)
      pivot.position.set(0, pivotY, 0)
      modelGroup.add(pivot)

      modelGroup.add(
        makeLine(
          new THREE.Vector3(0, pivotY, 0),
          new THREE.Vector3(0, pivotY - len - 0.25, 0),
          muted,
          true,
        ),
      )

      const bobX = Math.sin(theta) * len
      const bobY = pivotY - Math.cos(theta) * len

      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, len, 12), bondMat)
      rod.position.set(bobX / 2, (pivotY + bobY) / 2, 0)
      rod.rotation.z = theta
      modelGroup.add(rod)

      const bob = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, profile.sphereSegW, profile.sphereSegH),
        blockMat,
      )
      bob.position.set(bobX, bobY, 0)
      modelGroup.add(bob)

      const bobLbl = makeSprite('m', '#FFFFFF', 0.4)
      bobLbl.position.set(bobX, bobY, 0.46)
      modelGroup.add(bobLbl)

      const eqLbl = makeSprite('Mean (θ = 0)', fgText, 0.42, bgBadge, borderBadge, 38)
      eqLbl.position.set(0, pivotY - len - 0.6, 0)
      modelGroup.add(eqLbl)
    } else if (activeMode === 'circle') {
      const r = 1.65 * Math.min(1.2, Math.max(0.7, amp))
      const ringGeo = new THREE.TorusGeometry(r, 0.035, 12, 64)
      const ring = new THREE.Mesh(ringGeo, metalMat)
      ring.position.set(0, 0.5, 0)
      modelGroup.add(ring)

      const px = r * Math.cos(phase)
      const py = 0.5 + r * Math.sin(phase)

      // Particle in circular motion
      const ucmBall = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, profile.sphereSegW, profile.sphereSegH),
        accentMat,
      )
      ucmBall.position.set(px, py, 0)
      modelGroup.add(ucmBall)
      const pLbl = makeSprite('UCM', fgText, 0.36, bgBadge, borderBadge, 44)
      pLbl.position.set(px, py + 0.48, 0)
      modelGroup.add(pLbl)

      // Radius vector from center
      modelGroup.add(makeLine(new THREE.Vector3(0, 0.5, 0), new THREE.Vector3(px, py, 0), amber))

      // Horizontal SHM projection line below
      const projY = -1.65
      modelGroup.add(makeLine(new THREE.Vector3(-r - 0.4, projY, 0), new THREE.Vector3(r + 0.4, projY, 0), muted))
      // Vertical projection drop-line
      modelGroup.add(makeLine(new THREE.Vector3(px, py, 0), new THREE.Vector3(px, projY, 0), teal, true))

      const shmBall = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, profile.sphereSegW, profile.sphereSegH),
        blockMat,
      )
      shmBall.position.set(px, projY, 0)
      modelGroup.add(shmBall)
      const shmLbl = makeSprite('x = A cos(ωt)', fgText, 0.48, bgBadge, borderBadge, 38)
      shmLbl.position.set(0, projY - 0.54, 0)
      modelGroup.add(shmLbl)
    } else {
      // WAVES mode
      const length3D = 7.4
      const xStart = -length3D / 2
      const a3D = 0.82 * amp

      if (wType === 'transverse') {
        const count = 28
        const k = (2 * Math.PI) / (wlM * 1.45)
        const pts: THREE.Vector3[] = []
        const sphereGeo = new THREE.SphereGeometry(0.13, profile.sphereSegW, profile.sphereSegH)
        for (let i = 0; i < count; i++) {
          const x = xStart + (i / (count - 1)) * length3D
          const y = a3D * Math.sin(k * (x - xStart) - phase)
          const pt = new THREE.Vector3(x, y, 0)
          pts.push(pt)
          const bead = new THREE.Mesh(sphereGeo, i % 4 === 0 ? accentMat : blockMat)
          bead.position.copy(pt)
          modelGroup.add(bead)
        }
        const curve = new THREE.CatmullRomCurve3(pts)
        modelGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.032, 8, false), bondMat))
        modelGroup.add(makeLine(new THREE.Vector3(xStart, 0, 0), new THREE.Vector3(xStart + length3D, 0, 0), muted, true))
      } else if (wType === 'longitudinal') {
        const count = 22
        const k = (2 * Math.PI) / (wlM * 1.45)
        const cylGeo = new THREE.CylinderGeometry(0.065, 0.065, 2.2, 10)
        for (let i = 0; i < count; i++) {
          const xEq = xStart + (i / (count - 1)) * length3D
          const dx = a3D * 0.42 * Math.sin(k * (xEq - xStart) - phase)
          const bar = new THREE.Mesh(cylGeo, i % 2 === 0 ? blockMat : bondMat)
          bar.position.set(xEq + dx, 0, 0)
          modelGroup.add(bar)
        }
        const cLbl = makeSprite('C (Compression)', fgText, 0.56, bgBadge, borderBadge, 34)
        cLbl.position.set(-1.3, 1.55, 0)
        modelGroup.add(cLbl)
        const rLbl = makeSprite('R (Rarefaction)', fgText, 0.56, bgBadge, borderBadge, 34)
        rLbl.position.set(1.5, -1.55, 0)
        modelGroup.add(rLbl)
      } else {
        // STANDING wave with nodes (N) and antinodes (A)
        const postGeo = new THREE.CylinderGeometry(0.09, 0.09, 2.2, 12)
        const pL = new THREE.Mesh(postGeo, metalMat)
        pL.position.set(xStart, 0, 0)
        const pR = new THREE.Mesh(postGeo, metalMat)
        pR.position.set(xStart + length3D, 0, 0)
        modelGroup.add(pL, pR)

        const pts: THREE.Vector3[] = []
        const segs = 56
        const envPtsPos: THREE.Vector3[] = []
        const envPtsNeg: THREE.Vector3[] = []
        for (let i = 0; i <= segs; i++) {
          const t = i / segs
          const x = xStart + t * length3D
          const spatial = Math.sin(harmN * Math.PI * t)
          const y = a3D * 1.25 * spatial * Math.cos(phase)
          pts.push(new THREE.Vector3(x, y, 0))
          envPtsPos.push(new THREE.Vector3(x, a3D * 1.25 * spatial, 0))
          envPtsNeg.push(new THREE.Vector3(x, -a3D * 1.25 * spatial, 0))
        }
        const curve = new THREE.CatmullRomCurve3(pts)
        modelGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.06, 10, false), blockMat))

        // Subtle envelope reference curves
        modelGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(envPtsPos), new THREE.LineBasicMaterial({ color: muted, transparent: true, opacity: 0.3 })))
        modelGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(envPtsNeg), new THREE.LineBasicMaterial({ color: muted, transparent: true, opacity: 0.3 })))

        // Nodes (N)
        for (let i = 0; i <= harmN; i++) {
          const nx = xStart + (i / harmN) * length3D
          const nodeDot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), metalMat)
          nodeDot.position.set(nx, 0, 0)
          modelGroup.add(nodeDot)
          const nLbl = makeSprite('N', fgText, 0.3, bgBadge, borderBadge, 48)
          nLbl.position.set(nx, -0.52, 0.1)
          modelGroup.add(nLbl)
        }
        // Antinodes (A)
        for (let i = 0; i < harmN; i++) {
          const ax = xStart + ((i + 0.5) / harmN) * length3D
          const aLbl = makeSprite('A', amber, 0.3, bgBadge, borderBadge, 48)
          aLbl.position.set(ax, a3D * 1.25 + 0.42, 0.1)
          modelGroup.add(aLbl)
        }
      }
    }

    const fitKey = `${activeMode}-${wType}`
    if (st.lastKey !== fitKey) {
      st.lastKey = fitKey
      const dist = activeMode === 'circle' ? 8.2 : activeMode === 'pendulum' ? 9.2 : 9.8
      st.controls.target.set(0, activeMode === 'pendulum' ? 0.3 : 0, 0)
      st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, dist)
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
    camera.position.set(1.5, 2.2, 9.6)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    configureStudioRenderer(renderer, profile)
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    const envTex = createStudioEnvironment(renderer)
    scene.environment = envTex
    addStudioLighting(scene)

    const floor = createStudioFloor(STUDIO_FLOOR_Y, propsRef.current.isDark, profile, 3.8)
    scene.add(floor.group)

    const modelGroup = new THREE.Group()
    scene.add(modelGroup)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 4.2
    controls.maxDistance = 18

    stateRef.current = {
      scene,
      camera,
      renderer,
      controls,
      envTex,
      floor,
      modelGroup,
      profile,
      lastKey: '',
    }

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
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement)
      }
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
  }, [mode, waveType, phaseRad, amplitudeScale, harmonicN, wavelengthM, isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    const dist = mode === 'circle' ? 8.2 : mode === 'pendulum' ? 9.2 : 9.8
    st.controls.target.set(0, mode === 'pendulum' ? 0.3 : 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, dist)
    st.controls.update()
  }, [resetTrigger, mode])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          You can still view the synced x, v, a, energy graphs and wave speed calculator in the panel.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
