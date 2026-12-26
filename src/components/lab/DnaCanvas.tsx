import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  DNA_BASE_PAIRS,
  DNA_CODONS,
  DNA_PARTS,
  type DnaPartInfo,
  type DnaTab,
} from '../../data/biology/dnaData'
import {
  FpsQualityGuard,
  addCartoonOutline,
  addNeonEdges,
  applyLabStyleEnvironment,
  attachVisibilityPause,
  createLabStyleFloor,
  createLabStyleLights,
  createStyledLabelSprite,
  createTokenMaterial,
  getLabTheme,
  type LabStyle,
  type LabThemeTokens,
  type SemanticToken,
  type StyleFloorHandle,
  type StyleLightsHandle,
} from './labTheme'
import {
  configureStudioRenderer,
  createStudioEnvironment,
  detectStudioProfile,
  type StudioProfile,
} from './studioSetup'

interface DnaCanvasProps {
  tab: DnaTab
  step: number
  playing: boolean
  speedMul: 0.5 | 1 | 1.5
  labStyle: LabStyle
  isDark: boolean
  resetTrigger: number
  autoRotate: boolean
  onSelectPart?: (part: DnaPartInfo) => void
}

const STUDIO_FLOOR_Y = -2.45
const DEFAULT_CAM_DIR = new THREE.Vector3(0.24, 0.22, 0.94).normalize()

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const c = document.createElement('canvas')
    return Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

function tagPart(obj: THREE.Object3D, partId: string) {
  obj.userData.dnaPartId = partId
}

function styleMesh(
  mesh: THREE.Mesh,
  token: SemanticToken,
  theme: LabThemeTokens,
  partId: string,
  outlineScale = 1.07,
): THREE.Mesh {
  tagPart(mesh, partId)
  if (theme.style === 'cartoon') {
    addCartoonOutline(mesh, theme.outlineColor, outlineScale)
  } else if (theme.style === 'neon') {
    addNeonEdges(mesh, theme.emissive[token] ?? theme.edgeColor, 0.45, 28)
  }
  return mesh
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

function baseToken(base: 'A' | 'T' | 'G' | 'C'): SemanticToken {
  if (base === 'A') return 'atomPrimary'
  if (base === 'T') return 'vectorPrimary'
  if (base === 'G') return 'chargeNeg'
  return 'chargePos'
}

function addTube(
  parent: THREE.Group,
  pts: THREE.Vector3[],
  radius: number,
  mat: THREE.Material,
  theme: LabThemeTokens,
  partId: string,
) {
  const curve = new THREE.CatmullRomCurve3(pts)
  const geo = new THREE.TubeGeometry(curve, Math.max(24, pts.length * 4), radius, 12, false)
  const mesh = new THREE.Mesh(geo, mat)
  styleMesh(mesh, 'bond', theme, partId, 1.09)
  parent.add(mesh)
}

function addConnector(
  parent: THREE.Group,
  a: THREE.Vector3,
  b: THREE.Vector3,
  radius: number,
  mat: THREE.Material,
  token: SemanticToken,
  theme: LabThemeTokens,
  partId: string,
) {
  const diff = new THREE.Vector3().subVectors(b, a)
  const len = Math.max(0.02, diff.length())
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 10), mat)
  mesh.position.copy(a).addScaledVector(diff, 0.5)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize())
  styleMesh(mesh, token, theme, partId, 1.12)
  parent.add(mesh)
}

function buildStructureScene(
  group: THREE.Group,
  step: number,
  theme: LabThemeTokens,
  profile: StudioProfile,
) {
  const count = 12
  const pitch = 3.2 // visual height for 10 bp turn
  const dy = pitch / 10
  const radius = 0.92
  const y0 = -((count - 1) * dy) * 0.5

  const strand1Pts: THREE.Vector3[] = []
  const strand2Pts: THREE.Vector3[] = []
  const bbMat = createTokenMaterial('bond', theme)
  const bbAltMat = createTokenMaterial('apparatusMetal', theme)
  const hMat = createTokenMaterial('atomSecondary', theme)

  for (let i = 0; i < count; i++) {
    const theta = (i * 2 * Math.PI) / 10
    const y = y0 + i * dy
    const p1 = new THREE.Vector3(Math.cos(theta) * radius, y, Math.sin(theta) * radius)
    const p2 = new THREE.Vector3(Math.cos(theta + Math.PI) * radius, y, Math.sin(theta + Math.PI) * radius)
    strand1Pts.push(p1)
    strand2Pts.push(p2)

    if (step >= 1) {
      const bp = DNA_BASE_PAIRS[i % DNA_BASE_PAIRS.length]
      const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5)
      const dir = new THREE.Vector3().subVectors(p2, p1).normalize()
      const leftEnd = mid.clone().addScaledVector(dir, -0.22)
      const rightEnd = mid.clone().addScaledVector(dir, 0.22)

      addConnector(
        group,
        p1,
        leftEnd,
        0.075,
        createTokenMaterial(baseToken(bp.left), theme),
        baseToken(bp.left),
        theme,
        `base${bp.left}`,
      )
      addConnector(
        group,
        p2,
        rightEnd,
        0.075,
        createTokenMaterial(baseToken(bp.right), theme),
        baseToken(bp.right),
        theme,
        `base${bp.right}`,
      )

      // 2 hydrogen bonds for A-T, 3 for G-C
      const hPart = bp.hBonds === 2 ? 'hbond2' : 'hbond3'
      const offsets = bp.hBonds === 2 ? [-0.07, 0.07] : [-0.1, 0, 0.1]
      offsets.forEach((off) => {
        const hb = new THREE.Mesh(
          new THREE.SphereGeometry(0.036, Math.min(12, profile.sphereSegW), 8),
          hMat,
        )
        hb.position.copy(mid).add(new THREE.Vector3(0, off, 0))
        tagPart(hb, hPart)
        group.add(hb)
      })
    }
  }

  addTube(group, strand1Pts, 0.095, bbMat, theme, 'backbone')
  addTube(group, strand2Pts, 0.095, bbAltMat, theme, 'backbone')

  // Antiparallel 5' / 3' labels
  const l5a = createStyledLabelSprite("5′", theme, 'badge', 0.28, 42)
  l5a.position.copy(strand1Pts[0]).add(new THREE.Vector3(0, -0.35, 0))
  const l3a = createStyledLabelSprite("3′", theme, 'badge', 0.28, 42)
  l3a.position.copy(strand1Pts[count - 1]).add(new THREE.Vector3(0, 0.35, 0))
  const l3b = createStyledLabelSprite("3′", theme, 'badge', 0.28, 42)
  l3b.position.copy(strand2Pts[0]).add(new THREE.Vector3(0, -0.35, 0))
  const l5b = createStyledLabelSprite("5′", theme, 'badge', 0.28, 42)
  l5b.position.copy(strand2Pts[count - 1]).add(new THREE.Vector3(0, 0.35, 0))
  group.add(l5a, l3a, l3b, l5b)

  if (step >= 2) {
    const bracketMat = createTokenMaterial('apparatusBrass', theme)
    const bx = 1.45
    const bTop = y0 + 10 * dy
    addConnector(group, new THREE.Vector3(bx, y0, 0), new THREE.Vector3(bx, bTop, 0), 0.025, bracketMat, 'apparatusBrass', theme, 'backbone')
    addConnector(group, new THREE.Vector3(bx - 0.14, y0, 0), new THREE.Vector3(bx + 0.14, y0, 0), 0.025, bracketMat, 'apparatusBrass', theme, 'backbone')
    addConnector(group, new THREE.Vector3(bx - 0.14, bTop, 0), new THREE.Vector3(bx + 0.14, bTop, 0), 0.025, bracketMat, 'apparatusBrass', theme, 'backbone')
    const pLbl = createStyledLabelSprite('Pitch 3.4 nm (10 bp)', theme, 'badge', 0.56, 32)
    pLbl.position.set(bx + 0.95, (y0 + bTop) * 0.5, 0)
    group.add(pLbl)
  }

  if (step >= 1) {
    const leg = createStyledLabelSprite('A=T (2) · G≡C (3)', theme, 'badge', 0.52, 32)
    leg.position.set(0, y0 - 0.72, 0)
    group.add(leg)
  }
}

function buildReplicationScene(group: THREE.Group, step: number, theme: LabThemeTokens) {
  const parentMat = createTokenMaterial('bond', theme)
  const newMat = createTokenMaterial('atomPrimary', theme)
  const primerMat = createTokenMaterial('vectorPrimary', theme)
  const enzymeMat = createTokenMaterial('atomHighlight', theme)
  const polMat = createTokenMaterial('chargeNeg', theme)
  const ligMat = createTokenMaterial('vectorResultant', theme)

  // Left joined parental duplex
  const trunkTop: THREE.Vector3[] = []
  const trunkBot: THREE.Vector3[] = []
  for (let i = 0; i <= 10; i++) {
    const x = -2.8 + i * 0.22
    const a = i * 0.55
    trunkTop.push(new THREE.Vector3(x, Math.sin(a) * 0.32, Math.cos(a) * 0.32))
    trunkBot.push(new THREE.Vector3(x, -Math.sin(a) * 0.32, -Math.cos(a) * 0.32))
  }
  addTube(group, trunkTop, 0.09, parentMat, theme, 'backbone')
  addTube(group, trunkBot, 0.09, parentMat, theme, 'backbone')

  // Opening fork arms
  const forkTop: THREE.Vector3[] = []
  const forkBot: THREE.Vector3[] = []
  const spread = step >= 5 ? 1.25 : 1.0
  for (let i = 0; i <= 10; i++) {
    const t = i / 10
    const x = -0.6 + t * 3.3
    const yOff = 0.25 + t * spread
    forkTop.push(new THREE.Vector3(x, yOff, 0))
    forkBot.push(new THREE.Vector3(x, -yOff, 0))
  }
  addTube(group, forkTop, 0.085, parentMat, theme, 'backbone')
  addTube(group, forkBot, 0.085, parentMat, theme, 'backbone')

  // Helicase ring at the fork
  const helicase = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.14, 14, 28), enzymeMat)
  helicase.rotation.y = Math.PI / 2
  helicase.position.set(-0.55, 0, 0)
  styleMesh(helicase, 'atomHighlight', theme, 'helicase', 1.06)
  group.add(helicase)
  const hLbl = createStyledLabelSprite('Helicase', theme, 'badge', 0.36, 36)
  hLbl.position.set(-0.55, 0.85, 0)
  group.add(hLbl)

  // Step 1: RNA primers
  if (step >= 1) {
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.14), primerMat)
    p1.position.set(2.35, 1.02, 0)
    styleMesh(p1, 'vectorPrimary', theme, 'primer', 1.08)
    group.add(p1)

    const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.14), primerMat)
    p2.position.set(0.25, -0.35, 0)
    styleMesh(p2, 'vectorPrimary', theme, 'primer', 1.08)
    group.add(p2)

    const pLbl = createStyledLabelSprite('RNA primer', theme, 'badge', 0.36, 32)
    pLbl.position.set(2.35, 1.55, 0)
    group.add(pLbl)
  }

  // Step 2: Leading strand (continuous 5' -> 3')
  if (step >= 2) {
    const leadPts = [
      new THREE.Vector3(2.2, 0.94, 0),
      new THREE.Vector3(0.9, 0.49, 0),
      new THREE.Vector3(-0.2, 0.18, 0),
    ]
    addTube(group, leadPts, 0.08, newMat, theme, 'leading')
    const pol1 = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), polMat)
    pol1.position.set(-0.1, 0.25, 0.25)
    styleMesh(pol1, 'chargeNeg', theme, 'dnaPol', 1.08)
    group.add(pol1)
    const lLbl = createStyledLabelSprite('Leading (5′→3′)', theme, 'badge', 0.44, 32)
    lLbl.position.set(1.0, 1.48, 0)
    group.add(lLbl)
  }

  // Step 3: Lagging strand Okazaki fragments
  if (step >= 3 && step < 4) {
    ;[
      [0.3, 0.95],
      [1.15, 1.8],
      [2.0, 2.55],
    ].forEach(([a, b]) => {
      const ya = -(0.25 + ((a + 0.6) / 3.3) * spread) + 0.22
      const yb = -(0.25 + ((b + 0.6) / 3.3) * spread) + 0.22
      addTube(group, [new THREE.Vector3(a, ya, 0), new THREE.Vector3(b, yb, 0)], 0.08, newMat, theme, 'okazaki')
    })
    const oLbl = createStyledLabelSprite('Okazaki fragments', theme, 'badge', 0.46, 32)
    oLbl.position.set(1.25, -1.62, 0)
    group.add(oLbl)
  }

  // Step 4: Ligase seals Okazaki fragments
  if (step >= 4) {
    const lagPts = [
      new THREE.Vector3(-0.2, -0.18, 0),
      new THREE.Vector3(1.1, -0.62, 0),
      new THREE.Vector3(2.55, -1.06, 0),
    ]
    addTube(group, lagPts, 0.08, newMat, theme, 'newStrand')
    const lig = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), ligMat)
    lig.position.set(1.1, -0.7, 0.25)
    styleMesh(lig, 'vectorResultant', theme, 'ligase', 1.09)
    group.add(lig)
    const lLbl = createStyledLabelSprite('DNA Ligase joins', theme, 'badge', 0.46, 32)
    lLbl.position.set(1.1, -1.62, 0)
    group.add(lLbl)
  }

  if (step >= 5) {
    const sLbl = createStyledLabelSprite('Semiconservative: 1 old + 1 new', theme, 'badge', 0.62, 32)
    sLbl.position.set(0.2, 1.92, 0)
    group.add(sLbl)
  }
}

function buildTranscriptionScene(group: THREE.Group, step: number, theme: LabThemeTokens) {
  const dnaMat = createTokenMaterial('bond', theme)
  const rnaMat = createTokenMaterial('atomPrimary', theme)
  const intronMat = createTokenMaterial('chargePos', theme)
  const rnaPolMat = createTokenMaterial('atomHighlight', theme)
  const capMat = createTokenMaterial('apparatusBrass', theme)
  const tailMat = createTokenMaterial('vectorPrimary', theme)

  // DNA bubble (top coding + bottom template)
  const topPts: THREE.Vector3[] = []
  const botPts: THREE.Vector3[] = []
  for (let i = 0; i <= 18; i++) {
    const x = -2.8 + (i / 18) * 5.6
    const bubble = Math.max(0, 1 - Math.pow(x / 1.4, 2)) * 0.65
    topPts.push(new THREE.Vector3(x, 0.35 + bubble, 0))
    botPts.push(new THREE.Vector3(x, -0.35 - bubble, 0))
  }
  addTube(group, topPts, 0.08, dnaMat, theme, 'backbone')
  addTube(group, botPts, 0.08, dnaMat, theme, 'template')

  const tLbl = createStyledLabelSprite('Template (3′→5′)', theme, 'badge', 0.46, 32)
  tLbl.position.set(-1.6, -0.95, 0)
  group.add(tLbl)

  if (step <= 2) {
    const polX = step === 0 ? -0.9 : step === 1 ? 0.15 : 1.15
    const rnaPol = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 18), rnaPolMat)
    rnaPol.scale.set(1.25, 0.9, 0.85)
    rnaPol.position.set(polX, 0.05, 0.1)
    styleMesh(rnaPol, 'atomHighlight', theme, 'rnaPol', 1.06)
    group.add(rnaPol)

    const pLbl = createStyledLabelSprite('RNA Polymerase', theme, 'badge', 0.46, 32)
    pLbl.position.set(polX, 1.42, 0)
    group.add(pLbl)
  }

  // Growing pre-mRNA
  if (step >= 1 && step <= 3) {
    const len = step === 1 ? 1.8 : 3.2
    const mPts = [
      new THREE.Vector3(-1.4, -0.85, 0.2),
      new THREE.Vector3(-0.4, -1.35, 0.25),
      new THREE.Vector3(-1.4 + len, -1.5, 0.25),
    ]
    addTube(group, mPts, 0.085, rnaMat, theme, 'mrna')

    if (step === 3) {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), capMat)
      cap.position.set(-1.62, -0.8, 0.2)
      styleMesh(cap, 'apparatusBrass', theme, 'cap', 1.1)
      group.add(cap)
      const cLbl = createStyledLabelSprite('5′ Cap', theme, 'badge', 0.34, 34)
      cLbl.position.set(-1.62, -1.3, 0.2)
      group.add(cLbl)

      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.16, 0.16), tailMat)
      tail.position.set(2.15, -1.5, 0.25)
      styleMesh(tail, 'vectorPrimary', theme, 'tail', 1.08)
      group.add(tail)
      const aLbl = createStyledLabelSprite('3′ Poly-A tail', theme, 'badge', 0.44, 32)
      aLbl.position.set(2.15, -1.95, 0.25)
      group.add(aLbl)
    }
  }

  // Step 4: Eukaryotic splicing (introns out, exons joined)
  if (step >= 4) {
    const exonGeo = new THREE.BoxGeometry(1.05, 0.22, 0.22)
    ;[-1.4, 0, 1.4].forEach((x, idx) => {
      const ex = new THREE.Mesh(exonGeo, rnaMat)
      ex.position.set(x, -1.45, 0.15)
      styleMesh(ex, 'atomPrimary', theme, 'exon', 1.07)
      group.add(ex)
      const l = createStyledLabelSprite(`Exon ${idx + 1}`, theme, 'badge', 0.34, 32)
      l.position.set(x, -1.88, 0.15)
      group.add(l)
    })
    // Spliced-out intron loops floating above
    ;[-0.7, 0.7].forEach((x) => {
      const intr = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 10, 20), intronMat)
      intr.position.set(x, -0.78, 0.25)
      styleMesh(intr, 'chargePos', theme, 'intron', 1.08)
      group.add(intr)
    })
    const iLbl = createStyledLabelSprite('Introns removed → Mature mRNA', theme, 'badge', 0.62, 32)
    iLbl.position.set(0, -0.18, 0.25)
    group.add(iLbl)
  }
}

function buildTranslationScene(group: THREE.Group, step: number, theme: LabThemeTokens) {
  const mrnaMat = createTokenMaterial('atomPrimary', theme)
  const riboMat = createTokenMaterial('apparatusMetal', theme)
  const trnaMat = createTokenMaterial('vectorPrimary', theme)
  const aaMat = createTokenMaterial('chargePos', theme)
  const codonMat = createTokenMaterial('chargeNeg', theme)

  // mRNA ribbon with codons
  const mrna = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 0.28), mrnaMat)
  mrna.position.set(0, -0.65, 0)
  styleMesh(mrna, 'atomPrimary', theme, 'mrna', 1.05)
  group.add(mrna)

  DNA_CODONS.forEach((c, i) => {
    const x = -2.0 + i * 1.0
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.34), codonMat)
    block.position.set(x, -0.52, 0)
    styleMesh(block, 'chargeNeg', theme, 'codon', 1.06)
    group.add(block)
    const lbl = createStyledLabelSprite(c.codon, theme, 'badge', 0.3, 36)
    lbl.position.set(x, -1.05, 0)
    group.add(lbl)
  })

  // Ribosome position shifts with step
  const riboIdx = Math.min(4, step)
  const rx = -2.0 + riboIdx * 1.0

  // Small subunit (below)
  const smallSub = new THREE.Mesh(new THREE.SphereGeometry(0.68, 22, 14), riboMat)
  smallSub.scale.set(1.25, 0.52, 0.9)
  smallSub.position.set(rx, -0.82, 0)
  styleMesh(smallSub, 'apparatusMetal', theme, 'ribosome', 1.05)
  group.add(smallSub)

  // Large subunit (joins at step >= 1)
  if (step >= 1) {
    const largeSub = new THREE.Mesh(new THREE.SphereGeometry(0.88, 24, 16), riboMat)
    largeSub.scale.set(1.22, 0.72, 0.85)
    largeSub.position.set(rx, 0.25, -0.1)
    styleMesh(largeSub, 'apparatusMetal', theme, 'ribosome', 1.05)
    group.add(largeSub)
  }

  // tRNA with anticodon
  if (step < 4) {
    const trna = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.85, 14), trnaMat)
    trna.position.set(rx, 0.05, 0.35)
    styleMesh(trna, 'vectorPrimary', theme, 'trna', 1.08)
    group.add(trna)
    const acLbl = createStyledLabelSprite(`tRNA (${DNA_CODONS[riboIdx].anticodon})`, theme, 'badge', 0.42, 32)
    acLbl.position.set(rx, 0.65, 0.5)
    group.add(acLbl)
  }

  // Growing polypeptide chain (amino acid beads joined by peptide bonds)
  const chainLen = step === 0 ? 1 : step === 1 ? 2 : step === 2 ? 3 : 4
  const chainPts: THREE.Vector3[] = []
  for (let i = 0; i < chainLen; i++) {
    const p = new THREE.Vector3(rx - i * 0.42, 1.15 + Math.sin(i * 0.8) * 0.14, 0.25)
    chainPts.push(p)
    const aa = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), aaMat)
    aa.position.copy(p)
    styleMesh(aa, 'chargePos', theme, 'peptide', 1.08)
    group.add(aa)
  }
  if (chainPts.length > 1) {
    addTube(group, chainPts, 0.045, aaMat, theme, 'peptide')
  }

  if (step >= 4) {
    const sLbl = createStyledLabelSprite('Stop codon (UAA) · Polypeptide released', theme, 'badge', 0.62, 30)
    sLbl.position.set(0.1, 1.85, 0.2)
    group.add(sLbl)
  }
}

export function DnaCanvas({
  tab,
  step,
  playing,
  speedMul,
  labStyle,
  isDark,
  resetTrigger,
  autoRotate,
  onSelectPart,
}: DnaCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState(true)
  const onSelectRef = useRef(onSelectPart)
  onSelectRef.current = onSelectPart

  const propsRef = useRef({ tab, step, playing, speedMul, labStyle, isDark, autoRotate })
  propsRef.current = { tab, step, playing, speedMul, labStyle, isDark, autoRotate }

  const stateRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    controls: OrbitControls
    envTex: THREE.Texture
    lights: StyleLightsHandle
    floor: StyleFloorHandle
    modelGroup: THREE.Group
    profile: StudioProfile
    fpsGuard: FpsQualityGuard
    active: boolean
    lastTab: string
  } | null>(null)

  const rebuild = () => {
    const st = stateRef.current
    if (!st) return
    const cur = propsRef.current
    const theme = getLabTheme(cur.labStyle, cur.isDark)
    clearGroup(st.modelGroup)

    if (cur.tab === 'structure') buildStructureScene(st.modelGroup, cur.step, theme, st.profile)
    else if (cur.tab === 'replication') buildReplicationScene(st.modelGroup, cur.step, theme)
    else if (cur.tab === 'transcription') buildTranscriptionScene(st.modelGroup, cur.step, theme)
    else buildTranslationScene(st.modelGroup, cur.step, theme)

    if (st.lastTab !== cur.tab) {
      st.lastTab = cur.tab
      const dist = cur.tab === 'structure' ? 7.4 : 8.4
      st.controls.target.set(cur.tab === 'structure' ? 0.25 : 0, 0, 0)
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
    const initTheme = getLabTheme(propsRef.current.labStyle, propsRef.current.isDark)
    const scene = new THREE.Scene()
    scene.userData.__nativeLabTheme = true

    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(mount.clientWidth, 1) / Math.max(mount.clientHeight, 1),
      0.1,
      100,
    )
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    configureStudioRenderer(renderer, profile)
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    const envTex = createStudioEnvironment(renderer)
    applyLabStyleEnvironment(scene, renderer, envTex, initTheme, profile)
    const lights = createLabStyleLights(scene, initTheme)
    const floor = createLabStyleFloor(STUDIO_FLOOR_Y, initTheme, 3.6)
    scene.add(floor.group)

    const modelGroup = new THREE.Group()
    scene.add(modelGroup)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 3.8
    controls.maxDistance = 16

    // Raycast tap/click to inspect any DNA part
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let downX = 0
    let downY = 0
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX
      downY = e.clientY
    }
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(modelGroup.children, true)
      for (const hit of hits) {
        let cur: THREE.Object3D | null = hit.object
        while (cur) {
          const id = cur.userData.dnaPartId as string | undefined
          if (id && DNA_PARTS[id]) {
            onSelectRef.current?.(DNA_PARTS[id])
            return
          }
          cur = cur.parent
        }
      }
    }
    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    renderer.domElement.addEventListener('pointerup', onPointerUp)

    const fpsGuard = new FpsQualityGuard()
    stateRef.current = {
      scene,
      camera,
      renderer,
      controls,
      envTex,
      lights,
      floor,
      modelGroup,
      profile,
      fpsGuard,
      active: true,
      lastTab: '',
    }
    rebuild()

    const detachVis = attachVisibilityPause(mount, (active) => {
      if (stateRef.current) stateRef.current.active = active
    })

    let lastTime = performance.now()
    let rafId = 0
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate)
      const st = stateRef.current
      if (!st || !st.active) {
        lastTime = now
        return
      }
      const dt = Math.min(0.1, (now - lastTime) / 1000)
      lastTime = now

      if (!st.fpsGuard.degraded && st.fpsGuard.sample(dt)) {
        st.floor.update(getLabTheme(propsRef.current.labStyle, propsRef.current.isDark), false)
      }

      if (propsRef.current.playing && propsRef.current.tab === 'structure') {
        st.modelGroup.rotation.y += dt * 0.45 * propsRef.current.speedMul
      }
      controls.autoRotate = propsRef.current.autoRotate
      controls.update()
      renderer.render(scene, camera)
    }
    rafId = requestAnimationFrame(animate)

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
      detachVis()
      ro.disconnect()
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('pointerup', onPointerUp)
      controls.dispose()
      clearGroup(modelGroup)
      lights.dispose()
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
    const theme = getLabTheme(labStyle, isDark)
    applyLabStyleEnvironment(st.scene, st.renderer, st.envTex, theme, st.profile)
    st.lights.update(theme)
    st.floor.update(theme, !st.fpsGuard.degraded)
    rebuild()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, step, labStyle, isDark])

  useEffect(() => {
    const st = stateRef.current
    if (!st || resetTrigger === 0) return
    const dist = tab === 'structure' ? 7.4 : 8.4
    st.controls.target.set(tab === 'structure' ? 0.25 : 0, 0, 0)
    st.camera.position.copy(st.controls.target).addScaledVector(DEFAULT_CAM_DIR, dist)
    st.controls.update()
  }, [resetTrigger, tab])

  if (!webglOk) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-[#F3F7F4] p-6 text-center dark:bg-[#141C18]">
        <p className="text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          WebGL unavailable on this device
        </p>
        <p className="mt-1 max-w-xs text-xs text-[#4A544F] dark:text-[#AAB7AE]">
          You can still step through DNA Structure, Replication, Transcription, and Translation in the controls panel.
        </p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full touch-none" />
}
