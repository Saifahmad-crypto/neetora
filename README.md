# NEETORA

A NEET preparation platform built with React, TypeScript, Vite, Tailwind CSS, Three.js, and Supabase.

## Key Features

- **3D Lab (`/3d-lab`):**
  - **Biology Digital Anatomy Atlas:** 26+ meshopt/WebP-compressed GLB models (Human Heart, Brain, Lungs, Kidney, Human & Plant Cells, Digestive System, Ear, Skin, Blood Cells, Chloroplast, Cell Membrane, Bacteria, Virus, Skeleton, Spine, Muscles, etc.) plus procedural simulators (DNA, Cell Division, Muscle Contraction, Nerve Impulse).
  - **Physics & Chemistry Simulators:** 36+ interactive Three.js simulators with **Realistic**, **Cartoon**, and **Neon** styles.
  - **Touch-First Controls:** 1-finger rotate, 2-finger pinch-zoom & pan, Labels on/off toggle, Previous/Next structure navigation, and Continue Learning.
- **Practice & Mocks:** NCERT Practice, PYQ Practice, Practice Sheets, Mock Tests, BioHack / PhyHack / ChemHack, and Friend Battle.
- **Track & Revise:** Study Planner, Analytics, Revision Centre, Notes & Formulas, Backlog Manager, NEET Toolkit, and Leaderboard.
- **AI NEET Tutor:** Interactive doubt-solving assistant.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide React
- **3D:** Three.js (`OrbitControls`, `GLTFLoader`, `MeshoptDecoder`, `RoomEnvironment`)
- **Backend & Auth:** Supabase
- **Testing:** Vitest, Playwright

## Local Development

```bash
npm install
npm run dev
```

## Build & Test

```bash
npm run build   # TypeScript check, Vite client + SSR build, and route prerendering
npm test        # Run Vitest unit tests
```
