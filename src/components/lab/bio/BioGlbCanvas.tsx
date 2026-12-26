import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import {
  getBioAtlasPalette,
  type BioAtlasPalette,
} from '../../../data/biology/bioAtlasTheme'
import type { BioOrganConfig } from '../../../data/biology/bioOrgansData'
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

interface BioGlbCanvasProps {
  organ: BioOrganConfig
  labStyle: LabStyle
  isDark: boolean
  playing: boolean
  selectedPartId: string | null
  resetTrigger: number
  customAnchors?: Record<string, [number, number, number]>
  dragPartId?: string | null
  onUpdateAnchor?: (partId: string, anchor: [number, number, number]) => void
  onSelectPart: (partId: string | null) => void
  onAnchorsUpdate: (anchors: LeaderAnchor[]) => void
}

const DEFAULT_CAM_DIR = new THREE.Vector3(0.24, 0.16, 0.96).normalize()

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const c = document.createElement('canvas')
    return Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

export function BioGlbCanvas({
  organ,
  labStyle,
  isDark,
  playing,
  selectedPartId,
  resetTrigger,
  customAnchors,
  dragPartId,
  onUpdateAnchor,
  onSelectPart,
  onAnchorsUpdate,
}: BioGlbCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)
  const [loading, setLoading] = useState(true)
  const [loadProgress, setLoadProgress] = useState(0)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [retryTick, setRetryTick] = useState(0)

  const cbRef = useRef({ onSelectPart, onAnchorsUpdate, onUpdateAnchor })
  cbRef.current = { onSelectPart, onAnchorsUpdate, onUpdateAnchor }
  const propsRef = useRef({ organ, labStyle, isDark, playing, selectedPartId, customAnchors, dragPartId })
  propsRef.current = { organ, labStyle, isDark, playing, selectedPartId, customAnchors, dragPartId }

  const stateRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    envTex: THREE.Texture
    modelPivot: THREE.Group
    loadedModel: THREE.Object3D | null
    hemi: THREE.HemisphereLight
    key: THREE.DirectionalLight
    rim: THREE.DirectionalLight
    profile: StudioProfile
    fpsGuard: FpsQualityGuard
    active: boolean
    camGoalPos: THREE.Vector3 | null
    camGoalTarget: THREE.Vector3 | null
    halfExtents: THREE.Vector3
  } | null>(null)

  const applyStyle = (palette: BioAtlasPalette) => {
    const st = stateRef.current
    if (!st) return
    st.scene.background = new THREE.Color(palette.bg)
    st.scene.fog = new THREE.Fog(palette.fogColor, 12, 26)
    st.scene.environment = palette.style === 'cartoon' ? null : st.envTex
    st.renderer.toneMapping =
      palette.style === 'cartoon' ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping
    st.renderer.toneMappingExposure = palette.style === 'neon' ? 1.08 : 1.02

    if (palette.style === 'neon') {
      st.hemi.color.set('#6BA8E8')
      st.hemi.groundColor.set('#050911')
      st.hemi.intensity = 0.55
      st.key.color.set('#B4DCFF')
      st.key.intensity = 0.9
      st.rim.color.set('#2CE6B8')
      st.rim.intensity = 1.4
    } else if (palette.style === 'cartoon') {
      st.hemi.color.set('#FFFFFF')
      st.hemi.groundColor.set(palette.isDarkField ? '#2A3A34' : '#DDD9CC')
      st.hemi.intensity = 1.15
      st.key.color.set('#FFFFFF')
      st.key.intensity = 1.15
      st.rim.intensity = 0.3
    } else {
      st.hemi.color.set('#FFFFFF')
      st.hemi.groundColor.set(palette.isDarkField ? '#16211D' : '#C8CFC4')
      st.hemi.intensity = palette.isDarkField ? 0.78 : 0.98
      st.key.color.set('#FFFDF6')
      st.key.intensity = 1.25
      st.rim.color.set('#CFE6DD')
      st.rim.intensity = 0.65
    }

    if (!st.loadedModel) return
    st.loadedModel.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return
      if (!obj.userData.__origMat) {
        obj.userData.__origMat = obj.material
      }
      const orig = obj.userData.__origMat as THREE.MeshStandardMaterial
      if (obj.userData.__styleMat && obj.userData.__styleMat !== orig) {
        ;(obj.userData.__styleMat as THREE.Material).dispose()
        obj.userData.__styleMat = null
      }

      if (palette.style === 'realistic') {
        obj.material = orig
      } else if (palette.style === 'cartoon') {
        const toon = new THREE.MeshToonMaterial({
          map: orig.map ?? null,
          color: orig.map ? '#FFFFFF' : orig.color?.clone() ?? new THREE.Color(palette.baseA),
          gradientMap: getToonGradientMap(),
        })
        obj.material = toon
        obj.userData.__styleMat = toon
      } else {
        // Fluorescence microscope look while keeping anatomical texture detail readable
        const fluor = new THREE.MeshStandardMaterial({
          map: orig.map ?? null,
          color: new THREE.Color('#285B73'),
          emissive: new THREE.Color(palette.accent),
          emissiveMap: orig.map ?? null,
          emissiveIntensity: 0.78,
          roughness: 0.35,
          metalness: 0.08,
        })
        obj.material = fluor
        obj.userData.__styleMat = fluor
      }
    })
  }

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    if (!detectWebGL()) {
      setWebglOk(false)
      setLoading(false)
      return
    }

    const profile = detectStudioProfile()
    const scene = new THREE.Scene()
    scene.userData.__nativeLabTheme = true

    const camera = new THREE.PerspectiveCamera(
      38,
      Math.max(mount.clientWidth, 1) / Math.max(mount.clientHeight, 1),
      0.1,
      100,
    )
    camera.position.copy(DEFAULT_CAM_DIR.clone().multiplyScalar(6.4))

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true })
    configureStudioRenderer(renderer, profile)
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    const envTex = createStudioEnvironment(renderer)
    const hemi = new THREE.HemisphereLight('#FFFFFF', '#C8CFC4', 0.95)
    const key = new THREE.DirectionalLight('#FFFDF6', 1.25)
    key.position.set(5, 7, 6)
    const rim = new THREE.DirectionalLight('#CFE6DD', 0.65)
    rim.position.set(-5, 3, -5)
    scene.add(hemi, key, rim)

    const modelPivot = new THREE.Group()
    scene.add(modelPivot)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = true
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    }
    controls.minDistance = 2.6
    controls.maxDistance = 12
    const onDoubleClick = () => {
      const s = stateRef.current
      if (!s) return
      const dist = s.camera.position.distanceTo(s.controls.target)
      const targetDist = dist > 4.2 ? 3.2 : 5.4
      const dir = s.camera.position.clone().sub(s.controls.target).normalize()
      s.camGoalPos = s.controls.target.clone().add(dir.multiplyScalar(targetDist))
    }
    renderer.domElement.addEventListener('dblclick', onDoubleClick)

    stateRef.current = {
      scene,
      camera,
      renderer,
      controls,
      envTex,
      modelPivot,
      loadedModel: null,
      hemi,
      key,
      rim,
      profile,
      fpsGuard: new FpsQualityGuard(),
      active: true,
      camGoalPos: null,
      camGoalTarget: null,
      halfExtents: new THREE.Vector3(1.5, 1.5, 1.5),
    }
    applyStyle(getBioAtlasPalette(propsRef.current.labStyle, propsRef.current.isDark))

    const detachVis = attachVisibilityPause(mount, (active) => {
      if (stateRef.current) stateRef.current.active = active
    })

    const tmpW = new THREE.Vector3()
    const tmpP = new THREE.Vector3()
    const tmpNormal = new THREE.Vector3()
    const tmpToCam = new THREE.Vector3()
    let lastTime = performance.now()
    let elapsed = 0
    let frame = 0
    let rafId = 0

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate)
      const st = stateRef.current
      if (!st || !st.active) {
        lastTime = now
        return
      }
      const dt = Math.min(0.1, (now - lastTime) / 1000)
      lastTime = now
      elapsed += dt
      st.fpsGuard.sample(dt)

      // Gentle living breathing motion
      st.modelPivot.position.y = Math.sin(elapsed * 1.1) * 0.06
      if (propsRef.current.playing && !propsRef.current.selectedPartId) {
        st.modelPivot.rotation.y += dt * 0.34
      }

      if (st.camGoalPos && st.camGoalTarget) {
        camera.position.lerp(st.camGoalPos, Math.min(1, dt * 4.5))
        controls.target.lerp(st.camGoalTarget, Math.min(1, dt * 4.5))
        if (camera.position.distanceTo(st.camGoalPos) < 0.04) {
          st.camGoalPos = null
          st.camGoalTarget = null
        }
      }

      controls.update()
      renderer.render(scene, camera)

      frame = (frame + 1) % 2
      if (frame === 0 && st.loadedModel) {
        const w = mount.clientWidth || 1
        const h = mount.clientHeight || 1
        const ext = st.halfExtents
        const overrides = propsRef.current.customAnchors
        const projected: LeaderAnchor[] = propsRef.current.organ.parts.map((part) => {
          const anc = overrides?.[part.id] ?? part.anchor
          tmpW
            .set(anc[0] * ext.x, anc[1] * ext.y, anc[2] * ext.z)
            .applyMatrix4(st.modelPivot.matrixWorld)
          tmpP.copy(tmpW).project(camera)

          // Hide dots cleanly when that side of the organ rotates away from the camera
          tmpNormal.copy(tmpW).sub(st.modelPivot.position).normalize()
          tmpToCam.copy(camera.position).sub(tmpW).normalize()
          const facingFront = tmpNormal.dot(tmpToCam) >= -0.06

          const x = (tmpP.x * 0.5 + 0.5) * w
          const y = (-tmpP.y * 0.5 + 0.5) * h
          const edge = w < 480 ? 44 : 92
          return {
            id: part.id,
            label: part.shortLabel,
            x,
            y,
            labelX: part.side === 'left' ? Math.max(72, x - edge) : Math.min(w - 72, x + edge),
            labelY: Math.max(102, Math.min(h - 148, y + part.offsetY)),
            side: part.side,
            visible: facingFront && tmpP.z < 1 && x > -20 && x < w + 20 && y > -20 && y < h + 20,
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
      controls.dispose()
      if (stateRef.current?.loadedModel) {
        stateRef.current.loadedModel.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose()
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose())
            else obj.material?.dispose()
          }
        })
      }
      envTex.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement)
      stateRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Load GLB model when organ changes
  useEffect(() => {
    const st = stateRef.current
    if (!st) return
    let cancelled = false
    setLoading(true)
    setLoadProgress(0)
    setLoadError(null)

    if (st.loadedModel) {
      st.modelPivot.remove(st.loadedModel)
      st.loadedModel.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose()
          const orig = obj.userData.__origMat as THREE.Material | undefined
          orig?.dispose()
          const sm = obj.userData.__styleMat as THREE.Material | undefined
          sm?.dispose()
        }
      })
      st.loadedModel = null
    }

    const loader = new GLTFLoader()
    loader.setMeshoptDecoder(MeshoptDecoder)
    loader.load(
      organ.modelUrl,
      (gltf) => {
        if (cancelled || !stateRef.current) return
        const root = gltf.scene
        const box = new THREE.Box3().setFromObject(root)
        const size = box.getSize(new THREE.Vector3())
        const center = box.getCenter(new THREE.Vector3())
        const maxDim = Math.max(size.x, size.y, size.z, 0.001)
        const scale = 3.2 / maxDim
        root.position.sub(center)
        root.scale.setScalar(scale)
        root.position.multiplyScalar(scale)

        const normBox = new THREE.Box3().setFromObject(root)
        normBox.getSize(st.halfExtents).multiplyScalar(0.5)

        st.modelPivot.rotation.set(0, 0, 0)
        st.modelPivot.add(root)
        st.loadedModel = root
        applyStyle(getBioAtlasPalette(propsRef.current.labStyle, propsRef.current.isDark))
        setLoading(false)
      },
      (xhr) => {
        if (!cancelled && xhr.total > 0) {
          setLoadProgress(Math.min(99, Math.round((xhr.loaded / xhr.total) * 100)))
        }
      },
      (err) => {
        if (cancelled) return
        setLoadError(String(err instanceof Error ? err.message : 'Failed to load 3D model'))
        setLoading(false)
      },
    )

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [organ.modelUrl, retryTick])

  useEffect(() => {
    applyStyle(getBioAtlasPalette(labStyle, isDark))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [labStyle, isDark])

  // Smooth focus zoom when a leader label / timeline part is selected
  useEffect(() => {
    const st = stateRef.current
    if (!st) return
    if (!selectedPartId) {
      st.camGoalTarget = new THREE.Vector3(0, 0, 0)
      st.camGoalPos = DEFAULT_CAM_DIR.clone().multiplyScalar(6.4)
      return
    }
    const part = organ.parts.find((p) => p.id === selectedPartId)
    if (part) {
      const ext = st.halfExtents
      const target = new THREE.Vector3(part.anchor[0] * ext.x, part.anchor[1] * ext.y, part.anchor[2] * ext.z)
        .applyMatrix4(st.modelPivot.matrixWorld)
      const dir = st.camera.position.clone().sub(st.controls.target).normalize()
      st.camGoalTarget = target
      st.camGoalPos = target.clone().addScaledVector(dir, 3.8)
    }
  }, [selectedPartId, organ.parts])

  useEffect(() => {
    const st = stateRef.current
    if (!st) return
    st.controls.enabled = !dragPartId
  }, [dragPartId])

  // Raycast dragged hotspot pin directly onto the 3D GLB mesh surface
  useEffect(() => {
    if (!dragPartId) return
    const st = stateRef.current
    const mount = mountRef.current
    if (!st || !mount) return
    const raycaster = new THREE.Raycaster()
    const ptr = new THREE.Vector2()
    const invPivot = new THREE.Matrix4()

    const onMove = (e: PointerEvent) => {
      if (!st.loadedModel) return
      const rect = mount.getBoundingClientRect()
      ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(ptr, st.camera)
      const hits = raycaster.intersectObject(st.loadedModel, true)
      if (hits.length > 0) {
        invPivot.copy(st.modelPivot.matrixWorld).invert()
        const local = hits[0].point.clone().applyMatrix4(invPivot)
        const ext = st.halfExtents
        const nx = Number((local.x / Math.max(0.01, ext.x)).toFixed(3))
        const ny = Number((local.y / Math.max(0.01, ext.y)).toFixed(3))
        const nz = Number((local.z / Math.max(0.01, ext.z)).toFixed(3))
        cbRef.current.onUpdateAnchor?.(dragPartId, [nx, ny, nz])
      }
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [dragPartId])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    st.camGoalTarget = new THREE.Vector3(0, 0, 0)
    st.camGoalPos = DEFAULT_CAM_DIR.clone().multiplyScalar(6.4)
  }, [resetTrigger])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full items-center justify-center p-6 text-center text-xs">
        WebGL unavailable — tap the stage pills below to read NCERT notes and PYQs.
      </div>
    )
  }

  return (
    <div className="relative h-full w-full">
      <div ref={mountRef} className="h-full w-full touch-none" />
      {loading && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-xs font-medium opacity-80">
          <span>Loading {organ.title}{loadProgress > 0 ? ` (${loadProgress}%)` : ''}...</span>
          <div className="h-1 w-36 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
            <div
              className="h-full bg-[#087F70] transition-all duration-200 dark:bg-[#20A889]"
              style={{ width: `${Math.max(12, loadProgress)}%` }}
            />
          </div>
        </div>
      )}
      {loadError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center text-xs text-red-500">
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => setRetryTick((n) => n + 1)}
            className="cursor-pointer rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 font-semibold text-red-600 hover:bg-red-500/20 dark:text-red-300"
          >
            Retry
          </button>
        </div>
      )}
    </div>
  )
}
