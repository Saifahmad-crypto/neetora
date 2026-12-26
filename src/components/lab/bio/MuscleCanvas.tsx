import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  getBioAtlasPalette,
  type BioAtlasPalette,
} from '../../../data/biology/bioAtlasTheme'
import {
  MUSCLE_PARTS,
  type MuscleZoomLevel,
} from '../../../data/biology/muscleData'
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

interface MuscleCanvasProps {
  level: MuscleZoomLevel
  stepIdx: number
  contraction: number // 0..1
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

const DEFAULT_CAM_DIR = new THREE.Vector3(0.08, 0.24, 0.96).normalize()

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
      emissiveIntensity: tr ? 0.36 : 0.7,
      roughness: 0.28,
      transparent: true,
      opacity: tr ? Math.max(0.2, op) : 0.94,
      depthWrite: !tr,
    })
  }
  return new THREE.MeshPhysicalMaterial({
    color: hex,
    roughness: tr ? 0.3 : 0.42,
    clearcoat: 0.25,
    clearcoatRoughness: 0.4,
    transparent: true,
    opacity: tr ? op : 0.96,
    envMapIntensity: 0.55,
    depthWrite: !tr,
  })
}

function tag(obj: THREE.Object3D, partId: string, baseOp = 1) {
  obj.userData.mPartId = partId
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

function buildMuscleView(
  group: THREE.Group,
  level: MuscleZoomLevel,
  stepIdx: number,
  contraction: number,
  palette: BioAtlasPalette,
): RawAnchor[] {
  const anchors: RawAnchor[] = []

  if (level === 'muscle') {
    const outerMat = makeMat(palette.baseC, palette, { translucent: true, opacity: 0.34 })
    const fascMat = makeMat(palette.baseT, palette)
    const belly = new THREE.Mesh(new THREE.CapsuleGeometry(1.15, 2.2, 10, 24), outerMat)
    belly.rotation.z = Math.PI / 2
    tag(belly, 'muscle', outerMat.opacity)
    group.add(belly)

    ;[
      [0, 0],
      [0, 0.52],
      [0, -0.52],
      [0.48, 0.26],
      [-0.48, 0.26],
      [0.48, -0.26],
      [-0.48, -0.26],
    ].forEach(([y, z]) => {
      const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 2.4, 8, 16), fascMat)
      f.rotation.z = Math.PI / 2
      f.position.set(0, y, z)
      tag(f, 'muscle', 1)
      group.add(f)
    })
    anchors.push({ partId: 'muscle', label: 'Fascicle Bundle', worldPos: new THREE.Vector3(0, 0.65, 0.4), side: 'right', offsetY: -18 })
    return anchors
  }

  if (level === 'fibre') {
    const memMat = makeMat(palette.backboneB, palette, { translucent: true, opacity: 0.3 })
    const rodMat = makeMat(palette.baseC, palette)
    const nucMat = makeMat(palette.polymerase, palette)

    const sarc = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 4.4, 28), memMat)
    sarc.rotation.z = Math.PI / 2
    tag(sarc, 'fibre', memMat.opacity)
    group.add(sarc)

    ;[-0.45, 0, 0.45].forEach((y) => {
      ;[-0.35, 0.35].forEach((z) => {
        const mf = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 4.2, 16), rodMat)
        mf.rotation.z = Math.PI / 2
        mf.position.set(0, y, z)
        tag(mf, 'fibre', 1)
        group.add(mf)
      })
    })
    ;[-1.1, 0.5, 1.3].forEach((x, i) => {
      const n = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), nucMat)
      n.scale.set(1.6, 0.75, 0.85)
      n.position.set(x, i % 2 === 0 ? 0.92 : -0.92, 0.2)
      tag(n, 'fibre', 1)
      group.add(n)
    })
    anchors.push({ partId: 'fibre', label: 'Sarcolemma', worldPos: new THREE.Vector3(0, 1.0, 0), side: 'right', offsetY: -18 })
    return anchors
  }

  if (level === 'myofibril') {
    const aMat = makeMat(palette.baseC, palette)
    const iMat = makeMat(palette.sugar, palette)
    const zMat = makeMat(palette.phosphate, palette)

    const bands = [-2.0, -0.7, 0.6, 1.9]
    bands.forEach((x, idx) => {
      const isA = idx % 2 === 0
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.72, 0.72, 1.26, 26),
        isA ? aMat : iMat,
      )
      seg.rotation.z = Math.PI / 2
      seg.position.x = x
      tag(seg, isA ? 'aband' : 'iband', 1)
      group.add(seg)
      if (!isA) {
        const z = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.08, 26), zMat)
        z.rotation.z = Math.PI / 2
        z.position.x = x
        tag(z, 'zline', 1)
        group.add(z)
      }
    })
    anchors.push({ partId: 'aband', label: 'A Band (Dark)', worldPos: new THREE.Vector3(-0.7, 0.72, 0), side: 'left', offsetY: -20 })
    anchors.push({ partId: 'iband', label: 'I Band (Light)', worldPos: new THREE.Vector3(0.6, 0.72, 0), side: 'right', offsetY: -16 })
    anchors.push({ partId: 'zline', label: 'Z Line', worldPos: new THREE.Vector3(0.6, -0.78, 0), side: 'right', offsetY: 16 })
    return anchors
  }

  // Level 4: Sarcomere (full sliding-filament interactive view!)
  const c = Math.max(0, Math.min(1, contraction))
  const zHalf = 2.65 - c * 0.85 // Z lines move inward: 2.65 -> 1.80
  const thickHalf = 1.45 // A band & myosin length NEVER changes!
  const thinLen = 1.62 // Actin length NEVER changes!
  const hHalf = Math.max(0.05, zHalf - thinLen)

  const zMat = makeMat(palette.phosphate, palette)
  const mMat = makeMat(palette.backboneB, palette)
  const myoMat = makeMat(palette.baseC, palette)
  const actMat = makeMat(palette.baseA, palette)
  const tropoMat = makeMat(palette.primer, palette)
  const tnMat = makeMat(palette.polymerase, palette)
  const caMat = makeMat(palette.cap, palette)

  // Z lines (left & right boundaries)
  ;[-zHalf, zHalf].forEach((x) => {
    const z = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.35, 0.55), zMat)
    z.position.x = x
    tag(z, 'zline', 1)
    group.add(z)
  })
  anchors.push({ partId: 'zline', label: 'Z Line', worldPos: new THREE.Vector3(-zHalf, 1.15, 0), side: 'left', offsetY: -14 })

  // Central M line
  const mLine = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.9, 0.42), mMat)
  tag(mLine, 'mline', 1)
  group.add(mLine)
  anchors.push({ partId: 'mline', label: 'M Line', worldPos: new THREE.Vector3(0, -0.95, 0), side: 'left', offsetY: 22 })

  // Thick Myosin filaments (fixed length = 2 * thickHalf)
  ;[-0.58, 0.58].forEach((y) => {
    const myo = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, thickHalf * 2 - 0.24, 6, 16), myoMat)
    myo.rotation.z = Math.PI / 2
    myo.position.y = y
    tag(myo, 'myosin', 1)
    group.add(myo)

    // Hinged myosin heads (cross-bridges)
    const pivot = stepIdx === 4 ? 0.42 : stepIdx === 3 ? 0.14 : -0.18
    const reach = stepIdx === 3 || stepIdx === 4 ? 0.34 : 0.22
    ;[-1.1, -0.68, 0.68, 1.1].forEach((hx) => {
      const signY = y > 0 ? 1 : -1
      const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, reach, 4, 8), myoMat)
      head.position.set(hx, y + signY * (0.14 + reach * 0.35), 0)
      head.rotation.z = hx < 0 ? -pivot : pivot
      tag(head, 'myosin', 1)
      group.add(head)
    })
  })
  anchors.push({ partId: 'myosin', label: 'Myosin Head', worldPos: new THREE.Vector3(0.68, 0.78, 0), side: 'right', offsetY: -12 })

  // Thin Actin filaments attached to Z lines (fixed length = thinLen)
  ;[-0.98, 0, 0.98].forEach((y) => {
    // Left actin
    const lAct = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, thinLen - 0.11, 6, 12), actMat)
    lAct.rotation.z = Math.PI / 2
    lAct.position.set(-zHalf + thinLen * 0.5, y, 0)
    tag(lAct, 'actin', 1)
    group.add(lAct)

    // Right actin
    const rAct = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, thinLen - 0.11, 6, 12), actMat)
    rAct.rotation.z = Math.PI / 2
    rAct.position.set(zHalf - thinLen * 0.5, y, 0)
    tag(rAct, 'actin', 1)
    group.add(rAct)

    // Tropomyosin & Troponin markers along top/bottom actin
    if (y === 0) {
      const tnShift = stepIdx >= 1 && stepIdx <= 5 ? 0.06 : 0
      const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, thinLen * 0.9, 8), tropoMat)
      tp.rotation.z = Math.PI / 2
      tp.position.set(-zHalf + thinLen * 0.5, y + 0.08 + tnShift, 0.05)
      tag(tp, 'tropomyosin', 1)
      group.add(tp)

      const tn = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), tnMat)
      tn.position.set(-zHalf + thinLen * 0.62, y + 0.12 + tnShift, 0.09)
      tag(tn, 'troponin', 1)
      group.add(tn)
      anchors.push({ partId: 'troponin', label: 'Troponin', worldPos: tn.position.clone(), side: 'left', offsetY: 16 })
    }
  })
  anchors.push({ partId: 'actin', label: 'Actin Filament', worldPos: new THREE.Vector3(zHalf - 0.7, 0.98, 0), side: 'right', offsetY: -22 })

  // Ca2+ ions visible during release & binding stages
  if (stepIdx >= 0 && stepIdx <= 4) {
    ;[-1.2, -0.5, 0.4, 1.1].forEach((x, idx) => {
      const ion = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), caMat)
      ion.position.set(x, idx % 2 === 0 ? 0.25 : -0.25, 0.28)
      tag(ion, 'troponin', 1)
      group.add(ion)
    })
  }

  // Band width indicator brackets along top: A band (constant) & H zone (shortens)
  const bMat = makeMat(palette.uiMuted, palette, { opacity: 0.75 })
  const aBar = new THREE.Mesh(new THREE.BoxGeometry(thickHalf * 2, 0.032, 0.032), bMat)
  aBar.position.set(0, 1.48, 0)
  tag(aBar, 'aband', 0.85)
  group.add(aBar)
  anchors.push({ partId: 'aband', label: 'A Band (Const)', worldPos: new THREE.Vector3(0, 1.48, 0), side: 'right', offsetY: -18 })

  const hBar = new THREE.Mesh(new THREE.BoxGeometry(hHalf * 2, 0.038, 0.038), makeMat(palette.enzyme, palette))
  hBar.position.set(0, -1.42, 0)
  tag(hBar, 'hzone', 1)
  group.add(hBar)
  anchors.push({ partId: 'hzone', label: 'H Zone', worldPos: new THREE.Vector3(0, -1.42, 0), side: 'right', offsetY: 16 })

  return anchors
}

export function MuscleCanvas({
  level,
  stepIdx,
  contraction,
  labStyle,
  isDark,
  selectedPartId,
  resetTrigger,
  onSelectPart,
  onAnchorsUpdate,
}: MuscleCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const cbRef = useRef({ onSelectPart, onAnchorsUpdate })
  cbRef.current = { onSelectPart, onAnchorsUpdate }
  const propsRef = useRef({ level, stepIdx, contraction, labStyle, isDark, selectedPartId })
  propsRef.current = { level, stepIdx, contraction, labStyle, isDark, selectedPartId }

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
    lastLevel: string
  } | null>(null)

  const applyFade = (sel: string | null) => {
    const st = stateRef.current
    if (!st) return
    st.modelGroup.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return
      const mat = obj.material as THREE.Material
      const base = (obj.userData.baseOpacity as number | undefined) ?? 1
      const pid = obj.userData.mPartId as string | undefined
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
    st.anchors = buildMuscleView(st.modelGroup, cur.level, cur.stepIdx, cur.contraction, palette)
    applyFade(cur.selectedPartId)

    if (st.lastLevel !== cur.level) {
      st.lastLevel = cur.level
      const dist = cur.level === 'sarcomere' ? 7.8 : 6.8
      st.controls.target.set(0, 0, 0)
      st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, dist)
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
          const id = obj.userData.mPartId as string | undefined
          if (id && MUSCLE_PARTS[id]) { cbRef.current.onSelectPart(id); return }
          obj = obj.parent
        }
      }
    }
    renderer.domElement.addEventListener('pointerdown', onDown)
    renderer.domElement.addEventListener('pointerup', onUp)

    stateRef.current = {
      scene, camera, renderer, controls, envTex, modelGroup, hemi, key, rim,
      anchors: [], profile, fpsGuard: new FpsQualityGuard(), active: true, lastLevel: '',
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

      st.modelGroup.position.y = Math.sin(elapsed * 1.1) * 0.05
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
  }, [level, stepIdx, contraction, labStyle, isDark])

  useEffect(() => { applyFade(selectedPartId) }, [selectedPartId])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    st.controls.target.set(0, 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, level === 'sarcomere' ? 7.8 : 6.8)
    st.controls.update()
  }, [resetTrigger, level])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full items-center justify-center p-6 text-center text-xs">
        WebGL unavailable — use the cross-bridge timeline below to review Muscle Contraction.
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
