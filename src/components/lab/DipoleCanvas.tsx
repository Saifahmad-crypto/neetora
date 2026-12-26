import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { DipoleMoleculeId } from '../../data/chemistry/dipoleData'
import {
  FpsQualityGuard,
  addCartoonOutline,
  addNeonEdges,
  applyLabStyleEnvironment,
  attachVisibilityPause,
  createLabStyleFloor,
  createLabStyleLights,
  createNeonHaloSprite,
  createStyledLabelSprite,
  createTokenMaterial,
  getLabTheme,
  type LabStyle,
  type LabThemeTokens,
  type SemanticToken,
  type StyleFloorHandle,
  type StyleLightsHandle,
} from './labTheme'
import {
  configureStudioRenderer,
  createStudioEnvironment,
  createTeardropGeometry,
  detectStudioProfile,
  type StudioProfile,
} from './studioSetup'

interface DipoleCanvasProps {
  moleculeId: DipoleMoleculeId
  compareMode: boolean // side-by-side NH3 vs NF3
  sumProgress: number // 0..1 animates vector sum / resultant reveal
  labStyle: LabStyle
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.35
const DEFAULT_CAM_DIR = new THREE.Vector3(0.22, 0.24, 0.94).normalize()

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

function addBond(
  group: THREE.Group,
  a: THREE.Vector3,
  b: THREE.Vector3,
  radius: number,
  mat: THREE.Material,
  theme: LabThemeTokens,
) {
  const diff = new THREE.Vector3().subVectors(b, a)
  const len = Math.max(diff.length(), 0.02)
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 14), mat)
  mesh.position.copy(a).addScaledVector(diff, 0.5)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize())
  if (theme.style === 'cartoon') {
    addCartoonOutline(mesh, theme.outlineColor, 1.14)
  } else if (theme.style === 'neon') {
    addNeonEdges(mesh, theme.edgeColor, 0.35, 35)
  }
  group.add(mesh)
}

/** Draws classic chemistry dipole arrow (+→) from start in direction dir. */
function addDipoleArrow(
  group: THREE.Group,
  start: THREE.Vector3,
  dir: THREE.Vector3,
  length: number,
  token: SemanticToken,
  theme: LabThemeTokens,
  radius = 0.036,
  withCrossTail = true,
) {
  const unit = dir.clone().normalize()
  const mat = createTokenMaterial(token, theme)
  const headLen = Math.min(0.28, length * 0.38)
  const shaftLen = Math.max(0.08, length - headLen)

  const arrowGroup = new THREE.Group()
  arrowGroup.position.copy(start)
  arrowGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit)

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, shaftLen, 12), mat)
  shaft.position.y = shaftLen / 2
  const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.4, headLen, 14), mat)
  head.position.y = shaftLen + headLen / 2

  if (theme.style === 'cartoon') {
    addCartoonOutline(shaft, theme.outlineColor, 1.2)
    addCartoonOutline(head, theme.outlineColor, 1.12)
  } else if (theme.style === 'neon') {
    addNeonEdges(head, theme.emissive[token] ?? theme.edgeColor, 0.65, 24)
  }

  arrowGroup.add(shaft, head)

  if (withCrossTail) {
    const cross = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.72, radius * 0.72, radius * 5.2, 10),
      mat,
    )
    cross.rotation.z = Math.PI / 2
    cross.position.y = shaftLen * 0.18
    if (theme.style === 'cartoon') {
      addCartoonOutline(cross, theme.outlineColor, 1.2)
    }
    arrowGroup.add(cross)
  }

  group.add(arrowGroup)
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

function buildDipoleMolecule(
  molId: DipoleMoleculeId,
  sumT: number,
  theme: LabThemeTokens,
  profile: StudioProfile,
  allowHalo: boolean,
): THREE.Group {
  const g = new THREE.Group()

  const centerMat = createTokenMaterial('atomPrimary', theme)
  const outerMat = createTokenMaterial('atomSecondary', theme)
  const bondMat = createTokenMaterial('bond', theme)
  const lpMat = createTokenMaterial('lonePair', theme, { opacity: 0.34, transparent: true })

  const cGeo = new THREE.SphereGeometry(0.38, profile.sphereSegW, profile.sphereSegH)
  const oGeo = new THREE.SphereGeometry(0.24, profile.sphereSegW, profile.sphereSegH)

  const centerLabel =
    molId === 'CO2' || molId === 'CH4'
      ? 'C'
      : molId === 'H2O'
        ? 'O'
        : molId === 'BF3'
          ? 'B'
          : 'N'
  const outerLabel =
    molId === 'CO2'
      ? 'O'
      : molId === 'BF3' || molId === 'NF3'
        ? 'F'
        : 'H'

  const cMesh = new THREE.Mesh(cGeo, centerMat)
  if (theme.style === 'cartoon') {
    addCartoonOutline(cMesh, theme.outlineColor, 1.07)
  } else if (theme.style === 'neon') {
    addNeonEdges(cMesh, theme.emissive.atomPrimary ?? theme.edgeColor, 0.36, 26)
    if (allowHalo) {
      cMesh.add(createNeonHaloSprite(theme.emissive.atomPrimary ?? theme.edgeColor, 1.45, 0.22))
    }
  }
  g.add(cMesh)
  const cLbl = createStyledLabelSprite(centerLabel, theme, 'onPrimary', 0.34, 46)
  g.add(cLbl)

  let bondVecs: THREE.Vector3[] = []
  let arrowsTowardCenter = true
  let lpVecs: THREE.Vector3[] = []
  let netDir = new THREE.Vector3(0, 1, 0)
  let netLen = 0

  if (molId === 'CO2') {
    bondVecs = [new THREE.Vector3(-1.6, 0, 0), new THREE.Vector3(1.6, 0, 0)]
    arrowsTowardCenter = false
    netLen = 0
  } else if (molId === 'BF3') {
    bondVecs = [0, 1, 2].map((i) => {
      const a = (i * 2 * Math.PI) / 3 + Math.PI / 2
      return new THREE.Vector3(Math.cos(a) * 1.55, Math.sin(a) * 1.55, 0)
    })
    arrowsTowardCenter = false
    netLen = 0
  } else if (molId === 'CH4') {
    bondVecs = [
      new THREE.Vector3(1, 1, 1),
      new THREE.Vector3(1, -1, -1),
      new THREE.Vector3(-1, 1, -1),
      new THREE.Vector3(-1, -1, 1),
    ].map((v) => v.normalize().multiplyScalar(1.5))
    arrowsTowardCenter = true
    netLen = 0
  } else if (molId === 'H2O') {
    const half = ((104.5 / 2) * Math.PI) / 180
    bondVecs = [
      new THREE.Vector3(-Math.sin(half) * 1.45, -Math.cos(half) * 1.45, 0),
      new THREE.Vector3(Math.sin(half) * 1.45, -Math.cos(half) * 1.45, 0),
    ]
    arrowsTowardCenter = true
    lpVecs = [
      new THREE.Vector3(0, 0.72, 0.65).normalize(),
      new THREE.Vector3(0, 0.72, -0.65).normalize(),
    ]
    netDir = new THREE.Vector3(0, 1, 0)
    netLen = 1.65
  } else if (molId === 'NH3') {
    bondVecs = [0, 1, 2].map((i) => {
      const a = (i * 2 * Math.PI) / 3
      return new THREE.Vector3(Math.cos(a) * 1.32, -0.58, Math.sin(a) * 1.32)
    })
    arrowsTowardCenter = true
    lpVecs = [new THREE.Vector3(0, 1, 0)]
    netDir = new THREE.Vector3(0, 1, 0)
    netLen = 1.75
  } else {
    bondVecs = [0, 1, 2].map((i) => {
      const a = (i * 2 * Math.PI) / 3
      return new THREE.Vector3(Math.cos(a) * 1.38, -0.62, Math.sin(a) * 1.38)
    })
    arrowsTowardCenter = false
    lpVecs = [new THREE.Vector3(0, 1, 0)]
    netDir = new THREE.Vector3(0, -1, 0)
    netLen = 0.68
  }

  // Outer atoms, bonds, and bond dipole arrows (+→ convention unchanged)
  bondVecs.forEach((pos) => {
    const atom = new THREE.Mesh(oGeo, outerMat)
    atom.position.copy(pos)
    if (theme.style === 'cartoon') {
      addCartoonOutline(atom, theme.outlineColor, 1.09)
    } else if (theme.style === 'neon') {
      addNeonEdges(atom, theme.emissive.atomSecondary ?? theme.edgeColor, 0.42, 28)
    }
    g.add(atom)
    addBond(g, new THREE.Vector3(0, 0, 0), pos, 0.06, bondMat, theme)
    const lbl = createStyledLabelSprite(outerLabel, theme, 'onSecondary', 0.26, 46)
    lbl.position.copy(pos)
    g.add(lbl)

    const dir = arrowsTowardCenter ? pos.clone().negate().normalize() : pos.clone().normalize()
    const offset = new THREE.Vector3(0, 0.22, 0.2)
    const base = arrowsTowardCenter
      ? pos.clone().multiplyScalar(0.86).add(offset)
      : pos.clone().multiplyScalar(0.24).add(offset)
    addDipoleArrow(g, base, dir, 0.92, 'vectorPrimary', theme, 0.032, true)
  })

  // Lone pairs & lone-pair orbital dipole (+→)
  lpVecs.forEach((dir) => {
    const lobe = new THREE.Mesh(createTeardropGeometry(1.18, 0.36, profile.latheSegs), lpMat)
    lobe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
    if (theme.style === 'cartoon') {
      addCartoonOutline(lobe, theme.outlineColor, 1.05)
    } else if (theme.style === 'neon') {
      addNeonEdges(lobe, theme.emissive.lonePair ?? theme.edgeColor, 0.32, 30)
    }
    g.add(lobe)
    addDipoleArrow(g, dir.clone().multiplyScalar(0.45), dir, 0.98, 'vectorSecondary', theme, 0.03, true)
  })

  // Animated resultant vector sum reveal
  const showSum = Math.max(0, Math.min(1, sumT))
  if (showSum > 0.05) {
    if (netLen > 0) {
      const scaledLen = netLen * showSum
      addDipoleArrow(
        g,
        new THREE.Vector3(1.65, -0.2, 0),
        netDir,
        Math.max(0.35, scaledLen),
        'vectorResultant',
        theme,
        0.052,
        false,
      )
      if (showSum > 0.45) {
        const resLbl = createStyledLabelSprite(
          molId === 'NH3'
            ? 'μ = 1.47 D ↑'
            : molId === 'NF3'
              ? 'μ = 0.23 D ↓'
              : 'μ = 1.85 D ↑',
          theme,
          'badge',
          0.46,
          36,
        )
        resLbl.position.set(1.65, netDir.y * (scaledLen * 0.5 + 0.45), 0.1)
        g.add(resLbl)
      }
    } else if (showSum > 0.35) {
      const zeroLbl = createStyledLabelSprite('μnet = 0 (Cancel)', theme, 'badge', 0.56, 34)
      zeroLbl.position.set(0, 1.85, 0)
      g.add(zeroLbl)
    }
  }

  return g
}

export function DipoleCanvas({
  moleculeId,
  compareMode,
  sumProgress,
  labStyle,
  isDark,
  resetTrigger,
  autoRotate,
}: DipoleCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const propsRef = useRef({ moleculeId, compareMode, sumProgress, labStyle, isDark, autoRotate })
  propsRef.current = { moleculeId, compareMode, sumProgress, labStyle, isDark, autoRotate }

  const bounceRef = useRef(0) // 1..0 subtle scale bounce ONLY on selection/shape change in Cartoon

  const stateRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    envTex: THREE.Texture
    lights: StyleLightsHandle
    floor: StyleFloorHandle
    modelGroup: THREE.Group
    profile: StudioProfile
    fpsGuard: FpsQualityGuard
    active: boolean
    lastFitKey: string
  } | null>(null)

  const rebuildScene = () => {
    const st = stateRef.current
    if (!st) return
    const { moleculeId: molId, compareMode: cmp, sumProgress: sumT, labStyle: style, isDark: dark } =
      propsRef.current
    const theme = getLabTheme(style, dark)
    const { modelGroup, profile, fpsGuard } = st
    const allowHalo = !profile.lowEnd && !fpsGuard.degraded

    clearGroup(modelGroup)

    if (cmp) {
      const nh3 = buildDipoleMolecule('NH3', sumT, theme, profile, allowHalo)
      nh3.position.set(-2.35, 0, 0)
      const nf3 = buildDipoleMolecule('NF3', sumT, theme, profile, allowHalo)
      nf3.position.set(2.05, 0, 0)
      modelGroup.add(nh3, nf3)

      const l1 = createStyledLabelSprite('NH₃ (adds · 1.47 D)', theme, 'badge', 0.54, 34)
      l1.position.set(-2.35, -1.65, 0)
      const l2 = createStyledLabelSprite('NF₃ (opposes · 0.23 D)', theme, 'badge', 0.56, 34)
      l2.position.set(2.05, -1.65, 0)
      modelGroup.add(l1, l2)
    } else {
      modelGroup.add(buildDipoleMolecule(molId, sumT, theme, profile, allowHalo))
    }

    // Only auto-fit camera when molecule/compare mode changes (NOT when switching styles!)
    const fitKey = cmp ? 'cmp' : molId
    if (st.lastFitKey !== fitKey) {
      st.lastFitKey = fitKey
      const dist = cmp ? 10.6 : 7.6
      st.controls.target.set(cmp ? 0 : 0.3, 0, 0)
      st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, dist)
      st.controls.update()
      if (style === 'cartoon') {
        bounceRef.current = 1
      }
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
    const initTheme = getLabTheme(propsRef.current.labStyle, propsRef.current.isDark)
    const scene = new THREE.Scene()

    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(mount.clientWidth, 1) / Math.max(mount.clientHeight, 1),
      0.1,
      100,
    )
    camera.position.set(1.8, 1.9, 7.6)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    configureStudioRenderer(renderer, profile)
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    const envTex = createStudioEnvironment(renderer)
    applyLabStyleEnvironment(scene, renderer, envTex, initTheme, profile)
    const lights = createLabStyleLights(scene, initTheme)
    const floor = createLabStyleFloor(STUDIO_FLOOR_Y, initTheme, 3.6)
    scene.add(floor.group)

    const modelGroup = new THREE.Group()
    scene.add(modelGroup)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 3.5
    controls.maxDistance = 16

    const fpsGuard = new FpsQualityGuard()
    stateRef.current = {
      scene,
      camera,
      renderer,
      controls,
      envTex,
      lights,
      floor,
      modelGroup,
      profile,
      fpsGuard,
      active: true,
      lastFitKey: '',
    }
    rebuildScene()

    const detachVis = attachVisibilityPause(mount, (active) => {
      if (stateRef.current) stateRef.current.active = active
    })

    let lastTime = performance.now()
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

      if (!st.fpsGuard.degraded && st.fpsGuard.sample(dt)) {
        // Step down shadows/halos automatically on frame drops
        const t = getLabTheme(propsRef.current.labStyle, propsRef.current.isDark)
        st.floor.update(t, false)
        rebuildScene()
      }

      if (bounceRef.current > 0.005) {
        bounceRef.current = Math.max(0, bounceRef.current - dt * 3.8)
        const s = 1 + Math.sin(bounceRef.current * Math.PI) * 0.055
        st.modelGroup.scale.setScalar(s)
      } else if (st.modelGroup.scale.x !== 1) {
        st.modelGroup.scale.setScalar(1)
      }

      controls.autoRotate = propsRef.current.autoRotate
      controls.update()
      renderer.render(scene, camera)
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
      clearGroup(modelGroup)
      lights.dispose()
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
    const theme = getLabTheme(labStyle, isDark)
    applyLabStyleEnvironment(st.scene, st.renderer, st.envTex, theme, st.profile)
    st.lights.update(theme)
    st.floor.update(theme, !st.fpsGuard.degraded)
    rebuildScene()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moleculeId, compareMode, sumProgress, labStyle, isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    const dist = compareMode ? 10.6 : 7.6
    st.controls.target.set(compareMode ? 0 : 0.3, 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, dist)
    st.controls.update()
  }, [resetTrigger, compareMode])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          You can still compare dipole values and NH₃ vs NF₃ explanations in the panel.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
