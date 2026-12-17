export interface PracticeSheetItem {
  id: string
  question: string
  options: [string, string, string, string]
  /** Optional: 0-based index when answer key is available */
  answerIndex?: number
  diagramSvg?: string
}

export interface PracticeSheet {
  slug: string
  title: string
  subject: 'Physics' | 'Chemistry' | 'Biology'
  source: string
  items: PracticeSheetItem[]
}

export const PRACTICE_SHEETS: PracticeSheet[] = [
  {
    slug: 'bat-capacitor',
    title: 'Capacitor — B.A.T. Test Sheet',
    subject: 'Physics',
    source: 'Baseline Assessment Test',
    items: [
      { id: 'bat-cap-1', question: 'A parallel-plate capacitor with air has capacitance 15 pF. If plate separation is halved and filled with dielectric K = 4, new capacitance:', options: ['30 pF', '60 pF', '120 pF', '240 pF'], answerIndex: 2 },
      { id: 'bat-cap-2', question: 'Three capacitors 10 pF, 20 pF, 30 pF are in parallel across 200 V. Total Ceq and charge on 20 pF:', options: ['Ceq = 60 pF; Q₂ = 4.0×10⁻⁹ C', 'Ceq = 5.45 pF; Q₂ = 1.09×10⁻⁹ C', 'Ceq = 60 pF; Q₂ = 2.0×10⁻⁹ C', 'Ceq = 60 pF; Q₂ = 6.0×10⁻⁹ C'], answerIndex: 0 },
      { id: 'bat-cap-3', question: 'A 500 pF capacitor charged by 100 V DC is disconnected and connected across an uncharged 500 pF capacitor. Energy lost:', options: ['2.50×10⁻⁶ J', '1.25×10⁻⁶ J', '0.625×10⁻⁶ J', 'Zero'], answerIndex: 1 },
      { id: 'bat-cap-4', question: 'Three 12 µF capacitors: one in series with a parallel pair of two 12 µF capacitors between A and B. Equivalent capacitance:', options: ['4 µF', '8 µF', '24 µF', '36 µF'], answerIndex: 1 },
      { id: 'bat-cap-5', question: 'Four 30 µF capacitors: three in series forming a loop, fourth in parallel across the EMF source. Equivalent capacitance:', options: ['7.5 µF', '30 µF', '40 µF', '50 µF'], answerIndex: 2 },
      { id: 'bat-cap-6', question: 'Parallel plate capacitor charged & disconnected, then plates moved apart: (A) Q same, (B) U decreases, (C) C decreases, (D) Q/V same, (E) QV increases:', options: ['B, D, and E only', 'A, B, and C only', 'A, B, and E only', 'A, C, and E only'], answerIndex: 3 },
      { id: 'bat-cap-7', question: 'A 20 pF capacitor is connected to a 40 V battery. Electrostatic energy stored in nJ:', options: ['8', '16', '32', '0.8'], answerIndex: 1 },
      { id: 'bat-cap-8', question: 'Steady-state current drawn from 15 V battery (2 Ω series, parallel 4 Ω and 3 Ω, plus 8 µF capacitor branch):', options: ['1.5 A', '3 A', '5 A', '2 A'], answerIndex: 2 },
      { id: 'bat-cap-9', question: 'Capacitance with air is 8 µF; with dielectric it becomes 48 µF. Permittivity of medium (ε₀ = 8.85×10⁻¹²):', options: ['0.531×10⁻¹⁰ C²N⁻¹m⁻²', '6.00 C²N⁻¹m⁻²', '0.531×10⁻¹³ C²N⁻¹m⁻²', '1.47×10⁻¹² C²N⁻¹m⁻²'], answerIndex: 0 },
      { id: 'bat-cap-10', question: 'Parallel plate capacitor (area A, separation d) has slab of thickness d/2 and K = 3 inserted. Ratio of new to original capacitance:', options: ['3 : 2', '2 : 3', '4 : 3', '5 : 2'], answerIndex: 0 },
      { id: 'bat-cap-11', question: 'Non-polar molecules are the molecules that:', options: ['possess permanent electric dipole moment', 'have zero permanent dipole moment as +ve/-ve centres coincide', 'acquire dipole moment only in magnetic field', 'acquire dipole moment when magnetic field is absent'], answerIndex: 1 },
      { id: 'bat-cap-12', question: 'A 600 pF capacitor charged by 100 V is disconnected and connected in parallel to uncharged 600 pF. Total energy stored:', options: ['3.0×10⁻⁶ J', '1.5×10⁻⁶ J', '0.75×10⁻⁶ J', '4.5×10⁻⁶ J'], answerIndex: 1 },
      { id: 'bat-cap-14', question: 'Isolated parallel plate capacitor (Q constant): separation doubled, area halved. Electrostatic force between plates:', options: ['remain unchanged', 'be halved', 'be doubled', 'become four times'], answerIndex: 2 },
      { id: 'bat-cap-15', question: 'C₁ = 2 µF charged to V, disconnected, connected in parallel with uncharged C₂ = 6 µF. Percentage energy loss:', options: ['25%', '50%', '75%', '80%'], answerIndex: 2 },
      { id: 'bat-cap-16', question: 'When a dielectric slab is inserted between plates of an isolated charged capacitor, energy stored and electric field:', options: ['both increase', 'both decrease', 'energy decreases, E increases', 'energy increases, E decreases'], answerIndex: 1 },
      { id: 'bat-cap-22', question: 'Electric field E between plates of air-filled capacitor (+Q, -Q), volume V. Total electrostatic energy stored:', options: ['½ ε₀E²', 'ε₀Q²E', '½ ε₀E²V', 'EQV'], answerIndex: 2 },
      { id: 'bat-cap-23', question: 'Two conductors carry +80 µC and -80 µC with C = 5 µF. If charges become +160 µC and -160 µC, capacitance will:', options: ['become twice', 'become half', 'remain constant', 'become four times'], answerIndex: 2 },
      { id: 'bat-cap-24', question: 'Capacitor (A, d) charged to V, disconnected, plates pulled to 2d. Work done in pulling plates apart:', options: ['ε₀AV²/(2d)', 'ε₀AV²/d', '2ε₀AV²/d', '0'], answerIndex: 0 },
      { id: 'bat-cap-32', question: 'A capacitor of capacitance C is charged to potential V. Electric flux through a closed surface enclosing the capacitor:', options: ['CV/ε₀', '2CV/ε₀', 'CV/(2ε₀)', 'zero'], answerIndex: 3 },
      { id: 'bat-cap-33', question: 'Two capacitors each of C and breakdown voltage V joined in series. Capacitance and breakdown voltage:', options: ['2C and 2V', 'C/2 and V/2', '2C and V/2', 'C/2 and 2V'], answerIndex: 3 },
      { id: 'bat-cap-35', question: 'Three 6 µF capacitors are available. Minimum and maximum capacitances obtainable:', options: ['6 µF, 18 µF', '3 µF, 12 µF', '2 µF, 12 µF', '2 µF, 18 µF'], answerIndex: 3 },
      { id: 'bat-cap-39', question: 'A 100 pF capacitor charged to 24 V is connected to uncharged 20 pF capacitor. New potential difference:', options: ['20 V', '24 V', '12 V', '18 V'], answerIndex: 0 },
      { id: 'bat-cap-42', question: 'A charge of 20 µC is placed on positive plate of isolated 10 µF capacitor. Potential difference developed:', options: ['1 V', '2 V', '0.5 V', '4 V'], answerIndex: 0 },
      { id: 'bat-cap-43', question: '4.0 µF and 6.0 µF in series with 20 V battery. Energy supplied by battery:', options: ['480 µJ', '960 µJ', '1920 µJ', '2400 µJ'], answerIndex: 1 },
      { id: 'bat-cap-45', question: 'Two capacitors each of C and breakdown voltage V joined in parallel. Capacitance and breakdown voltage:', options: ['2C and 2V', 'C and 2V', '2C and V', 'C and V'], answerIndex: 2 },
      { id: 'bat-cap-47', question: 'Three 12 pF capacitors in series across 180 V DC. Ceq and voltage across each:', options: ['4 pF; 60 V', '36 pF; 180 V', '4 pF; 180 V', '12 pF; 60 V'], answerIndex: 0 },
      { id: 'bat-cap-48', question: 'Air capacitor: A = 10⁻² m², d = 8.854 mm, V = 200 V. Capacitance and charge:', options: ['10 pF; 2.0×10⁻⁹ C', '20 pF; 4.0×10⁻⁹ C', '5 pF; 1.0×10⁻⁹ C', '10 pF; 1.0×10⁻⁹ C'], answerIndex: 0 },
      { id: 'bat-cap-49', question: 'Dielectric (K = 5) inserted into capacitor (C₀ = 10 pF, Q₀ = 2 nC, V₀ = 200 V) after disconnecting supply. New Q, C, V:', options: ['10 nC; 50 pF; 200 V', '2 nC; 50 pF; 40 V', '2 nC; 10 pF; 40 V', '0.4 nC; 50 pF; 40 V'], answerIndex: 1 },
      { id: 'bat-cap-50', question: 'Effective capacitances of two capacitors in series and parallel are 2 µF and 9 µF. Individual capacitances:', options: ['5 µF, 4 µF', '6 µF, 3 µF', '7 µF, 2 µF', '8 µF, 1 µF'], answerIndex: 1 },
    ],
  },
  {
    slug: 'bat-current-electricity',
    title: 'Current Electricity — B.A.T. Test Sheet',
    subject: 'Physics',
    source: 'Baseline Assessment Test',
    items: [
      { id: 'bat-ce-2', question: 'When key K is open, voltmeter reads 10.0 V and ammeter 0 A. When closed, voltmeter reads 6.0 V and ammeter 2.0 A. Internal resistance r and external R:', options: ['2.0 Ω, 3.0 Ω', '3.0 Ω, 2.0 Ω', '4.0 Ω, 1.5 Ω', '1.0 Ω, 5.0 Ω'], answerIndex: 0 },
      { id: 'bat-ce-4', question: 'A battery supplies 0.9 A through 2 Ω and 0.3 A through 7 Ω when connected one by one. Internal resistance of battery:', options: ['2 Ω', '1.2 Ω', '1 Ω', '0.5 Ω'], answerIndex: 3 },
      { id: 'bat-ce-5', question: 'A heater coil rated (P, V) is cut into two equal parts; one part is connected to V volt. Power consumed:', options: ['P', 'P/2', 'P/4', '2P'], answerIndex: 3 },
      { id: 'bat-ce-7', question: 'Two wires P, Q of same material: Q has twice the diameter and half the length of P. If RP = R, then RQ is:', options: ['R', 'R/2', 'R/8', '2R'], answerIndex: 2 },
      { id: 'bat-ce-19', question: 'A cubical network consists of 12 identical resistors of R = 6 Ω across its body diagonal. Equivalent resistance:', options: ['7.5 Ω', '3 Ω', '6 Ω', '5 Ω'], answerIndex: 3 },
      { id: 'bat-ce-25', question: 'Infinite ladder of 2 Ω resistors (series 2 Ω on top & bottom, 2 Ω vertical rungs). Equivalent resistance:', options: ['(1+√3) Ω', '(2+√3) Ω', '2(1+√3) Ω', '4(1+√3) Ω'], answerIndex: 2, diagramSvg: '<svg viewBox="0 0 240 90" class="h-24 w-auto stroke-current text-slate-800 dark:text-slate-200" fill="none" stroke-width="2"><line x1="20" y1="20" x2="210" y2="20"/><line x1="20" y1="70" x2="210" y2="70"/><line x1="80" y1="20" x2="80" y2="70"/><line x1="140" y1="20" x2="140" y2="70"/><line x1="190" y1="20" x2="190" y2="70"/><text x="45" y="14" font-size="9" fill="currentColor" stroke="none">2Ω</text><text x="105" y="14" font-size="9" fill="currentColor" stroke="none">2Ω</text><text x="84" y="48" font-size="9" fill="currentColor" stroke="none">2Ω</text><text x="144" y="48" font-size="9" fill="currentColor" stroke="none">2Ω</text></svg>' },
      { id: 'bat-ce-28', question: 'VA - VB between A and B (I = 4 A flowing A→B through 3 Ω, +4 V - cell, and 2 Ω):', options: ['+16 V', '-24 V', '+24 V', '+20 V'], answerIndex: 2 },
      { id: 'bat-ce-41', question: 'Current i(t) is +8 A (t=2 to 6 s), drops linearly to 0 at t=8 s, then -8 A at t=10 s. Electric charge in t=2 to t=10 s:', options: ['32 C', '40 C', '24 C', '16 C'], answerIndex: 0 },
      { id: 'bat-ce-42', question: 'If a copper wire is stretched to increase its length by 30%, percentage increase in resistance:', options: ['30%', '60%', '69%', '75%'], answerIndex: 2 },
      { id: 'bat-ce-46', question: 'Three bulbs 25 W, 50 W, 100 W (220 V) connected in series across 220 V mains. Which glows most brightly?', options: ['100 W bulb', '50 W bulb', '25 W bulb', 'All equally'], answerIndex: 2 },
    ],
  },
  {
    slug: 'hcv-current-electricity-obj1',
    title: 'Current Electricity — HCV Objective I',
    subject: 'Physics',
    source: 'Selected HCV Problems',
    items: [
      { id: 'hcv-ce-1', question: 'A metallic resistor is connected across a battery. If collisions of free electrons with lattice decrease (e.g., cooling), current will:', options: ['increase', 'decrease', 'remain constant', 'become zero'], answerIndex: 0 },
      { id: 'hcv-ce-2', question: 'Two resistors A and B have RA < RB. Resistivities ρA and ρB:', options: ['ρA > ρB', 'ρA = ρB', 'ρA < ρB', 'Information not sufficient'], answerIndex: 3 },
      { id: 'hcv-ce-3', question: 'The product of resistivity and conductivity of a cylindrical conductor depends on:', options: ['temperature', 'material', 'area of cross section', 'none of these'], answerIndex: 3 },
      { id: 'hcv-ce-6', question: 'A resistor R is connected to an ideal battery. If R is decreased, power dissipated in the resistor will:', options: ['increase', 'decrease', 'remain unchanged', 'none of these'], answerIndex: 0 },
      { id: 'hcv-ce-8', question: 'Two resistors R and 2R are connected in series. Thermal energy developed in R and 2R are in ratio:', options: ['1 : 2', '2 : 1', '1 : 4', '4 : 1'], answerIndex: 0 },
      { id: 'hcv-ce-9', question: 'Two resistances R and 2R are connected in parallel. Thermal energy developed in R and 2R are in ratio:', options: ['1 : 2', '2 : 1', '1 : 4', '4 : 1'], answerIndex: 1 },
      { id: 'hcv-ce-10', question: 'A uniform wire of resistance 50 Ω is cut into 5 equal parts and connected in parallel. Equivalent resistance:', options: ['2 Ω', '10 Ω', '250 Ω', '6250 Ω'], answerIndex: 0 },
    ],
  },
  {
    slug: 'cbts-part-test-1',
    title: 'CBTS: Part Test 1 (NEET 2027)',
    subject: 'Physics',
    source: 'SELEXN Concept Builder',
    items: [
      { id: 'cbts1-2', question: 'Charge flowed through a wire up to time t is q = (2t³ - 3t² + 4t) C. Current at t = 2 s:', options: ['16 A', '6 A', '12 A', '18 A'], answerIndex: 0 },
      { id: 'cbts1-3', question: 'Length of string = 100.4 cm, radius of bob = 1.27 cm. Effective length to correct significant figures:', options: ['101.67 cm', '102 cm', '101.7 cm', '101.6 cm'], answerIndex: 2 },
      { id: 'cbts1-6', question: 'Force Fx = αt² - βt (α, β > 0). Minimum value of Fx is:', options: ['-β²/(4α)', '-β²/(2α)', 'zero', 'β/(2α)'], answerIndex: 0 },
      { id: 'cbts1-13', question: 'Maximum value of 3 sin θ - 4 cos θ is:', options: ['7', '5', '4', '1'], answerIndex: 1 },
      { id: 'cbts1-21', question: 'Mass per unit length λ = kx² of a 2 m rod (at x = 2 m, λ = 6 kg/m). Mass of the rod:', options: ['6 kg', '4 kg', '8 kg', '12 kg'], answerIndex: 1, diagramSvg: '<svg viewBox="0 0 180 120" class="h-24 w-auto stroke-current text-slate-800 dark:text-slate-200" fill="none" stroke-width="2"><line x1="30" y1="95" x2="165" y2="95"/><line x1="30" y1="95" x2="30" y2="15"/><path d="M 30 95 Q 90 90 135 25"/><text x="15" y="30" font-size="10" fill="currentColor" stroke="none">6</text><text x="132" y="108" font-size="10" fill="currentColor" stroke="none">2</text><text x="152" y="108" font-size="10" fill="currentColor" stroke="none">x(m)</text></svg>' },
      { id: 'cbts1-23', question: '|A + B|² vs cos θ graph: at cos θ = -1 it is 1, at cos θ = 1 it is 49. When θ = 150°, value of A · B is:', options: ['-6√3', '6√3', '12√3', '-12√3'], answerIndex: 0, diagramSvg: '<svg viewBox="0 0 180 120" class="h-24 w-auto stroke-current text-slate-800 dark:text-slate-200" fill="none" stroke-width="2"><line x1="20" y1="95" x2="165" y2="95"/><line x1="90" y1="95" x2="90" y2="15"/><line x1="40" y1="88" x2="140" y2="25"/><text x="72" y="25" font-size="10" fill="currentColor" stroke="none">49</text><text x="95" y="90" font-size="10" fill="currentColor" stroke="none">1</text><text x="32" y="108" font-size="10" fill="currentColor" stroke="none">-1</text><text x="136" y="108" font-size="10" fill="currentColor" stroke="none">1</text></svg>' },
      { id: 'cbts1-33', question: 'Points A(1, 3) and B(2, 2) are joined by a straight line. Value of ∫ x dy from A to B along this line:', options: ['3/2', '-3/2', '-5/2', '5/2'], answerIndex: 1, diagramSvg: '<svg viewBox="0 0 180 120" class="h-24 w-auto stroke-current text-slate-800 dark:text-slate-200" fill="none" stroke-width="2"><line x1="30" y1="95" x2="165" y2="95"/><line x1="30" y1="95" x2="30" y2="15"/><line x1="70" y1="30" x2="115" y2="55"/><text x="68" y="24" font-size="9" fill="currentColor" stroke="none">A(1,3)</text><text x="118" y="58" font-size="9" fill="currentColor" stroke="none">B(2,2)</text></svg>' },
      { id: 'cbts1-44', question: 'Three forces act at O: 5 N along +y, 10 N at 30° below -x, 15 N at 30° below +x. Minimum additional force for resultant along y-axis:', options: ['(25√3)/2 N', '5√3 N', '15/2 N', '(5√3)/2 N'], answerIndex: 3, diagramSvg: '<svg viewBox="0 0 200 120" class="h-24 w-auto stroke-current text-slate-800 dark:text-slate-200" fill="none" stroke-width="2"><line x1="30" y1="55" x2="170" y2="55"/><line x1="100" y1="10" x2="100" y2="105"/><line x1="100" y1="55" x2="45" y2="85"/><line x1="100" y1="55" x2="155" y2="85"/><text x="105" y="25" font-size="9" fill="currentColor" stroke="none">5N</text><text x="35" y="98" font-size="9" fill="currentColor" stroke="none">10N</text><text x="148" y="98" font-size="9" fill="currentColor" stroke="none">15N</text></svg>' },
      { id: 'cbts1-52', question: 'Gaseous mixture contains O₂ and N₂ in mass ratio 1 : 4. Ratio of number of O₂ molecules to N₂ molecules:', options: ['1 : 4', '32 : 7', '8 : 7', '7 : 32'], answerIndex: 3 },
      { id: 'cbts1-67', question: 'Which of the following is NOT a redox reaction?', options: ['BaO₂ + H₂SO₄ → BaSO₄ + H₂O₂', '2BaO + O₂ → 2BaO₂', '2KClO₃ → 2KCl + 3O₂', 'SO₂ + 2H₂S → 2H₂O + 3S'], answerIndex: 0 },
      { id: 'cbts1-94', question: 'The diffusion membrane is made up of thin squamous epithelium of alveoli, the ___ of alveolar capillaries and basement substance.', options: ['ciliated epithelium', 'endothelium', 'cuboidal epithelium', 'pleural membrane'], answerIndex: 1 },
      { id: 'cbts1-114', question: 'Which one of the following is NOT observed during mitosis?', options: ['Movement of centrosomes to opposite poles', 'Chromosomes composed of two chromatids', 'Centrosomes radiating asters', 'Dissolution of the synaptonemal complex'], answerIndex: 3 },
      { id: 'cbts1-145', question: 'A ___ curve is obtained when percentage saturation of haemoglobin with O₂ is plotted against ___.', options: ['hyperbolic; pO₂', 'sigmoid; pCO₂', 'sigmoid; pO₂', 'hyperbolic; pCO₂'], answerIndex: 2 },
      { id: 'cbts1-180', question: 'All prokaryotes have a cell wall surrounding the cell membrane except in ___.', options: ['blue-green algae', 'Gram positive bacteria', 'purple and green photosynthetic bacteria', 'Mycoplasma'], answerIndex: 3 },
    ],
  },
  {
    slug: 'ctg-physics-highlights',
    title: 'CTG Physics — Conceptual & Graphical',
    subject: 'Physics',
    source: 'CTG Physics 250 Questions',
    items: [
      {
        id: 'ctg-phy-1',
        question: 'For the velocity-time (v-t) graph shown (a straight line from v = 0 at t = 0 to v = 20 m/s at t = 4 s, then constant at 20 m/s up to t = 8 s), the total displacement in 8 s is:',
        options: ['80 m', '120 m', '160 m', '100 m'],
        answerIndex: 1,
        diagramSvg: '<svg viewBox="0 0 220 120" class="h-24 w-auto stroke-current text-slate-800 dark:text-slate-200" fill="none" stroke-width="2"><line x1="30" y1="15" x2="30" y2="100" /><line x1="30" y1="100" x2="200" y2="100" /><polyline points="30,100 105,35 180,35" stroke-width="2.5" /><line x1="105" y1="35" x2="105" y2="100" stroke-dasharray="3 3" stroke-width="1" /><line x1="180" y1="35" x2="180" y2="100" stroke-dasharray="3 3" stroke-width="1" /><text x="10" y="38" font-size="10" fill="currentColor" stroke="none">20</text><text x="100" y="114" font-size="10" fill="currentColor" stroke="none">4</text><text x="175" y="114" font-size="10" fill="currentColor" stroke="none">8</text><text x="190" y="114" font-size="10" fill="currentColor" stroke="none">t(s)</text><text x="6" y="18" font-size="10" fill="currentColor" stroke="none">v</text></svg>',
      },
      {
        id: 'ctg-phy-2',
        question: 'A particle moves in a circle of radius R with constant speed v. The magnitude of average acceleration over a half-revolution is:',
        options: ['v² / R', '2v² / (πR)', 'v² / (πR)', 'Zero'],
        answerIndex: 1,
      },
      {
        id: 'ctg-phy-3',
        question: 'A block of mass m rests on a rough inclined plane of angle θ. As θ increases, the limiting friction force before slipping:',
        options: ['increases', 'decreases', 'remains constant', 'becomes zero'],
        answerIndex: 1,
      },
      {
        id: 'ctg-phy-4',
        question: 'Two identical springs of spring constant k are connected in series and then in parallel. The ratio of their effective spring constants (k_series : k_parallel) is:',
        options: ['1 : 2', '2 : 1', '1 : 4', '4 : 1'],
        answerIndex: 2,
      },
    ],
  },
  {
    slug: 'reneet-modern-physics',
    title: 'RENEET Revision — Modern Physics',
    subject: 'Physics',
    source: 'RENEET Revision Modern Physics',
    items: [
      {
        id: 'rn-mp-1',
        question: 'The work function of a photosensitive metal is 2.0 eV. If light of photon energy 3.5 eV is incident on it, the maximum kinetic energy of emitted photoelectrons is:',
        options: ['1.5 eV', '2.0 eV', '3.5 eV', '5.5 eV'],
        answerIndex: 0,
      },
      {
        id: 'rn-mp-2',
        question: 'If the kinetic energy of a free electron is doubled, its de Broglie wavelength changes by a factor of:',
        options: ['1 / 2', '2', '1 / √2', '√2'],
        answerIndex: 2,
      },
      {
        id: 'rn-mp-3',
        question: 'In a hydrogen atom, the ratio of the radius of the 3rd Bohr orbit to the 1st Bohr orbit is:',
        options: ['3 : 1', '1 : 3', '9 : 1', '1 : 9'],
        answerIndex: 2,
      },
      {
        id: 'rn-mp-4',
        question: 'The half-life of a radioactive substance is 20 minutes. The time taken for 75% of the sample to decay is:',
        options: ['20 minutes', '40 minutes', '60 minutes', '80 minutes'],
        answerIndex: 1,
      },
    ],
  },
  {
    slug: 'reneet-surface-tension-viscosity',
    title: 'RENEET Revision — Surface Tension & Viscosity',
    subject: 'Physics',
    source: 'RENEET Revision',
    items: [
      { id: 'rn-stv-3', question: 'The amount of energy required to form a soap bubble of radius 2 cm from a soap solution (T = 0.03 N/m) is nearly:', options: ['5.06 × 10⁻⁴ J', '3.01 × 10⁻⁴ J', '50.1 × 10⁻⁴ J', '30.16 × 10⁻⁴ J'], answerIndex: 1 },
      { id: 'rn-stv-4', question: 'A thin flat circular disc of radius 4.5 cm is placed gently over water (T = 0.07 N/m). Excess force required to lift it is:', options: ['19.8 mN', '198 N', '1.98 mN', '99 N'], answerIndex: 0 },
      { id: 'rn-stv-5', question: 'A rectangular liquid film is extended from (4 cm × 2 cm) to (5 cm × 4 cm). If work done is 3 × 10⁻⁴ J, surface tension is:', options: ['8.0 N/m', '0.250 N/m', '0.125 N/m', '0.2 N/m'], answerIndex: 2 },
      { id: 'rn-stv-11', question: 'An air bubble of radius 0.1 cm lies 20 cm below a liquid of density 1000 kg/m³. If pressure inside is 2100 N/m² above P_atm (g = 10 m/s²), surface tension in SI is:', options: ['0.02', '0.1', '0.25', '0.05'], answerIndex: 3 },
      { id: 'rn-stv-18', question: 'If a soap bubble expands, the pressure inside the bubble:', options: ['increases', 'remains the same', 'is equal to atmospheric pressure', 'decreases'], answerIndex: 3 },
      { id: 'rn-stv-25', question: 'Water rises to height h in a capillary of radius r with mass 5 g. In a capillary of radius 2r, the mass of water that rises is:', options: ['10.0 g', '20.0 g', '2.5 g', '5.0 g'], answerIndex: 0 },
      { id: 'rn-stv-32', question: 'A small ball of mass M and density d falls in glycerine of density d/2. At terminal velocity, the viscous force acting on the ball is:', options: ['Mg / 2', 'Mg', '3Mg / 2', '2Mg'], answerIndex: 0 },
      {
        id: 'rn-stv-33',
        question: 'A spherical ball is dropped in a long column of highly viscous liquid. Which curve represents speed v vs time t?',
        options: ['Curve B (rises & saturates)', 'Curve C', 'Curve D', 'Curve A (linear)'],
        answerIndex: 0,
        diagramSvg: '<svg viewBox="0 0 180 110" class="h-24 w-auto stroke-current text-slate-800 dark:text-slate-200" fill="none" stroke-width="2"><line x1="25" y1="15" x2="25" y2="95" /><line x1="25" y1="95" x2="165" y2="95" /><path d="M25 95 Q55 30 155 30" stroke-width="2.5" /><line x1="25" y1="95" x2="140" y2="20" stroke-dasharray="3 3" /><text x="12" y="20" font-size="10" fill="currentColor" stroke="none">v</text><text x="155" y="106" font-size="10" fill="currentColor" stroke="none">t</text><text x="65" y="42" font-size="10" fill="currentColor" stroke="none">B</text></svg>',
      },
      { id: 'rn-stv-34', question: 'Rate of production of heat when a sphere of radius r attains terminal velocity in a viscous liquid is proportional to:', options: ['r³', 'r²', 'r⁴', 'r⁵'], answerIndex: 3 },
    ],
  },
  {
    slug: 'reneet-semiconductor',
    title: 'RENEET Revision — Semiconductor & Logic Gates',
    subject: 'Physics',
    source: 'RENEET Revision',
    items: [
      { id: 'rn-sc-2', question: 'A 5 V battery is connected across X and Y with D₁ (forward, 10 Ω) and D₂ (reverse, 5 Ω) silicon diodes (0.7 V drop). Current supplied is:', options: ['~0.5 A', '~1.5 A', '~0.86 A', '~0.43 A'], answerIndex: 3 },
      { id: 'rn-sc-6', question: 'Two NOT-inputted NAND/AND gates feeding a NOR/NAND stage (bubbled inputs to AND followed by NOT) is equivalent to:', options: ['NOR Gate', 'OR Gate', 'AND Gate', 'NAND Gate'], answerIndex: 0 },
      { id: 'rn-sc-10', question: 'Reverse biased current of a P-N junction increases when exposed to light of wavelength ≤ 621 nm. The band gap is nearly:', options: ['2 eV', '4 eV', '1 eV', '0.5 eV'], answerIndex: 0 },
      { id: 'rn-sc-11', question: 'Inputs A and B pass through NOT gates into an AND gate (Z = Ā · B̄). This logic operation is:', options: ['OR', 'AND', 'NOR', 'NAND'], answerIndex: 2 },
      {
        id: 'rn-sc-13',
        question: 'Identify the solar cell I-V characteristic curve:',
        options: ['1st quadrant exponential', '4th quadrant curve (below V-axis, right of I-axis)', 'Linear through origin', '1st & 3rd quadrant'],
        answerIndex: 1,
        diagramSvg: '<svg viewBox="0 0 160 110" class="h-24 w-auto stroke-current text-slate-800 dark:text-slate-200" fill="none" stroke-width="2"><line x1="80" y1="10" x2="80" y2="100" /><line x1="20" y1="55" x2="145" y2="55" /><path d="M80 85 L110 85 Q125 85 130 55" stroke-width="2.5" /><text x="85" y="18" font-size="10" fill="currentColor" stroke="none">I</text><text x="142" y="50" font-size="10" fill="currentColor" stroke="none">V</text></svg>',
      },
      { id: 'rn-sc-14', question: 'In forward bias I-V characteristics, at 2 V (ΔV = 0.1 V, ΔI = 5 mA) and at 4 V (ΔV = 0.2 V, ΔI = 50 mA), ratio of dynamic resistance R₁ : R₂ is:', options: ['1 : 2', '5 : 1', '1 : 40', '20 : 1'], answerIndex: 1 },
    ],
  },
  {
    slug: 'reneet-mechanical-solids',
    title: 'RENEET Revision — Mechanical Properties of Solids',
    subject: 'Physics',
    source: 'RENEET Revision',
    items: [
      { id: 'rn-ms-1', question: 'Four wires of the same material under same tension: which has the largest extension?', options: ['L = 100 cm, d = 1 mm', 'L = 200 cm, d = 2 mm', 'L = 300 cm, d = 3 mm', 'L = 50 cm, d = 0.5 mm'], answerIndex: 3 },
      { id: 'rn-ms-3', question: 'Y_steel = 2 Y_brass. Two wires of same L and A are suspended. For equal extension, weights added to steel and brass must be in ratio:', options: ['1 : 1', '1 : 2', '2 : 1', '4 : 1'], answerIndex: 2 },
      { id: 'rn-ms-4', question: 'Two wires of same material and volume have areas A and 3A. Force F stretches first wire by Δl. Force needed to stretch second wire by Δl is:', options: ['9 F', '6 F', '4 F', 'F'], answerIndex: 0 },
      { id: 'rn-ms-8', question: 'A metallic bar (Y = 0.5 × 10¹¹ N/m², α = 10⁻⁵ °C⁻¹, L = 1 m, A = 10⁻³ m²) is heated from 0°C to 100°C without expansion. Compressive force is:', options: ['5 × 10³ N', '50 × 10³ N', '100 × 10³ N', '2 × 10³ N'], answerIndex: 1 },
      { id: 'rn-ms-13', question: 'Bulk modulus of a spherical object is B. Under uniform pressure p, fractional decrease in radius is:', options: ['p / B', 'B / 3p', '3p / B', 'p / 3B'], answerIndex: 3 },
      { id: 'rn-ms-25', question: 'When mass M is suspended from a wire of length L, length becomes (L + l). Elastic potential energy stored is:', options: ['½ Mgl', '½ MgL', 'Mgl', 'MgL'], answerIndex: 0 },
    ],
  },
  {
    slug: 'neet-pyq-current-electricity',
    title: 'Current Electricity — 16 Yrs NEET PYQ (2011–2026)',
    subject: 'Physics',
    source: 'NEET UG PYQ',
    items: [
      { id: 'n16-ce-1', question: 'A charged particle has drift velocity 7.5 × 10⁻⁴ m/s in an electric field 3 × 10⁻¹⁰ V/m. Its mobility (in m²/V·s) is:', options: ['2.25 × 10¹⁵', '2.5 × 10⁶', '2.5 × 10⁻⁶', '2.25 × 10⁻¹⁵'], answerIndex: 1 },
      { id: 'n16-ce-6', question: 'A wire of resistance R is cut into 8 equal pieces. Two sets of 4 pieces in parallel are connected in series. Net effective resistance is:', options: ['R / 16', 'R / 8', 'R / 64', 'R / 32'], answerIndex: 0 },
      { id: 'n16-ce-10', question: 'A wire of resistance 100 Ω is divided into 10 equal parts. First 5 in series, next 5 in parallel, then both combinations in series. Final resistance is:', options: ['26 Ω', '52 Ω', '55 Ω', '60 Ω'], answerIndex: 1 },
      { id: 'n16-ce-21', question: '50 V is applied between A and B of a bridge (AC = 1 Ω, CB = 2 Ω, AD = 3 Ω, DB = 4 Ω, with CD shorted). Current through branch CD is:', options: ['2.5 A', '3.0 A', '1.5 A', '2.0 A'], answerIndex: 3 },
      { id: 'n16-ce-30', question: 'A resistor is connected to a 12 V battery with internal resistance 2 Ω. If current is 0.6 A, terminal voltage of the battery is:', options: ['10 V', '10.8 V', '12 V', '1.2 V'], answerIndex: 1 },
      { id: 'n16-ce-47', question: 'A galvanometer of resistance 100 Ω gives full scale deflection for 1 mA. Shunt required to convert it into a 0–10 A ammeter is:', options: ['0.01 Ω', '0.10 Ω', '0.001 Ω', '1.0 Ω'], answerIndex: 0 },
      { id: 'n16-ce-48', question: 'Two heaters A (1 kW) and B (2 kW) are connected first in series and then in parallel to a fixed source. Ratio of power outputs is:', options: ['1 : 1', '2 : 9', '1 : 2', '2 : 3'], answerIndex: 1 },
      { id: 'n16-ce-58', question: 'A room heater is rated 400 W, 220 V. If supply voltage drops to 200 V, power consumed (approximately) is:', options: ['121 W', '331 W', '200 W', '400 W'], answerIndex: 1 },
    ],
  },
]
