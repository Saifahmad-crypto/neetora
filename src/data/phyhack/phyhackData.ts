export interface PhyHackItem {
  id: string
  question: string
  options: [string, string, string, string]
  answerIndex: number
  tag?: string
}

export interface PhyHackChapter {
  slug: string
  title: string
  classLevel: '11' | '12'
  unit: string
  items: PhyHackItem[]
}

export const PHYHACK_CHAPTERS: PhyHackChapter[] = [
  {
    slug: 'alternating-current',
    title: 'Alternating Current',
    classLevel: '12',
    unit: 'Electromagnetic Induction & AC',
    items: [
      { id: 'ph-ac-1a', tag: 'NCERT Solved 7.1', question: 'A 100 W bulb operates at 200 V AC. Find its resistance.', options: ['200 Ω', '400 Ω', '100 Ω', '800 Ω'], answerIndex: 1 },
      { id: 'ph-ac-1b', tag: 'NCERT Solved 7.1', question: 'Find the peak voltage of supply and rms current through the 100 W, 200 V AC bulb.', options: ['200 V, 1 A', '100√2 V, 2 A', '400 V, 0.25 A', '200√2 V, 0.5 A'], answerIndex: 3 },
      { id: 'ph-ac-2a', tag: 'NCERT Solved 7.2', question: 'A pure 50 mH inductor is connected to a 100 V AC source at 200 rad/s. Find its reactance.', options: ['5 Ω', '20 Ω', '10 Ω', '100 Ω'], answerIndex: 2 },
      { id: 'ph-ac-2b', tag: 'NCERT Solved 7.2', question: 'Find the rms current in the 50 mH inductor circuit connected to 100 V AC at 200 rad/s.', options: ['10 A', '5 A', '20 A', '2 A'], answerIndex: 0 },
      { id: 'ph-ac-3a', tag: 'NCERT Solved 7.3', question: 'A lamp and capacitor are in series with a DC source. After charging, the lamp:', options: ['Glows brightly', 'Does not glow', 'Glows periodically', 'Glows dimly'], answerIndex: 1 },
      { id: 'ph-ac-3b', tag: 'NCERT Solved 7.3', question: 'For the lamp and capacitor in series on AC, reducing capacitance at fixed voltage and frequency makes the lamp:', options: ['Brighter', 'Dimmer', 'Uncharged', 'First brighter then dimmer'], answerIndex: 1 },
      { id: 'ph-ac-4a', tag: 'NCERT Solved 7.4', question: 'A 50 µF capacitor is connected to a 200 V AC source at 200 rad/s. Find its reactance.', options: ['50 Ω', '200 Ω', '10 Ω', '100 Ω'], answerIndex: 3 },
      { id: 'ph-ac-4b', tag: 'NCERT Solved 7.4', question: 'Find the rms current through the 50 µF capacitor on 200 V AC at 200 rad/s.', options: ['2 A', '4 A', '1 A', '0.5 A'], answerIndex: 0 },
      { id: 'ph-ac-4c', tag: 'NCERT Solved 7.4', question: 'If frequency doubles at fixed rms voltage, find the new reactance and rms current for the 50 µF capacitor.', options: ['200 Ω, 1 A', '50 Ω, 4 A', '100 Ω, 4 A', '50 Ω, 1 A'], answerIndex: 1 },
      { id: 'ph-ac-5', tag: 'NCERT Solved 7.5', question: 'A bulb and an ideal inductor are in series on AC. An iron core is inserted into the coil. The brightness:', options: ['Increases as L decreases', 'Decreases as reactance increases', 'Unchanged', 'Increases as current increases'], answerIndex: 1 },
      { id: 'ph-ac-6a', tag: 'NCERT Solved 7.6', question: 'A 30 Ω resistor and 125 µF capacitor are in series on a 100 V AC source at 200 rad/s. Find rms current.', options: ['1 A', '4 A', '2 A', '5 A'], answerIndex: 2 },
      { id: 'ph-ac-6b', tag: 'NCERT Solved 7.6', question: 'Find the rms voltages across the 30 Ω resistor and 125 µF capacitor, respectively.', options: ['60 V, 80 V', '80 V, 60 V', '30 V, 40 V', '100 V, 100 V'], answerIndex: 0 },
      { id: 'ph-ac-7a', tag: 'NCERT Solved 7.7', question: 'At fixed transmitted power and voltage, reducing power factor causes:', options: ['Current and loss decrease', 'Current and loss increase', 'Current increases, loss decreases', 'Loss unchanged'], answerIndex: 1 },
      { id: 'ph-ac-7b', tag: 'NCERT Solved 7.7', question: 'Which component can compensate inductive reactance to improve power factor?', options: ['Inductor', 'Resistor', 'Capacitor', 'Diode'], answerIndex: 2 },
      { id: 'ph-ac-8a', tag: 'NCERT Solved 7.8', question: 'A series LCR circuit has R = 30 Ω, L = 0.3 H, C = 250 µF with peak voltage 100√2 V at 200 rad/s. Find impedance.', options: ['50 Ω', '30 Ω', '40 Ω', '70 Ω'], answerIndex: 0 },
      { id: 'ph-ac-8b', tag: 'NCERT Solved 7.8', question: 'In this series LCR circuit (R = 30 Ω, XL = 60 Ω, XC = 20 Ω), the current:', options: ['Leads voltage by 53°', 'Lags by 37°', 'In phase', 'Lags by about 53°'], answerIndex: 3 },
      { id: 'ph-ac-8c', tag: 'NCERT Solved 7.8', question: 'Find average power dissipated and power factor in this series LCR circuit.', options: ['200 W, 0.8', '120 W, 0.6', '60 W, 0.6', '240 W, 1'], answerIndex: 1 },
      { id: 'ph-ac-9a', tag: 'NCERT Solved 7.9', question: 'A series LCR circuit has R = 20 Ω, L = 0.1 H, C = 1000 µF and a variable-frequency 100 V AC source. Find resonant angular frequency.', options: ['100 rad/s', '10 rad/s', '200 rad/s', '50 rad/s'], answerIndex: 0 },
      { id: 'ph-ac-9b', tag: 'NCERT Solved 7.9', question: 'Find impedance at resonance for R = 20 Ω, L = 0.1 H, C = 1000 µF.', options: ['10 Ω', '0 Ω', '40 Ω', '20 Ω'], answerIndex: 3 },
      { id: 'ph-ac-9c', tag: 'NCERT Solved 7.9', question: 'Find rms current at resonance (V = 100 V, R = 20 Ω).', options: ['2 A', '5 A', '10 A', '20 A'], answerIndex: 1 },
      { id: 'ph-ac-9d', tag: 'NCERT Solved 7.9', question: 'Find average power dissipated at resonant condition (V = 100 V, R = 20 Ω).', options: ['100 W', '250 W', '500 W', '200 W'], answerIndex: 2 },
      { id: 'ph-ac-10', tag: 'NCERT Solved 7.10', question: 'Which AC circuit principle is used in a resonant metal detector?', options: ['Joule heating', 'Resonance', 'Wattless current', 'Rectification'], answerIndex: 2 },
      { id: 'ph-ac-11a', tag: 'NCERT Unsolved 7.1', question: 'A 100 Ω resistor is connected to a 200 V, 50 Hz AC supply. Find rms current.', options: ['1 A', '4 A', '2 A', '0.5 A'], answerIndex: 2 },
      { id: 'ph-ac-11b', tag: 'NCERT Unsolved 7.1', question: 'Find average power consumed over a complete cycle (200 V, 100 Ω).', options: ['400 W', '200 W', '100 W', '800 W'], answerIndex: 0 },
      { id: 'ph-ac-12a', tag: 'NCERT Unsolved 7.2', question: 'The peak voltage of a sinusoidal supply is 200√2 V. Find rms voltage.', options: ['100 V', '400 V', '200√2 V', '200 V'], answerIndex: 3 },
      { id: 'ph-ac-12b', tag: 'NCERT Unsolved 7.2', question: 'The rms current is 10 A. Find the peak current for sinusoidal AC.', options: ['5√2 A', '10√2 A', '20 A', '10 A'], answerIndex: 1 },
      { id: 'ph-ac-13', tag: 'NCERT Unsolved 7.3', question: 'A pure 100 mH inductor is connected to 200 V AC at 200 rad/s. Find rms current.', options: ['10 A', '20 A', '5 A', '2 A'], answerIndex: 0 },
      { id: 'ph-ac-14', tag: 'NCERT Unsolved 7.4', question: 'A 100 µF capacitor is connected to 100 V AC at 200 rad/s. Find rms current.', options: ['0.5 A', '4 A', '1 A', '2 A'], answerIndex: 3 },
      { id: 'ph-ac-15', tag: 'NCERT Unsolved 7.5', question: 'Find average powers absorbed by a pure inductor and a pure capacitor over a full AC cycle, respectively.', options: ['Non zero, Non zero', 'Zero, Zero', 'Non zero, Zero', 'Zero, Non zero'], answerIndex: 1 },
      { id: 'ph-ac-16', tag: 'NCERT Unsolved 7.6', question: 'A charged 1000 µF capacitor is connected to an ideal 100 mH inductor. Find the angular frequency of free oscillations.', options: ['100 rad/s', '1000 rad/s', '316 rad/s', '10 rad/s'], answerIndex: 0 },
      { id: 'ph-ac-17', tag: 'NCERT Unsolved 7.7', question: 'A series LCR circuit with R = 20 Ω, L = 1 H, C = 100 µF is connected to a variable-frequency 200 V AC source. Find average power at resonance.', options: ['1000 W', '200 W', '4000 W', '2000 W'], answerIndex: 3 },
      { id: 'ph-ac-18a', tag: 'NCERT Unsolved 7.8', question: 'A series LCR circuit has L = 0.5 H, C = 200 µF, R = 20 Ω and a variable-frequency 100 V AC source. Find resonant angular frequency.', options: ['100 rad/s', '200 rad/s', '50 rad/s', '10 rad/s'], answerIndex: 0 },
      { id: 'ph-ac-18b', tag: 'NCERT Unsolved 7.8', question: 'Find impedance and peak current at resonance (Vrms = 100 V, R = 20 Ω).', options: ['50 Ω, 5 A', '20 Ω, 5√2 A', '0 Ω, 10 A', '100 Ω, 10√2 A'], answerIndex: 1 },
      { id: 'ph-ac-18c', tag: 'NCERT Unsolved 7.8', question: 'Find rms voltages across R, L and C, respectively, at resonance (L = 0.5 H, C = 200 µF, R = 20 Ω, V = 100 V).', options: ['100 V, 50 V, 50 V', '100 V, 100 V, 100 V', '100 V, 250 V, 0 V', '100 V, 250 V, 250 V'], answerIndex: 3 },
      { id: 'ph-ac-18d', tag: 'NCERT Unsolved 7.8', question: 'Find resultant rms voltage across the LC combination at resonance.', options: ['0 V', '250 V', '500 V', '100 V'], answerIndex: 0 },
    ],
  },
]
