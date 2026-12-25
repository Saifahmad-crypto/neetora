import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { OrbitalSpec } from '../../data/chemistry/orbitalsData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createFrostedOrbitalMaterial,
  createStudioEnvironment,
  createStudioFloor,
  createTeardropGeometry,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface OrbitalsCanvasProps {
  orbital: OrbitalSpec
  showNodalPlanes: boolean
  showRadialNodes: boolean
  cutaway: boolean
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.4
const DEFAULT_CAM_DIR = new THREE.Vector3(0.55, 0.42, 0.72).normalize()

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

function createAxisLabel(text: string, fg: string): THREE.Sprite {
  const tex = makeRetinaTextTexture(text, fg, undefined, undefined, 70)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(0.62, 0.31, 1)
  sprite.renderOrder = 14
  return sprite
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

function addAxes(group: THREE.Group, isDark: boolean) {
  const len = 2.55
  const color = isDark ? 0x6f8078 : 0x5d6c65
  const lineMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.72 })

  const axes: Array<[THREE.Vector3, string]> = [
    [new THREE.Vector3(1, 0, 0), 'x'],
    [new THREE.Vector3(0, 1, 0), 'y'],
    [new THREE.Vector3(0, 0, 1), 'z'],
  ]
  const labelFg = isDark ? '#AAB7AE' : '#434D48'

  axes.forEach(([dir, name]) => {
    const start = dir.clone().multiplyScalar(-len)
    const end = dir.clone().multiplyScalar(len)
    const geo = new THREE.BufferGeometry().setFromPoints([start, end])
    group.add(new THREE.Line(geo, lineMat))

    const lbl = createAxisLabel(name, labelFg)
    lbl.position.copy(dir.clone().multiplyScalar(len + 0.3))
    group.add(lbl)
  })
}

function addLobe(
  group: THREE.Group,
  dir: THREE.Vector3,
  mat: THREE.Material,
  length: number,
  maxRadius: number,
  latheSegs: number,
) {
  const geo = createTeardropGeometry(length, maxRadius, latheSegs)
  const mesh = new THREE.Mesh(geo, mat)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())
  mesh.position.copy(dir.clone().normalize().multiplyScalar(0.06))
  group.add(mesh)
}

function addNodalPlane(
  group: THREE.Group,
  normal: THREE.Vector3,
  isDark: boolean,
) {
  const size = 3.9
  const geo = new THREE.PlaneGeometry(size, size)
  const mat = new THREE.MeshBasicMaterial({
    color: isDark ? 0xaab7ae : 0x5c6b64,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: isDark ? 0.16 : 0.13,
    depthWrite: false,
  })
  const plane = new THREE.Mesh(geo, mat)
  plane.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal.clone().normalize())
  group.add(plane)

  const edges = new THREE.EdgesGeometry(geo)
  const borderMat = new THREE.LineBasicMaterial({
    color: isDark ? 0xaab7ae : 0x5c6b64,
    transparent: true,
    opacity: 0.45,
  })
  const wire = new THREE.LineSegments(edges, borderMat)
  wire.quaternion.copy(plane.quaternion)
  group.add(wire)
}

export function OrbitalsCanvas({
  orbital,
  showNodalPlanes,
  showRadialNodes,
  cutaway,
  isDark,
  resetTrigger,
  autoRotate,
}: OrbitalsCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGL())
  const latestRef = useRef({ isDark })
  latestRef.current = { isDark }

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
    const radius = 2.95
    const vFov = THREE.MathUtils.degToRad(st.camera.fov)
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(aspect, 0.55))
    const half = Math.min(vFov, hFov) / 2
    const dist = THREE.MathUtils.clamp((radius / Math.sin(half)) * 1.15, 5.2, 15.5)
    const nextPos = DEFAULT_CAM_DIR.clone().multiplyScalar(dist)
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

    const contentGroup = new THREE.Group()
    scene.add(contentGroup)

    stateRef.current = { scene, camera, renderer, controls, contentGroup, floor, profile }
    fitCamera(true)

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

    const profile = st.profile
    applyStudioDepthFog(st.scene, isDark, profile)
    st.floor?.updateTheme(isDark)

    disposeGroup(st.contentGroup)
    st.contentGroup.clear()

    // Coordinate axes
    addAxes(st.contentGroup, isDark)

    // Two muted phase colours (+ teal, - terracotta)
    const posMat = createFrostedOrbitalMaterial(isDark ? '#20A889' : '#087F70', 0.68)
    const negMat = createFrostedOrbitalMaterial(isDark ? '#C98367' : '#B86F52', 0.68)
    posMat.side = THREE.DoubleSide
    negMat.side = THREE.DoubleSide

    const id = orbital.id
    if (id === '1s') {
      st.contentGroup.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(1.45, profile.sphereSegW, profile.sphereSegH),
          posMat,
        ),
      )
    } else if (id === '2s') {
      const outerOpacity = cutaway ? 0.52 : 0.65
      posMat.opacity = outerOpacity
      const outerPhi = cutaway ? Math.PI * 1.42 : Math.PI * 2
      const outerGeo = new THREE.SphereGeometry(
        1.78,
        profile.sphereSegW,
        profile.sphereSegH,
        0,
        outerPhi,
      )
      const outerMesh = new THREE.Mesh(outerGeo, posMat)
      st.contentGroup.add(outerMesh)

      // Inner opposite-phase core (visible clearly in cutaway!)
      const innerGeo = new THREE.SphereGeometry(0.66, profile.sphereSegW, profile.sphereSegH)
      st.contentGroup.add(new THREE.Mesh(innerGeo, negMat))

      if (showRadialNodes) {
        const nodePhi = cutaway ? Math.PI * 1.42 : Math.PI * 2
        const nodeGeo = new THREE.SphereGeometry(
          1.12,
          profile.lowEnd ? 20 : 32,
          profile.lowEnd ? 14 : 24,
          0,
          nodePhi,
        )
        const nodeMat = new THREE.MeshBasicMaterial({
          color: isDark ? 0xaab7ae : 0x5c6b64,
          wireframe: true,
          transparent: true,
          opacity: 0.32,
        })
        st.contentGroup.add(new THREE.Mesh(nodeGeo, nodeMat))
      }
    } else if (id === '2px' || id === '2py' || id === '2pz') {
      const ax =
        id === '2px'
          ? new THREE.Vector3(1, 0, 0)
          : id === '2py'
            ? new THREE.Vector3(0, 1, 0)
            : new THREE.Vector3(0, 0, 1)
      addLobe(st.contentGroup, ax, posMat, 1.95, 0.72, profile.latheSegs)
      addLobe(st.contentGroup, ax.clone().negate(), negMat, 1.95, 0.72, profile.latheSegs)

      if (showNodalPlanes) {
        addNodalPlane(st.contentGroup, ax, isDark)
      }
    } else if (id === '3dxy' || id === '3dyz' || id === '3dxz' || id === '3dx2y2') {
      const dirs: Array<{ v: THREE.Vector3; pos: boolean }> =
        id === '3dxy'
          ? [
              { v: new THREE.Vector3(1, 1, 0), pos: true },
              { v: new THREE.Vector3(-1, -1, 0), pos: true },
              { v: new THREE.Vector3(-1, 1, 0), pos: false },
              { v: new THREE.Vector3(1, -1, 0), pos: false },
            ]
          : id === '3dyz'
            ? [
                { v: new THREE.Vector3(0, 1, 1), pos: true },
                { v: new THREE.Vector3(0, -1, -1), pos: true },
                { v: new THREE.Vector3(0, -1, 1), pos: false },
                { v: new THREE.Vector3(0, 1, -1), pos: false },
              ]
            : id === '3dxz'
              ? [
                  { v: new THREE.Vector3(1, 0, 1), pos: true },
                  { v: new THREE.Vector3(-1, 0, -1), pos: true },
                  { v: new THREE.Vector3(-1, 0, 1), pos: false },
                  { v: new THREE.Vector3(1, 0, -1), pos: false },
                ]
              : [
                  { v: new THREE.Vector3(1, 0, 0), pos: true },
                  { v: new THREE.Vector3(-1, 0, 0), pos: true },
                  { v: new THREE.Vector3(0, 1, 0), pos: false },
                  { v: new THREE.Vector3(0, -1, 0), pos: false },
                ]

      dirs.forEach(({ v, pos }) => {
        addLobe(st.contentGroup!, v, pos ? posMat : negMat, 1.92, 0.56, profile.latheSegs)
      })

      if (showNodalPlanes) {
        if (id === '3dxy') {
          addNodalPlane(st.contentGroup, new THREE.Vector3(1, 0, 0), isDark)
          addNodalPlane(st.contentGroup, new THREE.Vector3(0, 1, 0), isDark)
        } else if (id === '3dyz') {
          addNodalPlane(st.contentGroup, new THREE.Vector3(0, 1, 0), isDark)
          addNodalPlane(st.contentGroup, new THREE.Vector3(0, 0, 1), isDark)
        } else if (id === '3dxz') {
          addNodalPlane(st.contentGroup, new THREE.Vector3(1, 0, 0), isDark)
          addNodalPlane(st.contentGroup, new THREE.Vector3(0, 0, 1), isDark)
        } else {
          addNodalPlane(st.contentGroup, new THREE.Vector3(1, 1, 0), isDark)
          addNodalPlane(st.contentGroup, new THREE.Vector3(1, -1, 0), isDark)
        }
      }
    } else if (id === '3dz2') {
      const zAxis = new THREE.Vector3(0, 0, 1)
      addLobe(st.contentGroup, zAxis, posMat, 1.98, 0.62, profile.latheSegs)
      addLobe(st.contentGroup, zAxis.clone().negate(), posMat, 1.98, 0.62, profile.latheSegs)

      // Torus belt in the xy-plane (opposite phase)
      const torusGeo = new THREE.TorusGeometry(0.95, 0.28, profile.lowEnd ? 14 : 24, profile.lowEnd ? 28 : 48)
      const torus = new THREE.Mesh(torusGeo, negMat)
      st.contentGroup.add(torus)

      if (showNodalPlanes) {
        // Two conical nodal surfaces around ±z (magic angle ~54.7°)
        const coneMat = new THREE.MeshBasicMaterial({
          color: isDark ? 0xaab7ae : 0x5c6b64,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: isDark ? 0.14 : 0.12,
          depthWrite: false,
        })
        const coneGeo = new THREE.ConeGeometry(1.75, 1.24, 32, 1, true)
        const c1 = new THREE.Mesh(coneGeo, coneMat)
        c1.rotation.x = Math.PI / 2
        c1.position.set(0, 0, 0.62)
        const c2 = new THREE.Mesh(coneGeo, coneMat)
        c2.rotation.x = -Math.PI / 2
        c2.position.set(0, 0, -0.62)
        st.contentGroup.add(c1, c2)
      }
    }

    fitCamera(false)
  }, [orbital, showNodalPlanes, showRadialNodes, cutaway, isDark, webglOk])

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
          WebGL could not be initialized. You can still inspect quantum numbers
          and nodal counts for {orbital.label}.
        </p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label={`3D boundary surface of ${orbital.label} orbital`}
    />
  )
}
