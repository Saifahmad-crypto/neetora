export interface JeePracticeItem {
  id: string
  question: string
  options: string[]
  answerIndex: number
  tag: string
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
]
