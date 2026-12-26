import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { HBondMode } from '../../data/chemistry/hbondData'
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

interface HBondCanvasProps {
  mode: HBondMode
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.35
const DEFAULT_CAM_DIR = new THREE.Vector3(0.22, 0.28, 0.93).normalize()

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
  scale = 0.36,
  bg?: string,
  border?: string,
  fontSize = 48,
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

function addBond(group: THREE.Group, a: THREE.Vector3, b: THREE.Vector3, radius: number, mat: THREE.Material) {
  const diff = new THREE.Vector3().subVectors(b, a)
  const len = Math.max(diff.length(), 0.02)
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 12), mat)
  mesh.position.copy(a).addScaledVector(diff, 0.5)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize())
  group.add(mesh)
}

function addDashedHBond(group: THREE.Group, a: THREE.Vector3, b: THREE.Vector3, mat: THREE.Material, dots = 5) {
  const geo = new THREE.SphereGeometry(0.055, 10, 8)
  for (let i = 1; i <= dots; i++) {
    const t = i / (dots + 1)
    const dot = new THREE.Mesh(geo, mat)
    dot.position.lerpVectors(a, b, t)
    group.add(dot)
  }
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

export function HBondCanvas({
  mode,
  isDark,
  resetTrigger,
  autoRotate,
}: HBondCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const propsRef = useRef({ mode, isDark, autoRotate })
  propsRef.current = { mode, isDark, autoRotate }

  const stateRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    envTex: THREE.Texture
    floor: StudioFloorHandle
    modelGroup: THREE.Group
    profile: StudioProfile
    lastMode: HBondMode | ''
  } | null>(null)

  const rebuildScene = () => {
    const st = stateRef.current
    if (!st) return
    const { mode: activeMode, isDark: dark } = propsRef.current
    const { modelGroup, profile } = st
    clearGroup(modelGroup)

    const fgText = dark ? '#F1F5F2' : '#171B1A'
    const bgBadge = dark ? 'rgba(20, 28, 24, 0.88)' : 'rgba(255, 255, 255, 0.92)'
    const borderBadge = dark ? '#344139' : '#C8D6CE'

    const oMat = createAtomMaterial(dark ? '#CF6B62' : '#B24A42')
    const hMat = createAtomMaterial(dark ? '#E8EEEC' : '#F8FAF8')
    const fMat = createAtomMaterial(dark ? '#20A889' : '#087F70')
    const cMat = createAtomMaterial(dark ? '#6B7A73' : '#4C5852')
    const nMat = createAtomMaterial(dark ? '#5D8CB8' : '#3E6B96')
    const bondMat = createBondMaterial(dark ? '#7E8C84' : '#9AA8A0')
    const hBondMat = createAtomMaterial(dark ? '#E09A63' : '#B4652A')

    const oGeo = new THREE.SphereGeometry(0.28, profile.sphereSegW, profile.sphereSegH)
    const hGeo = new THREE.SphereGeometry(0.17, profile.sphereSegW, profile.sphereSegH)

    const addWater = (center: THREE.Vector3, rotY = 0, rotZ = 0) => {
      const g = new THREE.Group()
      g.position.copy(center)
      g.rotation.set(0, rotY, rotZ)
      const o = new THREE.Mesh(oGeo, oMat)
      g.add(o)
      const h1Pos = new THREE.Vector3(0.46, 0.36, 0)
      const h2Pos = new THREE.Vector3(-0.46, 0.36, 0)
      const h1 = new THREE.Mesh(hGeo, hMat)
      h1.position.copy(h1Pos)
      const h2 = new THREE.Mesh(hGeo, hMat)
      h2.position.copy(h2Pos)
      g.add(h1, h2)
      addBond(g, new THREE.Vector3(0, 0, 0), h1Pos, 0.05, bondMat)
      addBond(g, new THREE.Vector3(0, 0, 0), h2Pos, 0.05, bondMat)
      modelGroup.add(g)
      return { o: center.clone(), h1: h1Pos.clone().applyEuler(g.rotation).add(center), h2: h2Pos.clone().applyEuler(g.rotation).add(center) }
    }

    if (activeMode === 'water') {
      const centers = [
        addWater(new THREE.Vector3(-1.35, 0.15, 0.2), 0.2, 0.15),
        addWater(new THREE.Vector3(0.05, 0.65, -0.1), -0.3, -0.2),
        addWater(new THREE.Vector3(1.35, 0.05, 0.15), 0.4, 0.1),
        addWater(new THREE.Vector3(-0.55, -0.85, 0.35), -0.2, 0.3),
        addWater(new THREE.Vector3(0.75, -0.95, -0.25), 0.3, -0.25),
      ]
      addDashedHBond(modelGroup, centers[0].h1, centers[1].o, hBondMat, 4)
      addDashedHBond(modelGroup, centers[1].h1, centers[2].o, hBondMat, 4)
      addDashedHBond(modelGroup, centers[3].h2, centers[0].o, hBondMat, 4)
      addDashedHBond(modelGroup, centers[3].h1, centers[4].o, hBondMat, 4)
      addDashedHBond(modelGroup, centers[4].h1, centers[2].o, hBondMat, 4)

      const lbl = makeSprite('Dense packing (Liquid H₂O)', fgText, 0.62, bgBadge, borderBadge, 34)
      lbl.position.set(0, 1.85, 0)
      modelGroup.add(lbl)
    } else if (activeMode === 'ice') {
      // Open hexagonal cage ring of 6 water molecules leaving a hollow center
      const rHex = 2.05
      const nodes: THREE.Vector3[] = []
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3
        const yOff = i % 2 === 0 ? 0.32 : -0.32
        const pos = new THREE.Vector3(Math.cos(ang) * rHex, yOff, Math.sin(ang) * rHex)
        nodes.push(pos)
        addWater(pos, ang + 0.5, 0)
      }
      for (let i = 0; i < 6; i++) {
        addDashedHBond(modelGroup, nodes[i], nodes[(i + 1) % 6], hBondMat, 5)
      }
      const lbl = makeSprite('Open hexagonal cage (empty space)', fgText, 0.64, bgBadge, borderBadge, 32)
      lbl.position.set(0, 1.8, 0)
      modelGroup.add(lbl)
      const fltLbl = makeSprite('Lower density → Ice floats', fgText, 0.58, bgBadge, borderBadge, 34)
      fltLbl.position.set(0, -1.6, 0)
      modelGroup.add(fltLbl)
    } else if (activeMode === 'hf') {
      const count = 4
      const fPts: THREE.Vector3[] = []
      const hPts: THREE.Vector3[] = []
      for (let i = 0; i < count; i++) {
        const x = -2.4 + i * 1.55
        const y = i % 2 === 0 ? -0.38 : 0.45
        const fPos = new THREE.Vector3(x, y, 0)
        const hPos = new THREE.Vector3(x + 0.55, y + (i % 2 === 0 ? 0.34 : -0.34), 0)
        fPts.push(fPos)
        hPts.push(hPos)

        const fMesh = new THREE.Mesh(oGeo, fMat)
        fMesh.position.copy(fPos)
        const hMesh = new THREE.Mesh(hGeo, hMat)
        hMesh.position.copy(hPos)
        modelGroup.add(fMesh, hMesh)
        addBond(modelGroup, fPos, hPos, 0.055, bondMat)

        modelGroup.add(Object.assign(makeSprite('F', '#FFFFFF', 0.34), { position: fPos }))
        modelGroup.add(Object.assign(makeSprite('H', '#171B1A', 0.28), { position: hPos }))
      }
      for (let i = 0; i < count - 1; i++) {
        addDashedHBond(modelGroup, hPts[i], fPts[i + 1], hBondMat, 4)
      }
      const lbl = makeSprite('Zigzag HF chain (···H–F···)', fgText, 0.6, bgBadge, borderBadge, 36)
      lbl.position.set(0, 1.65, 0)
      modelGroup.add(lbl)
    } else {
      // Side-by-side o-nitrophenol (intramolecular) vs p-nitrophenol (intermolecular)
      const buildRing = (cx: number, cy: number) => {
        const r = 0.85
        const verts: THREE.Vector3[] = []
        const cGeo = new THREE.SphereGeometry(0.16, 16, 12)
        for (let i = 0; i < 6; i++) {
          const ang = Math.PI / 2 + (i * Math.PI) / 3
          const p = new THREE.Vector3(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 0)
          verts.push(p)
          const c = new THREE.Mesh(cGeo, cMat)
          c.position.copy(p)
          modelGroup.add(c)
        }
        for (let i = 0; i < 6; i++) addBond(modelGroup, verts[i], verts[(i + 1) % 6], 0.048, bondMat)
        return verts
      }

      // LEFT: o-nitrophenol (intramolecular H-bond)
      const oRing = buildRing(-2.1, -0.1)
      const oOH = oRing[0].clone().add(new THREE.Vector3(0, 0.62, 0))
      const oH = oOH.clone().add(new THREE.Vector3(0.45, -0.1, 0))
      const oNO2 = oRing[5].clone().add(new THREE.Vector3(0.55, 0.35, 0))
      const oO = oNO2.clone().add(new THREE.Vector3(-0.08, 0.52, 0))

      modelGroup.add(Object.assign(new THREE.Mesh(oGeo, oMat), { position: oOH }))
      modelGroup.add(Object.assign(new THREE.Mesh(hGeo, hMat), { position: oH }))
      modelGroup.add(Object.assign(new THREE.Mesh(oGeo, nMat), { position: oNO2 }))
      modelGroup.add(Object.assign(new THREE.Mesh(oGeo, oMat), { position: oO }))
      addBond(modelGroup, oRing[0], oOH, 0.048, bondMat)
      addBond(modelGroup, oOH, oH, 0.04, bondMat)
      addBond(modelGroup, oRing[5], oNO2, 0.048, bondMat)
      addBond(modelGroup, oNO2, oO, 0.045, bondMat)
      addDashedHBond(modelGroup, oH, oO, hBondMat, 4)

      const oLbl = makeSprite('o-nitrophenol', fgText, 0.5, bgBadge, borderBadge, 38)
      oLbl.position.set(-2.0, 1.8, 0)
      const oType = makeSprite('Intramolecular (more volatile)', fgText, 0.56, bgBadge, borderBadge, 30)
      oType.position.set(-2.0, -1.55, 0)
      modelGroup.add(oLbl, oType)

      // RIGHT: p-nitrophenol pair linked by intermolecular H-bond
      const p1 = buildRing(1.3, -0.1)
      const p2 = buildRing(3.6, -0.1)
      const p1OH = p1[4].clone().add(new THREE.Vector3(0.52, 0, 0))
      const p1H = p1OH.clone().add(new THREE.Vector3(0.38, 0, 0))
      const p2O = p2[1].clone().add(new THREE.Vector3(-0.55, 0, 0))
      modelGroup.add(Object.assign(new THREE.Mesh(oGeo, oMat), { position: p1OH }))
      modelGroup.add(Object.assign(new THREE.Mesh(hGeo, hMat), { position: p1H }))
      modelGroup.add(Object.assign(new THREE.Mesh(oGeo, oMat), { position: p2O }))
      addBond(modelGroup, p1[4], p1OH, 0.045, bondMat)
      addBond(modelGroup, p1OH, p1H, 0.038, bondMat)
      addBond(modelGroup, p2[1], p2O, 0.045, bondMat)
      addDashedHBond(modelGroup, p1H, p2O, hBondMat, 5)

      const pLbl = makeSprite('p-nitrophenol', fgText, 0.5, bgBadge, borderBadge, 38)
      pLbl.position.set(2.45, 1.8, 0)
      const pType = makeSprite('Intermolecular (higher bp)', fgText, 0.56, bgBadge, borderBadge, 30)
      pType.position.set(2.45, -1.55, 0)
      modelGroup.add(pLbl, pType)
    }

    if (st.lastMode !== activeMode) {
      st.lastMode = activeMode
      const dist = activeMode === 'nitrophenol' ? 10.6 : activeMode === 'ice' ? 8.8 : 8.2
      st.controls.target.set(activeMode === 'nitrophenol' ? 0.2 : 0, 0, 0)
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
    camera.position.set(1.8, 2.2, 8.6)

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

    stateRef.current = { scene, camera, renderer, controls, envTex, floor, modelGroup, profile, lastMode: '' }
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
  }, [mode, isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    const dist = mode === 'nitrophenol' ? 10.6 : mode === 'ice' ? 8.8 : 8.2
    st.controls.target.set(mode === 'nitrophenol' ? 0.2 : 0, 0, 0)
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
          You can still compare liquid water, ice, HF chain, and nitrophenols in the panel.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
