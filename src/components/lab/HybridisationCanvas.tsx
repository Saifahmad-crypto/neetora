import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { HybridMolecule } from '../../data/chemistry/hybridisationData'

interface HybridisationCanvasProps {
  molecule: HybridMolecule
  /** 0 = atomic orbitals, 1 = hybrid mixing, 2 = sigma overlap, 3 = pi overlap */
  step: number
  isDark: boolean
  resetTrigger: number
  showHybrids: boolean
  showPOrbitals: boolean
  showSigma: boolean
  showPi: boolean
}

const DEFAULT_CAM_DIR = new THREE.Vector3(0.45, 0.42, 0.79).normalize()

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

function makeTextTexture(
  text: string,
  fg: string,
  bg?: string,
  border?: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 64
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  if (bg) {
    ctx.beginPath()
    ctx.roundRect(14, 10, canvas.width - 28, canvas.height - 20, 14)
    ctx.fillStyle = bg
    ctx.fill()
    if (border) {
      ctx.strokeStyle = border
      ctx.lineWidth = 3
      ctx.stroke()
    }
  }

  ctx.font = '700 32px Inter, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = fg
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 1)

  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function createLabelSprite(
  text: string,
  fg: string,
  scale = 0.65,
  bg?: string,
  border?: string,
): THREE.Sprite {
  const tex = makeTextTexture(text, fg, bg, border)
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

function createDumbbell(
  axis: THREE.Vector3,
  material: THREE.Material,
  lobeDist = 0.88,
  lobeScale: [number, number, number] = [0.7, 1.38, 0.7],
): THREE.Group {
  const group = new THREE.Group()
  const geo = new THREE.SphereGeometry(0.42, 20, 16)
  geo.scale(lobeScale[0], lobeScale[1], lobeScale[2])

  const top = new THREE.Mesh(geo, material)
  top.position.set(0, lobeDist, 0)
  const bot = new THREE.Mesh(geo, material)
  bot.position.set(0, -lobeDist, 0)
  group.add(top, bot)

  const up = new THREE.Vector3(0, 1, 0)
  group.quaternion.setFromUnitVectors(up, axis.clone().normalize())
  return group
}

function createHybridLobe(
  dir: THREE.Vector3,
  material: THREE.Material,
): THREE.Group {
  const group = new THREE.Group()
  const geo = new THREE.SphereGeometry(0.36, 20, 16)
  geo.scale(0.85, 1.42, 0.85)
  const mesh = new THREE.Mesh(geo, material)
  mesh.position.set(0, 0.76, 0)
  group.add(mesh)

  const up = new THREE.Vector3(0, 1, 0)
  group.quaternion.setFromUnitVectors(up, dir.clone().normalize())
  return group
}

function createBondCylinder(
  a: THREE.Vector3,
  b: THREE.Vector3,
  radius: number,
  material: THREE.Material,
): THREE.Mesh {
  const diff = new THREE.Vector3().subVectors(b, a)
  const len = Math.max(diff.length(), 0.1)
  const geo = new THREE.CylinderGeometry(radius, radius, len, 18)
  const mesh = new THREE.Mesh(geo, material)
  const up = new THREE.Vector3(0, 1, 0)
  mesh.quaternion.setFromUnitVectors(up, diff.clone().normalize())
  mesh.position.copy(a).addScaledVector(diff, 0.5)
  return mesh
}

function computeFitDistance(
  molecule: HybridMolecule,
  fovDeg: number,
  aspect: number,
): number {
  const box = new THREE.Box3()
  const expand = (p: THREE.Vector3, r: number) => {
    box.expandByPoint(new THREE.Vector3(p.x - r, p.y - r, p.z - r))
    box.expandByPoint(new THREE.Vector3(p.x + r, p.y + r, p.z + r))
  }
  for (const a of molecule.atoms) {
    expand(new THREE.Vector3(a.position[0], a.position[1], a.position[2]), 0.85)
  }
  if (molecule.unhybridisedP.length > 0) {
    for (const p of molecule.unhybridisedP) {
      const base = molecule.atoms[p.atomIndex]?.position ?? [0, 0, 0]
      const ax = new THREE.Vector3(p.axis[0], p.axis[1], p.axis[2]).normalize()
      const b = new THREE.Vector3(base[0], base[1], base[2])
      expand(b.clone().addScaledVector(ax, 1.45), 0.35)
      expand(b.clone().addScaledVector(ax, -1.45), 0.35)
    }
  }
  const size = new THREE.Vector3()
  box.getSize(size)
  const radius = Math.max(size.length() * 0.5, 2.1)
  const vFov = THREE.MathUtils.degToRad(fovDeg)
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(aspect, 0.55))
  const limitingHalf = Math.min(vFov, hFov) / 2
  return THREE.MathUtils.clamp((radius / Math.sin(limitingHalf)) * 1.26, 4.8, 16)
}

function disposeGroup(group: THREE.Group) {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose()
    }
    if (obj instanceof THREE.Sprite) {
      obj.material.map?.dispose()
      obj.material.dispose()
    }
  })
}

export function HybridisationCanvas({
  molecule,
  step,
  isDark,
  resetTrigger,
  showHybrids,
  showPOrbitals,
  showSigma,
  showPi,
}: HybridisationCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGL())
  const latestRef = useRef({ molecule, step, isDark })
  latestRef.current = { molecule, step, isDark }

  const stateRef = useRef<{
    scene?: THREE.Scene
    camera?: THREE.PerspectiveCamera
    renderer?: THREE.WebGLRenderer
    controls?: OrbitControls
    contentGroup?: THREE.Group
    atomicGroup?: THREE.Group
    hybridGroup?: THREE.Group
    pGroup?: THREE.Group
    sigmaGroup?: THREE.Group
    piGroup?: THREE.Group
    hAtomsGroup?: THREE.Group
    targetCamPos?: THREE.Vector3
    materials?: {
      cMat: THREE.MeshStandardMaterial
      hMat: THREE.MeshStandardMaterial
      atomicSMat: THREE.MeshStandardMaterial
      atomicPMat: THREE.MeshStandardMaterial
      hybridMat: THREE.MeshStandardMaterial
      pOrbMat: THREE.MeshStandardMaterial
      sigmaMat: THREE.MeshStandardMaterial
      piMat: THREE.MeshStandardMaterial
    }
  }>({})

  const fitCamera = (instant = false) => {
    const st = stateRef.current
    const container = containerRef.current
    if (!st.camera || !st.controls || !container) return
    const w = container.clientWidth || 320
    const h = Math.max(container.clientHeight || 360, 1)
    const dist = computeFitDistance(latestRef.current.molecule, st.camera.fov, w / h)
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

    const w0 = container.clientWidth || 320
    const h0 = Math.max(container.clientHeight || 360, 1)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
    renderer.setSize(w0, h0)
    renderer.toneMapping = THREE.NoToneMapping
    container.innerHTML = ''
    container.appendChild(renderer.domElement)
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.touchAction = 'none'

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, w0 / h0, 0.1, 60)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 3.5
    controls.maxDistance = 18
    controls.rotateSpeed = 0.75
    controls.zoomSpeed = 0.85

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x9aa6a0, 1.2)
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.9)
    keyLight.position.set(5, 7, 6)
    const fillLight = new THREE.DirectionalLight(0xeef5f2, 0.45)
    fillLight.position.set(-5, -2, -4)
    scene.add(hemiLight, keyLight, fillLight)

    const materials = {
      cMat: new THREE.MeshStandardMaterial({ color: 0x087f70, roughness: 0.78, metalness: 0.04 }),
      hMat: new THREE.MeshStandardMaterial({ color: 0xf8faf8, roughness: 0.82, metalness: 0.02 }),
      atomicSMat: new THREE.MeshStandardMaterial({ color: 0x6c7c76, roughness: 0.72, metalness: 0, transparent: true, opacity: 0.22, depthWrite: false }),
      atomicPMat: new THREE.MeshStandardMaterial({ color: 0xb86f52, roughness: 0.72, metalness: 0, transparent: true, opacity: 0.2, depthWrite: false }),
      hybridMat: new THREE.MeshStandardMaterial({ color: 0x087f70, roughness: 0.75, metalness: 0, transparent: true, opacity: 0.28, depthWrite: false }),
      pOrbMat: new THREE.MeshStandardMaterial({ color: 0xb86f52, roughness: 0.75, metalness: 0, transparent: true, opacity: 0.3, depthWrite: false }),
      sigmaMat: new THREE.MeshStandardMaterial({ color: 0x4e6e66, roughness: 0.84, metalness: 0.02 }),
      piMat: new THREE.MeshStandardMaterial({ color: 0xb86f52, roughness: 0.78, metalness: 0.02, transparent: true, opacity: 0.58, depthWrite: false }),
    }

    const contentGroup = new THREE.Group()
    scene.add(contentGroup)

    stateRef.current = { scene, camera, renderer, controls, contentGroup, materials }

    let rafId = 0
    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const st = stateRef.current
      if (st.targetCamPos) {
        camera.position.lerp(st.targetCamPos, 0.14)
        controls.target.lerp(new THREE.Vector3(0, 0, 0), 0.14)
        if (camera.position.distanceTo(st.targetCamPos) < 0.025) {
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
      if (stateRef.current.contentGroup) disposeGroup(stateRef.current.contentGroup)
      Object.values(materials).forEach((m) => m.dispose())
      renderer.dispose()
    }
  }, [webglOk])

  // Rebuild molecule geometry cleanly when molecule or theme changes
  useEffect(() => {
    const st = stateRef.current
    if (!st.scene || !st.contentGroup || !st.materials) return

    const mats = st.materials
    st.scene.background = new THREE.Color(isDark ? '#141C18' : '#F3F7F4')
    mats.cMat.color.set(isDark ? '#20A889' : '#087F70')
    mats.hMat.color.set(isDark ? '#E8EEEC' : '#F8FAF8')
    mats.hybridMat.color.set(isDark ? '#20A889' : '#087F70')
    mats.hybridMat.opacity = isDark ? 0.34 : 0.25
    mats.sigmaMat.color.set(isDark ? '#709188' : '#4E6E66')
    mats.piMat.color.set(isDark ? '#C98367' : '#B86F52')
    mats.pOrbMat.color.set(isDark ? '#C98367' : '#B86F52')

    // Clear previous groups
    disposeGroup(st.contentGroup)
    st.contentGroup.clear()

    const cGeo = new THREE.SphereGeometry(0.46, 26, 20)
    const hGeo = new THREE.SphereGeometry(0.3, 22, 16)
    const atomicGroup = new THREE.Group()
    const hybridGroup = new THREE.Group()
    const pGroup = new THREE.Group()
    const sigmaGroup = new THREE.Group()
    const piGroup = new THREE.Group()
    const hAtomsGroup = new THREE.Group()

    const cText = isDark ? '#111815' : '#FFFFFF'
    const labelBg = isDark ? '#19221E' : '#FFFFFF'
    const labelBorder = isDark ? '#344139' : '#D5DFD9'

    // Carbon atoms (always visible) + Hydrogen atoms (visible from step 2)
    molecule.atoms.forEach((a) => {
      const pos = new THREE.Vector3(a.position[0], a.position[1], a.position[2])
      if (a.element === 'C') {
        const mesh = new THREE.Mesh(cGeo, mats.cMat)
        mesh.position.copy(pos)
        st.contentGroup!.add(mesh)
        const lbl = createLabelSprite('C', cText, 0.52)
        lbl.position.copy(pos)
        st.contentGroup!.add(lbl)

        // Unmixed atomic orbitals (2s + 2px + 2py + 2pz) shown at step 0
        const sMesh = new THREE.Mesh(new THREE.SphereGeometry(0.95, 22, 16), mats.atomicSMat)
        sMesh.position.copy(pos)
        atomicGroup.add(sMesh)
        ;([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as const).forEach((ax) => {
          const d = createDumbbell(new THREE.Vector3(ax[0], ax[1], ax[2]), mats.atomicPMat, 0.72, [0.55, 1.15, 0.55])
          d.position.copy(pos)
          atomicGroup.add(d)
        })
      } else {
        const mesh = new THREE.Mesh(hGeo, mats.hMat)
        mesh.position.copy(pos)
        hAtomsGroup.add(mesh)
        const lbl = createLabelSprite('H', '#171B1A', 0.42)
        lbl.position.copy(pos)
        hAtomsGroup.add(lbl)
      }
    })

    // Hybrid orbitals
    molecule.hybridOrbitals.forEach((orb) => {
      const atom = molecule.atoms[orb.atomIndex]
      const lobe = createHybridLobe(
        new THREE.Vector3(orb.dir[0], orb.dir[1], orb.dir[2]),
        mats.hybridMat,
      )
      lobe.position.set(atom.position[0], atom.position[1], atom.position[2])
      hybridGroup.add(lobe)
    })

    // Unhybridised p orbitals
    molecule.unhybridisedP.forEach((pOrb) => {
      const atom = molecule.atoms[pOrb.atomIndex]
      const d = createDumbbell(
        new THREE.Vector3(pOrb.axis[0], pOrb.axis[1], pOrb.axis[2]),
        mats.pOrbMat,
        0.92,
        [0.62, 1.32, 0.62],
      )
      d.position.set(atom.position[0], atom.position[1], atom.position[2])
      pGroup.add(d)
    })

    // Sigma bonds
    molecule.sigmaBonds.forEach((bond, idx) => {
      const pa = molecule.atoms[bond.a].position
      const pb = molecule.atoms[bond.b].position
      const a = new THREE.Vector3(pa[0], pa[1], pa[2])
      const b = new THREE.Vector3(pb[0], pb[1], pb[2])
      sigmaGroup.add(createBondCylinder(a, b, 0.1, mats.sigmaMat))
      if (idx === 0) {
        const mid = a.clone().add(b).multiplyScalar(0.5)
        const lbl = createLabelSprite(
          'σ',
          isDark ? '#2BC29F' : '#087F70',
          0.42,
          labelBg,
          labelBorder,
        )
        lbl.position.copy(mid)
        sigmaGroup.add(lbl)
      }
    })

    // Pi sideways overlap ribbons (above/below or front/back of C–C bond)
    molecule.piBonds.forEach((pb) => {
      const pa = molecule.atoms[pb.a].position
      const pbb = molecule.atoms[pb.b].position
      const a = new THREE.Vector3(pa[0], pa[1], pa[2])
      const b = new THREE.Vector3(pbb[0], pbb[1], pbb[2])
      const ax = new THREE.Vector3(pb.axis[0], pb.axis[1], pb.axis[2]).normalize()
      const offset = 1.02

      const tubeA = createBondCylinder(
        a.clone().addScaledVector(ax, offset),
        b.clone().addScaledVector(ax, offset),
        0.16,
        mats.piMat,
      )
      const tubeB = createBondCylinder(
        a.clone().addScaledVector(ax, -offset),
        b.clone().addScaledVector(ax, -offset),
        0.16,
        mats.piMat,
      )
      piGroup.add(tubeA, tubeB)

      const midTop = a.clone().add(b).multiplyScalar(0.5).addScaledVector(ax, offset + 0.36)
      const lbl = createLabelSprite(
        pb.label,
        isDark ? '#E3A48A' : '#9B5439',
        0.44,
        labelBg,
        labelBorder,
      )
      lbl.position.copy(midTop)
      piGroup.add(lbl)
    })

    st.contentGroup.add(atomicGroup, hybridGroup, pGroup, sigmaGroup, piGroup, hAtomsGroup)
    st.atomicGroup = atomicGroup
    st.hybridGroup = hybridGroup
    st.pGroup = pGroup
    st.sigmaGroup = sigmaGroup
    st.piGroup = piGroup
    st.hAtomsGroup = hAtomsGroup

    fitCamera(false)
  }, [molecule, isDark, webglOk])

  // Apply step + visibility toggles cleanly
  useEffect(() => {
    const st = stateRef.current
    if (st.atomicGroup) st.atomicGroup.visible = step === 0
    if (st.hybridGroup) st.hybridGroup.visible = step >= 1 && showHybrids
    if (st.pGroup) st.pGroup.visible = step >= 1 && showPOrbitals
    if (st.hAtomsGroup) st.hAtomsGroup.visible = step >= 2
    if (st.sigmaGroup) st.sigmaGroup.visible = step >= 2 && showSigma
    if (st.piGroup) st.piGroup.visible = step >= 3 && showPi
  }, [step, showHybrids, showPOrbitals, showSigma, showPi, molecule, isDark, webglOk])

  useEffect(() => {
    if (resetTrigger === 0) return
    fitCamera(false)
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
          WebGL could not be initialized. You can still inspect geometry, bond
          angle, and σ/π counts for {molecule.formula}.
        </p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label={`3D hybridisation model of ${molecule.formula} (${molecule.hybridisation})`}
    />
  )
}
