import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { MechanismId, Sn1SubstrateMode } from '../../data/chemistry/sn1Sn2Data'
import {
  addStudioLighting,
  applyStudioDepthFog,
  configureStudioRenderer,
  createAtomMaterial,
  createBondMaterial,
  createFrostedOrbitalMaterial,
  createStudioEnvironment,
  createStudioFloor,
  createTeardropGeometry,
  detectStudioProfile,
  makeRetinaTextTexture,
  type StudioFloorHandle,
  type StudioProfile,
} from './studioSetup'

interface Sn1Sn2CanvasProps {
  mechanism: MechanismId
  sn1Mode: Sn1SubstrateMode
  progress: number
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
}

const STUDIO_FLOOR_Y = -2.25
const DEFAULT_CAM_DIR = new THREE.Vector3(0.28, 0.34, 0.9).normalize()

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

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function createSymbolSprite(
  text: string,
  fg: string,
  scale = 0.44,
  bg?: string,
  border?: string,
  fontSize = 62,
): THREE.Sprite {
  const tex = makeRetinaTextTexture(text, fg, bg, border, fontSize)
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(scale * 1.65, scale * 0.82, 1)
  sprite.renderOrder = 14
  return sprite
}

function positionCylinderBetween(
  mesh: THREE.Mesh,
  a: THREE.Vector3,
  b: THREE.Vector3,
): void {
  const diff = new THREE.Vector3().subVectors(b, a)
  const len = diff.length()
  if (len < 0.02) {
    mesh.visible = false
    return
  }
  mesh.visible = true
  mesh.scale.set(1, len, 1)
  mesh.position.copy(a).addScaledVector(diff, 0.5)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize())
}

function buildCurvedArrow(
  start: THREE.Vector3,
  control: THREE.Vector3,
  end: THREE.Vector3,
  color: string | number,
  opacity = 0.9,
): THREE.Group {
  const group = new THREE.Group()
  const curve = new THREE.QuadraticBezierCurve3(start, control, end)
  const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.036, 10, false)
  const mat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.38,
    metalness: 0.08,
    transparent: true,
    opacity,
    depthWrite: false,
  })
  const tube = new THREE.Mesh(tubeGeo, mat)
  group.add(tube)

  const tipDir = curve.getTangent(1).normalize()
  const coneGeo = new THREE.ConeGeometry(0.105, 0.25, 14)
  const cone = new THREE.Mesh(coneGeo, mat)
  cone.position.copy(end)
  cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tipDir)
  group.add(cone)
  return group
}

function buildDashedBond(
  start: THREE.Vector3,
  end: THREE.Vector3,
  mat: THREE.Material,
  dots = 5,
): THREE.Group {
  const group = new THREE.Group()
  const geo = new THREE.SphereGeometry(0.055, 12, 10)
  for (let i = 1; i <= dots; i++) {
    const t = i / (dots + 1)
    const dot = new THREE.Mesh(geo, mat)
    dot.position.lerpVectors(start, end, t)
    group.add(dot)
  }
  return group
}

function buildOHGroup(
  sideSign: 1 | -1,
  oMat: THREE.Material,
  hMat: THREE.Material,
  bondMat: THREE.Material,
  profile: StudioProfile,
  labelText: string,
  fgColor: string,
  bgColor: string,
  borderColor: string,
): THREE.Group {
  const g = new THREE.Group()
  const oMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, profile.sphereSegW, profile.sphereSegH),
    oMat,
  )
  g.add(oMesh)
  const hPos = new THREE.Vector3(sideSign * 0.42, 0.32, 0)
  const hMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, profile.sphereSegW, profile.sphereSegH),
    hMat,
  )
  hMesh.position.copy(hPos)
  g.add(hMesh)

  const bondGeo = new THREE.CylinderGeometry(0.055, 0.055, 1, 12)
  const bond = new THREE.Mesh(bondGeo, bondMat)
  positionCylinderBetween(bond, new THREE.Vector3(0, 0, 0), hPos)
  g.add(bond)

  const lbl = createSymbolSprite(labelText, fgColor, 0.42, bgColor, borderColor, 50)
  lbl.position.set(0, -0.58, 0)
  g.add(lbl)
  return g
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

function fitCamera(
  group: THREE.Group,
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls,
  viewDir: THREE.Vector3,
  distanceScale = 1.18,
): void {
  const box = new THREE.Box3().setFromObject(group)
  if (box.isEmpty()) return
  const center = box.getCenter(new THREE.Vector3())
  const size = box.getSize(new THREE.Vector3())
  const radius = Math.max(size.length() * 0.5, 2.1)
  const vFov = THREE.MathUtils.degToRad(camera.fov)
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect)
  const minFov = Math.min(vFov, hFov)
  const dist = Math.max(radius / Math.sin(minFov / 2), 4.8) * distanceScale
  camera.position.copy(center).addScaledVector(viewDir, dist)
  controls.target.copy(center)
  controls.update()
}

export function Sn1Sn2Canvas({
  mechanism,
  sn1Mode,
  progress,
  isDark,
  resetTrigger,
  autoRotate,
}: Sn1Sn2CanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const stateRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    envTex: THREE.Texture
    floor: StudioFloorHandle
    modelGroup: THREE.Group
    profile: StudioProfile
    lastKey: string
  } | null>(null)

  const propsRef = useRef({
    mechanism,
    sn1Mode,
    progress,
    isDark,
    autoRotate,
  })
  propsRef.current = { mechanism, sn1Mode, progress, isDark, autoRotate }

  const rebuildScene = () => {
    const st = stateRef.current
    if (!st) return
    const { mechanism: mech, sn1Mode: mode, progress: prog, isDark: dark } = propsRef.current
    const { modelGroup, profile } = st

    clearGroup(modelGroup)

    const cColor = dark ? '#20A889' : '#087F70'
    const hColor = dark ? '#E8EEEC' : '#F8FAF8'
    const brColor = dark ? '#B86A5C' : '#9E5346'
    const oColor = dark ? '#CF6B62' : '#B24A42'
    const ch3Color = dark ? '#7E8C84' : '#58665E'
    const c2h5Color = dark ? '#6E8CA8' : '#4B6B8A'
    const bondColor = dark ? '#6B7A73' : '#9BA8A1'
    const arrowColor = dark ? '#E09A63' : '#B4652A'
    const orbitalColor = dark ? '#6CA99B' : '#3E8A7A'
    const fgText = dark ? '#F1F5F2' : '#171B1A'
    const bgBadge = dark ? 'rgba(20, 28, 24, 0.88)' : 'rgba(255, 255, 255, 0.92)'
    const borderBadge = dark ? '#344139' : '#C8D6CE'
    const cText = dark ? '#F8FAF8' : '#FFFFFF'

    const cMat = createAtomMaterial(cColor)
    const hMat = createAtomMaterial(hColor)
    const brMat = createAtomMaterial(brColor)
    const oMat = createAtomMaterial(oColor)
    const ch3Mat = createAtomMaterial(ch3Color)
    const c2h5Mat = createAtomMaterial(c2h5Color)
    const bondMat = createBondMaterial(bondColor)
    const partialMat = createFrostedOrbitalMaterial(arrowColor, 0.72)
    const orbitalMat = createFrostedOrbitalMaterial(orbitalColor, 0.34)
    const bondGeoUnit = new THREE.CylinderGeometry(0.068, 0.068, 1, profile.lowEnd ? 12 : 18)

    if (mech === 'sn2') {
      const t = clamp01(prog / 100)
      // C at origin
      const cMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, profile.sphereSegW, profile.sphereSegH),
        cMat,
      )
      modelGroup.add(cMesh)
      const cLbl = createSymbolSprite('C', cText, 0.42)
      modelGroup.add(cLbl)

      // 3 H atoms flip across x=0 plane (Walden inversion)
      const hX = lerp(-0.46, 0.46, smoothstep(0.18, 0.82, t))
      const hRad = 1.24
      for (let i = 0; i < 3; i++) {
        const ang = Math.PI / 2 + (i * 2 * Math.PI) / 3
        const pos = new THREE.Vector3(hX, Math.sin(ang) * hRad, Math.cos(ang) * hRad)
        const hMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, profile.sphereSegW, profile.sphereSegH),
          hMat,
        )
        hMesh.position.copy(pos)
        modelGroup.add(hMesh)

        const bond = new THREE.Mesh(bondGeoUnit, bondMat)
        positionCylinderBetween(bond, new THREE.Vector3(0, 0, 0), pos)
        modelGroup.add(bond)

        const lbl = createSymbolSprite('H', '#171B1A', 0.32)
        lbl.position.copy(pos)
        modelGroup.add(lbl)
      }

      // Leaving Br along +x
      const brX =
        t < 0.5
          ? lerp(1.38, 1.78, smoothstep(0.12, 0.5, t))
          : lerp(1.78, 3.1, smoothstep(0.5, 0.92, t))
      const brPos = new THREE.Vector3(brX, 0, 0)
      const brMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.44, profile.sphereSegW, profile.sphereSegH),
        brMat,
      )
      brMesh.position.copy(brPos)
      modelGroup.add(brMesh)
      const brLbl = createSymbolSprite(t > 0.68 ? 'Br⁻' : 'Br', '#FFFFFF', 0.44)
      brLbl.position.copy(brPos)
      modelGroup.add(brLbl)

      if (t < 0.42) {
        const brBond = new THREE.Mesh(bondGeoUnit, bondMat)
        positionCylinderBetween(brBond, new THREE.Vector3(0, 0, 0), brPos)
        modelGroup.add(brBond)
      } else if (t < 0.86) {
        modelGroup.add(buildDashedBond(new THREE.Vector3(0.4, 0, 0), new THREE.Vector3(brX - 0.42, 0, 0), partialMat))
      }

      // Attacking OH- along -x
      const ohX =
        t < 0.5
          ? lerp(-3.1, -1.78, smoothstep(0.08, 0.5, t))
          : lerp(-1.78, -1.32, smoothstep(0.5, 0.88, t))
      const ohPos = new THREE.Vector3(ohX, 0, 0)
      const ohGroup = buildOHGroup(
        -1,
        oMat,
        hMat,
        bondMat,
        profile,
        t < 0.52 ? 'OH⁻' : 'OH',
        fgText,
        bgBadge,
        borderBadge,
      )
      ohGroup.position.copy(ohPos)
      modelGroup.add(ohGroup)

      if (t > 0.62) {
        const ohBond = new THREE.Mesh(bondGeoUnit, bondMat)
        positionCylinderBetween(ohBond, new THREE.Vector3(0, 0, 0), ohPos)
        modelGroup.add(ohBond)
      } else if (t > 0.16) {
        modelGroup.add(buildDashedBond(new THREE.Vector3(ohX + 0.34, 0, 0), new THREE.Vector3(-0.4, 0, 0), partialMat))
      }

      // Curved electron-pushing arrows
      if (t < 0.60) {
        modelGroup.add(
          buildCurvedArrow(
            new THREE.Vector3(ohX + 0.2, 0.46, 0.12),
            new THREE.Vector3(ohX * 0.48, 1.05, 0.18),
            new THREE.Vector3(-0.45, 0.44, 0.08),
            arrowColor,
            0.92,
          ),
        )
      }
      if (t > 0.06 && t < 0.72) {
        modelGroup.add(
          buildCurvedArrow(
            new THREE.Vector3(0.68, 0.26, 0.14),
            new THREE.Vector3(brX * 0.68, 0.96, 0.18),
            new THREE.Vector3(brX - 0.18, 0.46, 0.1),
            arrowColor,
            0.9,
          ),
        )
      }

      // Transition state badge
      if (t >= 0.34 && t <= 0.66) {
        const tsBadge = createSymbolSprite('TS‡ (5-coord)', fgText, 0.56, bgBadge, borderBadge, 40)
        tsBadge.position.set(0, 1.92, 0)
        modelGroup.add(tsBadge)
      }
    } else {
      // SN1 mechanism
      const t = clamp01(prog / 100)
      const isChiral = mode === 'chiral'

      const buildSubstituents = (
        parent: THREE.Group,
        xTilt: number,
        showLabels: boolean,
      ) => {
        const specs = isChiral
          ? [
              { label: 'CH₃', colorMat: ch3Mat, r: 0.34, txt: '#FFFFFF' },
              { label: 'C₂H₅', colorMat: c2h5Mat, r: 0.39, txt: '#FFFFFF' },
              { label: 'H', colorMat: hMat, r: 0.24, txt: '#171B1A' },
            ]
          : [
              { label: 'CH₃', colorMat: ch3Mat, r: 0.34, txt: '#FFFFFF' },
              { label: 'CH₃', colorMat: ch3Mat, r: 0.34, txt: '#FFFFFF' },
              { label: 'CH₃', colorMat: ch3Mat, r: 0.34, txt: '#FFFFFF' },
            ]
        const rad = 1.32
        specs.forEach((sp, i) => {
          const ang = Math.PI / 2 + (i * 2 * Math.PI) / 3
          const pos = new THREE.Vector3(xTilt, Math.sin(ang) * rad, Math.cos(ang) * rad)
          const mesh = new THREE.Mesh(
            new THREE.SphereGeometry(sp.r, profile.sphereSegW, profile.sphereSegH),
            sp.colorMat,
          )
          mesh.position.copy(pos)
          parent.add(mesh)

          const bond = new THREE.Mesh(bondGeoUnit, bondMat)
          positionCylinderBetween(bond, new THREE.Vector3(0, 0, 0), pos)
          parent.add(bond)

          if (showLabels) {
            const lbl = createSymbolSprite(sp.label, sp.txt, sp.label.length > 2 ? 0.34 : 0.36)
            lbl.position.copy(pos)
            parent.add(lbl)
          }
        })
      }

      if (t < 0.84) {
        // Single central species (ionisation -> planar carbocation -> dual attack)
        const cMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.42, profile.sphereSegW, profile.sphereSegH),
          cMat,
        )
        modelGroup.add(cMesh)
        const cTextLbl = t >= 0.42 && t < 0.78 ? 'C⁺' : isChiral ? 'C*' : 'C'
        const cLbl = createSymbolSprite(cTextLbl, cText, 0.46)
        modelGroup.add(cLbl)

        // Flatten from -0.44 -> 0 as Br leaves
        const xTilt = lerp(-0.44, 0, smoothstep(0.14, 0.46, t))
        buildSubstituents(modelGroup, xTilt, true)

        // Leaving Br moves to +x
        if (t < 0.76) {
          const brX =
            t < 0.42
              ? lerp(1.38, 2.55, smoothstep(0.08, 0.42, t))
              : lerp(2.55, 3.35, smoothstep(0.42, 0.76, t))
          const brPos = new THREE.Vector3(brX, 0, 0)
          const brMesh = new THREE.Mesh(
            new THREE.SphereGeometry(0.44, profile.sphereSegW, profile.sphereSegH),
            brMat,
          )
          brMesh.position.copy(brPos)
          modelGroup.add(brMesh)
          const brLbl = createSymbolSprite(t > 0.30 ? 'Br⁻' : 'Br', '#FFFFFF', 0.44)
          brLbl.position.copy(brPos)
          modelGroup.add(brLbl)

          if (t < 0.22) {
            const brBond = new THREE.Mesh(bondGeoUnit, bondMat)
            positionCylinderBetween(brBond, new THREE.Vector3(0, 0, 0), brPos)
            modelGroup.add(brBond)
          } else if (t < 0.44) {
            modelGroup.add(buildDashedBond(new THREE.Vector3(0.42, 0, 0), new THREE.Vector3(brX - 0.42, 0, 0), partialMat))
          }

          // Curved arrow for C-Br bond cleavage
          if (t > 0.06 && t < 0.44) {
            modelGroup.add(
              buildCurvedArrow(
                new THREE.Vector3(0.72, 0.24, 0.14),
                new THREE.Vector3(brX * 0.65, 0.96, 0.18),
                new THREE.Vector3(brX - 0.18, 0.44, 0.1),
                arrowColor,
                0.9,
              ),
            )
          }
        }

        // Empty p orbital lobes on planar carbocation
        if (t >= 0.38 && t <= 0.80) {
          const lobeAlpha =
            t < 0.56
              ? lerp(0.05, 0.36, smoothstep(0.38, 0.54, t))
              : lerp(0.36, 0.14, smoothstep(0.64, 0.80, t))
          const activeOrbMat = orbitalMat.clone()
          activeOrbMat.opacity = lobeAlpha
          const lobeGeo = createTeardropGeometry(1.18, 0.42, profile.latheSegs)
          const lobePos = new THREE.Mesh(lobeGeo, activeOrbMat)
          lobePos.rotation.z = -Math.PI / 2
          lobePos.position.set(0.24, 0, 0)
          modelGroup.add(lobePos)

          const lobeNeg = new THREE.Mesh(lobeGeo, activeOrbMat)
          lobeNeg.rotation.z = Math.PI / 2
          lobeNeg.position.set(-0.24, 0, 0)
          modelGroup.add(lobeNeg)

          const planBadge = createSymbolSprite(
            'Planar sp² carbocation',
            fgText,
            0.58,
            bgBadge,
            borderBadge,
            34,
          )
          planBadge.position.set(0, 1.98, 0)
          modelGroup.add(planBadge)
        }

        // Attack from BOTH sides (front +x and back -x)
        if (t >= 0.60) {
          const ohDist = lerp(2.85, 1.62, smoothstep(0.60, 0.84, t))
          const leftOH = buildOHGroup(
            -1,
            oMat,
            hMat,
            bondMat,
            profile,
            'OH⁻ (50%)',
            fgText,
            bgBadge,
            borderBadge,
          )
          leftOH.position.set(-ohDist, 0, 0)
          modelGroup.add(leftOH)

          const rightOH = buildOHGroup(
            1,
            oMat,
            hMat,
            bondMat,
            profile,
            'OH⁻ (50%)',
            fgText,
            bgBadge,
            borderBadge,
          )
          rightOH.position.set(ohDist, 0, 0)
          modelGroup.add(rightOH)

          // Dual curved arrows
          modelGroup.add(
            buildCurvedArrow(
              new THREE.Vector3(-ohDist + 0.18, 0.45, 0.12),
              new THREE.Vector3(-ohDist * 0.48, 1.08, 0.16),
              new THREE.Vector3(-0.46, 0.42, 0.08),
              arrowColor,
              0.92,
            ),
          )
          modelGroup.add(
            buildCurvedArrow(
              new THREE.Vector3(ohDist - 0.18, 0.45, 0.12),
              new THREE.Vector3(ohDist * 0.48, 1.08, 0.16),
              new THREE.Vector3(0.46, 0.42, 0.08),
              arrowColor,
              0.92,
            ),
          )
        }
      } else {
        // Racemic 50:50 product pair side-by-side
        const pairOffset = 2.05

        // Left: Inversion (OH on -x)
        const invGroup = new THREE.Group()
        invGroup.position.set(-pairOffset, 0, 0)
        const cInv = new THREE.Mesh(
          new THREE.SphereGeometry(0.4, profile.sphereSegW, profile.sphereSegH),
          cMat,
        )
        invGroup.add(cInv)
        invGroup.add(createSymbolSprite(isChiral ? 'C*' : 'C', cText, 0.42))
        buildSubstituents(invGroup, 0.42, true)
        const ohInv = buildOHGroup(
          -1,
          oMat,
          hMat,
          bondMat,
          profile,
          'OH',
          fgText,
          bgBadge,
          borderBadge,
        )
        ohInv.position.set(-1.3, 0, 0)
        invGroup.add(ohInv)
        const invBond = new THREE.Mesh(bondGeoUnit, bondMat)
        positionCylinderBetween(invBond, new THREE.Vector3(0, 0, 0), new THREE.Vector3(-1.3, 0, 0))
        invGroup.add(invBond)
        const invBadge = createSymbolSprite(
          isChiral ? '50% Inversion (−)' : '50% Inversion',
          fgText,
          0.62,
          bgBadge,
          borderBadge,
          36,
        )
        invBadge.position.set(-0.2, 1.9, 0)
        invGroup.add(invBadge)
        modelGroup.add(invGroup)

        // Right: Retention (OH on +x)
        const retGroup = new THREE.Group()
        retGroup.position.set(pairOffset, 0, 0)
        const cRet = new THREE.Mesh(
          new THREE.SphereGeometry(0.4, profile.sphereSegW, profile.sphereSegH),
          cMat,
        )
        retGroup.add(cRet)
        retGroup.add(createSymbolSprite(isChiral ? 'C*' : 'C', cText, 0.42))
        buildSubstituents(retGroup, -0.42, true)
        const ohRet = buildOHGroup(
          1,
          oMat,
          hMat,
          bondMat,
          profile,
          'OH',
          fgText,
          bgBadge,
          borderBadge,
        )
        ohRet.position.set(1.3, 0, 0)
        retGroup.add(ohRet)
        const retBond = new THREE.Mesh(bondGeoUnit, bondMat)
        positionCylinderBetween(retBond, new THREE.Vector3(0, 0, 0), new THREE.Vector3(1.3, 0, 0))
        retGroup.add(retBond)
        const retBadge = createSymbolSprite(
          isChiral ? '50% Retention (+)' : '50% Retention',
          fgText,
          0.62,
          bgBadge,
          borderBadge,
          36,
        )
        retBadge.position.set(0.2, 1.9, 0)
        retGroup.add(retBadge)
        modelGroup.add(retGroup)

        const racBadge = createSymbolSprite('Racemic Mixture (±)', fgText, 0.64, bgBadge, borderBadge, 36)
        racBadge.position.set(0, -1.85, 0)
        modelGroup.add(racBadge)
      }
    }

    const fitKey = `${mech}-${mode}-${prog >= 84 && mech === 'sn1' ? 'racemic' : 'single'}`
    if (st.lastKey !== fitKey) {
      st.lastKey = fitKey
      fitCamera(modelGroup, st.camera, st.controls, DEFAULT_CAM_DIR, prog >= 84 && mech === 'sn1' ? 1.06 : 1.15)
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
    camera.position.set(2.2, 2.6, 7.2)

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
    controls.minDistance = 3.2
    controls.maxDistance = 16
    controls.autoRotateSpeed = 1.4

    stateRef.current = {
      scene,
      camera,
      renderer,
      controls,
      envTex,
      floor,
      modelGroup,
      profile,
      lastKey: '',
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
  }, [mechanism, sn1Mode, progress, isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    fitCamera(
      st.modelGroup,
      st.camera,
      st.controls,
      DEFAULT_CAM_DIR,
      progress >= 84 && mechanism === 'sn1' ? 1.06 : 1.15,
    )
  }, [resetTrigger, mechanism, progress])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          You can still use the step slider, energy profile, and NCERT rate law notes in the panel.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
