import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export interface StudioProfile {
  lowEnd: boolean
  maxPixelRatio: number
  sphereSegW: number
  sphereSegH: number
  latheSegs: number
  useFog: boolean
  useDottedGrid: boolean
}

export function detectStudioProfile(): StudioProfile {
  if (typeof window === 'undefined') {
    return {
      lowEnd: false,
      maxPixelRatio: 2,
      sphereSegW: 40,
      sphereSegH: 30,
      latheSegs: 36,
      useFog: true,
      useDottedGrid: true,
    }
  }
  const nav = navigator as Navigator & { deviceMemory?: number }
  const cores = nav.hardwareConcurrency ?? 8
  const mem = nav.deviceMemory ?? 8
  const lowEnd = cores <= 4 || mem <= 4

  return {
    lowEnd,
    maxPixelRatio: lowEnd ? 1.35 : 2,
    sphereSegW: lowEnd ? 22 : 44,
    sphereSegH: lowEnd ? 16 : 32,
    latheSegs: lowEnd ? 20 : 36,
    useFog: !lowEnd,
    useDottedGrid: !lowEnd,
  }
}

let activeRendererRef: THREE.WebGLRenderer | null = null
const activeStudioScenes = new Set<THREE.Scene>()
let registeredStyleApplicator:
  | ((
      scene: THREE.Scene,
      renderer: THREE.WebGLRenderer,
      envTex: THREE.Texture | null,
      isDark: boolean,
      profile: StudioProfile,
    ) => void)
  | null = null

export function registerStudioStyleApplicator(
  fn: (
    scene: THREE.Scene,
    renderer: THREE.WebGLRenderer,
    envTex: THREE.Texture | null,
    isDark: boolean,
    profile: StudioProfile,
  ) => void,
): void {
  registeredStyleApplicator = fn
}

export function reapplyStyleToAllStudioScenes(): void {
  if (!registeredStyleApplicator || !activeRendererRef) return
  if (!activeRendererRef.domElement?.isConnected) return
  activeStudioScenes.forEach((scene) => {
    const meta = scene.userData.__studioMeta as { isDark: boolean; profile: StudioProfile } | undefined
    if (!meta) return
    if (scene.children.length === 0) {
      activeStudioScenes.delete(scene)
      return
    }
    // Skip DipoleCanvas which handles its own semantic token system natively
    if (scene.userData.__nativeLabTheme) return
    const envTex = (scene.environment as THREE.Texture | null) ?? (scene.userData.__studioEnvTex as THREE.Texture | null) ?? null
    if (envTex && !scene.userData.__studioEnvTex) {
      scene.userData.__studioEnvTex = envTex
    }
    registeredStyleApplicator?.(scene, activeRendererRef!, envTex, meta.isDark, meta.profile)
  })
}

export function configureStudioRenderer(
  renderer: THREE.WebGLRenderer,
  profile: StudioProfile,
): void {
  activeRendererRef = renderer
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.maxPixelRatio))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.98
}

export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  activeRendererRef = renderer
  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const envTarget = pmrem.fromScene(room, 0.04)
  room.dispose()
  pmrem.dispose()
  return envTarget.texture
}

export function applyStudioDepthFog(
  scene: THREE.Scene,
  isDark: boolean,
  profile: StudioProfile,
): void {
  const bg = isDark ? '#141C18' : '#F3F7F4'
  scene.background = new THREE.Color(bg)
  if (profile.useFog) {
    scene.fog = new THREE.Fog(bg, 10.5, 22)
  } else {
    scene.fog = null
  }
  scene.userData.__studioMeta = { isDark, profile }
  activeStudioScenes.add(scene)
  // After the simulator finishes adding meshes on initial mount, apply current style
  if (registeredStyleApplicator && !scene.userData.__nativeLabTheme) {
    queueMicrotask(() => {
      if (!activeRendererRef?.domElement?.isConnected) return
      if (scene.children.length === 0) return
      const envTex =
        (scene.environment as THREE.Texture | null) ??
        (scene.userData.__studioEnvTex as THREE.Texture | null) ??
        null
      if (envTex && !scene.userData.__studioEnvTex) {
        scene.userData.__studioEnvTex = envTex
      }
      registeredStyleApplicator?.(scene, activeRendererRef, envTex, isDark, profile)
    })
  }
}

/** Slight clearcoat ceramic finish for atoms — keeps exact brand/element colours. */
export function createAtomMaterial(color: string | number): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.44,
    metalness: 0.03,
    clearcoat: 0.34,
    clearcoatRoughness: 0.28,
    envMapIntensity: 0.65,
  })
}

/** Satin resin/metal finish for bonds. */
export function createBondMaterial(color: string | number): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.46,
    metalness: 0.24,
    clearcoat: 0.12,
    clearcoatRoughness: 0.45,
    envMapIntensity: 0.72,
  })
}

/** Brushed metal material for junction collars, magnets, and lab apparatus. */
export function createBrushedMetalMaterial(
  color: string | number,
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.34,
    metalness: 0.85,
    envMapIntensity: 0.9,
  })
}

/** Warm copper material for future coils and wiring apparatus. */
export function createCopperMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: 0xb87333,
    roughness: 0.26,
    metalness: 0.9,
    envMapIntensity: 0.95,
  })
}

/** Brushed anodized painted metal for bar magnets and pole shoes. */
export function createPaintedMetalMaterial(
  color: string | number,
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.36,
    metalness: 0.48,
    clearcoat: 0.22,
    clearcoatRoughness: 0.28,
    envMapIntensity: 0.88,
  })
}

/** Warm machined brass for binding posts, clamps, and slip rings. */
export function createBrassMaterial(isDark: boolean): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: isDark ? '#D1B36A' : '#B89444',
    roughness: 0.24,
    metalness: 0.92,
    envMapIntensity: 0.95,
  })
}

/** Grounded matte laboratory plinth with brushed steel trim. */
export function createLabPlinth(
  width: number,
  depth: number,
  yPos: number,
  isDark: boolean,
  height = 0.22,
): THREE.Group {
  const g = new THREE.Group()
  const baseMat = new THREE.MeshPhysicalMaterial({
    color: isDark ? '#222C27' : '#D9E2DC',
    roughness: 0.62,
    metalness: 0.08,
    clearcoat: 0.14,
    clearcoatRoughness: 0.5,
    envMapIntensity: 0.55,
  })
  const trimMat = createBrushedMetalMaterial(isDark ? '#788882' : '#5E6C66')
  const base = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), baseMat)
  base.position.y = yPos
  const trim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.036, depth + 0.08), trimMat)
  trim.position.y = yPos + height / 2 + 0.015
  g.add(base, trim)
  return g
}

/** Frosted-glass look for orbitals & lone pairs without heavy extra render passes. */
export function createFrostedOrbitalMaterial(
  color: string | number,
  opacity: number,
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.28,
    metalness: 0.0,
    clearcoat: 0.22,
    clearcoatRoughness: 0.32,
    transparent: true,
    opacity,
    depthWrite: false,
    envMapIntensity: 0.85,
  })
}

export function createTeardropGeometry(
  length: number,
  maxRadius: number,
  latheSegs = 36,
): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = []
  const steps = 22
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const y = t * length
    const r = maxRadius * Math.sin(Math.PI * Math.pow(t, 0.78))
    pts.push(new THREE.Vector2(Math.max(r, 0.002), y))
  }
  return new THREE.LatheGeometry(pts, latheSegs)
}

export function makeShadowTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 122)
  if (isDark) {
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.38)')
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.14)')
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
  } else {
    grad.addColorStop(0, 'rgba(23, 27, 26, 0.18)')
    grad.addColorStop(0.55, 'rgba(23, 27, 26, 0.06)')
    grad.addColorStop(1, 'rgba(23, 27, 26, 0)')
  }
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

export function makeDottedFloorTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, 512, 512)

  ctx.fillStyle = isDark
    ? 'rgba(170, 183, 174, 0.22)'
    : 'rgba(67, 77, 72, 0.16)'
  const step = 32
  for (let x = step / 2; x < 512; x += step) {
    for (let y = step / 2; y < 512; y += step) {
      const dx = (x - 256) / 248
      const dy = (y - 256) / 248
      if (dx * dx + dy * dy > 0.92) continue
      ctx.beginPath()
      ctx.arc(x, y, 2, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

export function makeRetinaTextTexture(
  text: string,
  fg: string,
  bg?: string,
  border?: string,
  fontSize = 64,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  const scaledFont = Math.min(64, Math.max(30, fontSize * 1.15))
  ctx.font = `600 ${scaledFont}px Inter, system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  // Fit long labels cleanly inside the canvas without clipping
  const maxTextW = canvas.width - 64
  const measuredW = ctx.measureText(text).width
  const finalFont =
    measuredW > maxTextW ? Math.max(24, Math.floor((scaledFont * maxTextW) / measuredW)) : scaledFont
  ctx.font = `600 ${finalFont}px Inter, system-ui, sans-serif`
  const textW = ctx.measureText(text).width

  if (bg) {
    const padX = 28
    const pillW = Math.min(canvas.width - 16, Math.max(96, textW + padX * 2))
    const pillH = Math.min(canvas.height - 20, finalFont + 34)
    const x = (canvas.width - pillW) / 2
    const y = (canvas.height - pillH) / 2

    ctx.beginPath()
    ctx.roundRect(x, y, pillW, pillH, pillH / 2)
    ctx.fillStyle = bg
    ctx.fill()
    if (border) {
      ctx.strokeStyle = border
      ctx.lineWidth = 2
      ctx.globalAlpha = 0.28
      ctx.stroke()
      ctx.globalAlpha = 1
    }
  }

  ctx.fillStyle = fg
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 1)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

export function addStudioLighting(scene: THREE.Scene): {
  hemiLight: THREE.HemisphereLight
  keyLight: THREE.DirectionalLight
} {
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x8d9b94, 0.72)
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.15)
  keyLight.position.set(5, 8, 6)
  const fillLight = new THREE.DirectionalLight(0xeef5f2, 0.38)
  fillLight.position.set(-5, -2, 3)
  const rimLight = new THREE.DirectionalLight(0xd9f0e8, 0.62)
  rimLight.position.set(-2, 4, -7)
  scene.add(hemiLight, keyLight, fillLight, rimLight)
  return { hemiLight, keyLight }
}

export interface StudioFloorHandle {
  group: THREE.Group
  shadowMat: THREE.MeshBasicMaterial
  gridMat: THREE.MeshBasicMaterial | null
  ringMat: THREE.MeshBasicMaterial
  updateTheme: (isDark: boolean) => void
  dispose: () => void
}

export function createStudioFloor(
  yPos: number,
  isDark: boolean,
  profile: StudioProfile,
  ringRadius = 2.65,
): StudioFloorHandle {
  const group = new THREE.Group()
  group.position.y = yPos

  const shadowGeo = new THREE.PlaneGeometry(6.8, 6.8)
  const shadowMat = new THREE.MeshBasicMaterial({
    map: makeShadowTexture(isDark),
    transparent: true,
    depthWrite: false,
  })
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat)
  shadowMesh.rotation.x = -Math.PI / 2
  group.add(shadowMesh)

  let gridGeo: THREE.PlaneGeometry | null = null
  let gridMat: THREE.MeshBasicMaterial | null = null
  if (profile.useDottedGrid) {
    gridGeo = new THREE.PlaneGeometry(11.5, 11.5)
    gridMat = new THREE.MeshBasicMaterial({
      map: makeDottedFloorTexture(isDark),
      transparent: true,
      depthWrite: false,
    })
    const gridMesh = new THREE.Mesh(gridGeo, gridMat)
    gridMesh.rotation.x = -Math.PI / 2
    gridMesh.position.y = -0.01
    group.add(gridMesh)
  }

  const ringGeo = new THREE.RingGeometry(ringRadius, ringRadius + 0.035, 72)
  const ringMat = new THREE.MeshBasicMaterial({
    color: isDark ? 0x344139 : 0xc6d3cc,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  })
  const ringMesh = new THREE.Mesh(ringGeo, ringMat)
  ringMesh.rotation.x = -Math.PI / 2
  ringMesh.position.y = 0.005
  group.add(ringMesh)

  return {
    group,
    shadowMat,
    gridMat,
    ringMat,
    updateTheme(nextDark: boolean) {
      shadowMat.map?.dispose()
      shadowMat.map = makeShadowTexture(nextDark)
      shadowMat.needsUpdate = true
      if (gridMat) {
        gridMat.map?.dispose()
        gridMat.map = makeDottedFloorTexture(nextDark)
        gridMat.needsUpdate = true
      }
      ringMat.color.set(nextDark ? '#344139' : '#C6D3CC')
    },
    dispose() {
      shadowGeo.dispose()
      shadowMat.map?.dispose()
      shadowMat.dispose()
      if (gridGeo) gridGeo.dispose()
      if (gridMat) {
        gridMat.map?.dispose()
        gridMat.dispose()
      }
      ringGeo.dispose()
      ringMat.dispose()
    },
  }
}
