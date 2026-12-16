export interface PracticeSheetItem {
  id: string
  question: string
  options: [string, string, string, string]
  /** Optional: 0-based index when answer key is available */
  answerIndex?: number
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
]
