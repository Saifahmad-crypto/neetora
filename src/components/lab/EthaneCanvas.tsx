import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { EthaneView } from '../../data/chemistry/ethaneData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
  createBondMaterial,
  createBrushedMetalMaterial,
  createStudioEnvironment,
  createStudioFloor,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface EthaneCanvasProps {
  dihedralDeg: number
  viewPreset: EthaneView
  viewTrigger: number
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.35
const CC_HALF = 0.92
const CH_RAD = 1.38
const CH_Z_OFF = 0.48
const SAWHORSE_DIR = new THREE.Vector3(0.56, 0.36, 0.74).normalize()
const NEWMAN_DIR = new THREE.Vector3(0, 0.01, 1).normalize()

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

function createSymbolSprite(text: string, fg: string, scale = 0.44): THREE.Sprite {
  const tex = makeRetinaTextTexture(text, fg)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(scale * 1.4, scale * 0.7, 1)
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
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.clone().normalize())
  mesh.position.copy(a).addScaledVector(diff, 0.5)
  return mesh
}

function buildMethylGroup(
  zOutSign: 1 | -1,
  cMat: THREE.Material,
  hMat: THREE.Material,
  bondMat: THREE.Material,
  collarMat: THREE.Material,
  cTextColor: string,
  profile: StudioProfile,
): THREE.Group {
  const group = new THREE.Group()
  const radialSegs = profile.lowEnd ? 14 : 20

  const cMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, profile.sphereSegW, profile.sphereSegH),
    cMat,
  )
  group.add(cMesh)
  const cLbl = createSymbolSprite('C', cTextColor, 0.46)
  group.add(cLbl)

  const hGeo = new THREE.SphereGeometry(0.28, profile.sphereSegW, profile.sphereSegH)
  const colGeo = new THREE.CylinderGeometry(0.115, 0.105, 0.07, radialSegs)

  for (let i = 0; i < 3; i++) {
    const angle = Math.PI / 2 + (i * 2 * Math.PI) / 3
    const pos = new THREE.Vector3(
      Math.cos(angle) * CH_RAD,
      Math.sin(angle) * CH_RAD,
      zOutSign * CH_Z_OFF,
    )
    const hMesh = new THREE.Mesh(hGeo, hMat)
    hMesh.position.copy(pos)
    group.add(hMesh)
    group.add(createCylinderBetween(new THREE.Vector3(0, 0, 0), pos, 0.075, bondMat, radialSegs))

    const dir = pos.clone().normalize()
    const col = new THREE.Mesh(colGeo, collarMat)
    col.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
    col.position.copy(dir).multiplyScalar(0.44)
    group.add(col)

    const hLbl = createSymbolSprite('H', '#171B1A', 0.36)
    hLbl.position.copy(pos)
    group.add(hLbl)
  }

  return group
}

export function EthaneCanvas({
  dihedralDeg,
  viewPreset,
  viewTrigger,
  isDark,
  resetTrigger,
  autoRotate,
}: EthaneCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGL())
  const latestRef = useRef({ dihedralDeg, viewPreset, isDark })
  latestRef.current = { dihedralDeg, viewPreset, isDark }

  const stateRef = useRef<{
    scene?: THREE.Scene
    camera?: THREE.PerspectiveCamera
    renderer?: THREE.WebGLRenderer
    controls?: OrbitControls
    floor?: StudioFloorHandle
    profile?: StudioProfile
    rearGroup?: THREE.Group
    newmanDisc?: THREE.Mesh
    cMat?: THREE.MeshPhysicalMaterial
    hMat?: THREE.MeshPhysicalMaterial
    frontBondMat?: THREE.MeshPhysicalMaterial
    rearBondMat?: THREE.MeshPhysicalMaterial
    collarMat?: THREE.MeshPhysicalMaterial
    newmanMat?: THREE.MeshBasicMaterial
    targetCamPos?: THREE.Vector3
    currentDeg: number
  }>({ currentDeg: 0 })

  const moveCameraToView = (view: EthaneView, instant = false) => {
    const st = stateRef.current
    const container = containerRef.current
    if (!st.camera || !st.controls || !container) return
    const w = container.clientWidth || 320
    const h = Math.max(container.clientHeight || 360, 1)
    const aspect = w / h
    const radius = 2.6
    const vFov = THREE.MathUtils.degToRad(st.camera.fov)
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(aspect, 0.55))
    const half = Math.min(vFov, hFov) / 2
    const dist = THREE.MathUtils.clamp((radius / Math.sin(half)) * 1.18, 5.2, 15.5)
    const dir = view === 'newman' ? NEWMAN_DIR : SAWHORSE_DIR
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

    const floor = createStudioFloor(STUDIO_FLOOR_Y, latestRef.current.isDark, profile, 2.55)
    scene.add(floor.group)

    const camera = new THREE.PerspectiveCamera(38, w0 / h0, 0.1, 60)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.065
    controls.enablePan = false
    controls.autoRotate = false
    controls.autoRotateSpeed = 1.0
    controls.minDistance = 3.5
    controls.maxDistance = 18
    controls.rotateSpeed = 0.72
    controls.zoomSpeed = 0.85

    const cMat = createAtomMaterial(latestRef.current.isDark ? '#20A889' : '#087F70')
    const hMat = createAtomMaterial(latestRef.current.isDark ? '#E8EEEC' : '#F8FAF8')
    const frontBondMat = createBondMaterial(latestRef.current.isDark ? '#709188' : '#4E6E66')
    const rearBondMat = createBondMaterial(latestRef.current.isDark ? '#C98367' : '#B86F52')
    const collarMat = createBrushedMetalMaterial(latestRef.current.isDark ? '#5A6B64' : '#3C4A44')
    const cText = latestRef.current.isDark ? '#111815' : '#FFFFFF'

    // C-C backbone along Z-axis
    const ccBond = createCylinderBetween(
      new THREE.Vector3(0, 0, -CC_HALF),
      new THREE.Vector3(0, 0, CC_HALF),
      0.095,
      frontBondMat,
      profile.lowEnd ? 14 : 22,
    )
    scene.add(ccBond)

    const frontGroup = buildMethylGroup(1, cMat, hMat, frontBondMat, collarMat, cText, profile)
    frontGroup.position.z = CC_HALF
    scene.add(frontGroup)

    const rearGroup = buildMethylGroup(-1, cMat, hMat, rearBondMat, collarMat, cText, profile)
    rearGroup.position.z = -CC_HALF
    scene.add(rearGroup)

    // Subtle Newman reference circle behind the front carbon
    const newmanGeo = new THREE.RingGeometry(0.9, 0.94, 64)
    const newmanMat = new THREE.MeshBasicMaterial({
      color: latestRef.current.isDark ? 0xaab7ae : 0x434d48,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    })
    const newmanDisc = new THREE.Mesh(newmanGeo, newmanMat)
    newmanDisc.position.z = 0
    newmanDisc.visible = latestRef.current.viewPreset === 'newman'
    scene.add(newmanDisc)

    stateRef.current = {
      scene,
      camera,
      renderer,
      controls,
      floor,
      profile,
      rearGroup,
      newmanDisc,
      cMat,
      hMat,
      frontBondMat,
      rearBondMat,
      collarMat,
      newmanMat,
      currentDeg: latestRef.current.dihedralDeg,
    }

    moveCameraToView(latestRef.current.viewPreset, true)

    let rafId = 0
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const st = stateRef.current
      const alpha = reduceMotion ? 1 : 0.14

      st.currentDeg += (latestRef.current.dihedralDeg - st.currentDeg) * alpha
      if (st.rearGroup) {
        st.rearGroup.rotation.z = THREE.MathUtils.degToRad(-st.currentDeg)
      }
      if (st.newmanDisc) {
        st.newmanDisc.visible = latestRef.current.viewPreset === 'newman'
      }

      if (st.targetCamPos) {
        camera.position.lerp(st.targetCamPos, alpha)
        controls.target.lerp(new THREE.Vector3(0, 0, 0), alpha)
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
      moveCameraToView(latestRef.current.viewPreset, true)
    })
    resizeObserver.observe(container)

    return () => {
      window.cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      controls.removeEventListener('start', onControlStart)
      controls.dispose()
      floor.dispose()
      envTex.dispose()
      newmanGeo.dispose()
      newmanMat.dispose()
      cMat.dispose()
      hMat.dispose()
      frontBondMat.dispose()
      rearBondMat.dispose()
      collarMat.dispose()
      renderer.dispose()
    }
  }, [webglOk])

  useEffect(() => {
    const st = stateRef.current
    if (!st.scene || !st.profile) return
    applyStudioDepthFog(st.scene, isDark, st.profile)
    st.floor?.updateTheme(isDark)
    st.cMat?.color.set(isDark ? '#20A889' : '#087F70')
    st.hMat?.color.set(isDark ? '#E8EEEC' : '#F8FAF8')
    st.frontBondMat?.color.set(isDark ? '#709188' : '#4E6E66')
    st.rearBondMat?.color.set(isDark ? '#C98367' : '#B86F52')
    st.collarMat?.color.set(isDark ? '#5A6B64' : '#3C4A44')
    st.newmanMat?.color.set(isDark ? '#AAB7AE' : '#434D48')
  }, [isDark, webglOk])

  useEffect(() => {
    if (viewTrigger === 0) return
    moveCameraToView(viewPreset, false)
  }, [viewPreset, viewTrigger])

  useEffect(() => {
    if (resetTrigger === 0) return
    moveCameraToView(viewPreset, false)
  }, [resetTrigger, viewPreset])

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
          WebGL could not be initialized. You can still use the dihedral angle
          slider and live energy graph in the panel.
        </p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label={`3D ethane ${viewPreset} view at ${Math.round(dihedralDeg)} degrees`}
    />
  )
}
