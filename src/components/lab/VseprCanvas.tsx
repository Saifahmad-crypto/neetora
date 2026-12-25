import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { type Vec3, type VseprEntry } from '../../data/chemistry/vseprData'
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
  createTeardropGeometry,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface VseprCanvasProps {
  entry: VseprEntry
  isDark: boolean
  resetTrigger: number
  autoRotate?: boolean
  showLonePairs: boolean
  showBondAngles: boolean
}

const BOND_LENGTH = 2.0
const OUTER_RADIUS = 0.36
const CENTER_RADIUS = 0.56
const LONE_PAIR_DIST = 0.42
const LONE_PAIR_EXTENT = 1.65
const ANGLE_ARC_RADIUS = 1.05
const STUDIO_FLOOR_Y = -2.42
const DEFAULT_CAM_DIR = new THREE.Vector3(0.58, 0.4, 0.71).normalize()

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

function createSymbolSprite(symbol: string, textColor: string): THREE.Sprite {
  const tex = makeRetinaTextTexture(symbol, textColor)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(0.76, 0.38, 1)
  sprite.renderOrder = 10
  return sprite
}

function updateSymbolSprite(
  sprite: THREE.Sprite,
  symbol: string,
  textColor: string,
): void {
  const mat = sprite.material as THREE.SpriteMaterial
  mat.map?.dispose()
  mat.map = makeRetinaTextTexture(symbol, textColor)
  mat.needsUpdate = true
}

function createLonePairGroup(
  lobeMaterial: THREE.Material,
  electronMaterial: THREE.Material,
  latheSegs: number,
): THREE.Group {
  const group = new THREE.Group()
  const lobeGeo = createTeardropGeometry(1.42, 0.44, latheSegs)
  const lobe = new THREE.Mesh(lobeGeo, lobeMaterial)
  lobe.position.set(0, LONE_PAIR_DIST, 0)
  group.add(lobe)

  // Subtle paired electron dots inside the frosted-glass lone pair lobe
  const dotGeo = new THREE.SphereGeometry(0.08, 18, 14)
  const d1 = new THREE.Mesh(dotGeo, electronMaterial)
  const d2 = new THREE.Mesh(dotGeo, electronMaterial)
  d1.position.set(-0.14, LONE_PAIR_DIST + 0.92, 0)
  d2.position.set(0.14, LONE_PAIR_DIST + 0.92, 0)
  group.add(d1, d2)

  return group
}

function computeFitDistance(
  entry: VseprEntry,
  showLonePairs: boolean,
  fovDeg: number,
  aspect: number,
): number {
  const box = new THREE.Box3()
  const expandSphere = (center: THREE.Vector3, radius: number) => {
    box.expandByPoint(new THREE.Vector3(center.x - radius, center.y - radius, center.z - radius))
    box.expandByPoint(new THREE.Vector3(center.x + radius, center.y + radius, center.z + radius))
  }

  expandSphere(new THREE.Vector3(0, 0, 0), CENTER_RADIUS)
  for (const v of entry.bondVectors) {
    const p = new THREE.Vector3(v[0], v[1], v[2]).normalize().multiplyScalar(BOND_LENGTH)
    expandSphere(p, OUTER_RADIUS + 0.18)
  }
  if (showLonePairs) {
    for (const v of entry.lonePairVectors) {
      const p = new THREE.Vector3(v[0], v[1], v[2]).normalize().multiplyScalar(LONE_PAIR_EXTENT)
      expandSphere(p, 0.46)
    }
  }

  const size = new THREE.Vector3()
  box.getSize(size)
  const radius = Math.max(size.length() * 0.5, 1.85)

  const vFov = THREE.MathUtils.degToRad(fovDeg)
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(aspect, 0.55))
  const limitingHalfFov = Math.min(vFov, hFov) / 2
  const dist = (radius / Math.sin(limitingHalfFov)) * 1.28
  return THREE.MathUtils.clamp(dist, 4.4, 14)
}

function buildArcGroup(entry: VseprEntry, isDark: boolean): THREE.Group {
  const group = new THREE.Group()
  const arcColor = isDark ? 0x2bc29f : 0x087f70
  const labelBg = isDark ? '#19221E' : '#FFFFFF'
  const labelFg = isDark ? '#2BC29F' : '#087F70'
  const labelBorder = isDark ? '#344139' : '#D5DFD9'

  for (const arc of entry.angleArcs) {
    const rawA = entry.bondVectors[arc.pair[0]]
    const rawB = entry.bondVectors[arc.pair[1]]
    if (!rawA || !rawB) continue
    const a = new THREE.Vector3(rawA[0], rawA[1], rawA[2]).normalize()
    const b = new THREE.Vector3(rawB[0], rawB[1], rawB[2]).normalize()

    const dot = THREE.MathUtils.clamp(a.dot(b), -1, 1)
    let axis = new THREE.Vector3().crossVectors(a, b)
    if (axis.lengthSq() < 1e-4) {
      axis =
        Math.abs(a.y) < 0.9
          ? new THREE.Vector3(0, 1, 0).cross(a).normalize()
          : new THREE.Vector3(0, 0, 1).cross(a).normalize()
    } else {
      axis.normalize()
    }

    const angle = dot <= -0.999 ? Math.PI : Math.acos(dot)
    const segments = 32
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= segments; i++) {
      const t = (i / segments) * angle
      pts.push(a.clone().applyAxisAngle(axis, t).multiplyScalar(ANGLE_ARC_RADIUS))
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts)
    const mat = new THREE.LineBasicMaterial({ color: arcColor })
    group.add(new THREE.Line(geo, mat))

    const midDir = a
      .clone()
      .applyAxisAngle(axis, angle / 2)
      .normalize()
      .multiplyScalar(ANGLE_ARC_RADIUS + 0.34)
    const tex = makeRetinaTextTexture(arc.label, labelFg, labelBg, labelBorder, 58)
    const sMat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    })
    const sprite = new THREE.Sprite(sMat)
    sprite.position.copy(midDir)
    sprite.scale.set(0.95, 0.475, 1)
    sprite.renderOrder = 12
    group.add(sprite)
  }

  return group
}

interface AnimatedSlot {
  type: 'bond' | 'lone'
  atom?: THREE.Mesh
  bond?: THREE.Mesh
  collarA?: THREE.Mesh
  collarB?: THREE.Mesh
  label?: THREE.Sprite
  lobeGroup?: THREE.Group
  currentDir: THREE.Vector3
  targetDir: THREE.Vector3
  currentScale: number
  targetScale: number
}

export function VseprCanvas({
  entry,
  isDark,
  resetTrigger,
  autoRotate = false,
  showLonePairs,
  showBondAngles,
}: VseprCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGL())
  const latestRef = useRef({ entry, showLonePairs, isDark })
  latestRef.current = { entry, showLonePairs, isDark }

  const stateRef = useRef<{
    scene?: THREE.Scene
    camera?: THREE.PerspectiveCamera
    renderer?: THREE.WebGLRenderer
    controls?: OrbitControls
    root?: THREE.Group
    floor?: StudioFloorHandle
    profile?: StudioProfile
    centerLabel?: THREE.Sprite
    angleGroup?: THREE.Group
    bondSlots: AnimatedSlot[]
    loneSlots: AnimatedSlot[]
    atomMat?: THREE.MeshPhysicalMaterial
    centerMat?: THREE.MeshPhysicalMaterial
    bondMat?: THREE.MeshPhysicalMaterial
    collarMat?: THREE.MeshPhysicalMaterial
    lobeMat?: THREE.MeshPhysicalMaterial
    electronMat?: THREE.MeshStandardMaterial
    targetCamPos?: THREE.Vector3
  }>({ bondSlots: [], loneSlots: [] })

  const fitCamera = (instant = false) => {
    const st = stateRef.current
    const container = containerRef.current
    if (!st.camera || !st.controls || !container) return
    const { entry: curEntry, showLonePairs: curLp } = latestRef.current
    const w = container.clientWidth || 320
    const h = Math.max(container.clientHeight || 360, 1)
    const dist = computeFitDistance(curEntry, curLp, st.camera.fov, w / h)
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

  // Initialize Three.js PBR studio scene once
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

    const floor = createStudioFloor(
      STUDIO_FLOOR_Y,
      latestRef.current.isDark,
      profile,
      2.55,
    )
    scene.add(floor.group)

    const camera = new THREE.PerspectiveCamera(38, w0 / h0, 0.1, 60)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.065
    controls.enablePan = false
    controls.autoRotate = false
    controls.autoRotateSpeed = 1.05
    controls.minDistance = 3.2
    controls.maxDistance = 16
    controls.rotateSpeed = 0.72
    controls.zoomSpeed = 0.85

    const root = new THREE.Group()
    scene.add(root)

    // PBR Physical materials (slight clearcoat atoms, satin bonds, brushed collars, frosted orbitals)
    const centerMat = createAtomMaterial(latestRef.current.isDark ? '#20A889' : '#087F70')
    const atomMat = createAtomMaterial(latestRef.current.isDark ? '#E8EEEC' : '#F8FAF8')
    const bondMat = createBondMaterial(latestRef.current.isDark ? '#697871' : '#8A9690')
    const collarMat = createBrushedMetalMaterial(latestRef.current.isDark ? '#5A6B64' : '#3C4A44')
    const lobeMat = createFrostedOrbitalMaterial(
      latestRef.current.isDark ? '#20A889' : '#087F70',
      latestRef.current.isDark ? 0.34 : 0.25,
    )
    const electronMat = new THREE.MeshStandardMaterial({
      color: latestRef.current.isDark ? '#2BC29F' : '#087F70',
      roughness: 0.45,
      metalness: 0.1,
    })

    const centerGeo = new THREE.SphereGeometry(CENTER_RADIUS, profile.sphereSegW, profile.sphereSegH)
    root.add(new THREE.Mesh(centerGeo, centerMat))

    const centerLabel = createSymbolSprite(
      latestRef.current.entry.centralAtom,
      latestRef.current.isDark ? '#111815' : '#FFFFFF',
    )
    centerLabel.scale.set(0.95, 0.475, 1)
    root.add(centerLabel)

    const outerAtomGeo = new THREE.SphereGeometry(OUTER_RADIUS, profile.sphereSegW, profile.sphereSegH)
    const bondGeo = new THREE.CylinderGeometry(0.095, 0.095, BOND_LENGTH, profile.lowEnd ? 14 : 22)
    const collarGeo = new THREE.CylinderGeometry(0.142, 0.128, 0.08, profile.lowEnd ? 14 : 20)

    const bondSlots: AnimatedSlot[] = Array.from({ length: 6 }, () => {
      const atom = new THREE.Mesh(outerAtomGeo, atomMat)
      const bond = new THREE.Mesh(bondGeo, bondMat)
      const collarA = new THREE.Mesh(collarGeo, collarMat)
      const collarB = new THREE.Mesh(collarGeo, collarMat)
      const initDir = new THREE.Vector3(0, 1, 0)
      const label = createSymbolSprite(latestRef.current.entry.outerAtom, '#171B1A')
      atom.visible = false
      bond.visible = false
      collarA.visible = false
      collarB.visible = false
      label.visible = false
      root.add(bond, collarA, collarB, atom, label)
      return {
        type: 'bond',
        atom,
        bond,
        collarA,
        collarB,
        label,
        currentDir: initDir.clone(),
        targetDir: initDir.clone(),
        currentScale: 0,
        targetScale: 0,
      }
    })

    const loneSlots: AnimatedSlot[] = Array.from({ length: 3 }, () => {
      const lobeGroup = createLonePairGroup(lobeMat, electronMat, profile.latheSegs)
      lobeGroup.visible = false
      root.add(lobeGroup)
      const initDir = new THREE.Vector3(0, 1, 0)
      return {
        type: 'lone',
        lobeGroup,
        currentDir: initDir.clone(),
        targetDir: initDir.clone(),
        currentScale: 0,
        targetScale: 0,
      }
    })

    stateRef.current = {
      scene,
      camera,
      renderer,
      controls,
      root,
      floor,
      profile,
      centerLabel,
      bondSlots,
      loneSlots,
      atomMat,
      centerMat,
      bondMat,
      collarMat,
      lobeMat,
      electronMat,
    }

    fitCamera(true)

    const up = new THREE.Vector3(0, 1, 0)
    let rafId = 0
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const lerpAlpha = reduceMotion ? 1 : 0.12
      const st = stateRef.current

      if (st.targetCamPos) {
        camera.position.lerp(st.targetCamPos, lerpAlpha)
        controls.target.lerp(new THREE.Vector3(0, 0, 0), lerpAlpha)
        if (camera.position.distanceTo(st.targetCamPos) < 0.025) {
          camera.position.copy(st.targetCamPos)
          controls.target.set(0, 0, 0)
          st.targetCamPos = undefined
        }
      }

      for (const slot of st.bondSlots) {
        slot.currentScale += (slot.targetScale - slot.currentScale) * lerpAlpha
        slot.currentDir.lerp(slot.targetDir, lerpAlpha).normalize()

        const active = slot.currentScale > 0.02
        if (slot.atom && slot.bond && slot.collarA && slot.collarB && slot.label) {
          slot.atom.visible = active
          slot.bond.visible = active
          slot.collarA.visible = active
          slot.collarB.visible = active
          slot.label.visible = active
          if (active) {
            const dist = BOND_LENGTH * slot.currentScale
            const atomPos = slot.currentDir.clone().multiplyScalar(dist)
            slot.atom.position.copy(atomPos)
            slot.atom.scale.setScalar(slot.currentScale)
            slot.label.position.copy(atomPos)

            const quat = new THREE.Quaternion().setFromUnitVectors(up, slot.currentDir)
            slot.bond.position.copy(atomPos.clone().multiplyScalar(0.5))
            slot.bond.scale.set(1, slot.currentScale, 1)
            slot.bond.quaternion.copy(quat)

            slot.collarA.position.copy(slot.currentDir).multiplyScalar(0.54 * slot.currentScale)
            slot.collarA.quaternion.copy(quat)
            slot.collarA.scale.setScalar(slot.currentScale)

            slot.collarB.position.copy(slot.currentDir).multiplyScalar(dist - 0.35 * slot.currentScale)
            slot.collarB.quaternion.copy(quat)
            slot.collarB.scale.setScalar(slot.currentScale)
          }
        }
      }

      for (const slot of st.loneSlots) {
        slot.currentScale += (slot.targetScale - slot.currentScale) * lerpAlpha
        slot.currentDir.lerp(slot.targetDir, lerpAlpha).normalize()
        const active = slot.currentScale > 0.02
        if (slot.lobeGroup) {
          slot.lobeGroup.visible = active
          if (active) {
            slot.lobeGroup.quaternion.setFromUnitVectors(up, slot.currentDir)
            slot.lobeGroup.scale.setScalar(slot.currentScale)
          }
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
      centerGeo.dispose()
      outerAtomGeo.dispose()
      bondGeo.dispose()
      collarGeo.dispose()
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) obj.geometry?.dispose()
        if (obj instanceof THREE.Line) {
          obj.geometry?.dispose()
          if (obj.material instanceof THREE.Material) obj.material.dispose()
        }
        if (obj instanceof THREE.Sprite) {
          obj.material.map?.dispose()
          obj.material.dispose()
        }
      })
      centerMat.dispose()
      atomMat.dispose()
      bondMat.dispose()
      collarMat.dispose()
      lobeMat.dispose()
      electronMat.dispose()
      renderer.dispose()
    }
  }, [webglOk])

  // Sync theme colours & studio floor
  useEffect(() => {
    const st = stateRef.current
    if (!st.scene || !st.centerMat || !st.atomMat || !st.bondMat || !st.collarMat || !st.lobeMat || !st.electronMat || !st.profile) return
    applyStudioDepthFog(st.scene, isDark, st.profile)
    st.floor?.updateTheme(isDark)
    st.centerMat.color.set(isDark ? '#20A889' : '#087F70')
    st.atomMat.color.set(isDark ? '#E8EEEC' : '#F8FAF8')
    st.bondMat.color.set(isDark ? '#697871' : '#8A9690')
    st.collarMat.color.set(isDark ? '#5A6B64' : '#3C4A44')
    st.lobeMat.color.set(isDark ? '#20A889' : '#087F70')
    st.lobeMat.opacity = isDark ? 0.34 : 0.25
    st.electronMat.color.set(isDark ? '#2BC29F' : '#087F70')
    if (st.centerLabel) {
      updateSymbolSprite(st.centerLabel, entry.centralAtom, isDark ? '#111815' : '#FFFFFF')
    }
  }, [isDark, entry.centralAtom, webglOk])

  // Update atoms, labels, lone pairs, and auto-fit camera
  useEffect(() => {
    const st = stateRef.current
    if (st.centerLabel) {
      updateSymbolSprite(st.centerLabel, entry.centralAtom, isDark ? '#111815' : '#FFFFFF')
    }
    const applyTargets = (slots: AnimatedSlot[], vecs: Vec3[], visible: boolean) => {
      slots.forEach((slot, idx) => {
        const v = vecs[idx]
        if (slot.label) {
          updateSymbolSprite(slot.label, entry.outerAtom, '#171B1A')
        }
        if (v && visible) {
          const nextDir = new THREE.Vector3(v[0], v[1], v[2]).normalize()
          if (slot.currentScale < 0.05) {
            slot.currentDir.copy(nextDir)
          }
          slot.targetDir.copy(nextDir)
          slot.targetScale = 1
        } else {
          slot.targetScale = 0
        }
      })
    }
    applyTargets(st.bondSlots, entry.bondVectors, true)
    applyTargets(st.loneSlots, entry.lonePairVectors, showLonePairs)
    fitCamera(false)
  }, [entry, showLonePairs, isDark, webglOk])

  // Bond angle arcs overlay
  useEffect(() => {
    const st = stateRef.current
    if (!st.root) return
    if (st.angleGroup) {
      st.angleGroup.traverse((obj) => {
        if (obj instanceof THREE.Line) {
          obj.geometry?.dispose()
          if (obj.material instanceof THREE.Material) obj.material.dispose()
        }
        if (obj instanceof THREE.Sprite) {
          obj.material.map?.dispose()
          obj.material.dispose()
        }
      })
      st.root.remove(st.angleGroup)
      st.angleGroup = undefined
    }
    if (showBondAngles) {
      const group = buildArcGroup(entry, isDark)
      st.root.add(group)
      st.angleGroup = group
    }
  }, [entry, showBondAngles, isDark, webglOk])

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
          WebGL could not be initialized. You can still select bond pairs and lone
          pairs below to check the NCERT geometry, hybridisation, bond angle, and
          example for {entry.example}.
        </p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label={`3D model of ${entry.example} (${entry.shapeName})`}
    />
  )
}
