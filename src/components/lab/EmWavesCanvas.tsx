import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { computeEmWave } from '../../data/physics/emWavesData'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createBrassMaterial,
  createBrushedMetalMaterial,
  createLabPlinth,
  createStudioEnvironment,
  createStudioFloor,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface EmWavesCanvasProps {
  freqExp: number
  phase: number
  showE: boolean
  showB: boolean
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.15
const DEFAULT_CAM_DIR = new THREE.Vector3(0.46, 0.34, 0.82).normalize()
const WAVE_LENGTH = 6.2
const WAVE_START_X = -WAVE_LENGTH / 2
const WAVE_AMP = 1.25
const SAMPLE_COUNT = 36

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

function makeLabelSprite(text: string, color: string, bg: string, scaleX = 1.45): THREE.Sprite {
  const tex = makeRetinaTextTexture(text, color, bg)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
  })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(scaleX, scaleX * 0.28, 1)
  sprite.renderOrder = 20
  return sprite
}

export function EmWavesCanvas({
  freqExp,
  phase,
  showE,
  showB,
  isDark,
  resetTrigger,
  autoRotate,
}: EmWavesCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    controls: OrbitControls
    profile: StudioProfile
    envTex: THREE.Texture
    floor: StudioFloorHandle
    waveGroup: THREE.Group
    axisGroup: THREE.Group
    eArrows: THREE.Group[]
    bArrows: THREE.Group[]
    eLine: THREE.Line
    bLine: THREE.Line
    eFillMesh: THREE.Mesh
    bFillMesh: THREE.Mesh
    labelsGroup: THREE.Group
    lambdaBar: THREE.Group
    eMat: THREE.MeshPhysicalMaterial
    bMat: THREE.MeshPhysicalMaterial
    eLineMat: THREE.LineBasicMaterial
    bLineMat: THREE.LineBasicMaterial
    eFillMat: THREE.MeshBasicMaterial
    bFillMat: THREE.MeshBasicMaterial
    fitCamera: () => void
  } | null>(null)

  const latestPropsRef = useRef({ freqExp, phase, showE, showB, isDark, autoRotate })
  latestPropsRef.current = { freqExp, phase, showE, showB, isDark, autoRotate }

  // Helper to update geometry from current props without rebuilding scene
  const updateWaveRef = useRef<() => void>(() => {})

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    if (!detectWebGL()) {
      setWebglOk(false)
      return
    }

    const profile = detectStudioProfile()
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    })
    configureStudioRenderer(renderer, profile)
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 420)
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const envTex = createStudioEnvironment(renderer)
    scene.environment = envTex
    applyStudioDepthFog(scene, isDark, profile)
    addStudioLighting(scene)

    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || 640) / Math.max(1, container.clientHeight || 420),
      0.1,
      100,
    )

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 4.2
    controls.maxDistance = 18
    controls.autoRotate = autoRotate
    controls.autoRotateSpeed = 0.55

    const floor = createStudioFloor(STUDIO_FLOOR_Y, isDark, profile, 4.4)
    scene.add(floor.group)

    // Subtle brushed plinth bar under the wave axis
    const plinth = createLabPlinth(7.2, 1.8, STUDIO_FLOOR_Y + 0.07, isDark, 0.14)
    scene.add(plinth)

    // Axes group
    const axisGroup = new THREE.Group()
    const axisMat = createBrushedMetalMaterial(isDark ? '#6F7E76' : '#5F6D66')
    const brassMat = createBrassMaterial(isDark)

    // Propagation axis (+x)
    const xShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, WAVE_LENGTH + 0.85, profile.latheSegs),
      axisMat,
    )
    xShaft.rotation.z = -Math.PI / 2
    xShaft.position.x = 0.15
    axisGroup.add(xShaft)

    const xHead = new THREE.Mesh(
      new THREE.ConeGeometry(0.085, 0.28, profile.latheSegs),
      brassMat,
    )
    xHead.rotation.z = -Math.PI / 2
    xHead.position.x = WAVE_LENGTH / 2 + 0.6
    axisGroup.add(xHead)

    // Y reference axis at origin start
    const yShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, WAVE_AMP * 2.45, 16),
      axisMat,
    )
    yShaft.position.set(WAVE_START_X - 0.15, 0, 0)
    axisGroup.add(yShaft)

    // Z reference axis at origin start
    const zShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, WAVE_AMP * 2.45, 16),
      axisMat,
    )
    zShaft.rotation.x = Math.PI / 2
    zShaft.position.set(WAVE_START_X - 0.15, 0, 0)
    axisGroup.add(zShaft)

    scene.add(axisGroup)

    // Wave group
    const waveGroup = new THREE.Group()
    scene.add(waveGroup)

    const eColor = isDark ? '#20A889' : '#087F70'
    const bColor = isDark ? '#E09A63' : '#B4652A'

    const eMat = new THREE.MeshPhysicalMaterial({
      color: eColor,
      roughness: 0.36,
      metalness: 0.08,
      clearcoat: 0.3,
    })
    const bMat = new THREE.MeshPhysicalMaterial({
      color: bColor,
      roughness: 0.36,
      metalness: 0.08,
      clearcoat: 0.3,
    })

    const eLineMat = new THREE.LineBasicMaterial({ color: eColor, transparent: true, opacity: 0.95 })
    const bLineMat = new THREE.LineBasicMaterial({ color: bColor, transparent: true, opacity: 0.95 })
    const eFillMat = new THREE.MeshBasicMaterial({
      color: eColor,
      transparent: true,
      opacity: isDark ? 0.14 : 0.12,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const bFillMat = new THREE.MeshBasicMaterial({
      color: bColor,
      transparent: true,
      opacity: isDark ? 0.14 : 0.12,
      side: THREE.DoubleSide,
      depthWrite: false,
    })

    // Reusable vector arrows along wave
    const shaftGeo = new THREE.CylinderGeometry(0.018, 0.018, 1, 12)
    shaftGeo.translate(0, 0.5, 0)
    const headGeo = new THREE.ConeGeometry(0.056, 0.16, 14)

    const eArrows: THREE.Group[] = []
    const bArrows: THREE.Group[] = []
    for (let i = 0; i < SAMPLE_COUNT; i++) {
      const eg = new THREE.Group()
      const eShaft = new THREE.Mesh(shaftGeo, eMat)
      const eHead = new THREE.Mesh(headGeo, eMat)
      eHead.name = 'head'
      eShaft.name = 'shaft'
      eg.add(eShaft, eHead)
      waveGroup.add(eg)
      eArrows.push(eg)

      const bg = new THREE.Group()
      const bShaft = new THREE.Mesh(shaftGeo, bMat)
      const bHead = new THREE.Mesh(headGeo, bMat)
      bHead.name = 'head'
      bShaft.name = 'shaft'
      bg.add(bShaft, bHead)
      waveGroup.add(bg)
      bArrows.push(bg)
    }

    const linePts = 140
    const eLineGeo = new THREE.BufferGeometry()
    eLineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((linePts + 1) * 3), 3))
    const eLine = new THREE.Line(eLineGeo, eLineMat)
    waveGroup.add(eLine)

    const bLineGeo = new THREE.BufferGeometry()
    bLineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((linePts + 1) * 3), 3))
    const bLine = new THREE.Line(bLineGeo, bLineMat)
    waveGroup.add(bLine)

    // Soft translucent ribbon meshes under curves
    const eFillGeo = new THREE.BufferGeometry()
    eFillGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((linePts + 1) * 2 * 3), 3))
    const eFillIndices: number[] = []
    for (let i = 0; i < linePts; i++) {
      const a = i * 2
      eFillIndices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
    eFillGeo.setIndex(eFillIndices)
    const eFillMesh = new THREE.Mesh(eFillGeo, eFillMat)
    waveGroup.add(eFillMesh)

    const bFillGeo = new THREE.BufferGeometry()
    bFillGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((linePts + 1) * 2 * 3), 3))
    bFillGeo.setIndex(eFillIndices)
    const bFillMesh = new THREE.Mesh(bFillGeo, bFillMat)
    waveGroup.add(bFillMesh)

    // Wavelength bracket group
    const lambdaBar = new THREE.Group()
    const lamMat = new THREE.MeshBasicMaterial({ color: isDark ? '#DCE6DF' : '#2C3833' })
    const lamLine = new THREE.Mesh(new THREE.BoxGeometry(1, 0.025, 0.025), lamMat)
    lamLine.name = 'bar'
    const lamLeft = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.16, 0.025), lamMat)
    lamLeft.name = 'left'
    const lamRight = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.16, 0.025), lamMat)
    lamRight.name = 'right'
    lambdaBar.add(lamLine, lamLeft, lamRight)
    waveGroup.add(lambdaBar)

    // Labels group
    const labelsGroup = new THREE.Group()
    scene.add(labelsGroup)

    const rebuildLabels = (dark: boolean) => {
      while (labelsGroup.children.length > 0) {
        const ch = labelsGroup.children.pop() as THREE.Sprite
        ch.material.map?.dispose()
        ch.material.dispose()
      }
      const bg = dark ? 'rgba(20, 28, 24, 0.86)' : 'rgba(248, 250, 248, 0.90)'
      const eLabel = makeLabelSprite('E (y-axis)', dark ? '#20A889' : '#087F70', bg, 1.38)
      eLabel.position.set(WAVE_START_X - 0.15, WAVE_AMP + 0.48, 0)

      const bLabel = makeLabelSprite('B (z-axis)', dark ? '#E09A63' : '#B4652A', bg, 1.38)
      bLabel.position.set(WAVE_START_X - 0.15, 0, WAVE_AMP + 0.48)

      const kLabel = makeLabelSprite('Propagation (+x)', dark ? '#E8EEEC' : '#171B1A', bg, 1.85)
      kLabel.position.set(WAVE_LENGTH / 2 + 0.5, 0.42, 0)

      const lamLabel = makeLabelSprite('λ', dark ? '#E8EEEC' : '#171B1A', bg, 0.56)
      lamLabel.name = 'lambdaLabel'
      lamLabel.position.set(0, -WAVE_AMP - 0.52, 0)

      labelsGroup.add(eLabel, bLabel, kLabel, lamLabel)
    }
    rebuildLabels(isDark)

    const fitCamera = () => {
      const box = new THREE.Box3(
        new THREE.Vector3(-3.9, -1.9, -1.7),
        new THREE.Vector3(4.1, 1.9, 1.7),
      )
      const size = box.getSize(new THREE.Vector3())
      const radius = size.length() * 0.5
      const vFov = THREE.MathUtils.degToRad(camera.fov)
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect)
      const distV = radius / Math.sin(vFov / 2)
      const distH = radius / Math.sin(hFov / 2)
      const dist = Math.max(distV, distH) * 0.88
      controls.target.set(0.05, 0, 0)
      camera.position.copy(controls.target).addScaledVector(DEFAULT_CAM_DIR, dist)
      controls.update()
    }

    const updateWave = () => {
      const p = latestPropsRef.current
      const info = computeEmWave(p.freqExp)
      const k = (2 * Math.PI * info.visualCycles) / WAVE_LENGTH
      const lambdaSpatial = WAVE_LENGTH / info.visualCycles

      const eColorCur = p.isDark ? '#20A889' : '#087F70'
      const bColorCur = p.isDark ? '#E09A63' : '#B4652A'
      eMat.color.set(eColorCur)
      bMat.color.set(bColorCur)
      eLineMat.color.set(eColorCur)
      bLineMat.color.set(bColorCur)
      eFillMat.color.set(eColorCur)
      bFillMat.color.set(bColorCur)
      eFillMat.opacity = p.isDark ? 0.14 : 0.12
      bFillMat.opacity = p.isDark ? 0.14 : 0.12

      // Update curve lines and ribbons
      const ePos = eLine.geometry.getAttribute('position') as THREE.BufferAttribute
      const bPos = bLine.geometry.getAttribute('position') as THREE.BufferAttribute
      const eFillPos = eFillMesh.geometry.getAttribute('position') as THREE.BufferAttribute
      const bFillPos = bFillMesh.geometry.getAttribute('position') as THREE.BufferAttribute

      for (let i = 0; i <= linePts; i++) {
        const u = i / linePts
        const x = WAVE_START_X + u * WAVE_LENGTH
        const amp = Math.sin(k * (x - WAVE_START_X) - p.phase) * WAVE_AMP
        ePos.setXYZ(i, x, amp, 0)
        bPos.setXYZ(i, x, 0, amp)

        eFillPos.setXYZ(i * 2, x, 0, 0)
        eFillPos.setXYZ(i * 2 + 1, x, amp, 0)
        bFillPos.setXYZ(i * 2, x, 0, 0)
        bFillPos.setXYZ(i * 2 + 1, x, 0, amp)
      }
      ePos.needsUpdate = true
      bPos.needsUpdate = true
      eFillPos.needsUpdate = true
      bFillPos.needsUpdate = true

      // Update vector arrows
      for (let i = 0; i < SAMPLE_COUNT; i++) {
        const u = i / (SAMPLE_COUNT - 1)
        const x = WAVE_START_X + u * WAVE_LENGTH
        const val = Math.sin(k * (x - WAVE_START_X) - p.phase) * WAVE_AMP
        const mag = Math.abs(val)
        const sign = val >= 0 ? 1 : -1

        const eg = eArrows[i]
        eg.visible = p.showE && mag > 0.08
        if (eg.visible) {
          eg.position.set(x, 0, 0)
          eg.rotation.set(0, 0, sign > 0 ? 0 : Math.PI)
          const shaft = eg.getObjectByName('shaft') as THREE.Mesh
          const head = eg.getObjectByName('head') as THREE.Mesh
          const shaftLen = Math.max(0.01, mag - 0.14)
          shaft.scale.set(1, shaftLen, 1)
          head.position.set(0, Math.max(0.07, mag - 0.08), 0)
        }

        const bg = bArrows[i]
        bg.visible = p.showB && mag > 0.08
        if (bg.visible) {
          bg.position.set(x, 0, 0)
          bg.rotation.set(sign > 0 ? Math.PI / 2 : -Math.PI / 2, 0, 0)
          const shaft = bg.getObjectByName('shaft') as THREE.Mesh
          const head = bg.getObjectByName('head') as THREE.Mesh
          const shaftLen = Math.max(0.01, mag - 0.14)
          shaft.scale.set(1, shaftLen, 1)
          head.position.set(0, Math.max(0.07, mag - 0.08), 0)
        }
      }

      eLine.visible = p.showE
      eFillMesh.visible = p.showE
      bLine.visible = p.showB
      bFillMesh.visible = p.showB

      // Update wavelength bracket for one crest-to-crest period near center
      const lamStart = Math.max(WAVE_START_X + 0.15, -lambdaSpatial * 0.5)
      const lamEnd = Math.min(WAVE_START_X + WAVE_LENGTH - 0.15, lamStart + lambdaSpatial)
      const lamSpan = Math.max(0.3, lamEnd - lamStart)
      const lamMid = (lamStart + lamEnd) * 0.5
      const lamY = -WAVE_AMP - 0.25
      lambdaBar.position.set(lamMid, lamY, 0)
      ;(lambdaBar.getObjectByName('bar') as THREE.Mesh).scale.set(lamSpan, 1, 1)
      ;(lambdaBar.getObjectByName('left') as THREE.Mesh).position.x = -lamSpan * 0.5
      ;(lambdaBar.getObjectByName('right') as THREE.Mesh).position.x = lamSpan * 0.5
      const lamLbl = labelsGroup.getObjectByName('lambdaLabel')
      if (lamLbl) {
        lamLbl.position.set(lamMid, lamY - 0.28, 0)
      }
    }

    updateWaveRef.current = updateWave
    updateWave()
    fitCamera()

    stateRef.current = {
      renderer,
      scene,
      camera,
      controls,
      profile,
      envTex,
      floor,
      waveGroup,
      axisGroup,
      eArrows,
      bArrows,
      eLine,
      bLine,
      eFillMesh,
      bFillMesh,
      labelsGroup,
      lambdaBar,
      eMat,
      bMat,
      eLineMat,
      bLineMat,
      eFillMat,
      bFillMat,
      fitCamera,
    }

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth
      const h = container.clientHeight
      if (w < 10 || h < 10) return
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
      fitCamera()
    })
    ro.observe(container)

    let rafId = 0
    const animate = () => {
      rafId = requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
      controls.dispose()
      floor.dispose()
      envTex.dispose()
      shaftGeo.dispose()
      headGeo.dispose()
      eLineGeo.dispose()
      bLineGeo.dispose()
      eFillGeo.dispose()
      bFillGeo.dispose()
      eMat.dispose()
      bMat.dispose()
      eLineMat.dispose()
      bLineMat.dispose()
      eFillMat.dispose()
      bFillMat.dispose()
      axisMat.dispose()
      brassMat.dispose()
      lamMat.dispose()
      while (labelsGroup.children.length > 0) {
        const ch = labelsGroup.children.pop() as THREE.Sprite
        ch.material.map?.dispose()
        ch.material.dispose()
      }
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
      stateRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Update theme cleanly when toggled
  useEffect(() => {
    const s = stateRef.current
    if (!s) return
    applyStudioDepthFog(s.scene, isDark, s.profile)
    updateWaveRef.current()
  }, [isDark])

  useEffect(() => {
    const s = stateRef.current
    if (!s) return
    s.controls.autoRotate = autoRotate
  }, [autoRotate])

  useEffect(() => {
    updateWaveRef.current()
  }, [freqExp, phase, showE, showB])

  useEffect(() => {
    if (resetTrigger > 0) stateRef.current?.fitCamera()
  }, [resetTrigger])

  if (!webglOk) {
    return (
      <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-[#D5DFD9] bg-[#F4F7F5] p-6 text-center dark:border-[#344139] dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL is unavailable on this browser
        </p>
        <p className="mt-1.5 max-w-sm text-xs text-[#434D48] dark:text-[#AAB7AE]">
          You can still explore the EM spectrum bands, frequencies, wavelengths, and NCERT uses in the controls panel.
        </p>
      </div>
    )
  }

  return <div ref={containerRef} className="h-full w-full touch-none" />
}
