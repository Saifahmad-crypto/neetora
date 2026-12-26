import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { getEasReaction, type EasReactionId } from '../../data/chemistry/benzeneSubData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
  createBondMaterial,
  createFrostedOrbitalMaterial,
  createStudioEnvironment,
  createStudioFloor,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface BenzeneSubCanvasProps {
  reactionId: EasReactionId
  step: number // 0, 1, or 2
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.25
const DEFAULT_CAM_DIR = new THREE.Vector3(0.24, 0.36, 0.9).normalize()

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
  scale = 0.36,
  bg?: string,
  border?: string,
  fontSize = 46,
): THREE.Sprite {
  const tex = makeRetinaTextTexture(text, fg, bg, border, fontSize)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const sp = new THREE.Sprite(mat)
  sp.scale.set(scale * 1.65, scale * 0.82, 1)
  sp.renderOrder = 14
  return sp
}

function addBond(group: THREE.Group, a: THREE.Vector3, b: THREE.Vector3, radius: number, mat: THREE.Material) {
  const diff = new THREE.Vector3().subVectors(b, a)
  const len = Math.max(diff.length(), 0.02)
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 14), mat)
  mesh.position.copy(a).addScaledVector(diff, 0.5)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize())
  group.add(mesh)
}

function addCurvedArrow(
  group: THREE.Group,
  start: THREE.Vector3,
  control: THREE.Vector3,
  end: THREE.Vector3,
  color: string | number,
) {
  const curve = new THREE.QuadraticBezierCurve3(start, control, end)
  const mat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.36,
    metalness: 0.08,
    transparent: true,
    opacity: 0.92,
  })
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.036, 10, false), mat))
  const tipDir = curve.getTangent(1).normalize()
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 14), mat)
  cone.position.copy(end)
  cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tipDir)
  group.add(cone)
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

export function BenzeneSubCanvas({
  reactionId,
  step,
  isDark,
  resetTrigger,
  autoRotate,
}: BenzeneSubCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const propsRef = useRef({ reactionId, step, isDark, autoRotate })
  propsRef.current = { reactionId, step, isDark, autoRotate }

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
    const { reactionId: rId, step: activeStep, isDark: dark } = propsRef.current
    const { modelGroup, profile } = st
    clearGroup(modelGroup)

    const rxn = getEasReaction(rId)
    const fgText = dark ? '#F1F5F2' : '#171B1A'
    const bgBadge = dark ? 'rgba(20, 28, 24, 0.90)' : 'rgba(255, 255, 255, 0.94)'
    const borderBadge = dark ? '#344139' : '#C8D6CE'
    const teal = dark ? '#20A889' : '#087F70'
    const arrowCol = dark ? '#E09A63' : '#B4652A'
    const eColor = dark ? rxn.eColorDark : rxn.eColorLight

    const cMat = createAtomMaterial(teal)
    const hMat = createAtomMaterial(dark ? '#E8EEEC' : '#F8FAF8')
    const eMat = createAtomMaterial(eColor)
    const bondMat = createBondMaterial(dark ? '#7E8C84' : '#9AA8A0')
    const cloudMat = createFrostedOrbitalMaterial(teal, 0.25)

    // Benzene ring in x-z plane; attack occurs at index 0 (+x)
    const rRing = 1.45
    const cPts: THREE.Vector3[] = []
    const cGeo = new THREE.SphereGeometry(0.25, profile.sphereSegW, profile.sphereSegH)
    const hGeo = new THREE.SphereGeometry(0.16, profile.sphereSegW, profile.sphereSegH)

    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3
      const cp = new THREE.Vector3(Math.cos(ang) * rRing, 0, Math.sin(ang) * rRing)
      cPts.push(cp)
      const cm = new THREE.Mesh(cGeo, cMat)
      cm.position.copy(cp)
      modelGroup.add(cm)

      // Outer H atoms for i = 1..5
      if (i > 0) {
        const hp = cp.clone().multiplyScalar(1.58)
        const hm = new THREE.Mesh(hGeo, hMat)
        hm.position.copy(hp)
        modelGroup.add(hm)
        addBond(modelGroup, cp, hp, 0.048, bondMat)
      }
    }

    for (let i = 0; i < 6; i++) {
      addBond(modelGroup, cPts[i], cPts[(i + 1) % 6], 0.065, bondMat)
    }

    const c0 = cPts[0] // Attack site (+x, 0, 0)

    if (activeStep === 0) {
      // Step 1: Electrophile formation & approach
      const ringCloud = new THREE.Mesh(new THREE.TorusGeometry(rRing, 0.26, 16, 60), cloudMat)
      ringCloud.rotation.x = Math.PI / 2
      ringCloud.position.y = 0.42
      modelGroup.add(ringCloud)

      // H attached planarly to C0
      const h0 = new THREE.Vector3(rRing + 0.85, 0, 0)
      const hm0 = new THREE.Mesh(hGeo, hMat)
      hm0.position.copy(h0)
      modelGroup.add(hm0)
      addBond(modelGroup, c0, h0, 0.048, bondMat)
      modelGroup.add(Object.assign(makeSprite('H', '#171B1A', 0.24), { position: h0 }))

      // Approaching E+ above C0
      const ePos = new THREE.Vector3(rRing + 0.35, 1.55, 0)
      const eMesh = new THREE.Mesh(new THREE.SphereGeometry(0.32, profile.sphereSegW, profile.sphereSegH), eMat)
      eMesh.position.copy(ePos)
      modelGroup.add(eMesh)
      modelGroup.add(Object.assign(makeSprite(`${rxn.electrophileSymbol}⁺`, '#FFFFFF', 0.34), { position: ePos }))

      // Curved arrow from π ring cloud -> E+
      addCurvedArrow(
        modelGroup,
        new THREE.Vector3(rRing - 0.1, 0.56, 0.2),
        new THREE.Vector3(rRing + 0.65, 0.95, 0.25),
        ePos.clone().add(new THREE.Vector3(-0.22, -0.25, 0.08)),
        arrowCol,
      )

      const lbl = makeSprite(`Step 1: ${rxn.electrophile} attacks`, fgText, 0.62, bgBadge, borderBadge, 30)
      lbl.position.set(0, -1.65, 0)
      modelGroup.add(lbl)
    } else if (activeStep === 1) {
      // Step 2: Arenium ion (σ-complex), C0 is tetrahedral (sp3)
      const arcCurve = new THREE.CatmullRomCurve3([cPts[1], cPts[2], cPts[3], cPts[4], cPts[5]])
      const partialCloud = new THREE.Mesh(
        new THREE.TubeGeometry(arcCurve, 36, 0.26, 14, false),
        createFrostedOrbitalMaterial(arrowCol, 0.28),
      )
      partialCloud.position.y = 0.42
      modelGroup.add(partialCloud)

      const plusBadge = makeSprite('δ+ (delocalised)', fgText, 0.54, bgBadge, borderBadge, 34)
      plusBadge.position.set(-0.6, 1.15, 0)
      modelGroup.add(plusBadge)

      // Both E and H on tetrahedral C0
      const ePos = new THREE.Vector3(rRing + 0.72, 0.85, 0)
      const hPos = new THREE.Vector3(rRing + 0.72, -0.78, 0)
      const em = new THREE.Mesh(new THREE.SphereGeometry(0.3, profile.sphereSegW, profile.sphereSegH), eMat)
      em.position.copy(ePos)
      const hm = new THREE.Mesh(hGeo, hMat)
      hm.position.copy(hPos)
      modelGroup.add(em, hm)
      addBond(modelGroup, c0, ePos, 0.06, bondMat)
      addBond(modelGroup, c0, hPos, 0.052, bondMat)
      modelGroup.add(Object.assign(makeSprite(rxn.electrophileSymbol, '#FFFFFF', 0.32), { position: ePos }))
      modelGroup.add(Object.assign(makeSprite('H', '#171B1A', 0.24), { position: hPos }))

      // Curved arrow from C-H bond back into ring (showing upcoming proton loss)
      addCurvedArrow(
        modelGroup,
        new THREE.Vector3(rRing + 0.4, -0.45, 0.2),
        new THREE.Vector3(rRing + 0.1, -0.25, 0.68),
        new THREE.Vector3(rRing - 0.35, 0.15, 0.42),
        arrowCol,
      )

      const baseLbl = makeSprite(rxn.baseSymbol, fgText, 0.42, bgBadge, borderBadge, 38)
      baseLbl.position.set(rRing + 1.55, -1.25, 0)
      modelGroup.add(baseLbl)

      const lbl = makeSprite('Step 2: Arenium Ion (sp³ C₁)', fgText, 0.62, bgBadge, borderBadge, 32)
      lbl.position.set(0, -1.65, 0)
      modelGroup.add(lbl)
    } else {
      // Step 3: Proton lost, aromaticity restored -> substituted benzene product
      const ringCloud = new THREE.Mesh(new THREE.TorusGeometry(rRing, 0.26, 16, 60), cloudMat)
      ringCloud.rotation.x = Math.PI / 2
      ringCloud.position.y = 0.42
      modelGroup.add(ringCloud)

      const ePos = new THREE.Vector3(rRing + 1.05, 0, 0)
      const em = new THREE.Mesh(new THREE.SphereGeometry(0.32, profile.sphereSegW, profile.sphereSegH), eMat)
      em.position.copy(ePos)
      modelGroup.add(em)
      addBond(modelGroup, c0, ePos, 0.062, bondMat)
      modelGroup.add(Object.assign(makeSprite(rxn.electrophileSymbol, '#FFFFFF', 0.34), { position: ePos }))

      const lbl = makeSprite(`Step 3: ${rxn.productLabel} (aromatic)`, fgText, 0.64, bgBadge, borderBadge, 30)
      lbl.position.set(0, -1.65, 0)
      modelGroup.add(lbl)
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
    const scene = new THREE.Scene()
    applyStudioDepthFog(scene, propsRef.current.isDark, profile)

    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(mount.clientWidth, 1) / Math.max(mount.clientHeight, 1),
      0.1,
      100,
    )
    camera.position.set(1.9, 2.9, 7.2)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    configureStudioRenderer(renderer, profile)
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    const envTex = createStudioEnvironment(renderer)
    scene.environment = envTex
    addStudioLighting(scene)

    const floor = createStudioFloor(STUDIO_FLOOR_Y, propsRef.current.isDark, profile, 3.5)
    scene.add(floor.group)

    const modelGroup = new THREE.Group()
    scene.add(modelGroup)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 3.6
    controls.maxDistance = 16
    controls.target.set(0.2, 0, 0)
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
  }, [reactionId, step, isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    st.controls.target.set(0.2, 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, 8.2)
    st.controls.update()
  }, [resetTrigger])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          You can still step through nitration, halogenation, and Friedel–Crafts notes in the panel.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
