export type NerveTab = 'neuron' | 'membrane' | 'impulse' | 'synapse'

export interface NerveStage {
  id: string
  shortLabel: string
  title: string
  summary: string
  voltageMv: number
  progress: number // 0..1 for voltage graph dot
}

export interface NervePartInfo {
  id: string
  name: string
  category: string
  ncertNote: string
  pyq?: { year: string; prompt: string; answer: string }
}

export const NERVE_TABS: { id: NerveTab; label: string; subtitle: string; stages: NerveStage[] }[] = [
  {
    id: 'neuron',
    label: 'Neuron',
    subtitle: 'Multipolar neuron · dendrites to axon terminal',
    stages: [
      {
        id: 'n-full',
        shortLabel: 'Overview',
        title: 'Structure of a myelinated neuron',
        summary: 'Dendrites receive signals into the cell body (cyton); the axon conducts impulses across myelin segments and nodes of Ranvier to synaptic knobs.',
        voltageMv: -70,
        progress: 0.08,
      },
      {
        id: 'n-myelin',
        shortLabel: 'Myelin',
        title: 'Schwann cells & Nodes of Ranvier',
        summary: 'Schwann cells wrap the axon in insulating myelin, leaving gaps called Nodes of Ranvier for rapid saltatory conduction.',
        voltageMv: -70,
        progress: 0.12,
      },
    ],
  },
  {
    id: 'membrane',
    label: 'Membrane',
    subtitle: 'Na⁺/K⁺ pump (3 out / 2 in) & ion channels',
    stages: [
      {
        id: 'm-rest',
        shortLabel: 'Resting',
        title: 'Resting potential (−70 mV)',
        summary: 'The Na⁺/K⁺ pump moves 3 Na⁺ out for every 2 K⁺ in using ATP. The membrane stays polarised (negative inside, positive outside).',
        voltageMv: -70,
        progress: 0.08,
      },
      {
        id: 'm-thresh',
        shortLabel: 'Threshold',
        title: 'Stimulus hits threshold (−55 mV)',
        summary: 'At the stimulated site, voltage-gated Na⁺ channels begin opening, increasing Na⁺ permeability.',
        voltageMv: -55,
        progress: 0.24,
      },
      {
        id: 'm-depol',
        shortLabel: 'Depolarise',
        title: 'Depolarisation (+30 mV)',
        summary: 'Rapid influx of Na⁺ reverses membrane polarity so the inner surface becomes positively charged.',
        voltageMv: 30,
        progress: 0.42,
      },
      {
        id: 'm-repol',
        shortLabel: 'Repolarise',
        title: 'Repolarisation (−70 mV)',
        summary: 'Na⁺ channels close while K⁺ channels open; K⁺ diffuses rapidly outward restoring negative charge inside.',
        voltageMv: -70,
        progress: 0.68,
      },
      {
        id: 'm-restore',
        shortLabel: 'Restore',
        title: 'Na⁺/K⁺ pump restores gradients',
        summary: 'Active transport (3 Na⁺ out, 2 K⁺ in) returns resting ionic concentrations across the axolemma.',
        voltageMv: -70,
        progress: 0.9,
      },
    ],
  },
  {
    id: 'impulse',
    label: 'Impulse',
    subtitle: 'Myelinated (saltatory) vs non-myelinated speed',
    stages: [
      {
        id: 'i-start',
        shortLabel: 'Trigger',
        title: 'Action potential begins at axon hillock',
        summary: 'Both axons fire an identical action potential; watch the myelinated impulse leap node-to-node far ahead.',
        voltageMv: 30,
        progress: 0.42,
      },
      {
        id: 'i-mid',
        shortLabel: 'Propagate',
        title: 'Saltatory vs continuous conduction',
        summary: 'Top (myelinated) jumps between Nodes of Ranvier (fast); bottom (non-myelinated) depolarises every patch (slower).',
        voltageMv: 10,
        progress: 0.56,
      },
      {
        id: 'i-end',
        shortLabel: 'Terminal',
        title: 'Arrival at synaptic knob',
        summary: 'The myelinated signal reaches the axon terminal first, ready to trigger synaptic transmission.',
        voltageMv: -70,
        progress: 0.85,
      },
    ],
  },
  {
    id: 'synapse',
    label: 'Synapse',
    subtitle: 'Ca²⁺ entry → neurotransmitter → post-synaptic neuron',
    stages: [
      {
        id: 's-arrive',
        shortLabel: 'Arrival',
        title: 'Impulse reaches synaptic knob',
        summary: 'Depolarisation sweeps into the pre-synaptic axon terminal facing the narrow synaptic cleft.',
        voltageMv: 30,
        progress: 0.42,
      },
      {
        id: 's-ca',
        shortLabel: 'Ca²⁺ In',
        title: 'Ca²⁺ enters the knob',
        summary: 'Voltage-gated calcium channels open, allowing Ca²⁺ ions from outside to enter the axon terminal.',
        voltageMv: 20,
        progress: 0.5,
      },
      {
        id: 's-release',
        shortLabel: 'Release',
        title: 'Vesicles release neurotransmitter',
        summary: 'Synaptic vesicles fuse with the pre-synaptic membrane, releasing neurotransmitter (e.g. acetylcholine) into the cleft.',
        voltageMv: -20,
        progress: 0.62,
      },
      {
        id: 's-bind',
        shortLabel: 'Receptors',
        title: 'Binds post-synaptic receptors',
        summary: 'Neurotransmitter binds specific receptors on the next neuron’s membrane, opening ion channels.',
        voltageMv: -55,
        progress: 0.76,
      },
      {
        id: 's-fire',
        shortLabel: 'New Wave',
        title: 'New potential in next neuron',
        summary: 'Ion entry creates an excitatory (or inhibitory) potential that can launch the next nerve impulse.',
        voltageMv: 30,
        progress: 0.9,
      },
    ],
  },
]

export const NERVE_PARTS: Record<string, NervePartInfo> = {
  dendrite: {
    id: 'dendrite',
    name: 'Dendrites',
    category: 'Neuron Structure',
    ncertNote:
      'Short branched fibres projecting out of the cell body containing Nissl’s granules.\nThey receive signals and transmit impulses toward the cell body (cyton).',
  },
  cyton: {
    id: 'cyton',
    name: 'Cell Body (Cyton)',
    category: 'Neuron Structure',
    ncertNote:
      'Contains the nucleus, cytoplasm with typical cell organelles, and granular bodies called Nissl’s granules.\nIntegrates incoming signals before triggering an axon impulse.',
    pyq: {
      year: 'NEET 2018',
      prompt: 'Nissl’s bodies are mainly composed of?',
      answer: 'Free ribosomes and RER (protein synthesis).',
    },
  },
  myelin: {
    id: 'myelin',
    name: 'Myelin Sheath',
    category: 'Insulation',
    ncertNote:
      'Formed by Schwann cells around myelinated axons in the peripheral nervous system.\nInsulates the axon so impulses jump rapidly from node to node (saltatory conduction).',
    pyq: {
      year: 'NEET 2017',
      prompt: 'Myelin sheath in the PNS is produced by?',
      answer: 'Schwann cells.',
    },
  },
  node: {
    id: 'node',
    name: 'Node of Ranvier',
    category: 'Axon Gap',
    ncertNote:
      'Unmyelinated gaps between two adjacent Schwann cells where voltage-gated Na⁺/K⁺ channels are concentrated.\nAllows fast saltatory conduction of nerve impulses.',
  },
  pump: {
    id: 'pump',
    name: 'Na⁺/K⁺ ATPase Pump',
    category: 'Active Transport',
    ncertNote:
      'Maintains the resting membrane potential (−70 mV) by actively transporting 3 Na⁺ ions outward for every 2 K⁺ ions inward.\nRequires ATP energy continuously.',
    pyq: {
      year: 'NEET 2020',
      prompt: 'The sodium-potassium pump transports across the axonal membrane?',
      answer: '3 Na⁺ outwards for 2 K⁺ into the cell.',
    },
  },
  naChannel: {
    id: 'naChannel',
    name: 'Na⁺ Voltage-Gated Channel',
    category: 'Ion Channel',
    ncertNote:
      'Opens rapidly when threshold (−55 mV) is reached, allowing Na⁺ influx.\nCauses rapid depolarisation to roughly +30 mV inside the axon.',
    pyq: {
      year: 'NEET 2022',
      prompt: 'Depolarisation of axonal membrane is caused by rapid?',
      answer: 'Influx of Na⁺ ions.',
    },
  },
  kChannel: {
    id: 'kChannel',
    name: 'K⁺ Voltage-Gated Channel',
    category: 'Ion Channel',
    ncertNote:
      'Opens slightly after Na⁺ channels close during an action potential.\nK⁺ diffuses outward, repolarising the membrane back toward −70 mV.',
  },
  synapse: {
    id: 'synapse',
    name: 'Chemical Synapse & Vesicles',
    category: 'Transmission',
    ncertNote:
      'Ca²⁺ entry triggers synaptic vesicles to release neurotransmitter into the synaptic cleft.\nNeurotransmitter binds receptors on the post-synaptic membrane to generate a new potential.',
    pyq: {
      year: 'NEET 2021',
      prompt: 'Receptor sites for neurotransmitters are present on?',
      answer: 'Post-synaptic membrane.',
    },
  },
}

export const NERVE_NOTE = 'NCERT Class 11 Biology Ch. 21 · Neural Control & Coordination'
