# SciLab LK — React Virtual Science Laboratory

A React + TypeScript + Tailwind virtual science laboratory for Sri Lankan Grade 10 and Grade 11 students.

## 3D practical animation system

All practical-scene illustrations now use interactive CSS 3D models rather than the former flat SVG animation stages. The same 3D scene system is used across the Grade 10 and Grade 11 practical workbenches.

- **Grade 10:** 50 practical activities are routed to dedicated 3D scene families for glassware, reactions, motion, forces, friction, equilibrium, atoms, mole-scale particles, bonding, biology, fluid pressure and waves.
- **Grade 10 — Living characteristics:** the 14-activity studio uses 3D models for microscope specimens, photosynthesis, gas exchange, respirometry, plant responses, excretion, reproduction, growth, biological organization, movement, breathing, virus replication and cell development. Activity controls update the scene.
- **Grade 11:** 32 practical activities use 3D biology, photosynthesis, separation, wave, optics and physiology scenes. Unused legacy SVG drawing payloads have been removed from the activity data.
- **Landing and catalogue artwork:** the hero illustration, Grade 10/11 artwork and practical cards also use layered CSS 3D objects.
- **Controls:** practical step playback, speed, pause/resume, reduced-motion preferences and pointer-based viewing-angle interaction are connected to the same 3D scene layer.

## 3D rendering details

The 3D scenes are authored as React elements with CSS perspective, preserve-3d transforms, layered depth, material gradients, reflections, lighting, contact shadows and particle motion. The wave and capillary scenes use 3D CSS geometry instead of their former SVG paths. The practical workbench displays one primary 3D scene rather than stacking a 3D model above a duplicate 2D schematic.

This implementation uses CSS 3D transforms rather than a WebGL/Three.js renderer. It keeps the project lightweight and avoids adding a new runtime dependency. Pointer movement adjusts the scene viewing angle on supported devices; the layout remains responsive on smaller screens.

## Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Framer Motion for React transitions
- Lucide React icons
- Interactive CSS 3D scene models for practical animations
- LocalStorage for theme, language and progress

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```

## GitHub Pages

The repository is configured for the `MitsuhaAI-Team/tes` project page. The included GitHub Actions workflow builds with `GITHUB_PAGES=true`, which sets Vite's base path to `/tes/`.

1. Push the project root (the folder containing `package.json`) to the `main` branch.
2. In GitHub repository Settings → Pages, set the source to **GitHub Actions**.
3. The workflow deploys the Vite `dist/` folder automatically.

Expected URL: `https://mitsuhaai-team.github.io/tes/`

## Notes

- No runtime iframe or separate legacy lab HTML is required. Activity state, step changes, autoplay, playback speed and 3D scene rendering are controlled by React.
- Do not commit `node_modules/`, `.env` files or secrets.
- Real laboratory work involving chemicals, glassware, blades, flames or electricity must be carried out only under teacher supervision.

## Build compatibility fix

The practical animation speed CSS variable (`--motion-speed`) is applied to regular React wrapper elements, not directly to Framer Motion elements. Framer Motion now owns only enter/exit transitions. This avoids the `CSSProperties` versus `MotionStyle` type conflict seen on hosted builds while preserving pause, playback-speed, and scene animation CSS behavior.
