export interface JeePracticeItem {
  id: string
  question: string
  options: string[]
  answerIndex: number
  tag: string
  diagramSvg?: string
}

export interface JeePracticeChapter {
  slug: string
  title: string
  subject: 'Physics' | 'Chemistry'
  classLevel: '11' | '12'
  items: JeePracticeItem[]
}

export const JEE_PRACTICE_CHAPTERS: JeePracticeChapter[] = [
  {
    slug: 'projectile-motion',
    title: 'Projectile Motion (Motion in a Plane)',
    subject: 'Physics',
    classLevel: '11',
    items: [
      {
        id: 'jee-pm-1',
        tag: 'JEE Main 2026',
        question:
          'Two projectiles are projected with the same initial velocities at 15° and 30° with respect to the horizontal. The ratio of their ranges is 1 : x. The value of x is:',
        options: ['2', '√3', '2√3', '1/2'],
        answerIndex: 1,
      },
      {
        id: 'jee-pm-2',
        tag: 'JEE Main 2025',
        question:
          'Two balls with same mass and initial velocity are projected at different angles such that maximum height reached by first ball is 8 times that of the second ball. Ratio of their times of flight T₁ : T₂ is:',
        options: ['2√2 : 1', '2 : 1', '√2 : 1', '4 : 1'],
        answerIndex: 0,
      },
      {
        id: 'jee-pm-3',
        tag: 'JEE Main 2025',
        question:
          'Two projectiles are fired from ground with same initial speeds at angles (45° + α) and (45° − α) with horizontal. The ratio of their times of flight is:',
        options: [
          '1',
          '(1 − tan α)/(1 + tan α)',
          '(1 + sin 2α)/(1 − sin 2α)',
          '(1 + tan α)/(1 − tan α)',
        ],
        answerIndex: 3,
      },
      {
        id: 'jee-pm-4',
        tag: 'JEE Main 2025',
        question:
          'A particle is projected with velocity u so that its horizontal range is three times the maximum height attained by it. The horizontal range is nu²/(25g), where n is:',
        options: ['6', '18', '12', '24'],
        answerIndex: 3,
      },
      {
        id: 'jee-pm-6',
        tag: 'JEE Main 2024',
        question:
          'The angle of projection for a projectile to have same horizontal range and maximum height is:',
        options: ['tan⁻¹(2)', 'tan⁻¹(4)', 'tan⁻¹(1/4)', 'tan⁻¹(1/2)'],
        answerIndex: 1,
      },
      {
        id: 'jee-pm-7',
        tag: 'JEE Main 2023',
        question:
          'A projectile is projected at 30° from horizontal with initial velocity 40 m/s. The velocity of the projectile at t = 2 s from the start will be (g = 10 m/s²):',
        options: ['20√3 m/s', '40√3 m/s', '20 m/s', 'Zero'],
        answerIndex: 0,
      },
      {
        id: 'jee-pm-8',
        tag: 'JEE Main 2023',
        question:
          'The range of a projectile projected at 15° with horizontal is 50 m. If projected with same velocity at 45° with horizontal, its range will be:',
        options: ['50 m', '50√2 m', '100 m', '100√2 m'],
        answerIndex: 2,
      },
      {
        id: 'jee-pm-9',
        tag: 'JEE Main 2023',
        question:
          'Two projectiles A and B are thrown with initial velocities 40 m/s and 60 m/s at angles 30° and 60° with horizontal respectively. The ratio of their ranges is (g = 10 m/s²):',
        options: ['√3 : 2', '2 : √3', '1 : 1', '4 : 9'],
        answerIndex: 3,
      },
      {
        id: 'jee-pm-10',
        tag: 'JEE Main 2023',
        question:
          'For a body projected at an angle with the horizontal from the ground, choose the correct statement:',
        options: [
          'Gravitational potential energy is maximum at the highest point.',
          'The horizontal component of velocity is zero at highest point.',
          'The vertical component of momentum is maximum at the highest point.',
          'The kinetic energy is zero at the highest point.',
        ],
        answerIndex: 0,
      },
      {
        id: 'jee-pm-11',
        tag: 'JEE Main 2023',
        question:
          'The initial speed of a projectile fired from ground is u. At the highest point during its motion, the speed is (√3/2)u. The time of flight is:',
        options: ['u/(2g)', 'u/g', '2u/g', '√3u/g'],
        answerIndex: 1,
      },
      {
        id: 'jee-pm-12',
        tag: 'JEE Main 2024',
        question:
          'The maximum height reached by a projectile is 64 m. If the initial velocity is halved, the new maximum height is:',
        options: ['32 m', '16 m', '8 m', '4 m'],
        answerIndex: 1,
      },
      {
        id: 'jee-pm-13',
        tag: 'NEET 2023',
        question:
          'A bullet is fired from a gun at 280 m/s at 30° above the horizontal. The maximum height attained by the bullet is (g = 9.8 m/s²):',
        options: ['2000 m', '1000 m', '3000 m', '2800 m'],
        answerIndex: 1,
      },
      {
        id: 'jee-pm-14',
        tag: 'JEE Main 2026',
        question:
          'A projectile is thrown upward at 60° with horizontal. Its speed is 20 m/s when its direction of motion is 45° with horizontal. The initial speed is:',
        options: ['20√2 m/s', '40 m/s', '40√2 m/s', '20√3 m/s'],
        answerIndex: 0,
      },
      {
        id: 'jee-pm-15',
        tag: 'NEET 2022',
        question:
          'A ball is projected with velocity 10 m/s at an angle of 60° with the vertical direction. Its speed at the highest point of its trajectory will be:',
        options: ['5√3 m/s', '5 m/s', '10 m/s', 'Zero'],
        answerIndex: 0,
      },
      {
        id: 'jee-pm-17',
        tag: 'JEE Main 2025',
        question:
          'A ball having kinetic energy KE is projected at 60° from the horizontal. What will be its kinetic energy at the highest point of its flight?',
        options: ['KE/8', 'KE/4', 'KE/16', 'KE/2'],
        answerIndex: 1,
      },
      {
        id: 'jee-pm-18',
        tag: 'JEE Main 2025',
        question:
          'A ball of mass 100 g is projected with velocity 20 m/s at 60° with horizontal. The decrease in kinetic energy from point of projection to highest point is:',
        options: ['20 J', '15 J', 'Zero', '5 J'],
        answerIndex: 1,
      },
      {
        id: 'jee-pm-19',
        tag: 'JEE Main 2026',
        question:
          'Two identical bodies projected with same speed at two different angles cover the same horizontal range R. If their times of flight are 5 s and 10 s, then R is (g = 10 m/s²):',
        options: ['250 m', '25 m', '500 m', '125 m'],
        answerIndex: 0,
      },
      {
        id: 'jee-pm-20',
        tag: 'JEE Main 2023',
        question:
          'Two projectiles are projected at 30° and 60° with horizontal with the same speed. The ratio of their maximum heights is:',
        options: ['2 : √3', '√3 : 1', '1 : 3', '1 : √3'],
        answerIndex: 2,
      },
      {
        id: 'jee-pm-21',
        tag: 'JEE Main 2023',
        question:
          'Two objects are projected with same velocity u at angles α and β with horizontal. If α + β = 90°, the ratio of horizontal range of first to second object is:',
        options: ['4 : 1', '2 : 1', '1 : 2', '1 : 1'],
        answerIndex: 3,
      },
      {
        id: 'jee-pm-23',
        tag: 'JEE Main 2019',
        question:
          'Two particles projected from the same point with same speed u have the same range R, but different maximum heights h₁ and h₂. Which is correct?',
        options: ['R² = 2h₁h₂', 'R² = 16h₁h₂', 'R² = 4h₁h₂', 'R² = h₁h₂'],
        answerIndex: 1,
      },
      {
        id: 'jee-pm-25',
        tag: 'JEE Main 2023',
        question:
          'The trajectory of a projectile from the ground is y = x − x²/20 (x, y in metres). The maximum height attained is:',
        options: ['5 m', '10√2 m', '200 m', '10 m'],
        answerIndex: 0,
      },
      {
        id: 'jee-pm-28',
        tag: 'JEE Main 2026',
        question:
          'A boy throws a ball at 45° from horizontal to land on a roof of height H. If it attains maximum height in 2 s and lands on the building in 3 s, H is (g = 10 m/s²):',
        options: ['15 m', '20 m', '25 m', '10 m'],
        answerIndex: 0,
      },
      {
        id: 'jee-pm-32',
        tag: 'JEE Main 2026',
        question:
          'A gun on the ground fires bullets in all directions with same speed. The farthest distance reached is 6.4 m. The speed of the bullets is (g = 10 m/s²):',
        options: ['4 m/s', '8 m/s', '16 m/s', '64 m/s'],
        answerIndex: 1,
      },
      {
        id: 'jee-pm-33',
        tag: 'JEE Main 2023',
        question:
          'Assertion A: When a body is projected at 45°, its range is maximum. Reason R: For maximum range, sin 2θ = 1.',
        options: [
          'Both A and R are correct, but R is NOT the correct explanation of A.',
          'Both A and R are correct, R is the correct explanation of A.',
          'A is true but R is false.',
          'A is false but R is true.',
        ],
        answerIndex: 1,
      },
      {
        id: 'jee-pm-34',
        tag: 'JEE Main 2019',
        question:
          'Two guns A and B fire bullets at 1 km/s and 2 km/s in all possible directions. The ratio of maximum areas covered on the ground is:',
        options: ['1 : 2', '1 : 4', '1 : 8', '1 : 16'],
        answerIndex: 3,
      },
      {
        id: 'jee-pm-36',
        tag: 'JEE Main 2023',
        question:
          'The maximum vertical height to which a man can throw a ball is 136 m. The maximum horizontal distance up to which he can throw the same ball is:',
        options: ['192 m', '136 m', '272 m', '68 m'],
        answerIndex: 2,
      },
      {
        id: 'jee-pm-37',
        tag: 'JEE Main 2025',
        question:
          'A helicopter flying horizontally at 360 km/h at 2 km altitude drops an object which hits ground at O after 20 s. Displacement of O from release point is (g = 10 m/s²):',
        options: ['2√5 km', '4 km', '7.2 km', '2√2 km'],
        answerIndex: 0,
      },
      {
        id: 'jee-pm-38',
        tag: 'JEE Main 2023',
        question:
          'A child on a 10 m cliff throws a stone horizontally at 5 m/s. The speed with which the stone hits the ground is (g = 10 m/s²):',
        options: ['20 m/s', '15 m/s', '30 m/s', '25 m/s'],
        answerIndex: 1,
      },
      {
        id: 'jee-pm-39',
        tag: 'JEE Main 2021',
        question:
          'A bomb is dropped by a fighter plane flying horizontally. To an observer sitting in the plane, the trajectory of the bomb is a:',
        options: [
          'Hyperbola',
          'Parabola in the direction of motion',
          'Straight line vertically down',
          'Parabola opposite to motion',
        ],
        answerIndex: 2,
      },
    ],
  },
  {
    slug: 'capacitance-jee',
    title: 'Capacitance (JEE Main & Advanced)',
    subject: 'Physics',
    classLevel: '12',
    items: [
      { id: 'jee-cap-1', tag: 'JEE Main 2022', question: 'A parallel plate capacitor with plate area A and plate separation d = 2 m has a capacitance of 4 µF. If half of the space between them is filled with a dielectric of K = 3 (parallel to plates, thickness d/2), new capacitance is:', options: ['2 µF', '32 µF', '6 µF', '8 µF'], answerIndex: 2 },
      { id: 'jee-cap-2', tag: 'JEE Main 2022', question: 'A parallel plate capacitor filled with dielectric K = 10 is connected across a battery and charged. The dielectric slab is replaced by K = 15. Energy of capacitor will:', options: ['increase by 50%', 'decrease by 15%', 'increase by 25%', 'increase by 33%'], answerIndex: 0 },
      { id: 'jee-cap-4', tag: 'JEE Main 2022', question: 'Two capacitors each of 40 µF are connected in series; one is filled with dielectric K such that equivalent capacitance becomes 24 µF. Value of K:', options: ['1.5', '2.5', '1.2', '3'], answerIndex: 0 },
      { id: 'jee-cap-5', tag: 'JEE Main 2023', question: 'A parallel plate capacitor has plate area 40 cm² and separation 2 mm. A dielectric of thickness 1 mm and K = 5 is inserted. Capacitance is:', options: ['(10/3) ε₀ F', '24 ε₀ F', '(3/10) ε₀ F', '10 ε₀ F'], answerIndex: 0 },
      { id: 'jee-cap-8', tag: 'JEE Main 2024', question: 'A capacitor has a flat plate of area A and a second stair-like plate (3 stairs each of area A/3, step height d, separations d, 2d, 3d). Capacitance is:', options: ['11ε₀A / (18d)', '13ε₀A / (17d)', '11ε₀A / (20d)', '18ε₀A / (11d)'], answerIndex: 0, diagramSvg: '<svg viewBox="0 0 220 110" class="h-28 w-auto stroke-current text-slate-800 dark:text-slate-200" fill="none" stroke-width="2"><line x1="20" y1="95" x2="200" y2="95" stroke-width="3"/><polyline points="20,75 80,75 80,50 140,50 140,25 200,25" stroke-width="3"/><text x="45" y="90" font-size="10" fill="currentColor" stroke="none">d</text><text x="105" y="75" font-size="10" fill="currentColor" stroke="none">2d</text><text x="165" y="60" font-size="10" fill="currentColor" stroke="none">3d</text></svg>' },
      { id: 'jee-cap-9', tag: 'JEE Main 2025', question: 'Three 5 µF capacitors C₁, C₂, C₃: C₁ and C₂ are in series, C₃ is in parallel across AB. Space in C₁ is filled with K = 4. Effective capacitance:', options: ['22.5 µF', '7.5 µF', '9 µF', '30 µF'], answerIndex: 2 },
      { id: 'jee-cap-16', tag: 'JEE Main 2026', question: 'A 100 pF sphere at 100 V touches an identical uncharged sphere (combined C = 200 pF). Change in total energy is α × 10⁻⁷ J. Value of α:', options: ['5', '5/2', '7/2', '9/2'], answerIndex: 1 },
      { id: 'jee-cap-17', tag: 'JEE Main 2023', question: 'In a bridge/network with 3 V battery, 4 Ω series resistor, and two 6 Ω resistors in parallel with a 4 µF capacitor, steady-state charge on 4 µF is:', options: ['7.2 µC', '4.8 µC', '10.3 µC', '12 µC'], answerIndex: 0 },
      { id: 'jee-cap-19', tag: 'JEE Main 2026', question: 'Under steady state, a 2 V cell in series with 6 Ω, parallel to 4 Ω + 2 µF branch and 2 Ω top branch: potential difference across 2 µF capacitor is:', options: ['0.5 V', '1.5 V', '0 V', '2 V'], answerIndex: 0 },
      { id: 'jee-cap-23', tag: 'JEE Main 2022', question: 'Assertion (A): Non-polar materials do not have any permanent dipole moment. Reason (R): When placed in an electric field, centres of +ve and -ve charge coincide.', options: ['Both A and R correct, R explains A', 'Both A and R correct, R does not explain A', 'A is correct, R is not correct', 'A is not correct, R is correct'], answerIndex: 2 },
      { id: 'jee-cap-24', tag: 'JEE Main 2022', question: 'A force of 10 N acts on a charged particle between two plates of a charged capacitor. If one plate is removed, the force becomes:', options: ['5 N', '10 N', '20 N', 'Zero'], answerIndex: 0 },
      { id: 'jee-cap-26', tag: 'JEE Main 2022', question: 'Two identical thin metal plates have charges q₁ and q₂ (q₁ > q₂), brought close to form a capacitor of capacitance C. Potential difference between them:', options: ['(q₁ + q₂)/C', '(q₁ - q₂)/C', '(q₁ - q₂)/(2C)', '2(q₁ - q₂)/C'], answerIndex: 2 },
      { id: 'jee-cap-27', tag: 'JEE Main 2023', question: 'A capacitor of capacitance C is charged to potential V. Flux of electric field through a closed surface enclosing the positive plate is:', options: ['CV/(2ε₀)', '2CV/ε₀', 'CV/ε₀', 'Zero'], answerIndex: 2 },
      { id: 'jee-cap-29', tag: 'JEE Main 2026', question: 'A parallel plate air capacitor connected to a battery has plates pulled apart at uniform speed v. Time rate of change of electrostatic energy ∝ x^α, where α is:', options: ['-2', '1', '-1', '2'], answerIndex: 0 },
      { id: 'jee-cap-31', tag: 'JEE Main 2021', question: 'Two equal capacitors are first connected in series and then in parallel. Ratio of equivalent capacities:', options: ['4 : 1', '2 : 1', '1 : 4', '1 : 2'], answerIndex: 2 },
      { id: 'jee-cap-32', tag: 'JEE Main 2021', question: 'An electron with K₁ enters parallel plates at angle α and leaves at angle β with K₂. Ratio K₁ : K₂ is:', options: ['sin²β / cos²α', 'cos²β / cos²α', 'cos β / cos α', 'cos β / sin α'], answerIndex: 1 },
      { id: 'jee-cap-35', tag: 'JEE Adv 2010', question: 'A 2 µF capacitor charged to V is switched to an uncharged 8 µF capacitor. Percentage of stored energy dissipated:', options: ['0%', '20%', '75%', '80%'], answerIndex: 3 },
      { id: 'jee-cap-36', tag: 'JEE Adv 2015', question: 'Parallel plate capacitor (area S, separation d, C₁ in air) has ε₁ = 2 (S/2, full d) and ε₂ = 4 (S/2, d/2 + air d/2). Ratio C₂/C₁ is:', options: ['6/5', '5/3', '7/5', '7/3'], answerIndex: 3 },
      { id: 'jee-cap-39', tag: 'JEE Adv 2012', question: 'A charge of +80 µC is given to upper plate of 4 µF capacitor in series with parallel (2 µF || 3 µF) grounded at bottom. Steady-state charge on upper plate of 3 µF:', options: ['+32 µC', '+40 µC', '+48 µC', '+80 µC'], answerIndex: 2 },
      { id: 'jee-cap-40', tag: 'JEE Adv 2023', question: 'A 50×5×50 cm³ container with two 50×50 cm² conducting walls is filled with liquid (K = 3) at 250 cm³/s for 10 s (ε₀ = 9×10⁻¹²). Capacitance:', options: ['27 pF', '63 pF', '81 pF', '135 pF'], answerIndex: 1 },
    ],
  },
  {
    slug: 'current-electricity-jee',
    title: 'Current Electricity (JEE Advanced)',
    subject: 'Physics',
    classLevel: '12',
    items: [
      { id: 'jee-ce-1', tag: 'JEE Adv 1980', question: 'A constant voltage is applied between two ends of a uniform metallic wire. Heat developed is doubled if:', options: ['both length and radius are halved', 'both length and radius are doubled', 'radius is doubled', 'length is doubled'], answerIndex: 1 },
      { id: 'jee-ce-2', tag: 'JEE Adv 1980', question: 'Temperature coefficient of resistance α = 0.00125 /°C. At 300 K, R = 1 Ω. Resistance will be 2 Ω at:', options: ['1154 K', '1100 K', '1400 K', '1127 K'], answerIndex: 3 },
      { id: 'jee-ce-3', tag: 'JEE Adv 1981', question: 'Heat produced in 5 Ω resistor (parallel to 4 Ω + 6 Ω branch) is 10 cal/s. Heat generated in 4 Ω resistor is:', options: ['1 cal/s', '2 cal/s', '3 cal/s', '4 cal/s'], answerIndex: 1 },
      { id: 'jee-ce-4', tag: 'JEE Adv 1983', question: 'Three 30 Ω resistors form a triangle; a 2 V cell is connected across one side. Current i from cell is:', options: ['1/45 A', '1/15 A', '1/10 A', '1/5 A'], answerIndex: 2, diagramSvg: '<svg viewBox="0 0 200 120" class="h-28 w-auto stroke-current text-slate-800 dark:text-slate-200" fill="none" stroke-width="2"><polygon points="100,20 45,90 155,90"/><line x1="45" y1="90" x2="45" y2="110"/><line x1="155" y1="90" x2="155" y2="110"/><line x1="45" y1="110" x2="94" y2="110"/><line x1="106" y1="110" x2="155" y2="110"/><line x1="94" y1="102" x2="94" y2="118"/><line x1="106" y1="106" x2="106" y2="114"/><text x="58" y="52" font-size="10" fill="currentColor" stroke="none">30Ω</text><text x="128" y="52" font-size="10" fill="currentColor" stroke="none">30Ω</text><text x="92" y="84" font-size="10" fill="currentColor" stroke="none">30Ω</text><text x="92" y="100" font-size="10" fill="currentColor" stroke="none">2V</text></svg>' },
      { id: 'jee-ce-6', tag: 'JEE Adv 1988', question: 'A piece of copper and another of germanium are cooled from room temperature to 80 K. Resistance of:', options: ['each increases', 'each decreases', 'copper increases, germanium decreases', 'copper decreases, germanium increases'], answerIndex: 3 },
      { id: 'jee-ce-8', tag: 'JEE Adv 1997', question: 'A steady current flows in a metallic conductor of non-uniform cross-section. Quantity constant along the length is:', options: ['current, electric field and drift speed', 'drift speed only', 'current and drift speed', 'current only'], answerIndex: 3 },
      { id: 'jee-ce-12', tag: 'JEE Adv 2001', question: 'Wire of length L with 3 identical cells rises by ΔT in time t. N similar cells with wire of length 2L raise temperature by ΔT in time t. Value of N:', options: ['4', '6', '8', '9'], answerIndex: 1 },
      { id: 'jee-ce-13', tag: 'JEE Adv 2001', question: 'In a Wheatstone-type bridge (R₁, R₂, R₃, R₄ with R₆ across middle and R₅ in series with battery), current I is independent of R₆ when:', options: ['R₁R₂R₅ = R₃R₄R₆', '1/R₅ + 1/R₆ = 1/(R₁+R₂) + 1/(R₃+R₄)', 'R₁R₄ = R₂R₃', 'R₁R₃ = R₂R₄'], answerIndex: 2 },
      { id: 'jee-ce-15', tag: 'JEE Adv 2003', question: 'In a meter bridge, null point AC = x. If the radius of wire AB is doubled, the new null point is:', options: ['x', 'x/4', '4x', '2x'], answerIndex: 0 },
      { id: 'jee-ce-19', tag: 'JEE Adv 2005', question: 'An ideal gas is in a closed rigid thermally insulated container. A 100 Ω coil carrying 1 A for 5 min supplies heat. ΔU of gas is:', options: ['10 kJ', '30 kJ', '20 kJ', '0 kJ'], answerIndex: 1 },
      { id: 'jee-ce-20', tag: 'JEE Adv 2005', question: 'A 100 Ω galvanometer (Ig = 100 µA) is converted to ammeter using 0.1 Ω shunt. Minimum circuit current for full-scale deflection:', options: ['100.1 mA', '1000.1 mA', '10.01 mA', '1.01 mA'], answerIndex: 0 },
      { id: 'jee-ce-23', tag: 'JEE Adv 2007', question: 'A 2 Ω resistor and unknown R (> 2 Ω) are in a metre bridge. Interchanging them shifts balance point by 20 cm. Unknown R is:', options: ['3 Ω', '4 Ω', '5 Ω', '6 Ω'], answerIndex: 0 },
      { id: 'jee-ce-30', tag: 'JEE Adv 2011', question: 'In a meter bridge (X and 10 Ω), null point is at 52 cm. End-corrections are 1 cm (A) and 2 cm (B). Value of X:', options: ['10.2 Ω', '10.6 Ω', '10.8 Ω', '11.1 Ω'], answerIndex: 1 },
      { id: 'jee-ce-41', tag: 'JEE Adv 2026', question: 'Metal wire (A = 0.5 mm², L = 100 m, ρ_m = 6.35×10³ kg/m³, M = 63.5 g/mol, σ = 2×10⁸ mho/m) across 2 V, r = 1 Ω. Drift velocity (mm/s):', options: ['0.052', '0.104', '0.208', '0.156'], answerIndex: 2 },
    ],
  },
  {
    slug: 'graphical-kinematics-jee',
    title: 'Motion in a Straight Line — Graphs',
    subject: 'Physics',
    classLevel: '11',
    items: [
      { id: 'jee-gk-1', tag: 'JEE Main 2025', question: 'Velocity-time graph of an airplane: v rises linearly from 200 m/s (t=0) to 400 m/s (t=2 s), then stays 400 m/s. Distance covered in first 30.5 s (in km):', options: ['9', '6', '3', '12'], answerIndex: 3, diagramSvg: '<svg viewBox="0 0 220 120" class="h-28 w-auto stroke-current text-slate-800 dark:text-slate-200" fill="none" stroke-width="2"><line x1="30" y1="100" x2="200" y2="100"/><line x1="30" y1="100" x2="30" y2="15"/><polyline points="30,60 55,30 190,30"/><text x="5" y="34" font-size="10" fill="currentColor" stroke="none">400</text><text x="5" y="64" font-size="10" fill="currentColor" stroke="none">200</text><text x="52" y="114" font-size="10" fill="currentColor" stroke="none">2</text><text x="175" y="114" font-size="10" fill="currentColor" stroke="none">t(s)</text></svg>' },
      { id: 'jee-gk-2', tag: 'JEE Main 2025', question: 'v-t graph: v rises linearly from 0 to 10 m/s (t=0 to 2 s), then stays 10 m/s (t=2 to 4 s). Distance covered in t = 0 to 4 s:', options: ['30 m', '10 m', '13 m', '11 m'], answerIndex: 0 },
      { id: 'jee-gk-3', tag: 'JEE Main 2023', question: 'v-t graph: +8 m/s (0–2s), -2 m/s (2–4s), +4 m/s (4–8s), -2 m/s (8–10s). Ratio of displacement to distance in 0 to 10 s:', options: ['1 : 1', '1 : 4', '1 : 2', '1 : 3'], answerIndex: 3 },
      { id: 'jee-gk-4', tag: 'JEE Main 2023', question: 'v-t graph (0–25 s): trapezoid above axis (0–20 s, peak 20 m/s) and triangle below axis (20–25 s, -20 m/s). Ratio of distance to displacement:', options: ['3/5', '1/2', '5/3', '1'], answerIndex: 2 },
      { id: 'jee-gk-8', tag: 'JEE Main 2020', question: 'v-t graph: rises 0→4 m/s (0–2s), flat 4 m/s (2–3s), drops to -2 m/s at 5s (crossing t-axis at S = 4.333 s), returns to 0 at 6s. Total distance in 6 s:', options: ['12 m', '49/4 m', '11 m', '37/3 m'], answerIndex: 3 },
      { id: 'jee-gk-9', tag: 'JEE Main 2026', question: 'v-t plot: triangle +5 m/s (0–20 s) and triangle -5 m/s (20–40 s). Total distance travelled and average velocity in 40 s:', options: ['25 m and zero', '50 m and zero', '100 m and zero', '100 m and 2.5 m/s'], answerIndex: 2, diagramSvg: '<svg viewBox="0 0 220 120" class="h-28 w-auto stroke-current text-slate-800 dark:text-slate-200" fill="none" stroke-width="2"><line x1="20" y1="60" x2="200" y2="60"/><line x1="30" y1="15" x2="30" y2="105"/><polyline points="30,60 70,25 110,60 150,95 190,60"/><text x="10" y="28" font-size="10" fill="currentColor" stroke="none">+5</text><text x="10" y="98" font-size="10" fill="currentColor" stroke="none">-5</text><text x="105" y="74" font-size="10" fill="currentColor" stroke="none">20</text><text x="182" y="74" font-size="10" fill="currentColor" stroke="none">40</text></svg>' },
      { id: 'jee-gk-13', tag: 'JEE Main 2023', question: 'Statement I: Area under velocity-time graph gives distance travelled. Statement II: Area under acceleration-time graph equals change in velocity.', options: ['Both Statement I and II are true', 'Statement I true, II false', 'Statement I incorrect, II true', 'Both false'], answerIndex: 0 },
      { id: 'jee-gk-15', tag: 'RE NEET 2026', question: 'Particle moves along straight line with s(t) = αt² - βt + γ (α = 1 m/s², β = 6 m/s, γ = 5 m). Average speed from t = 0 to 6 s:', options: ['0', '12', '6', '3'], answerIndex: 3 },
      { id: 'jee-gk-18', tag: 'JEE Main 2021', question: 'A scooter accelerates from rest for t₁ at constant rate a₁, then retards at constant rate a₂ for t₂ and comes to rest. Ratio t₁/t₂:', options: ['(a₁+a₂)/a₂', 'a₂/a₁', 'a₁/a₂', '(a₁+a₂)/a₁'], answerIndex: 1 },
      { id: 'jee-gk-19', tag: 'JEE Main 2021', question: 'A car accelerates from rest at rate α, then decelerates at rate β to rest in total time t. Total distance travelled:', options: ['4αβt²/(α+β)', '2αβt²/(α+β)', 'αβt² / [2(α+β)]', 'αβt² / [4(α+β)]'], answerIndex: 2 },
    ],
  },
]
