import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  computePnReadout,
  type PnMode,
} from '../../data/physics/pnJunctionData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
  createBrushedMetalMaterial,
  createCopperMaterial,
  createFrostedOrbitalMaterial,
  createLabPlinth,
  createStudioEnvironment,
  createStudioFloor,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface PnJunctionCanvasProps {
  mode: PnMode
  voltageV: number
  acPhase: number
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.2
const DEFAULT_CAM_DIR = new THREE.Vector3(0.14, 0.28, 0.95).normalize()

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
  fontSize = 50,
): THREE.Sprite {
  const tex = makeRetinaTextTexture(text, fg, bg, border, fontSize)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const sp = new THREE.Sprite(mat)
  sp.scale.set(scale * 1.6, scale * 0.8, 1)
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

export function PnJunctionCanvas({
  mode,
  voltageV,
  acPhase,
  isDark,
  resetTrigger,
  autoRotate,
}: PnJunctionCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const propsRef = useRef({ mode, voltageV, acPhase, isDark, autoRotate })
  propsRef.current = { mode, voltageV, acPhase, isDark, autoRotate }

  const stateRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    envTex: THREE.Texture
    floor: StudioFloorHandle
    modelGroup: THREE.Group
    profile: StudioProfile
    lastMode: PnMode | ''
  } | null>(null)

  const rebuildScene = () => {
    const st = stateRef.current
    if (!st) return
    const { mode: activeMode, voltageV: vBias, acPhase: phase, isDark: dark } = propsRef.current
    const { modelGroup, profile } = st

    clearGroup(modelGroup)

    const fgText = dark ? '#F1F5F2' : '#171B1A'
    const bgBadge = dark ? 'rgba(20, 28, 24, 0.88)' : 'rgba(255, 255, 255, 0.92)'
    const borderBadge = dark ? '#344139' : '#C8D6CE'
    const teal = dark ? '#20A889' : '#087F70'
    const amber = dark ? '#E09A63' : '#B4652A'
    const metalMat = createBrushedMetalMaterial(dark ? '#6E7C75' : '#8A9891')
    const copperMat = createCopperMaterial()
    const eMat = createAtomMaterial(teal)
    const hMat = createAtomMaterial(amber)

    // Grounded lab plinth beneath PN junction / rectifier apparatus
    modelGroup.add(createLabPlinth(7.2, 2.8, -1.92, dark))

    if (activeMode === 'diode') {
      const readout = computePnReadout(vBias)
      const totalHalf = 3.2
      const depHalf = 0.58 * readout.depletionWidthNorm // scales smoothly with bias

      // p-type slab (left) & n-type slab (right)
      const pSlabMat = createFrostedOrbitalMaterial(dark ? '#A07862' : '#D5B29E', 0.24)
      const nSlabMat = createFrostedOrbitalMaterial(dark ? '#5D988C' : '#96C2B8', 0.24)
      const depMat = createFrostedOrbitalMaterial(dark ? '#8E9C94' : '#BAC7C0', 0.34)

      const pSlab = new THREE.Mesh(new THREE.BoxGeometry(totalHalf, 2.2, 1.3), pSlabMat)
      pSlab.position.set(-totalHalf / 2, 0, 0)
      modelGroup.add(pSlab)

      const nSlab = new THREE.Mesh(new THREE.BoxGeometry(totalHalf, 2.2, 1.3), nSlabMat)
      nSlab.position.set(totalHalf / 2, 0, 0)
      modelGroup.add(nSlab)

      // Depletion region box
      const depBox = new THREE.Mesh(new THREE.BoxGeometry(depHalf * 2, 2.26, 1.36), depMat)
      modelGroup.add(depBox)

      // Brushed metal end contacts & copper leads
      const capGeo = new THREE.BoxGeometry(0.16, 2.24, 1.34)
      const capL = new THREE.Mesh(capGeo, metalMat)
      capL.position.set(-totalHalf - 0.08, 0, 0)
      const capR = new THREE.Mesh(capGeo, metalMat)
      capR.position.set(totalHalf + 0.08, 0, 0)
      modelGroup.add(capL, capR)

      const leadGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.9, 12)
      leadGeo.rotateZ(Math.PI / 2)
      const leadL = new THREE.Mesh(leadGeo, copperMat)
      leadL.position.set(-totalHalf - 0.58, 0, 0)
      const leadR = new THREE.Mesh(leadGeo, copperMat)
      leadR.position.set(totalHalf + 0.58, 0, 0)
      modelGroup.add(leadL, leadR)

      // Fixed acceptor (-) ions on p-side of depletion region & donor (+) ions on n-side
      const ionRows = [-0.62, 0, 0.62]
      ionRows.forEach((ry) => {
        const negX = -Math.max(0.12, depHalf * 0.55)
        const negLbl = makeSprite('−', fgText, 0.34, bgBadge, borderBadge, 62)
        negLbl.position.set(negX, ry, 0.7)
        modelGroup.add(negLbl)

        const posX = Math.max(0.12, depHalf * 0.55)
        const posLbl = makeSprite('+', fgText, 0.34, bgBadge, borderBadge, 62)
        posLbl.position.set(posX, ry, 0.7)
        modelGroup.add(posLbl)
      })

      // Mobile majority carriers (holes on p-side, electrons on n-side)
      const holeGeo = new THREE.TorusGeometry(0.13, 0.042, 10, 20)
      const elecGeo = new THREE.SphereGeometry(0.13, profile.sphereSegW, profile.sphereSegH)

      const driftAmt =
        vBias > 0.62 ? ((phase * 0.38 * (vBias - 0.55)) % 1.0) : 0

      for (let i = 0; i < 6; i++) {
        const rowY = ((i % 3) - 1) * 0.65
        const col = Math.floor(i / 3)
        // Holes moving right in forward bias past knee
        let hx = -totalHalf + 0.45 + col * 0.85
        if (vBias < -0.1) hx -= Math.min(0.42, Math.abs(vBias) * 0.09)
        if (driftAmt > 0) hx = -totalHalf + 0.4 + ((hx + totalHalf + driftAmt * 2.4) % (totalHalf + 1.8))

        const hole = new THREE.Mesh(holeGeo, hMat)
        hole.position.set(Math.min(totalHalf - 0.35, Math.max(-totalHalf + 0.25, hx)), rowY, 0.12)
        modelGroup.add(hole)

        // Electrons moving left in forward bias past knee
        let ex = totalHalf - 0.45 - col * 0.85
        if (vBias < -0.1) ex += Math.min(0.42, Math.abs(vBias) * 0.09)
        if (driftAmt > 0) ex = totalHalf - 0.4 - ((totalHalf - ex + driftAmt * 2.4) % (totalHalf + 1.8))

        const elec = new THREE.Mesh(elecGeo, eMat)
        elec.position.set(Math.max(-totalHalf + 0.35, Math.min(totalHalf - 0.25, ex)), rowY, -0.12)
        modelGroup.add(elec)
      }

      // Labels
      const pLbl = makeSprite('p-type (holes)', fgText, 0.54, bgBadge, borderBadge, 38)
      pLbl.position.set(-1.95, 1.55, 0)
      modelGroup.add(pLbl)
      const nLbl = makeSprite('n-type (e⁻)', fgText, 0.54, bgBadge, borderBadge, 38)
      nLbl.position.set(1.95, 1.55, 0)
      modelGroup.add(nLbl)
      const depLbl = makeSprite(
        `Depletion (${readout.barrierV.toFixed(2)} V)`,
        fgText,
        0.58,
        bgBadge,
        borderBadge,
        34,
      )
      depLbl.position.set(0, -1.55, 0)
      modelGroup.add(depLbl)

      // Polarity badges at copper leads
      if (Math.abs(vBias) > 0.05) {
        const lSign = makeSprite(vBias > 0 ? '+' : '−', vBias > 0 ? amber : teal, 0.46, bgBadge, borderBadge, 66)
        lSign.position.set(-totalHalf - 0.85, 0.55, 0)
        const rSign = makeSprite(vBias > 0 ? '−' : '+', vBias > 0 ? teal : amber, 0.46, bgBadge, borderBadge, 66)
        rSign.position.set(totalHalf + 0.85, 0.55, 0)
        modelGroup.add(lSign, rSign)
      }
    } else {
      // Half-wave / Full-wave rectifier 3D bench
      const acS = Math.sin(phase)
      const d1On = acS > 0.05
      const d2On = activeMode === 'full-wave' && acS < -0.05

      // Transformer block on left
      const tx = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 1.2), copperMat)
      tx.position.set(-3.0, 0, 0)
      modelGroup.add(tx)
      const acLbl = makeSprite('AC In', fgText, 0.46, bgBadge, borderBadge, 42)
      acLbl.position.set(-3.0, 1.52, 0)
      modelGroup.add(acLbl)

      const addDiode = (yPos: number, label: string, active: boolean) => {
        const body = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.28, 1.15, 20),
          active ? eMat : metalMat,
        )
        body.rotation.z = Math.PI / 2
        body.position.set(-0.2, yPos, 0)
        modelGroup.add(body)

        const band = new THREE.Mesh(
          new THREE.CylinderGeometry(0.3, 0.3, 0.14, 20),
          createAtomMaterial('#E8EEEC'),
        )
        band.rotation.z = Math.PI / 2
        band.position.set(0.28, yPos, 0)
        modelGroup.add(band)

        const wireL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.7, 10), copperMat)
        wireL.rotation.z = Math.PI / 2
        wireL.position.set(-1.6, yPos, 0)
        const wireR = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.8, 10), copperMat)
        wireR.rotation.z = Math.PI / 2
        wireR.position.set(1.28, yPos, 0)
        modelGroup.add(wireL, wireR)

        const dLbl = makeSprite(
          `${label} ${active ? 'ON' : 'OFF'}`,
          fgText,
          0.48,
          bgBadge,
          borderBadge,
          38,
        )
        dLbl.position.set(-0.2, yPos + 0.68, 0)
        modelGroup.add(dLbl)
      }

      if (activeMode === 'half-wave') {
        addDiode(0.55, 'D₁', d1On)
        const retWire = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 5.2, 10), copperMat)
        retWire.rotation.z = Math.PI / 2
        retWire.position.set(-0.2, -0.75, 0)
        modelGroup.add(retWire)
      } else {
        addDiode(0.8, 'D₁', d1On)
        addDiode(-0.8, 'D₂', d2On)
      }

      // Load resistor RL on right
      const loadActive = d1On || d2On
      const load = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 1.35, 0.72),
        loadActive ? hMat : metalMat,
      )
      load.position.set(2.45, 0, 0)
      modelGroup.add(load)
      const rlLbl = makeSprite('Load R_L', fgText, 0.48, bgBadge, borderBadge, 42)
      rlLbl.position.set(2.45, 1.35, 0)
      modelGroup.add(rlLbl)
    }

    if (st.lastMode !== activeMode) {
      st.lastMode = activeMode
      st.controls.target.set(0, 0, 0)
      st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, 9.4)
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
    camera.position.set(1.2, 2.4, 9.2)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    configureStudioRenderer(renderer, profile)
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    const envTex = createStudioEnvironment(renderer)
    scene.environment = envTex
    addStudioLighting(scene)

    const floor = createStudioFloor(STUDIO_FLOOR_Y, propsRef.current.isDark, profile, 3.6)
    scene.add(floor.group)

    const modelGroup = new THREE.Group()
    scene.add(modelGroup)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 4.2
    controls.maxDistance = 18

    stateRef.current = {
      scene,
      camera,
      renderer,
      controls,
      envTex,
      floor,
      modelGroup,
      profile,
      lastMode: '',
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
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement)
      }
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
  }, [mode, voltageV, acPhase, isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    st.controls.target.set(0, 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, 9.4)
    st.controls.update()
  }, [resetTrigger])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          You can still adjust the bias voltage and inspect the I–V and rectifier graphs in the panel.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
