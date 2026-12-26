import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  getBioAtlasPalette,
  type BioAtlasPalette,
} from '../../../data/biology/bioAtlasTheme'
import {
  CELL_DIV_PARTS,
  type CellDivMode,
} from '../../../data/biology/cellDivisionData'
import {
  FpsQualityGuard,
  attachVisibilityPause,
  getToonGradientMap,
  type LabStyle,
} from '../labTheme'
import {
  configureStudioRenderer,
  createStudioEnvironment,
  detectStudioProfile,
  type StudioProfile,
} from '../studioSetup'
import type { LeaderAnchor } from './DnaAtlasCanvas'

interface CellDivisionCanvasProps {
  mode: CellDivMode
  stageIdx: number
  playing: boolean
  speedMul: 0.5 | 1 | 1.5
  labStyle: LabStyle
  isDark: boolean
  selectedPartId: string | null
  resetTrigger: number
  onSelectPart: (partId: string | null) => void
  onAnchorsUpdate: (anchors: LeaderAnchor[]) => void
}

interface RawAnchor {
  partId: string
  label: string
  worldPos: THREE.Vector3
  side: 'left' | 'right'
  offsetY: number
}

const DEFAULT_CAM_DIR = new THREE.Vector3(0.18, 0.22, 0.96).normalize()

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const c = document.createElement('canvas')
    return Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

function makeMat(hex: string, palette: BioAtlasPalette, opts: { opacity?: number; translucent?: boolean } = {}): THREE.Material {
  const tr = opts.translucent ?? false
  const op = opts.opacity ?? 1
  if (palette.style === 'cartoon') {
    return new THREE.MeshToonMaterial({
      color: hex,
      gradientMap: getToonGradientMap(),
      transparent: true,
      opacity: tr ? Math.min(0.62, op) : 1,
      depthWrite: !tr,
    })
  }
  if (palette.style === 'neon') {
    return new THREE.MeshPhysicalMaterial({
      color: hex,
      emissive: hex,
      emissiveIntensity: tr ? 0.35 : 0.7,
      roughness: 0.28,
      transparent: true,
      opacity: tr ? Math.max(0.18, op) : 0.92,
      depthWrite: !tr,
    })
  }
  return new THREE.MeshPhysicalMaterial({
    color: hex,
    roughness: tr ? 0.3 : 0.42,
    clearcoat: 0.25,
    clearcoatRoughness: 0.42,
    transparent: true,
    opacity: tr ? op : 0.96,
    envMapIntensity: 0.52,
    depthWrite: !tr,
  })
}

function tag(mesh: THREE.Object3D, partId: string, baseOpacity: number) {
  mesh.userData.cdPartId = partId
  mesh.userData.baseOpacity = baseOpacity
}

function clearGroup(group: THREE.Group) {
  const mats = new Set<THREE.Material>()
  const geos = new Set<THREE.BufferGeometry>()
  group.traverse((obj) => {
    const m = obj as THREE.Mesh
    if (m.geometry) geos.add(m.geometry)
    if (m.material) mats.add(m.material as THREE.Material)
  })
  while (group.children.length > 0) group.remove(group.children[0])
  geos.forEach((g) => g.dispose())
  mats.forEach((m) => m.dispose())
}

/** Builds an X-shaped duplicated chromosome (or single chromatid) with optional recombinant tip swap. */
function makeChromosome(
  hex: string,
  swapHex: string | null,
  length: number,
  duplicated: boolean,
  palette: BioAtlasPalette,
  partId: string,
): THREE.Group {
  const g = new THREE.Group()
  const mat = makeMat(hex, palette)
  const capGeo = new THREE.CapsuleGeometry(0.068, length, 6, 12)

  if (duplicated) {
    const a = new THREE.Mesh(capGeo, mat)
    a.rotation.z = 0.28
    tag(a, partId, mat.opacity)
    const b = new THREE.Mesh(capGeo, mat)
    b.rotation.z = -0.28
    tag(b, partId, mat.opacity)
    g.add(a, b)
    if (swapHex) {
      const tipMat = makeMat(swapHex, palette)
      const tip = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, length * 0.28, 6, 10), tipMat)
      tip.position.set(length * 0.14, length * 0.42, 0.01)
      tip.rotation.z = -0.28
      tag(tip, 'chiasma', tipMat.opacity)
      g.add(tip)
    }
  } else {
    const a = new THREE.Mesh(capGeo, mat)
    tag(a, partId, mat.opacity)
    g.add(a)
    if (swapHex) {
      const tipMat = makeMat(swapHex, palette)
      const tip = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, length * 0.28, 6, 10), tipMat)
      tip.position.set(0, length * 0.38, 0.01)
      tag(tip, 'chiasma', tipMat.opacity)
      g.add(tip)
    }
  }
  const cen = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), makeMat(palette.phosphate, palette))
  tag(cen, partId, 1)
  g.add(cen)
  return g
}

function buildMitosisCell(
  parent: THREE.Group,
  stageIdx: number,
  palette: BioAtlasPalette,
  offsetX: number,
  scale: number,
): RawAnchor[] {
  const g = new THREE.Group()
  g.position.x = offsetX
  g.scale.setScalar(scale)
  parent.add(g)

  const anchors: RawAnchor[] = []
  const memMat = makeMat(palette.backboneB, palette, { translucent: true, opacity: palette.style === 'neon' ? 0.2 : 0.26 })
  const nucMat = makeMat(palette.phosphate, palette, { translucent: true, opacity: 0.22 })
  const centMat = makeMat(palette.enzyme, palette)
  const spMat = new THREE.LineBasicMaterial({ color: palette.hbond, transparent: true, opacity: 0.55 })

  const split = stageIdx === 5
  const pinch = stageIdx === 4 ? 0.55 : split ? 1.15 : 0

  // Plasma membrane (1 or 2 pinching cells)
  if (split || stageIdx === 4) {
    const sep = stageIdx === 5 ? 1.45 : 0.85
    ;[-sep, sep].forEach((x) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1.15, 28, 20), memMat)
      m.position.x = x
      tag(m, 'membrane', memMat.opacity)
      g.add(m)
    })
  } else {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1.85, 32, 24), memMat)
    m.scale.set(1.0 + pinch * 0.1, 1, 0.92)
    tag(m, 'membrane', memMat.opacity)
    g.add(m)
  }
  anchors.push({ partId: 'membrane', label: 'Plasma Membrane', worldPos: new THREE.Vector3(offsetX, -1.65 * scale, 0), side: 'left', offsetY: 16 })

  // Nuclear envelope in Interphase / Telophase
  if (stageIdx === 0 || stageIdx === 4 || stageIdx === 5) {
    if (stageIdx === 0) {
      const n = new THREE.Mesh(new THREE.SphereGeometry(0.95, 22, 16), nucMat)
      tag(n, 'nucleus', nucMat.opacity)
      g.add(n)
      anchors.push({ partId: 'nucleus', label: 'Nuclear Envelope', worldPos: new THREE.Vector3(offsetX, 0.9 * scale, 0), side: 'right', offsetY: -12 })
    } else {
      ;[-1.4, 1.4].forEach((x) => {
        const n = new THREE.Mesh(new THREE.SphereGeometry(0.68, 20, 14), nucMat)
        n.position.x = x
        tag(n, 'nucleus', nucMat.opacity)
        g.add(n)
      })
    }
  }

  // Centrosomes & spindle in Prophase..Anaphase
  if (stageIdx >= 1 && stageIdx <= 3) {
    ;[-1.45, 1.45].forEach((x) => {
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), centMat)
      c.position.set(x, 0, 0)
      tag(c, 'centrosome', 1)
      g.add(c)
    })
    if (stageIdx === 2 || stageIdx === 3) {
      ;[-0.65, -0.22, 0.22, 0.65].forEach((y) => {
        const geo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(-1.45, 0, 0),
          new THREE.Vector3(0, y, 0),
          new THREE.Vector3(1.45, 0, 0),
        ])
        const line = new THREE.Line(geo, spMat)
        g.add(line)
      })
    }
    anchors.push({ partId: 'centrosome', label: 'Spindle / Pole', worldPos: new THREE.Vector3(offsetX - 1.45 * scale, 0, 0), side: 'left', offsetY: -18 })
  }

  // 4 Chromosomes (2 large pair + 2 small pair; maternal = baseA, paternal = baseT)
  const specs = [
    { len: 0.68, col: palette.baseA, pid: 'maternal', y: 0.62 },
    { len: 0.68, col: palette.baseT, pid: 'paternal', y: 0.2 },
    { len: 0.44, col: palette.baseA, pid: 'maternal', y: -0.25 },
    { len: 0.44, col: palette.baseT, pid: 'paternal', y: -0.62 },
  ]

  specs.forEach((sp) => {
    if (stageIdx === 3) {
      // Anaphase: sister chromatids split to opposite poles
      const l = makeChromosome(sp.col, null, sp.len, false, palette, sp.pid)
      l.position.set(-0.78, sp.y, 0)
      const r = makeChromosome(sp.col, null, sp.len, false, palette, sp.pid)
      r.position.set(0.78, sp.y, 0)
      g.add(l, r)
    } else if (stageIdx === 4 || stageIdx === 5) {
      const sep = stageIdx === 5 ? 1.45 : 1.35
      const l = makeChromosome(sp.col, null, sp.len * 0.85, false, palette, sp.pid)
      l.position.set(-sep, sp.y * 0.72, 0)
      const r = makeChromosome(sp.col, null, sp.len * 0.85, false, palette, sp.pid)
      r.position.set(sep, sp.y * 0.72, 0)
      g.add(l, r)
    } else {
      const ch = makeChromosome(sp.col, null, sp.len, stageIdx >= 1, palette, sp.pid)
      const x = stageIdx === 2 ? 0 : (Math.sin(sp.y * 9) * 0.35)
      ch.position.set(x, sp.y, stageIdx === 0 ? Math.cos(sp.y * 5) * 0.2 : 0)
      g.add(ch)
    }
  })

  anchors.push({ partId: 'maternal', label: 'Maternal (2n=4)', worldPos: new THREE.Vector3(offsetX, 0.55 * scale, 0), side: 'right', offsetY: 10 })
  return anchors
}

function buildMeiosisCell(
  parent: THREE.Group,
  stageIdx: number,
  palette: BioAtlasPalette,
  offsetX: number,
  scale: number,
): RawAnchor[] {
  const g = new THREE.Group()
  g.position.x = offsetX
  g.scale.setScalar(scale)
  parent.add(g)

  const anchors: RawAnchor[] = []
  const memMat = makeMat(palette.backboneB, palette, { translucent: true, opacity: palette.style === 'neon' ? 0.2 : 0.26 })
  const centMat = makeMat(palette.enzyme, palette)

  const isFour = stageIdx === 11
  const isTwo = stageIdx >= 7 && stageIdx <= 10
  const crossed = stageIdx >= 2

  if (isFour) {
    ;[
      [-1.15, 0.85],
      [1.15, 0.85],
      [-1.15, -0.85],
      [1.15, -0.85],
    ].forEach(([cx, cy], idx) => {
      const cell = new THREE.Mesh(new THREE.SphereGeometry(0.72, 22, 16), memMat)
      cell.position.set(cx, cy, 0)
      tag(cell, 'membrane', memMat.opacity)
      g.add(cell)

      const c1 = makeChromosome(idx % 2 === 0 ? palette.baseA : palette.baseT, idx % 2 === 0 ? palette.baseT : palette.baseA, 0.42, false, palette, idx % 2 === 0 ? 'maternal' : 'paternal')
      c1.position.set(cx - 0.14, cy + 0.12, 0)
      const c2 = makeChromosome(idx < 2 ? palette.baseT : palette.baseA, idx < 2 ? palette.baseA : palette.baseT, 0.3, false, palette, idx < 2 ? 'paternal' : 'maternal')
      c2.position.set(cx + 0.14, cy - 0.14, 0)
      g.add(c1, c2)
    })
    anchors.push({ partId: 'membrane', label: '4 Haploid (n=2)', worldPos: new THREE.Vector3(offsetX + 1.15 * scale, -0.85 * scale, 0), side: 'right', offsetY: 16 })
    return anchors
  }

  if (isTwo) {
    ;[-1.25, 1.25].forEach((cx, cellIdx) => {
      const cell = new THREE.Mesh(new THREE.SphereGeometry(1.02, 24, 18), memMat)
      cell.position.x = cx
      tag(cell, 'membrane', memMat.opacity)
      g.add(cell)

      const sep = stageIdx === 10 ? 0.38 : 0
      const dup = stageIdx < 10
      const col1 = cellIdx === 0 ? palette.baseA : palette.baseT
      const sw1 = cellIdx === 0 ? palette.baseT : palette.baseA
      const ch1 = makeChromosome(col1, sw1, 0.56, dup, palette, cellIdx === 0 ? 'maternal' : 'paternal')
      ch1.position.set(cx - sep, 0.25, 0)
      const ch2 = makeChromosome(sw1, col1, 0.38, dup, palette, cellIdx === 0 ? 'paternal' : 'maternal')
      ch2.position.set(cx + sep, -0.28, 0)
      g.add(ch1, ch2)
    })
    anchors.push({ partId: 'maternal', label: '2 Haploid (n=2)', worldPos: new THREE.Vector3(offsetX - 1.25 * scale, 0.35 * scale, 0), side: 'left', offsetY: -12 })
    return anchors
  }

  // Single cell (Meiosis I: Leptotene..Anaphase I)
  const mem = new THREE.Mesh(new THREE.SphereGeometry(1.85, 32, 24), memMat)
  tag(mem, 'membrane', memMat.opacity)
  g.add(mem)

  if (stageIdx >= 4 && stageIdx <= 6) {
    ;[-1.45, 1.45].forEach((x) => {
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), centMat)
      c.position.set(x, 0, 0)
      tag(c, 'centrosome', 1)
      g.add(c)
    })
    anchors.push({ partId: 'centrosome', label: 'Spindle / Pole', worldPos: new THREE.Vector3(offsetX - 1.45 * scale, 0, 0), side: 'left', offsetY: -16 })
  }

  // Pair gap shows synapsis (tight), chiasmata (partial), and Anaphase I (separating)
  const gap =
    stageIdx === 0
      ? 0.58
      : stageIdx === 1 || stageIdx === 2
        ? 0.16
        : stageIdx === 3
          ? 0.28
          : stageIdx === 4 || stageIdx === 5
            ? 0.32
            : 0.92

  // Large homologous bivalent
  const m1 = makeChromosome(palette.baseA, crossed ? palette.baseT : null, 0.72, true, palette, 'maternal')
  m1.position.set(-gap, 0.45, 0)
  const p1 = makeChromosome(palette.baseT, crossed ? palette.baseA : null, 0.72, true, palette, 'paternal')
  p1.position.set(gap, 0.45, 0)

  // Small homologous bivalent
  const m2 = makeChromosome(palette.baseA, crossed ? palette.baseT : null, 0.46, true, palette, 'maternal')
  m2.position.set(-gap, -0.5, 0)
  const p2 = makeChromosome(palette.baseT, crossed ? palette.baseA : null, 0.46, true, palette, 'paternal')
  p2.position.set(gap, -0.5, 0)

  g.add(m1, p1, m2, p2)

  // Chiasma marker ring during Pachytene / Diplotene
  if (stageIdx === 2 || stageIdx === 3) {
    const chDot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), makeMat(palette.ligase, palette))
    chDot.position.set(0, 0.72, 0.12)
    tag(chDot, 'chiasma', 1)
    g.add(chDot)
    anchors.push({
      partId: 'chiasma',
      label: stageIdx === 2 ? 'Crossing Over' : 'Chiasmata',
      worldPos: chDot.position.clone().multiplyScalar(scale).add(new THREE.Vector3(offsetX, 0, 0)),
      side: 'right',
      offsetY: -18,
    })
  }

  anchors.push({ partId: 'maternal', label: 'Maternal', worldPos: m1.position.clone().multiplyScalar(scale).add(new THREE.Vector3(offsetX, 0, 0)), side: 'left', offsetY: 16 })
  anchors.push({ partId: 'paternal', label: 'Paternal', worldPos: p1.position.clone().multiplyScalar(scale).add(new THREE.Vector3(offsetX, 0, 0)), side: 'right', offsetY: 16 })
  return anchors
}

export function CellDivisionCanvas({
  mode,
  stageIdx,
  playing,
  speedMul,
  labStyle,
  isDark,
  selectedPartId,
  resetTrigger,
  onSelectPart,
  onAnchorsUpdate,
}: CellDivisionCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const cbRef = useRef({ onSelectPart, onAnchorsUpdate })
  cbRef.current = { onSelectPart, onAnchorsUpdate }
  const propsRef = useRef({ mode, stageIdx, playing, speedMul, labStyle, isDark, selectedPartId })
  propsRef.current = { mode, stageIdx, playing, speedMul, labStyle, isDark, selectedPartId }

  const stateRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    envTex: THREE.Texture
    modelGroup: THREE.Group
    hemi: THREE.HemisphereLight
    key: THREE.DirectionalLight
    rim: THREE.DirectionalLight
    anchors: RawAnchor[]
    profile: StudioProfile
    fpsGuard: FpsQualityGuard
    active: boolean
    lastMode: string
  } | null>(null)

  const applyFade = (sel: string | null) => {
    const st = stateRef.current
    if (!st) return
    st.modelGroup.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return
      const mat = obj.material as THREE.Material
      const base = (obj.userData.baseOpacity as number | undefined) ?? 1
      const pid = obj.userData.cdPartId as string | undefined
      if (!sel) mat.opacity = base
      else if (pid === sel) mat.opacity = Math.min(1, base + 0.1)
      else mat.opacity = Math.min(0.14, base * 0.22)
    })
  }

  const rebuild = () => {
    const st = stateRef.current
    if (!st) return
    const cur = propsRef.current
    const palette = getBioAtlasPalette(cur.labStyle, cur.isDark)
    st.scene.background = new THREE.Color(palette.bg)
    st.scene.fog = new THREE.Fog(palette.fogColor, 12, 26)
    st.scene.environment = palette.style === 'cartoon' ? null : st.envTex
    st.renderer.toneMapping =
      palette.style === 'cartoon' ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping

    if (palette.style === 'neon') {
      st.hemi.color.set('#5C9EE6')
      st.hemi.groundColor.set('#050911')
      st.hemi.intensity = 0.45
      st.key.intensity = 0.85
      st.rim.color.set('#2CE6B8')
      st.rim.intensity = 1.25
    } else if (palette.style === 'cartoon') {
      st.hemi.color.set('#FFFFFF')
      st.hemi.intensity = 1.05
      st.key.intensity = 1.1
      st.rim.intensity = 0.25
    } else {
      st.hemi.color.set('#FFFFFF')
      st.hemi.intensity = palette.isDarkField ? 0.72 : 0.92
      st.key.intensity = 1.22
      st.rim.color.set('#CFE6DD')
      st.rim.intensity = 0.6
    }

    clearGroup(st.modelGroup)
    if (cur.mode === 'mitosis') {
      st.anchors = buildMitosisCell(st.modelGroup, Math.min(5, cur.stageIdx), palette, 0, 1)
    } else if (cur.mode === 'meiosis') {
      st.anchors = buildMeiosisCell(st.modelGroup, Math.min(11, cur.stageIdx), palette, 0, 1)
    } else {
      const mIdx = Math.min(5, Math.round((cur.stageIdx / 11) * 5))
      const a1 = buildMitosisCell(st.modelGroup, mIdx, palette, -2.0, 0.74)
      const a2 = buildMeiosisCell(st.modelGroup, Math.min(11, cur.stageIdx), palette, 2.0, 0.74)
      st.anchors = [a1[0], a2[a2.length - 1]].filter(Boolean)
    }
    applyFade(cur.selectedPartId)

    if (st.lastMode !== cur.mode) {
      st.lastMode = cur.mode
      const dist = cur.mode === 'compare' ? 9.8 : 7.0
      st.controls.target.set(0, 0, 0)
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
    scene.userData.__nativeLabTheme = true

    const camera = new THREE.PerspectiveCamera(38, Math.max(mount.clientWidth, 1) / Math.max(mount.clientHeight, 1), 0.1, 100)
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    configureStudioRenderer(renderer, profile)
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    const envTex = createStudioEnvironment(renderer)
    const hemi = new THREE.HemisphereLight('#FFFFFF', '#C8CFC4', 0.9)
    const key = new THREE.DirectionalLight('#FFFDF6', 1.2)
    key.position.set(5, 7, 6)
    const rim = new THREE.DirectionalLight('#CFE6DD', 0.6)
    rim.position.set(-5, 3, -5)
    scene.add(hemi, key, rim)

    const modelGroup = new THREE.Group()
    scene.add(modelGroup)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 3.2
    controls.maxDistance = 15

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let dx = 0
    let dy = 0
    const onDown = (e: PointerEvent) => { dx = e.clientX; dy = e.clientY }
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - dx, e.clientY - dy) > 6) return
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(modelGroup.children, true)
      for (const h of hits) {
        let obj: THREE.Object3D | null = h.object
        while (obj) {
          const id = obj.userData.cdPartId as string | undefined
          if (id && CELL_DIV_PARTS[id]) {
            cbRef.current.onSelectPart(id)
            return
          }
          obj = obj.parent
        }
      }
    }
    renderer.domElement.addEventListener('pointerdown', onDown)
    renderer.domElement.addEventListener('pointerup', onUp)

    stateRef.current = {
      scene, camera, renderer, controls, envTex, modelGroup, hemi, key, rim,
      anchors: [], profile, fpsGuard: new FpsQualityGuard(), active: true, lastMode: '',
    }
    rebuild()

    const detachVis = attachVisibilityPause(mount, (active) => {
      if (stateRef.current) stateRef.current.active = active
    })

    const tmpW = new THREE.Vector3()
    const tmpP = new THREE.Vector3()
    let lastTime = performance.now()
    let elapsed = 0
    let frame = 0
    let rafId = 0

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate)
      const st = stateRef.current
      if (!st || !st.active) { lastTime = now; return }
      const dt = Math.min(0.1, (now - lastTime) / 1000)
      lastTime = now
      elapsed += dt
      st.fpsGuard.sample(dt)

      st.modelGroup.position.y = Math.sin(elapsed * 1.1) * 0.06
      controls.update()
      renderer.render(scene, camera)

      frame = (frame + 1) % 2
      if (frame === 0) {
        const w = mount.clientWidth || 1
        const h = mount.clientHeight || 1
        const projected: LeaderAnchor[] = st.anchors.map((a) => {
          tmpW.copy(a.worldPos).applyMatrix4(st.modelGroup.matrixWorld)
          tmpP.copy(tmpW).project(camera)
          const x = (tmpP.x * 0.5 + 0.5) * w
          const y = (-tmpP.y * 0.5 + 0.5) * h
          const edge = w < 480 ? 48 : 96
          return {
            id: a.partId,
            label: a.label,
            x, y,
            labelX: a.side === 'left' ? Math.max(72, x - edge) : Math.min(w - 72, x + edge),
            labelY: Math.max(108, Math.min(h - 148, y + a.offsetY)),
            side: a.side,
            visible: tmpP.z < 1 && x > -20 && x < w + 20 && y > -20 && y < h + 20,
          }
        })
        cbRef.current.onAnchorsUpdate(projected)
      }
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
      detachVis()
      ro.disconnect()
      renderer.domElement.removeEventListener('pointerdown', onDown)
      renderer.domElement.removeEventListener('pointerup', onUp)
      controls.dispose()
      clearGroup(modelGroup)
      envTex.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement)
      stateRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    rebuild()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, stageIdx, labStyle, isDark])

  useEffect(() => {
    applyFade(selectedPartId)
  }, [selectedPartId])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    st.controls.target.set(0, 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, mode === 'compare' ? 9.8 : 7.0)
    st.controls.update()
  }, [resetTrigger, mode])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full items-center justify-center p-6 text-center text-xs">
        WebGL unavailable — use the story timeline below to inspect Mitosis &amp; Meiosis stages.
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
