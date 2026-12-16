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
  {
    slug: 'work-energy-and-power',
    title: 'Work, Energy and Power',
    classLevel: '11',
    unit: 'Mechanics',
    items: [
      { id: 'ph-wep-1', tag: 'NCERT Solved 5.1', question: 'Find the angle between force F = (3i + 4j - 5k) N and displacement d = (5i + 4j + 3k) m, and the projection of F on d.', options: ['cos⁻¹(16/50), 16/√50 N', 'cos⁻¹(32/50), 32/√50 N', '60°, 25/√50 N', 'cos⁻¹(16/25), 16/√5 N'], answerIndex: 0 },
      { id: 'ph-wep-2', tag: 'NCERT Solved 5.2', question: 'A raindrop of mass 1 g falls from 1 km and hits the ground at 50 m/s (g = 10 m/s²). Work done by gravity and air resistance respectively:', options: ['+10 J, -8.75 J', '+10 J, -1.25 J', '-10 J, +8.75 J', '+100 J, -87.5 J'], answerIndex: 0 },
      { id: 'ph-wep-3', tag: 'NCERT Solved 5.3', question: 'A cyclist comes to a skidding stop in 10 m with opposing road force 200 N. Work done by road on cycle, and by cycle on road:', options: ['-2000 J, +2000 J', '+2000 J, -2000 J', '-2000 J, 0 J', '0 J, -2000 J'], answerIndex: 2 },
      { id: 'ph-wep-4', tag: 'NCERT Solved 5.4', question: 'A 50 g bullet at 200 m/s emerges from 2 cm plywood with 10% of its initial K.E. Emergent speed:', options: ['20 m/s', '20√10 m/s (≈ 63.2 m/s)', '100 m/s', '10√2 m/s (≈ 14.1 m/s)'], answerIndex: 1 },
      { id: 'ph-wep-5', tag: 'NCERT Solved 5.5', question: 'A woman pushes a trunk with 100 N for 10 m, then force reduces linearly to 50 N at 20 m. Constant friction is 50 N. Net work done over 20 m:', options: ['1750 J', '1000 J', '750 J', '500 J'], answerIndex: 2 },
      { id: 'ph-wep-6', tag: 'NCERT Solved 5.6', question: 'A 1 kg block at vi = 2 m/s enters a rough patch (x = 0.10 to 2.01 m) with Fr = -k/x (k = 0.5 J, ln 20.1 ≈ 3). Final K.E.:', options: ['0.5 J', '1.5 J', '2.0 J', '3.5 J'], answerIndex: 0 },
      { id: 'ph-wep-7', tag: 'NCERT Solved 5.7', question: 'A bob completes a vertical semi-circle (string slack at top C). Ratio of kinetic energies (KB / KC) at horizontal point B and top C:', options: ['5 : 1', '3 : 1', '2 : 1', '5 : 3'], answerIndex: 1 },
      { id: 'ph-wep-8', tag: 'NCERT Solved 5.8', question: 'A 1000 kg car at 5 m/s on a smooth road hits a spring (k = 6.25 × 10³ N/m). Maximum compression:', options: ['1.0 m', '2.0 m', '2.5 m', '4.0 m'], answerIndex: 1 },
      { id: 'ph-wep-9', tag: 'NCERT Solved 5.9', question: 'In the previous problem (1000 kg, 5 m/s, k = 6.25 × 10³ N/m), if µ = 0.5 and g = 10 m/s², maximum compression:', options: ['1.0 m', '1.35 m', '1.5 m', '2.0 m'], answerIndex: 1 },
      { id: 'ph-wep-10', tag: 'NCERT Solved 5.10', question: 'An 1800 kg elevator moves up at 2 m/s against 4000 N friction (g = 10 m/s²). Minimum motor power:', options: ['36,000 W (≈ 48 hp)', '44,000 W (≈ 59 hp)', '22,000 W (≈ 29.5 hp)', '40,000 W (≈ 53.6 hp)'], answerIndex: 1 },
      { id: 'ph-wep-11', tag: 'NCERT Solved 5.11', question: 'Fraction of a neutron’s K.E. lost in a head-on elastic collision with a stationary carbon nucleus (A = 12):', options: ['48/169 (≈ 28.4%)', '121/169 (≈ 71.6%)', '8/9 (≈ 88.9%)', '1/12 (≈ 8.3%)'], answerIndex: 0 },
      { id: 'ph-wep-12', tag: 'NCERT Solved 5.12', question: 'Two identical billiard balls hit a rigid wall at speed u (Ball 1 at 0°, Ball 2 at 30° to normal) and rebound elastically. Ratio of impulses:', options: ['1 : 1', '2 : 1', '2 : √3', '√3 : 2'], answerIndex: 2 },
      { id: 'ph-wep-13', tag: 'NCERT Unsolved 5.1', question: 'Sign of work done: (i) man lifting bucket, (ii) gravity on bucket, (iii) friction on sliding body, (iv) applied force on rough plane at uniform velocity, (v) air resistance on pendulum:', options: ['+, -, -, +, -', '+, -, -, 0, -', '-, +, -, +, -', '+, +, -, +, 0'], answerIndex: 0 },
      { id: 'ph-wep-14', tag: 'NCERT Unsolved 5.2', question: 'A 2 kg body at rest moves under 7 N horizontal force (µ = 0.1, g = 10 m/s²) for 10 s. Work by applied force, friction, and ΔK:', options: ['+875 J, -250 J, +625 J', '+700 J, -200 J, +500 J', '+875 J, +250 J, +1125 J', '+625 J, -250 J, +375 J'], answerIndex: 0 },
      { id: 'ph-wep-15', tag: 'NCERT Unsolved 5.3', question: 'If total mechanical energy E < potential energy U₀ in a region, the particle cannot be found there because:', options: ['Potential energy cannot be negative', 'Total energy E must always be zero', 'Kinetic energy K = E - U would be negative', 'Momentum becomes infinite'], answerIndex: 2 },
      { id: 'ph-wep-16', tag: 'NCERT Unsolved 5.4', question: 'For V(x) = ½kx² with k = 0.5 N/m and total energy 1 J, the turning-back amplitude xm is:', options: ['± 1 m', '± 2 m', '± 4 m', '± 0.5 m'], answerIndex: 1 },
      { id: 'ph-wep-17', tag: 'NCERT Unsolved 5.5', question: 'A rocket casing burns up due to friction; heat comes from ___ and work by gravity on a comet over a complete elliptical orbit is ___:', options: ['Atmosphere; Positive', 'Rocket itself (mechanical energy); Zero', 'Sun radiation; Negative', 'Rocket fuel only; Zero'], answerIndex: 1 },
      { id: 'ph-wep-18', tag: 'NCERT Unsolved 5.6', question: '(i) Conservative force does +ve work → P.E. ___; (ii) Work against friction → loss of ___ energy; (iii) Rate of change of total momentum ∝ ___ force:', options: ['decreases, kinetic, external', 'increases, potential, internal', 'decreases, potential, external', 'remains constant, kinetic, internal'], answerIndex: 0 },
      { id: 'ph-wep-19', tag: 'NCERT Unsolved 5.7', question: 'True/False: (i) In elastic collision, momentum & energy of each body conserved; (ii) Total energy always conserved; (iii) Closed loop work zero for every force; (iv) Inelastic collision final K < initial K:', options: ['False, False, False, True', 'True, False, False, True', 'False, True, False, False', 'True, True, False, True'], answerIndex: 0 },
      { id: 'ph-wep-20', tag: 'NCERT Unsolved 5.8', question: 'During the short contact time of an elastic collision of two billiard balls, is (1) total K.E. conserved, (2) total linear momentum conserved?', options: ['(1) Yes, (2) Yes', '(1) No (elastic P.E.), (2) Yes', '(1) Yes, (2) No', '(1) No, (2) No'], answerIndex: 1 },
      { id: 'ph-wep-21', tag: 'NCERT Unsolved 5.9', question: 'A body from rest undergoes 1D motion with constant acceleration. Power delivered at time t is proportional to:', options: ['t^(1/2)', 't', 't^(3/2)', 't²'], answerIndex: 1 },
      { id: 'ph-wep-22', tag: 'NCERT Unsolved 5.10', question: 'A body moves unidirectionally under constant power. Displacement in time t is proportional to:', options: ['t^(1/2)', 't', 't^(3/2)', 't²'], answerIndex: 2 },
      { id: 'ph-wep-23', tag: 'NCERT Unsolved 5.11', question: 'A body constrained along z-axis is subject to F = (-i + 2j + 3k) N. Work done in moving 4 m along z-axis:', options: ['4 J', '8 J', '12 J', '24 J'], answerIndex: 2 },
      { id: 'ph-wep-24', tag: 'NCERT Unsolved 5.12', question: 'Electron (K = 10 keV) and proton (K = 100 keV), mp/me = 1800. Which is faster and speed ratio ve/vp:', options: ['Electron, 6√5 : 1 (≈ 13.4 : 1)', 'Proton, 6√5 : 1', 'Electron, 180 : 1', 'Proton, 18 : 1'], answerIndex: 0 },
      { id: 'ph-wep-25', tag: 'NCERT Unsolved 5.13', question: 'A raindrop (m ≈ 3.35 × 10⁻⁵ kg) falls 500 m, reaching terminal speed at 250 m (g = 10 m/s²). Work by gravity in first half & second half:', options: ['0.084 J, 0.084 J', '0.084 J, 0 J', '0.168 J, 0.084 J', '0.042 J, 0.042 J'], answerIndex: 0 },
      { id: 'ph-wep-26', tag: 'NCERT Unsolved 5.14', question: 'A gas molecule hits a wall at 200 m/s (30° to normal) and rebounds with same speed. Momentum & elasticity:', options: ['Momentum conserved (molecule + wall); Elastic', 'Momentum not conserved; Inelastic', 'Momentum conserved; Inelastic', 'Momentum not conserved; Elastic'], answerIndex: 0 },
      { id: 'ph-wep-27', tag: 'NCERT Unsolved 5.15', question: 'A pump lifts 30,000 kg water to 40 m in 15 min (900 s) at 30% efficiency (g = 10 m/s²). Electric power consumed:', options: ['13.33 kW', '44.44 kW', '4.0 kW', '30.0 kW'], answerIndex: 1 },
      { id: 'ph-wep-28', tag: 'NCERT Unsolved 5.16', question: 'Two identical ball bearings in contact are hit head-on elastically by a third identical ball at speed V. Final velocities:', options: ['All three move at V/3', 'First stops; other two move at V/2', 'First and middle stop; end ball moves at V', 'First rebounds with -V; others at rest'], answerIndex: 2 },
      { id: 'ph-wep-29', tag: 'NCERT Unsolved 5.17', question: 'Pendulum bob A released from 30° hits identical bob B at rest on a table elastically. How high does bob A rise after collision?', options: ['Rises to 30°', 'Rises to 15°', 'Does not rise at all (comes to rest)', 'Rises to 60°'], answerIndex: 2 },
      { id: 'ph-wep-30', tag: 'NCERT Unsolved 5.18', question: 'A pendulum bob (L = 1.5 m) released from horizontal loses 10% energy to air resistance (g = 10 m/s²). Speed at lowest point:', options: ['3√3 m/s (≈ 5.2 m/s)', '√30 m/s (≈ 5.48 m/s)', '3 m/s', '√15 m/s (≈ 3.87 m/s)'], answerIndex: 0 },
      { id: 'ph-wep-31', tag: 'NCERT Unsolved 5.19', question: 'A 300 kg trolley with 25 kg sandbag moves at 27 km/h (7.5 m/s) on frictionless track. Sand leaks at 0.05 kg/s. Speed after bag empties:', options: ['8.125 m/s', '7.5 m/s (27 km/h)', '6.875 m/s', '0 m/s'], answerIndex: 1 },
      { id: 'ph-wep-32', tag: 'NCERT Unsolved 5.20', question: 'A 0.5 kg body moves with v = a x^(3/2) where a = 5 m^(-1/2)s⁻¹. Work done by net force from x = 0 to x = 2 m:', options: ['25 J', '50 J', '100 J', '200 J'], answerIndex: 1 },
      { id: 'ph-wep-33', tag: 'NCERT Unsolved 5.21', question: 'Windmill blades sweep A = 30 m², wind v = 10 m/s, ρ = 1.2 kg/m³, 25% efficiency. Electrical power produced:', options: ['18.0 kW', '4.5 kW', '9.0 kW', '3.6 kW'], answerIndex: 1 },
      { id: 'ph-wep-34', tag: 'NCERT Unsolved 5.22', question: 'Dieter lifts 10 kg by 0.5 m, 1000 times (g = 10 m/s²). Fat supplies 4 × 10⁷ J/kg at 20% efficiency. Fat used:', options: ['6.25 g', '12.5 g', '25.0 g', '1.25 g'], answerIndex: 0 },
      { id: 'ph-wep-35', tag: 'NCERT Unsolved 5.23', question: 'Family uses 8 kW. Solar power is 200 W/m² at 20% conversion efficiency. Area needed:', options: ['40 m²', '100 m²', '200 m²', '400 m²'], answerIndex: 2 },
    ],
  },
]
