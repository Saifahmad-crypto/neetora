import {
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
} from 'lucide-react'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { useTheme } from '../context/ThemeContext'
import {
  DNA_NOTE,
  DNA_TABS,
  type DnaPartInfo,
  type DnaTab,
} from '../data/biology/dnaData'
import { LabStyleSwitcher } from '../components/lab/LabStyleSwitcher'
import { readLabStyle, setActiveLabStyle, type LabStyle } from '../components/lab/labTheme'
import { LcrResonanceGraph } from '../components/lab/LcrResonanceGraph'
import {
  LCR_NOTE,
  computeLcr,
  type LcrParams,
} from '../data/physics/lcrData'
import {
  BERNOULLI_NOTE,
  computeBernoulli,
  type BernoulliParams,
} from '../data/physics/bernoulliData'
import { KineticSpeedGraph } from '../components/lab/KineticSpeedGraph'
import {
  GAS_PRESETS,
  KINETIC_NOTE,
  computeKineticReadout,
  type KineticParams,
} from '../data/physics/kineticTheoryData'
import {
  EM_SPECTRUM_BANDS,
  EM_WAVES_NOTE,
  computeEmWave,
} from '../data/physics/emWavesData'
import {
  CAPACITOR_NOTE,
  computeCapacitor,
  type CapacitorParams,
} from '../data/physics/capacitorData'
import {
  GAUSS_NOTE,
  computeGaussReadout,
  type GaussMode,
} from '../data/physics/gaussData'
import { OrbitEnergyGraph } from '../components/lab/OrbitEnergyGraph'
import {
  ORBIT_NOTE,
  computeOrbitReadout,
} from '../data/physics/orbitData'
import {
  CIRCULAR_NOTE,
  PROJECTILE_NOTE,
  computeProjectile,
  type ProjectileTab,
} from '../data/physics/projectileData'
import { PhotoelectricGraphs } from '../components/lab/PhotoelectricGraphs'
import {
  PHOTOELECTRIC_METALS,
  PHOTOELECTRIC_NOTE,
  computePhotoelectric,
} from '../data/physics/photoelectricData'
import {
  BOHR_MODEL_NOTE,
  bohrEnergyEv,
  computeBohrTransition,
} from '../data/physics/bohrData'
import { PnIvGraph } from '../components/lab/PnIvGraph'
import {
  PN_NOTE,
  RECTIFIER_NOTE,
  computePnReadout,
  type PnMode,
} from '../data/physics/pnJunctionData'
import { ShmGraphs } from '../components/lab/ShmGraphs'
import {
  SHM_NOTE,
  WAVES_NOTE,
  computePendulumShm,
  computeSpringShm,
  computeWaveReadout,
  type ShmMode,
  type WaveType,
} from '../data/physics/shmWavesData'
import {
  YDSE_NOTE,
  computeYdseReadout,
  type YdseParams,
} from '../data/physics/ydseData'
import { PrismDeviationGraph } from '../components/lab/PrismDeviationGraph'
import {
  PRISM_ANGLE_DEG,
  PRISM_MEAN_N,
  PRISM_NOTE,
  RAY_OPTICS_SIGN_NOTE,
  RAY_OPTICS_TABS,
  computeOpticsReadout,
  computePrismMinimumDeviation,
  computePrismRay,
  type RayOpticsTab,
} from '../data/physics/rayOpticsData'
import {
  ROLLING_BODIES,
  ROTATIONAL_NOTE,
  computeRollingStats,
} from '../data/physics/rotationalData'
import {
  ELECTRIC_FIELD_NOTE,
  computeDipoleReadout,
  type DipoleParams,
  type ElectricMode,
} from '../data/physics/electricFieldData'
import { EmiGraphs } from '../components/lab/EmiGraphs'
import {
  FARADAY_NOTE,
  classifyCoilAngle,
  computeGeneratorAtAngle,
  type EmiTab,
  type GeneratorParams,
} from '../data/physics/emiData'
import {
  computeCurrentFieldT,
  type CurrentFieldParams,
  type CurrentTab,
} from '../data/physics/currentFieldData'
import {
  MAGNETIC_CHARGE_NOTE,
  computeMagneticReadout,
  type MagneticParams,
} from '../data/physics/magneticChargeData'
import { LabGalleryHub } from '../components/lab/LabGalleryHub'
import { LabActiveHeader } from '../components/lab/LabActiveHeader'
import {
  getLabEntry,
  pushRecentLab,
  readRecentLabs,
  resolveSimParam,
  type LabSimKey,
} from '../data/labCatalog'
import { LeChatelierGraph } from '../components/lab/LeChatelierGraph'
import {
  LE_CHATELIER_NOTE,
  computeEquilibriumTarget,
  type ConcSample,
} from '../data/chemistry/leChatelierData'
import {
  OSMOSIS_NOTE,
  computeOsmosis,
} from '../data/chemistry/osmosisData'
import {
  EAS_REACTIONS,
  EAS_STEPS,
  getEasReaction,
  type EasReactionId,
} from '../data/chemistry/benzeneSubData'
import { CftDiagram } from '../components/lab/CftDiagram'
import {
  CFT_NOTE,
  CFT_ORBITALS,
  computeCftFilling,
  type CftField,
  type CftGeometry,
  type CftOrbitalId,
} from '../data/chemistry/cftData'
import {
  DIPOLE_MOLECULES,
  NH3_NF3_COMPARE_NOTE,
  getDipoleMolecule,
  type DipoleMoleculeId,
} from '../data/chemistry/dipoleData'
import {
  RESONANCE_IMPORTANT_NOTE,
  RESONANCE_MOLECULES,
  RESONANCE_STAGES,
  getResonanceMolecule,
  type ResonanceMoleculeId,
  type ResonanceStage,
} from '../data/chemistry/resonanceData'
import { CollisionEnergyGraph } from '../components/lab/CollisionEnergyGraph'
import {
  COLLISION_NOTE,
  activeActivationEnergy,
} from '../data/chemistry/collisionData'
import {
  HBOND_MODES,
  getHBondSpec,
  type HBondMode,
} from '../data/chemistry/hbondData'
import {
  DANIELL_E0_CELL,
  DANIELL_NOTE,
  computeDaniellReadout,
} from '../data/chemistry/daniellData'
import { MoDiagram } from '../components/lab/MoDiagram'
import {
  MO_MOLECULES,
  fillMoElectrons,
  getMoMolecule,
  type MoMoleculeId,
} from '../data/chemistry/moData'
import { Sn1Sn2EnergyGraph } from '../components/lab/Sn1Sn2EnergyGraph'
import {
  SN1_CHIRAL_EQUATION,
  SN1_CHIRAL_NOTE,
  SN1_SPEC,
  SN2_SPEC,
  getActiveMechanismStep,
  type MechanismId,
  type Sn1SubstrateMode,
} from '../data/chemistry/sn1Sn2Data'
import { EthaneEnergyGraph } from '../components/lab/EthaneEnergyGraph'
import {
  ETHANE_INFO,
  classifyEthaneConformation,
  type EthaneView,
} from '../data/chemistry/ethaneData'
import {
  ATOMIC_ORBITALS,
  BOUNDARY_SURFACE_NOTE,
  getOrbitalSpec,
  type OrbitalId,
} from '../data/chemistry/orbitalsData'
import {
  COORD_GEOMETRIES,
  COORD_ISOMERS,
  getCoordGeometry,
  getCoordIsomer,
  type CoordGeometryId,
  type CoordIsomerId,
  type CoordTab,
} from '../data/chemistry/coordinationData'
import {
  GEOMETRICAL_INFO,
  OPTICAL_GROUPS,
  OPTICAL_INFO,
  type IsomerTab,
} from '../data/chemistry/isomerismData'
import {
  HYBRIDISATION_MOLECULES,
  HYBRIDISATION_STEPS,
  getHybridMolecule,
  type HybridMoleculeId,
} from '../data/chemistry/hybridisationData'
import {
  VALID_BOND_PAIRS,
  VSEPR_ENTRIES,
  getValidLonePairsForBondPairs,
  getVseprEntry,
} from '../data/chemistry/vseprData'

const VseprCanvas = lazy(() =>
  import('../components/lab/VseprCanvas').then((m) => ({ default: m.VseprCanvas })),
)

const HybridisationCanvas = lazy(() =>
  import('../components/lab/HybridisationCanvas').then((m) => ({
    default: m.HybridisationCanvas,
  })),
)

const IsomerismCanvas = lazy(() =>
  import('../components/lab/IsomerismCanvas').then((m) => ({
    default: m.IsomerismCanvas,
  })),
)

const CoordinationCanvas = lazy(() =>
  import('../components/lab/CoordinationCanvas').then((m) => ({
    default: m.CoordinationCanvas,
  })),
)

const OrbitalsCanvas = lazy(() =>
  import('../components/lab/OrbitalsCanvas').then((m) => ({
    default: m.OrbitalsCanvas,
  })),
)

const EthaneCanvas = lazy(() =>
  import('../components/lab/EthaneCanvas').then((m) => ({
    default: m.EthaneCanvas,
  })),
)

const Sn1Sn2Canvas = lazy(() =>
  import('../components/lab/Sn1Sn2Canvas').then((m) => ({
    default: m.Sn1Sn2Canvas,
  })),
)

const MoCanvas = lazy(() =>
  import('../components/lab/MoCanvas').then((m) => ({
    default: m.MoCanvas,
  })),
)

const DaniellCanvas = lazy(() =>
  import('../components/lab/DaniellCanvas').then((m) => ({
    default: m.DaniellCanvas,
  })),
)

const HBondCanvas = lazy(() =>
  import('../components/lab/HBondCanvas').then((m) => ({
    default: m.HBondCanvas,
  })),
)

const CollisionCanvas = lazy(() =>
  import('../components/lab/CollisionCanvas').then((m) => ({
    default: m.CollisionCanvas,
  })),
)

const ResonanceCanvas = lazy(() =>
  import('../components/lab/ResonanceCanvas').then((m) => ({
    default: m.ResonanceCanvas,
  })),
)

const DipoleCanvas = lazy(() =>
  import('../components/lab/DipoleCanvas').then((m) => ({
    default: m.DipoleCanvas,
  })),
)

const CftCanvas = lazy(() =>
  import('../components/lab/CftCanvas').then((m) => ({
    default: m.CftCanvas,
  })),
)

const BenzeneSubCanvas = lazy(() =>
  import('../components/lab/BenzeneSubCanvas').then((m) => ({
    default: m.BenzeneSubCanvas,
  })),
)

const OsmosisCanvas = lazy(() =>
  import('../components/lab/OsmosisCanvas').then((m) => ({
    default: m.OsmosisCanvas,
  })),
)

const LeChatelierCanvas = lazy(() =>
  import('../components/lab/LeChatelierCanvas').then((m) => ({
    default: m.LeChatelierCanvas,
  })),
)

const MagneticChargeCanvas = lazy(() =>
  import('../components/lab/MagneticChargeCanvas').then((m) => ({
    default: m.MagneticChargeCanvas,
  })),
)

const CurrentFieldCanvas = lazy(() =>
  import('../components/lab/CurrentFieldCanvas').then((m) => ({
    default: m.CurrentFieldCanvas,
  })),
)

const EmiCanvas = lazy(() =>
  import('../components/lab/EmiCanvas').then((m) => ({
    default: m.EmiCanvas,
  })),
)

const ElectricFieldCanvas = lazy(() =>
  import('../components/lab/ElectricFieldCanvas').then((m) => ({
    default: m.ElectricFieldCanvas,
  })),
)

const RotationalCanvas = lazy(() =>
  import('../components/lab/RotationalCanvas').then((m) => ({
    default: m.RotationalCanvas,
  })),
)

const RayOpticsCanvas = lazy(() =>
  import('../components/lab/RayOpticsCanvas').then((m) => ({
    default: m.RayOpticsCanvas,
  })),
)

const YdseCanvas = lazy(() =>
  import('../components/lab/YdseCanvas').then((m) => ({
    default: m.YdseCanvas,
  })),
)

const ShmWavesCanvas = lazy(() =>
  import('../components/lab/ShmWavesCanvas').then((m) => ({
    default: m.ShmWavesCanvas,
  })),
)

const PnJunctionCanvas = lazy(() =>
  import('../components/lab/PnJunctionCanvas').then((m) => ({
    default: m.PnJunctionCanvas,
  })),
)

const PhotoelectricCanvas = lazy(() =>
  import('../components/lab/PhotoelectricCanvas').then((m) => ({
    default: m.PhotoelectricCanvas,
  })),
)

const BohrCanvas = lazy(() =>
  import('../components/lab/BohrCanvas').then((m) => ({
    default: m.BohrCanvas,
  })),
)

const ProjectileCanvas = lazy(() =>
  import('../components/lab/ProjectileCanvas').then((m) => ({
    default: m.ProjectileCanvas,
  })),
)

const OrbitCanvas = lazy(() =>
  import('../components/lab/OrbitCanvas').then((m) => ({
    default: m.OrbitCanvas,
  })),
)

const GaussCanvas = lazy(() =>
  import('../components/lab/GaussCanvas').then((m) => ({
    default: m.GaussCanvas,
  })),
)

const CapacitorCanvas = lazy(() =>
  import('../components/lab/CapacitorCanvas').then((m) => ({
    default: m.CapacitorCanvas,
  })),
)

const EmWavesCanvas = lazy(() =>
  import('../components/lab/EmWavesCanvas').then((m) => ({
    default: m.EmWavesCanvas,
  })),
)

const KineticTheoryCanvas = lazy(() =>
  import('../components/lab/KineticTheoryCanvas').then((m) => ({
    default: m.KineticTheoryCanvas,
  })),
)

const BernoulliCanvas = lazy(() =>
  import('../components/lab/BernoulliCanvas').then((m) => ({
    default: m.BernoulliCanvas,
  })),
)

const DnaCanvas = lazy(() =>
  import('../components/lab/DnaCanvas').then((m) => ({
    default: m.DnaCanvas,
  })),
)

const LcrCanvas = lazy(() =>
  import('../components/lab/LcrCanvas').then((m) => ({
    default: m.LcrCanvas,
  })),
)

type LabSubject = 'Chemistry' | 'Physics' | 'Biology'
type SimulatorId =
  | 'vsepr'
  | 'hybridisation'
  | 'isomerism'
  | 'coordination'
  | 'orbitals'
  | 'ethane'
  | 'sn1sn2'
  | 'mo'
  | 'daniell'
  | 'hbond'
  | 'collision'
  | 'resonance'
  | 'dipole'
  | 'cft'
  | 'benzene-sub'
  | 'osmosis'
  | 'le-chatelier'

export function ThreeDLabPage() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [searchParams, setSearchParams] = useSearchParams()
  const simParam = searchParams.get('sim')
  const molParam = searchParams.get('mol')
  const resolvedParamSim = useMemo(
    () => resolveSimParam(simParam, molParam),
    [simParam, molParam],
  )
  const [recentLabs, setRecentLabs] = useState<LabSimKey[]>(() => readRecentLabs())
  const [selectedLabKey, setSelectedLabKey] = useState<LabSimKey | null>(
    () => resolvedParamSim,
  )
  const preselected = useMemo(
    () => (molParam ? VSEPR_ENTRIES.find((e) => e.id === molParam) : undefined),
    [molParam],
  )
  const preselectedHybrid = useMemo(
    () =>
      molParam
        ? HYBRIDISATION_MOLECULES.find((m) => m.id === molParam)
        : undefined,
    [molParam],
  )

  const [subject, setSubject] = useState<LabSubject>(() =>
    resolvedParamSim ? getLabEntry(resolvedParamSim).subject : 'Chemistry',
  )
  const [activeSim, setActiveSim] = useState<SimulatorId>(() =>
    simParam === 'hybridisation'
      ? 'hybridisation'
      : simParam === 'isomerism'
        ? 'isomerism'
        : simParam === 'coordination'
          ? 'coordination'
          : simParam === 'orbitals'
            ? 'orbitals'
            : simParam === 'ethane'
              ? 'ethane'
              : simParam === 'sn1sn2'
                ? 'sn1sn2'
                : simParam === 'mo'
                  ? 'mo'
                  : simParam === 'daniell'
                    ? 'daniell'
                    : simParam === 'hbond'
                      ? 'hbond'
                      : simParam === 'collision'
                        ? 'collision'
                        : simParam === 'resonance'
                          ? 'resonance'
                          : simParam === 'dipole'
                            ? 'dipole'
                            : simParam === 'cft'
                              ? 'cft'
                              : simParam === 'benzene-sub'
                                ? 'benzene-sub'
                                : simParam === 'osmosis'
                                  ? 'osmosis'
                                  : simParam === 'le-chatelier'
                                    ? 'le-chatelier'
                                    : 'vsepr',
  )

  // VSEPR state
  const [bondPairs, setBondPairs] = useState<number>(() => preselected?.bondPairs ?? 4)
  const [lonePairs, setLonePairs] = useState<number>(() => preselected?.lonePairs ?? 0)
  const [showLonePairs, setShowLonePairs] = useState<boolean>(true)
  const [showBondAngles, setShowBondAngles] = useState<boolean>(false)

  // Hybridisation state
  const [hybridId, setHybridId] = useState<HybridMoleculeId>(
    () => preselectedHybrid?.id ?? 'c2h4',
  )
  const [step, setStep] = useState<number>(3)
  const [playing, setPlaying] = useState<boolean>(false)
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1)
  const [autoRotate, setAutoRotate] = useState<boolean>(false)
  const [labStyle, setLabStyle] = useState<LabStyle>(() => readLabStyle())
  const handleLabStyleChange = (next: LabStyle) => {
    setLabStyle(next)
    setActiveLabStyle(next)
  }

  // Biology: DNA simulator state
  const [dnaTab, setDnaTab] = useState<DnaTab>('structure')
  const [dnaStep, setDnaStep] = useState<number>(3)
  const [dnaPlaying, setDnaPlaying] = useState<boolean>(false)
  const [dnaSpeed, setDnaSpeed] = useState<0.5 | 1 | 1.5>(1)
  const [dnaSelectedPart, setDnaSelectedPart] = useState<DnaPartInfo | null>(null)
  const dnaTabConfig = useMemo(
    () => DNA_TABS.find((t) => t.id === dnaTab) ?? DNA_TABS[0],
    [dnaTab],
  )
  const dnaMaxStep = dnaTabConfig.steps.length - 1
  const dnaCurrentStep = dnaTabConfig.steps[Math.min(dnaStep, dnaMaxStep)] ?? dnaTabConfig.steps[0]
  const [showHybrids, setShowHybrids] = useState<boolean>(true)
  const [showPOrbitals, setShowPOrbitals] = useState<boolean>(true)
  const [showSigma, setShowSigma] = useState<boolean>(true)
  const [showPi, setShowPi] = useState<boolean>(true)

  // Isomerism state
  const [isoTab, setIsoTab] = useState<IsomerTab>('geometrical')
  const [twistDeg, setTwistDeg] = useState<number>(0)
  const [isoPlaying, setIsoPlaying] = useState<boolean>(false)
  const [isoSpeed, setIsoSpeed] = useState<0.5 | 1 | 1.5>(1)
  const [overlay, setOverlay] = useState<boolean>(false)

  // Coordination Compounds state
  const [coordTab, setCoordTab] = useState<CoordTab>('geometries')
  const [coordGeoId, setCoordGeoId] = useState<CoordGeometryId>('nico4')
  const [coordIsoId, setCoordIsoId] = useState<CoordIsomerId>('pt_cis_trans')
  const coordGeo = useMemo(() => getCoordGeometry(coordGeoId), [coordGeoId])
  const coordIso = useMemo(() => getCoordIsomer(coordIsoId), [coordIsoId])

  // Atomic Orbitals state
  const [orbitalId, setOrbitalId] = useState<OrbitalId>('2pz')
  const [showNodalPlanes, setShowNodalPlanes] = useState<boolean>(true)
  const [showRadialNodes, setShowRadialNodes] = useState<boolean>(true)
  const [cutaway, setCutaway] = useState<boolean>(true)
  const orbitalSpec = useMemo(() => getOrbitalSpec(orbitalId), [orbitalId])

  // Ethane conformations state
  const [dihedralDeg, setDihedralDeg] = useState<number>(60)
  const [ethaneView, setEthaneView] = useState<EthaneView>('sawhorse')
  const [ethaneViewTrigger, setEthaneViewTrigger] = useState<number>(0)
  const [ethanePlaying, setEthanePlaying] = useState<boolean>(false)
  const [ethaneSpeed, setEthaneSpeed] = useState<0.5 | 1 | 1.5>(1)

  // SN1 & SN2 mechanism state
  const [snMech, setSnMech] = useState<MechanismId>('sn2')
  const [sn1Mode, setSn1Mode] = useState<Sn1SubstrateMode>('tbutyl')
  const [snProgress, setSnProgress] = useState<number>(50)
  const [snPlaying, setSnPlaying] = useState<boolean>(false)
  const [snSpeed, setSnSpeed] = useState<0.5 | 1 | 1.5>(1)
  const snSpec = snMech === 'sn2' ? SN2_SPEC : SN1_SPEC
  const snActiveStep = useMemo(
    () => getActiveMechanismStep(snMech, snProgress),
    [snMech, snProgress],
  )

  // Molecular Orbitals (MOT) state
  const [moMolId, setMoMolId] = useState<MoMoleculeId>('N2')
  const [moElectrons, setMoElectrons] = useState<number>(14)
  const [moPlaying, setMoPlaying] = useState<boolean>(false)
  const [moSpeed, setMoSpeed] = useState<0.5 | 1 | 1.5>(1)
  const moMol = useMemo(() => getMoMolecule(moMolId), [moMolId])
  const moState = useMemo(
    () => fillMoElectrons(moMol.usesPiBelowSigma, moElectrons),
    [moMol, moElectrons],
  )
  const moActiveLevel = useMemo(
    () =>
      moState.levels.find((l) => l.id === moState.activeLevelId) ??
      moState.levels[0],
    [moState],
  )

  // Daniell Cell state
  const [daniellExtV, setDaniellExtV] = useState<number>(0)
  const [daniellPhase, setDaniellPhase] = useState<number>(0)
  const [daniellPlaying, setDaniellPlaying] = useState<boolean>(true)
  const [daniellSpeed, setDaniellSpeed] = useState<0.5 | 1 | 1.5>(1)
  const daniellReadout = useMemo(
    () => computeDaniellReadout(daniellExtV),
    [daniellExtV],
  )

  // Hydrogen Bonding state
  const [hbondMode, setHbondMode] = useState<HBondMode>('ice')
  const hbondSpec = useMemo(() => getHBondSpec(hbondMode), [hbondMode])

  // Collision Theory state
  const [colTempK, setColTempK] = useState<number>(420)
  const [colCount, setColCount] = useState<number>(22)
  const [colCatalyst, setColCatalyst] = useState<boolean>(false)
  const [colPlaying, setColPlaying] = useState<boolean>(true)
  const [colSpeed, setColSpeed] = useState<0.5 | 1 | 1.5>(1)
  const [colResetTick, setColResetTick] = useState<number>(0)
  const [colStats, setColStats] = useState({
    total: 0,
    effective: 0,
    lastOutcome: 'Waiting for collision...',
  })

  // Resonance state
  const [resMolId, setResMolId] = useState<ResonanceMoleculeId>('benzene')
  const [resStage, setResStage] = useState<ResonanceStage>('hybrid')
  const [resPlaying, setResPlaying] = useState<boolean>(false)
  const [resSpeed, setResSpeed] = useState<0.5 | 1 | 1.5>(1)
  const resMol = useMemo(() => getResonanceMolecule(resMolId), [resMolId])

  // Dipole Moment state
  const [dipMolId, setDipMolId] = useState<DipoleMoleculeId>('NH3')
  const [dipCompare, setDipCompare] = useState<boolean>(false)
  const [dipSum, setDipSum] = useState<number>(1)
  const [dipPlaying, setDipPlaying] = useState<boolean>(false)
  const [dipSpeed, setDipSpeed] = useState<0.5 | 1 | 1.5>(1)
  const dipMol = useMemo(() => getDipoleMolecule(dipMolId), [dipMolId])

  // Crystal Field Splitting (CFT) state
  const [cftGeo, setCftGeo] = useState<CftGeometry>('octahedral')
  const [cftField, setCftField] = useState<CftField>('weak')
  const [cftOrbital, setCftOrbital] = useState<CftOrbitalId>('dx2y2')
  const [cftDCount, setCftDCount] = useState<number>(6)
  const [cftApproach, setCftApproach] = useState<number>(0.75)
  const [cftPlaying, setCftPlaying] = useState<boolean>(false)
  const [cftSpeed, setCftSpeed] = useState<0.5 | 1 | 1.5>(1)
  const cftDirRef = useRef<1 | -1>(1)
  const cftResult = useMemo(
    () => computeCftFilling(cftGeo, cftField, cftDCount),
    [cftGeo, cftField, cftDCount],
  )
  const cftOrbSpec = useMemo(
    () => CFT_ORBITALS.find((o) => o.id === cftOrbital) ?? CFT_ORBITALS[0],
    [cftOrbital],
  )

  // Benzene Substitution (EAS) state
  const [easReactionId, setEasReactionId] = useState<EasReactionId>('nitration')
  const [easStep, setEasStep] = useState<number>(0)
  const [easPlaying, setEasPlaying] = useState<boolean>(false)
  const [easSpeed, setEasSpeed] = useState<0.5 | 1 | 1.5>(1)
  const easRxn = useMemo(() => getEasReaction(easReactionId), [easReactionId])

  // Osmosis & Reverse Osmosis state
  const [osmConcM, setOsmConcM] = useState<number>(0.3)
  const [osmTempK, setOsmTempK] = useState<number>(298)
  const [osmPressureAtm, setOsmPressureAtm] = useState<number>(2.0)
  const [osmPhase, setOsmPhase] = useState<number>(0)
  const [osmPlaying, setOsmPlaying] = useState<boolean>(true)
  const [osmSpeed, setOsmSpeed] = useState<0.5 | 1 | 1.5>(1)
  const osmReadout = useMemo(
    () => computeOsmosis(osmConcM, osmTempK, osmPressureAtm),
    [osmConcM, osmTempK, osmPressureAtm],
  )

  // Le Chatelier (Haber Process) state
  const [lcPressure, setLcPressure] = useState<number>(150)
  const [lcTempK, setLcTempK] = useState<number>(550)
  const [lcNBias, setLcNBias] = useState<number>(1.0)
  const [lcHBias, setLcHBias] = useState<number>(1.0)
  const [lcCatalyst, setLcCatalyst] = useState<boolean>(false)
  const [lcPlaying, setLcPlaying] = useState<boolean>(true)
  const [lcSpeed, setLcSpeed] = useState<0.5 | 1 | 1.5>(1)
  const [lcPhase, setLcPhase] = useState<number>(0)
  const [lcShiftLabel, setLcShiftLabel] = useState<string>('At equilibrium')
  const [lcConc, setLcConc] = useState<ConcSample>(() =>
    computeEquilibriumTarget(150, 550, 1.0, 1.0),
  )
  const [lcHistory, setLcHistory] = useState<ConcSample[]>(() => {
    const base = computeEquilibriumTarget(150, 550, 1.0, 1.0)
    return Array.from({ length: 20 }, () => base)
  })

  // Physics: Charge in Magnetic Field state
  const [magParams, setMagParams] = useState<MagneticParams>({
    q: 1,
    m: 1.5,
    v: 3.0,
    B: 1.2,
    thetaDeg: 60,
  })
  const [magPlaying, setMagPlaying] = useState<boolean>(true)
  const [magSpeed, setMagSpeed] = useState<0.5 | 1 | 1.5>(1)
  const magReadout = useMemo(() => computeMagneticReadout(magParams), [magParams])

  // Physics simulator switcher & Field of Current state
  const [physicsSim, setPhysicsSim] = useState<
    | 'charge'
    | 'current'
    | 'emi'
    | 'electric'
    | 'rotational'
    | 'optics'
    | 'ydse'
    | 'shm'
    | 'pn'
    | 'photoelectric'
    | 'bohr'
    | 'projectile'
    | 'orbits'
    | 'gauss'
    | 'capacitor'
    | 'em-waves'
    | 'kinetic-theory'
    | 'bernoulli'
    | 'lcr'
  >('charge')

  // Physics: Photoelectric Effect state
  const [peMetalId, setPeMetalId] = useState<'cs' | 'k' | 'na' | 'zn' | 'pt'>('na')
  const [peFreq14, setPeFreq14] = useState<number>(8.5)
  const [peIntensity, setPeIntensity] = useState<number>(65)
  const [peVoltageV, setPeVoltageV] = useState<number>(1.2)
  const [pePhase, setPePhase] = useState<number>(0)
  const [pePlaying, setPePlaying] = useState<boolean>(true)
  const [peSpeed, setPeSpeed] = useState<0.5 | 1 | 1.5>(1)
  const peMetal = useMemo(
    () => PHOTOELECTRIC_METALS.find((m) => m.id === peMetalId) ?? PHOTOELECTRIC_METALS[2],
    [peMetalId],
  )
  const peReadout = useMemo(
    () => computePhotoelectric(peFreq14, peIntensity, peVoltageV, peMetal),
    [peFreq14, peIntensity, peVoltageV, peMetal],
  )

  // Physics: Bohr Model state
  const [bohrNi, setBohrNi] = useState<number>(3)
  const [bohrNf, setBohrNf] = useState<number>(2)
  const [bohrJump, setBohrJump] = useState<number>(0.65)
  const [bohrOrbitPhase, setBohrOrbitPhase] = useState<number>(0)
  const [bohrPlaying, setBohrPlaying] = useState<boolean>(true)
  const [bohrSpeed, setBohrSpeed] = useState<0.5 | 1 | 1.5>(1)
  const bohrReadout = useMemo(
    () => computeBohrTransition(bohrNi, bohrNf),
    [bohrNi, bohrNf],
  )

  // Physics: Projectile & Circular Motion state
  const [projTab, setProjTab] = useState<ProjectileTab>('projectile')
  const [projSpeed, setProjSpeed] = useState<number>(22)
  const [projAngle, setProjAngle] = useState<number>(45)
  const [projG, setProjG] = useState<number>(9.8)
  const [projTime, setProjTime] = useState<number>(1.0)
  const [circAngle, setCircAngle] = useState<number>(0)
  const [circCut, setCircCut] = useState<boolean>(false)
  const [circCutTime, setCircCutTime] = useState<number>(0)
  const [projPlaying, setProjPlaying] = useState<boolean>(true)
  const [projPlaySpeed, setProjPlaySpeed] = useState<0.5 | 1 | 1.5>(1)
  const projReadout = useMemo(
    () => computeProjectile(projSpeed, projAngle, projG),
    [projSpeed, projAngle, projG],
  )

  // Physics: Satellite Orbits state
  const [orbitVRatio, setOrbitVRatio] = useState<number>(1.0)
  const [orbitTheta, setOrbitTheta] = useState<number>(0)
  const [orbitKepler, setOrbitKepler] = useState<boolean>(true)
  const [orbitPlaying, setOrbitPlaying] = useState<boolean>(true)
  const [orbitSpeed, setOrbitSpeed] = useState<0.5 | 1 | 1.5>(1)
  const orbitReadout = useMemo(() => computeOrbitReadout(orbitVRatio), [orbitVRatio])

  // Physics: Gauss Law state
  const [gaussMode, setGaussMode] = useState<GaussMode>('point')
  const [gaussRadius, setGaussRadius] = useState<number>(1.5)
  const [gaussOffset, setGaussOffset] = useState<number>(0)
  const gaussReadout = useMemo(
    () => computeGaussReadout(gaussMode, gaussRadius, gaussOffset),
    [gaussMode, gaussRadius, gaussOffset],
  )

  // Physics: Capacitor state
  const [capParams, setCapParams] = useState<CapacitorParams>({
    areaCm2: 100,
    separationMm: 2.0,
    dielectricK: 3.5,
    slabInsert: 0.0,
    batteryConnected: true,
    baseVoltageV: 12,
    storedChargeNc: 0.53,
  })
  const capReadout = useMemo(() => computeCapacitor(capParams), [capParams])

  // Physics: EM Waves state
  const [emFreqExp, setEmFreqExp] = useState<number>(14.74) // Visible light default
  const [emPhase, setEmPhase] = useState<number>(0)
  const [emPlaying, setEmPlaying] = useState<boolean>(true)
  const [emSpeed, setEmSpeed] = useState<0.5 | 1 | 1.5>(1)
  const [emShowE, setEmShowE] = useState<boolean>(true)
  const [emShowB, setEmShowB] = useState<boolean>(true)
  const emReadout = useMemo(() => computeEmWave(emFreqExp), [emFreqExp])

  // Physics: Kinetic Theory state
  const [ktgParams, setKtgParams] = useState<KineticParams>({
    gasId: 'n2',
    temperatureK: 300,
    volumeL: 24,
    moles: 1.5,
  })
  const [ktgPlaying, setKtgPlaying] = useState<boolean>(true)
  const [ktgSpeed, setKtgSpeed] = useState<0.5 | 1 | 1.5>(1)
  const ktgReadout = useMemo(() => computeKineticReadout(ktgParams), [ktgParams])

  // Physics: Bernoulli state
  const [bernParams, setBernParams] = useState<BernoulliParams>({
    r1Cm: 7.5,
    r2Cm: 4.5,
    h2M: 1.0,
    v1Ms: 1.5,
  })
  const [bernPlaying, setBernPlaying] = useState<boolean>(true)
  const [bernSpeed, setBernSpeed] = useState<0.5 | 1 | 1.5>(1)
  const bernReadout = useMemo(() => computeBernoulli(bernParams), [bernParams])

  // Physics: LCR Circuit state
  const [lcrParams, setLcrParams] = useState<LcrParams>({
    rOhm: 40,
    lMh: 35,
    cUf: 40,
    freqHz: 135,
  })
  const [lcrPlaying, setLcrPlaying] = useState<boolean>(true)
  const [lcrSpeed, setLcrSpeed] = useState<0.5 | 1 | 1.5>(1)
  const lcrReadout = useMemo(() => computeLcr(lcrParams), [lcrParams])

  // Physics: PN Junction state
  const [pnMode, setPnMode] = useState<PnMode>('diode')
  const [pnVoltageV, setPnVoltageV] = useState<number>(0)
  const [pnAcPhase, setPnAcPhase] = useState<number>(0.8)
  const [pnPlaying, setPnPlaying] = useState<boolean>(true)
  const [pnSpeed, setPnSpeed] = useState<0.5 | 1 | 1.5>(1)
  const pnReadout = useMemo(() => computePnReadout(pnVoltageV), [pnVoltageV])

  // Physics: SHM and Waves state
  const [shmMode, setShmMode] = useState<ShmMode>('spring')
  const [waveType, setWaveType] = useState<WaveType>('standing')
  const [shmPhase, setShmPhase] = useState<number>(0.6)
  const [shmPlaying, setShmPlaying] = useState<boolean>(true)
  const [shmSpeed, setShmSpeed] = useState<0.5 | 1 | 1.5>(1)
  const [shmAmp, setShmAmp] = useState<number>(1.0)
  const [harmonicN, setHarmonicN] = useState<number>(2)
  const [waveFreqHz, setWaveFreqHz] = useState<number>(1.5)
  const [waveLambdaM, setWaveLambdaM] = useState<number>(2.0)

  const shmReadout = useMemo(
    () =>
      shmMode === 'pendulum'
        ? computePendulumShm(shmPhase, 25 * shmAmp, 1.5, 1.0)
        : computeSpringShm(shmPhase, shmAmp, 12, 1.0),
    [shmMode, shmPhase, shmAmp],
  )
  const waveReadout = useMemo(
    () => computeWaveReadout(waveFreqHz, waveLambdaM),
    [waveFreqHz, waveLambdaM],
  )

  // Physics: Young's Double Slit (YDSE) state
  const [ydseParams, setYdseParams] = useState<YdseParams>({
    wavelengthNm: 550,
    slitSeparationMm: 0.5,
    screenDistanceM: 1.2,
    pointYmm: 1.32,
  })
  const [ydsePhase, setYdsePhase] = useState<number>(0)
  const [ydsePlaying, setYdsePlaying] = useState<boolean>(true)
  const [ydseSpeed, setYdseSpeed] = useState<0.5 | 1 | 1.5>(1)
  const ydseReadout = useMemo(() => computeYdseReadout(ydseParams), [ydseParams])

  // Physics: Ray Optics state
  const [opticsTab, setOpticsTab] = useState<RayOpticsTab>('convex-lens')
  const [opticsObjDist, setOpticsObjDist] = useState<number>(3.6)
  const [opticsFocalAbs, setOpticsFocalAbs] = useState<number>(2.0)
  const [prismIncidenceDeg, setPrismIncidenceDeg] = useState<number>(48)
  const [prismDispersion, setPrismDispersion] = useState<boolean>(true)
  const [opticsPlaying, setOpticsPlaying] = useState<boolean>(false)
  const [opticsSpeed, setOpticsSpeed] = useState<0.5 | 1 | 1.5>(1)
  const opticsDirRef = useRef<1 | -1>(1)
  const opticsReadout = useMemo(
    () =>
      opticsTab === 'prism'
        ? null
        : computeOpticsReadout(opticsTab, opticsObjDist, 1.0, opticsFocalAbs),
    [opticsTab, opticsObjDist, opticsFocalAbs],
  )
  const prismReadout = useMemo(
    () => computePrismRay(prismIncidenceDeg, PRISM_MEAN_N, PRISM_ANGLE_DEG),
    [prismIncidenceDeg],
  )
  const prismMinInfo = useMemo(
    () => computePrismMinimumDeviation(PRISM_MEAN_N, PRISM_ANGLE_DEG),
    [],
  )
  const [curParams, setCurParams] = useState<CurrentFieldParams>({
    tab: 'straight',
    currentA: 5,
    reversed: false,
    probeRCm: 4,
    loopRCm: 5,
    turnsPerM: 400,
    solenoidProbeZ: 0,
  })
  const [curPlaying, setCurPlaying] = useState<boolean>(true)
  const curReadout = useMemo(() => computeCurrentFieldT(curParams), [curParams])

  // Physics: EMI & AC Generator state
  const [emiTab, setEmiTab] = useState<EmiTab>('faraday')
  const [magnetPole, setMagnetPole] = useState<'N' | 'S'>('N')
  const [magnetPos, setMagnetPos] = useState<number>(-0.4)
  const [magnetSpeed, setMagnetSpeed] = useState<number>(1.5)
  const [emiPlaying, setEmiPlaying] = useState<boolean>(false)
  const [inducedEmf, setInducedEmf] = useState<number>(0)
  const prevMagPosRef = useRef<number>(-0.4)

  const [genParams, setGenParams] = useState<GeneratorParams>({
    N: 50,
    B: 0.8,
    A: 0.2,
    omega: 3,
  })
  const [genAngleDeg, setGenAngleDeg] = useState<number>(0)
  const [genPlaying, setGenPlaying] = useState<boolean>(true)
  const genReadout = useMemo(
    () => computeGeneratorAtAngle(genParams, genAngleDeg),
    [genParams, genAngleDeg],
  )

  // Physics: Electric Field & Dipole state
  const [elecMode, setElecMode] = useState<ElectricMode>('dipole')
  const [likeSep, setLikeSep] = useState<number>(2.4)
  const [dipoleParams, setDipoleParams] = useState<DipoleParams>({
    q: 2,
    twoA: 2,
    E: 1.5,
    thetaDeg: 45,
  })
  const dipoleReadout = useMemo(() => computeDipoleReadout(dipoleParams), [dipoleParams])

  // Physics: Rotational Motion race state
  const [inclineDeg, setInclineDeg] = useState<number>(22)
  const [rampLengthM, setRampLengthM] = useState<number>(6)
  const [rotMassKg, setRotMassKg] = useState<number>(1)
  const [rotRadiusScale, setRotRadiusScale] = useState<number>(1)
  const [rotTime, setRotTime] = useState<number>(0)
  const [rotPlaying, setRotPlaying] = useState<boolean>(false)
  const [rotSlowMo, setRotSlowMo] = useState<boolean>(false)
  const maxFinishTime = useMemo(
    () =>
      Math.max(
        ...ROLLING_BODIES.map((b) => computeRollingStats(b, inclineDeg, rampLengthM).finishTime),
      ),
    [inclineDeg, rampLengthM],
  )

  // Shared UI state
  const [resetTrigger, setResetTrigger] = useState<number>(0)
  const [mobileSheetOpen, setMobileSheetOpen] = useState<boolean>(false)
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false)
  const canvasCardRef = useRef<HTMLDivElement | null>(null)

  const hybridMol = useMemo(() => getHybridMolecule(hybridId), [hybridId])

  // Auto-advance step animation when Playing
  useEffect(() => {
    if (!playing || activeSim !== 'hybridisation') return
    const delayMs = Math.round(1800 / speed)
    const id = window.setInterval(() => {
      setStep((s) => (s >= 3 ? 0 : s + 1))
    }, delayMs)
    return () => window.clearInterval(id)
  }, [playing, speed, activeSim])

  // Auto-oscillate C=C twist attempt when Playing in Isomerism Geometrical tab
  useEffect(() => {
    if (!isoPlaying || activeSim !== 'isomerism' || isoTab !== 'geometrical') return
    let dir = 1
    const id = window.setInterval(() => {
      setTwistDeg((deg) => {
        const next = deg + dir * 3 * isoSpeed
        if (next >= 85) {
          dir = -1
          return 85
        }
        if (next <= 0) {
          dir = 1
          return 0
        }
        return next
      })
    }, 45)
    return () => window.clearInterval(id)
  }, [isoPlaying, activeSim, isoTab, isoSpeed])

  // Auto-rotate rear CH3 when playing Ethane conformations
  useEffect(() => {
    if (!ethanePlaying || activeSim !== 'ethane') return
    const id = window.setInterval(() => {
      setDihedralDeg((deg) => (deg + 2 * ethaneSpeed) % 360)
    }, 45)
    return () => window.clearInterval(id)
  }, [ethanePlaying, activeSim, ethaneSpeed])

  // Advance SN1/SN2 mechanism progress when playing
  useEffect(() => {
    if (!snPlaying || activeSim !== 'sn1sn2') return
    const id = window.setInterval(() => {
      setSnProgress((p) => {
        const next = p + 0.85 * snSpeed
        if (next >= 100) {
          setSnPlaying(false)
          return 100
        }
        return next
      })
    }, 45)
    return () => window.clearInterval(id)
  }, [snPlaying, activeSim, snSpeed])

  // Fill Molecular Orbitals electron by electron when playing
  useEffect(() => {
    if (!moPlaying || activeSim !== 'mo') return
    const intervalMs = Math.round(620 / moSpeed)
    const id = window.setInterval(() => {
      setMoElectrons((e) => {
        if (e >= moMol.totalElectrons) {
          setMoPlaying(false)
          return e
        }
        return e + 1
      })
    }, intervalMs)
    return () => window.clearInterval(id)
  }, [moPlaying, activeSim, moSpeed, moMol.totalElectrons])

  // Animate electrons & ions in Daniell Cell
  useEffect(() => {
    if (!daniellPlaying || activeSim !== 'daniell') return
    const id = window.setInterval(() => {
      setDaniellPhase((p) => (p + 0.08 * daniellSpeed) % 100)
    }, 45)
    return () => window.clearInterval(id)
  }, [daniellPlaying, activeSim, daniellSpeed])

  // Step through Canonical I -> Canonical II -> Resonance Hybrid when playing
  useEffect(() => {
    if (!resPlaying || activeSim !== 'resonance') return
    const order: ResonanceStage[] = ['canonical1', 'canonical2', 'hybrid']
    const id = window.setInterval(() => {
      setResStage((prev) => {
        const idx = order.indexOf(prev)
        return order[(idx + 1) % order.length]
      })
    }, Math.round(1800 / resSpeed))
    return () => window.clearInterval(id)
  }, [resPlaying, activeSim, resSpeed])

  // Animate Dipole vector sum reveal when playing
  useEffect(() => {
    if (!dipPlaying || activeSim !== 'dipole') return
    const id = window.setInterval(() => {
      setDipSum((v) => {
        const next = v + 0.025 * dipSpeed
        if (next >= 1) {
          setDipPlaying(false)
    setCftPlaying(false)
    setEasPlaying(false)
    setOsmPlaying(false)
          return 1
        }
        return next
      })
    }, 45)
    return () => window.clearInterval(id)
  }, [dipPlaying, activeSim, dipSpeed])

  // Animate ligand approach in CFT simulator
  useEffect(() => {
    if (!cftPlaying || activeSim !== 'cft') return
    const id = window.setInterval(() => {
      setCftApproach((v) => {
        const next = v + cftDirRef.current * 0.025 * cftSpeed
        if (next >= 1) {
          cftDirRef.current = -1
          return 1
        }
        if (next <= 0) {
          cftDirRef.current = 1
          return 0
        }
        return next
      })
    }, 45)
    return () => window.clearInterval(id)
  }, [cftPlaying, activeSim, cftSpeed])

  // Step through EAS mechanism when playing
  useEffect(() => {
    if (!easPlaying || activeSim !== 'benzene-sub') return
    const id = window.setInterval(() => {
      setEasStep((prev) => (prev + 1) % 3)
    }, Math.round(1800 / easSpeed))
    return () => window.clearInterval(id)
  }, [easPlaying, activeSim, easSpeed])

  // Animate solvent flow in Osmosis simulator
  useEffect(() => {
    if (!osmPlaying || activeSim !== 'osmosis') return
    const id = window.setInterval(() => {
      setOsmPhase((p) => (p + 0.08 * osmSpeed) % 100)
    }, 45)
    return () => window.clearInterval(id)
  }, [osmPlaying, activeSim, osmSpeed])

  // Continuously relax concentrations toward Le Chatelier equilibrium
  useEffect(() => {
    if (!lcPlaying || activeSim !== 'le-chatelier') return
    const target = computeEquilibriumTarget(lcPressure, lcTempK, lcNBias, lcHBias)
    const rate = lcCatalyst ? 0.24 : 0.12
    const id = window.setInterval(() => {
      setLcPhase((p) => (p + 0.09 * lcSpeed) % 200)
      setLcConc((prev) => {
        const next: ConcSample = {
          n2: prev.n2 + (target.n2 - prev.n2) * rate,
          h2: prev.h2 + (target.h2 - prev.h2) * rate,
          nh3: prev.nh3 + (target.nh3 - prev.nh3) * rate,
        }
        setLcHistory((hist) => [...hist.slice(-39), next])
        return next
      })
    }, 120)
    return () => window.clearInterval(id)
  }, [lcPlaying, activeSim, lcSpeed, lcPressure, lcTempK, lcNBias, lcHBias, lcCatalyst])

  // Animate Ray Optics sweep (object distance or prism incidence angle)
  useEffect(() => {
    if (!opticsPlaying || subject !== 'Physics' || physicsSim !== 'optics') return
    const id = window.setInterval(() => {
      if (opticsTab === 'prism') {
        setPrismIncidenceDeg((deg) => {
          const next = deg + opticsDirRef.current * 0.7 * opticsSpeed
          if (next >= 82) {
            opticsDirRef.current = -1
            return 82
          }
          if (next <= 30) {
            opticsDirRef.current = 1
            return 30
          }
          return next
        })
      } else {
        setOpticsObjDist((d) => {
          const next = d + opticsDirRef.current * 0.05 * opticsSpeed
          if (next >= 5.5) {
            opticsDirRef.current = -1
            return 5.5
          }
          if (next <= 0.7) {
            opticsDirRef.current = 1
            return 0.7
          }
          return Number(next.toFixed(2))
        })
      }
    }, 45)
    return () => window.clearInterval(id)
  }, [opticsPlaying, subject, physicsSim, opticsTab, opticsSpeed])

  // Continuously animate YDSE wavefront propagation
  useEffect(() => {
    if (!ydsePlaying || subject !== 'Physics' || physicsSim !== 'ydse') return
    const id = window.setInterval(() => {
      setYdsePhase((ph) => (ph + 0.045 * ydseSpeed) % 100)
    }, 45)
    return () => window.clearInterval(id)
  }, [ydsePlaying, subject, physicsSim, ydseSpeed])

  // Continuously animate SHM & Waves phase
  useEffect(() => {
    if (!shmPlaying || subject !== 'Physics' || physicsSim !== 'shm') return
    const id = window.setInterval(() => {
      setShmPhase((ph) => (ph + 0.065 * shmSpeed) % (Math.PI * 200))
    }, 45)
    return () => window.clearInterval(id)
  }, [shmPlaying, subject, physicsSim, shmSpeed])

  // Continuously animate PN Junction carriers / rectifier AC waveform
  useEffect(() => {
    if (!pnPlaying || subject !== 'Physics' || physicsSim !== 'pn') return
    const id = window.setInterval(() => {
      setPnAcPhase((ph) => (ph + 0.08 * pnSpeed) % (Math.PI * 200))
    }, 45)
    return () => window.clearInterval(id)
  }, [pnPlaying, subject, physicsSim, pnSpeed])

  // Animate Photoelectric photons & electrons
  useEffect(() => {
    if (!pePlaying || subject !== 'Physics' || physicsSim !== 'photoelectric') return
    const id = window.setInterval(() => {
      setPePhase((p) => (p + 0.055 * peSpeed) % 100)
    }, 45)
    return () => window.clearInterval(id)
  }, [pePlaying, subject, physicsSim, peSpeed])

  // Animate Bohr orbit & photon emission jump
  useEffect(() => {
    if (!bohrPlaying || subject !== 'Physics' || physicsSim !== 'bohr') return
    const id = window.setInterval(() => {
      setBohrOrbitPhase((p) => (p + 0.045 * bohrSpeed) % (Math.PI * 200))
      setBohrJump((j) => (j >= 1 ? 0 : Math.min(1, j + 0.018 * bohrSpeed)))
    }, 45)
    return () => window.clearInterval(id)
  }, [bohrPlaying, subject, physicsSim, bohrSpeed])

  // Animate Projectile & Circular Motion
  useEffect(() => {
    if (!projPlaying || subject !== 'Physics' || physicsSim !== 'projectile') return
    const id = window.setInterval(() => {
      if (projTab === 'projectile') {
        setProjTime((t) => {
          const next = t + 0.055 * projPlaySpeed
          return next > projReadout.timeOfFlight ? 0 : next
        })
      } else if (!circCut) {
        setCircAngle((a) => (a + 0.055 * projPlaySpeed) % (Math.PI * 2))
      } else {
        setCircCutTime((t) => Math.min(2.2, t + 0.045 * projPlaySpeed))
      }
    }, 45)
    return () => window.clearInterval(id)
  }, [projPlaying, subject, physicsSim, projTab, projPlaySpeed, projReadout.timeOfFlight, circCut])

  // Animate Satellite Orbit anomaly
  useEffect(() => {
    if (!orbitPlaying || subject !== 'Physics' || physicsSim !== 'orbits') return
    const id = window.setInterval(() => {
      setOrbitTheta((a) => (a + 0.04 * orbitSpeed) % (Math.PI * 200))
    }, 45)
    return () => window.clearInterval(id)
  }, [orbitPlaying, subject, physicsSim, orbitSpeed])

  // Auto-step DNA process when playing (on non-structure tabs)
  useEffect(() => {
    if (!dnaPlaying || subject !== 'Biology' || dnaTab === 'structure') return
    const delayMs = Math.round(1800 / dnaSpeed)
    const id = window.setInterval(() => {
      setDnaStep((s) => (s >= dnaMaxStep ? 0 : s + 1))
    }, delayMs)
    return () => window.clearInterval(id)
  }, [dnaPlaying, subject, dnaTab, dnaSpeed, dnaMaxStep])

  // Animate EM Waves phase
  useEffect(() => {
    if (!emPlaying || subject !== 'Physics' || physicsSim !== 'em-waves') return
    const id = window.setInterval(() => {
      setEmPhase((ph) => (ph + 0.09 * emSpeed) % (Math.PI * 200))
    }, 40)
    return () => window.clearInterval(id)
  }, [emPlaying, subject, physicsSim, emSpeed])

  // Update induced EMF deflection from magnet velocity & pole
  useEffect(() => {
    const delta = magnetPos - prevMagPosRef.current
    prevMagPosRef.current = magnetPos
    const sign = magnetPole === 'N' ? 1 : -1
    if (Math.abs(delta) > 0.001) {
      setInducedEmf(Math.max(-1, Math.min(1, delta * 24 * sign)))
    }
    const id = window.setTimeout(() => setInducedEmf(0), 260)
    return () => window.clearTimeout(id)
  }, [magnetPos, magnetPole])

  // Auto-oscillate magnet when playing Faraday tab
  useEffect(() => {
    if (!emiPlaying || subject !== 'Physics' || physicsSim !== 'emi' || emiTab !== 'faraday') return
    let dir = 1
    const id = window.setInterval(() => {
      setMagnetPos((pos) => {
        const next = pos + dir * 0.04 * magnetSpeed
        if (next >= 1) {
          dir = -1
          return 1
        }
        if (next <= -1) {
          dir = 1
          return -1
        }
        return next
      })
    }, 45)
    return () => window.clearInterval(id)
  }, [emiPlaying, subject, physicsSim, emiTab, magnetSpeed])

  // Rotate AC generator coil at omega when playing
  useEffect(() => {
    if (!genPlaying || subject !== 'Physics' || physicsSim !== 'emi' || emiTab !== 'generator') return
    const id = window.setInterval(() => {
      setGenAngleDeg((deg) => (deg + genParams.omega * 1.4) % 360)
    }, 45)
    return () => window.clearInterval(id)
  }, [genPlaying, subject, physicsSim, emiTab, genParams.omega])

  // Advance Rotational Motion race clock
  useEffect(() => {
    if (!rotPlaying || subject !== 'Physics' || physicsSim !== 'rotational') return
    const speedFactor = rotSlowMo ? 0.35 : 1
    const id = window.setInterval(() => {
      setRotTime((t) => {
        const next = t + 0.04 * speedFactor
        if (next >= maxFinishTime + 0.25) {
          setRotPlaying(false)
          return maxFinishTime
        }
        return next
      })
    }, 40)
    return () => window.clearInterval(id)
  }, [rotPlaying, subject, physicsSim, rotSlowMo, maxFinishTime])

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) setIsFullscreen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false)
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {})
        }
      }
    }
    document.addEventListener('fullscreenchange', onFsChange)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isFullscreen])

  const selectLabSim = (id: LabSimKey) => {
    const entry = getLabEntry(id)
    setSelectedLabKey(id)
    setSubject(entry.subject)
    if (entry.subject === 'Physics') {
      setPhysicsSim(id as typeof physicsSim)
    } else {
      setActiveSim(id as SimulatorId)
    }
    setPlaying(false)
    setIsoPlaying(false)
    setEthanePlaying(false)
    setSnPlaying(false)
    setMoPlaying(false)
    setDaniellPlaying(false)
    setColPlaying(id === 'collision')
    setResPlaying(false)
    setDipPlaying(false)
    setCftPlaying(false)
    setEasPlaying(false)
    setOsmPlaying(id === 'osmosis')
    setLcPlaying(id === 'le-chatelier')
    setMobileSheetOpen(false)
    setRecentLabs(pushRecentLab(id))
    const next = new URLSearchParams(searchParams)
    next.set('sim', id)
    if (id !== 'vsepr' && id !== 'hybridisation') next.delete('mol')
    setSearchParams(next, { replace: false })
  }

  const backToGallery = () => {
    setSelectedLabKey(null)
    setIsFullscreen(false)
    const next = new URLSearchParams(searchParams)
    next.delete('sim')
    next.delete('mol')
    setSearchParams(next, { replace: false })
  }

  // Keep local state in sync when user navigates via URL or browser back/forward
  useEffect(() => {
    if (!resolvedParamSim) {
      setSelectedLabKey(null)
      return
    }
    const entry = getLabEntry(resolvedParamSim)
    setSelectedLabKey(resolvedParamSim)
    setSubject(entry.subject)
    if (entry.subject === 'Physics') {
      setPhysicsSim(resolvedParamSim as typeof physicsSim)
    } else {
      setActiveSim(resolvedParamSim as SimulatorId)
    }
    setRecentLabs(pushRecentLab(resolvedParamSim))
  }, [resolvedParamSim])

  // Clear stale unused variable warnings
  const handleToggleFullscreen = async () => {
    if (isFullscreen) {
      setIsFullscreen(false)
      if (document.fullscreenElement) {
        await document.exitFullscreen().catch(() => {})
      }
      return
    }
    setIsFullscreen(true)
    const el = canvasCardRef.current
    if (el && typeof el.requestFullscreen === 'function') {
      await el.requestFullscreen().catch(() => {})
    }
  }

  const validLonePairs = useMemo(
    () => getValidLonePairsForBondPairs(bondPairs),
    [bondPairs],
  )

  const activeEntry = useMemo(
    () =>
      getVseprEntry(bondPairs, lonePairs) ??
      getVseprEntry(bondPairs, validLonePairs[0] ?? 0)!,
    [bondPairs, lonePairs, validLonePairs],
  )

  const handleSelectBondPairs = (bp: number) => {
    setBondPairs(bp)
    const allowed = getValidLonePairsForBondPairs(bp)
    if (!allowed.includes(lonePairs)) {
      setLonePairs(allowed[0] ?? 0)
    }
  }

  const vseprControls = (
    <div className="space-y-3">
      {/* Bond Pairs */}
      <div>
        <div className="flex items-center justify-between text-xs font-medium text-[#434D48] dark:text-[#AAB7AE]">
          <span>Bond pairs</span>
          <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {bondPairs}
          </span>
        </div>
        <div className="mt-1.5 grid grid-cols-5 gap-1.5" role="group" aria-label="Bond pairs">
          {VALID_BOND_PAIRS.map((bp) => {
            const active = bp === bondPairs
            return (
              <button
                key={bp}
                type="button"
                onClick={() => handleSelectBondPairs(bp)}
                className={`cursor-pointer rounded-lg border py-1.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'border-[#087F70] bg-[#087F70] text-white dark:border-[#20A889] dark:bg-[#20A889] dark:text-[#111815]'
                    : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]'
                }`}
              >
                {bp}
              </button>
            )
          })}
        </div>
      </div>

      {/* Lone Pairs */}
      <div>
        <div className="flex items-center justify-between text-xs font-medium text-[#434D48] dark:text-[#AAB7AE]">
          <span>Lone pairs</span>
          <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {lonePairs}
          </span>
        </div>
        <div className="mt-1.5 grid grid-cols-4 gap-1.5" role="group" aria-label="Lone pairs">
          {[0, 1, 2, 3].map((lp) => {
            const allowed = validLonePairs.includes(lp)
            const active = lp === lonePairs && allowed
            return (
              <button
                key={lp}
                type="button"
                disabled={!allowed}
                onClick={() => setLonePairs(lp)}
                className={`rounded-lg border py-1.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'cursor-pointer border-[#087F70] bg-[#087F70] text-white dark:border-[#20A889] dark:bg-[#20A889] dark:text-[#111815]'
                    : allowed
                      ? 'cursor-pointer border-[#D5DFD9] bg-[#F8FAF8] text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]'
                      : 'cursor-not-allowed border-[#D5DFD9]/60 bg-transparent text-[#4A544F]/40 dark:border-[#344139]/50 dark:text-[#849188]/40'
                }`}
              >
                {lp}
              </button>
            )
          })}
        </div>
        <p className="mt-1 text-[11px] text-[#4A544F] dark:text-[#849188]">
          Only valid NCERT combinations are enabled.
        </p>
      </div>

      {/* Display toggles */}
      <div className="space-y-1.5">
        <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-1.5 text-xs font-medium text-[#171B1A] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]">
          <span>Show bond angles</span>
          <input
            type="checkbox"
            checked={showBondAngles}
            onChange={(e) => setShowBondAngles(e.target.checked)}
            className="h-4 w-4 accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>
        {activeEntry.lonePairs > 0 && (
          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-1.5 text-xs font-medium text-[#171B1A] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]">
            <span>Show lone pairs</span>
            <input
              type="checkbox"
              checked={showLonePairs}
              onChange={(e) => setShowLonePairs(e.target.checked)}
              className="h-4 w-4 accent-[#087F70] dark:accent-[#20A889]"
            />
          </label>
        )}
      </div>

      {/* NCERT Details */}
      <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-xs dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
        <div className="flex items-center justify-between gap-3 px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Molecular shape</dt>
          <dd className="text-right font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {activeEntry.shapeName}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Electron geometry</dt>
          <dd className="text-right font-medium text-[#171B1A] dark:text-[#F1F5F2]">
            {activeEntry.electronGeometry}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Hybridisation</dt>
          <dd className="text-right font-semibold text-[#087F70] dark:text-[#20A889]">
            {activeEntry.hybridisation}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Bond angle</dt>
          <dd className="text-right font-medium text-[#171B1A] dark:text-[#F1F5F2]">
            {activeEntry.bondAngle}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">NCERT example</dt>
          <dd className="text-right font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {activeEntry.example}
          </dd>
        </div>
      </dl>

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {activeEntry.note}
      </p>
    </div>
  )

  const hybridControls = (
    <div className="space-y-3">
      {/* Molecule selector */}
      <div>
        <span className="text-xs font-medium text-[#434D48] dark:text-[#AAB7AE]">
          Molecule
        </span>
        <div className="mt-1.5 grid grid-cols-3 gap-1.5" role="group" aria-label="Molecule">
          {HYBRIDISATION_MOLECULES.map((m) => {
            const active = m.id === hybridId
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setHybridId(m.id)
                  setPlaying(false)
                }}
                className={`cursor-pointer rounded-lg border py-1.5 text-center transition-colors ${
                  active
                    ? 'border-[#087F70] bg-[#087F70] text-white dark:border-[#20A889] dark:bg-[#20A889] dark:text-[#111815]'
                    : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]'
                }`}
              >
                <span className="block text-xs font-semibold">{m.formula}</span>
                <span className="block text-[10px] opacity-80">{m.hybridisation}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Step Slider + Play/Pause + Speed */}
      <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#434D48] dark:text-[#AAB7AE]">
            Step {step + 1}/4
          </span>
          <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {HYBRIDISATION_STEPS[step]?.label}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={3}
          step={1}
          value={step}
          onChange={(e) => {
            setPlaying(false)
            setStep(Number(e.target.value))
          }}
          aria-label="Hybridisation step"
          className="mt-2 w-full accent-[#087F70] dark:accent-[#20A889]"
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
          >
            {playing ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
          <div className="inline-flex rounded-lg border border-[#D5DFD9] bg-white p-0.5 dark:border-[#344139] dark:bg-[#19221E]">
            {([0.5, 1, 1.5] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSpeed(sp)}
                className={`cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                  speed === sp
                    ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                    : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
                }`}
              >
                {sp}×
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Layer toggles */}
      <div className="grid grid-cols-2 gap-1.5">
        {[
          { label: 'Hybrid orbitals', checked: showHybrids, set: setShowHybrids },
          { label: 'Unhybridised p', checked: showPOrbitals, set: setShowPOrbitals },
          { label: 'Sigma (σ)', checked: showSigma, set: setShowSigma },
          { label: 'Pi (π)', checked: showPi, set: setShowPi },
        ].map((t) => (
          <label
            key={t.label}
            className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-1.5 text-[11px] font-medium text-[#171B1A] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
          >
            <span className="truncate">{t.label}</span>
            <input
              type="checkbox"
              checked={t.checked}
              onChange={(e) => t.set(e.target.checked)}
              className="h-3.5 w-3.5 shrink-0 accent-[#087F70] dark:accent-[#20A889]"
            />
          </label>
        ))}
      </div>

      {/* NCERT Info */}
      <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-xs dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
        <div className="flex items-center justify-between gap-3 px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Geometry</dt>
          <dd className="text-right font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {hybridMol.geometry}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Bond angle</dt>
          <dd className="text-right font-medium text-[#171B1A] dark:text-[#F1F5F2]">
            {hybridMol.bondAngle}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Sigma (σ) bonds</dt>
          <dd className="text-right font-semibold text-[#4E6E66] dark:text-[#709188]">
            {hybridMol.sigmaCount}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Pi (π) bonds</dt>
          <dd className="text-right font-semibold text-[#9B5439] dark:text-[#E3A48A]">
            {hybridMol.piCount}
          </dd>
        </div>
      </dl>

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {hybridMol.stepNotes[step]}
      </p>
    </div>
  )

  const isomerismControls = (
    <div className="space-y-3">
      {/* Two Tabs: Geometrical / Optical */}
      <div
        role="group"
        aria-label="Isomerism type"
        className="grid grid-cols-2 gap-1.5 rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] p-1 dark:border-[#344139] dark:bg-[#111815]"
      >
        {(['geometrical', 'optical'] as const).map((t) => {
          const active = isoTab === t
          return (
            <button
              key={t}
              type="button"
              onClick={() => {
                setIsoTab(t)
                setIsoPlaying(false)
                setTwistDeg(0)
                setOverlay(false)
              }}
              className={`cursor-pointer rounded-md py-1.5 text-xs font-semibold capitalize transition-colors ${
                active
                  ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                  : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
              }`}
            >
              {t}
            </button>
          )
        })}
      </div>

      {isoTab === 'geometrical' ? (
        <>
          <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#434D48] dark:text-[#AAB7AE]">
                Try rotating C=C
              </span>
              <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                {Math.round(twistDeg)}°
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={85}
              step={1}
              value={twistDeg}
              onChange={(e) => {
                setIsoPlaying(false)
                setTwistDeg(Number(e.target.value))
              }}
              aria-label="Attempt to rotate C=C double bond"
              className="mt-2 w-full accent-[#087F70] dark:accent-[#20A889]"
            />
            <div className="mt-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setIsoPlaying((p) => !p)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
              >
                {isoPlaying ? (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{isoPlaying ? 'Pause' : 'Play'}</span>
              </button>
              <div className="inline-flex rounded-lg border border-[#D5DFD9] bg-white p-0.5 dark:border-[#344139] dark:bg-[#19221E]">
                {([0.5, 1, 1.5] as const).map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setIsoSpeed(sp)}
                    className={`cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                      isoSpeed === sp
                        ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                        : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
                    }`}
                  >
                    {sp}×
                  </button>
                ))}
              </div>
            </div>
            {twistDeg >= 25 && (
              <p className="mt-2 text-[11px] font-medium text-[#C04A42] dark:text-[#EF7777]">
                Restricted: π overlap breaks when rotating C=C.
              </p>
            )}
          </div>

          <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-xs dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
            <div className="px-3 py-2">
              <dt className="font-semibold text-[#087F70] dark:text-[#20A889]">
                {GEOMETRICAL_INFO.cis.name}
              </dt>
              <dd className="mt-0.5 text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                {GEOMETRICAL_INFO.cis.groups} · {GEOMETRICAL_INFO.cis.polarity}
              </dd>
            </div>
            <div className="px-3 py-2">
              <dt className="font-semibold text-[#087F70] dark:text-[#20A889]">
                {GEOMETRICAL_INFO.trans.name}
              </dt>
              <dd className="mt-0.5 text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                {GEOMETRICAL_INFO.trans.groups} · {GEOMETRICAL_INFO.trans.polarity}
              </dd>
            </div>
          </dl>

          <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
            {GEOMETRICAL_INFO.rotationNote}
          </p>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => setOverlay((o) => !o)}
            className="w-full cursor-pointer rounded-lg bg-[#087F70] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
          >
            {overlay ? 'Separate mirror image' : 'Overlay mirror image'}
          </button>

          {overlay && (
            <p className="rounded-lg border border-[#C04A42]/35 bg-[#C04A42]/10 px-3 py-2 text-[11px] font-medium text-[#A33B34] dark:border-[#EF7777]/40 dark:bg-[#EF7777]/10 dark:text-[#EF7777]">
              Mismatch: –CH₃ and –C₂H₅ swap sides. Non-superimposable enantiomers.
            </p>
          )}

          <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-xs dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
            <div className="flex items-center justify-between gap-2 px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Molecule</dt>
              <dd className="text-right font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                butan-2-ol
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Chiral centre</dt>
              <dd className="inline-flex items-center gap-1.5 font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#C48A5A] dark:bg-[#D49A6A]" />
                <span>C*</span>
              </dd>
            </div>
            <div className="px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Four groups on C*</dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5">
                {OPTICAL_GROUPS.map((g) => (
                  <span
                    key={g.id}
                    className="inline-flex items-center gap-1 rounded-md border border-[#D5DFD9] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#171B1A] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#F1F5F2]"
                  >
                    <span
                      className="h-2 w-2 rounded-full border border-black/15"
                      style={{ backgroundColor: isDark ? g.colorDark : g.colorLight }}
                    />
                    <span>{g.label}</span>
                  </span>
                ))}
              </dd>
            </div>
          </dl>

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {OPTICAL_INFO.note}
      </p>
    </>
  )}
</div>
  )

  const coordinationControls = (
    <div className="space-y-3">
      <div
        role="group"
        aria-label="Coordination compounds view"
        className="grid grid-cols-2 gap-1.5 rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] p-1 dark:border-[#344139] dark:bg-[#111815]"
      >
        {(['geometries', 'isomers'] as const).map((t) => {
          const active = coordTab === t
          return (
            <button
              key={t}
              type="button"
              onClick={() => setCoordTab(t)}
              className={`cursor-pointer rounded-md py-1.5 text-xs font-semibold capitalize transition-colors ${
                active
                  ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                  : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
              }`}
            >
              {t}
            </button>
          )
        })}
      </div>

      {coordTab === 'geometries' ? (
        <>
          <div className="grid grid-cols-2 gap-1.5">
            {COORD_GEOMETRIES.map((g) => {
              const active = g.id === coordGeoId
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setCoordGeoId(g.id)}
                  className={`cursor-pointer rounded-lg border px-2 py-2 text-center transition-colors ${
                    active
                      ? 'border-[#087F70] bg-[#087F70] text-white dark:border-[#20A889] dark:bg-[#20A889] dark:text-[#111815]'
                      : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]'
                  }`}
                >
                  <span className="block text-xs font-semibold">{g.formula}</span>
                  <span className="block text-[10px] opacity-80">{g.hybridisation}</span>
                </button>
              )
            })}
          </div>

          <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-xs dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Geometry</dt>
              <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{coordGeo.geometry}</dd>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Hybridisation</dt>
              <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">{coordGeo.hybridisation}</dd>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Coordination no.</dt>
              <dd className="font-medium text-[#171B1A] dark:text-[#F1F5F2]">{coordGeo.coordinationNumber}</dd>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Oxidation state</dt>
              <dd className="font-medium text-[#171B1A] dark:text-[#F1F5F2]">{coordGeo.metal} ({coordGeo.oxidationState})</dd>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Ligand</dt>
              <dd className="font-medium text-[#171B1A] dark:text-[#F1F5F2]">{coordGeo.ligand}</dd>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Magnetic</dt>
              <dd className="font-medium text-[#171B1A] dark:text-[#F1F5F2]">{coordGeo.magnetic}</dd>
            </div>
          </dl>

          <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
            {coordGeo.note}
          </p>
        </>
      ) : (
        <>
          <div className="space-y-1.5">
            {COORD_ISOMERS.map((iso) => {
              const active = iso.id === coordIsoId
              return (
                <button
                  key={iso.id}
                  type="button"
                  onClick={() => setCoordIsoId(iso.id)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#087F70] bg-[#087F70] text-white dark:border-[#20A889] dark:bg-[#20A889] dark:text-[#111815]'
                      : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]'
                  }`}
                >
                  <span>{iso.formula}</span>
                  <span className="text-[10px] opacity-85">{iso.leftLabel} / {iso.rightLabel}</span>
                </button>
              )
            })}
          </div>

          <p className="rounded-lg border border-[#C48A5A]/40 bg-[#C48A5A]/12 px-3 py-2 text-[11px] font-medium text-[#8F5A32] dark:border-[#D49A6A]/40 dark:text-[#E3B287]">
            {coordIso.highlightNote}
          </p>

          <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-xs dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Metal / Oxidation</dt>
              <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{coordIso.metal} ({coordIso.oxidationState})</dd>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Coordination no.</dt>
              <dd className="font-medium text-[#171B1A] dark:text-[#F1F5F2]">{coordIso.coordinationNumber}</dd>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Ligands</dt>
              <dd className="font-medium text-[#171B1A] dark:text-[#F1F5F2]">{coordIso.ligands}</dd>
            </div>
          </dl>

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {coordIso.note}
      </p>
    </>
  )}
</div>
  )

  const orbitalControls = (
    <div className="space-y-3">
      {/* Orbital selector grouped by subshell */}
      {(['s', '2p', '3d'] as const).map((grp) => (
        <div key={grp}>
          <span className="text-[11px] font-medium text-[#434D48] dark:text-[#AAB7AE]">
            {grp} orbitals
          </span>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {ATOMIC_ORBITALS.filter((o) => o.group === grp).map((o) => {
              const active = o.id === orbitalId
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setOrbitalId(o.id)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#087F70] bg-[#087F70] text-white dark:border-[#20A889] dark:bg-[#20A889] dark:text-[#111815]'
                      : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]'
                  }`}
                >
                  {o.label}
                </button>
              )
            })}
          </div>
        </div>
      ))}

      {/* Toggles */}
      <div className="space-y-1.5">
        <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-1.5 text-xs font-medium text-[#171B1A] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]">
          <span>Nodal planes</span>
          <input
            type="checkbox"
            checked={showNodalPlanes}
            onChange={(e) => setShowNodalPlanes(e.target.checked)}
            className="h-4 w-4 accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>
        <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-1.5 text-xs font-medium text-[#171B1A] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]">
          <span>Radial nodes</span>
          <input
            type="checkbox"
            checked={showRadialNodes}
            onChange={(e) => setShowRadialNodes(e.target.checked)}
            className="h-4 w-4 accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>
        {orbitalSpec.supportsCutaway && (
          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-1.5 text-xs font-medium text-[#171B1A] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]">
            <span>Cutaway view (inside 2s)</span>
            <input
              type="checkbox"
              checked={cutaway}
              onChange={(e) => setCutaway(e.target.checked)}
              className="h-4 w-4 accent-[#087F70] dark:accent-[#20A889]"
            />
          </label>
        )}
      </div>

      {/* Quantum numbers & nodes */}
      <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-xs dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
        <div className="flex items-center justify-between px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Principal (n) / Azimuthal (l)</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            n = {orbitalSpec.n}, l = {orbitalSpec.l}
          </dd>
        </div>
        <div className="flex items-center justify-between px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Possible m values</dt>
          <dd className="font-medium text-[#087F70] dark:text-[#20A889]">{orbitalSpec.possibleM}</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Angular nodes (l)</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{orbitalSpec.angularNodes}</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Radial nodes (n − l − 1)</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{orbitalSpec.radialNodes}</dd>
        </div>
      </dl>

      <div className="flex items-center gap-3 text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#087F70] dark:bg-[#20A889]" />
          <span>+ phase</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#B86F52] dark:bg-[#C98367]" />
          <span>− phase</span>
        </span>
      </div>

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {orbitalSpec.nodalSummary}
      </p>
      <p className="rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-2 text-[11px] text-[#434D48] dark:border-[#344139] dark:bg-[#111815] dark:text-[#AAB7AE]">
        {BOUNDARY_SURFACE_NOTE}
      </p>
    </div>
  )

  const ethaneControls = (
    <div className="space-y-3">
      {/* Dihedral angle slider + Play/Pause + Speed */}
      <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#434D48] dark:text-[#AAB7AE]">
            Dihedral angle
          </span>
          <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {Math.round(dihedralDeg)}° · {classifyEthaneConformation(dihedralDeg)}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={360}
          step={1}
          value={dihedralDeg}
          onChange={(e) => {
            setEthanePlaying(false)
            setDihedralDeg(Number(e.target.value))
          }}
          aria-label="Dihedral angle"
          className="mt-2 w-full accent-[#087F70] dark:accent-[#20A889]"
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setEthanePlaying((p) => !p)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
          >
            {ethanePlaying ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{ethanePlaying ? 'Pause' : 'Play'}</span>
          </button>
          <div className="inline-flex rounded-lg border border-[#D5DFD9] bg-white p-0.5 dark:border-[#344139] dark:bg-[#19221E]">
            {([0.5, 1, 1.5] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setEthaneSpeed(sp)}
                className={`cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                  ethaneSpeed === sp
                    ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                    : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
                }`}
              >
                {sp}×
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Quick conformation & view buttons */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => {
            setEthanePlaying(false)
            setDihedralDeg(0)
          }}
          className="cursor-pointer rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] py-1.5 text-xs font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
        >
          Eclipsed (0°)
        </button>
        <button
          type="button"
          onClick={() => {
            setEthanePlaying(false)
            setDihedralDeg(60)
          }}
          className="cursor-pointer rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] py-1.5 text-xs font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
        >
          Staggered (60°)
        </button>
        <button
          type="button"
          onClick={() => {
            setEthaneView('newman')
            setEthaneViewTrigger((n) => n + 1)
          }}
          className={`cursor-pointer rounded-lg border py-1.5 text-xs font-semibold transition-colors ${
            ethaneView === 'newman'
              ? 'border-[#087F70] bg-[#087F70] text-white dark:border-[#20A889] dark:bg-[#20A889] dark:text-[#111815]'
              : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]'
          }`}
        >
          Newman view
        </button>
        <button
          type="button"
          onClick={() => {
            setEthaneView('sawhorse')
            setEthaneViewTrigger((n) => n + 1)
          }}
          className={`cursor-pointer rounded-lg border py-1.5 text-xs font-semibold transition-colors ${
            ethaneView === 'sawhorse'
              ? 'border-[#087F70] bg-[#087F70] text-white dark:border-[#20A889] dark:bg-[#20A889] dark:text-[#111815]'
              : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]'
          }`}
        >
          Sawhorse view
        </button>
      </div>

      {/* Live Energy Graph */}
      <EthaneEnergyGraph dihedralDeg={dihedralDeg} isDark={isDark} />

      <div className="flex items-center gap-3 text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#4E6E66] dark:bg-[#709188]" />
          <span>Front CH₃</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#B86F52] dark:bg-[#C98367]" />
          <span>Rear CH₃</span>
        </span>
      </div>

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {ETHANE_INFO.note}
      </p>
    </div>
  )

  const sn1Sn2Controls = (
    <div className="space-y-3">
      {/* SN2 / SN1 tabs */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-1 dark:border-[#344139] dark:bg-[#111815]">
        {(['sn2', 'sn1'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setSnMech(m)
              setSnPlaying(false)
              setSnProgress(m === 'sn2' ? 50 : 52)
            }}
            className={`cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-colors ${
              snMech === m
                ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
            }`}
          >
            {m === 'sn2' ? 'SN2 (1-step)' : 'SN1 (2-step)'}
          </button>
        ))}
      </div>

      {/* SN1 substrate toggle */}
      {snMech === 'sn1' && (
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setSn1Mode('tbutyl')}
            className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
              sn1Mode === 'tbutyl'
                ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
                : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#434D48] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#AAB7AE]'
            }`}
          >
            (CH₃)₃CBr (steps)
          </button>
          <button
            type="button"
            onClick={() => setSn1Mode('chiral')}
            className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
              sn1Mode === 'chiral'
                ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
                : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#434D48] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#AAB7AE]'
            }`}
          >
            Chiral halide (±)
          </button>
        </div>
      )}

      {/* Step slider + Play / Pause / Speed */}
      <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <div className="mb-1 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {snActiveStep.title}
          </span>
          <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
            {Math.round(snProgress)}%
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={snProgress}
          onChange={(e) => {
            setSnPlaying(false)
            setSnProgress(Number(e.target.value))
          }}
          aria-label="Reaction coordinate progress"
          className="w-full accent-[#087F70] dark:accent-[#20A889]"
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              if (!snPlaying && snProgress >= 99) setSnProgress(0)
              setSnPlaying((p) => !p)
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
          >
            {snPlaying ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{snPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <div className="flex items-center gap-1">
            {([0.5, 1, 1.5] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSnSpeed(sp)}
                className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                  snSpeed === sp
                    ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                    : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE]'
                }`}
              >
                {sp}×
              </button>
            ))}
          </div>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
          {snActiveStep.summary}
        </p>
      </div>

      {/* Live Energy Profile */}
      <Sn1Sn2EnergyGraph mechanism={snMech} progress={snProgress} isDark={isDark} />

      {/* Rate Law & NCERT Summary */}
      <div className="space-y-1.5 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 text-[11px] dark:border-[#344139] dark:bg-[#111815]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#4A544F] dark:text-[#849188]">Rate law</span>
          <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
            {snSpec.rateLaw}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#4A544F] dark:text-[#849188]">Order</span>
          <span className="font-medium text-[#171B1A] dark:text-[#F1F5F2]">
            {snSpec.orderLabel}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#4A544F] dark:text-[#849188]">Reactivity</span>
          <span className="font-medium text-[#171B1A] dark:text-[#F1F5F2]">
            {snSpec.reactivityOrder}
          </span>
        </div>
        <div className="border-t border-[#D5DFD9] pt-1.5 dark:border-[#344139]">
          <p className="font-medium text-[#171B1A] dark:text-[#F1F5F2]">
            {snSpec.stereochemistry}
          </p>
          <p className="mt-1 text-[#434D48] dark:text-[#AAB7AE]">
            {snMech === 'sn1' && sn1Mode === 'chiral'
              ? SN1_CHIRAL_NOTE
              : snSpec.solventHint}
          </p>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#B4652A] dark:bg-[#E09A63]" />
          <span>Curved arrow (e⁻ flow)</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#9E5346] dark:bg-[#B86A5C]" />
          <span>Br⁻</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#B24A42] dark:bg-[#CF6B62]" />
          <span>OH⁻</span>
        </span>
      </div>
    </div>
  )

  const moControls = (
    <div className="space-y-3">
      {/* Molecule pills: H2, He2, Li2, C2, N2, O2, F2 */}
      <div className="grid grid-cols-4 gap-1.5">
        {MO_MOLECULES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setMoMolId(m.id)
              setMoElectrons(m.totalElectrons)
              setMoPlaying(false)
            }}
            className={`cursor-pointer rounded-lg border py-1 text-[11px] font-semibold transition-colors ${
              moMolId === m.id
                ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
                : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#434D48] dark:border-[#344139] dark:bg-[#111815] dark:text-[#AAB7AE]'
            }`}
          >
            {m.formula}
          </button>
        ))}
      </div>

      {/* Electron filling slider + Play / Pause / Speed */}
      <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <div className="mb-1 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            Electrons filled
          </span>
          <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
            {moElectrons} / {moMol.totalElectrons} ({moActiveLevel.label})
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={moMol.totalElectrons}
          step={1}
          value={moElectrons}
          onChange={(e) => {
            setMoPlaying(false)
            setMoElectrons(Number(e.target.value))
          }}
          aria-label="Electrons filled in molecular orbitals"
          className="w-full accent-[#087F70] dark:accent-[#20A889]"
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              if (!moPlaying && moElectrons >= moMol.totalElectrons) setMoElectrons(0)
              setMoPlaying((p) => !p)
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
          >
            {moPlaying ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{moPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <div className="flex items-center gap-1">
            {([0.5, 1, 1.5] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setMoSpeed(sp)}
                className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                  moSpeed === sp
                    ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                    : 'text-[#434D48] dark:text-[#AAB7AE]'
                }`}
              >
                {sp}×
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Synced Energy Level Diagram */}
      <MoDiagram molecule={moMol} electronsFilled={moElectrons} isDark={isDark} />

      {/* Bond Order & Magnetic Nature */}
      <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-[11px] dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Bond order = (N_b − N_a)/2</dt>
          <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">{moState.bondOrder.toFixed(1)}</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Magnetic nature</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {moState.unpairedCount > 0
              ? `Paramagnetic (${moState.unpairedCount} unpaired)`
              : 'Diamagnetic'}
          </dd>
        </div>
      </dl>

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {moMol.note}
      </p>
    </div>
  )

  const daniellControls = (
    <div className="space-y-3">
      {/* Quick bias presets: below, equal, above 1.10 V */}
      <div className="grid grid-cols-3 gap-1.5">
        {([
          { label: '< 1.10 V', v: 0 },
          { label: '= 1.10 V', v: DANIELL_E0_CELL },
          { label: '> 1.10 V', v: 1.8 },
        ] as const).map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => setDaniellExtV(preset.v)}
            className={`cursor-pointer rounded-lg border py-1.5 text-[11px] font-semibold transition-colors ${
              Math.abs(daniellExtV - preset.v) < 0.04
                ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
                : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#434D48] dark:border-[#344139] dark:bg-[#111815] dark:text-[#AAB7AE]'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Play / Pause / Speed */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2 dark:border-[#344139] dark:bg-[#111815]">
        <button
          type="button"
          onClick={() => setDaniellPlaying((p) => !p)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
        >
          {daniellPlaying ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
          <span>{daniellPlaying ? 'Pause' : 'Play'}</span>
        </button>
        <div className="flex items-center gap-1">
          {([0.5, 1, 1.5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setDaniellSpeed(sp)}
              className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                daniellSpeed === sp
                  ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                  : 'text-[#434D48] dark:text-[#AAB7AE]'
              }`}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      {/* External voltage slider */}
      <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <div className="mb-1 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">External voltage (V_ext)</span>
          <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{daniellExtV.toFixed(2)} V</span>
        </div>
        <input
          type="range"
          min={0}
          max={2.2}
          step={0.05}
          value={daniellExtV}
          onChange={(e) => setDaniellExtV(Number(e.target.value))}
          aria-label="External opposing voltage"
          className="w-full accent-[#087F70] dark:accent-[#20A889]"
        />
      </div>

      {/* Mode & Half-reactions */}
      <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-[11px] dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
        <div className="px-3 py-2">
          <dt className="text-[#4A544F] dark:text-[#849188]">Mode</dt>
          <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">{daniellReadout.modeTitle}</dd>
        </div>
        <div className="px-3 py-2">
          <dt className="text-[#4A544F] dark:text-[#849188]">Zn electrode ({daniellReadout.znRole})</dt>
          <dd className="font-medium text-[#171B1A] dark:text-[#F1F5F2]">{daniellReadout.znHalfReaction}</dd>
        </div>
        <div className="px-3 py-2">
          <dt className="text-[#4A544F] dark:text-[#849188]">Cu electrode ({daniellReadout.cuRole})</dt>
          <dd className="font-medium text-[#171B1A] dark:text-[#F1F5F2]">{daniellReadout.cuHalfReaction}</dd>
        </div>
        <div className="px-3 py-2">
          <dt className="text-[#4A544F] dark:text-[#849188]">Electron flow &amp; salt bridge</dt>
          <dd className="font-medium text-[#171B1A] dark:text-[#F1F5F2]">
            {daniellReadout.electronFlowLabel} · {daniellReadout.saltBridgeLabel}
          </dd>
        </div>
      </dl>

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {DANIELL_NOTE}
      </p>
    </div>
  )

  const hbondControls = (
    <div className="space-y-3">
      {/* Mode selector */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-1 dark:border-[#344139] dark:bg-[#111815]">
        {HBOND_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setHbondMode(m.id)}
            className={`cursor-pointer rounded-lg py-1.5 text-[11px] font-semibold transition-colors ${
              hbondMode === m.id
                ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
            }`}
          >
            {m.shortLabel}
          </button>
        ))}
      </div>

      <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-[11px] dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
        <div className="px-3 py-2">
          <dt className="text-[#4A544F] dark:text-[#849188]">System</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{hbondSpec.label}</dd>
        </div>
        <div className="px-3 py-2">
          <dt className="text-[#4A544F] dark:text-[#849188]">H-Bond Type</dt>
          <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">{hbondSpec.bondType}</dd>
        </div>
        <div className="px-3 py-2">
          <dt className="text-[#4A544F] dark:text-[#849188]">Structure</dt>
          <dd className="leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">{hbondSpec.summary}</dd>
        </div>
        <div className="px-3 py-2">
          <dt className="text-[#4A544F] dark:text-[#849188]">NCERT Key Fact</dt>
          <dd className="font-medium leading-relaxed text-[#171B1A] dark:text-[#F1F5F2]">{hbondSpec.keyFact}</dd>
        </div>
      </dl>

      <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#B4652A] dark:bg-[#E09A63]" />
          <span>Dashed H-bond</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#B24A42] dark:bg-[#CF6B62]" />
          <span>O</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#087F70] dark:bg-[#20A889]" />
          <span>F</span>
        </span>
      </div>
    </div>
  )

  const collisionControls = (
    <div className="space-y-3">
      {/* Play / Pause / Speed / Reset counters */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2 dark:border-[#344139] dark:bg-[#111815]">
        <button
          type="button"
          onClick={() => setColPlaying((p) => !p)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
        >
          {colPlaying ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
          <span>{colPlaying ? 'Pause' : 'Play'}</span>
        </button>
        <div className="flex items-center gap-1">
          {([0.5, 1, 1.5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setColSpeed(sp)}
              className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                colSpeed === sp
                  ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                  : 'text-[#434D48] dark:text-[#AAB7AE]'
              }`}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      {/* Sliders: Temperature, Concentration & Catalyst toggle */}
      <div className="space-y-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <label className="block">
          <div className="mb-0.5 flex justify-between text-[11px]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Temperature (T)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{colTempK} K</span>
          </div>
          <input type="range" min={250} max={650} step={10} value={colTempK} onChange={(e) => setColTempK(Number(e.target.value))} className="w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>
        <label className="block">
          <div className="mb-0.5 flex justify-between text-[11px]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Concentration</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{colCount} molecules</span>
          </div>
          <input type="range" min={10} max={40} step={2} value={colCount} onChange={(e) => setColCount(Number(e.target.value))} className="w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>
        <div className="flex items-center gap-1.5 pt-0.5">
          <button
            type="button"
            onClick={() => setColCatalyst((c) => !c)}
            aria-pressed={colCatalyst}
            className={`flex-1 cursor-pointer rounded-lg border py-1.5 text-[11px] font-semibold transition-colors ${
              colCatalyst
                ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
                : 'border-[#D5DFD9] bg-white text-[#434D48] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#AAB7AE]'
            }`}
          >
            Catalyst: {colCatalyst ? 'ON (lowers Eₐ)' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={() => setColResetTick((n) => n + 1)}
            className="cursor-pointer rounded-lg border border-[#D5DFD9] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#171B1A] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#F1F5F2]"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Live counts */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 dark:border-[#344139] dark:bg-[#111815]">
          <p className="text-[10px] text-[#4A544F] dark:text-[#849188]">Effective collisions</p>
          <p className="text-base font-bold text-[#087F70] dark:text-[#20A889]">{colStats.effective}</p>
        </div>
        <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 dark:border-[#344139] dark:bg-[#111815]">
          <p className="text-[10px] text-[#4A544F] dark:text-[#849188]">Total collisions</p>
          <p className="text-base font-bold text-[#171B1A] dark:text-[#F1F5F2]">{colStats.total}</p>
        </div>
      </div>

      <p className="rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-1.5 text-[10px] font-medium text-[#434D48] dark:border-[#344139] dark:bg-[#111815] dark:text-[#AAB7AE]">
        Last collision: {colStats.lastOutcome}
      </p>

      <CollisionEnergyGraph tempK={colTempK} catalystOn={colCatalyst} isDark={isDark} />

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {COLLISION_NOTE}
      </p>
    </div>
  )

  const resonanceControls = (
    <div className="space-y-3">
      {/* Molecule selector */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-1 dark:border-[#344139] dark:bg-[#111815]">
        {RESONANCE_MOLECULES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setResMolId(m.id)
              setResPlaying(false)
    setDipPlaying(false)
    setCftPlaying(false)
    setEasPlaying(false)
    setOsmPlaying(false)
            }}
            className={`cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-colors ${
              resMolId === m.id
                ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
            }`}
          >
            {m.name} ({m.formula})
          </button>
        ))}
      </div>

      {/* Canonical I / II / Resonance Hybrid selector */}
      <div className="grid grid-cols-3 gap-1.5">
        {RESONANCE_STAGES.map((st) => (
          <button
            key={st.id}
            type="button"
            onClick={() => {
              setResStage(st.id)
              setResPlaying(false)
    setDipPlaying(false)
    setCftPlaying(false)
    setEasPlaying(false)
    setOsmPlaying(false)
            }}
            className={`cursor-pointer rounded-lg border py-1.5 text-[11px] font-semibold transition-colors ${
              resStage === st.id
                ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
                : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#434D48] dark:border-[#344139] dark:bg-[#111815] dark:text-[#AAB7AE]'
            }`}
          >
            {st.short}
          </button>
        ))}
      </div>

      {/* Play / Pause / Speed */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2 dark:border-[#344139] dark:bg-[#111815]">
        <button
          type="button"
          onClick={() => setResPlaying((p) => !p)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
        >
          {resPlaying ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
          <span>{resPlaying ? 'Pause' : 'Play'}</span>
        </button>
        <div className="flex items-center gap-1">
          {([0.5, 1, 1.5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setResSpeed(sp)}
              className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                resSpeed === sp
                  ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                  : 'text-[#434D48] dark:text-[#AAB7AE]'
              }`}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      {/* Bond lengths & info */}
      <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-[11px] dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">View</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {resStage === 'hybrid'
              ? 'Resonance Hybrid'
              : resStage === 'canonical1'
                ? resMol.canonical1Label
                : resMol.canonical2Label}
          </dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Bond order</dt>
          <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">
            {resStage === 'hybrid' ? resMol.bondOrderHybrid : resMol.bondOrderCanonical}
          </dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Bond lengths</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {resStage === 'hybrid'
              ? `${resMol.hybridBondPm} pm (all equal)`
              : `${resMol.singleBondPm} pm / ${resMol.doubleBondPm} pm`}
          </dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Bond angle</dt>
          <dd className="font-medium text-[#171B1A] dark:text-[#F1F5F2]">{resMol.angleLabel}</dd>
        </div>
      </dl>

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {resMol.hybridNote}
      </p>

      {/* Explicit NCERT note: does NOT flip between canonical structures */}
      <div className="rounded-xl border border-[#B4652A]/35 bg-[#B4652A]/8 p-2.5 text-[11px] leading-relaxed text-[#171B1A] dark:border-[#E09A63]/35 dark:bg-[#E09A63]/10 dark:text-[#F1F5F2]">
        {RESONANCE_IMPORTANT_NOTE}
      </div>
    </div>
  )

  const dipoleControls = (
    <div className="space-y-3">
      {/* Molecule pills */}
      <div className="grid grid-cols-3 gap-1.5">
        {DIPOLE_MOLECULES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setDipCompare(false)
              setDipMolId(m.id)
              setDipSum(1)
              setDipPlaying(false)
    setCftPlaying(false)
    setEasPlaying(false)
    setOsmPlaying(false)
            }}
            className={`cursor-pointer rounded-lg border py-1.5 text-xs font-semibold transition-colors ${
              !dipCompare && dipMolId === m.id
                ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
                : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#434D48] dark:border-[#344139] dark:bg-[#111815] dark:text-[#AAB7AE]'
            }`}
          >
            {m.formula}
          </button>
        ))}
      </div>

      {/* Compare NH3 vs NF3 side-by-side button */}
      <button
        type="button"
        onClick={() => {
          setDipCompare((c) => !c)
          setDipSum(1)
          setDipPlaying(false)
    setCftPlaying(false)
    setEasPlaying(false)
    setOsmPlaying(false)
        }}
        aria-pressed={dipCompare}
        className={`w-full cursor-pointer rounded-lg border py-1.5 text-xs font-semibold transition-colors ${
          dipCompare
            ? 'border-[#087F70] bg-[#087F70] text-white dark:border-[#20A889] dark:bg-[#20A889] dark:text-[#111815]'
            : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]'
        }`}
      >
        {dipCompare ? 'Showing NH₃ vs NF₃ Comparison' : 'Compare NH₃ vs NF₃'}
      </button>

      {/* Animated Vector Sum slider + Play / Pause / Speed */}
      <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <div className="mb-1 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Vector sum reveal</span>
          <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{Math.round(dipSum * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.02}
          value={dipSum}
          onChange={(e) => {
            setDipPlaying(false)
    setCftPlaying(false)
    setEasPlaying(false)
    setOsmPlaying(false)
            setDipSum(Number(e.target.value))
          }}
          aria-label="Animate resultant dipole vector sum"
          className="w-full accent-[#087F70] dark:accent-[#20A889]"
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              if (!dipPlaying && dipSum >= 0.99) setDipSum(0)
              setDipPlaying((p) => !p)
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
          >
            {dipPlaying ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{dipPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <div className="flex items-center gap-1">
            {([0.5, 1, 1.5] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setDipSpeed(sp)}
                className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                  dipSpeed === sp
                    ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                    : 'text-[#434D48] dark:text-[#AAB7AE]'
                }`}
              >
                {sp}×
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Readouts */}
      {!dipCompare ? (
        <>
          <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-[11px] dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
            <div className="flex items-center justify-between px-3 py-1.5">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Geometry</dt>
              <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{dipMol.geometry} ({dipMol.bondAngle})</dd>
            </div>
            <div className="flex items-center justify-between px-3 py-1.5">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Dipole moment (μ)</dt>
              <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">{dipMol.dipoleDebye.toFixed(2)} D ({dipMol.dipoleSI})</dd>
            </div>
            <div className="flex items-center justify-between px-3 py-1.5">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Nature</dt>
              <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{dipMol.polarLabel}</dd>
            </div>
            <div className="flex items-center justify-between px-3 py-1.5">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Lone pairs</dt>
              <dd className="font-medium text-[#171B1A] dark:text-[#F1F5F2]">{dipMol.lonePairs}</dd>
            </div>
          </dl>
          <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
            {dipMol.bondDipoleNote} {dipMol.reason}
          </p>
        </>
      ) : (
        <div className="space-y-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 text-[11px] dark:border-[#344139] dark:bg-[#111815]">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">NH₃</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">1.47 D (4.90×10⁻³⁰ C·m)</span>
          </div>
          <div className="flex items-center justify-between border-t border-[#D5DFD9] pt-1.5 dark:border-[#344139]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">NF₃</span>
            <span className="font-semibold text-[#B4652A] dark:text-[#E09A63]">0.23 D (0.80×10⁻³⁰ C·m)</span>
          </div>
          <p className="border-t border-[#D5DFD9] pt-1.5 leading-relaxed text-[#434D48] dark:border-[#344139] dark:text-[#AAB7AE]">
            {NH3_NF3_COMPARE_NOTE}
          </p>
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#B4652A] dark:bg-[#E09A63]" />
          <span>Bond dipole</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#087F70] dark:bg-[#20A889]" />
          <span>Lone pair dipole</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#B24A42] dark:bg-[#CF6B62]" />
          <span>Net μ</span>
        </span>
      </div>
    </div>
  )

  const cftControls = (
    <div className="space-y-3">
      {/* Geometry & Field toggles */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-1 dark:border-[#344139] dark:bg-[#111815]">
        {(['octahedral', 'tetrahedral'] as const).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setCftGeo(g)}
            className={`cursor-pointer rounded-lg py-1.5 text-xs font-semibold capitalize transition-colors ${
              cftGeo === g
                ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {/* 5 d orbitals selector */}
      <div className="grid grid-cols-5 gap-1">
        {CFT_ORBITALS.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => setCftOrbital(o.id)}
            className={`cursor-pointer rounded-lg border py-1 text-[10px] font-semibold transition-colors ${
              cftOrbital === o.id
                ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
                : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#434D48] dark:border-[#344139] dark:bg-[#111815] dark:text-[#AAB7AE]'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>

      {/* Weak vs Strong field toggle (octahedral) */}
      <div className="grid grid-cols-2 gap-1.5">
        {(['weak', 'strong'] as const).map((f) => {
          const disabled = cftGeo === 'tetrahedral' && f === 'strong'
          return (
            <button
              key={f}
              type="button"
              disabled={disabled}
              onClick={() => setCftField(f)}
              className={`cursor-pointer rounded-lg border py-1.5 text-[11px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                (cftGeo === 'tetrahedral' ? f === 'weak' : cftField === f)
                  ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
                  : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#434D48] dark:border-[#344139] dark:bg-[#111815] dark:text-[#AAB7AE]'
              }`}
            >
              {f === 'weak' ? 'Weak field (High spin)' : 'Strong field (Low spin)'}
            </button>
          )
        })}
      </div>

      {/* Sliders: d electron count + Ligand approach + Play / Pause / Speed */}
      <div className="space-y-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <label className="block">
          <div className="mb-0.5 flex justify-between text-[11px]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">d-electron count</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">d{cftDCount} · {cftResult.spinLabel}</span>
          </div>
          <input type="range" min={1} max={10} step={1} value={cftDCount} onChange={(e) => setCftDCount(Number(e.target.value))} aria-label="d electron count" className="w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>
        <label className="block">
          <div className="mb-0.5 flex justify-between text-[11px]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Ligand approach</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{Math.round(cftApproach * 100)}%</span>
          </div>
          <input type="range" min={0} max={1} step={0.02} value={cftApproach} onChange={(e) => { setCftPlaying(false); setCftApproach(Number(e.target.value)) }} aria-label="Ligand approach distance" className="w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setCftPlaying((p) => !p)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
          >
            {cftPlaying ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{cftPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <div className="flex items-center gap-1">
            {([0.5, 1, 1.5] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setCftSpeed(sp)}
                className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                  cftSpeed === sp
                    ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                    : 'text-[#434D48] dark:text-[#AAB7AE]'
                }`}
              >
                {sp}×
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Synced t2g / eg Energy Diagram */}
      <CftDiagram geometry={cftGeo} field={cftField} dCount={cftDCount} isDark={isDark} />

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        <strong>{cftOrbSpec.label}:</strong>{' '}
        {cftGeo === 'octahedral' ? cftOrbSpec.axisNoteOct : cftOrbSpec.axisNoteTet}
      </p>
      <p className="text-[10.5px] leading-relaxed text-[#4A544F] dark:text-[#849188]">
        {CFT_NOTE}
      </p>
    </div>
  )

  const benzeneSubControls = (
    <div className="space-y-3">
      {/* Reaction tabs: Nitration, Halogenation, Friedel-Crafts */}
      <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-1 dark:border-[#344139] dark:bg-[#111815]">
        {EAS_REACTIONS.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => {
              setEasReactionId(r.id)
              setEasPlaying(false)
    setOsmPlaying(false)
            }}
            className={`cursor-pointer rounded-lg px-1 py-1.5 text-[11px] font-semibold transition-colors ${
              easReactionId === r.id
                ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
            }`}
          >
            {r.shortLabel}
          </button>
        ))}
      </div>

      {/* Step slider + Play / Pause / Speed */}
      <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <div className="mb-1 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {EAS_STEPS[easStep].title}
          </span>
          <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
            {easStep + 1} / 3
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={2}
          step={1}
          value={easStep}
          onChange={(e) => {
            setEasPlaying(false)
    setOsmPlaying(false)
            setEasStep(Number(e.target.value))
          }}
          aria-label="Electrophilic substitution step"
          className="w-full accent-[#087F70] dark:accent-[#20A889]"
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setEasPlaying((p) => !p)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
          >
            {easPlaying ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{easPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <div className="flex items-center gap-1">
            {([0.5, 1, 1.5] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setEasSpeed(sp)}
                className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                  easSpeed === sp
                    ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                    : 'text-[#434D48] dark:text-[#AAB7AE]'
                }`}
              >
                {sp}×
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Reaction summary & step explanation */}
      <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-[11px] dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
        <div className="px-3 py-1.5">
          <dt className="text-[#4A544F] dark:text-[#849188]">Overall equation</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{easRxn.equation}</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Electrophile (E⁺)</dt>
          <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">{easRxn.electrophile}</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Base / Catalyst</dt>
          <dd className="font-medium text-[#171B1A] dark:text-[#F1F5F2]">{easRxn.baseSymbol} · {easRxn.catalyst}</dd>
        </div>
      </dl>

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {easStep === 0 ? easRxn.step1Text : easStep === 1 ? easRxn.step2Text : easRxn.step3Text}
      </p>

      <div className="flex items-center gap-3 text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#B4652A] dark:bg-[#E09A63]" />
          <span>Curved arrow (e⁻ flow)</span>
        </span>
      </div>
    </div>
  )

  const osmosisControls = (
    <div className="space-y-3">
      {/* Quick presets: Osmosis, P = pi, Reverse Osmosis */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => setOsmPressureAtm(0)}
          className="cursor-pointer rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] py-1.5 text-[11px] font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
        >
          Osmosis
        </button>
        <button
          type="button"
          onClick={() => setOsmPressureAtm(Number(osmReadout.piAtm.toFixed(1)))}
          className="cursor-pointer rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] py-1.5 text-[11px] font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
        >
          P = π
        </button>
        <button
          type="button"
          onClick={() => setOsmPressureAtm(Math.min(25, Number((osmReadout.piAtm + 5).toFixed(1))))}
          className="cursor-pointer rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] py-1.5 text-[11px] font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
        >
          Reverse (RO)
        </button>
      </div>

      {/* Play / Pause / Speed */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2 dark:border-[#344139] dark:bg-[#111815]">
        <button
          type="button"
          onClick={() => setOsmPlaying((p) => !p)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
        >
          {osmPlaying ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
          <span>{osmPlaying ? 'Pause' : 'Play'}</span>
        </button>
        <div className="flex items-center gap-1">
          {([0.5, 1, 1.5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setOsmSpeed(sp)}
              className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                osmSpeed === sp
                  ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                  : 'text-[#434D48] dark:text-[#AAB7AE]'
              }`}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      {/* Sliders: C, T, P */}
      <div className="space-y-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <label className="block">
          <div className="mb-0.5 flex justify-between text-[11px]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Concentration (C)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{osmConcM.toFixed(2)} M</span>
          </div>
          <input type="range" min={0.05} max={0.8} step={0.05} value={osmConcM} onChange={(e) => setOsmConcM(Number(e.target.value))} className="w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>
        <label className="block">
          <div className="mb-0.5 flex justify-between text-[11px]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Temperature (T)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{osmTempK} K</span>
          </div>
          <input type="range" min={273} max={350} step={1} value={osmTempK} onChange={(e) => setOsmTempK(Number(e.target.value))} className="w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>
        <label className="block">
          <div className="mb-0.5 flex justify-between text-[11px]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Applied Pressure (P)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{osmPressureAtm.toFixed(1)} atm</span>
          </div>
          <input type="range" min={0} max={25} step={0.2} value={osmPressureAtm} onChange={(e) => setOsmPressureAtm(Number(e.target.value))} className="w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>
      </div>

      {/* Readouts */}
      <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-[11px] dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Osmotic pressure (π = CRT)</dt>
          <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">{osmReadout.piAtm.toFixed(2)} atm</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Process</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{osmReadout.modeLabel}</dd>
        </div>
        <div className="px-3 py-1.5">
          <dt className="text-[#4A544F] dark:text-[#849188]">Solvent flow</dt>
          <dd className="font-medium text-[#171B1A] dark:text-[#F1F5F2]">{osmReadout.flowLabel}</dd>
        </div>
      </dl>

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {OSMOSIS_NOTE}
      </p>
    </div>
  )

  const leChatelierControls = (
    <div className="space-y-3">
      {/* Play / Pause / Speed */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2 dark:border-[#344139] dark:bg-[#111815]">
        <button
          type="button"
          onClick={() => setLcPlaying((p) => !p)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
        >
          {lcPlaying ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
          <span>{lcPlaying ? 'Pause' : 'Play'}</span>
        </button>
        <div className="flex items-center gap-1">
          {([0.5, 1, 1.5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setLcSpeed(sp)}
              className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                lcSpeed === sp
                  ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                  : 'text-[#434D48] dark:text-[#AAB7AE]'
              }`}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      {/* Concentration spikes */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => {
            setLcNBias((b) => Math.min(1.6, b + 0.25))
            setLcConc((c) => ({ ...c, n2: Math.min(0.98, c.n2 + 0.22) }))
            setLcShiftLabel('Shifts → NH₃')
          }}
          className="cursor-pointer rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] py-1.5 text-[11px] font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
        >
          + Add N₂
        </button>
        <button
          type="button"
          onClick={() => {
            setLcHBias((b) => Math.min(1.6, b + 0.25))
            setLcConc((c) => ({ ...c, h2: Math.min(0.98, c.h2 + 0.22) }))
            setLcShiftLabel('Shifts → NH₃')
          }}
          className="cursor-pointer rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] py-1.5 text-[11px] font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
        >
          + Add H₂
        </button>
        <button
          type="button"
          onClick={() => {
            setLcConc((c) => ({ ...c, nh3: Math.min(0.98, c.nh3 + 0.24) }))
            setLcShiftLabel('Shifts ← N₂+H₂')
          }}
          className="cursor-pointer rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] py-1.5 text-[11px] font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
        >
          + Add NH₃
        </button>
      </div>

      {/* Pressure, Temperature & Catalyst */}
      <div className="space-y-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <label className="block">
          <div className="mb-0.5 flex justify-between text-[11px]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Pressure (P)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{lcPressure} atm</span>
          </div>
          <input
            type="range"
            min={50}
            max={300}
            step={10}
            value={lcPressure}
            onChange={(e) => {
              const next = Number(e.target.value)
              setLcShiftLabel(next > lcPressure ? 'Shifts → NH₃' : 'Shifts ← N₂+H₂')
              setLcPressure(next)
            }}
            className="w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>
        <label className="block">
          <div className="mb-0.5 flex justify-between text-[11px]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Temperature (T)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{lcTempK} K</span>
          </div>
          <input
            type="range"
            min={400}
            max={800}
            step={10}
            value={lcTempK}
            onChange={(e) => {
              const next = Number(e.target.value)
              setLcShiftLabel(next > lcTempK ? 'Shifts ← N₂+H₂' : 'Shifts → NH₃')
              setLcTempK(next)
            }}
            className="w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>
        <button
          type="button"
          onClick={() => {
            setLcCatalyst((c) => {
              setLcShiftLabel(!c ? 'Faster (no shift)' : 'At equilibrium')
              return !c
            })
          }}
          aria-pressed={lcCatalyst}
          className={`w-full cursor-pointer rounded-lg border py-1.5 text-[11px] font-semibold transition-colors ${
            lcCatalyst
              ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
              : 'border-[#D5DFD9] bg-white text-[#434D48] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#AAB7AE]'
          }`}
        >
          Fe Catalyst: {lcCatalyst ? 'ON (faster, no shift)' : 'OFF'}
        </button>
      </div>

      {/* Synced Concentration vs Time Graph */}
      <LeChatelierGraph history={lcHistory} shiftLabel={lcShiftLabel} isDark={isDark} />

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {LE_CHATELIER_NOTE}
      </p>
    </div>
  )

  const magneticControls = (
    <div className="space-y-3">
      {/* Play / Pause / Speed */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <button
          type="button"
          onClick={() => setMagPlaying((p) => !p)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
        >
          {magPlaying ? (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{magPlaying ? 'Pause' : 'Play'}</span>
        </button>
        <div className="inline-flex rounded-lg border border-[#D5DFD9] bg-white p-0.5 dark:border-[#344139] dark:bg-[#19221E]">
          {([0.5, 1, 1.5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setMagSpeed(sp)}
              className={`cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                magSpeed === sp
                  ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                  : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
              }`}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      {/* Sliders: q, m, v, B, theta */}
      <div className="space-y-2.5 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-3 text-xs dark:border-[#344139] dark:bg-[#111815]">
        <div>
          <div className="flex justify-between">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Charge (q)</span>
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
              {magParams.q > 0 ? `+${magParams.q}` : magParams.q}
            </span>
          </div>
          <input
            type="range"
            min={-3}
            max={3}
            step={1}
            value={magParams.q}
            onChange={(e) => {
              const raw = Number(e.target.value)
              const safe = raw === 0 ? (magParams.q > 0 ? -1 : 1) : raw
              setMagParams((p) => ({ ...p, q: safe }))
            }}
            aria-label="Charge q"
            className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </div>
        <div>
          <div className="flex justify-between">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Mass (m)</span>
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{magParams.m.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={4}
            step={0.5}
            value={magParams.m}
            onChange={(e) => setMagParams((p) => ({ ...p, m: Number(e.target.value) }))}
            aria-label="Mass m"
            className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </div>
        <div>
          <div className="flex justify-between">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Speed (v)</span>
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{magParams.v.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            step={0.5}
            value={magParams.v}
            onChange={(e) => setMagParams((p) => ({ ...p, v: Number(e.target.value) }))}
            aria-label="Speed v"
            className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </div>
        <div>
          <div className="flex justify-between">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Magnetic field (B)</span>
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{magParams.B.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={3}
            step={0.1}
            value={magParams.B}
            onChange={(e) => setMagParams((p) => ({ ...p, B: Number(e.target.value) }))}
            aria-label="Magnetic field B"
            className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </div>
        <div>
          <div className="flex justify-between">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Angle θ (between v &amp; B)</span>
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{magParams.thetaDeg}°</span>
          </div>
          <input
            type="range"
            min={0}
            max={180}
            step={5}
            value={magParams.thetaDeg}
            onChange={(e) => setMagParams((p) => ({ ...p, thetaDeg: Number(e.target.value) }))}
            aria-label="Angle between v and B"
            className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </div>
      </div>

      {/* Live Readouts */}
      <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-xs dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
        <div className="flex items-center justify-between px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Path</dt>
          <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">{magReadout.pathType}</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">r = mv sinθ / (|q|B)</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{magReadout.radius.toFixed(2)}</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">T = 2πm / (|q|B)</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{magReadout.period.toFixed(2)}</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">pitch = v cosθ · T</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{magReadout.pitch.toFixed(2)}</dd>
        </div>
      </dl>

      <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#087F70] dark:bg-[#20A889]" />
          <span>v</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#5C6B64]" />
          <span>B</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#B86F52] dark:bg-[#C98367]" />
          <span>F (Lorentz)</span>
        </span>
      </div>

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {MAGNETIC_CHARGE_NOTE}
      </p>
    </div>
  )

  const currentFieldControls = (
    <div className="space-y-3">
      {/* Tabs: Straight wire / Circular loop / Solenoid */}
      <div className="grid grid-cols-3 gap-1 rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] p-1 dark:border-[#344139] dark:bg-[#111815]">
        {(
          [
            { id: 'straight', label: 'Wire' },
            { id: 'loop', label: 'Loop' },
            { id: 'solenoid', label: 'Solenoid' },
          ] as Array<{ id: CurrentTab; label: string }>
        ).map((t) => {
          const active = curParams.tab === t.id
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setCurParams((p) => ({ ...p, tab: t.id }))}
              className={`cursor-pointer rounded-md py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                  : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
              }`}
            >
              {t.label}
            </button>
          )
        })}
      </div>

      {/* Play / Pause + Reverse Current */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => setCurPlaying((p) => !p)}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-2 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
        >
          {curPlaying ? (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{curPlaying ? 'Pause' : 'Play'}</span>
        </button>
        <button
          type="button"
          onClick={() => setCurParams((p) => ({ ...p, reversed: !p.reversed }))}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-2 text-xs font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reverse I</span>
        </button>
      </div>

      {/* Sliders */}
      <div className="space-y-2.5 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-3 text-xs dark:border-[#344139] dark:bg-[#111815]">
        <div>
          <div className="flex justify-between">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Current (I)</span>
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
              {curParams.currentA} A {curParams.reversed ? '(reversed)' : ''}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={12}
            step={1}
            value={curParams.currentA}
            onChange={(e) => setCurParams((p) => ({ ...p, currentA: Number(e.target.value) }))}
            aria-label="Current I"
            className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </div>

        {curParams.tab === 'straight' && (
          <div>
            <div className="flex justify-between">
              <span className="text-[#434D48] dark:text-[#AAB7AE]">Probe distance (r)</span>
              <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{curParams.probeRCm} cm</span>
            </div>
            <input
              type="range"
              min={2}
              max={10}
              step={1}
              value={curParams.probeRCm}
              onChange={(e) => setCurParams((p) => ({ ...p, probeRCm: Number(e.target.value) }))}
              aria-label="Probe distance r"
              className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]"
            />
          </div>
        )}

        {curParams.tab === 'loop' && (
          <div>
            <div className="flex justify-between">
              <span className="text-[#434D48] dark:text-[#AAB7AE]">Loop radius (R)</span>
              <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{curParams.loopRCm} cm</span>
            </div>
            <input
              type="range"
              min={2}
              max={10}
              step={1}
              value={curParams.loopRCm}
              onChange={(e) => setCurParams((p) => ({ ...p, loopRCm: Number(e.target.value) }))}
              aria-label="Loop radius R"
              className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]"
            />
          </div>
        )}

        {curParams.tab === 'solenoid' && (
          <>
            <div>
              <div className="flex justify-between">
                <span className="text-[#434D48] dark:text-[#AAB7AE]">Turns per metre (n)</span>
                <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{curParams.turnsPerM} m⁻¹</span>
              </div>
              <input
                type="range"
                min={100}
                max={1000}
                step={50}
                value={curParams.turnsPerM}
                onChange={(e) => setCurParams((p) => ({ ...p, turnsPerM: Number(e.target.value) }))}
                aria-label="Turns per metre n"
                className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]"
              />
            </div>
            <div>
              <div className="flex justify-between">
                <span className="text-[#434D48] dark:text-[#AAB7AE]">Probe position</span>
                <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Inside axis</span>
              </div>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.1}
                value={curParams.solenoidProbeZ}
                onChange={(e) => setCurParams((p) => ({ ...p, solenoidProbeZ: Number(e.target.value) }))}
                aria-label="Solenoid probe position"
                className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]"
              />
            </div>
          </>
        )}
      </div>

      {/* Live B readout */}
      <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-xs dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
        <div className="flex items-center justify-between px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Formula</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{curReadout.formula}</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Magnetic field (B at probe)</dt>
          <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">{curReadout.formatted}</dd>
        </div>
      </dl>

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {curReadout.ruleNote}
      </p>
    </div>
  )

  const emiControls = (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] p-1 dark:border-[#344139] dark:bg-[#111815]">
        {(
          [
            { id: 'faraday', label: 'Magnet & Coil' },
            { id: 'generator', label: 'AC Generator' },
          ] as Array<{ id: EmiTab; label: string }>
        ).map((t) => {
          const active = emiTab === t.id
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setEmiTab(t.id)}
              className={`cursor-pointer rounded-md py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                  : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
              }`}
            >
              {t.label}
            </button>
          )
        })}
      </div>

      {emiTab === 'faraday' ? (
        <>
          <div className="grid grid-cols-2 gap-1.5">
            {(['N', 'S'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setMagnetPole(p)}
                className={`cursor-pointer rounded-lg border py-1.5 text-xs font-semibold transition-colors ${
                  magnetPole === p
                    ? 'border-[#087F70] bg-[#087F70] text-white dark:border-[#20A889] dark:bg-[#20A889] dark:text-[#111815]'
                    : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#171B1A] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]'
                }`}
              >
                {p}-pole facing coil
              </button>
            ))}
          </div>

          <div className="space-y-2.5 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-3 text-xs dark:border-[#344139] dark:bg-[#111815]">
            <div>
              <div className="flex justify-between">
                <span className="text-[#434D48] dark:text-[#AAB7AE]">Move magnet</span>
                <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                  {magnetPos > 0.2 ? 'Inside coil' : magnetPos < -0.4 ? 'Outside' : 'Entering'}
                </span>
              </div>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.04}
                value={magnetPos}
                onChange={(e) => {
                  setEmiPlaying(false)
                  setMagnetPos(Number(e.target.value))
                }}
                aria-label="Magnet position"
                className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]"
              />
            </div>
            <div>
              <div className="flex justify-between">
                <span className="text-[#434D48] dark:text-[#AAB7AE]">Speed</span>
                <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{magnetSpeed.toFixed(1)}×</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={3}
                step={0.5}
                value={magnetSpeed}
                onChange={(e) => setMagnetSpeed(Number(e.target.value))}
                aria-label="Magnet speed"
                className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]"
              />
            </div>
            <button
              type="button"
              onClick={() => setEmiPlaying((p) => !p)}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
            >
              {emiPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{emiPlaying ? 'Pause motion' : 'Auto move magnet'}</span>
            </button>
          </div>

          <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
            {FARADAY_NOTE}
          </p>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setGenPlaying((p) => !p)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
            >
              {genPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{genPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setGenPlaying(false)
                  setGenAngleDeg(0)
                }}
                className="cursor-pointer rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-2 py-1 text-[11px] font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
              >
                0° (Zero)
              </button>
              <button
                type="button"
                onClick={() => {
                  setGenPlaying(false)
                  setGenAngleDeg(90)
                }}
                className="cursor-pointer rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-2 py-1 text-[11px] font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
              >
                90° (Max)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 text-[11px] dark:border-[#344139] dark:bg-[#111815]">
            <label>
              <span className="flex justify-between text-[#434D48] dark:text-[#AAB7AE]">
                <span>N</span><strong className="text-[#171B1A] dark:text-[#F1F5F2]">{genParams.N}</strong>
              </span>
              <input type="range" min={10} max={200} step={10} value={genParams.N} onChange={(e) => setGenParams((p) => ({ ...p, N: Number(e.target.value) }))} className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]" />
            </label>
            <label>
              <span className="flex justify-between text-[#434D48] dark:text-[#AAB7AE]">
                <span>B (T)</span><strong className="text-[#171B1A] dark:text-[#F1F5F2]">{genParams.B.toFixed(1)}</strong>
              </span>
              <input type="range" min={0.2} max={2} step={0.2} value={genParams.B} onChange={(e) => setGenParams((p) => ({ ...p, B: Number(e.target.value) }))} className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]" />
            </label>
            <label>
              <span className="flex justify-between text-[#434D48] dark:text-[#AAB7AE]">
                <span>A (m²)</span><strong className="text-[#171B1A] dark:text-[#F1F5F2]">{genParams.A.toFixed(2)}</strong>
              </span>
              <input type="range" min={0.05} max={0.5} step={0.05} value={genParams.A} onChange={(e) => setGenParams((p) => ({ ...p, A: Number(e.target.value) }))} className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]" />
            </label>
            <label>
              <span className="flex justify-between text-[#434D48] dark:text-[#AAB7AE]">
                <span>ω (rad/s)</span><strong className="text-[#171B1A] dark:text-[#F1F5F2]">{genParams.omega}</strong>
              </span>
              <input type="range" min={1} max={8} step={1} value={genParams.omega} onChange={(e) => setGenParams((p) => ({ ...p, omega: Number(e.target.value) }))} className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]" />
            </label>
          </div>

          <EmiGraphs params={genParams} angleDeg={genAngleDeg} isDark={isDark} />

          <p className="text-[11px] font-medium text-[#434D48] dark:text-[#AAB7AE]">
            {classifyCoilAngle(genAngleDeg)} · ε₀ = {genReadout.maxEmf.toFixed(1)} V (emf = NBAω sin ωt)
          </p>
        </>
      )}
    </div>
  )

  const electricControls = (
    <div className="space-y-3">
      {/* Modes */}
      <div className="grid grid-cols-3 gap-1 rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] p-1 dark:border-[#344139] dark:bg-[#111815]">
        {(
          [
            { id: 'single', label: 'Single' },
            { id: 'like', label: 'Two like' },
            { id: 'dipole', label: 'Dipole' },
          ] as Array<{ id: ElectricMode; label: string }>
        ).map((m) => {
          const active = elecMode === m.id
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setElecMode(m.id)}
              className={`cursor-pointer rounded-md py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                  : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
              }`}
            >
              {m.label}
            </button>
          )
        })}
      </div>

      {elecMode === 'like' && (
        <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-3 text-xs dark:border-[#344139] dark:bg-[#111815]">
          <div className="flex justify-between">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Charge separation</span>
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{likeSep.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={1.4}
            max={3.8}
            step={0.2}
            value={likeSep}
            onChange={(e) => setLikeSep(Number(e.target.value))}
            aria-label="Separation between like charges"
            className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </div>
      )}

      {elecMode === 'dipole' && (
        <>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setDipoleParams((p) => ({ ...p, thetaDeg: 0 }))}
              className="cursor-pointer rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] py-1.5 text-xs font-semibold text-[#087F70] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#20A889]"
            >
              Stable (0°)
            </button>
            <button
              type="button"
              onClick={() => setDipoleParams((p) => ({ ...p, thetaDeg: 180 }))}
              className="cursor-pointer rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] py-1.5 text-xs font-semibold text-[#B86F52] hover:border-[#B86F52] dark:border-[#344139] dark:bg-[#111815] dark:text-[#E3A48A]"
            >
              Unstable (180°)
            </button>
          </div>

          <div className="space-y-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-3 text-xs dark:border-[#344139] dark:bg-[#111815]">
            <label className="block">
              <span className="flex justify-between text-[#434D48] dark:text-[#AAB7AE]">
                <span>Angle θ (p &amp; E)</span>
                <strong className="text-[#171B1A] dark:text-[#F1F5F2]">{dipoleParams.thetaDeg}°</strong>
              </span>
              <input type="range" min={0} max={180} step={5} value={dipoleParams.thetaDeg} onChange={(e) => setDipoleParams((p) => ({ ...p, thetaDeg: Number(e.target.value) }))} className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]" />
            </label>
            <div className="grid grid-cols-3 gap-2">
              <label>
                <span className="flex justify-between text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                  <span>q</span><strong className="text-[#171B1A] dark:text-[#F1F5F2]">{dipoleParams.q}</strong>
                </span>
                <input type="range" min={1} max={5} step={1} value={dipoleParams.q} onChange={(e) => setDipoleParams((p) => ({ ...p, q: Number(e.target.value) }))} className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]" />
              </label>
              <label>
                <span className="flex justify-between text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                  <span>2a</span><strong className="text-[#171B1A] dark:text-[#F1F5F2]">{dipoleParams.twoA.toFixed(1)}</strong>
                </span>
                <input type="range" min={1} max={3} step={0.5} value={dipoleParams.twoA} onChange={(e) => setDipoleParams((p) => ({ ...p, twoA: Number(e.target.value) }))} className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]" />
              </label>
              <label>
                <span className="flex justify-between text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                  <span>E</span><strong className="text-[#171B1A] dark:text-[#F1F5F2]">{dipoleParams.E.toFixed(1)}</strong>
                </span>
                <input type="range" min={0.5} max={3} step={0.5} value={dipoleParams.E} onChange={(e) => setDipoleParams((p) => ({ ...p, E: Number(e.target.value) }))} className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]" />
              </label>
            </div>
          </div>

          <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-xs dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">State</dt>
              <dd className={`font-semibold ${dipoleReadout.equilibrium === 'Unstable equilibrium' ? 'text-[#C04A42] dark:text-[#EF7777]' : 'text-[#087F70] dark:text-[#20A889]'}`}>
                {dipoleReadout.equilibrium}
              </dd>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">p = q × 2a</dt>
              <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{dipoleReadout.dipoleP.toFixed(2)}</dd>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">τ = pE sinθ</dt>
              <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{dipoleReadout.torque.toFixed(2)}</dd>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">U = −pE cosθ</dt>
              <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{dipoleReadout.energy.toFixed(2)}</dd>
            </div>
          </dl>
        </>
      )}

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {ELECTRIC_FIELD_NOTE}
      </p>
    </div>
  )

  const rotationalControls = (
    <div className="space-y-3">
      {/* Play / Pause / Reset / Slow motion */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            if (rotTime >= maxFinishTime - 0.05) setRotTime(0)
            setRotPlaying((p) => !p)
          }}
          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
        >
          {rotPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{rotPlaying ? 'Pause' : 'Play'}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setRotPlaying(false)
            setRotTime(0)
          }}
          className="cursor-pointer rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-1.5 text-xs font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={() => setRotSlowMo((s) => !s)}
          aria-pressed={rotSlowMo}
          className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            rotSlowMo
              ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
              : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#171B1A] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]'
          }`}
        >
          Slow 0.35×
        </button>
      </div>

      {/* Incline, length, plus M & R showing no effect on order */}
      <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 text-[11px] dark:border-[#344139] dark:bg-[#111815]">
        <label>
          <span className="flex justify-between text-[#434D48] dark:text-[#AAB7AE]">
            <span>Angle θ</span><strong className="text-[#171B1A] dark:text-[#F1F5F2]">{inclineDeg}°</strong>
          </span>
          <input type="range" min={10} max={40} step={2} value={inclineDeg} onChange={(e) => { setRotPlaying(false); setRotTime(0); setInclineDeg(Number(e.target.value)) }} className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>
        <label>
          <span className="flex justify-between text-[#434D48] dark:text-[#AAB7AE]">
            <span>Length L</span><strong className="text-[#171B1A] dark:text-[#F1F5F2]">{rampLengthM} m</strong>
          </span>
          <input type="range" min={3} max={10} step={1} value={rampLengthM} onChange={(e) => { setRotPlaying(false); setRotTime(0); setRampLengthM(Number(e.target.value)) }} className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>
        <label>
          <span className="flex justify-between text-[#434D48] dark:text-[#AAB7AE]">
            <span>Mass M</span><strong className="text-[#171B1A] dark:text-[#F1F5F2]">{rotMassKg} kg</strong>
          </span>
          <input type="range" min={1} max={5} step={1} value={rotMassKg} onChange={(e) => setRotMassKg(Number(e.target.value))} className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>
        <label>
          <span className="flex justify-between text-[#434D48] dark:text-[#AAB7AE]">
            <span>Radius R</span><strong className="text-[#171B1A] dark:text-[#F1F5F2]">{rotRadiusScale.toFixed(1)}×</strong>
          </span>
          <input type="range" min={0.8} max={1.3} step={0.1} value={rotRadiusScale} onChange={(e) => setRotRadiusScale(Number(e.target.value))} className="mt-1 w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>
      </div>

      {/* Finishing Order Table */}
      <div className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-[11px] dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
        {ROLLING_BODIES.map((b) => {
          const { accel, finishTime } = computeRollingStats(b, inclineDeg, rampLengthM)
          return (
            <div key={b.id} className="flex items-center justify-between gap-2 px-3 py-1.5">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#087F70] dark:text-[#20A889]">#{b.rank}</span>
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: isDark ? b.colorDark : b.colorLight }} />
                <div>
                  <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{b.name}</span>
                  <span className="ml-1.5 text-[10px] text-[#4A544F] dark:text-[#849188]">I = {b.iFormula}</span>
                </div>
              </div>
              <div className="text-right text-[10px] text-[#434D48] dark:text-[#AAB7AE]">
                <div>a = {accel.toFixed(2)} m/s²</div>
                <div>t = {finishTime.toFixed(2)} s</div>
              </div>
            </div>
          )
        })}
      </div>

      <p className="text-[11px] font-medium text-[#171B1A] dark:text-[#F1F5F2]">
        Formula: a = g sinθ / (1 + I/MR²)
      </p>
      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {ROTATIONAL_NOTE}
      </p>
    </div>
  )

  const rayOpticsControls = (
    <div className="space-y-3">
      {/* 5 Tabs: Convex/Concave Lens, Convex/Concave Mirror, Prism */}
      <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-1 dark:border-[#344139] dark:bg-[#111815]">
        {RAY_OPTICS_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setOpticsTab(t.id)
              setOpticsPlaying(false)
            }}
            className={`cursor-pointer rounded-lg px-1.5 py-1.5 text-[11px] font-semibold transition-colors ${
              opticsTab === t.id
                ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
            }`}
          >
            {t.shortLabel}
          </button>
        ))}
      </div>

      {/* Play / Pause / Speed */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <button
          type="button"
          onClick={() => setOpticsPlaying((p) => !p)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
        >
          {opticsPlaying ? (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{opticsPlaying ? 'Pause' : 'Play'}</span>
        </button>
        <div className="flex items-center gap-1">
          {([0.5, 1, 1.5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setOpticsSpeed(sp)}
              className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                opticsSpeed === sp
                  ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                  : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE]'
              }`}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      {opticsTab !== 'prism' && opticsReadout ? (
        <>
          {/* Object distance slider (syncs with 3D dragging!) */}
          <div className="space-y-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
            <label className="block">
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                  Object distance (u)
                </span>
                <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
                  {opticsReadout.u.toFixed(2)} m
                </span>
              </div>
              <input
                type="range"
                min={0.6}
                max={5.6}
                step={0.05}
                value={opticsObjDist}
                onChange={(e) => {
                  setOpticsPlaying(false)
                  setOpticsObjDist(Number(e.target.value))
                }}
                aria-label="Object distance"
                className="w-full accent-[#087F70] dark:accent-[#20A889]"
              />
            </label>

            <label className="block">
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                  Focal length |f|
                </span>
                <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
                  {opticsReadout.f > 0 ? `+${opticsReadout.f.toFixed(1)}` : opticsReadout.f.toFixed(1)} m
                </span>
              </div>
              <input
                type="range"
                min={1.2}
                max={3.0}
                step={0.1}
                value={opticsFocalAbs}
                onChange={(e) => setOpticsFocalAbs(Number(e.target.value))}
                aria-label="Focal length magnitude"
                className="w-full accent-[#087F70] dark:accent-[#20A889]"
              />
            </label>
          </div>

          {/* Readouts table */}
          <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-[11px] dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Formula</dt>
              <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">
                {opticsReadout.formulaText}
              </dd>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Image position (v)</dt>
              <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                {opticsReadout.atInfinity
                  ? '∞'
                  : `${opticsReadout.v! > 0 ? '+' : ''}${opticsReadout.v!.toFixed(2)} m`}
              </dd>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Magnification (m)</dt>
              <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                {opticsReadout.atInfinity ? '∞' : `${opticsReadout.magnification!.toFixed(2)}×`}
              </dd>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Nature</dt>
              <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                {opticsReadout.nature}, {opticsReadout.orientationLabel}, {opticsReadout.sizeLabel}
              </dd>
            </div>
          </dl>

          <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
            {RAY_OPTICS_SIGN_NOTE}
          </p>
        </>
      ) : (
        <>
          {/* Prism controls */}
          <div className="space-y-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
            <label className="block">
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                  Angle of incidence (i)
                </span>
                <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
                  {prismIncidenceDeg.toFixed(1)}°
                </span>
              </div>
              <input
                type="range"
                min={28}
                max={85}
                step={0.5}
                value={prismIncidenceDeg}
                onChange={(e) => {
                  setOpticsPlaying(false)
                  setPrismIncidenceDeg(Number(e.target.value))
                }}
                aria-label="Angle of incidence"
                className="w-full accent-[#087F70] dark:accent-[#20A889]"
              />
            </label>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => setPrismDispersion((v) => !v)}
                aria-pressed={prismDispersion}
                className={`flex-1 cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                  prismDispersion
                    ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
                    : 'border-[#D5DFD9] bg-white text-[#434D48] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#AAB7AE]'
                }`}
              >
                Dispersion (VIBGYOR)
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpticsPlaying(false)
                  setPrismIncidenceDeg(Number(prismMinInfo.iMinDeg.toFixed(1)))
                }}
                className="cursor-pointer rounded-lg border border-[#D5DFD9] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#F1F5F2]"
              >
                Min δₘ
              </button>
            </div>
          </div>

          <PrismDeviationGraph incidenceDeg={prismIncidenceDeg} isDark={isDark} />

          <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-[11px] dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
            <div className="flex items-center justify-between px-3 py-1.5">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Refraction r₁ / r₂</dt>
              <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                {prismReadout.r1Deg.toFixed(1)}° / {prismReadout.r2Deg.toFixed(1)}°
              </dd>
            </div>
            <div className="flex items-center justify-between px-3 py-1.5">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Emergence (e)</dt>
              <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                {prismReadout.tir ? 'TIR (no emergence)' : `${prismReadout.eDeg!.toFixed(1)}°`}
              </dd>
            </div>
            <div className="flex items-center justify-between px-3 py-1.5">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Deviation (δ = i + e − A)</dt>
              <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">
                {prismReadout.tir ? '—' : `${prismReadout.deviationDeg!.toFixed(1)}°`}
              </dd>
            </div>
          </dl>

          <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
            {PRISM_NOTE}
          </p>
        </>
      )}
    </div>
  )

  const ydseControls = (
    <div className="space-y-3">
      {/* Play / Pause / Speed */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <button
          type="button"
          onClick={() => setYdsePlaying((p) => !p)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
        >
          {ydsePlaying ? (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{ydsePlaying ? 'Pause' : 'Play'}</span>
        </button>
        <div className="flex items-center gap-1">
          {([0.5, 1, 1.5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setYdseSpeed(sp)}
              className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                ydseSpeed === sp
                  ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                  : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE]'
              }`}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      {/* Wavelength, d, D, and point P sliders */}
      <div className="space-y-2.5 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <label className="block">
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
              Wavelength (λ)
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#087F70] dark:text-[#20A889]">
              <span
                className="h-2.5 w-2.5 rounded-full border border-black/15"
                style={{ backgroundColor: ydseReadout.colorHex }}
              />
              {ydseParams.wavelengthNm} nm
            </span>
          </div>
          <input
            type="range"
            min={400}
            max={700}
            step={5}
            value={ydseParams.wavelengthNm}
            onChange={(e) =>
              setYdseParams((p) => ({ ...p, wavelengthNm: Number(e.target.value) }))
            }
            aria-label="Wavelength in nanometers"
            className="w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>

        <label className="block">
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
              Slit separation (d)
            </span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
              {ydseParams.slitSeparationMm.toFixed(2)} mm
            </span>
          </div>
          <input
            type="range"
            min={0.2}
            max={1.2}
            step={0.05}
            value={ydseParams.slitSeparationMm}
            onChange={(e) =>
              setYdseParams((p) => ({ ...p, slitSeparationMm: Number(e.target.value) }))
            }
            aria-label="Slit separation"
            className="w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>

        <label className="block">
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
              Screen distance (D)
            </span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
              {ydseParams.screenDistanceM.toFixed(2)} m
            </span>
          </div>
          <input
            type="range"
            min={0.5}
            max={2.0}
            step={0.05}
            value={ydseParams.screenDistanceM}
            onChange={(e) =>
              setYdseParams((p) => ({ ...p, screenDistanceM: Number(e.target.value) }))
            }
            aria-label="Screen distance"
            className="w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>

        <label className="block">
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
              Point P position (y)
            </span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
              {ydseParams.pointYmm >= 0 ? `+${ydseParams.pointYmm.toFixed(2)}` : ydseParams.pointYmm.toFixed(2)} mm
            </span>
          </div>
          <input
            type="range"
            min={-4.0}
            max={4.0}
            step={0.05}
            value={ydseParams.pointYmm}
            onChange={(e) =>
              setYdseParams((p) => ({ ...p, pointYmm: Number(e.target.value) }))
            }
            aria-label="Point P vertical position on screen"
            className="w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>
      </div>

      {/* Readouts */}
      <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-[11px] dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
        <div className="flex items-center justify-between px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Fringe width (β = λD/d)</dt>
          <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">
            {ydseReadout.fringeWidthMm.toFixed(2)} mm
          </dd>
        </div>
        <div className="flex items-center justify-between px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Path diff. (Δx)</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {Math.round(ydseReadout.pathDiffNm)} nm ({ydseReadout.pathDiffInLambda.toFixed(2)} λ)
          </dd>
        </div>
        <div className="flex items-center justify-between px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">At point P</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {ydseReadout.fringeType}
          </dd>
        </div>
        <div className="flex items-center justify-between px-3 py-2">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Order</dt>
          <dd className="font-medium text-[#434D48] dark:text-[#AAB7AE]">
            {ydseReadout.orderLabel}
          </dd>
        </div>
      </dl>

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {YDSE_NOTE}
      </p>
    </div>
  )

  const shmWavesControls = (
    <div className="space-y-3">
      {/* Mode selector */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-1 dark:border-[#344139] dark:bg-[#111815]">
        {([
          { id: 'spring', label: 'Spring-Mass' },
          { id: 'pendulum', label: 'Pendulum' },
          { id: 'circle', label: 'Circle Proj.' },
          { id: 'waves', label: 'Waves' },
        ] as const).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setShmMode(tab.id)}
            className={`cursor-pointer rounded-lg py-1.5 text-[11px] font-semibold transition-colors ${
              shmMode === tab.id
                ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Play / Pause / Speed */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <button
          type="button"
          onClick={() => setShmPlaying((p) => !p)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
        >
          {shmPlaying ? (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{shmPlaying ? 'Pause' : 'Play'}</span>
        </button>
        <div className="flex items-center gap-1">
          {([0.5, 1, 1.5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setShmSpeed(sp)}
              className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                shmSpeed === sp
                  ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                  : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE]'
              }`}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      {shmMode !== 'waves' ? (
        <>
          <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
            <label className="block">
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                  Amplitude (A)
                </span>
                <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
                  {shmAmp.toFixed(2)}×
                </span>
              </div>
              <input
                type="range"
                min={0.4}
                max={1.3}
                step={0.05}
                value={shmAmp}
                onChange={(e) => setShmAmp(Number(e.target.value))}
                aria-label="SHM amplitude"
                className="w-full accent-[#087F70] dark:accent-[#20A889]"
              />
            </label>
          </div>

          <ShmGraphs shm={shmReadout} isDark={isDark} />

          <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-[11px] dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
            <div className="flex items-center justify-between px-3 py-1.5">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Period (T)</dt>
              <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                {shmReadout.period.toFixed(2)} s
              </dd>
            </div>
            <div className="flex items-center justify-between px-3 py-1.5">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">ω = 2π/T</dt>
              <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">
                {shmReadout.omega.toFixed(2)} rad/s
              </dd>
            </div>
          </dl>

          <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
            {SHM_NOTE}
          </p>
        </>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-1.5">
            {([
              { id: 'transverse', label: 'Transverse' },
              { id: 'longitudinal', label: 'Longitudinal' },
              { id: 'standing', label: 'Standing' },
            ] as const).map((wt) => (
              <button
                key={wt.id}
                type="button"
                onClick={() => setWaveType(wt.id)}
                className={`cursor-pointer rounded-lg border py-1.5 text-[11px] font-semibold transition-colors ${
                  waveType === wt.id
                    ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
                    : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#434D48] dark:border-[#344139] dark:bg-[#111815] dark:text-[#AAB7AE]'
                }`}
              >
                {wt.label}
              </button>
            ))}
          </div>

          <div className="space-y-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
            {waveType === 'standing' ? (
              <label className="block">
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                    Harmonic (n)
                  </span>
                  <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
                    {harmonicN} ({harmonicN + 1} N, {harmonicN} A)
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={4}
                  step={1}
                  value={harmonicN}
                  onChange={(e) => setHarmonicN(Number(e.target.value))}
                  aria-label="Standing wave harmonic number"
                  className="w-full accent-[#087F70] dark:accent-[#20A889]"
                />
              </label>
            ) : (
              <label className="block">
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                    Wavelength (λ)
                  </span>
                  <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
                    {waveLambdaM.toFixed(1)} m
                  </span>
                </div>
                <input
                  type="range"
                  min={1.0}
                  max={3.5}
                  step={0.1}
                  value={waveLambdaM}
                  onChange={(e) => setWaveLambdaM(Number(e.target.value))}
                  aria-label="Wavelength in meters"
                  className="w-full accent-[#087F70] dark:accent-[#20A889]"
                />
              </label>
            )}

            <label className="block">
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                  Frequency (f)
                </span>
                <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
                  {waveFreqHz.toFixed(1)} Hz
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={4.0}
                step={0.1}
                value={waveFreqHz}
                onChange={(e) => setWaveFreqHz(Number(e.target.value))}
                aria-label="Frequency in Hz"
                className="w-full accent-[#087F70] dark:accent-[#20A889]"
              />
            </label>
          </div>

          <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-[11px] dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Wave speed (v = f λ)</dt>
              <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">
                {waveReadout.speed.toFixed(2)} m/s
              </dd>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Time period (T = 1/f)</dt>
              <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                {waveReadout.period.toFixed(2)} s
              </dd>
            </div>
          </dl>

          <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
            {WAVES_NOTE}
          </p>
        </>
      )}
    </div>
  )

  const pnControls = (
    <div className="space-y-3">
      {/* Mode selector */}
      <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-1 dark:border-[#344139] dark:bg-[#111815]">
        {([
          { id: 'diode', label: 'Diode' },
          { id: 'half-wave', label: 'Half-Wave' },
          { id: 'full-wave', label: 'Full-Wave' },
        ] as const).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setPnMode(t.id)}
            className={`cursor-pointer rounded-lg py-1.5 text-[11px] font-semibold transition-colors ${
              pnMode === t.id
                ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Play / Pause / Speed */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <button
          type="button"
          onClick={() => setPnPlaying((p) => !p)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
        >
          {pnPlaying ? (
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{pnPlaying ? 'Pause' : 'Play'}</span>
        </button>
        <div className="flex items-center gap-1">
          {([0.5, 1, 1.5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setPnSpeed(sp)}
              className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                pnSpeed === sp
                  ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                  : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE]'
              }`}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      {pnMode === 'diode' && (
        <div className="space-y-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
          <div className="grid grid-cols-3 gap-1.5">
            {([
              { label: 'Reverse', v: -3.5 },
              { label: 'Unbiased', v: 0 },
              { label: 'Forward', v: 0.9 },
            ] as const).map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setPnVoltageV(preset.v)}
                className="cursor-pointer rounded-lg border border-[#D5DFD9] bg-white py-1 text-[11px] font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#F1F5F2]"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <label className="block">
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                Bias voltage (V)
              </span>
              <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
                {pnVoltageV > 0 ? `+${pnVoltageV.toFixed(2)}` : pnVoltageV.toFixed(2)} V
              </span>
            </div>
            <input
              type="range"
              min={-5.0}
              max={1.1}
              step={0.05}
              value={pnVoltageV}
              onChange={(e) => setPnVoltageV(Number(e.target.value))}
              aria-label="Bias voltage"
              className="w-full accent-[#087F70] dark:accent-[#20A889]"
            />
          </label>
        </div>
      )}

      <PnIvGraph mode={pnMode} voltageV={pnVoltageV} acPhase={pnAcPhase} isDark={isDark} />

      {pnMode === 'diode' && (
        <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-[11px] dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
          <div className="flex items-center justify-between px-3 py-1.5">
            <dt className="text-[#434D48] dark:text-[#AAB7AE]">Mode</dt>
            <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{pnReadout.biasLabel}</dd>
          </div>
          <div className="flex items-center justify-between px-3 py-1.5">
            <dt className="text-[#434D48] dark:text-[#AAB7AE]">Barrier potential (V_B)</dt>
            <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">{pnReadout.barrierV.toFixed(2)} V</dd>
          </div>
          <div className="flex items-center justify-between px-3 py-1.5">
            <dt className="text-[#434D48] dark:text-[#AAB7AE]">Depletion width (W)</dt>
            <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{pnReadout.depletionWidthNorm.toFixed(2)}× W₀</dd>
          </div>
        </dl>
      )}

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {pnMode === 'diode' ? PN_NOTE : RECTIFIER_NOTE}
      </p>
    </div>
  )

  const photoelectricControls = (
    <div className="space-y-3">
      {/* Metal selector */}
      <div className="grid grid-cols-5 gap-1">
        {PHOTOELECTRIC_METALS.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setPeMetalId(m.id)}
            className={`cursor-pointer rounded-lg border py-1 text-[11px] font-semibold transition-colors ${
              peMetalId === m.id
                ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
                : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#434D48] dark:border-[#344139] dark:bg-[#111815] dark:text-[#AAB7AE]'
            }`}
          >
            {m.symbol}
          </button>
        ))}
      </div>

      {/* Play / Pause / Speed */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2 dark:border-[#344139] dark:bg-[#111815]">
        <button
          type="button"
          onClick={() => setPePlaying((p) => !p)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
        >
          {pePlaying ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
          <span>{pePlaying ? 'Pause' : 'Play'}</span>
        </button>
        <div className="flex items-center gap-1">
          {([0.5, 1, 1.5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setPeSpeed(sp)}
              className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                peSpeed === sp
                  ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                  : 'text-[#434D48] dark:text-[#AAB7AE]'
              }`}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <label className="block">
          <div className="mb-0.5 flex justify-between text-[11px]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Frequency (ν)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{peFreq14.toFixed(1)}×10¹⁴ Hz</span>
          </div>
          <input type="range" min={3.0} max={16.0} step={0.2} value={peFreq14} onChange={(e) => setPeFreq14(Number(e.target.value))} className="w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>
        <label className="block">
          <div className="mb-0.5 flex justify-between text-[11px]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Intensity</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{peIntensity}%</span>
          </div>
          <input type="range" min={10} max={100} step={5} value={peIntensity} onChange={(e) => setPeIntensity(Number(e.target.value))} className="w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>
        <label className="block">
          <div className="mb-0.5 flex justify-between text-[11px]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Collector Voltage (V)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{peVoltageV > 0 ? `+${peVoltageV.toFixed(2)}` : peVoltageV.toFixed(2)} V</span>
          </div>
          <input type="range" min={-5.0} max={5.0} step={0.1} value={peVoltageV} onChange={(e) => setPeVoltageV(Number(e.target.value))} className="w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>
      </div>

      <PhotoelectricGraphs freq14={peFreq14} intensityPct={peIntensity} voltageV={peVoltageV} metal={peMetal} isDark={isDark} />

      <div className="rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] px-3 py-2 text-[11px] dark:border-[#344139] dark:bg-[#111815]">
        <span className="text-[#4A544F] dark:text-[#849188]">
          {peMetal.name}: φ₀ = {peMetal.workFunctionEv.toFixed(2)} eV · hν = {peReadout.photonEnergyEv.toFixed(2)} eV
        </span>
      </div>

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {PHOTOELECTRIC_NOTE}
      </p>
    </div>
  )

  const bohrControls = (
    <div className="space-y-3">
      {/* Series quick presets */}
      <div className="grid grid-cols-3 gap-1.5">
        {([
          { label: 'Lyman', ni: 2, nf: 1 },
          { label: 'Balmer', ni: 3, nf: 2 },
          { label: 'Paschen', ni: 4, nf: 3 },
        ] as const).map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => {
              setBohrNi(s.ni)
              setBohrNf(s.nf)
              setBohrJump(0)
            }}
            className={`cursor-pointer rounded-lg border py-1.5 text-[11px] font-semibold transition-colors ${
              bohrNf === s.nf
                ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
                : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#434D48] dark:border-[#344139] dark:bg-[#111815] dark:text-[#AAB7AE]'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Play / Pause / Speed */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2 dark:border-[#344139] dark:bg-[#111815]">
        <button
          type="button"
          onClick={() => setBohrPlaying((p) => !p)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
        >
          {bohrPlaying ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
          <span>{bohrPlaying ? 'Pause' : 'Play'}</span>
        </button>
        <div className="flex items-center gap-1">
          {([0.5, 1, 1.5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setBohrSpeed(sp)}
              className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                bohrSpeed === sp
                  ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                  : 'text-[#434D48] dark:text-[#AAB7AE]'
              }`}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <label className="block">
          <div className="mb-0.5 flex justify-between text-[11px]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Initial orbit (nᵢ)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">n = {bohrNi} ({bohrEnergyEv(bohrNi).toFixed(2)} eV)</span>
          </div>
          <input type="range" min={2} max={6} step={1} value={bohrNi} onChange={(e) => { const v = Number(e.target.value); setBohrNi(v); if (bohrNf >= v) setBohrNf(v - 1); setBohrJump(0) }} className="w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>
        <label className="block">
          <div className="mb-0.5 flex justify-between text-[11px]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Final orbit (n_f)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">n = {bohrNf} ({bohrEnergyEv(bohrNf).toFixed(2)} eV)</span>
          </div>
          <input type="range" min={1} max={5} step={1} value={bohrNf} onChange={(e) => { const v = Number(e.target.value); setBohrNf(v); if (bohrNi <= v) setBohrNi(v + 1); setBohrJump(0) }} className="w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>
      </div>

      <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-[11px] dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Series</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{bohrReadout.seriesName} ({bohrReadout.region})</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Photon energy (ΔE)</dt>
          <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">{bohrReadout.deltaEEv.toFixed(2)} eV</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Wavelength (λ)</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{Math.round(bohrReadout.wavelengthNm)} nm</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Formula</dt>
          <dd className="font-medium text-[#434D48] dark:text-[#AAB7AE]">Eₙ = −13.6 / n² eV</dd>
        </div>
      </dl>

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {BOHR_MODEL_NOTE}
      </p>
    </div>
  )

  const projectileControls = (
    <div className="space-y-3">
      {/* Projectile / Circular tabs */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-1 dark:border-[#344139] dark:bg-[#111815]">
        {(['projectile', 'circular'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setProjTab(t)
              setCircCut(false)
              setCircCutTime(0)
            }}
            className={`cursor-pointer rounded-lg py-1.5 text-xs font-semibold capitalize transition-colors ${
              projTab === t
                ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
            }`}
          >
            {t === 'projectile' ? 'Projectile' : 'Circular Motion'}
          </button>
        ))}
      </div>

      {/* Play / Pause / Speed */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2 dark:border-[#344139] dark:bg-[#111815]">
        <button
          type="button"
          onClick={() => setProjPlaying((p) => !p)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
        >
          {projPlaying ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
          <span>{projPlaying ? 'Pause' : 'Play'}</span>
        </button>
        <div className="flex items-center gap-1">
          {([0.5, 1, 1.5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setProjPlaySpeed(sp)}
              className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                projPlaySpeed === sp
                  ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                  : 'text-[#434D48] dark:text-[#AAB7AE]'
              }`}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      {projTab === 'projectile' ? (
        <>
          <div className="space-y-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
            <label className="block">
              <div className="mb-0.5 flex justify-between text-[11px]">
                <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Launch angle (θ)</span>
                <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{projAngle}°</span>
              </div>
              <input type="range" min={10} max={85} step={1} value={projAngle} onChange={(e) => { setProjAngle(Number(e.target.value)); setProjTime(0) }} className="w-full accent-[#087F70] dark:accent-[#20A889]" />
            </label>
            <label className="block">
              <div className="mb-0.5 flex justify-between text-[11px]">
                <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Speed (u)</span>
                <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{projSpeed} m/s</span>
              </div>
              <input type="range" min={10} max={40} step={1} value={projSpeed} onChange={(e) => { setProjSpeed(Number(e.target.value)); setProjTime(0) }} className="w-full accent-[#087F70] dark:accent-[#20A889]" />
            </label>
            <label className="block">
              <div className="mb-0.5 flex justify-between text-[11px]">
                <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Gravity (g)</span>
                <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{projG.toFixed(1)} m/s²</span>
              </div>
              <input type="range" min={1.6} max={20} step={0.2} value={projG} onChange={(e) => { setProjG(Number(e.target.value)); setProjTime(0) }} className="w-full accent-[#087F70] dark:accent-[#20A889]" />
            </label>
          </div>

          <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-[11px] dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
            <div className="flex items-center justify-between px-3 py-1.5">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Range (R)</dt>
              <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">{projReadout.range.toFixed(1)} m</dd>
            </div>
            <div className="flex items-center justify-between px-3 py-1.5">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Max height (H)</dt>
              <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{projReadout.maxHeight.toFixed(1)} m</dd>
            </div>
            <div className="flex items-center justify-between px-3 py-1.5">
              <dt className="text-[#434D48] dark:text-[#AAB7AE]">Time of flight (T)</dt>
              <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{projReadout.timeOfFlight.toFixed(2)} s</dd>
            </div>
          </dl>

          <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
            {PROJECTILE_NOTE}
          </p>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => {
              if (!circCut) {
                setCircCut(true)
                setCircCutTime(0)
              } else {
                setCircCut(false)
                setCircCutTime(0)
              }
            }}
            className={`w-full cursor-pointer rounded-lg border py-2 text-xs font-semibold transition-colors ${
              circCut
                ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
                : 'border-[#B4652A] bg-[#B4652A] text-white hover:opacity-90 dark:border-[#E09A63] dark:bg-[#E09A63] dark:text-[#111815]'
            }`}
          >
            {circCut ? 'Reattach String' : 'Cut String'}
          </button>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-[#B4652A] dark:bg-[#E09A63]" />
              <span>Velocity (v, tangent)</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-[#087F70] dark:bg-[#20A889]" />
              <span>Centripetal (a_c, inward)</span>
            </span>
          </div>

          <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
            {CIRCULAR_NOTE}
          </p>
        </>
      )}
    </div>
  )

  const orbitControls = (
    <div className="space-y-3">
      {/* Quick orbit presets */}
      <div className="grid grid-cols-4 gap-1">
        {([
          { label: 'Fall', v: 0.62 },
          { label: 'Circle', v: 1.0 },
          { label: 'Ellipse', v: 1.18 },
          { label: 'Escape', v: 1.46 },
        ] as const).map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setOrbitVRatio(p.v)}
            className={`cursor-pointer rounded-lg border py-1 text-[11px] font-semibold transition-colors ${
              Math.abs(orbitVRatio - p.v) < 0.04
                ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
                : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#434D48] dark:border-[#344139] dark:bg-[#111815] dark:text-[#AAB7AE]'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Play / Pause / Speed */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2 dark:border-[#344139] dark:bg-[#111815]">
        <button
          type="button"
          onClick={() => setOrbitPlaying((p) => !p)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#087F70] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#06695C] dark:bg-[#20A889] dark:text-[#111815]"
        >
          {orbitPlaying ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
          <span>{orbitPlaying ? 'Pause' : 'Play'}</span>
        </button>
        <div className="flex items-center gap-1">
          {([0.5, 1, 1.5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setOrbitSpeed(sp)}
              className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                orbitSpeed === sp
                  ? 'bg-[#D9F0E8] text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                  : 'text-[#434D48] dark:text-[#AAB7AE]'
              }`}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      {/* Launch speed slider + Kepler toggle */}
      <div className="space-y-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <label className="block">
          <div className="mb-0.5 flex justify-between text-[11px]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Launch speed (v / v₀)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{orbitVRatio.toFixed(2)} v₀ ({orbitReadout.vKmS.toFixed(2)} km/s)</span>
          </div>
          <input type="range" min={0.45} max={1.6} step={0.01} value={orbitVRatio} onChange={(e) => setOrbitVRatio(Number(e.target.value))} className="w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>
        <button
          type="button"
          onClick={() => setOrbitKepler((k) => !k)}
          aria-pressed={orbitKepler}
          className={`w-full cursor-pointer rounded-lg border py-1.5 text-[11px] font-semibold transition-colors ${
            orbitKepler
              ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
              : 'border-[#D5DFD9] bg-white text-[#434D48] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#AAB7AE]'
          }`}
        >
          Kepler&apos;s Equal Areas: {orbitKepler ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Energy Graph */}
      <OrbitEnergyGraph orbit={orbitReadout} isDark={isDark} />

      {/* Readouts */}
      <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-[11px] dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Path</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{orbitReadout.label}</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Orbital speed (√GM/r)</dt>
          <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">{orbitReadout.vKmS.toFixed(2)} km/s</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Period (T)</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {orbitReadout.periodMin ? `${orbitReadout.periodMin.toFixed(1)} min` : '—'}
          </dd>
        </div>
      </dl>

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {ORBIT_NOTE}
      </p>
    </div>
  )

  const gaussControls = (
    <div className="space-y-3">
      {/* 4 charge distributions */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-1 dark:border-[#344139] dark:bg-[#111815]">
        {([
          { id: 'point', label: 'Point Charge' },
          { id: 'line', label: 'Line Charge' },
          { id: 'sheet', label: 'Plane Sheet' },
          { id: 'shell', label: 'Spherical Shell' },
        ] as const).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setGaussMode(m.id)
              setGaussOffset(0)
            }}
            className={`cursor-pointer rounded-lg py-1.5 text-[11px] font-semibold transition-colors ${
              gaussMode === m.id
                ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#111815]'
                : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Movable Gaussian surface sliders */}
      <div className="space-y-2 rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] p-2.5 dark:border-[#344139] dark:bg-[#111815]">
        <label className="block">
          <div className="mb-0.5 flex justify-between text-[11px]">
            <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
              {gaussMode === 'sheet' ? 'Pillbox half-length' : 'Surface radius (r)'}
            </span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{gaussRadius.toFixed(2)} m</span>
          </div>
          <input type="range" min={0.75} max={2.35} step={0.05} value={gaussRadius} onChange={(e) => setGaussRadius(Number(e.target.value))} className="w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>

        {gaussMode === 'point' && (
          <label className="block">
            <div className="mb-0.5 flex justify-between text-[11px]">
              <span className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">Move surface offset</span>
              <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{gaussOffset.toFixed(2)} m</span>
            </div>
            <input type="range" min={-2.3} max={2.3} step={0.05} value={gaussOffset} onChange={(e) => setGaussOffset(Number(e.target.value))} className="w-full accent-[#087F70] dark:accent-[#20A889]" />
          </label>
        )}
      </div>

      {/* Flux & Field readouts */}
      <dl className="divide-y divide-[#D5DFD9] rounded-xl border border-[#D5DFD9] bg-[#F8FAF8] text-[11px] dark:divide-[#344139] dark:border-[#344139] dark:bg-[#111815]">
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Enclosed charge</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{gaussReadout.qEnclosedLabel}</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Net flux (Φ)</dt>
          <dd className={`font-semibold ${gaussReadout.isZeroFlux ? 'text-[#B4652A] dark:text-[#E09A63]' : 'text-[#087F70] dark:text-[#20A889]'}`}>
            {gaussReadout.fluxLabel}
          </dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Electric field</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{gaussReadout.eFieldFormula}</dd>
        </div>
      </dl>

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {gaussReadout.eFieldNote}
      </p>
      <p className="text-[10.5px] leading-relaxed text-[#4A544F] dark:text-[#849188]">
        {GAUSS_NOTE}
      </p>
    </div>
  )

  const capacitorControls = (
    <div className="space-y-3.5 text-xs">
      {/* Battery Connected / Disconnected toggle */}
      <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-[#D5DFD9] bg-[#F4F7F5] p-1 dark:border-[#344139] dark:bg-[#131A17]">
        {[
          { val: true, label: 'Battery Connected' },
          { val: false, label: 'Battery Disconnected' },
        ].map((opt) => (
          <button
            key={opt.label}
            type="button"
            onClick={() =>
              setCapParams((p) => {
                if (p.batteryConnected === opt.val) return p
                return {
                  ...p,
                  batteryConnected: opt.val,
                  storedChargeNc: opt.val ? p.storedChargeNc : capReadout.chargeNc,
                }
              })
            }
            className={`cursor-pointer rounded-md px-2 py-1.5 text-[11px] font-medium transition ${
              capParams.batteryConnected === opt.val
                ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#0F1714]'
                : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Plate & dielectric sliders */}
      <div className="space-y-2.5">
        <label className="block space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Plate area (A)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{capParams.areaCm2} cm²</span>
          </div>
          <input
            type="range"
            min={40}
            max={200}
            step={5}
            value={capParams.areaCm2}
            onChange={(e) => setCapParams((p) => ({ ...p, areaCm2: Number(e.target.value) }))}
            className="w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Plate separation (d)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{capParams.separationMm.toFixed(1)} mm</span>
          </div>
          <input
            type="range"
            min={1.0}
            max={5.0}
            step={0.1}
            value={capParams.separationMm}
            onChange={(e) => setCapParams((p) => ({ ...p, separationMm: Number(e.target.value) }))}
            className="w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Dielectric constant (K)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{capParams.dielectricK.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={1}
            max={8}
            step={0.5}
            value={capParams.dielectricK}
            onChange={(e) => setCapParams((p) => ({ ...p, dielectricK: Number(e.target.value) }))}
            className="w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Slab insertion</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{Math.round(capParams.slabInsert * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={capParams.slabInsert}
            onChange={(e) => setCapParams((p) => ({ ...p, slabInsert: Number(e.target.value) }))}
            className="w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>
      </div>

      {/* Live readouts */}
      <dl className="divide-y divide-[#D5DFD9] rounded-lg border border-[#D5DFD9] bg-[#F4F7F5]/60 dark:divide-[#344139] dark:border-[#344139] dark:bg-[#131A17]">
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Capacitance (C)</dt>
          <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">{capReadout.capacitancePf.toFixed(1)} pF</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Charge (Q)</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{capReadout.chargeNc.toFixed(2)} nC</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Voltage (V)</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{capReadout.voltageV.toFixed(2)} V</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Electric field (E)</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{Math.round(capReadout.eFieldVpm).toLocaleString()} V/m</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Energy stored (U)</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{(capReadout.energyUj * 1000).toFixed(2)} nJ</dd>
        </div>
      </dl>

      <p className="text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
        {capReadout.constantNote}
      </p>
      <p className="text-[10.5px] leading-relaxed text-[#4A544F] dark:text-[#849188]">
        {CAPACITOR_NOTE}
      </p>
    </div>
  )

  const emWavesControls = (
    <div className="space-y-3.5 text-xs">
      {/* Play / Pause & Speed */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setEmPlaying((p) => !p)}
          className="cursor-pointer rounded-lg border border-[#D5DFD9] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#171B1A] transition hover:border-[#087F70] dark:border-[#344139] dark:bg-[#131A17] dark:text-[#F1F5F2] dark:hover:border-[#20A889]"
        >
          {emPlaying ? 'Pause' : 'Play'}
        </button>
        <div className="flex gap-1 rounded-lg border border-[#D5DFD9] bg-[#F4F7F5] p-0.5 dark:border-[#344139] dark:bg-[#131A17]">
          {([0.5, 1, 1.5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setEmSpeed(sp)}
              className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-medium transition ${
                emSpeed === sp
                  ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#0F1714]'
                  : 'text-[#434D48] dark:text-[#AAB7AE]'
              }`}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      {/* Field toggles */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => setEmShowE((v) => !v)}
          className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
            emShowE
              ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
              : 'border-[#D5DFD9] text-[#434D48] dark:border-[#344139] dark:text-[#AAB7AE]'
          }`}
        >
          E field (y-axis)
        </button>
        <button
          type="button"
          onClick={() => setEmShowB((v) => !v)}
          className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
            emShowB
              ? 'border-[#B4652A] bg-[#F6E8DE] text-[#8F4E1E] dark:border-[#E09A63] dark:bg-[#3A281C] dark:text-[#E09A63]'
              : 'border-[#D5DFD9] text-[#434D48] dark:border-[#344139] dark:text-[#AAB7AE]'
          }`}
        >
          B field (z-axis)
        </button>
      </div>

      {/* Logarithmic frequency slider */}
      <label className="block space-y-1">
        <div className="flex justify-between text-[11px]">
          <span className="text-[#434D48] dark:text-[#AAB7AE]">Frequency (ν)</span>
          <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{emReadout.freqLabel}</span>
        </div>
        <input
          type="range"
          min={5}
          max={20.5}
          step={0.05}
          value={emFreqExp}
          onChange={(e) => setEmFreqExp(Number(e.target.value))}
          className="w-full accent-[#087F70] dark:accent-[#20A889]"
        />
        <div className="flex justify-between text-[10px] text-[#4A544F] dark:text-[#849188]">
          <span>Radio (10⁵ Hz)</span>
          <span>Visible</span>
          <span>Gamma (10²⁰ Hz)</span>
        </div>
      </label>

      {/* Live readouts */}
      <dl className="divide-y divide-[#D5DFD9] rounded-lg border border-[#D5DFD9] bg-[#F4F7F5]/60 dark:divide-[#344139] dark:border-[#344139] dark:bg-[#131A17]">
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Spectrum band</dt>
          <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">{emReadout.band.name}</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Wavelength (λ = c/ν)</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{emReadout.wavelengthLabel}</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Speed (c = E₀/B₀)</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">3.0 × 10⁸ m/s</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Phase relation</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">E ⊥ B ⊥ +x, in phase</dd>
        </div>
      </dl>

      {/* EM Spectrum band selector with uses */}
      <div className="space-y-1.5">
        <p className="text-[11px] font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
          Electromagnetic Spectrum (click to jump)
        </p>
        <div className="grid grid-cols-2 gap-1">
          {EM_SPECTRUM_BANDS.map((b) => {
            const active = emReadout.band.id === b.id
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setEmFreqExp(b.sampleExp)}
                className={`flex cursor-pointer items-center gap-1.5 rounded-md border px-2 py-1 text-left text-[10.5px] font-medium transition ${
                  active
                    ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
                    : 'border-[#D5DFD9] text-[#434D48] hover:border-[#087F70]/60 dark:border-[#344139] dark:text-[#AAB7AE]'
                }`}
              >
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: b.swatch }} />
                <span className="truncate">{b.name}</span>
              </button>
            )
          })}
        </div>
        <div className="rounded-lg border border-[#D5DFD9] bg-[#F4F7F5]/60 p-2.5 text-[11px] dark:border-[#344139] dark:bg-[#131A17]">
          <p className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {emReadout.band.name} · {emReadout.band.wavelengthRange}
          </p>
          <p className="mt-0.5 text-[#434D48] dark:text-[#AAB7AE]">
            Uses: {emReadout.band.uses}
          </p>
          <p className="mt-0.5 text-[10.5px] text-[#4A544F] dark:text-[#849188]">
            Detection: {emReadout.band.detection}
          </p>
        </div>
      </div>

      <p className="text-[10.5px] leading-relaxed text-[#4A544F] dark:text-[#849188]">
        {EM_WAVES_NOTE}
      </p>
    </div>
  )

  const kineticTheoryControls = (
    <div className="space-y-3.5 text-xs">
      {/* Play / Pause & Speed */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setKtgPlaying((p) => !p)}
          className="cursor-pointer rounded-lg border border-[#D5DFD9] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#171B1A] transition hover:border-[#087F70] dark:border-[#344139] dark:bg-[#131A17] dark:text-[#F1F5F2] dark:hover:border-[#20A889]"
        >
          {ktgPlaying ? 'Pause' : 'Play'}
        </button>
        <div className="flex gap-1 rounded-lg border border-[#D5DFD9] bg-[#F4F7F5] p-0.5 dark:border-[#344139] dark:bg-[#131A17]">
          {([0.5, 1, 1.5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setKtgSpeed(sp)}
              className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-medium transition ${
                ktgSpeed === sp
                  ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#0F1714]'
                  : 'text-[#434D48] dark:text-[#AAB7AE]'
              }`}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      {/* Gas selector */}
      <div className="grid grid-cols-3 gap-1">
        {GAS_PRESETS.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setKtgParams((p) => ({ ...p, gasId: g.id }))}
            className={`cursor-pointer rounded-md border px-1.5 py-1 text-[10.5px] font-medium transition ${
              ktgParams.gasId === g.id
                ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
                : 'border-[#D5DFD9] text-[#434D48] dark:border-[#344139] dark:text-[#AAB7AE]'
            }`}
          >
            {g.label.split(' ')[0]} ({g.molarMassG})
          </button>
        ))}
      </div>

      {/* T, V, n sliders */}
      <div className="space-y-2.5">
        <label className="block space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Temperature (T)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{ktgParams.temperatureK} K</span>
          </div>
          <input
            type="range"
            min={150}
            max={600}
            step={10}
            value={ktgParams.temperatureK}
            onChange={(e) => setKtgParams((p) => ({ ...p, temperatureK: Number(e.target.value) }))}
            className="w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Volume (V)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{ktgParams.volumeL} L</span>
          </div>
          <input
            type="range"
            min={10}
            max={40}
            step={1}
            value={ktgParams.volumeL}
            onChange={(e) => setKtgParams((p) => ({ ...p, volumeL: Number(e.target.value) }))}
            className="w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Amount / particles (n)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{ktgParams.moles.toFixed(1)} mol</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={3.0}
            step={0.1}
            value={ktgParams.moles}
            onChange={(e) => setKtgParams((p) => ({ ...p, moles: Number(e.target.value) }))}
            className="w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>
      </div>

      {/* Live speed distribution graph */}
      <KineticSpeedGraph temperatureK={ktgParams.temperatureK} readout={ktgReadout} isDark={isDark} />

      {/* Readouts */}
      <dl className="divide-y divide-[#D5DFD9] rounded-lg border border-[#D5DFD9] bg-[#F4F7F5]/60 dark:divide-[#344139] dark:border-[#344139] dark:bg-[#131A17]">
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Pressure (P = nRT/V)</dt>
          <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">
            {ktgReadout.pressureKpa.toFixed(0)} kPa ({ktgReadout.pressureAtm.toFixed(2)} atm)
          </dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">vrms = √(3RT/M)</dt>
          <dd className="font-semibold text-[#B4652A] dark:text-[#E09A63]">{ktgReadout.vRms.toFixed(0)} m/s</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">vavg / vmp</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {ktgReadout.vAvg.toFixed(0)} / {ktgReadout.vMp.toFixed(0)} m/s
          </dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Mean KE (3/2 kT)</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{ktgReadout.avgKeEv.toFixed(3)} eV</dd>
        </div>
      </dl>

      <p className="text-[10.5px] leading-relaxed text-[#4A544F] dark:text-[#849188]">
        {KINETIC_NOTE}
      </p>
    </div>
  )

  const bernoulliControls = (
    <div className="space-y-3.5 text-xs">
      {/* Play / Pause & Speed */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setBernPlaying((p) => !p)}
          className="cursor-pointer rounded-lg border border-[#D5DFD9] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#171B1A] transition hover:border-[#087F70] dark:border-[#344139] dark:bg-[#131A17] dark:text-[#F1F5F2] dark:hover:border-[#20A889]"
        >
          {bernPlaying ? 'Pause' : 'Play'}
        </button>
        <div className="flex gap-1 rounded-lg border border-[#D5DFD9] bg-[#F4F7F5] p-0.5 dark:border-[#344139] dark:bg-[#131A17]">
          {([0.5, 1, 1.5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setBernSpeed(sp)}
              className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-medium transition ${
                bernSpeed === sp
                  ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#0F1714]'
                  : 'text-[#434D48] dark:text-[#AAB7AE]'
              }`}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      {/* Sliders */}
      <div className="space-y-2.5">
        <label className="block space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Radius 1 (r₁)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{bernParams.r1Cm.toFixed(1)} cm</span>
          </div>
          <input
            type="range"
            min={4}
            max={10}
            step={0.5}
            value={bernParams.r1Cm}
            onChange={(e) => setBernParams((p) => ({ ...p, r1Cm: Number(e.target.value) }))}
            className="w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Radius 2 (r₂)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{bernParams.r2Cm.toFixed(1)} cm</span>
          </div>
          <input
            type="range"
            min={2.5}
            max={10}
            step={0.5}
            value={bernParams.r2Cm}
            onChange={(e) => setBernParams((p) => ({ ...p, r2Cm: Number(e.target.value) }))}
            className="w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Height difference (h₂ − h₁)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{bernParams.h2M.toFixed(1)} m</span>
          </div>
          <input
            type="range"
            min={0}
            max={3.0}
            step={0.1}
            value={bernParams.h2M}
            onChange={(e) => setBernParams((p) => ({ ...p, h2M: Number(e.target.value) }))}
            className="w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Inlet speed (v₁)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{bernParams.v1Ms.toFixed(1)} m/s</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={3.5}
            step={0.1}
            value={bernParams.v1Ms}
            onChange={(e) => setBernParams((p) => ({ ...p, v1Ms: Number(e.target.value) }))}
            className="w-full accent-[#087F70] dark:accent-[#20A889]"
          />
        </label>
      </div>

      {/* Continuity & Bernoulli readouts */}
      <dl className="divide-y divide-[#D5DFD9] rounded-lg border border-[#D5DFD9] bg-[#F4F7F5]/60 dark:divide-[#344139] dark:border-[#344139] dark:bg-[#131A17]">
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Flow rate (Q = A₁v₁)</dt>
          <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">{bernReadout.flowRateLs.toFixed(1)} L/s</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Speed (v₁ → v₂)</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {bernReadout.v1Ms.toFixed(2)} → {bernReadout.v2Ms.toFixed(2)} m/s
          </dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Static pressure (P₁ → P₂)</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {bernReadout.p1Kpa.toFixed(0)} → {bernReadout.p2Kpa.toFixed(0)} kPa
          </dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">½ρv₂² / ρgh₂</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {bernReadout.dynamic2Kpa.toFixed(1)} / {bernReadout.potential2Kpa.toFixed(1)} kPa
          </dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Total head (const.)</dt>
          <dd className="font-semibold text-[#B4652A] dark:text-[#E09A63]">{bernReadout.totalHeadKpa.toFixed(1)} kPa</dd>
        </div>
      </dl>

      {bernReadout.cavitationNote && (
        <p className="rounded-md border border-[#B4652A]/40 bg-[#F6E8DE] px-2.5 py-1.5 text-[10.5px] text-[#8F4E1E] dark:border-[#E09A63]/40 dark:bg-[#3A281C] dark:text-[#E09A63]">
          Computed P₂ dropped below 0 kPa — clamped to 0 kPa (cavitation / low-pressure limit).
        </p>
      )}

      <p className="text-[10.5px] leading-relaxed text-[#4A544F] dark:text-[#849188]">
        {BERNOULLI_NOTE}
      </p>
    </div>
  )

  const lcrControls = (
    <div className="space-y-3.5 text-xs">
      {/* Play / Pause & Speed */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLcrPlaying((p) => !p)}
            className="cursor-pointer rounded-lg border border-[#D5DFD9] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#171B1A] transition hover:border-[#087F70] dark:border-[#344139] dark:bg-[#131A17] dark:text-[#F1F5F2] dark:hover:border-[#20A889]"
          >
            {lcrPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => setLcrParams((p) => ({ ...p, freqHz: Math.min(400, Math.max(20, Math.round(lcrReadout.f0Hz))) }))}
            className="cursor-pointer rounded-lg border border-[#B4652A]/50 bg-[#F6E8DE] px-2.5 py-1.5 text-[10.5px] font-semibold text-[#8F4E1E] transition hover:opacity-90 dark:border-[#E09A63]/50 dark:bg-[#3A281C] dark:text-[#E09A63]"
          >
            Snap f₀
          </button>
        </div>
        <div className="flex gap-1 rounded-lg border border-[#D5DFD9] bg-[#F4F7F5] p-0.5 dark:border-[#344139] dark:bg-[#131A17]">
          {([0.5, 1, 1.5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setLcrSpeed(sp)}
              className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-medium transition ${
                lcrSpeed === sp
                  ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#0F1714]'
                  : 'text-[#434D48] dark:text-[#AAB7AE]'
              }`}
            >
              {sp}×
            </button>
          ))}
        </div>
      </div>

      {/* R, L, C, f sliders */}
      <div className="space-y-2.5">
        <label className="block space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Resistance (R)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{lcrParams.rOhm} Ω</span>
          </div>
          <input type="range" min={10} max={200} step={5} value={lcrParams.rOhm} onChange={(e) => setLcrParams((p) => ({ ...p, rOhm: Number(e.target.value) }))} className="w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Inductance (L)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{lcrParams.lMh} mH</span>
          </div>
          <input type="range" min={5} max={100} step={1} value={lcrParams.lMh} onChange={(e) => setLcrParams((p) => ({ ...p, lMh: Number(e.target.value) }))} className="w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Capacitance (C)</span>
            <span className="font-semibold text-[#087F70] dark:text-[#20A889]">{lcrParams.cUf} µF</span>
          </div>
          <input type="range" min={10} max={200} step={5} value={lcrParams.cUf} onChange={(e) => setLcrParams((p) => ({ ...p, cUf: Number(e.target.value) }))} className="w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[#434D48] dark:text-[#AAB7AE]">Source frequency (f)</span>
            <span className="font-semibold text-[#B4652A] dark:text-[#E09A63]">{lcrParams.freqHz} Hz</span>
          </div>
          <input type="range" min={20} max={400} step={1} value={lcrParams.freqHz} onChange={(e) => setLcrParams((p) => ({ ...p, freqHz: Number(e.target.value) }))} className="w-full accent-[#087F70] dark:accent-[#20A889]" />
        </label>
      </div>

      {/* Synced current-frequency graph */}
      <LcrResonanceGraph params={lcrParams} readout={lcrReadout} isDark={isDark} />

      {/* Readouts */}
      <dl className="divide-y divide-[#D5DFD9] rounded-lg border border-[#D5DFD9] bg-[#F4F7F5]/60 dark:divide-[#344139] dark:border-[#344139] dark:bg-[#131A17]">
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Resonance f₀ = 1/(2π√LC)</dt>
          <dd className="font-semibold text-[#B4652A] dark:text-[#E09A63]">{lcrReadout.f0Hz.toFixed(1)} Hz</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Quality factor (Q)</dt>
          <dd className="font-semibold text-[#087F70] dark:text-[#20A889]">{lcrReadout.qFactor.toFixed(2)}</dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Impedance (Z) · Current (I)</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {lcrReadout.zOhm.toFixed(1)} Ω · {lcrReadout.iRmsA.toFixed(2)} A
          </dd>
        </div>
        <div className="flex items-center justify-between px-3 py-1.5">
          <dt className="text-[#434D48] dark:text-[#AAB7AE]">Xʟ / Xᴄ · Phase (φ)</dt>
          <dd className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
            {lcrReadout.xlOhm.toFixed(0)} / {lcrReadout.xcOhm.toFixed(0)} Ω · {lcrReadout.phiDeg.toFixed(1)}°
          </dd>
        </div>
      </dl>

      <p className="text-[10.5px] leading-relaxed text-[#4A544F] dark:text-[#849188]">
        {LCR_NOTE}
      </p>
    </div>
  )

  return (
    <AppShell title="3D Lab" hideDefaultHeader hideFloatingFab>
      <div className="mt-3 space-y-3">
        {!selectedLabKey ? (
          <LabGalleryHub recentIds={recentLabs} onSelectSim={selectLabSim} />
        ) : (
          <>
            <LabActiveHeader
              activeKey={selectedLabKey}
              onBackToGallery={backToGallery}
              onSelectSim={selectLabSim}
            />
        {subject === 'Biology' ? (
          <div className="grid grid-cols-1 gap-3 lg:h-[calc(100svh-8.5rem)] lg:min-h-[460px] lg:max-h-[680px] lg:grid-cols-12">
            <div
              ref={canvasCardRef}
              className={
                isFullscreen
                  ? 'fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#F3F7F4] dark:bg-[#141C18]'
                  : 'flex min-h-0 flex-col overflow-hidden rounded-xl border border-[#D5DFD9] bg-[#F3F7F4] lg:col-span-8 dark:border-[#344139] dark:bg-[#141C18]'
              }
            >
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#D5DFD9] bg-white px-3.5 py-2 dark:border-[#344139] dark:bg-[#19221E]">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                    DNA · {dnaTabConfig.label}
                  </p>
                  <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                    {dnaTabConfig.subtitle}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                  <LabStyleSwitcher value={labStyle} onChange={handleLabStyleChange} />
                  <button
                    type="button"
                    onClick={() => setResetTrigger((n) => n + 1)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-1 text-xs font-medium text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Reset</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleFullscreen}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-1 text-xs font-medium text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2]"
                  >
                    {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                    <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Full'}</span>
                  </button>
                </div>
              </div>

              <div className="relative min-h-[300px] flex-1">
                <Suspense
                  fallback={
                    <div className="flex h-full items-center justify-center text-xs text-[#434D48] dark:text-[#AAB7AE]">
                      Loading DNA 3D simulator...
                    </div>
                  }
                >
                  <DnaCanvas
                    tab={dnaTab}
                    step={Math.min(dnaStep, dnaMaxStep)}
                    playing={dnaPlaying}
                    speedMul={dnaSpeed}
                    labStyle={labStyle}
                    isDark={isDark}
                    resetTrigger={resetTrigger}
                    autoRotate={autoRotate}
                    onSelectPart={setDnaSelectedPart}
                  />
                </Suspense>
                {dnaSelectedPart && (
                  <div className="pointer-events-auto absolute bottom-2.5 left-2.5 right-2.5 max-w-md rounded-lg border border-[#087F70]/40 bg-white/95 p-2.5 text-xs shadow-sm dark:border-[#20A889]/40 dark:bg-[#141C18]/95">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-[#087F70] dark:text-[#20A889]">{dnaSelectedPart.name}</p>
                      <button
                        type="button"
                        onClick={() => setDnaSelectedPart(null)}
                        className="cursor-pointer text-[11px] text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE]"
                      >
                        Close
                      </button>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#434D48] dark:text-[#C5D0C9]">
                      {dnaSelectedPart.ncertLine}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex shrink-0 items-center justify-between border-t border-[#D5DFD9] bg-white px-3.5 py-1.5 text-[11px] text-[#4A544F] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#849188]">
                <span>Tap any part to inspect · Drag to rotate</span>
                <span>Class 12 · Ch. 6</span>
              </div>
            </div>

            <aside className="min-h-0 overflow-y-auto rounded-xl border border-[#D5DFD9] bg-white p-3.5 lg:col-span-4 dark:border-[#344139] dark:bg-[#19221E]">
              <div className="space-y-3.5 text-xs">
                {/* 4 Tabs */}
                <div className="grid grid-cols-2 gap-1 rounded-lg border border-[#D5DFD9] bg-[#F4F7F5] p-1 dark:border-[#344139] dark:bg-[#131A17]">
                  {DNA_TABS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setDnaTab(t.id)
                        setDnaStep(t.id === 'structure' ? t.steps.length - 1 : 0)
                        setDnaSelectedPart(null)
                      }}
                      className={`cursor-pointer rounded-md px-2 py-1.5 text-[11px] font-semibold transition ${
                        dnaTab === t.id
                          ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#0F1714]'
                          : 'text-[#434D48] hover:text-[#171B1A] dark:text-[#AAB7AE] dark:hover:text-[#F1F5F2]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {/* Play / Pause & Speed */}
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setDnaPlaying((p) => !p)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#D5DFD9] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#131A17] dark:text-[#F1F5F2]"
                  >
                    {dnaPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {dnaPlaying ? 'Pause' : 'Play'}
                  </button>
                  <div className="flex gap-1 rounded-lg border border-[#D5DFD9] bg-[#F4F7F5] p-0.5 dark:border-[#344139] dark:bg-[#131A17]">
                    {([0.5, 1, 1.5] as const).map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => setDnaSpeed(sp)}
                        className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-medium transition ${
                          dnaSpeed === sp
                            ? 'bg-[#087F70] text-white dark:bg-[#20A889] dark:text-[#0F1714]'
                            : 'text-[#434D48] dark:text-[#AAB7AE]'
                        }`}
                      >
                        {sp}×
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step Slider */}
                <label className="block space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-[#434D48] dark:text-[#AAB7AE]">Step</span>
                    <span className="font-semibold text-[#087F70] dark:text-[#20A889]">
                      {Math.min(dnaStep, dnaMaxStep) + 1} / {dnaMaxStep + 1}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={dnaMaxStep}
                    step={1}
                    value={Math.min(dnaStep, dnaMaxStep)}
                    onChange={(e) => setDnaStep(Number(e.target.value))}
                    className="w-full accent-[#087F70] dark:accent-[#20A889]"
                  />
                </label>

                {/* Active Step Card */}
                <div className="rounded-lg border border-[#D5DFD9] bg-[#F4F7F5]/70 p-2.5 dark:border-[#344139] dark:bg-[#131A17]">
                  <p className="font-semibold text-[#171B1A] dark:text-[#F1F5F2]">{dnaCurrentStep.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#434D48] dark:text-[#AAB7AE]">
                    {dnaCurrentStep.summary}
                  </p>
                </div>

                {/* Step Checklist */}
                <div className="space-y-1">
                  {dnaTabConfig.steps.map((s, idx) => (
                    <button
                      key={s.title}
                      type="button"
                      onClick={() => setDnaStep(idx)}
                      className={`flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-left text-[11px] transition ${
                        idx === Math.min(dnaStep, dnaMaxStep)
                          ? 'bg-[#D9F0E8] font-semibold text-[#087F70] dark:bg-[#173D33] dark:text-[#20A889]'
                          : 'text-[#434D48] hover:bg-[#F4F7F5] dark:text-[#AAB7AE] dark:hover:bg-[#131A17]'
                      }`}
                    >
                      <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-current text-[9.5px]">
                        {idx + 1}
                      </span>
                      <span className="truncate">{s.title}</span>
                    </button>
                  ))}
                </div>

                <p className="text-[10.5px] leading-relaxed text-[#4A544F] dark:text-[#849188]">
                  {DNA_NOTE}
                </p>
              </div>
            </aside>
          </div>
        ) : subject === 'Physics' ? (
          <div className="grid grid-cols-1 gap-3 lg:h-[calc(100svh-8.5rem)] lg:min-h-[460px] lg:max-h-[680px] lg:grid-cols-12">
            <div
              ref={canvasCardRef}
              className={
                isFullscreen
                  ? 'fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#F3F7F4] dark:bg-[#141C18]'
                  : 'flex min-h-0 flex-col overflow-hidden rounded-xl border border-[#D5DFD9] bg-[#F3F7F4] lg:col-span-8 dark:border-[#344139] dark:bg-[#141C18]'
              }
            >
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#D5DFD9] bg-white px-3.5 py-2 dark:border-[#344139] dark:bg-[#19221E]">
                <div className="min-w-0">
                  {physicsSim === 'charge' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Charge in Magnetic Field · {magReadout.pathType}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        q = {magParams.q > 0 ? `+${magParams.q}` : magParams.q} · θ = {magParams.thetaDeg}° · r = {magReadout.radius.toFixed(2)} · T = {magReadout.period.toFixed(2)}
                      </p>
                    </>
                  ) : physicsSim === 'current' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Magnetic Field of Current · {curParams.tab === 'straight' ? 'Straight wire' : curParams.tab === 'loop' ? 'Circular loop' : 'Solenoid'}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {curReadout.formula} · B = {curReadout.formatted}
                      </p>
                    </>
                  ) : physicsSim === 'emi' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        {emiTab === 'faraday' ? 'Faraday & Lenz Law' : 'AC Generator'}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {emiTab === 'faraday'
                          ? `${magnetPole}-pole facing coil · galvanometer live deflection`
                          : `emf = ${genReadout.emf.toFixed(1)} V · ${classifyCoilAngle(genAngleDeg)}`}
                      </p>
                    </>
                  ) : physicsSim === 'electric' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Electric Field &amp; Dipole · {elecMode === 'single' ? 'Single +q' : elecMode === 'like' ? 'Two like (+q, +q)' : `${dipoleReadout.equilibrium}`}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {elecMode === 'dipole'
                          ? `θ = ${dipoleParams.thetaDeg}° · p = ${dipoleReadout.dipoleP.toFixed(1)} · τ = ${dipoleReadout.torque.toFixed(2)}`
                          : '3D Coulomb field lines'}
                      </p>
                    </>
                  ) : physicsSim === 'rotational' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Rotational Motion · Rolling Race
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        θ = {inclineDeg}° · L = {rampLengthM} m · t = {rotTime.toFixed(2)} s (M &amp; R cancel out)
                      </p>
                    </>
                  ) : physicsSim === 'optics' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Ray Optics · {RAY_OPTICS_TABS.find((t) => t.id === opticsTab)?.label}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {opticsTab === 'prism'
                          ? `i = ${prismIncidenceDeg.toFixed(1)}° · ${prismReadout.tir ? 'TIR' : `δ = ${prismReadout.deviationDeg!.toFixed(1)}°`} · A = ${PRISM_ANGLE_DEG}°`
                          : opticsReadout
                            ? `${opticsReadout.formulaText} · u = ${opticsReadout.u.toFixed(2)} m · ${opticsReadout.atInfinity ? 'v = ∞' : `v = ${opticsReadout.v!.toFixed(2)} m`}`
                            : ''}
                      </p>
                    </>
                  ) : physicsSim === 'ydse' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Young&apos;s Double Slit · λ = {ydseParams.wavelengthNm} nm
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        β = {ydseReadout.fringeWidthMm.toFixed(2)} mm · Δx = {ydseReadout.pathDiffInLambda.toFixed(2)} λ · {ydseReadout.fringeType}
                      </p>
                    </>
                  ) : physicsSim === 'shm' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        SHM &amp; Waves ·{' '}
                        {shmMode === 'waves'
                          ? `${waveType.charAt(0).toUpperCase() + waveType.slice(1)} wave`
                          : shmMode === 'spring'
                            ? 'Spring-mass oscillator'
                            : shmMode === 'pendulum'
                              ? 'Simple pendulum'
                              : 'Circular motion projection'}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {shmMode === 'waves'
                          ? `v = fλ = ${waveReadout.speed.toFixed(2)} m/s · f = ${waveFreqHz.toFixed(1)} Hz`
                          : `T = ${shmReadout.period.toFixed(2)} s · ω = ${shmReadout.omega.toFixed(2)} rad/s`}
                      </p>
                    </>
                  ) : physicsSim === 'pn' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        PN Junction · {pnMode === 'diode' ? pnReadout.biasLabel : pnMode === 'half-wave' ? 'Half-Wave Rectifier' : 'Full-Wave Rectifier'}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {pnMode === 'diode'
                          ? `V = ${pnVoltageV.toFixed(2)} V · V_B = ${pnReadout.barrierV.toFixed(2)} V · W = ${pnReadout.depletionWidthNorm.toFixed(2)}×`
                          : pnMode === 'half-wave'
                            ? '1 diode · conducts positive half-cycles'
                            : '2 diodes · conducts both half-cycles'}
                      </p>
                    </>
                  ) : physicsSim === 'photoelectric' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Photoelectric Effect · {peMetal.name} (φ₀ = {peMetal.workFunctionEv.toFixed(2)} eV)
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        KEmax = hν − φ₀ = {peReadout.keMaxEv.toFixed(2)} eV · V₀ = {peReadout.stoppingPotentialV.toFixed(2)} V
                      </p>
                    </>
                  ) : physicsSim === 'bohr' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Bohr Model (Hydrogen) · n = {bohrNi} → {bohrNf}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {bohrReadout.seriesName} ({bohrReadout.region}) · ΔE = {bohrReadout.deltaEEv.toFixed(2)} eV · λ = {Math.round(bohrReadout.wavelengthNm)} nm
                      </p>
                    </>
                  ) : physicsSim === 'projectile' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        {projTab === 'projectile'
                          ? `Projectile Motion · θ = ${projAngle}°, u = ${projSpeed} m/s`
                          : `Circular Motion · ${circCut ? 'String Cut (Tangent)' : 'Centripetal Force'}`}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {projTab === 'projectile'
                          ? `R = ${projReadout.range.toFixed(1)} m · H = ${projReadout.maxHeight.toFixed(1)} m · g = ${projG.toFixed(1)} m/s²`
                          : 'v tangent · a_c toward centre'}
                      </p>
                    </>
                  ) : physicsSim === 'orbits' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Satellite Orbits · {orbitReadout.label}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        v = {orbitVRatio.toFixed(2)} v₀ ({orbitReadout.vKmS.toFixed(2)} km/s) · {orbitReadout.periodMin ? `T = ${orbitReadout.periodMin.toFixed(1)} min` : 'Unbound / falls'}
                      </p>
                    </>
                  ) : physicsSim === 'gauss' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Gauss&apos;s Law · {gaussReadout.fluxLabel}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {gaussReadout.qEnclosedLabel} · {gaussReadout.eFieldFormula}
                      </p>
                    </>
                  ) : physicsSim === 'capacitor' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Capacitor · {capReadout.capacitancePf.toFixed(1)} pF
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {capParams.batteryConnected ? 'Battery Connected (V const)' : 'Disconnected (Q const)'} · Q = {capReadout.chargeNc.toFixed(2)} nC · V = {capReadout.voltageV.toFixed(1)} V
                      </p>
                    </>
                  ) : physicsSim === 'em-waves' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        EM Waves · {emReadout.band.name}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        ν = {emReadout.freqLabel} · λ = {emReadout.wavelengthLabel} · E ⊥ B ⊥ +x
                      </p>
                    </>
                  ) : physicsSim === 'kinetic-theory' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Kinetic Theory · {ktgReadout.pressureKpa.toFixed(0)} kPa
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        T = {ktgParams.temperatureK} K · V = {ktgParams.volumeL} L · vrms = {ktgReadout.vRms.toFixed(0)} m/s
                      </p>
                    </>
                  ) : physicsSim === 'bernoulli' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Bernoulli · Q = {bernReadout.flowRateLs.toFixed(1)} L/s
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        v₂ = {bernReadout.v2Ms.toFixed(2)} m/s · P₂ = {bernReadout.p2Kpa.toFixed(0)} kPa · Total = {bernReadout.totalHeadKpa.toFixed(0)} kPa
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        LCR Circuit · {lcrReadout.regime}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        f₀ = {lcrReadout.f0Hz.toFixed(1)} Hz · Q = {lcrReadout.qFactor.toFixed(2)} · I = {lcrReadout.iRmsA.toFixed(2)} A
                      </p>
                    </>
                  )}
                </div>
                <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                  <LabStyleSwitcher value={labStyle} onChange={handleLabStyleChange} />
                  <button
                    type="button"
                    onClick={() => setAutoRotate((r) => !r)}
                    aria-pressed={autoRotate}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      autoRotate
                        ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
                        : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]'
                    }`}
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${autoRotate ? 'animate-spin' : ''}`}
                      style={autoRotate ? { animationDuration: '6s' } : undefined}
                      aria-hidden="true"
                    />
                    <span className="hidden sm:inline">Rotate</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetTrigger((n) => n + 1)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-1 text-xs font-medium text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Reset view</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleToggleFullscreen()}
                    aria-label={isFullscreen ? 'Exit fullscreen' : 'Open fullscreen'}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-1 text-xs font-medium text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span className="hidden sm:inline">
                      {isFullscreen ? 'Exit' : 'Fullscreen'}
                    </span>
                  </button>
                </div>
              </div>

              <div
                className={
                  isFullscreen
                    ? 'min-h-0 flex-1 w-full'
                    : 'h-[380px] w-full sm:h-[440px] lg:h-auto lg:min-h-0 lg:flex-1'
                }
              >
                <Suspense
                  fallback={
                    <div className="flex h-full w-full items-center justify-center text-xs text-[#434D48] dark:text-[#AAB7AE]">
                      Loading 3D canvas...
                    </div>
                  }
                >
                  {physicsSim === 'charge' ? (
                    <MagneticChargeCanvas
                      params={magParams}
                      playing={magPlaying}
                      speed={magSpeed}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : physicsSim === 'current' ? (
                    <CurrentFieldCanvas
                      params={curParams}
                      playing={curPlaying}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : physicsSim === 'emi' ? (
                    <EmiCanvas
                      tab={emiTab}
                      magnetPole={magnetPole}
                      magnetPos={magnetPos}
                      inducedEmf={inducedEmf}
                      genParams={genParams}
                      angleDeg={genAngleDeg}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : physicsSim === 'electric' ? (
                    <ElectricFieldCanvas
                      mode={elecMode}
                      separation={likeSep}
                      dipoleParams={dipoleParams}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : physicsSim === 'rotational' ? (
                    <RotationalCanvas
                      inclineDeg={inclineDeg}
                      lengthM={rampLengthM}
                      massKg={rotMassKg}
                      radiusScale={rotRadiusScale}
                      simTime={rotTime}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : physicsSim === 'optics' ? (
                    <RayOpticsCanvas
                      tab={opticsTab}
                      objectDist={opticsObjDist}
                      onObjectDistChange={(d) => {
                        setOpticsPlaying(false)
                        setOpticsObjDist(d)
                      }}
                      focalLengthAbs={opticsFocalAbs}
                      incidenceDeg={prismIncidenceDeg}
                      dispersion={prismDispersion}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : physicsSim === 'ydse' ? (
                    <YdseCanvas
                      params={ydseParams}
                      onPointYChange={(yMm) =>
                        setYdseParams((p) => ({ ...p, pointYmm: yMm }))
                      }
                      wavePhase={ydsePhase}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : physicsSim === 'shm' ? (
                    <ShmWavesCanvas
                      mode={shmMode}
                      waveType={waveType}
                      phaseRad={shmPhase}
                      amplitudeScale={shmAmp}
                      harmonicN={harmonicN}
                      wavelengthM={waveLambdaM}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : physicsSim === 'pn' ? (
                    <PnJunctionCanvas
                      mode={pnMode}
                      voltageV={pnVoltageV}
                      acPhase={pnAcPhase}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : physicsSim === 'photoelectric' ? (
                    <PhotoelectricCanvas
                      freq14={peFreq14}
                      intensityPct={peIntensity}
                      voltageV={peVoltageV}
                      metal={peMetal}
                      animPhase={pePhase}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : physicsSim === 'bohr' ? (
                    <BohrCanvas
                      nInitial={bohrNi}
                      nFinal={bohrNf}
                      jumpProgress={bohrJump}
                      orbitPhase={bohrOrbitPhase}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : physicsSim === 'projectile' ? (
                    <ProjectileCanvas
                      tab={projTab}
                      speed={projSpeed}
                      angleDeg={projAngle}
                      gravity={projG}
                      projTime={projTime}
                      circAngle={circAngle}
                      stringCut={circCut}
                      cutTime={circCutTime}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : physicsSim === 'orbits' ? (
                    <OrbitCanvas
                      vRatio={orbitVRatio}
                      thetaRad={orbitTheta}
                      showKeplerAreas={orbitKepler}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : physicsSim === 'gauss' ? (
                    <GaussCanvas
                      mode={gaussMode}
                      surfaceRadius={gaussRadius}
                      surfaceOffset={gaussOffset}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : physicsSim === 'capacitor' ? (
                    <CapacitorCanvas
                      params={capParams}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : physicsSim === 'em-waves' ? (
                    <EmWavesCanvas
                      freqExp={emFreqExp}
                      phase={emPhase}
                      showE={emShowE}
                      showB={emShowB}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : physicsSim === 'kinetic-theory' ? (
                    <KineticTheoryCanvas
                      params={ktgParams}
                      playing={ktgPlaying}
                      speedMul={ktgSpeed}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : physicsSim === 'bernoulli' ? (
                    <BernoulliCanvas
                      params={bernParams}
                      playing={bernPlaying}
                      speedMul={bernSpeed}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : (
                    <LcrCanvas
                      params={lcrParams}
                      playing={lcrPlaying}
                      speedMul={lcrSpeed}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  )}
                </Suspense>
              </div>

              <div className="flex shrink-0 items-center justify-between border-t border-[#D5DFD9] bg-white px-3.5 py-1.5 text-[11px] text-[#4A544F] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#849188]">
                <span>
                  {physicsSim === 'optics' && opticsTab !== 'prism'
                    ? 'Drag object arrow along axis · Drag background to rotate'
                    : physicsSim === 'ydse'
                      ? 'Drag point P on screen · Drag background to rotate'
                      : 'Drag to rotate · Pinch or scroll to zoom'}
                </span>
                <span>
                  {physicsSim === 'optics'
                    ? opticsTab === 'prism'
                      ? prismDispersion
                        ? 'White light dispersion'
                        : `δ = i + e − A`
                      : opticsReadout?.formulaText
                    : physicsSim === 'ydse'
                      ? `β = λD/d = ${ydseReadout.fringeWidthMm.toFixed(2)} mm`
                      : 'B field points along +y'}
                </span>
              </div>
            </div>

            <aside className="hidden min-h-0 overflow-y-auto rounded-xl border border-[#D5DFD9] bg-white p-3.5 lg:col-span-4 lg:block dark:border-[#344139] dark:bg-[#19221E]">
              {physicsSim === 'charge'
                ? magneticControls
                : physicsSim === 'current'
                  ? currentFieldControls
                  : physicsSim === 'emi'
                    ? emiControls
                    : physicsSim === 'electric'
                      ? electricControls
                      : physicsSim === 'rotational'
                        ? rotationalControls
                        : physicsSim === 'optics'
                          ? rayOpticsControls
                          : physicsSim === 'ydse'
                            ? ydseControls
                            : physicsSim === 'shm'
                              ? shmWavesControls
                              : physicsSim === 'pn'
                                ? pnControls
                                : physicsSim === 'photoelectric'
                                  ? photoelectricControls
                                  : physicsSim === 'bohr'
                                    ? bohrControls
                                    : physicsSim === 'projectile'
                                      ? projectileControls
                                      : physicsSim === 'orbits'
                                        ? orbitControls
                                        : physicsSim === 'gauss'
                                          ? gaussControls
                                          : physicsSim === 'capacitor'
                                            ? capacitorControls
                                            : physicsSim === 'em-waves'
                                              ? emWavesControls
                                              : physicsSim === 'kinetic-theory'
                                                ? kineticTheoryControls
                                                : physicsSim === 'bernoulli'
                                                  ? bernoulliControls
                                                  : lcrControls}
            </aside>

            <div className="rounded-xl border border-[#D5DFD9] bg-white lg:hidden dark:border-[#344139] dark:bg-[#19221E]">
              <button
                type="button"
                onClick={() => setMobileSheetOpen((open) => !open)}
                aria-expanded={mobileSheetOpen}
                className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left"
              >
                <div>
                  <p className="text-xs font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                    Controls &amp; readouts
                  </p>
                  <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                    {physicsSim === 'charge'
                      ? `${magReadout.pathType} · r = ${magReadout.radius.toFixed(2)} · pitch = ${magReadout.pitch.toFixed(2)}`
                      : physicsSim === 'current'
                        ? `${curReadout.formula} · B = ${curReadout.formatted}`
                        : physicsSim === 'emi'
                          ? emiTab === 'faraday'
                            ? `Faraday · ${magnetPole}-pole`
                            : `AC Gen · emf = ${genReadout.emf.toFixed(1)} V`
                          : physicsSim === 'electric'
                            ? `Electric · ${elecMode}`
                            : physicsSim === 'rotational'
                              ? `Rolling race · t = ${rotTime.toFixed(2)} s`
                              : physicsSim === 'optics'
                                ? opticsTab === 'prism'
                                  ? `Prism · i = ${prismIncidenceDeg.toFixed(0)}°`
                                  : `Optics · u = ${opticsReadout?.u.toFixed(1) ?? '-'} m`
                                : physicsSim === 'ydse'
                                  ? `YDSE · β = ${ydseReadout.fringeWidthMm.toFixed(2)} mm`
                                  : physicsSim === 'shm'
                                    ? shmMode === 'waves'
                                      ? `Waves · v = ${waveReadout.speed.toFixed(1)} m/s`
                                      : `SHM · T = ${shmReadout.period.toFixed(2)} s`
                                    : physicsSim === 'pn'
                                      ? pnMode === 'diode'
                                        ? `PN · ${pnVoltageV.toFixed(2)} V`
                                        : `Rectifier · ${pnMode}`
                                      : physicsSim === 'photoelectric'
                                        ? `PE · KE = ${peReadout.keMaxEv.toFixed(2)} eV`
                                        : physicsSim === 'bohr'
                                          ? `Bohr · ${bohrReadout.seriesName}`
                                          : projTab === 'projectile' && physicsSim === 'projectile'
                                            ? `Proj · R = ${projReadout.range.toFixed(1)} m`
                                            : physicsSim === 'projectile'
                                              ? `Circular · ${circCut ? 'Cut' : 'Orbiting'}`
                                              : physicsSim === 'orbits'
                                                ? `Orbit · ${orbitVRatio.toFixed(2)} v₀`
                                                : physicsSim === 'gauss'
                                                  ? `Gauss · ${gaussReadout.fluxLabel}`
                                                  : physicsSim === 'capacitor'
                                                    ? `Cap · ${capReadout.capacitancePf.toFixed(1)} pF`
                                                    : physicsSim === 'em-waves'
                                                      ? `EM · ${emReadout.band.name}`
                                                      : physicsSim === 'kinetic-theory'
                                                        ? `KTG · ${ktgReadout.pressureKpa.toFixed(0)} kPa`
                                                        : physicsSim === 'bernoulli'
                                                          ? `Bernoulli · P₂ = ${bernReadout.p2Kpa.toFixed(0)} kPa`
                                                          : `LCR · f₀ = ${lcrReadout.f0Hz.toFixed(1)} Hz`}
                  </p>
                </div>
                {mobileSheetOpen ? (
                  <ChevronDown className="h-4 w-4 text-[#434D48] dark:text-[#AAB7AE]" />
                ) : (
                  <ChevronUp className="h-4 w-4 text-[#434D48] dark:text-[#AAB7AE]" />
                )}
              </button>
              {mobileSheetOpen && (
                <div className="border-t border-[#D5DFD9] p-4 dark:border-[#344139]">
                  {physicsSim === 'charge'
                    ? magneticControls
                    : physicsSim === 'current'
                      ? currentFieldControls
                      : physicsSim === 'emi'
                        ? emiControls
                        : physicsSim === 'electric'
                          ? electricControls
                          : physicsSim === 'rotational'
                            ? rotationalControls
                            : physicsSim === 'optics'
                              ? rayOpticsControls
                              : physicsSim === 'ydse'
                                ? ydseControls
                                : physicsSim === 'shm'
                                  ? shmWavesControls
                                  : physicsSim === 'pn'
                                    ? pnControls
                                    : physicsSim === 'photoelectric'
                                      ? photoelectricControls
                                      : physicsSim === 'bohr'
                                        ? bohrControls
                                        : physicsSim === 'projectile'
                                          ? projectileControls
                                          : physicsSim === 'orbits'
                                            ? orbitControls
                                            : physicsSim === 'gauss'
                                              ? gaussControls
                                              : physicsSim === 'capacitor'
                                                ? capacitorControls
                                                : physicsSim === 'em-waves'
                                                  ? emWavesControls
                                                  : physicsSim === 'kinetic-theory'
                                                    ? kineticTheoryControls
                                                    : physicsSim === 'bernoulli'
                                                      ? bernoulliControls
                                                      : lcrControls}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 lg:h-[calc(100svh-8.5rem)] lg:min-h-[460px] lg:max-h-[680px] lg:grid-cols-12">
            {/* Large 3D Canvas */}
            <div
              ref={canvasCardRef}
              className={
                isFullscreen
                  ? 'fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#F3F7F4] dark:bg-[#141C18]'
                  : 'flex min-h-0 flex-col overflow-hidden rounded-xl border border-[#D5DFD9] bg-[#F3F7F4] lg:col-span-8 dark:border-[#344139] dark:bg-[#141C18]'
              }
            >
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#D5DFD9] bg-white px-3.5 py-2 dark:border-[#344139] dark:bg-[#19221E]">
                <div className="min-w-0">
                  {activeSim === 'vsepr' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        {activeEntry.example} · {activeEntry.shapeName}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {activeEntry.bondPairs} bond · {activeEntry.lonePairs} lone ·{' '}
                        {activeEntry.hybridisation} · {activeEntry.bondAngle}
                      </p>
                    </>
                  ) : activeSim === 'hybridisation' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        {hybridMol.formula} · {hybridMol.hybridisation} Hybridisation
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {hybridMol.geometry} · {hybridMol.bondAngle} · {hybridMol.sigmaCount} σ · {hybridMol.piCount} π
                      </p>
                    </>
                  ) : activeSim === 'isomerism' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        {isoTab === 'geometrical'
                          ? 'cis & trans but-2-ene'
                          : 'butan-2-ol enantiomers'}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {isoTab === 'geometrical'
                          ? 'Restricted rotation around C=C double bond'
                          : 'Non-superimposable mirror images · chiral C*'}
                      </p>
                    </>
                  ) : activeSim === 'coordination' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        {coordTab === 'geometries'
                          ? `${coordGeo.formula} · ${coordGeo.geometry}`
                          : `${coordIso.formula} · ${coordIso.leftLabel} / ${coordIso.rightLabel}`}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {coordTab === 'geometries'
                          ? `${coordGeo.hybridisation} · CN ${coordGeo.coordinationNumber} · ${coordGeo.metal} (${coordGeo.oxidationState})`
                          : `CN ${coordIso.coordinationNumber} · ${coordIso.metal} (${coordIso.oxidationState})`}
                      </p>
                    </>
                  ) : activeSim === 'orbitals' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        {orbitalSpec.label} Atomic Orbital
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        n = {orbitalSpec.n} · l = {orbitalSpec.l} · Angular: {orbitalSpec.angularNodes} · Radial: {orbitalSpec.radialNodes}
                      </p>
                    </>
                  ) : activeSim === 'ethane' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        {ETHANE_INFO.formula} · {classifyEthaneConformation(dihedralDeg)}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        Dihedral: {Math.round(dihedralDeg)}° · {ethaneView === 'newman' ? 'Newman projection' : 'Sawhorse view'} · ΔE = {ETHANE_INFO.barrier}
                      </p>
                    </>
                  ) : activeSim === 'sn1sn2' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        {snSpec.label} ·{' '}
                        {snMech === 'sn1' && sn1Mode === 'chiral'
                          ? SN1_CHIRAL_EQUATION
                          : snSpec.equation}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {snSpec.rateLaw} · {snSpec.stepsLabel} · {snActiveStep.title}
                      </p>
                    </>
                  ) : activeSim === 'mo' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Molecular Orbitals · {moMol.formula} ({moActiveLevel.label})
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        BO = {moState.bondOrder.toFixed(1)} · {moState.unpairedCount > 0 ? 'Paramagnetic' : 'Diamagnetic'} · {moMol.usesPiBelowSigma ? 'π2p < σ2p₂' : 'σ2p₂ < π2p'}
                      </p>
                    </>
                  ) : activeSim === 'daniell' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Daniell Cell · E° = 1.10 V ({daniellReadout.modeTitle})
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        V_ext = {daniellExtV.toFixed(2)} V · {daniellReadout.electronFlowLabel}
                      </p>
                    </>
                  ) : activeSim === 'hbond' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Hydrogen Bonding · {hbondSpec.label}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {hbondSpec.bondType} H-bonding
                      </p>
                    </>
                  ) : activeSim === 'collision' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Collision Theory · {colTempK} K · Eₐ = {activeActivationEnergy(colCatalyst)} kJ/mol
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        Effective: {colStats.effective} / {colStats.total} · {colCatalyst ? 'Catalysed' : 'Uncatalysed'} (simplified model)
                      </p>
                    </>
                  ) : activeSim === 'resonance' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Resonance · {resMol.name} ({resMol.formula})
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {resStage === 'hybrid'
                          ? `Hybrid · equal ${resMol.hybridBondPm} pm bonds · BO = 1.5`
                          : `${resStage === 'canonical1' ? 'Canonical I' : 'Canonical II'} · ${resMol.singleBondPm}/${resMol.doubleBondPm} pm`}
                      </p>
                    </>
                  ) : activeSim === 'dipole' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        {dipCompare ? 'Dipole Comparison · NH₃ vs NF₃' : `Dipole Moment · ${dipMol.formula}`}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {dipCompare
                          ? 'μ(NH₃) = 1.47 D vs μ(NF₃) = 0.23 D'
                          : `μ = ${dipMol.dipoleDebye.toFixed(2)} D · ${dipMol.polarLabel} · ${dipMol.geometry}`}
                      </p>
                    </>
                  ) : activeSim === 'cft' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Crystal Field Splitting · {cftGeo === 'octahedral' ? 'Octahedral' : 'Tetrahedral'} ({cftOrbSpec.label})
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        d{cftDCount}: {cftResult.configLabel} · μ = {cftResult.magneticMomentBM.toFixed(2)} BM · CFSE = {cftResult.cfseLabel}
                      </p>
                    </>
                  ) : activeSim === 'benzene-sub' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Benzene Substitution · {easRxn.name}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        {EAS_STEPS[easStep].title} · E⁺ = {easRxn.electrophileSymbol}⁺
                      </p>
                    </>
                  ) : activeSim === 'osmosis' ? (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Osmosis · {osmReadout.modeLabel}
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        π = CRT = {osmReadout.piAtm.toFixed(2)} atm · P = {osmPressureAtm.toFixed(1)} atm
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="truncate text-sm font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                        Le Chatelier · N₂ + 3H₂ ⇌ 2NH₃
                      </p>
                      <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                        P = {lcPressure} atm · T = {lcTempK} K · {lcShiftLabel}
                      </p>
                    </>
                  )}
                </div>
                <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                  <LabStyleSwitcher value={labStyle} onChange={handleLabStyleChange} />
                  <button
                    type="button"
                    onClick={() => setAutoRotate((r) => !r)}
                    aria-pressed={autoRotate}
                    title="Toggle gentle auto-rotation"
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      autoRotate
                        ? 'border-[#087F70] bg-[#D9F0E8] text-[#087F70] dark:border-[#20A889] dark:bg-[#173D33] dark:text-[#20A889]'
                        : 'border-[#D5DFD9] bg-[#F8FAF8] text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]'
                    }`}
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${autoRotate ? 'animate-spin' : ''}`}
                      style={autoRotate ? { animationDuration: '6s' } : undefined}
                      aria-hidden="true"
                    />
                    <span className="hidden sm:inline">Rotate</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetTrigger((n) => n + 1)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-1 text-xs font-medium text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Reset view</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleToggleFullscreen()}
                    aria-label={isFullscreen ? 'Exit fullscreen' : 'Open fullscreen'}
                    title={isFullscreen ? 'Exit fullscreen (Esc)' : 'Fullscreen'}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#D5DFD9] bg-[#F8FAF8] px-2.5 py-1 text-xs font-medium text-[#171B1A] hover:border-[#087F70] dark:border-[#344139] dark:bg-[#111815] dark:text-[#F1F5F2] dark:hover:bg-[#222D27]"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span className="hidden sm:inline">
                      {isFullscreen ? 'Exit' : 'Fullscreen'}
                    </span>
                  </button>
                </div>
              </div>

              <div
                className={
                  isFullscreen
                    ? 'min-h-0 flex-1 w-full'
                    : 'h-[380px] w-full sm:h-[440px] lg:h-auto lg:min-h-0 lg:flex-1'
                }
              >
                <Suspense
                  fallback={
                    <div className="flex h-full w-full items-center justify-center text-xs text-[#434D48] dark:text-[#AAB7AE]">
                      Loading 3D canvas...
                    </div>
                  }
                >
                  {activeSim === 'vsepr' ? (
                    <VseprCanvas
                      entry={activeEntry}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                      showLonePairs={showLonePairs}
                      showBondAngles={showBondAngles}
                    />
                  ) : activeSim === 'hybridisation' ? (
                    <HybridisationCanvas
                      molecule={hybridMol}
                      step={step}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                      showHybrids={showHybrids}
                      showPOrbitals={showPOrbitals}
                      showSigma={showSigma}
                      showPi={showPi}
                    />
                  ) : activeSim === 'isomerism' ? (
                    <IsomerismCanvas
                      tab={isoTab}
                      twistDeg={twistDeg}
                      overlay={overlay}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : activeSim === 'coordination' ? (
                    <CoordinationCanvas
                      tab={coordTab}
                      geometrySpec={coordGeo}
                      isomerSpec={coordIso}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : activeSim === 'orbitals' ? (
                    <OrbitalsCanvas
                      orbital={orbitalSpec}
                      showNodalPlanes={showNodalPlanes}
                      showRadialNodes={showRadialNodes}
                      cutaway={cutaway}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : activeSim === 'ethane' ? (
                    <EthaneCanvas
                      dihedralDeg={dihedralDeg}
                      viewPreset={ethaneView}
                      viewTrigger={ethaneViewTrigger}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : activeSim === 'sn1sn2' ? (
                    <Sn1Sn2Canvas
                      mechanism={snMech}
                      sn1Mode={sn1Mode}
                      progress={snProgress}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : activeSim === 'mo' ? (
                    <MoCanvas
                      orbitalKind={moActiveLevel.kind}
                      antibonding={moActiveLevel.antibonding}
                      activeLabel={moActiveLevel.label}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : activeSim === 'daniell' ? (
                    <DaniellCanvas
                      extVoltageV={daniellExtV}
                      animPhase={daniellPhase}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : activeSim === 'hbond' ? (
                    <HBondCanvas
                      mode={hbondMode}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : activeSim === 'collision' ? (
                    <CollisionCanvas
                      tempK={colTempK}
                      moleculeCount={colCount}
                      catalystOn={colCatalyst}
                      playing={colPlaying}
                      speed={colSpeed}
                      counterResetTrigger={colResetTick}
                      onStatsChange={setColStats}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : activeSim === 'resonance' ? (
                    <ResonanceCanvas
                      moleculeId={resMolId}
                      stage={resStage}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : activeSim === 'dipole' ? (
                    <DipoleCanvas
                      moleculeId={dipMolId}
                      compareMode={dipCompare}
                      sumProgress={dipSum}
                      labStyle={labStyle}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : activeSim === 'cft' ? (
                    <CftCanvas
                      geometry={cftGeo}
                      orbitalId={cftOrbital}
                      ligandApproach={cftApproach}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : activeSim === 'benzene-sub' ? (
                    <BenzeneSubCanvas
                      reactionId={easReactionId}
                      step={easStep}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : activeSim === 'osmosis' ? (
                    <OsmosisCanvas
                      concentrationM={osmConcM}
                      tempK={osmTempK}
                      appliedPressureAtm={osmPressureAtm}
                      animPhase={osmPhase}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  ) : (
                    <LeChatelierCanvas
                      concentrations={lcConc}
                      pressureAtm={lcPressure}
                      tempK={lcTempK}
                      catalystOn={lcCatalyst}
                      animPhase={lcPhase}
                      isDark={isDark}
                      resetTrigger={resetTrigger}
                      autoRotate={autoRotate}
                    />
                  )}
                </Suspense>
              </div>

              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#D5DFD9] bg-white px-3.5 py-1.5 text-[11px] text-[#4A544F] dark:border-[#344139] dark:bg-[#19221E] dark:text-[#849188]">
                <span>Drag to rotate · Pinch or scroll to zoom</span>
                {activeSim === 'vsepr' ? (
                  activeEntry.lonePairs > 0 && showLonePairs && (
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="h-2.5 w-2.5 rounded-full bg-[#087F70]/45 dark:bg-[#20A889]/55"
                        aria-hidden="true"
                      />
                      <span>Lone pair</span>
                    </span>
                  )
                ) : activeSim === 'hybridisation' ? (
                  <div className="flex items-center gap-3">
                    {showSigma && step >= 2 && (
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#4E6E66] dark:bg-[#709188]" />
                        <span>σ bond</span>
                      </span>
                    )}
                    {showPi && step >= 3 && hybridMol.piCount > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#B86F52] dark:bg-[#C98367]" />
                        <span>π bond</span>
                      </span>
                    )}
                  </div>
                ) : activeSim === 'sn1sn2' ? (
                  <span className="font-medium text-[#087F70] dark:text-[#20A889]">
                    {snSpec.rateLaw}
                  </span>
                ) : null}
              </div>
            </div>

            {/* Desktop Side Panel */}
            <aside className="hidden min-h-0 overflow-y-auto rounded-xl border border-[#D5DFD9] bg-white p-3.5 lg:col-span-4 lg:block dark:border-[#344139] dark:bg-[#19221E]">
              {activeSim === 'vsepr'
                ? vseprControls
                : activeSim === 'hybridisation'
                  ? hybridControls
                  : activeSim === 'isomerism'
                    ? isomerismControls
                    : activeSim === 'coordination'
                      ? coordinationControls
                      : activeSim === 'orbitals'
                        ? orbitalControls
                        : activeSim === 'ethane'
                          ? ethaneControls
                          : activeSim === 'sn1sn2'
                            ? sn1Sn2Controls
                            : activeSim === 'mo'
                              ? moControls
                              : activeSim === 'daniell'
                                ? daniellControls
                                : activeSim === 'hbond'
                                  ? hbondControls
                                  : activeSim === 'collision'
                                    ? collisionControls
                                    : activeSim === 'resonance'
                                      ? resonanceControls
                                      : activeSim === 'dipole'
                                        ? dipoleControls
                                        : activeSim === 'cft'
                                          ? cftControls
                                          : activeSim === 'benzene-sub'
                                            ? benzeneSubControls
                                            : activeSim === 'osmosis'
                                              ? osmosisControls
                                              : leChatelierControls}
            </aside>

            {/* Mobile Clean Bottom Sheet */}
            <div className="rounded-xl border border-[#D5DFD9] bg-white lg:hidden dark:border-[#344139] dark:bg-[#19221E]">
              <button
                type="button"
                onClick={() => setMobileSheetOpen((open) => !open)}
                aria-expanded={mobileSheetOpen}
                className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left"
              >
                <div>
                  <p className="text-xs font-semibold text-[#171B1A] dark:text-[#F1F5F2]">
                    Controls &amp; NCERT info
                  </p>
                  <p className="text-[11px] text-[#434D48] dark:text-[#AAB7AE]">
                    {activeSim === 'vsepr'
                      ? `${activeEntry.example} · ${activeEntry.bondPairs} BP, ${activeEntry.lonePairs} LP · ${activeEntry.hybridisation}`
                      : activeSim === 'hybridisation'
                        ? `${hybridMol.formula} · ${hybridMol.hybridisation} · Step ${step + 1}/4`
                        : activeSim === 'isomerism'
                          ? isoTab === 'geometrical'
                            ? `Geometrical · cis/trans but-2-ene`
                            : `Optical · butan-2-ol ${overlay ? '(overlay)' : '(mirror)'}`
                          : activeSim === 'coordination'
                            ? coordTab === 'geometries'
                              ? `${coordGeo.formula} · ${coordGeo.hybridisation}`
                              : `${coordIso.formula}`
                            : activeSim === 'orbitals'
                              ? `${orbitalSpec.label} · n=${orbitalSpec.n}, l=${orbitalSpec.l}`
                              : activeSim === 'ethane'
                                ? `Ethane · ${Math.round(dihedralDeg)}° (${classifyEthaneConformation(dihedralDeg)})`
                                : activeSim === 'sn1sn2'
                                  ? `${snSpec.label} · ${snActiveStep.title} (${Math.round(snProgress)}%)`
                                  : activeSim === 'mo'
                                    ? `MOT · ${moMol.formula} (BO ${moState.bondOrder.toFixed(1)})`
                                    : activeSim === 'daniell'
                                      ? `Daniell · V_ext = ${daniellExtV.toFixed(2)} V`
                                      : activeSim === 'hbond'
                                        ? `H-Bonding · ${hbondSpec.shortLabel}`
                                        : activeSim === 'collision'
                                          ? `Collision · ${colStats.effective} eff.`
                                          : activeSim === 'resonance'
                                            ? `Resonance · ${resMol.name} (${resStage})`
                                            : dipCompare
                                              ? 'Dipole · NH₃ vs NF₃'
                                              : activeSim === 'dipole'
                                                ? `Dipole · ${dipMol.formula} (${dipMol.dipoleDebye} D)`
                                                : activeSim === 'cft'
                                                  ? `CFT · d${cftDCount} (${cftResult.magneticMomentBM.toFixed(2)} BM)`
                                                  : activeSim === 'benzene-sub'
                                                    ? `EAS · ${easRxn.shortLabel} (${easStep + 1}/3)`
                                                    : activeSim === 'osmosis'
                                                      ? `Osmosis · π = ${osmReadout.piAtm.toFixed(1)} atm`
                                                      : `Haber · ${lcShiftLabel}`}
                  </p>
                </div>
                {mobileSheetOpen ? (
                  <ChevronDown className="h-4 w-4 text-[#434D48] dark:text-[#AAB7AE]" />
                ) : (
                  <ChevronUp className="h-4 w-4 text-[#434D48] dark:text-[#AAB7AE]" />
                )}
              </button>
              {mobileSheetOpen && (
                <div className="border-t border-[#D5DFD9] p-4 dark:border-[#344139]">
                  {activeSim === 'vsepr'
                    ? vseprControls
                    : activeSim === 'hybridisation'
                      ? hybridControls
                      : activeSim === 'isomerism'
                        ? isomerismControls
                        : activeSim === 'coordination'
                          ? coordinationControls
                          : activeSim === 'orbitals'
                            ? orbitalControls
                            : activeSim === 'ethane'
                              ? ethaneControls
                              : activeSim === 'sn1sn2'
                                ? sn1Sn2Controls
                                : activeSim === 'mo'
                                  ? moControls
                                  : activeSim === 'daniell'
                                    ? daniellControls
                                    : activeSim === 'hbond'
                                      ? hbondControls
                                      : activeSim === 'collision'
                                        ? collisionControls
                                        : activeSim === 'resonance'
                                          ? resonanceControls
                                          : activeSim === 'dipole'
                                            ? dipoleControls
                                            : activeSim === 'cft'
                                              ? cftControls
                                              : activeSim === 'benzene-sub'
                                                ? benzeneSubControls
                                                : activeSim === 'osmosis'
                                                  ? osmosisControls
                                                  : leChatelierControls}
                </div>
              )}
            </div>
          </div>
        )}
          </>
        )}
      </div>
    </AppShell>
  )
}
