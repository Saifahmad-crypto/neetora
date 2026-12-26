import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  computeYdseReadout,
  wavelengthToHex,
  type YdseParams,
} from '../../data/physics/ydseData'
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

interface YdseCanvasProps {
  params: YdseParams
  onPointYChange: (nextYmm: number) => void
  wavePhase: number
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.25
const DEFAULT_CAM_DIR = new THREE.Vector3(0.24, 0.34, 0.91).normalize()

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
  fontSize = 50,
): THREE.Sprite {
  const tex = makeRetinaTextTexture(text, fg, bg, border, fontSize)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const sp = new THREE.Sprite(mat)
  sp.scale.set(scale * 1.55, scale * 0.78, 1)
  sp.renderOrder = 14
  return sp
}

function makeRay(
  a: THREE.Vector3,
  b: THREE.Vector3,
  color: string | number,
  radius = 0.02,
  opacity = 0.92,
): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(b, a)
  const len = Math.max(dir.length(), 0.02)
  const geo = new THREE.CylinderGeometry(radius, radius, len, 10)
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: opacity < 1,
    opacity,
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.position.copy(a).addScaledVector(dir, 0.5)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
  return mesh
}

function makeFringeTexture(
  params: YdseParams,
  isDark: boolean,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  const readout = computeYdseReadout(params)
  const baseColor = new THREE.Color(readout.colorHex)
  const rBase = Math.round(baseColor.r * 255)
  const gBase = Math.round(baseColor.g * 255)
  const bBase = Math.round(baseColor.b * 255)

  const yRangeMm = 4.2 // -4.2 mm .. +4.2 mm mapped across screen height
  const beta = Math.max(0.1, readout.fringeWidthMm)

  for (let py = 0; py < canvas.height; py++) {
    const t = 1 - py / (canvas.height - 1)
    const yMm = (t * 2 - 1) * yRangeMm
    const phase = (Math.PI * yMm) / beta
    // cos^2 intensity with mild single-slit envelope
    const envelope = Math.exp(-Math.pow(yMm / 6.2, 2))
    const intensity = Math.pow(Math.cos(phase), 2) * envelope

    const bgR = isDark ? 18 : 26
    const bgG = isDark ? 24 : 31
    const bgB = isDark ? 22 : 29

    const r = Math.round(bgR + (rBase - bgR) * intensity)
    const g = Math.round(bgG + (gBase - bgG) * intensity)
    const b = Math.round(bgB + (bBase - bgB) * intensity)
    ctx.fillStyle = `rgb(${r},${g},${b})`
    ctx.fillRect(0, py, canvas.width, 1)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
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
      const map = (m as THREE.MeshBasicMaterial).map
      if (map) texs.add(map)
    }
  })
  while (group.children.length > 0) group.remove(group.children[0])
  geos.forEach((g) => g.dispose())
  mats.forEach((m) => m.dispose())
  texs.forEach((t) => t.dispose())
}

function mapSlitSepTo3D(dMm: number): number {
  return 0.45 + ((dMm - 0.2) / 1.0) * 1.15 // 0.45 .. 1.60 world units
}

function mapScreenDistTo3D(Dm: number): number {
  return 2.4 + ((Dm - 0.5) / 1.5) * 2.2 // 2.4 .. 4.6 world units
}

function mapPointYTo3D(yMm: number): number {
  return (yMm / 4.2) * 1.85 // screen half-height ~1.85
}

export function YdseCanvas({
  params,
  onPointYChange,
  wavePhase,
  isDark,
  resetTrigger,
  autoRotate,
}: YdseCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)
  const dragRef = useRef(false)

  const propsRef = useRef({ params, onPointYChange, wavePhase, isDark, autoRotate })
  propsRef.current = { params, onPointYChange, wavePhase, isDark, autoRotate }

  const stateRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    envTex: THREE.Texture
    floor: StudioFloorHandle
    staticGroup: THREE.Group
    waveGroup: THREE.Group
    pointHitMesh: THREE.Mesh | null
    profile: StudioProfile
    screenX: number
  } | null>(null)

  const rebuildStatic = () => {
    const st = stateRef.current
    if (!st) return
    const { params: p, isDark: dark } = propsRef.current
    const { staticGroup, profile } = st
    clearGroup(staticGroup)
    st.pointHitMesh = null

    const fgText = dark ? '#F1F5F2' : '#171B1A'
    const bgBadge = dark ? 'rgba(20, 28, 24, 0.88)' : 'rgba(255, 255, 255, 0.92)'
    const borderBadge = dark ? '#344139' : '#C8D6CE'
    const waveHex = wavelengthToHex(p.wavelengthNm)
    const wallMat = createBrushedMetalMaterial(dark ? '#4B5851' : '#7C8A83')
    const sourceMat = createAtomMaterial(waveHex)

    const sourceX = -3.6
    const slitX = -1.2
    const screenX = slitX + mapScreenDistTo3D(p.screenDistanceM)
    st.screenX = screenX

    const d3D = mapSlitSepTo3D(p.slitSeparationMm)
    const s1Pos = new THREE.Vector3(slitX, d3D / 2, 0)
    const s2Pos = new THREE.Vector3(slitX, -d3D / 2, 0)

    // Grounded optical bench rail beneath source, slit barrier, and screen
    const benchW = Math.max(7.2, screenX - sourceX + 1.4)
    const bench = createLabPlinth(benchW, 2.2, -2.08, dark, 0.18)
    bench.position.x = (sourceX + screenX) / 2
    staticGroup.add(bench)
    const pointY3D = mapPointYTo3D(p.pointYmm)
    const pointPos = new THREE.Vector3(screenX - 0.09, pointY3D, 0.06)

    // Source sphere S
    const sMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, profile.sphereSegW, profile.sphereSegH),
      sourceMat,
    )
    sMesh.position.set(sourceX, 0, 0)
    staticGroup.add(sMesh)
    const sLbl = makeSprite('S', fgText, 0.36, bgBadge, borderBadge)
    sLbl.position.set(sourceX, 0.56, 0)
    staticGroup.add(sLbl)

    // Double slit barrier (3 sections leaving two clear gaps at ±d/2)
    const gap = 0.22
    const barrierDepth = 1.65
    const barrierThick = 0.14
    const topH = Math.max(0.25, 2.0 - (d3D / 2 + gap / 2))
    const midH = Math.max(0.14, d3D - gap)

    const topWall = new THREE.Mesh(new THREE.BoxGeometry(barrierThick, topH, barrierDepth), wallMat)
    topWall.position.set(slitX, d3D / 2 + gap / 2 + topH / 2, 0)
    staticGroup.add(topWall)

    const midWall = new THREE.Mesh(new THREE.BoxGeometry(barrierThick, midH, barrierDepth), wallMat)
    midWall.position.set(slitX, 0, 0)
    staticGroup.add(midWall)

    const botWall = new THREE.Mesh(new THREE.BoxGeometry(barrierThick, topH, barrierDepth), wallMat)
    botWall.position.set(slitX, -(d3D / 2 + gap / 2 + topH / 2), 0)
    staticGroup.add(botWall)

    // Slit labels
    const s1Lbl = makeSprite('S₁', fgText, 0.36)
    s1Lbl.position.set(slitX - 0.02, d3D / 2 + 0.02, barrierDepth / 2 + 0.24)
    staticGroup.add(s1Lbl)
    const s2Lbl = makeSprite('S₂', fgText, 0.36)
    s2Lbl.position.set(slitX - 0.02, -d3D / 2 - 0.02, barrierDepth / 2 + 0.24)
    staticGroup.add(s2Lbl)

    // Viewing Screen with live interference fringe pattern
    const screenH = 3.8
    const screenW = 1.7
    const fringeTex = makeFringeTexture(p, dark)
    const screenMat = new THREE.MeshBasicMaterial({ map: fringeTex })
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(screenW, screenH), screenMat)
    screenMesh.rotation.y = -Math.PI / 2
    screenMesh.position.set(screenX - 0.075, 0, 0)
    staticGroup.add(screenMesh)

    const screenBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, screenH + 0.14, screenW + 0.14),
      wallMat,
    )
    screenBack.position.set(screenX, 0, 0)
    staticGroup.add(screenBack)

    const scrLbl = makeSprite('Screen', fgText, 0.44, bgBadge, borderBadge, 44)
    scrLbl.position.set(screenX, screenH / 2 + 0.46, 0)
    staticGroup.add(scrLbl)

    // Distance D bracket below
    const dLine = makeRay(
      new THREE.Vector3(slitX, -2.02, 0.4),
      new THREE.Vector3(screenX, -2.02, 0.4),
      dark ? '#AAB7AE' : '#434D48',
      0.016,
      0.7,
    )
    staticGroup.add(dLine)
    const dLbl = makeSprite(`D = ${p.screenDistanceM.toFixed(2)} m`, fgText, 0.46, bgBadge, borderBadge, 36)
    dLbl.position.set((slitX + screenX) / 2, -2.02, 0.85)
    staticGroup.add(dLbl)

    // Rays S1 -> P and S2 -> P showing path difference
    staticGroup.add(makeRay(s1Pos, pointPos, waveHex, 0.02, 0.9))
    staticGroup.add(makeRay(s2Pos, pointPos, dark ? '#E0A46B' : '#B4652A', 0.02, 0.9))

    // Draggable point P marker on screen
    const pMarker = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, profile.sphereSegW, profile.sphereSegH),
      createAtomMaterial(dark ? '#20A889' : '#087F70'),
    )
    pMarker.position.copy(pointPos)
    staticGroup.add(pMarker)

    const pLbl = makeSprite('P', fgText, 0.38, bgBadge, borderBadge, 46)
    pLbl.position.set(screenX - 0.14, pointY3D, screenW / 2 + 0.36)
    staticGroup.add(pLbl)

    // Generous invisible drag plane strip along the screen face
    const hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, screenH, screenW + 0.6),
      new THREE.MeshBasicMaterial({ visible: false }),
    )
    hitMesh.position.set(screenX - 0.2, 0, 0)
    staticGroup.add(hitMesh)
    st.pointHitMesh = hitMesh
  }

  const rebuildWaves = () => {
    const st = stateRef.current
    if (!st) return
    const { params: p, wavePhase: phase } = propsRef.current
    const { waveGroup } = st
    clearGroup(waveGroup)

    const waveHex = wavelengthToHex(p.wavelengthNm)
    const sourceX = -3.6
    const slitX = -1.2
    const maxR = mapScreenDistTo3D(p.screenDistanceM) - 0.15
    const d3D = mapSlitSepTo3D(p.slitSeparationMm)
    const waveLenVis = 0.42 + ((p.wavelengthNm - 400) / 300) * 0.22 // scaled visual wavelength

    const addArc = (cx: number, cy: number, radius: number, maxAngle: number, opacity: number) => {
      const pts: THREE.Vector3[] = []
      const segs = 28
      for (let i = 0; i <= segs; i++) {
        const a = -maxAngle + (i / segs) * maxAngle * 2
        pts.push(new THREE.Vector3(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius, 0))
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts)
      const mat = new THREE.LineBasicMaterial({
        color: waveHex,
        transparent: true,
        opacity,
      })
      waveGroup.add(new THREE.Line(geo, mat))
    }

    // Source -> Slit wavefronts
    for (let r = (phase % 1) * waveLenVis; r < slitX - sourceX - 0.08; r += waveLenVis) {
      if (r < 0.25) continue
      const alpha = Math.max(0.12, 0.55 * (1 - r / (slitX - sourceX + 0.6)))
      addArc(sourceX, 0, r, Math.PI * 0.36, alpha)
    }

    // Coherent secondary wavefronts from S1 and S2 overlapping toward screen
    for (let r = (phase % 1) * waveLenVis; r < maxR; r += waveLenVis) {
      if (r < 0.2) continue
      const alpha = Math.max(0.1, 0.48 * (1 - r / (maxR + 0.8)))
      addArc(slitX, d3D / 2, r, Math.PI * 0.34, alpha)
      addArc(slitX, -d3D / 2, r, Math.PI * 0.34, alpha)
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
    camera.position.set(2.1, 3.0, 8.8)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    configureStudioRenderer(renderer, profile)
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    const envTex = createStudioEnvironment(renderer)
    scene.environment = envTex
    addStudioLighting(scene)

    const floor = createStudioFloor(STUDIO_FLOOR_Y, propsRef.current.isDark, profile, 3.6)
    scene.add(floor.group)

    const staticGroup = new THREE.Group()
    const waveGroup = new THREE.Group()
    scene.add(staticGroup, waveGroup)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 4.2
    controls.maxDistance = 18
    controls.target.set(-0.2, 0, 0)
    controls.update()

    stateRef.current = {
      scene,
      camera,
      renderer,
      controls,
      envTex,
      floor,
      staticGroup,
      waveGroup,
      pointHitMesh: null,
      profile,
      screenX: 2.2,
    }

    rebuildStatic()
    rebuildWaves()

    // Pointer drag for point P vertically along the screen
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    const dragPlane = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0)
    const hitPt = new THREE.Vector3()

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1
    }

    const onPointerDown = (ev: PointerEvent) => {
      const st = stateRef.current
      if (!st || !st.pointHitMesh) return
      updatePointer(ev)
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObject(st.pointHitMesh, false)
      if (hits.length > 0) {
        dragRef.current = true
        controls.enabled = false
        dragPlane.setFromNormalAndCoplanarPoint(
          new THREE.Vector3(1, 0, 0),
          new THREE.Vector3(st.screenX, 0, 0),
        )
      }
    }

    const onPointerMove = (ev: PointerEvent) => {
      if (!dragRef.current) return
      updatePointer(ev)
      raycaster.setFromCamera(pointer, camera)
      if (raycaster.ray.intersectPlane(dragPlane, hitPt)) {
        const yMm = Math.max(-4.0, Math.min(4.0, (hitPt.y / 1.85) * 4.2))
        propsRef.current.onPointYChange(Number(yMm.toFixed(2)))
      }
    }

    const onPointerUp = () => {
      if (!dragRef.current) return
      dragRef.current = false
      controls.enabled = true
    }

    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)

    let rafId = 0
    const animate = () => {
      rafId = requestAnimationFrame(animate)
      controls.autoRotate = propsRef.current.autoRotate && !dragRef.current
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
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      controls.dispose()
      clearGroup(staticGroup)
      clearGroup(waveGroup)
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
    rebuildStatic()
    rebuildWaves()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, isDark])

  useEffect(() => {
    rebuildWaves()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wavePhase])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    st.controls.target.set(-0.2, 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, 9.6)
    st.controls.update()
  }, [resetTrigger])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          You can still adjust λ, d, D and read fringe width β = λD/d and path difference Δx in the panel.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
