import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  getBioAtlasPalette,
  type BioAtlasPalette,
} from '../../../data/biology/bioAtlasTheme'
import {
  NERVE_PARTS,
  type NerveTab,
} from '../../../data/biology/nerveData'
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

interface NerveCanvasProps {
  tab: NerveTab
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

const DEFAULT_CAM_DIR = new THREE.Vector3(0.08, 0.22, 0.97).normalize()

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
      opacity: tr ? Math.min(0.65, op) : 1,
      depthWrite: !tr,
    })
  }
  if (palette.style === 'neon') {
    return new THREE.MeshPhysicalMaterial({
      color: hex,
      emissive: hex,
      emissiveIntensity: tr ? 0.35 : 0.72,
      roughness: 0.28,
      transparent: true,
      opacity: tr ? Math.max(0.2, op) : 0.94,
      depthWrite: !tr,
    })
  }
  return new THREE.MeshPhysicalMaterial({
    color: hex,
    roughness: tr ? 0.3 : 0.42,
    clearcoat: 0.26,
    clearcoatRoughness: 0.4,
    transparent: true,
    opacity: tr ? op : 0.96,
    envMapIntensity: 0.55,
    depthWrite: !tr,
  })
}

function tag(obj: THREE.Object3D, partId: string, baseOp = 1) {
  obj.userData.nPartId = partId
  obj.userData.baseOpacity = baseOp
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

function buildNerveScene(
  group: THREE.Group,
  tab: NerveTab,
  stageIdx: number,
  palette: BioAtlasPalette,
): { anchors: RawAnchor[]; animMyelinated?: THREE.Mesh; animPlain?: THREE.Mesh } {
  const anchors: RawAnchor[] = []

  if (tab === 'neuron') {
    const cytonMat = makeMat(palette.baseA, palette)
    const nucMat = makeMat(palette.polymerase, palette)
    const axonMat = makeMat(palette.backboneB, palette)
    const myelinMat = makeMat(palette.sugar, palette, { translucent: true, opacity: 0.85 })
    const termMat = makeMat(palette.enzyme, palette)

    // Cyton (cell body)
    const cyton = new THREE.Mesh(new THREE.SphereGeometry(0.82, 26, 18), cytonMat)
    cyton.position.set(-2.2, 0, 0)
    tag(cyton, 'cyton', 1)
    group.add(cyton)

    const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), nucMat)
    nuc.position.set(-2.2, 0, 0.55)
    tag(nuc, 'cyton', 1)
    group.add(nuc)

    // Dendrites branching from cyton
    ;[-0.85, -0.35, 0.35, 0.85].forEach((ang) => {
      const d = new THREE.Mesh(new THREE.ConeGeometry(0.11, 1.15, 10), cytonMat)
      d.position.set(-2.2 - Math.cos(ang) * 1.1, Math.sin(ang) * 1.1, 0)
      d.rotation.z = Math.PI / 2 + ang
      tag(d, 'dendrite', 1)
      group.add(d)
    })

    // Axon shaft
    const axon = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 4.4, 16), axonMat)
    axon.rotation.z = Math.PI / 2
    axon.position.set(0.6, 0, 0)
    tag(axon, 'node', 1)
    group.add(axon)

    // 3 Myelin sheath segments (Schwann cells) leaving Nodes of Ranvier
    ;[-0.55, 0.65, 1.85].forEach((mx) => {
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.62, 6, 16), myelinMat)
      m.rotation.z = Math.PI / 2
      m.position.set(mx, 0, 0)
      tag(m, 'myelin', 0.88)
      group.add(m)
    })

    // Axon terminal synaptic knobs
    ;[-0.42, 0, 0.42].forEach((yOff) => {
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), termMat)
      knob.position.set(2.95, yOff, 0)
      tag(knob, 'synapse', 1)
      group.add(knob)
    })

    anchors.push({ partId: 'dendrite', label: 'Dendrites', worldPos: new THREE.Vector3(-3.2, 0.8, 0), side: 'left', offsetY: -12 })
    anchors.push({ partId: 'cyton', label: 'Cell Body', worldPos: new THREE.Vector3(-2.2, -0.78, 0), side: 'left', offsetY: 16 })
    anchors.push({ partId: 'myelin', label: 'Myelin Sheath', worldPos: new THREE.Vector3(0.65, 0.3, 0), side: 'right', offsetY: -22 })
    anchors.push({ partId: 'node', label: 'Node of Ranvier', worldPos: new THREE.Vector3(0.05, -0.15, 0), side: 'right', offsetY: 22 })
    anchors.push({ partId: 'synapse', label: 'Axon Terminal', worldPos: new THREE.Vector3(2.95, 0.45, 0), side: 'right', offsetY: -6 })
    return { anchors }
  }

  if (tab === 'membrane') {
    const memMat = makeMat(palette.backboneB, palette, { translucent: true, opacity: 0.38 })
    const pumpMat = makeMat(palette.phosphate, palette)
    const naMat = makeMat(palette.baseT, palette)
    const kMat = makeMat(palette.baseG, palette)
    const ionNaMat = makeMat(palette.baseT, palette)
    const ionKMat = makeMat(palette.baseG, palette)

    // Axolemma phospholipid bilayer slab
    const mem = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.55, 1.5), memMat)
    tag(mem, 'pump', memMat.opacity)
    group.add(mem)

    // Na+/K+ ATPase pump (centre)
    const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.92, 18), pumpMat)
    pump.position.set(0, 0, 0)
    tag(pump, 'pump', 1)
    group.add(pump)

    // Na+ channel (left) — opens on threshold / depolarisation (stage 1..2)
    const naOpen = stageIdx === 1 || stageIdx === 2
    const naCh = new THREE.Mesh(new THREE.TorusGeometry(0.28, naOpen ? 0.08 : 0.14, 12, 20), naMat)
    naCh.rotation.x = Math.PI / 2
    naCh.position.set(-1.65, 0, 0)
    tag(naCh, 'naChannel', 1)
    group.add(naCh)

    // K+ channel (right) — opens on repolarisation (stage 3)
    const kOpen = stageIdx === 3
    const kCh = new THREE.Mesh(new THREE.TorusGeometry(0.28, kOpen ? 0.08 : 0.14, 12, 20), kMat)
    kCh.rotation.x = Math.PI / 2
    kCh.position.set(1.65, 0, 0)
    tag(kCh, 'kChannel', 1)
    group.add(kCh)

    // 3 Na+ ions (moving out during resting/restore, in during depolarisation)
    const naY = stageIdx === 2 ? -0.85 : 0.92
    ;[-0.25, 0, 0.25].forEach((off) => {
      const ion = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), ionNaMat)
      ion.position.set((stageIdx === 2 ? -1.65 : 0) + off, naY, 0.35)
      tag(ion, 'naChannel', 1)
      group.add(ion)
    })

    // 2 K+ ions (moving in during resting/restore, out during repolarisation)
    const kY = stageIdx === 3 ? 0.95 : -0.92
    ;[-0.18, 0.18].forEach((off) => {
      const ion = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), ionKMat)
      ion.position.set((stageIdx === 3 ? 1.65 : 0) + off, kY, 0.35)
      tag(ion, 'kChannel', 1)
      group.add(ion)
    })

    anchors.push({ partId: 'naChannel', label: naOpen ? 'Na⁺ Channel (Open)' : 'Na⁺ Channel', worldPos: new THREE.Vector3(-1.65, 0.2, 0), side: 'left', offsetY: -22 })
    anchors.push({ partId: 'pump', label: '3 Na⁺ out / 2 K⁺ in', worldPos: new THREE.Vector3(0, 0.45, 0), side: 'right', offsetY: -28 })
    anchors.push({ partId: 'kChannel', label: kOpen ? 'K⁺ Channel (Open)' : 'K⁺ Channel', worldPos: new THREE.Vector3(1.65, 0.2, 0), side: 'right', offsetY: 16 })
    return { anchors }
  }

  if (tab === 'impulse') {
    const axonMat = makeMat(palette.backboneB, palette)
    const myelinMat = makeMat(palette.sugar, palette, { translucent: true, opacity: 0.85 })
    const pulseMat = makeMat(palette.cap, palette)

    // Top: Myelinated axon (fast saltatory conduction)
    const topAxon = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 5.4, 14), axonMat)
    topAxon.rotation.z = Math.PI / 2
    topAxon.position.y = 0.72
    tag(topAxon, 'myelin', 1)
    group.add(topAxon)
    ;[-1.6, -0.2, 1.2].forEach((mx) => {
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.65, 6, 14), myelinMat)
      m.rotation.z = Math.PI / 2
      m.position.set(mx, 0.72, 0)
      tag(m, 'myelin', 0.88)
      group.add(m)
    })

    // Bottom: Non-myelinated axon (slow continuous conduction)
    const botAxon = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 5.4, 14), axonMat)
    botAxon.rotation.z = Math.PI / 2
    botAxon.position.y = -0.72
    tag(botAxon, 'node', 1)
    group.add(botAxon)

    const animMyelinated = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), pulseMat)
    animMyelinated.position.set(-2.4, 0.72, 0.25)
    tag(animMyelinated, 'node', 1)
    group.add(animMyelinated)

    const animPlain = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), makeMat(palette.baseT, palette))
    animPlain.position.set(-2.4, -0.72, 0.25)
    tag(animPlain, 'naChannel', 1)
    group.add(animPlain)

    anchors.push({ partId: 'myelin', label: 'Myelinated (Fast)', worldPos: new THREE.Vector3(-0.2, 0.98, 0), side: 'right', offsetY: -18 })
    anchors.push({ partId: 'node', label: 'Non-myelinated (Slow)', worldPos: new THREE.Vector3(-0.2, -0.72, 0), side: 'left', offsetY: 22 })
    return { anchors, animMyelinated, animPlain }
  }

  // Chemical Synapse
  const preMat = makeMat(palette.baseA, palette, { translucent: true, opacity: 0.48 })
  const postMat = makeMat(palette.backboneA, palette, { translucent: true, opacity: 0.5 })
  const vesMat = makeMat(palette.primer, palette)
  const caMat = makeMat(palette.cap, palette)
  const recMat = makeMat(palette.polymerase, palette)

  const pre = new THREE.Mesh(new THREE.SphereGeometry(1.35, 24, 18), preMat)
  pre.scale.set(1.2, 1.0, 0.85)
  pre.position.set(0, 1.15, 0)
  tag(pre, 'synapse', preMat.opacity)
  group.add(pre)

  const post = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.75, 1.4), postMat)
  post.position.set(0, -1.25, 0)
  tag(post, 'synapse', postMat.opacity)
  group.add(post)

  // Receptors on post-synaptic membrane
  ;[-1.0, -0.35, 0.35, 1.0].forEach((rx) => {
    const r = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.2, 4, 8), recMat)
    r.position.set(rx, -0.78, 0.1)
    tag(r, 'synapse', 1)
    group.add(r)
  })

  // Synaptic vesicles (descend & fuse at stage >= 2)
  ;[-0.55, 0, 0.55].forEach((vx) => {
    const v = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), vesMat)
    v.position.set(vx, stageIdx >= 2 ? 0.15 : 0.82, 0.22)
    tag(v, 'synapse', 1)
    group.add(v)
  })

  // Released neurotransmitter dots crossing cleft
  if (stageIdx >= 2) {
    ;[-0.9, -0.45, 0, 0.45, 0.9].forEach((nx, i) => {
      const nt = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), vesMat)
      nt.position.set(nx, stageIdx >= 3 ? -0.58 : -0.2 + (i % 2) * 0.16, 0.25)
      tag(nt, 'synapse', 1)
      group.add(nt)
    })
  }

  // Ca2+ ions entering pre-synaptic knob
  if (stageIdx >= 1) {
    ;[-1.25, 1.25].forEach((cx) => {
      const ca = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), caMat)
      ca.position.set(cx * (stageIdx >= 2 ? 0.65 : 1.05), 0.72, 0.35)
      tag(ca, 'synapse', 1)
      group.add(ca)
    })
  }

  anchors.push({ partId: 'synapse', label: 'Synaptic Vesicles', worldPos: new THREE.Vector3(0.55, 0.75, 0.2), side: 'right', offsetY: -18 })
  anchors.push({ partId: 'synapse', label: 'Post-synaptic Receptors', worldPos: new THREE.Vector3(-0.35, -0.78, 0.2), side: 'left', offsetY: 22 })
  return { anchors }
}

export function NerveCanvas({
  tab,
  stageIdx,
  playing,
  speedMul,
  labStyle,
  isDark,
  selectedPartId,
  resetTrigger,
  onSelectPart,
  onAnchorsUpdate,
}: NerveCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const cbRef = useRef({ onSelectPart, onAnchorsUpdate })
  cbRef.current = { onSelectPart, onAnchorsUpdate }
  const propsRef = useRef({ tab, stageIdx, playing, speedMul, labStyle, isDark, selectedPartId })
  propsRef.current = { tab, stageIdx, playing, speedMul, labStyle, isDark, selectedPartId }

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
    animMyelinated?: THREE.Mesh
    animPlain?: THREE.Mesh
    profile: StudioProfile
    fpsGuard: FpsQualityGuard
    active: boolean
    lastTab: string
  } | null>(null)

  const applyFade = (sel: string | null) => {
    const st = stateRef.current
    if (!st) return
    st.modelGroup.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return
      const mat = obj.material as THREE.Material
      const base = (obj.userData.baseOpacity as number | undefined) ?? 1
      const pid = obj.userData.nPartId as string | undefined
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
    const built = buildNerveScene(st.modelGroup, cur.tab, cur.stageIdx, palette)
    st.anchors = built.anchors
    st.animMyelinated = built.animMyelinated
    st.animPlain = built.animPlain
    applyFade(cur.selectedPartId)

    if (st.lastTab !== cur.tab) {
      st.lastTab = cur.tab
      st.controls.target.set(0, 0, 0)
      st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, cur.tab === 'neuron' ? 8.2 : 7.4)
      st.controls.update()
    }
  }

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    if (!detectWebGL()) { setWebglOk(false); return }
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
    controls.minDistance = 3.0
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
          const id = obj.userData.nPartId as string | undefined
          if (id && NERVE_PARTS[id]) { cbRef.current.onSelectPart(id); return }
          obj = obj.parent
        }
      }
    }
    renderer.domElement.addEventListener('pointerdown', onDown)
    renderer.domElement.addEventListener('pointerup', onUp)

    stateRef.current = {
      scene, camera, renderer, controls, envTex, modelGroup, hemi, key, rim,
      anchors: [], profile, fpsGuard: new FpsQualityGuard(), active: true, lastTab: '',
    }
    rebuild()

    const detachVis = attachVisibilityPause(mount, (active) => {
      if (stateRef.current) stateRef.current.active = active
    })

    const tmpW = new THREE.Vector3()
    const tmpP = new THREE.Vector3()
    let lastTime = performance.now()
    let elapsed = 0
    let pulseT = 0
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

      st.modelGroup.position.y = Math.sin(elapsed * 1.1) * 0.05
      if (propsRef.current.tab === 'impulse' && st.animMyelinated && st.animPlain) {
        if (propsRef.current.playing) pulseT = (pulseT + dt * 0.55 * propsRef.current.speedMul) % 1
        // Myelinated jumps cleanly node-to-node (saltatory = faster!)
        const mJump = Math.floor(Math.min(0.999, pulseT * 1.45) * 4) / 3
        st.animMyelinated.position.x = -2.4 + Math.min(1, mJump) * 4.8
        st.animPlain.position.x = -2.4 + pulseT * 4.8
      }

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
          const edge = w < 480 ? 44 : 88
          return {
            id: a.partId,
            label: a.label,
            x, y,
            labelX: a.side === 'left' ? Math.max(72, x - edge) : Math.min(w - 72, x + edge),
            labelY: Math.max(108, Math.min(h - 156, y + a.offsetY)),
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
  }, [tab, stageIdx, labStyle, isDark])

  useEffect(() => { applyFade(selectedPartId) }, [selectedPartId])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    st.controls.target.set(0, 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, tab === 'neuron' ? 8.2 : 7.4)
    st.controls.update()
  }, [resetTrigger, tab])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full items-center justify-center p-6 text-center text-xs">
        WebGL unavailable — use the story timeline below to explore Nerve Impulse.
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
