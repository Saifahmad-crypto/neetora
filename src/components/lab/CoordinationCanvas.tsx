import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  OCTA_DIRS,
  type CoordGeometrySpec,
  type CoordIsomerSpec,
  type CoordTab,
  type Vec3,
} from '../../data/chemistry/coordinationData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
  createBondMaterial,
  createBrushedMetalMaterial,
  createFrostedOrbitalMaterial,
  createStudioEnvironment,
  createStudioFloor,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface CoordinationCanvasProps {
  tab: CoordTab
  geometrySpec: CoordGeometrySpec
  isomerSpec: CoordIsomerSpec
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.35
const DEFAULT_CAM_DIR_SINGLE = new THREE.Vector3(0.5, 0.4, 0.77).normalize()
const DEFAULT_CAM_DIR_PAIR = new THREE.Vector3(0.2, 0.34, 0.92).normalize()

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

function createLabelSprite(
  text: string,
  fg: string,
  scale = 0.56,
  bg?: string,
  border?: string,
  fontSize = 58,
): THREE.Sprite {
  const tex = makeRetinaTextTexture(text, fg, bg, border, fontSize)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(scale * 1.48, scale * 0.74, 1)
  sprite.renderOrder = 12
  return sprite
}

function createCylinderBetween(
  a: THREE.Vector3,
  b: THREE.Vector3,
  radius: number,
  mat: THREE.Material,
  radialSegs = 20,
): THREE.Mesh {
  const diff = new THREE.Vector3().subVectors(b, a)
  const len = Math.max(diff.length(), 0.05)
  const geo = new THREE.CylinderGeometry(radius, radius, len, radialSegs)
  const mesh = new THREE.Mesh(geo, mat)
  const up = new THREE.Vector3(0, 1, 0)
  mesh.quaternion.setFromUnitVectors(up, diff.clone().normalize())
  mesh.position.copy(a).addScaledVector(diff, 0.5)
  return mesh
}

function disposeGroup(group: THREE.Group) {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose()
      if (obj.material instanceof THREE.Material) obj.material.dispose()
    }
    if (obj instanceof THREE.Line) {
      obj.geometry?.dispose()
      if (obj.material instanceof THREE.Material) obj.material.dispose()
    }
    if (obj instanceof THREE.Sprite) {
      obj.material.map?.dispose()
      obj.material.dispose()
    }
  })
}

function addComplexNodes(
  group: THREE.Group,
  metal: string,
  ligands: Array<{ dir: Vec3; label: string; highlight?: boolean }>,
  bondLen: number,
  isDark: boolean,
  profile: StudioProfile,
): THREE.Vector3[] {
  const metalMat = createAtomMaterial(isDark ? '#20A889' : '#087F70')
  const whiteMat = createAtomMaterial(isDark ? '#E8EEEC' : '#F8FAF8')
  const highlightMat = createAtomMaterial(isDark ? '#D49A6A' : '#C48A5A')
  const bondMat = createBondMaterial(isDark ? '#697871' : '#8A9690')
  const collarMat = createBrushedMetalMaterial(isDark ? '#5A6B64' : '#3C4A44')
  const radialSegs = profile.lowEnd ? 14 : 20

  const centerMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, profile.sphereSegW, profile.sphereSegH),
    metalMat,
  )
  group.add(centerMesh)
  const metalLbl = createLabelSprite(metal, isDark ? '#111815' : '#FFFFFF', 0.48)
  group.add(metalLbl)

  const positions: THREE.Vector3[] = []
  ligands.forEach((lig) => {
    const dir = new THREE.Vector3(lig.dir[0], lig.dir[1], lig.dir[2]).normalize()
    const pos = dir.clone().multiplyScalar(bondLen)
    positions.push(pos)

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(lig.highlight ? 0.36 : 0.33, profile.sphereSegW, profile.sphereSegH),
      lig.highlight ? highlightMat : whiteMat,
    )
    sphere.position.copy(pos)
    group.add(sphere)

    group.add(createCylinderBetween(new THREE.Vector3(0, 0, 0), pos, 0.08, bondMat, radialSegs))
    const colGeo = new THREE.CylinderGeometry(0.125, 0.115, 0.075, radialSegs)
    const col = new THREE.Mesh(colGeo, collarMat)
    col.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
    col.position.copy(dir).multiplyScalar(0.5)
    group.add(col)

    const lbl = createLabelSprite(lig.label, '#171B1A', 0.4)
    lbl.position.copy(pos)
    group.add(lbl)
  })

  return positions
}

function addHighlightLink(group: THREE.Group, a: THREE.Vector3, b: THREE.Vector3, isDark: boolean) {
  const geo = new THREE.BufferGeometry().setFromPoints([a, b])
  const mat = new THREE.LineBasicMaterial({ color: isDark ? 0xd49a6a : 0xb86f52 })
  group.add(new THREE.Line(geo, mat))
}

function addHighlightTriangle(
  group: THREE.Group,
  a: THREE.Vector3,
  b: THREE.Vector3,
  c: THREE.Vector3,
  isDark: boolean,
) {
  const geo = new THREE.BufferGeometry().setFromPoints([a, b, c])
  const mat = createFrostedOrbitalMaterial(isDark ? '#D49A6A' : '#C48A5A', 0.28)
  mat.side = THREE.DoubleSide
  group.add(new THREE.Mesh(geo, mat))

  const lineGeo = new THREE.BufferGeometry().setFromPoints([a, b, c, a])
  const lineMat = new THREE.LineBasicMaterial({ color: isDark ? 0xd49a6a : 0xa35a38 })
  group.add(new THREE.Line(lineGeo, lineMat))
}

function buildEn3Complex(
  mirrored: boolean,
  isDark: boolean,
  profile: StudioProfile,
): THREE.Group {
  const group = new THREE.Group()
  const bondLen = 1.6
  const dirs: Vec3[] = OCTA_DIRS.map((d) => [mirrored ? -d[0] : d[0], d[1], d[2]])
  const positions = addComplexNodes(
    group,
    'Co',
    dirs.map((d) => ({ dir: d, label: 'N' })),
    bondLen,
    isDark,
    profile,
  )

  // Three bidentate en chelate ring bridges connecting adjacent N pairs
  const pairs: Array<[number, number]> = [
    [0, 2],
    [1, 4],
    [3, 5],
  ]
  const enMat = createFrostedOrbitalMaterial(isDark ? '#D49A6A' : '#C48A5A', 0.62)
  pairs.forEach(([i, j]) => {
    const a = positions[i]
    const b = positions[j]
    const mid = a
      .clone()
      .add(b)
      .normalize()
      .multiplyScalar(bondLen * 1.38)
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b)
    const geo = new THREE.TubeGeometry(curve, profile.lowEnd ? 14 : 24, 0.085, 12, false)
    group.add(new THREE.Mesh(geo, enMat))

    const lbl = createLabelSprite(
      'en',
      isDark ? '#F1F5F2' : '#171B1A',
      0.34,
      isDark ? '#19221E' : '#FFFFFF',
      isDark ? '#344139' : '#D5DFD9',
      54,
    )
    lbl.position.copy(mid)
    group.add(lbl)
  })

  return group
}

function addCaption(group: THREE.Group, text: string, y: number, isDark: boolean) {
  const sprite = createLabelSprite(
    text,
    isDark ? '#2BC29F' : '#087F70',
    0.56,
    isDark ? '#19221E' : '#FFFFFF',
    isDark ? '#344139' : '#D5DFD9',
    52,
  )
  sprite.position.set(0, y, 0)
  group.add(sprite)
}

export function CoordinationCanvas({
  tab,
  geometrySpec,
  isomerSpec,
  isDark,
  resetTrigger,
  autoRotate,
}: CoordinationCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGL())
  const latestRef = useRef({ tab, isDark })
  latestRef.current = { tab, isDark }

  const stateRef = useRef<{
    scene?: THREE.Scene
    camera?: THREE.PerspectiveCamera
    renderer?: THREE.WebGLRenderer
    controls?: OrbitControls
    contentGroup?: THREE.Group
    floor?: StudioFloorHandle
    profile?: StudioProfile
    targetCamPos?: THREE.Vector3
  }>({})

  const fitCamera = (instant = false) => {
    const st = stateRef.current
    const container = containerRef.current
    if (!st.camera || !st.controls || !container) return
    const w = container.clientWidth || 320
    const h = Math.max(container.clientHeight || 360, 1)
    const aspect = w / h
    const isPair = latestRef.current.tab === 'isomers'
    const radius = isPair ? 4.95 : 2.6
    const vFov = THREE.MathUtils.degToRad(st.camera.fov)
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(aspect, 0.55))
    const half = Math.min(vFov, hFov) / 2
    const dist = THREE.MathUtils.clamp((radius / Math.sin(half)) * 1.18, 5.2, 18.5)
    const dir = isPair ? DEFAULT_CAM_DIR_PAIR : DEFAULT_CAM_DIR_SINGLE
    const nextPos = dir.clone().multiplyScalar(dist)
    if (instant) {
      st.camera.position.copy(nextPos)
      st.controls.target.set(0, 0, 0)
      st.targetCamPos = undefined
      st.controls.update()
    } else {
      st.targetCamPos = nextPos
    }
  }

  useEffect(() => {
    const container = containerRef.current
    if (!container || !webglOk) return

    const profile = detectStudioProfile()
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: profile.lowEnd ? 'low-power' : 'default',
      })
    } catch {
      setWebglOk(false)
      return
    }

    configureStudioRenderer(renderer, profile)
    const w0 = container.clientWidth || 320
    const h0 = Math.max(container.clientHeight || 360, 1)
    renderer.setSize(w0, h0)
    container.innerHTML = ''
    container.appendChild(renderer.domElement)
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.touchAction = 'none'

    const scene = new THREE.Scene()
    const envTex = createStudioEnvironment(renderer)
    scene.environment = envTex
    applyStudioDepthFog(scene, latestRef.current.isDark, profile)
    addStudioLighting(scene)

    const floor = createStudioFloor(STUDIO_FLOOR_Y, latestRef.current.isDark, profile, 3.4)
    scene.add(floor.group)

    const camera = new THREE.PerspectiveCamera(38, w0 / h0, 0.1, 60)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.065
    controls.enablePan = false
    controls.autoRotate = false
    controls.autoRotateSpeed = 1.0
    controls.minDistance = 3.5
    controls.maxDistance = 22
    controls.rotateSpeed = 0.72
    controls.zoomSpeed = 0.85

    const contentGroup = new THREE.Group()
    scene.add(contentGroup)

    stateRef.current = { scene, camera, renderer, controls, contentGroup, floor, profile }

    let rafId = 0
    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const st = stateRef.current
      if (st.targetCamPos) {
        camera.position.lerp(st.targetCamPos, 0.12)
        controls.target.lerp(new THREE.Vector3(0, 0, 0), 0.12)
        if (camera.position.distanceTo(st.targetCamPos) < 0.03) {
          camera.position.copy(st.targetCamPos)
          controls.target.set(0, 0, 0)
          st.targetCamPos = undefined
        }
      }
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    const onControlStart = () => {
      stateRef.current.targetCamPos = undefined
      controls.autoRotate = false
    }
    controls.addEventListener('start', onControlStart)

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return
      const w = container.clientWidth || 320
      const h = Math.max(container.clientHeight || 360, 1)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
      fitCamera(true)
    })
    resizeObserver.observe(container)

    return () => {
      window.cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      controls.removeEventListener('start', onControlStart)
      controls.dispose()
      floor.dispose()
      envTex.dispose()
      if (stateRef.current.contentGroup) disposeGroup(stateRef.current.contentGroup)
      renderer.dispose()
    }
  }, [webglOk])

  useEffect(() => {
    const st = stateRef.current
    if (!st.scene || !st.contentGroup || !st.profile) return

    applyStudioDepthFog(st.scene, isDark, st.profile)
    st.floor?.updateTheme(isDark)

    disposeGroup(st.contentGroup)
    st.contentGroup.clear()

    if (tab === 'geometries') {
      const g = new THREE.Group()
      addComplexNodes(
        g,
        geometrySpec.metal,
        geometrySpec.ligandPositions.map((dir) => ({
          dir,
          label: geometrySpec.ligand,
        })),
        1.85,
        isDark,
        st.profile,
      )
      st.contentGroup.add(g)
    } else {
      const left = new THREE.Group()
      const right = new THREE.Group()
      left.position.set(-2.75, 0.2, 0)
      right.position.set(2.75, 0.2, 0)

      if (isomerSpec.id === 'pt_cis_trans') {
        const sq: Vec3[] = [
          [1, 0, 0],
          [0, 0, 1],
          [-1, 0, 0],
          [0, 0, -1],
        ]
        const cisPos = addComplexNodes(
          left,
          'Pt',
          [
            { dir: sq[0], label: 'Cl', highlight: true },
            { dir: sq[1], label: 'Cl', highlight: true },
            { dir: sq[2], label: 'NH₃' },
            { dir: sq[3], label: 'NH₃' },
          ],
          1.55,
          isDark,
          st.profile,
        )
        addHighlightLink(left, cisPos[0], cisPos[1], isDark)

        const transPos = addComplexNodes(
          right,
          'Pt',
          [
            { dir: sq[0], label: 'Cl', highlight: true },
            { dir: sq[2], label: 'Cl', highlight: true },
            { dir: sq[1], label: 'NH₃' },
            { dir: sq[3], label: 'NH₃' },
          ],
          1.55,
          isDark,
          st.profile,
        )
        addHighlightLink(right, transPos[0], transPos[1], isDark)
      } else if (isomerSpec.id === 'co_cis_trans') {
        const cisPos = addComplexNodes(
          left,
          'Co',
          [
            { dir: OCTA_DIRS[0], label: 'Cl', highlight: true },
            { dir: OCTA_DIRS[2], label: 'Cl', highlight: true },
            { dir: OCTA_DIRS[1], label: 'NH₃' },
            { dir: OCTA_DIRS[3], label: 'NH₃' },
            { dir: OCTA_DIRS[4], label: 'NH₃' },
            { dir: OCTA_DIRS[5], label: 'NH₃' },
          ],
          1.55,
          isDark,
          st.profile,
        )
        addHighlightLink(left, cisPos[0], cisPos[1], isDark)

        const transPos = addComplexNodes(
          right,
          'Co',
          [
            { dir: OCTA_DIRS[2], label: 'Cl', highlight: true },
            { dir: OCTA_DIRS[3], label: 'Cl', highlight: true },
            { dir: OCTA_DIRS[0], label: 'NH₃' },
            { dir: OCTA_DIRS[1], label: 'NH₃' },
            { dir: OCTA_DIRS[4], label: 'NH₃' },
            { dir: OCTA_DIRS[5], label: 'NH₃' },
          ],
          1.55,
          isDark,
          st.profile,
        )
        addHighlightLink(right, transPos[0], transPos[1], isDark)
      } else if (isomerSpec.id === 'co_fac_mer') {
        const facPos = addComplexNodes(
          left,
          'Co',
          [
            { dir: OCTA_DIRS[0], label: 'Cl', highlight: true },
            { dir: OCTA_DIRS[2], label: 'Cl', highlight: true },
            { dir: OCTA_DIRS[4], label: 'Cl', highlight: true },
            { dir: OCTA_DIRS[1], label: 'NH₃' },
            { dir: OCTA_DIRS[3], label: 'NH₃' },
            { dir: OCTA_DIRS[5], label: 'NH₃' },
          ],
          1.55,
          isDark,
          st.profile,
        )
        addHighlightTriangle(left, facPos[0], facPos[1], facPos[2], isDark)

        const merPos = addComplexNodes(
          right,
          'Co',
          [
            { dir: OCTA_DIRS[2], label: 'Cl', highlight: true },
            { dir: OCTA_DIRS[0], label: 'Cl', highlight: true },
            { dir: OCTA_DIRS[3], label: 'Cl', highlight: true },
            { dir: OCTA_DIRS[1], label: 'NH₃' },
            { dir: OCTA_DIRS[4], label: 'NH₃' },
            { dir: OCTA_DIRS[5], label: 'NH₃' },
          ],
          1.55,
          isDark,
          st.profile,
        )
        addHighlightTriangle(right, merPos[0], merPos[1], merPos[2], isDark)
      } else {
        // Optical [Co(en)3]3+ with frosted mirror plane
        left.add(buildEn3Complex(false, isDark, st.profile))
        right.add(buildEn3Complex(true, isDark, st.profile))

        const mirrorGeo = new THREE.PlaneGeometry(3.4, 3.8)
        const mirrorMat = createFrostedOrbitalMaterial(isDark ? '#AAB7AE' : '#6F8078', 0.22)
        mirrorMat.side = THREE.DoubleSide
        const mirror = new THREE.Mesh(mirrorGeo, mirrorMat)
        mirror.rotation.y = Math.PI / 2
        mirror.position.set(0, 0.2, 0)
        st.contentGroup.add(mirror)
        const mLbl = createLabelSprite(
          'Mirror',
          isDark ? '#AAB7AE' : '#434D48',
          0.46,
          isDark ? '#19221E' : '#FFFFFF',
          isDark ? '#344139' : '#D5DFD9',
          50,
        )
        mLbl.position.set(0, 2.3, 0)
        st.contentGroup.add(mLbl)
      }

      addCaption(left, isomerSpec.leftLabel, -2.05, isDark)
      addCaption(right, isomerSpec.rightLabel, -2.05, isDark)
      st.contentGroup.add(left, right)
    }

    fitCamera(true)
  }, [tab, geometrySpec, isomerSpec, isDark, webglOk])

  useEffect(() => {
    if (resetTrigger === 0) return
    fitCamera(false)
  }, [resetTrigger])

  useEffect(() => {
    const st = stateRef.current
    if (st.controls) st.controls.autoRotate = autoRotate
  }, [autoRotate, webglOk])

  if (!webglOk) {
    return (
      <div
        role="status"
        className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-[#D5DFD9] bg-[#F3F7F4] p-6 text-center dark:border-[#344139] dark:bg-[#141C18]"
      >
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          3D view is unavailable on this browser
        </p>
        <p className="mt-1.5 max-w-sm text-xs text-[#434D48] dark:text-[#AAB7AE]">
          WebGL could not be initialized. You can still review coordination
          number, oxidation state, and isomer details in the panel.
        </p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label={`3D coordination compound viewer`}
    />
  )
}
