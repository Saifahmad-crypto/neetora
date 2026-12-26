# 3D Lab Rules (NEETORA)

Follow these rules for every 3D Lab simulator added to `/3d-lab`.

## 1. Layout, Components & Theme
- Reuse the VSEPR page's layout, compact single-row header, card switcher, desktop side panel, mobile bottom sheet, and `Fullscreen / Exit` controls.
- Reuse Neetora's fonts (`Inter`, `Plus Jakarta Sans`), spacing, borders, and single primary accent (`#087F70` light / `#20A889` dark).
- Full light and dark mode support (`hideDefaultHeader` and `hideFloatingFab` on `/3d-lab`).

## 2. Visual Direction & Shared Style System
- Every simulator must support the 3 shared visual styles via `src/components/lab/labTheme.ts`: **Realistic** (default), **Cartoon**, and **Neon**.
- Always ask for semantic tokens (`createTokenMaterial`, `getLabTheme`, `createStyledLabelSprite`, `applyLabStyleEnvironment`, `createLabStyleLights`, `createLabStyleFloor`) — never hard-code raw colours or materials in new simulators.
- **Realistic:** PBR `MeshPhysicalMaterial` with light clearcoat, `RoomEnvironment`, soft contact shadow, ACES filmic tone mapping, calm studio background.
- **Cartoon:** 3-step `MeshToonMaterial`, clean dark outlines, flat colours, crisp blob shadow, subtle bounce only on selection/shape change.
- **Neon:** Deep navy (`#0B1220`), restrained emissive edges, no stars/galaxy, zero glow on text/UI, cheap fake glow skipped on weak phones.
- **No** bloom post-processing libraries, purple-blue gradients, glassmorphism, or emoji icons.
- Side atoms in matte off-white (`#F8FAF8` light / `#E8EEEC` dark); primary/central atoms in theme teal (`#087F70` / `#20A889`) or clean dark charcoal where needed.
- Always use `attachVisibilityPause()` to pause rendering when off-screen or when the tab is hidden, and `FpsQualityGuard` to step down shadows/halos on sustained frame drops.

## 3. Labels, Framing & Controls
- Label objects directly in the 3D view using crisp `THREE.Sprite` canvas labels (element symbols, orbital names, bond types, angle values where relevant).
- Auto-fit the camera using bounding-box radius + camera `fov`/`aspect` so the full model stays visible on load, shape/molecule switch, reset, resize, `360px` mobile, desktop (`1366px`), and fullscreen.
- Support drag to rotate, pinch/scroll to zoom (`OrbitControls`), and a **Reset view** button.
- Every animated/step-based simulator must include **Play**, **Pause**, and **Speed** controls (`0.5×`, `1×`, `1.5×`).

## 4. Performance & Reliability
- Lazy-load every simulator component in a separate chunk so initial app load and PWA stay lightweight.
- Cap `devicePixelRatio` at `1.75`; dispose geometries, materials, textures, and renderer cleanly on unmount.
- Keep smooth frame rates on budget Android phones.
- Show a clean **WebGL unavailable** fallback message with the NCERT data panel still usable.

## 5. NCERT Accuracy & Data Structure
- Use **only NCERT facts** — no speculative or unverified values.
- Keep all data for each simulator in **one dedicated file** per topic (e.g., `src/data/chemistry/vseprData.ts`, `src/data/chemistry/hybridisationData.ts`) for easy review against NCERT.

## 6. Workflow
- **Show the plan first** before writing simulator code.
- After building, run `npm run build` and `npm test`, verify in the browser at `360px` and desktop (`1366px`), and share screenshots (if Chrome remote debugging is available).
