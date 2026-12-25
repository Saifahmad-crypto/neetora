import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  OPTICAL_GROUPS,
  type IsomerTab,
} from '../../data/chemistry/isomerismData'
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

interface IsomerismCanvasProps {
  tab: IsomerTab
  /** 0..90 degrees attempt to rotate the C=C double bond (geometrical mode) */
  twistDeg: number
  /** When true, slides both enantiomers together to test superimposition (optical mode) */
  overlay: boolean
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.35
const DEFAULT_CAM_DIR_GEO = new THREE.Vector3(0.18, 0.34, 0.92).normalize()
const DEFAULT_CAM_DIR_OPT = new THREE.Vector3(0.28, 0.3, 0.91).normalize()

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
  scale = 0.62,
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

function disposeGroup(group: THREE.Group) {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) obj.geometry?.dispose()
    if (obj instanceof THREE.Sprite) {
      obj.material.map?.dispose()
      obj.material.dispose()
    }
    if (obj instanceof THREE.Mesh && obj.material instanceof THREE.Material) {
      obj.material.dispose()
    }
  })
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

function buildAlkeneMolecule(
  variant: 'cis' | 'trans',
  isDark: boolean,
  profile: StudioProfile,
): {
  group: THREE.Group
  rightHalf: THREE.Group
  piCloudMat: THREE.MeshPhysicalMaterial
  piCloudGroup: THREE.Group
} {
  const group = new THREE.Group()
  const cMat = createAtomMaterial(isDark ? '#20A889' : '#087F70')
  const hMat = createAtomMaterial(isDark ? '#E8EEEC' : '#F8FAF8')
  const ch3Mat = createAtomMaterial(isDark ? '#7490A8' : '#5B758C')
  const bondMat = createBondMaterial(isDark ? '#697871' : '#8A9690')
  const collarMat = createBrushedMetalMaterial(isDark ? '#5A6B64' : '#3C4A44')
  const piCloudMat = createFrostedOrbitalMaterial(isDark ? '#20A889' : '#087F70', 0.42)

  const cGeo = new THREE.SphereGeometry(0.4, profile.sphereSegW, profile.sphereSegH)
  const ch3Geo = new THREE.SphereGeometry(0.44, profile.sphereSegW, profile.sphereSegH)
  const hGeo = new THREE.SphereGeometry(0.28, profile.sphereSegW, profile.sphereSegH)
  const radialSegs = profile.lowEnd ? 14 : 20

  const cLeft = new THREE.Vector3(-0.92, 0, 0)
  const cRight = new THREE.Vector3(0.92, 0, 0)

  // Left half (fixed)
  const leftC = new THREE.Mesh(cGeo, cMat)
  leftC.position.copy(cLeft)
  group.add(leftC)
  const leftCLbl = createLabelSprite('C', isDark ? '#111815' : '#FFFFFF', 0.46)
  leftCLbl.position.copy(cLeft)
  group.add(leftCLbl)

  const leftTopPos = new THREE.Vector3(-1.56, 1.05, 0)
  const leftBotPos = new THREE.Vector3(-1.56, -1.05, 0)

  // CH3 always on top-left
  const leftCh3 = new THREE.Mesh(ch3Geo, ch3Mat)
  leftCh3.position.copy(leftTopPos)
  group.add(leftCh3)
  group.add(createCylinderBetween(cLeft, leftTopPos, 0.08, bondMat, radialSegs))
  const lTopLbl = createLabelSprite('CH₃', '#F1F5F2', 0.42)
  lTopLbl.position.copy(leftTopPos)
  group.add(lTopLbl)

  // H on bottom-left
  const leftH = new THREE.Mesh(hGeo, hMat)
  leftH.position.copy(leftBotPos)
  group.add(leftH)
  group.add(createCylinderBetween(cLeft, leftBotPos, 0.07, bondMat, radialSegs))
  const lBotLbl = createLabelSprite('H', '#171B1A', 0.36)
  lBotLbl.position.copy(leftBotPos)
  group.add(lBotLbl)

  // Central sigma bond + brushed collars
  group.add(createCylinderBetween(cLeft, cRight, 0.09, bondMat, radialSegs))
  const collarGeo = new THREE.CylinderGeometry(0.13, 0.12, 0.075, radialSegs)
  const colA = new THREE.Mesh(collarGeo, collarMat)
  colA.rotation.z = Math.PI / 2
  colA.position.set(-0.5, 0, 0)
  const colB = new THREE.Mesh(collarGeo, collarMat)
  colB.rotation.z = Math.PI / 2
  colB.position.set(0.5, 0, 0)
  group.add(colA, colB)

  // Right half (rotates about X-axis when trying to twist C=C)
  const rightHalf = new THREE.Group()
  rightHalf.position.copy(cRight)
  const rightC = new THREE.Mesh(cGeo, cMat)
  rightHalf.add(rightC)
  const rightCLbl = createLabelSprite('C', isDark ? '#111815' : '#FFFFFF', 0.46)
  rightHalf.add(rightCLbl)

  const topIsCh3 = variant === 'cis'
  const rTopLocal = new THREE.Vector3(0.64, 1.05, 0)
  const rBotLocal = new THREE.Vector3(0.64, -1.05, 0)

  const rTopMesh = new THREE.Mesh(topIsCh3 ? ch3Geo : hGeo, topIsCh3 ? ch3Mat : hMat)
  rTopMesh.position.copy(rTopLocal)
  rightHalf.add(rTopMesh)
  rightHalf.add(createCylinderBetween(new THREE.Vector3(0, 0, 0), rTopLocal, topIsCh3 ? 0.08 : 0.07, bondMat, radialSegs))
  const rTopLbl = createLabelSprite(topIsCh3 ? 'CH₃' : 'H', topIsCh3 ? '#F1F5F2' : '#171B1A', topIsCh3 ? 0.42 : 0.36)
  rTopLbl.position.copy(rTopLocal)
  rightHalf.add(rTopLbl)

  const rBotMesh = new THREE.Mesh(topIsCh3 ? hGeo : ch3Geo, topIsCh3 ? hMat : ch3Mat)
  rBotMesh.position.copy(rBotLocal)
  rightHalf.add(rBotMesh)
  rightHalf.add(createCylinderBetween(new THREE.Vector3(0, 0, 0), rBotLocal, topIsCh3 ? 0.07 : 0.08, bondMat, radialSegs))
  const rBotLbl = createLabelSprite(topIsCh3 ? 'H' : 'CH₃', topIsCh3 ? '#171B1A' : '#F1F5F2', topIsCh3 ? 0.36 : 0.42)
  rBotLbl.position.copy(rBotLocal)
  rightHalf.add(rBotLbl)

  group.add(rightHalf)

  // Pi overlap ribbons (above/below along Z-axis so visible clearly from front)
  const piCloudGroup = new THREE.Group()
  const topCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.88, 0, 0.56),
    new THREE.Vector3(0, 0, 0.72),
    new THREE.Vector3(0.88, 0, 0.56),
  )
  const botCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.88, 0, -0.56),
    new THREE.Vector3(0, 0, -0.72),
    new THREE.Vector3(0.88, 0, -0.56),
  )
  piCloudGroup.add(
    new THREE.Mesh(new THREE.TubeGeometry(topCurve, 18, 0.11, 12, false), piCloudMat),
    new THREE.Mesh(new THREE.TubeGeometry(botCurve, 18, 0.11, 12, false), piCloudMat),
  )
  group.add(piCloudGroup)

  // Title caption sprite below each isomer
  const caption = createLabelSprite(
    variant === 'cis' ? 'cis' : 'trans',
    isDark ? '#2BC29F' : '#087F70',
    0.58,
    isDark ? '#19221E' : '#FFFFFF',
    isDark ? '#344139' : '#D5DFD9',
    56,
  )
  caption.position.set(0, -1.78, 0)
  group.add(caption)

  return { group, rightHalf, piCloudMat, piCloudGroup }
}

function buildOpticalMolecule(
  mirrored: boolean,
  isDark: boolean,
  profile: StudioProfile,
): {
  group: THREE.Group
  mismatchRings: THREE.Mesh[]
} {
  const group = new THREE.Group()
  // Highlighted chiral carbon C* (warm matte amber/ochre)
  const chiralMat = createAtomMaterial(isDark ? '#D49A6A' : '#C48A5A')
  const bondMat = createBondMaterial(isDark ? '#697871' : '#8A9690')
  const collarMat = createBrushedMetalMaterial(isDark ? '#5A6B64' : '#3C4A44')
  const radialSegs = profile.lowEnd ? 14 : 20

  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, profile.sphereSegW, profile.sphereSegH),
    chiralMat,
  )
  group.add(center)
  const cStarLbl = createLabelSprite('C*', '#171B1A', 0.5)
  group.add(cStarLbl)

  const mismatchRings: THREE.Mesh[] = []
  const ringMat = new THREE.MeshBasicMaterial({
    color: isDark ? 0xef7777 : 0xc04a42,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  })

  OPTICAL_GROUPS.forEach((g) => {
    const dir = new THREE.Vector3(
      mirrored ? -g.dir[0] : g.dir[0],
      g.dir[1],
      g.dir[2],
    ).normalize()
    const pos = dir.clone().multiplyScalar(g.bondLen)
    const mat = createAtomMaterial(isDark ? g.colorDark : g.colorLight)

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(g.radius, profile.sphereSegW, profile.sphereSegH),
      mat,
    )
    sphere.position.copy(pos)
    group.add(sphere)

    group.add(createCylinderBetween(new THREE.Vector3(0, 0, 0), pos, 0.08, bondMat, radialSegs))
    const colGeo = new THREE.CylinderGeometry(0.125, 0.115, 0.075, radialSegs)
    const col = new THREE.Mesh(colGeo, collarMat)
    const up = new THREE.Vector3(0, 1, 0)
    col.quaternion.setFromUnitVectors(up, dir)
    col.position.copy(dir).multiplyScalar(0.5)
    group.add(col)

    const textColor = g.id === 'h' ? '#171B1A' : '#F8FAF8'
    const lbl = createLabelSprite(g.label, textColor, g.id === 'c2h5' ? 0.5 : 0.44)
    lbl.position.copy(pos)
    group.add(lbl)

    // Mismatch highlight ring for CH3 and C2H5 (the two groups that swap sides on overlay!)
    if (g.id === 'ch3' || g.id === 'c2h5') {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(g.radius + 0.08, g.radius + 0.15, 36),
        ringMat,
      )
      ring.position.copy(pos)
      ring.visible = false
      group.add(ring)
      mismatchRings.push(ring)
    }
  })

  return { group, mismatchRings }
}

export function IsomerismCanvas({
  tab,
  twistDeg,
  overlay,
  isDark,
  resetTrigger,
  autoRotate,
}: IsomerismCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGL())
  const latestRef = useRef({ tab, twistDeg, overlay, isDark })
  latestRef.current = { tab, twistDeg, overlay, isDark }

  const stateRef = useRef<{
    scene?: THREE.Scene
    camera?: THREE.PerspectiveCamera
    renderer?: THREE.WebGLRenderer
    controls?: OrbitControls
    contentGroup?: THREE.Group
    floor?: StudioFloorHandle
    profile?: StudioProfile
    targetCamPos?: THREE.Vector3
    cisRef?: ReturnType<typeof buildAlkeneMolecule>
    transRef?: ReturnType<typeof buildAlkeneMolecule>
    optLeft?: ReturnType<typeof buildOpticalMolecule>
    optRight?: ReturnType<typeof buildOpticalMolecule>
    mirrorMesh?: THREE.Mesh
    mirrorLbl?: THREE.Sprite
    currentTwist: number
    currentOverlay: number
  }>({ currentTwist: 0, currentOverlay: 0 })

  const fitCamera = (instant = false) => {
    const st = stateRef.current
    const container = containerRef.current
    if (!st.camera || !st.controls || !container) return
    const w = container.clientWidth || 320
    const h = Math.max(container.clientHeight || 360, 1)
    const aspect = w / h
    const isGeo = latestRef.current.tab === 'geometrical'
    const radius = isGeo ? 4.85 : latestRef.current.overlay ? 2.55 : 4.25
    const vFov = THREE.MathUtils.degToRad(st.camera.fov)
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(aspect, 0.55))
    const half = Math.min(vFov, hFov) / 2
    const dist = THREE.MathUtils.clamp((radius / Math.sin(half)) * 1.18, 5.4, 18.5)
    const dir = isGeo ? DEFAULT_CAM_DIR_GEO : DEFAULT_CAM_DIR_OPT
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

    const floor = createStudioFloor(STUDIO_FLOOR_Y, latestRef.current.isDark, profile, 3.6)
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

    stateRef.current.scene = scene
    stateRef.current.camera = camera
    stateRef.current.renderer = renderer
    stateRef.current.controls = controls
    stateRef.current.contentGroup = contentGroup
    stateRef.current.floor = floor
    stateRef.current.profile = profile

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let rafId = 0
    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const st = stateRef.current
      const alpha = reduceMotion ? 1 : 0.12

      if (st.targetCamPos) {
        camera.position.lerp(st.targetCamPos, alpha)
        controls.target.lerp(new THREE.Vector3(0, 0, 0), alpha)
        if (camera.position.distanceTo(st.targetCamPos) < 0.03) {
          camera.position.copy(st.targetCamPos)
          controls.target.set(0, 0, 0)
          st.targetCamPos = undefined
        }
      }

      // Smoothly twist C=C right half & fade/shift π bond colour to muted terracotta on strain
      const targetTwist = latestRef.current.twistDeg
      st.currentTwist += (targetTwist - st.currentTwist) * alpha
      const strain = Math.min(st.currentTwist / 70, 1)
      ;[st.cisRef, st.transRef].forEach((m) => {
        if (!m) return
        m.rightHalf.rotation.x = THREE.MathUtils.degToRad(st.currentTwist)
        m.piCloudMat.opacity = Math.max(0.08, 0.44 - 0.36 * strain)
        m.piCloudMat.color.lerpColors(
          new THREE.Color(latestRef.current.isDark ? '#20A889' : '#087F70'),
          new THREE.Color(latestRef.current.isDark ? '#EF7777' : '#C04A42'),
          strain,
        )
        m.piCloudGroup.scale.set(1, 1 + 0.18 * strain, 1 + 0.28 * strain)
      })

      // Smoothly slide optical enantiomers together on Overlay
      const targetOv = latestRef.current.overlay ? 1 : 0
      st.currentOverlay += (targetOv - st.currentOverlay) * alpha
      if (st.optLeft && st.optRight) {
        const sep = 2.6 * (1 - st.currentOverlay)
        st.optLeft.group.position.x = -sep
        st.optRight.group.position.x = sep
        const showMismatch = st.currentOverlay > 0.65
        st.optLeft.mismatchRings.forEach((r) => {
          r.visible = showMismatch
          r.lookAt(camera.position)
        })
        st.optRight.mismatchRings.forEach((r) => {
          r.visible = showMismatch
          r.lookAt(camera.position)
        })
      }
      if (st.mirrorMesh) {
        st.mirrorMesh.visible = st.currentOverlay < 0.75
        ;(st.mirrorMesh.material as THREE.MeshPhysicalMaterial).opacity =
          0.22 * (1 - st.currentOverlay)
      }
      if (st.mirrorLbl) {
        st.mirrorLbl.visible = st.currentOverlay < 0.6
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
    st.cisRef = undefined
    st.transRef = undefined
    st.optLeft = undefined
    st.optRight = undefined
    st.mirrorMesh = undefined
    st.mirrorLbl = undefined

    if (tab === 'geometrical') {
      const cis = buildAlkeneMolecule('cis', isDark, st.profile)
      cis.group.position.set(-2.9, 0.25, 0)
      const trans = buildAlkeneMolecule('trans', isDark, st.profile)
      trans.group.position.set(2.9, 0.25, 0)
      st.contentGroup.add(cis.group, trans.group)
      st.cisRef = cis
      st.transRef = trans
    } else {
      const left = buildOpticalMolecule(false, isDark, st.profile)
      left.group.position.set(-2.6, 0.1, 0)
      const right = buildOpticalMolecule(true, isDark, st.profile)
      right.group.position.set(2.6, 0.1, 0)

      // Frosted-glass mirror plane
      const mirrorGeo = new THREE.PlaneGeometry(3.4, 3.8)
      const mirrorMat = createFrostedOrbitalMaterial(isDark ? '#AAB7AE' : '#6F8078', 0.22)
      mirrorMat.side = THREE.DoubleSide
      const mirrorMesh = new THREE.Mesh(mirrorGeo, mirrorMat)
      mirrorMesh.position.set(0, 0.1, 0)
      mirrorMesh.rotation.y = Math.PI / 2

      const mirrorLbl = createLabelSprite(
        'Mirror',
        isDark ? '#AAB7AE' : '#434D48',
        0.5,
        isDark ? '#19221E' : '#FFFFFF',
        isDark ? '#344139' : '#D5DFD9',
        52,
      )
      mirrorLbl.position.set(0, 2.25, 0)

      st.contentGroup.add(left.group, right.group, mirrorMesh, mirrorLbl)
      st.optLeft = left
      st.optRight = right
      st.mirrorMesh = mirrorMesh
      st.mirrorLbl = mirrorLbl
    }

    fitCamera(true)
  }, [tab, isDark, webglOk])

  useEffect(() => {
    if (tab === 'optical') fitCamera(false)
  }, [overlay, tab])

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
          WebGL could not be initialized. You can still compare cis/trans
          but-2-ene and butan-2-ol enantiomers in the info panel.
        </p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label={
        tab === 'geometrical'
          ? '3D cis and trans but-2-ene side by side'
          : '3D butan-2-ol and its mirror image'
      }
    />
  )
}
