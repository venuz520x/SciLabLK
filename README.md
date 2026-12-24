# SciLab LK — React + TypeScript + Tailwind

A responsive virtual science laboratory for Sri Lankan Grade 10 and Grade 11 students.

## Requirements

- Node.js 18.18+ (Node 20 LTS recommended)
- npm 9+

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Production build

```bash
npm run typecheck
npm run build
npm run preview
```

## Project structure

```text
src/
  App.tsx       React app shell, navigation, library, progress and lab bridge
  data.ts       Practical library metadata extracted from the supplied edition
  components/
    SimulationLab.tsx  Native React/SVG model studio
  main.tsx      React entry point
  styles.css    Tailwind layers and SciLab LK visual system
public/
  labs/
    grade10.html  Original Sinhala Grade 10 practicals and SVG simulation engine
    grade11.html  Original Sinhala Grade 11 practicals and animated stage engine
```

## Build compatibility note

- The liquid-pressure jet animation uses `strokeDashoffset` keyframes rather than animating SVG `pathLength`. This avoids the Framer Motion / TypeScript target-type conflict reported by some CI builds while preserving the moving-water effect.

## Notes

- The React app shell uses React, TypeScript, Tailwind CSS, Framer Motion and Lucide React.
- A native React + SVG simulation studio is included in each selected practical workbench. It currently provides ten interactive model families: cell explorer, photosynthesis, cardiac circulation, wave motion, geometric optics, reaction rate, liquid pressure, distillation, atomic structure and force/motion. Each model includes play/pause, reset, speed and a science-specific parameter control.
- The supplied Grade 10 and Grade 11 Sinhala lesson bodies and their practical-specific animation scripts are retained as same-origin lab documents below the React simulation studio. The React app opens the relevant chapter and tracks progress when students use the lab navigation.
- Progress, theme and language preferences are saved in local storage.
- The project does not require a database or API key.
- The simulation artwork is authored as responsive SVG and animated with Framer Motion; no external image assets are required for the native models.
- The lab documents are intentionally served from `public/labs` so the parent React app can communicate with the embedded lab documents and preserve all original interactions.
