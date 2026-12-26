import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
  createFrostedOrbitalMaterial,
  createStudioEnvironment,
  createStudioFloor,
  createTeardropGeometry,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface MoCanvasProps {
  orbitalKind: 'sigma' | 'pi'
  antibonding: boolean
  activeLabel: string
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.25
const DEFAULT_CAM_DIR = new THREE.Vector3(0.24, 0.3, 0.92).normalize()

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

function makeSprite(
  text: string,
  fg: string,
  scale = 0.42,
  bg?: string,
  border?: string,
  fontSize = 48,
): THREE.Sprite {
  const tex = makeRetinaTextTexture(text, fg, bg, border, fontSize)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const sp = new THREE.Sprite(mat)
  sp.scale.set(scale * 1.55, scale * 0.78, 1)
  sp.renderOrder = 14
  return sp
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

export function MoCanvas({
  orbitalKind,
  antibonding,
  activeLabel,
  isDark,
  resetTrigger,
  autoRotate,
}: MoCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const propsRef = useRef({ orbitalKind, antibonding, activeLabel, isDark, autoRotate })
  propsRef.current = { orbitalKind, antibonding, activeLabel, isDark, autoRotate }

  const stateRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    envTex: THREE.Texture
    floor: StudioFloorHandle
    modelGroup: THREE.Group
    profile: StudioProfile
  } | null>(null)

  const rebuildScene = () => {
    const st = stateRef.current
    if (!st) return
    const { orbitalKind: kind, antibonding: isAnti, activeLabel: lbl, isDark: dark } = propsRef.current
    const { modelGroup, profile } = st
    clearGroup(modelGroup)

    const fgText = dark ? '#F1F5F2' : '#171B1A'
    const bgBadge = dark ? 'rgba(20, 28, 24, 0.88)' : 'rgba(255, 255, 255, 0.92)'
    const borderBadge = dark ? '#344139' : '#C8D6CE'
    const plusHex = dark ? '#2E9F87' : '#1C8570'
    const minusHex = dark ? '#C4775A' : '#B56347'

    const nucMat = createAtomMaterial(dark ? '#E8EEEC' : '#171B1A')
    const plusMat = createFrostedOrbitalMaterial(plusHex, 0.36)
    const minusMat = createFrostedOrbitalMaterial(minusHex, 0.36)
    const nodalMat = new THREE.MeshBasicMaterial({
      color: dark ? '#8E9D95' : '#58665E',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    })

    const sep = 1.25
    const nucGeo = new THREE.SphereGeometry(0.18, profile.sphereSegW, profile.sphereSegH)
    const nucL = new THREE.Mesh(nucGeo, nucMat)
    nucL.position.set(-sep, 0, 0)
    const nucR = new THREE.Mesh(nucGeo, nucMat)
    nucR.position.set(sep, 0, 0)
    modelGroup.add(nucL, nucR)

    const lblL = makeSprite('A', fgText, 0.32, bgBadge, borderBadge)
    lblL.position.set(-sep, -0.52, 0)
    const lblR = makeSprite('B', fgText, 0.32, bgBadge, borderBadge)
    lblR.position.set(sep, -0.52, 0)
    modelGroup.add(lblL, lblR)

    // Subtle internuclear axis
    const axisGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-3.0, 0, 0),
      new THREE.Vector3(3.0, 0, 0),
    ])
    modelGroup.add(
      new THREE.Line(
        axisGeo,
        new THREE.LineBasicMaterial({ color: dark ? '#55655C' : '#A9B8B0', transparent: true, opacity: 0.65 }),
      ),
    )

    if (kind === 'sigma') {
      if (!isAnti) {
        // Constructive σ bonding envelope connecting both nuclei
        const env = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.92, sep * 1.9, 16, profile.sphereSegW),
          plusMat,
        )
        env.rotation.z = Math.PI / 2
        modelGroup.add(env)
        modelGroup.add(makeSprite('+', '#FFFFFF', 0.42))
      } else {
        // Destructive σ* antibonding lobes + central nodal plane
        const lobeGeo = createTeardropGeometry(1.55, 0.72, profile.latheSegs)
        const lobeL = new THREE.Mesh(lobeGeo, plusMat)
        lobeL.rotation.z = Math.PI / 2
        lobeL.position.set(-sep + 0.12, 0, 0)
        const lobeR = new THREE.Mesh(lobeGeo, minusMat)
        lobeR.rotation.z = -Math.PI / 2
        lobeR.position.set(sep - 0.12, 0, 0)
        modelGroup.add(lobeL, lobeR)

        const nodePlane = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), nodalMat)
        nodePlane.rotation.y = Math.PI / 2
        modelGroup.add(nodePlane)
        const nLbl = makeSprite('Nodal plane', fgText, 0.46, bgBadge, borderBadge, 36)
        nLbl.position.set(0, 1.5, 0)
        modelGroup.add(nLbl)
      }
    } else {
      if (!isAnti) {
        // Constructive π bonding: top & bottom continuous bridges
        const bridgeGeo = new THREE.CapsuleGeometry(0.54, sep * 1.9, 12, profile.sphereSegW)
        const top = new THREE.Mesh(bridgeGeo, plusMat)
        top.rotation.z = Math.PI / 2
        top.position.set(0, 0.85, 0)
        const bot = new THREE.Mesh(bridgeGeo, minusMat)
        bot.rotation.z = Math.PI / 2
        bot.position.set(0, -0.85, 0)
        modelGroup.add(top, bot)

        const pLbl = makeSprite('+', '#FFFFFF', 0.36)
        pLbl.position.set(0, 0.85, 0)
        const mLbl = makeSprite('−', '#FFFFFF', 0.36)
        mLbl.position.set(0, -0.85, 0)
        modelGroup.add(pLbl, mLbl)
      } else {
        // Destructive π* antibonding: 4 alternating-phase lobes + vertical nodal plane
        const lobeGeo = createTeardropGeometry(1.18, 0.48, profile.latheSegs)
        const lt = new THREE.Mesh(lobeGeo, plusMat)
        lt.position.set(-sep, 0.18, 0)
        lt.rotation.z = 0.25
        const lb = new THREE.Mesh(lobeGeo, minusMat)
        lb.position.set(-sep, -0.18, 0)
        lb.rotation.z = Math.PI - 0.25

        const rt = new THREE.Mesh(lobeGeo, minusMat)
        rt.position.set(sep, 0.18, 0)
        rt.rotation.z = -0.25
        const rb = new THREE.Mesh(lobeGeo, plusMat)
        rb.position.set(sep, -0.18, 0)
        rb.rotation.z = Math.PI + 0.25
        modelGroup.add(lt, lb, rt, rb)

        const nodePlane = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.8), nodalMat)
        nodePlane.rotation.y = Math.PI / 2
        modelGroup.add(nodePlane)
        const nLbl = makeSprite('Nodal plane', fgText, 0.46, bgBadge, borderBadge, 36)
        nLbl.position.set(0, 1.7, 0)
        modelGroup.add(nLbl)
      }
    }

    const titleLbl = makeSprite(
      `${lbl} · ${isAnti ? 'Antibonding' : 'Bonding'}`,
      fgText,
      0.56,
      bgBadge,
      borderBadge,
      38,
    )
    titleLbl.position.set(0, -1.78, 0)
    modelGroup.add(titleLbl)
  }

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    if (!detectWebGL()) {
      setWebglOk(false)
      return
    }

    const profile = detectStudioProfile()
    const scene = new THREE.Scene()
    applyStudioDepthFog(scene, propsRef.current.isDark, profile)

    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(mount.clientWidth, 1) / Math.max(mount.clientHeight, 1),
      0.1,
      100,
    )
    camera.position.set(1.8, 2.2, 7.2)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    configureStudioRenderer(renderer, profile)
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    const envTex = createStudioEnvironment(renderer)
    scene.environment = envTex
    addStudioLighting(scene)

    const floor = createStudioFloor(STUDIO_FLOOR_Y, propsRef.current.isDark, profile, 3.2)
    scene.add(floor.group)

    const modelGroup = new THREE.Group()
    scene.add(modelGroup)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 3.5
    controls.maxDistance = 14
    controls.target.set(0, 0, 0)
    controls.update()

    stateRef.current = { scene, camera, renderer, controls, envTex, floor, modelGroup, profile }
    rebuildScene()

    let rafId = 0
    const animate = () => {
      rafId = requestAnimationFrame(animate)
      controls.autoRotate = propsRef.current.autoRotate
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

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
      ro.disconnect()
      controls.dispose()
      clearGroup(modelGroup)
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
    applyStudioDepthFog(st.scene, isDark, st.profile)
    st.floor.updateTheme(isDark)
    rebuildScene()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orbitalKind, antibonding, activeLabel, isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    st.controls.target.set(0, 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, 7.6)
    st.controls.update()
  }, [resetTrigger])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          You can still step through the MO energy diagram, bond order, and magnetic nature in the panel.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
