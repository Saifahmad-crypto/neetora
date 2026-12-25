import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { Vec3, VseprEntry } from '../../data/chemistry/vseprData'

interface VseprCanvasProps {
  entry: VseprEntry
  isDark: boolean
  resetTrigger: number
  showLonePairs: boolean
}

const BOND_LENGTH = 2.05
const LONE_PAIR_DIST = 1.62
const DEFAULT_CAM_POS = new THREE.Vector3(3.4, 2.3, 4.9)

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

function createBondMesh(
  dir: THREE.Vector3,
  radius: number,
  material: THREE.Material,
): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(radius, radius, BOND_LENGTH, 18)
  const mesh = new THREE.Mesh(geo, material)
  const up = new THREE.Vector3(0, 1, 0)
  mesh.quaternion.setFromUnitVectors(up, dir.clone().normalize())
  mesh.position.copy(dir.clone().normalize().multiplyScalar(BOND_LENGTH / 2))
  return mesh
}

function createLonePairGroup(
  lobeMaterial: THREE.Material,
  electronMaterial: THREE.Material,
): THREE.Group {
  const group = new THREE.Group()
  const lobeGeo = new THREE.SphereGeometry(0.46, 22, 18)
  lobeGeo.scale(0.92, 1.32, 0.92)
  const lobe = new THREE.Mesh(lobeGeo, lobeMaterial)
  lobe.position.set(0, 0.12, 0)
  group.add(lobe)

  // Subtle paired electron dots inside the lobe for NCERT clarity
  const dotGeo = new THREE.SphereGeometry(0.085, 14, 12)
  const d1 = new THREE.Mesh(dotGeo, electronMaterial)
  const d2 = new THREE.Mesh(dotGeo, electronMaterial)
  d1.position.set(-0.14, 0.36, 0)
  d2.position.set(0.14, 0.36, 0)
  group.add(d1, d2)

  return group
}

interface AnimatedSlot {
  type: 'bond' | 'lone'
  atom?: THREE.Mesh
  bond?: THREE.Mesh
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
  showLonePairs,
}: VseprCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGL())

  const stateRef = useRef<{
    scene?: THREE.Scene
    camera?: THREE.PerspectiveCamera
    renderer?: THREE.WebGLRenderer
    controls?: OrbitControls
    root?: THREE.Group
    bondSlots: AnimatedSlot[]
    loneSlots: AnimatedSlot[]
    atomMat?: THREE.MeshStandardMaterial
    centerMat?: THREE.MeshStandardMaterial
    bondMat?: THREE.MeshStandardMaterial
    lobeMat?: THREE.MeshStandardMaterial
    electronMat?: THREE.MeshStandardMaterial
    hemiLight?: THREE.HemisphereLight
    keyLight?: THREE.DirectionalLight
    fillLight?: THREE.DirectionalLight
    targetCamPos?: THREE.Vector3
  }>({ bondSlots: [], loneSlots: [] })

  // Initialize Three.js scene once
  useEffect(() => {
    const container = containerRef.current
    if (!container || !webglOk) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'default',
      })
    } catch {
      setWebglOk(false)
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
    renderer.setSize(container.clientWidth || 320, container.clientHeight || 360)
    renderer.toneMapping = THREE.NoToneMapping
    container.innerHTML = ''
    container.appendChild(renderer.domElement)
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.touchAction = 'none'

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      38,
      (container.clientWidth || 320) / Math.max(container.clientHeight || 360, 1),
      0.1,
      50,
    )
    camera.position.copy(DEFAULT_CAM_POS)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 3.2
    controls.maxDistance = 10
    controls.rotateSpeed = 0.75
    controls.zoomSpeed = 0.85

    // Soft matte studio lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x9aa6a0, 1.15)
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.95)
    keyLight.position.set(5, 7, 6)
    const fillLight = new THREE.DirectionalLight(0xeef5f2, 0.45)
    fillLight.position.set(-5, -2, -4)
    scene.add(hemiLight, keyLight, fillLight)

    const root = new THREE.Group()
    scene.add(root)

    // Matte materials (no glow, no harsh specular)
    const centerMat = new THREE.MeshStandardMaterial({
      color: 0x262e2b,
      roughness: 0.78,
      metalness: 0.04,
    })
    const atomMat = new THREE.MeshStandardMaterial({
      color: 0xdce5e0,
      roughness: 0.82,
      metalness: 0.02,
    })
    const bondMat = new THREE.MeshStandardMaterial({
      color: 0x6f7c76,
      roughness: 0.86,
      metalness: 0.02,
    })
    const lobeMat = new THREE.MeshStandardMaterial({
      color: 0x087f70,
      roughness: 0.75,
      metalness: 0.0,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    })
    const electronMat = new THREE.MeshStandardMaterial({
      color: 0x087f70,
      roughness: 0.6,
      metalness: 0.0,
    })

    // Central atom
    const centerGeo = new THREE.SphereGeometry(0.56, 30, 24)
    const centerMesh = new THREE.Mesh(centerGeo, centerMat)
    root.add(centerMesh)

    // Pre-allocate 6 bond slots & 3 lone-pair slots for smooth transitions (max steric 6)
    const outerAtomGeo = new THREE.SphereGeometry(0.36, 26, 20)
    const bondSlots: AnimatedSlot[] = Array.from({ length: 6 }, () => {
      const atom = new THREE.Mesh(outerAtomGeo, atomMat)
      const initDir = new THREE.Vector3(0, 1, 0)
      const bond = createBondMesh(initDir, 0.095, bondMat)
      atom.visible = false
      bond.visible = false
      root.add(bond, atom)
      return {
        type: 'bond',
        atom,
        bond,
        currentDir: initDir.clone(),
        targetDir: initDir.clone(),
        currentScale: 0,
        targetScale: 0,
      }
    })

    const loneSlots: AnimatedSlot[] = Array.from({ length: 3 }, () => {
      const lobeGroup = createLonePairGroup(lobeMat, electronMat)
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
      bondSlots,
      loneSlots,
      atomMat,
      centerMat,
      bondMat,
      lobeMat,
      electronMat,
      hemiLight,
      keyLight,
      fillLight,
    }

    const up = new THREE.Vector3(0, 1, 0)
    let rafId = 0
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const lerpAlpha = reduceMotion ? 1 : 0.14

      // Smoothly lerp camera back on reset
      const st = stateRef.current
      if (st.targetCamPos) {
        camera.position.lerp(st.targetCamPos, lerpAlpha)
        controls.target.lerp(new THREE.Vector3(0, 0, 0), lerpAlpha)
        if (camera.position.distanceTo(st.targetCamPos) < 0.02) {
          camera.position.copy(st.targetCamPos)
          controls.target.set(0, 0, 0)
          st.targetCamPos = undefined
        }
      }

      // Smooth bond pair transitions
      for (const slot of st.bondSlots) {
        slot.currentScale += (slot.targetScale - slot.currentScale) * lerpAlpha
        slot.currentDir.lerp(slot.targetDir, lerpAlpha).normalize()

        const active = slot.currentScale > 0.02
        if (slot.atom && slot.bond) {
          slot.atom.visible = active
          slot.bond.visible = active
          if (active) {
            const dist = BOND_LENGTH * slot.currentScale
            slot.atom.position.copy(slot.currentDir).multiplyScalar(dist)
            slot.atom.scale.setScalar(slot.currentScale)
            slot.bond.position.copy(slot.currentDir).multiplyScalar(dist / 2)
            slot.bond.scale.set(1, slot.currentScale, 1)
            slot.bond.quaternion.setFromUnitVectors(up, slot.currentDir)
          }
        }
      }

      // Smooth lone pair transitions
      for (const slot of st.loneSlots) {
        slot.currentScale += (slot.targetScale - slot.currentScale) * lerpAlpha
        slot.currentDir.lerp(slot.targetDir, lerpAlpha).normalize()
        const active = slot.currentScale > 0.02
        if (slot.lobeGroup) {
          slot.lobeGroup.visible = active
          if (active) {
            slot.lobeGroup.position
              .copy(slot.currentDir)
              .multiplyScalar(LONE_PAIR_DIST * slot.currentScale)
            slot.lobeGroup.quaternion.setFromUnitVectors(up, slot.currentDir)
            slot.lobeGroup.scale.setScalar(slot.currentScale)
          }
        }
      }

      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    // Stop camera reset lerp if user drags manually
    const onControlStart = () => {
      stateRef.current.targetCamPos = undefined
    }
    controls.addEventListener('start', onControlStart)

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return
      const w = container.clientWidth || 320
      const h = Math.max(container.clientHeight || 360, 1)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    })
    resizeObserver.observe(container)

    return () => {
      window.cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      controls.removeEventListener('start', onControlStart)
      controls.dispose()
      centerGeo.dispose()
      outerAtomGeo.dispose()
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose()
        }
      })
      centerMat.dispose()
      atomMat.dispose()
      bondMat.dispose()
      lobeMat.dispose()
      electronMat.dispose()
      renderer.dispose()
    }
  }, [webglOk])

  // Update theme colors smoothly
  useEffect(() => {
    const st = stateRef.current
    if (!st.scene || !st.atomMat || !st.centerMat || !st.bondMat || !st.lobeMat || !st.electronMat) return
    st.scene.background = new THREE.Color(isDark ? '#141C18' : '#F3F7F4')
    st.centerMat.color.set(isDark ? '#384640' : '#262E2B')
    st.atomMat.color.set(isDark ? '#D9E3DE' : '#FFFFFF')
    st.bondMat.color.set(isDark ? '#697871' : '#8A9690')
    st.lobeMat.color.set(isDark ? '#20A889' : '#087F70')
    st.lobeMat.opacity = isDark ? 0.34 : 0.25
    st.electronMat.color.set(isDark ? '#2BC29F' : '#087F70')
    if (st.hemiLight) st.hemiLight.intensity = isDark ? 1.2 : 1.15
    if (st.keyLight) st.keyLight.intensity = isDark ? 1.0 : 0.9
  }, [isDark, webglOk])

  // Update bond & lone pair targets whenever selection changes
  useEffect(() => {
    const st = stateRef.current
    const applyTargets = (slots: AnimatedSlot[], vecs: Vec3[], visible: boolean) => {
      slots.forEach((slot, idx) => {
        const v = vecs[idx]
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
  }, [entry, showLonePairs, webglOk])

  // Reset camera view on demand
  useEffect(() => {
    if (resetTrigger === 0) return
    stateRef.current.targetCamPos = DEFAULT_CAM_POS.clone()
  }, [resetTrigger])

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
