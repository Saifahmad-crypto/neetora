import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type {
  ResonanceMoleculeId,
  ResonanceStage,
} from '../../data/chemistry/resonanceData'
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

interface ResonanceCanvasProps {
  moleculeId: ResonanceMoleculeId
  stage: ResonanceStage
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.2
const DEFAULT_CAM_DIR = new THREE.Vector3(0.24, 0.42, 0.87).normalize()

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
  sp.scale.set(scale * 1.65, scale * 0.82, 1)
  sp.renderOrder = 14
  return sp
}

function addBondCylinder(
  group: THREE.Group,
  a: THREE.Vector3,
  b: THREE.Vector3,
  radius: number,
  mat: THREE.Material,
  offsetDir?: THREE.Vector3,
  offsetAmount = 0,
) {
  const diff = new THREE.Vector3().subVectors(b, a)
  const len = Math.max(diff.length(), 0.02)
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 14), mat)
  mesh.position.copy(a).addScaledVector(diff, 0.5)
  if (offsetDir && offsetAmount !== 0) {
    mesh.position.addScaledVector(offsetDir, offsetAmount)
  }
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize())
  group.add(mesh)
}

function addDashedBond(
  group: THREE.Group,
  a: THREE.Vector3,
  b: THREE.Vector3,
  mat: THREE.Material,
  offsetDir: THREE.Vector3,
  offsetAmount: number,
  dots = 4,
) {
  const geo = new THREE.SphereGeometry(0.048, 12, 10)
  for (let i = 1; i <= dots; i++) {
    const t = i / (dots + 1)
    const dot = new THREE.Mesh(geo, mat)
    dot.position.lerpVectors(a, b, t).addScaledVector(offsetDir, offsetAmount)
    group.add(dot)
  }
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

export function ResonanceCanvas({
  moleculeId,
  stage,
  isDark,
  resetTrigger,
  autoRotate,
}: ResonanceCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const propsRef = useRef({ moleculeId, stage, isDark, autoRotate })
  propsRef.current = { moleculeId, stage, isDark, autoRotate }

  const stateRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    envTex: THREE.Texture
    floor: StudioFloorHandle
    modelGroup: THREE.Group
    profile: StudioProfile
    lastMol: ResonanceMoleculeId | ''
  } | null>(null)

  const rebuildScene = () => {
    const st = stateRef.current
    if (!st) return
    const { moleculeId: molId, stage: activeStage, isDark: dark } = propsRef.current
    const { modelGroup, profile } = st
    clearGroup(modelGroup)

    const fgText = dark ? '#F1F5F2' : '#171B1A'
    const bgBadge = dark ? 'rgba(20, 28, 24, 0.90)' : 'rgba(255, 255, 255, 0.94)'
    const borderBadge = dark ? '#344139' : '#C8D6CE'
    const teal = dark ? '#20A889' : '#087F70'
    const amber = dark ? '#E09A63' : '#B4652A'

    const cMat = createAtomMaterial(teal)
    const hMat = createAtomMaterial(dark ? '#E8EEEC' : '#F8FAF8')
    const oMat = createAtomMaterial(dark ? '#CF6B62' : '#B24A42')
    const bondMat = createBondMaterial(dark ? '#7E8C84' : '#9AA8A0')
    const piMat = createAtomMaterial(amber)
    const cloudMat = createFrostedOrbitalMaterial(teal, 0.28)
    const cloudAltMat = createFrostedOrbitalMaterial(amber, 0.22)

    if (molId === 'benzene') {
      const rRing = 1.48
      const rH = 2.38
      const cPts: THREE.Vector3[] = []
      const hPts: THREE.Vector3[] = []
      const cGeo = new THREE.SphereGeometry(0.28, profile.sphereSegW, profile.sphereSegH)
      const hGeo = new THREE.SphereGeometry(0.18, profile.sphereSegW, profile.sphereSegH)

      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3
        const cp = new THREE.Vector3(Math.cos(ang) * rRing, 0, Math.sin(ang) * rRing)
        const hp = new THREE.Vector3(Math.cos(ang) * rH, 0, Math.sin(ang) * rH)
        cPts.push(cp)
        hPts.push(hp)

        const cMesh = new THREE.Mesh(cGeo, cMat)
        cMesh.position.copy(cp)
        const hMesh = new THREE.Mesh(hGeo, hMat)
        hMesh.position.copy(hp)
        modelGroup.add(cMesh, hMesh)

        addBondCylinder(modelGroup, cp, hp, 0.055, bondMat)
        const cLbl = makeSprite('C', '#FFFFFF', 0.28)
        cLbl.position.copy(cp)
        const hLbl = makeSprite('H', '#171B1A', 0.24)
        hLbl.position.copy(hp)
        modelGroup.add(cLbl, hLbl)
      }

      // 6 C-C bonds (canonical alternating vs hybrid equal + delocalised rings)
      for (let i = 0; i < 6; i++) {
        const a = cPts[i]
        const b = cPts[(i + 1) % 6]
        const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5)
        const inward = mid.clone().negate().normalize()

        if (activeStage === 'hybrid') {
          addBondCylinder(modelGroup, a, b, 0.068, bondMat)
          addDashedBond(modelGroup, a, b, piMat, inward, 0.19, 4)

          if (i === 0 || i === 3) {
            const lenLbl = makeSprite('139 pm', fgText, 0.42, bgBadge, borderBadge, 36)
            lenLbl.position.copy(mid).addScaledVector(inward, -0.58)
            lenLbl.position.y = 0.22
            modelGroup.add(lenLbl)
          }
        } else {
          const isDouble =
            (activeStage === 'canonical1' && i % 2 === 0) ||
            (activeStage === 'canonical2' && i % 2 === 1)
          addBondCylinder(modelGroup, a, b, 0.068, bondMat)
          if (isDouble) {
            addBondCylinder(modelGroup, a, b, 0.05, piMat, inward, 0.17)
          }
          if (i === 0) {
            const lenLbl = makeSprite(
              isDouble ? '134 pm (C=C)' : '154 pm (C–C)',
              fgText,
              0.52,
              bgBadge,
              borderBadge,
              32,
            )
            lenLbl.position.copy(mid).addScaledVector(inward, -0.68)
            lenLbl.position.y = 0.24
            modelGroup.add(lenLbl)
          } else if (i === 1) {
            const lenLbl = makeSprite(
              isDouble ? '134 pm (C=C)' : '154 pm (C–C)',
              fgText,
              0.52,
              bgBadge,
              borderBadge,
              32,
            )
            lenLbl.position.copy(mid).addScaledVector(inward, -0.68)
            lenLbl.position.y = 0.24
            modelGroup.add(lenLbl)
          }
        }
      }

      if (activeStage === 'hybrid') {
        // Frosted-glass delocalised π electron torus clouds above & below ring
        const cloudGeo = new THREE.TorusGeometry(rRing, 0.34, profile.lowEnd ? 14 : 22, 64)
        const topCloud = new THREE.Mesh(cloudGeo, cloudMat)
        topCloud.rotation.x = Math.PI / 2
        topCloud.position.y = 0.56
        const botCloud = new THREE.Mesh(cloudGeo, cloudAltMat)
        botCloud.rotation.x = Math.PI / 2
        botCloud.position.y = -0.56
        modelGroup.add(topCloud, botCloud)

        const topLbl = makeSprite('Delocalised π cloud (6 e⁻)', fgText, 0.64, bgBadge, borderBadge, 30)
        topLbl.position.set(0, 1.38, 0)
        modelGroup.add(topLbl)
      }

      const stageTitle =
        activeStage === 'hybrid'
          ? 'Resonance Hybrid (all 6 bonds equal)'
          : activeStage === 'canonical1'
            ? 'Canonical Form I (Kekulé)'
            : 'Canonical Form II (Kekulé)'
      const titleLbl = makeSprite(stageTitle, fgText, 0.66, bgBadge, borderBadge, 30)
      titleLbl.position.set(0, -1.55, 0)
      modelGroup.add(titleLbl)
    } else {
      // OZONE (O3) — bent ~117°
      const bondLen = 1.65
      const halfAngleRad = ((117 / 2) * Math.PI) / 180
      const oCenter = new THREE.Vector3(0, 0.55, 0)
      const oLeft = new THREE.Vector3(
        -Math.sin(halfAngleRad) * bondLen,
        oCenter.y - Math.cos(halfAngleRad) * bondLen,
        0,
      )
      const oRight = new THREE.Vector3(
        Math.sin(halfAngleRad) * bondLen,
        oCenter.y - Math.cos(halfAngleRad) * bondLen,
        0,
      )

      const oGeo = new THREE.SphereGeometry(0.36, profile.sphereSegW, profile.sphereSegH)
      ;[
        { pos: oCenter, lbl: 'O' },
        { pos: oLeft, lbl: activeStage === 'canonical2' ? 'O⁻' : activeStage === 'hybrid' ? 'Oδ⁻' : 'O' },
        { pos: oRight, lbl: activeStage === 'canonical1' ? 'O⁻' : activeStage === 'hybrid' ? 'Oδ⁻' : 'O' },
      ].forEach((atom, idx) => {
        const m = new THREE.Mesh(oGeo, idx === 0 ? cMat : oMat)
        m.position.copy(atom.pos)
        modelGroup.add(m)
        const s = makeSprite(atom.lbl, '#FFFFFF', 0.34)
        s.position.copy(atom.pos)
        modelGroup.add(s)
      })

      const perpLeft = new THREE.Vector3(-(oLeft.y - oCenter.y), oLeft.x - oCenter.x, 0).normalize()
      const perpRight = new THREE.Vector3(oRight.y - oCenter.y, -(oRight.x - oCenter.x), 0).normalize()

      addBondCylinder(modelGroup, oCenter, oLeft, 0.072, bondMat)
      addBondCylinder(modelGroup, oCenter, oRight, 0.072, bondMat)

      if (activeStage === 'canonical1') {
        addBondCylinder(modelGroup, oCenter, oLeft, 0.055, piMat, perpLeft, 0.18)
        const l1 = makeSprite('121 pm (O=O)', fgText, 0.52, bgBadge, borderBadge, 32)
        l1.position.copy(oCenter).lerp(oLeft, 0.5).addScaledVector(perpLeft, 0.56)
        const l2 = makeSprite('148 pm (O–O)', fgText, 0.52, bgBadge, borderBadge, 32)
        l2.position.copy(oCenter).lerp(oRight, 0.5).addScaledVector(perpRight, 0.56)
        modelGroup.add(l1, l2)
      } else if (activeStage === 'canonical2') {
        addBondCylinder(modelGroup, oCenter, oRight, 0.055, piMat, perpRight, 0.18)
        const l1 = makeSprite('148 pm (O–O)', fgText, 0.52, bgBadge, borderBadge, 32)
        l1.position.copy(oCenter).lerp(oLeft, 0.5).addScaledVector(perpLeft, 0.56)
        const l2 = makeSprite('121 pm (O=O)', fgText, 0.52, bgBadge, borderBadge, 32)
        l2.position.copy(oCenter).lerp(oRight, 0.5).addScaledVector(perpRight, 0.56)
        modelGroup.add(l1, l2)
      } else {
        addDashedBond(modelGroup, oCenter, oLeft, piMat, perpLeft, 0.18, 4)
        addDashedBond(modelGroup, oCenter, oRight, piMat, perpRight, 0.18, 4)

        // Smooth delocalised π electron cloud arching across all three O atoms
        const cloudCurve = new THREE.CatmullRomCurve3([
          oLeft.clone().add(new THREE.Vector3(0, 0.48, 0)),
          oCenter.clone().add(new THREE.Vector3(0, 0.52, 0)),
          oRight.clone().add(new THREE.Vector3(0, 0.48, 0)),
        ])
        const cloudTop = new THREE.Mesh(
          new THREE.TubeGeometry(cloudCurve, 36, 0.28, 16, false),
          cloudMat,
        )
        const cloudBot = new THREE.Mesh(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3([
              oLeft.clone().add(new THREE.Vector3(0, -0.46, 0)),
              oCenter.clone().add(new THREE.Vector3(0, -0.42, 0)),
              oRight.clone().add(new THREE.Vector3(0, -0.46, 0)),
            ]),
            36,
            0.24,
            16,
            false,
          ),
          cloudAltMat,
        )
        modelGroup.add(cloudTop, cloudBot)

        const l1 = makeSprite('128 pm', fgText, 0.42, bgBadge, borderBadge, 36)
        l1.position.copy(oCenter).lerp(oLeft, 0.5).addScaledVector(perpLeft, 0.56)
        const l2 = makeSprite('128 pm', fgText, 0.42, bgBadge, borderBadge, 36)
        l2.position.copy(oCenter).lerp(oRight, 0.5).addScaledVector(perpRight, 0.56)
        modelGroup.add(l1, l2)
      }

      const angLbl = makeSprite('117°', fgText, 0.36, bgBadge, borderBadge, 44)
      angLbl.position.set(0, -0.22, 0)
      modelGroup.add(angLbl)

      const stageTitle =
        activeStage === 'hybrid'
          ? 'Resonance Hybrid (both O–O = 128 pm)'
          : activeStage === 'canonical1'
            ? 'Canonical Form I (O=O–O)'
            : 'Canonical Form II (O–O=O)'
      const titleLbl = makeSprite(stageTitle, fgText, 0.66, bgBadge, borderBadge, 30)
      titleLbl.position.set(0, -1.35, 0)
      modelGroup.add(titleLbl)
    }

    if (st.lastMol !== molId) {
      st.lastMol = molId
      const dist = molId === 'benzene' ? 8.0 : 7.0
      st.controls.target.set(0, 0, 0)
      st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, dist)
      st.controls.update()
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
    camera.position.set(1.9, 3.3, 7.0)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    configureStudioRenderer(renderer, profile)
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    const envTex = createStudioEnvironment(renderer)
    scene.environment = envTex
    addStudioLighting(scene)

    const floor = createStudioFloor(STUDIO_FLOOR_Y, propsRef.current.isDark, profile, 3.4)
    scene.add(floor.group)

    const modelGroup = new THREE.Group()
    scene.add(modelGroup)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 3.5
    controls.maxDistance = 15

    stateRef.current = {
      scene,
      camera,
      renderer,
      controls,
      envTex,
      floor,
      modelGroup,
      profile,
      lastMol: '',
    }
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
  }, [moleculeId, stage, isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    const dist = moleculeId === 'benzene' ? 8.0 : 7.0
    st.controls.target.set(0, 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, dist)
    st.controls.update()
  }, [resetTrigger, moleculeId])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          You can still compare canonical structures, bond lengths, and the resonance hybrid in the panel.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
