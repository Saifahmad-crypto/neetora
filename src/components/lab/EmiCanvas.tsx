import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { EmiTab, GeneratorParams } from '../../data/physics/emiData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
  createBrassMaterial,
  createBrushedMetalMaterial,
  createCopperMaterial,
  createLabPlinth,
  createPaintedMetalMaterial,
  createStudioEnvironment,
  createStudioFloor,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface EmiCanvasProps {
  tab: EmiTab
  // Tab 1 (Faraday / Lenz)
  magnetPole: 'N' | 'S'
  magnetPos: number // -1 (far) .. 1 (inside coil)
  inducedEmf: number // -1 .. 1 normalized for needle deflection
  // Tab 2 (AC Generator)
  genParams: GeneratorParams
  angleDeg: number
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.35
const DEFAULT_CAM_DIR = new THREE.Vector3(0.42, 0.34, 0.84).normalize()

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

function createLabel(text: string, fg: string, bg: string, border: string, scale = 0.56): THREE.Sprite {
  const tex = makeRetinaTextTexture(text, fg, bg, border, 60)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(scale * 1.4, scale * 0.7, 1)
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

export function EmiCanvas({
  tab,
  magnetPole,
  magnetPos,
  inducedEmf,
  angleDeg,
  isDark,
  resetTrigger,
  autoRotate,
}: EmiCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGL())
  const latestRef = useRef({ tab, magnetPos, inducedEmf, angleDeg, isDark })
  latestRef.current = { tab, magnetPos, inducedEmf, angleDeg, isDark }

  const stateRef = useRef<{
    scene?: THREE.Scene
    camera?: THREE.PerspectiveCamera
    renderer?: THREE.WebGLRenderer
    controls?: OrbitControls
    contentGroup?: THREE.Group
    floor?: StudioFloorHandle
    profile?: StudioProfile
    magnetGroup?: THREE.Group
    needlePivot?: THREE.Group
    coilRotor?: THREE.Group
    targetCamPos?: THREE.Vector3
  }>({})

  const fitCamera = (instant = false) => {
    const st = stateRef.current
    const container = containerRef.current
    if (!st.camera || !st.controls || !container) return
    const w = container.clientWidth || 320
    const h = Math.max(container.clientHeight || 360, 1)
    const aspect = w / h
    const radius = latestRef.current.tab === 'faraday' ? 3.35 : 3.55
    const vFov = THREE.MathUtils.degToRad(st.camera.fov)
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(aspect, 0.55))
    const half = Math.min(vFov, hFov) / 2
    const dist = THREE.MathUtils.clamp((radius / Math.sin(half)) * 1.15, 5.5, 16.5)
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

    const floor = createStudioFloor(STUDIO_FLOOR_Y, latestRef.current.isDark, profile, 3.0)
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

    stateRef.current.scene = scene
    stateRef.current.camera = camera
    stateRef.current.renderer = renderer
    stateRef.current.controls = controls
    stateRef.current.contentGroup = contentGroup
    stateRef.current.floor = floor
    stateRef.current.profile = profile

    fitCamera(true)

    let rafId = 0
    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const st = stateRef.current
      const { magnetPos: mp, inducedEmf: emfVal, angleDeg: deg } = latestRef.current

      if (st.magnetGroup) {
        // Move magnet from x = -3.0 (outside) to x = -0.7 (inside coil)
        const targetX = -2.8 + (mp + 1) * 1.05
        st.magnetGroup.position.x += (targetX - st.magnetGroup.position.x) * 0.18
      }
      if (st.needlePivot) {
        const targetRot = -THREE.MathUtils.clamp(emfVal, -1, 1) * 1.1
        st.needlePivot.rotation.z += (targetRot - st.needlePivot.rotation.z) * 0.18
      }
      if (st.coilRotor) {
        // 0° = coil face normal aligned with +X (max flux, zero emf)
        st.coilRotor.rotation.z = THREE.MathUtils.degToRad(deg)
      }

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
    st.magnetGroup = undefined
    st.needlePivot = undefined
    st.coilRotor = undefined

    const copperMat = createCopperMaterial()
    const metalMat = createBrushedMetalMaterial(isDark ? '#5A6B64' : '#3C4A44')
    const bg = isDark ? '#19221E' : '#FFFFFF'
    const border = isDark ? '#344139' : '#D5DFD9'

    if (tab === 'faraday') {
      const brassMat = createBrassMaterial(isDark)
      const nPainted = createPaintedMetalMaterial(isDark ? '#C97A71' : '#B8645B')
      const sPainted = createPaintedMetalMaterial(isDark ? '#7490A8' : '#5B758C')
      // Grounded lab plinth under Faraday coil & galvanometer
      st.contentGroup.add(createLabPlinth(6.2, 2.8, -1.65, isDark))

      // Copper coil on right with cylindrical bobbin stand
      const curvePts: THREE.Vector3[] = []
      const turns = 8
      for (let i = 0; i <= 160; i++) {
        const t = i / 160
        const a = t * turns * Math.PI * 2
        curvePts.push(new THREE.Vector3(0.1 + t * 2.2, Math.cos(a) * 0.92, Math.sin(a) * 0.92))
      }
      const coilGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePts), 140, 0.056, 14, false)
      st.contentGroup.add(new THREE.Mesh(coilGeo, copperMat))

      // Coil stand brackets anchored to plinth
      const standPostGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.85, 20)
      const sL = new THREE.Mesh(standPostGeo, metalMat)
      sL.position.set(0.35, -1.18, 0)
      const sR = new THREE.Mesh(standPostGeo, metalMat)
      sR.position.set(2.05, -1.18, 0)
      st.contentGroup.add(sL, sR)

      // Brass binding posts at front of plinth
      const postGeo = new THREE.CylinderGeometry(0.085, 0.095, 0.18, 24)
      const bp1 = new THREE.Mesh(postGeo, brassMat)
      bp1.position.set(0.35, -1.45, 0.85)
      const bp2 = new THREE.Mesh(postGeo, brassMat)
      bp2.position.set(2.05, -1.45, 0.85)
      st.contentGroup.add(bp1, bp2)

      // Bar magnet on left (flips N/S based on magnetPole)
      const magnetGroup = new THREE.Group()
      magnetGroup.position.set(-2.2, 0, 0)
      const halfGeo = new THREE.BoxGeometry(0.95, 0.56, 0.56)
      const frontIsN = magnetPole === 'N'
      const backHalf = new THREE.Mesh(halfGeo, frontIsN ? sPainted : nPainted)
      backHalf.position.x = -0.475
      const frontHalf = new THREE.Mesh(halfGeo, frontIsN ? nPainted : sPainted)
      frontHalf.position.x = 0.475
      magnetGroup.add(backHalf, frontHalf)

      const backLbl = createLabel(frontIsN ? 'S' : 'N', '#F8FAF8', 'transparent', 'transparent', 0.36)
      backLbl.position.set(-0.475, 0.55, 0)
      const frontLbl = createLabel(frontIsN ? 'N' : 'S', '#F8FAF8', 'transparent', 'transparent', 0.36)
      frontLbl.position.set(0.475, 0.55, 0)
      magnetGroup.add(backLbl, frontLbl)
      st.contentGroup.add(magnetGroup)
      st.magnetGroup = magnetGroup

      // Galvanometer dial mounted above the coil
      const dial = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68, 0.68, 0.14, 36),
        createAtomMaterial(isDark ? '#19221E' : '#F8FAF8'),
      )
      dial.rotation.x = Math.PI / 2
      dial.position.set(1.2, 1.72, 0)
      st.contentGroup.add(dial)

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.05, 16, 40), brassMat)
      rim.position.set(1.2, 1.72, 0.06)
      st.contentGroup.add(rim)

      const needlePivot = new THREE.Group()
      needlePivot.position.set(1.2, 1.72, 0.11)
      const needle = new THREE.Mesh(
        new THREE.BoxGeometry(0.045, 0.52, 0.02),
        createAtomMaterial(isDark ? '#2BC29F' : '#087F70'),
      )
      needle.position.y = 0.22
      needlePivot.add(needle)
      st.contentGroup.add(needlePivot)
      st.needlePivot = needlePivot

      const gLbl = createLabel('G', isDark ? '#2BC29F' : '#087F70', bg, border, 0.36)
      gLbl.position.set(1.2, 2.6, 0)
      st.contentGroup.add(gLbl)
    } else {
      // AC Generator — Studio-grade physical apparatus render
      const lowEnd = st.profile.lowEnd
      const radialSegs = lowEnd ? 18 : 36
      const tubeSegs = lowEnd ? 10 : 18

      // Brushed anodized painted-metal pole materials (exact N/S muted colours)
      const nMetalMat = createBrushedMetalMaterial(isDark ? '#C97A71' : '#B8645B')
      nMetalMat.metalness = 0.48
      nMetalMat.roughness = 0.36
      nMetalMat.clearcoat = 0.22
      nMetalMat.clearcoatRoughness = 0.28

      const sMetalMat = createBrushedMetalMaterial(isDark ? '#7490A8' : '#5B758C')
      sMetalMat.metalness = 0.48
      sMetalMat.roughness = 0.36
      sMetalMat.clearcoat = 0.22
      sMetalMat.clearcoatRoughness = 0.28

      const steelMat = createBrushedMetalMaterial(isDark ? '#8B9A94' : '#5E6C66')
      const darkSteelMat = createBrushedMetalMaterial(isDark ? '#3B4842' : '#2C3632')
      const brushMat = new THREE.MeshPhysicalMaterial({
        color: isDark ? '#2B302E' : '#252A28',
        roughness: 0.78,
        metalness: 0.12,
        envMapIntensity: 0.45,
      })
      const brassMat = createBrushedMetalMaterial(isDark ? '#D1B36A' : '#B89444')
      brassMat.metalness = 0.92
      brassMat.roughness = 0.24
      const baseMat = new THREE.MeshPhysicalMaterial({
        color: isDark ? '#222C27' : '#D9E2DC',
        roughness: 0.62,
        metalness: 0.08,
        clearcoat: 0.15,
        clearcoatRoughness: 0.5,
        envMapIntensity: 0.55,
      })

      // Grounded laboratory plinth base
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(5.8, 0.24, 3.0),
        baseMat,
      )
      plinth.position.set(0, -1.78, 0)
      st.contentGroup.add(plinth)

      const plinthTrim = new THREE.Mesh(
        new THREE.BoxGeometry(5.9, 0.04, 3.1),
        steelMat,
      )
      plinthTrim.position.set(0, -1.66, 0)
      st.contentGroup.add(plinthTrim)

      // Curved concave beveled magnet pole shoes (facing rotor bore)
      const buildPoleShoe = (sideSign: -1 | 1, mat: THREE.Material) => {
        const shape = new THREE.Shape()
        const outerX = sideSign * 2.55
        const innerX = sideSign * 1.56
        const halfH = 1.18
        shape.moveTo(outerX, -halfH)
        shape.lineTo(innerX, -halfH)
        // Subtle concave arc embracing the rotating coil
        shape.quadraticCurveTo(sideSign * 1.32, 0, innerX, halfH)
        shape.lineTo(outerX, halfH)
        shape.closePath()

        const depth = 1.72
        const geo = new THREE.ExtrudeGeometry(shape, {
          depth,
          bevelEnabled: !lowEnd,
          bevelThickness: 0.06,
          bevelSize: 0.06,
          bevelSegments: lowEnd ? 1 : 4,
        })
        geo.translate(0, 0, -depth / 2)
        const shoe = new THREE.Mesh(geo, mat)
        st.contentGroup!.add(shoe)

        // Mounting foot bracket anchoring magnet to plinth
        const foot = new THREE.Mesh(
          new THREE.BoxGeometry(0.92, 0.5, 1.45),
          darkSteelMat,
        )
        foot.position.set(sideSign * 2.08, -1.42, 0)
        st.contentGroup!.add(foot)
      }
      buildPoleShoe(-1, nMetalMat)
      buildPoleShoe(1, sMetalMat)

      const nLbl = createLabel('N', isDark ? '#F1F5F2' : '#FFFFFF', nMetalMat.color.getStyle(), border, 0.44)
      nLbl.position.set(-2.06, 1.58, 0)
      const sLbl = createLabel('S', isDark ? '#F1F5F2' : '#FFFFFF', sMetalMat.color.getStyle(), border, 0.44)
      sLbl.position.set(2.06, 1.58, 0)
      st.contentGroup.add(nLbl, sLbl)

      // Subtle uniform B-field arrows (N -> S)
      const bTubeMat = new THREE.MeshPhysicalMaterial({
        color: isDark ? '#7FA096' : '#6F857D',
        roughness: 0.45,
        metalness: 0.1,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      })
      ;[-0.62, 0, 0.62].forEach((y) => {
        const line = new THREE.Mesh(
          new THREE.CylinderGeometry(0.014, 0.014, 2.55, 8),
          bTubeMat,
        )
        line.rotation.z = -Math.PI / 2
        line.position.set(0, y, 0.65)
        st.contentGroup!.add(line)

        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.15, 10), bTubeMat)
        tip.rotation.z = -Math.PI / 2
        tip.position.set(1.26, y, 0.65)
        st.contentGroup!.add(tip)
      })

      // Rotating multi-turn copper armature + slip rings
      const coilRotor = new THREE.Group()

      // Soft laminated iron core inside the coil
      const coreMat = createBrushedMetalMaterial(isDark ? '#4F5C56' : '#73827C')
      coreMat.roughness = 0.42
      const core = new THREE.Mesh(
        new THREE.BoxGeometry(1.52, 0.08, 1.24),
        coreMat,
      )
      coilRotor.add(core)

      // 3 smooth stacked copper winding turns
      const turnOffsets = [-0.075, 0, 0.075]
      turnOffsets.forEach((yOff) => {
        const framePts = [
          new THREE.Vector3(-0.88, yOff, -0.74),
          new THREE.Vector3(0.88, yOff, -0.74),
          new THREE.Vector3(0.88, yOff, 0.74),
          new THREE.Vector3(-0.88, yOff, 0.74),
          new THREE.Vector3(-0.88, yOff, -0.74),
        ]
        const loopCurve = new THREE.CatmullRomCurve3(framePts, false, 'catmullrom', 0.12)
        const loopMesh = new THREE.Mesh(
          new THREE.TubeGeometry(loopCurve, lowEnd ? 36 : 72, 0.048, tubeSegs, false),
          copperMat,
        )
        coilRotor.add(loopMesh)
      })

      // Solid area-normal vector (n̂) perpendicular to coil plane
      const normColor = isDark ? '#2BC29F' : '#087F70'
      const normMat = createAtomMaterial(normColor)
      const normShaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.028, 0.96, 12),
        normMat,
      )
      normShaft.position.y = 0.48
      const normHead = new THREE.Mesh(
        new THREE.ConeGeometry(0.085, 0.24, 16),
        normMat,
      )
      normHead.position.y = 1.02
      coilRotor.add(normShaft, normHead)
      const normLbl = createLabel('n̂', normColor, bg, border, 0.34)
      normLbl.position.set(0, 1.32, 0)
      coilRotor.add(normLbl)

      // Brushed-steel axle shaft running front-to-back
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 3.15, radialSegs),
        steelMat,
      )
      shaft.rotation.x = Math.PI / 2
      shaft.position.z = 0.28
      coilRotor.add(shaft)

      // Twin brass slip rings (R1, R2) mounted along front axle
      const ringGeo = new THREE.TorusGeometry(0.24, 0.046, tubeSegs, radialSegs)
      const r1 = new THREE.Mesh(ringGeo, brassMat)
      r1.position.set(0, 0, 1.08)
      const r2 = new THREE.Mesh(ringGeo, brassMat)
      r2.position.set(0, 0, 1.42)
      coilRotor.add(r1, r2)

      // Copper feeder leads connecting armature ends to slip rings
      const lead1 = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.34, 8), copperMat)
      lead1.rotation.x = Math.PI / 2
      lead1.position.set(-0.22, 0, 0.92)
      const lead2 = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.68, 8), copperMat)
      lead2.rotation.x = Math.PI / 2
      lead2.position.set(0.22, 0, 1.08)
      coilRotor.add(lead1, lead2)

      st.contentGroup.add(coilRotor)
      st.coilRotor = coilRotor

      // Stationary rear axle bearing pedestal
      const rearStand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.18, 1.66, radialSegs),
        darkSteelMat,
      )
      rearStand.position.set(0, -0.83, -1.25)
      st.contentGroup.add(rearStand)

      // Stationary carbon brushes pressing against slip rings (B1, B2)
      const brushGeo = new THREE.BoxGeometry(0.22, 0.12, 0.12)
      const b1 = new THREE.Mesh(brushGeo, brushMat)
      b1.position.set(-0.34, 0, 1.08)
      const b2 = new THREE.Mesh(brushGeo, brushMat)
      b2.position.set(0.34, 0, 1.42)
      st.contentGroup.add(b1, b2)

      // External copper leads from brushes to binding posts on plinth
      const addLeadWire = (pts: THREE.Vector3[]) => {
        const wCurve = new THREE.CatmullRomCurve3(pts)
        st.contentGroup!.add(
          new THREE.Mesh(new THREE.TubeGeometry(wCurve, 28, 0.026, 8, false), copperMat),
        )
      }
      addLeadWire([
        new THREE.Vector3(-0.44, 0, 1.08),
        new THREE.Vector3(-0.92, -0.6, 1.08),
        new THREE.Vector3(-1.05, -1.56, 1.15),
      ])
      addLeadWire([
        new THREE.Vector3(0.44, 0, 1.42),
        new THREE.Vector3(0.92, -0.6, 1.42),
        new THREE.Vector3(1.05, -1.56, 1.15),
      ])

      // Brass AC Out binding posts
      const postGeo = new THREE.CylinderGeometry(0.085, 0.095, 0.18, radialSegs)
      const postL = new THREE.Mesh(postGeo, brassMat)
      postL.position.set(-1.05, -1.56, 1.15)
      const postR = new THREE.Mesh(postGeo, brassMat)
      postR.position.set(1.05, -1.56, 1.15)
      st.contentGroup.add(postL, postR)

      const ringLbl = createLabel('Slip rings', isDark ? '#F1F5F2' : '#171B1A', bg, border, 0.34)
      ringLbl.position.set(0, 0.62, 1.25)
      const outLbl = createLabel('AC Out', isDark ? '#2BC29F' : '#087F70', bg, border, 0.36)
      outLbl.position.set(0, -1.42, 1.45)
      st.contentGroup.add(ringLbl, outLbl)
    }

    fitCamera(true)
  }, [tab, magnetPole, isDark, webglOk])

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
          WebGL could not be initialized. You can still use the sliders and
          synced flux/emf graphs in the panel.
        </p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label={tab === 'faraday' ? '3D Faraday and Lenz law coil' : '3D AC generator'}
    />
  )
}
