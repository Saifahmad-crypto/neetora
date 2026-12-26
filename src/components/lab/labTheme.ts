import * as THREE from 'three'
import {
  makeRetinaTextTexture,
  reapplyStyleToAllStudioScenes,
  registerStudioStyleApplicator,
  type StudioProfile,
} from './studioSetup'

export type LabStyle = 'realistic' | 'cartoon' | 'neon'

export type SemanticToken =
  | 'atomPrimary'
  | 'atomSecondary'
  | 'atomHighlight'
  | 'bond'
  | 'orbitalA'
  | 'orbitalB'
  | 'lonePair'
  | 'chargePos'
  | 'chargeNeg'
  | 'vectorPrimary'
  | 'vectorSecondary'
  | 'vectorResultant'
  | 'fieldLine'
  | 'apparatusMetal'
  | 'apparatusBrass'
  | 'apparatusCopper'
  | 'glass'

export const LAB_STYLE_STORAGE_KEY = 'neetora_3d_lab_style_v1'

export function readLabStyle(): LabStyle {
  if (typeof window === 'undefined') return 'realistic'
  try {
    const v = window.localStorage.getItem(LAB_STYLE_STORAGE_KEY)
    if (v === 'realistic' || v === 'cartoon' || v === 'neon') return v
  } catch {
    // ignore storage errors
  }
  return 'realistic'
}

export function saveLabStyle(style: LabStyle): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(LAB_STYLE_STORAGE_KEY, style)
  } catch {
    // ignore storage errors
  }
}

export interface LabThemeTokens {
  style: LabStyle
  isDark: boolean
  bg: string
  fogNear: number
  fogFar: number
  useFog: boolean
  toneMappingExposure: number
  envIntensity: number
  shadowColor: string
  shadowOpacity: number
  shadowSoftness: number // 0 = crisp blob, 1 = soft diffused
  outlineColor: string
  edgeColor: string
  ringColor: string
  colors: Record<SemanticToken, string>
  emissive: Partial<Record<SemanticToken, string>>
  label: {
    fg: string
    bg: string
    border: string
    onPrimary: string
    onSecondary: string
  }
}

export function getLabTheme(style: LabStyle, isDark: boolean): LabThemeTokens {
  if (style === 'cartoon') {
    return {
      style,
      isDark,
      bg: isDark ? '#1A2420' : '#EDF4F0',
      fogNear: 16,
      fogFar: 28,
      useFog: false,
      toneMappingExposure: 1.05,
      envIntensity: 0.15,
      shadowColor: isDark ? '#0B100E' : '#2C3B34',
      shadowOpacity: isDark ? 0.42 : 0.24,
      shadowSoftness: 0.22,
      outlineColor: isDark ? '#0C120F' : '#18221E',
      edgeColor: '#18221E',
      ringColor: isDark ? '#3B4D45' : '#9EB0A6',
      colors: {
        atomPrimary: '#14A387',
        atomSecondary: '#FAFDFB',
        atomHighlight: '#E69B5C',
        bond: isDark ? '#8FA298' : '#73857B',
        orbitalA: '#18B899',
        orbitalB: '#4A89C7',
        lonePair: '#26BFA2',
        chargePos: '#E06055',
        chargeNeg: '#3B82C4',
        vectorPrimary: '#E38A42',
        vectorSecondary: '#14A387',
        vectorResultant: '#D64D45',
        fieldLine: '#3B82C4',
        apparatusMetal: '#8DA096',
        apparatusBrass: '#D6B055',
        apparatusCopper: '#C87846',
        glass: '#C9E6DF',
      },
      emissive: {},
      label: {
        fg: isDark ? '#F6FAF8' : '#121917',
        bg: isDark ? 'rgba(20, 30, 26, 0.94)' : 'rgba(255, 255, 255, 0.96)',
        border: isDark ? '#14A387' : '#18221E',
        onPrimary: '#FFFFFF',
        onSecondary: '#121917',
      },
    }
  }

  if (style === 'neon') {
    return {
      style,
      isDark: true,
      bg: '#0B1220',
      fogNear: 12,
      fogFar: 26,
      useFog: true,
      toneMappingExposure: 1.02,
      envIntensity: 0.22,
      shadowColor: '#040812',
      shadowOpacity: 0.55,
      shadowSoftness: 0.85,
      outlineColor: '#36D6C3',
      edgeColor: '#36D6C3',
      ringColor: '#1E3A5F',
      colors: {
        atomPrimary: '#0F6E66',
        atomSecondary: '#22324A',
        atomHighlight: '#8A5226',
        bond: '#2C4263',
        orbitalA: '#1BC7B4',
        orbitalB: '#4C93FF',
        lonePair: '#2DD4BF',
        chargePos: '#E65B65',
        chargeNeg: '#4DA3FF',
        vectorPrimary: '#F59E42',
        vectorSecondary: '#2DD4BF',
        vectorResultant: '#FF6B78',
        fieldLine: '#4DA3FF',
        apparatusMetal: '#26364D',
        apparatusBrass: '#8C7438',
        apparatusCopper: '#8C5133',
        glass: '#1F3B57',
      },
      emissive: {
        atomPrimary: '#1BD4BE',
        atomSecondary: '#6EA8E5',
        atomHighlight: '#F59E42',
        bond: '#3B6DA6',
        orbitalA: '#22E0CA',
        orbitalB: '#4C93FF',
        lonePair: '#22E0CA',
        chargePos: '#FF5C67',
        chargeNeg: '#4DA3FF',
        vectorPrimary: '#FF9E3D',
        vectorSecondary: '#22E0CA',
        vectorResultant: '#FF5C6C',
        fieldLine: '#4DA3FF',
        apparatusMetal: '#1F4B6E',
        apparatusBrass: '#C9A24B',
        apparatusCopper: '#D97B48',
        glass: '#2D6BA3',
      },
      label: {
        fg: '#EDF4FC',
        bg: 'rgba(11, 18, 32, 0.92)',
        border: '#2F557A',
        onPrimary: '#F2FCFA',
        onSecondary: '#E6F0FA',
      },
    }
  }

  // Realistic (default)
  return {
    style: 'realistic',
    isDark,
    bg: isDark ? '#141C18' : '#F3F7F4',
    fogNear: 10.5,
    fogFar: 22,
    useFog: true,
    toneMappingExposure: 0.98,
    envIntensity: 0.65,
    shadowColor: isDark ? '#070B09' : '#1E2C25',
    shadowOpacity: isDark ? 0.44 : 0.16,
    shadowSoftness: 0.95,
    outlineColor: '#171B1A',
    edgeColor: isDark ? '#43534A' : '#A9B8B0',
    ringColor: isDark ? '#2B3A33' : '#C9D6CE',
    colors: {
      atomPrimary: isDark ? '#20A889' : '#087F70',
      atomSecondary: isDark ? '#E8EEEC' : '#F8FAF8',
      atomHighlight: isDark ? '#E09A63' : '#B4652A',
      bond: isDark ? '#7E8C84' : '#9AA8A0',
      orbitalA: isDark ? '#20A889' : '#087F70',
      orbitalB: isDark ? '#6B99CC' : '#436E9E',
      lonePair: isDark ? '#20A889' : '#087F70',
      chargePos: isDark ? '#CF6B62' : '#B24A42',
      chargeNeg: isDark ? '#6B99CC' : '#3C6A9C',
      vectorPrimary: isDark ? '#E09A63' : '#B4652A',
      vectorSecondary: isDark ? '#20A889' : '#087F70',
      vectorResultant: isDark ? '#CF6B62' : '#B24A42',
      fieldLine: isDark ? '#6B99CC' : '#3C6A9C',
      apparatusMetal: isDark ? '#5C6B63' : '#8A9890',
      apparatusBrass: isDark ? '#D1B36A' : '#B89444',
      apparatusCopper: isDark ? '#C87C50' : '#B26237',
      glass: isDark ? '#B7C8C1' : '#CFE0D9',
    },
    emissive: {},
    label: {
      fg: isDark ? '#F1F5F2' : '#171B1A',
      bg: isDark ? 'rgba(20, 28, 24, 0.90)' : 'rgba(255, 255, 255, 0.94)',
      border: isDark ? '#344139' : '#C8D6CE',
      onPrimary: '#FFFFFF',
      onSecondary: '#171B1A',
    },
  }
}

let cachedToonRamp: THREE.DataTexture | null = null
export function getToonGradientMap(): THREE.DataTexture {
  if (cachedToonRamp) return cachedToonRamp
  // 3 distinct tone steps for crisp cartoon cel-shading
  const data = new Uint8Array([
    112, 112, 112, 255,
    188, 188, 188, 255,
    255, 255, 255, 255,
  ])
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat)
  tex.minFilter = THREE.NearestFilter
  tex.magFilter = THREE.NearestFilter
  tex.generateMipmaps = false
  tex.needsUpdate = true
  cachedToonRamp = tex
  return tex
}

export interface TokenMaterialOpts {
  opacity?: number
  transparent?: boolean
  side?: THREE.Side
  depthWrite?: boolean
  emissiveIntensity?: number
}

export function createTokenMaterial(
  token: SemanticToken,
  theme: LabThemeTokens,
  opts: TokenMaterialOpts = {},
): THREE.Material {
  const color = theme.colors[token]
  const isTranslucent =
    opts.transparent ??
    (token === 'orbitalA' || token === 'orbitalB' || token === 'lonePair' || token === 'glass')
  const opacity =
    opts.opacity ??
    (token === 'glass' ? 0.24 : token === 'lonePair' ? 0.34 : isTranslucent ? 0.42 : 1)

  if (theme.style === 'cartoon') {
    return new THREE.MeshToonMaterial({
      color,
      gradientMap: getToonGradientMap(),
      transparent: isTranslucent,
      opacity: isTranslucent ? Math.min(0.62, opacity + 0.1) : 1,
      side: opts.side ?? THREE.FrontSide,
      depthWrite: opts.depthWrite ?? !isTranslucent,
    })
  }

  if (theme.style === 'neon') {
    const em = theme.emissive[token] ?? color
    const isOrbital = token === 'orbitalA' || token === 'orbitalB' || token === 'lonePair'
    return new THREE.MeshStandardMaterial({
      color,
      emissive: em,
      emissiveIntensity:
        opts.emissiveIntensity ??
        (isOrbital ? 0.42 : token === 'vectorResultant' ? 0.62 : token === 'vectorPrimary' || token === 'vectorSecondary' ? 0.5 : 0.26),
      roughness: 0.32,
      metalness: token === 'apparatusMetal' || token === 'apparatusBrass' || token === 'apparatusCopper' ? 0.65 : 0.18,
      transparent: isTranslucent,
      opacity: isTranslucent ? Math.max(0.28, opacity) : 1,
      side: opts.side ?? THREE.FrontSide,
      depthWrite: opts.depthWrite ?? !isTranslucent,
    })
  }

  // Realistic PBR
  const isMetal =
    token === 'apparatusMetal' || token === 'apparatusBrass' || token === 'apparatusCopper'
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: isMetal ? 0.28 : isTranslucent ? 0.26 : 0.42,
    metalness: isMetal ? 0.82 : 0.04,
    clearcoat: isMetal ? 0.05 : isTranslucent ? 0.12 : 0.34,
    clearcoatRoughness: 0.28,
    envMapIntensity: theme.envIntensity,
    transparent: isTranslucent,
    opacity,
    side: opts.side ?? THREE.FrontSide,
    depthWrite: opts.depthWrite ?? !isTranslucent,
  })
}

/** Clean inverted-hull dark outline for Cartoon mode. */
export function addCartoonOutline(
  mesh: THREE.Mesh,
  color: string,
  thickness = 1.075,
): THREE.Mesh {
  const outMat = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide,
  })
  const outline = new THREE.Mesh(mesh.geometry, outMat)
  outline.scale.setScalar(thickness)
  outline.userData.isStyleDecor = true
  mesh.add(outline)
  return outline
}

/** Crisp restrained glowing rim/edge lines for Neon mode (no post-processing bloom). */
export function addNeonEdges(
  mesh: THREE.Mesh,
  color: string,
  opacity = 0.72,
  thresholdAngle = 22,
): THREE.LineSegments {
  const edgeGeo = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle)
  const edgeMat = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
  })
  const segs = new THREE.LineSegments(edgeGeo, edgeMat)
  segs.userData.isStyleDecor = true
  mesh.add(segs)
  return segs
}

/** Cheap additive halo sprite for Neon mode (auto-skipped on weak/lagging phones). */
export function createNeonHaloSprite(color: string, scale: number, opacity = 0.24): THREE.Sprite {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62)
  grad.addColorStop(0, color)
  grad.addColorStop(0.42, `${color}55`)
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(canvas)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const sp = new THREE.Sprite(mat)
  sp.scale.setScalar(scale)
  sp.userData.isStyleDecor = true
  sp.renderOrder = 2
  return sp
}

export function applyLabStyleEnvironment(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  envTex: THREE.Texture | null,
  theme: LabThemeTokens,
  profile: StudioProfile,
): void {
  scene.background = new THREE.Color(theme.bg)
  if (theme.useFog && profile.useFog) {
    scene.fog = new THREE.Fog(theme.bg, theme.fogNear, theme.fogFar)
  } else {
    scene.fog = null
  }
  scene.environment = theme.style === 'cartoon' ? null : envTex
  renderer.toneMapping =
    theme.style === 'cartoon' ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = theme.toneMappingExposure
}

export interface StyleLightsHandle {
  update: (theme: LabThemeTokens) => void
  dispose: () => void
}

export function createLabStyleLights(scene: THREE.Scene, theme: LabThemeTokens): StyleLightsHandle {
  const hemi = new THREE.HemisphereLight('#FFFFFF', '#B7C4BC', 0.9)
  const key = new THREE.DirectionalLight('#FFFFFF', 1.35)
  key.position.set(5, 8, 6)
  const rim = new THREE.DirectionalLight('#B8D8CE', 0.65)
  rim.position.set(-5, 3, -5)
  scene.add(hemi, key, rim)

  const update = (t: LabThemeTokens) => {
    if (t.style === 'cartoon') {
      hemi.color.set('#FFFFFF')
      hemi.groundColor.set(t.isDark ? '#2B3A33' : '#C6D4CC')
      hemi.intensity = t.isDark ? 0.95 : 1.05
      key.color.set('#FFFFFF')
      key.intensity = 1.25
      rim.color.set('#FFFFFF')
      rim.intensity = 0.25
    } else if (t.style === 'neon') {
      hemi.color.set('#6BA8E8')
      hemi.groundColor.set('#0B1220')
      hemi.intensity = 0.45
      key.color.set('#B4D8FF')
      key.intensity = 0.75
      rim.color.set('#22E0CA')
      rim.intensity = 1.15
    } else {
      hemi.color.set(t.isDark ? '#DCE8E2' : '#FFFFFF')
      hemi.groundColor.set(t.isDark ? '#1A2420' : '#B9C7BF')
      hemi.intensity = t.isDark ? 0.65 : 0.85
      key.color.set('#FFFDF8')
      key.intensity = t.isDark ? 1.2 : 1.35
      rim.color.set(t.isDark ? '#8AB8A8' : '#CFE0D8')
      rim.intensity = 0.55
    }
  }
  update(theme)

  return {
    update,
    dispose: () => {
      scene.remove(hemi, key, rim)
    },
  }
}

export interface StyleFloorHandle {
  group: THREE.Group
  update: (theme: LabThemeTokens, showShadow?: boolean) => void
  dispose: () => void
}

function makeShadowTexture(color: string, opacity: number, softness: number): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')!
  const grad = ctx.createRadialGradient(128, 128, softness > 0.5 ? 10 : 72, 128, 128, 118)
  const hexAlpha = Math.round(opacity * 255)
    .toString(16)
    .padStart(2, '0')
  grad.addColorStop(0, `${color}${hexAlpha}`)
  grad.addColorStop(softness > 0.5 ? 0.55 : 0.86, `${color}${softness > 0.5 ? '22' : hexAlpha}`)
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
}

export function createLabStyleFloor(
  yPos: number,
  theme: LabThemeTokens,
  ringRadius = 3.2,
): StyleFloorHandle {
  const group = new THREE.Group()
  group.position.y = yPos

  const shadowGeo = new THREE.PlaneGeometry(ringRadius * 2.1, ringRadius * 1.65)
  shadowGeo.rotateX(-Math.PI / 2)
  const shadowMat = new THREE.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
  })
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat)
  shadowMesh.position.y = 0.01
  group.add(shadowMesh)

  const ringGeo = new THREE.RingGeometry(ringRadius * 0.82, ringRadius * 0.835, 64)
  ringGeo.rotateX(-Math.PI / 2)
  const ringMat = new THREE.MeshBasicMaterial({
    color: theme.ringColor,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  const ringMesh = new THREE.Mesh(ringGeo, ringMat)
  group.add(ringMesh)

  const update = (t: LabThemeTokens, showShadow = true) => {
    const oldTex = shadowMat.map
    shadowMat.map = makeShadowTexture(t.shadowColor, t.shadowOpacity, t.shadowSoftness)
    shadowMat.needsUpdate = true
    oldTex?.dispose()
    shadowMesh.visible = showShadow
    ringMat.color.set(t.ringColor)
    ringMat.opacity = t.style === 'neon' ? 0.52 : t.style === 'cartoon' ? 0.35 : 0.38
  }
  update(theme)

  return {
    group,
    update,
    dispose: () => {
      shadowGeo.dispose()
      shadowMat.map?.dispose()
      shadowMat.dispose()
      ringGeo.dispose()
      ringMat.dispose()
    },
  }
}

export function createStyledLabelSprite(
  text: string,
  theme: LabThemeTokens,
  variant: 'badge' | 'onPrimary' | 'onSecondary' = 'badge',
  scale = 0.36,
  fontSize = 42,
): THREE.Sprite {
  const fg =
    variant === 'onPrimary'
      ? theme.label.onPrimary
      : variant === 'onSecondary'
        ? theme.label.onSecondary
        : theme.label.fg
  const bg = variant === 'badge' ? theme.label.bg : undefined
  const border = variant === 'badge' ? theme.label.border : undefined
  const tex = makeRetinaTextTexture(text, fg, bg, border, fontSize)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const sp = new THREE.Sprite(mat)
  sp.scale.set(scale * 1.65, scale * 0.82, 1)
  sp.renderOrder = 20
  return sp
}

/** Pauses WebGL rendering automatically when off-screen or when tab is hidden. */
export function attachVisibilityPause(
  element: HTMLElement,
  onChange: (active: boolean) => void,
): () => void {
  let inView = true
  let tabVisible = typeof document === 'undefined' ? true : !document.hidden
  const emit = () => onChange(inView && tabVisible)

  const io = new IntersectionObserver(
    (entries) => {
      inView = entries.some((e) => e.isIntersecting)
      emit()
    },
    { threshold: 0.05 },
  )
  io.observe(element)

  const onVis = () => {
    tabVisible = !document.hidden
    emit()
  }
  document.addEventListener('visibilitychange', onVis)

  return () => {
    io.disconnect()
    document.removeEventListener('visibilitychange', onVis)
  }
}

/** Tracks sustained frame drops and tells canvases to step down shadows/halos. */
export class FpsQualityGuard {
  private slowFrames = 0
  public degraded = false

  sample(dtSeconds: number): boolean {
    if (this.degraded) return true
    if (dtSeconds > 0.042 && dtSeconds < 0.5) {
      this.slowFrames += 1
      if (this.slowFrames >= 18) {
        this.degraded = true
        return true
      }
    } else if (this.slowFrames > 0) {
      this.slowFrames -= 1
    }
    return false
  }
}

/** Disposes temporary cartoon/neon overlay meshes & materials attached to a scene. */
export function disposeLabStyleOverlays(scene: THREE.Scene): void {
  const toRemove: THREE.Object3D[] = []
  scene.traverse((obj) => {
    if (obj.userData.isAutoStyleDecor) toRemove.push(obj)
  })
  toRemove.forEach((obj) => {
    obj.parent?.remove(obj)
    const mesh = obj as THREE.Mesh
    if (mesh.userData.ownsEdgeGeo && mesh.geometry) {
      mesh.geometry.dispose()
    }
    const mat = mesh.material as THREE.Material | undefined
    mat?.dispose()
  })
}

/**
 * Applies Realistic / Cartoon / Neon styling to ANY existing 3D Lab scene in place.
 * Keeps camera, OrbitControls, geometry, labels, and animation state intact, and
 * preserves original Realistic PBR materials so toggling back is lossless & instant.
 */
export function applyLabStyleToScene(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  envTex: THREE.Texture | null,
  style: LabStyle,
  isDark: boolean,
  profile: StudioProfile,
): void {
  const theme = getLabTheme(style, isDark)
  applyLabStyleEnvironment(scene, renderer, envTex, theme, profile)

  // Clear previous auto-generated outlines/edges before applying new style
  disposeLabStyleOverlays(scene)

  // Tune existing lights without replacing them
  let dirIdx = 0
  scene.traverse((obj) => {
    if (obj instanceof THREE.HemisphereLight) {
      if (!obj.userData.__origHemi) {
        obj.userData.__origHemi = {
          c: obj.color.getHex(),
          g: obj.groundColor.getHex(),
          i: obj.intensity,
        }
      }
      if (style === 'cartoon') {
        obj.color.set('#FFFFFF')
        obj.groundColor.set(isDark ? '#2B3A33' : '#C6D4CC')
        obj.intensity = isDark ? 0.95 : 1.1
      } else if (style === 'neon') {
        obj.color.set('#6BA8E8')
        obj.groundColor.set('#0B1220')
        obj.intensity = 0.42
      } else {
        const o = obj.userData.__origHemi
        obj.color.setHex(o.c)
        obj.groundColor.setHex(o.g)
        obj.intensity = o.i
      }
    } else if (obj instanceof THREE.DirectionalLight) {
      if (!obj.userData.__origDir) {
        obj.userData.__origDir = { c: obj.color.getHex(), i: obj.intensity }
      }
      if (style === 'cartoon') {
        obj.color.set('#FFFFFF')
        obj.intensity = dirIdx === 0 ? 1.25 : 0.25
      } else if (style === 'neon') {
        obj.color.set(dirIdx === 0 ? '#B4D8FF' : '#22E0CA')
        obj.intensity = dirIdx === 0 ? 0.72 : 1.12
      } else {
        const o = obj.userData.__origDir
        obj.color.setHex(o.c)
        obj.intensity = o.i
      }
      dirIdx += 1
    }
  })

  // Swap mesh & line materials cleanly while preserving original Realistic materials
  const tmpColor = new THREE.Color()
  const disposedMats = new Set<THREE.Material>()

  scene.traverse((obj) => {
    if (obj.userData.isAutoStyleDecor || obj.userData.isStyleDecor) return
    if (obj instanceof THREE.Sprite) return // keep crisp high-contrast labels untouched

    if (obj instanceof THREE.Mesh) {
      const mat = obj.material as THREE.Material
      if (!mat || Array.isArray(obj.material)) return

      // Skip huge floor planes / studio backdrop rings from outlines
      const geom = obj.geometry
      if (!geom.boundingSphere) geom.computeBoundingSphere()
      const rad = geom.boundingSphere?.radius ?? 0
      const isFloorPlane = rad > 4.5 && obj.rotation.x < -1

      // Save original Realistic material once
      if (!obj.userData.__realMat) {
        obj.userData.__realMat = mat
      }
      const realMat = obj.userData.__realMat as THREE.MeshStandardMaterial | THREE.MeshBasicMaterial

      // Dispose previous auto-style material if any
      if (obj.userData.__autoStyleMat) {
        disposedMats.add(obj.userData.__autoStyleMat as THREE.Material)
        obj.userData.__autoStyleMat = null
      }

      if (style === 'realistic') {
        obj.material = realMat
        return
      }

      const baseColor =
        'color' in realMat && realMat.color ? realMat.color.clone() : new THREE.Color('#889992')
      const isTranslucent = realMat.transparent && realMat.opacity < 0.92

      if (style === 'cartoon') {
        if (isFloorPlane) {
          obj.material = realMat
          return
        }
        // Brighten slightly for flat cel look while preserving exact scientific hue
        tmpColor.copy(baseColor)
        const hsl = { h: 0, s: 0, l: 0 }
        tmpColor.getHSL(hsl)
        tmpColor.setHSL(hsl.h, Math.min(0.85, hsl.s * 1.15), Math.min(0.92, hsl.l * 1.04))

        const toonMat = new THREE.MeshToonMaterial({
          color: tmpColor.clone(),
          gradientMap: getToonGradientMap(),
          transparent: isTranslucent,
          opacity: isTranslucent ? Math.min(0.66, realMat.opacity + 0.08) : 1,
          side: realMat.side,
          depthWrite: realMat.depthWrite,
        })
        obj.material = toonMat
        obj.userData.__autoStyleMat = toonMat

        // Add crisp dark inverted-hull outline on solid meshes only
        if (!isTranslucent && rad > 0.04 && rad < 3.6 && !profile.lowEnd) {
          const outMat = new THREE.MeshBasicMaterial({
            color: theme.outlineColor,
            side: THREE.BackSide,
          })
          const out = new THREE.Mesh(geom, outMat)
          out.scale.setScalar(rad < 0.16 ? 1.14 : 1.065)
          out.userData.isAutoStyleDecor = true
          obj.add(out)
        }
        return
      }

      // Neon style — restrained emissive + crisp edge lines, no glow on text
      if (isFloorPlane) {
        obj.material = realMat
        return
      }
      tmpColor.copy(baseColor)
      const hsl = { h: 0, s: 0, l: 0 }
      tmpColor.getHSL(hsl)
      const emColor = new THREE.Color().setHSL(
        hsl.h,
        Math.max(0.55, Math.min(0.92, hsl.s * 1.35)),
        Math.max(0.42, Math.min(0.72, hsl.l)),
      )
      const darkBase = new THREE.Color().setHSL(
        hsl.h,
        Math.min(0.65, hsl.s * 0.9),
        Math.max(0.14, Math.min(0.32, hsl.l * 0.42)),
      )
      const neonMat = new THREE.MeshStandardMaterial({
        color: darkBase,
        emissive: emColor,
        emissiveIntensity: isTranslucent ? 0.48 : 0.34,
        roughness: 0.34,
        metalness: 0.28,
        transparent: isTranslucent,
        opacity: isTranslucent ? Math.max(0.28, realMat.opacity) : 1,
        side: realMat.side,
        depthWrite: realMat.depthWrite,
      })
      obj.material = neonMat
      obj.userData.__autoStyleMat = neonMat

      if (!isTranslucent && rad > 0.06 && rad < 3.6 && !profile.lowEnd) {
        const eGeo = new THREE.EdgesGeometry(geom, 28)
        const eMat = new THREE.LineBasicMaterial({
          color: emColor,
          transparent: true,
          opacity: 0.58,
        })
        const segs = new THREE.LineSegments(eGeo, eMat)
        segs.userData.isAutoStyleDecor = true
        segs.userData.ownsEdgeGeo = true
        obj.add(segs)
      }
    }
  })

  disposedMats.forEach((m) => m.dispose())
}

// Keep a tiny runtime global for instant style sync on every canvas without prop-drilling boilerplate
let activeLabStyle: LabStyle = readLabStyle()
const styleListeners = new Set<(style: LabStyle) => void>()

export function getActiveLabStyle(): LabStyle {
  return activeLabStyle
}

export function setActiveLabStyle(style: LabStyle): void {
  activeLabStyle = style
  saveLabStyle(style)
  reapplyStyleToAllStudioScenes()
  styleListeners.forEach((fn) => fn(style))
}

export function subscribeLabStyle(fn: (style: LabStyle) => void): () => void {
  styleListeners.add(fn)
  return () => {
    styleListeners.delete(fn)
  }
}

// Register universal scene styler so all 35+ studioSetup-based simulators respond instantly
registerStudioStyleApplicator((scene, renderer, envTex, isDark, profile) => {
  applyLabStyleToScene(scene, renderer, envTex, activeLabStyle, isDark, profile)
})
