# Biology 3D Lab Design Rules (NEETORA)

Biology has its own visual and layout system, separate from Chemistry and Physics.
Do **not** reuse the Chemistry/Physics boxed card layout or instrument-panel theme for Biology, and do **not** modify Chemistry or Physics when updating Biology.

## 1. Feel & Layout
- Premium **digital anatomy atlas** — organic, calm, spacious, never a physics instrument panel.
- **Full-screen 3D model** as the hero, with no boxed card around it.
- Keep the same Neetora fonts (`Inter`, `Plus Jakarta Sans`) and navigation so the app still feels cohesive.
- Minimal floating top controls (`← All Labs`, title, style switcher, reset, fullscreen).

## 2. Labels & Inspection
- **Thin leader-line labels** (`1px` SVG lines with small dot markers) pointing directly to anatomical/molecular parts.
- Tapping a label **or** a 3D part focuses it, **gently fades the rest**, and **zooms the camera smoothly** toward that part.
- **Slide-up bottom sheet** displays:
  - Part name & category
  - Short 2–3 line NCERT note
  - Related NEET PYQs (year, prompt, concise answer)
  - `"Show all"` button to zoom back out and restore opacity.

## 3. Navigation Through Processes
- Use a **story timeline with named stages** (e.g., `Backbone`, `Base Pairs`, `Helix Pitch`, `Full Atlas`) instead of plain numeric sliders.
- Include Play / Pause and Speed (`0.5×`, `1×`, `1.5×`) controls. Play rotates the hero model on structural views and auto-advances stages on process views (pausing automatically while a part is being inspected).

## 4. Visual Palette & Three Styles
- Use Biology's own palette file (`src/data/biology/bioAtlasTheme.ts`) for tissues and cells:
  - **Realistic (`Tissue`):** soft translucent tissue tones, light clearcoat, calm organic background.
  - **Cartoon (`Illus`):** friendly illustrated 3-step cel shading with soft dark outlines.
  - **Neon (`Fluor`):** authentic darkfield **fluorescence microscope** look (`DAPI` blue, `GFP` teal-green, `mCherry` coral, `YFP` gold) — no stars/galaxy, no glow on text.
- Soft, rounded, natural shapes with gentle living breathing/floating motion.

## 5. Data & Engineering
- One dedicated NCERT data file per Biology topic (e.g., `src/data/biology/dnaData.ts`).
- Lazy-load every Biology Atlas view and canvas in separate chunks.
- Smooth on budget Android phones (`dpr <= 2`, pause when off-screen/hidden, FPS quality guard, WebGL unavailable fallback).
- Never use emojis or heavy post-processing bloom libraries.

## 6. Reference Implementation
- **DNA Atlas:** `/3d-lab?sim=dna` (`BioAtlasDnaView.tsx`, `DnaAtlasCanvas.tsx`, `dnaData.ts`).
