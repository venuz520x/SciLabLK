# SciLab LK — React + TypeScript + Tailwind

A responsive virtual science laboratory for Sri Lankan Grade 10 and Grade 11 students.

## Requirements

- Node.js 18.18+ (Node 20 LTS recommended)
- npm 9+
- A modern browser with WebGL enabled for interactive 3D models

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
  data.ts       Grade 10 and Grade 11 practical library metadata
  components/
    SimulationLab.tsx    Lesson-specific 3D model panel and controls
    Science3DScene.tsx  Self-contained WebGL 3D geometry and animation engine
  main.tsx      React entry point
  styles.css    Tailwind layers and SciLab LK visual system
public/
  labs/
    grade10.html  Original Sinhala Grade 10 practicals and animation engine
    grade11.html  Original Sinhala Grade 11 practicals and animation engine
```

## Textbook-aligned 3D models

The lesson mapping follows the uploaded Grade 10 and Grade 11 Sinhala-medium Science textbooks. Every lesson in the 23-module library has a matching interactive 3D model:

- **Grade 10 (17 lessons):** chemical basis of life, linear motion, atomic structure, Newton's laws, friction, plant and animal cells, mole concept, characteristics of living things, resultant force, chemical bonding, moment of a force, equilibrium, living world, continuity of life, liquid pressure, changes in matter and rate of reaction.
- **Grade 11 (6 lessons):** living tissues, photosynthesis, separation of mixtures, waves, geometrical optics and human body processes.

The 3D model view uses the browser's built-in WebGL API; no separate 3D runtime or external model download is required. Drag to rotate, scroll or pinch to zoom, and use the Play/Pause, Reset, speed and lesson-specific slider controls. Labels and part keys are bilingual. The 3D models are simplified teaching representations and are not drawn to scale.

The Grade 10 and Grade 11 source practical pages remain available below the 3D model panel. Their Sinhala instructions and step-by-step activities are retained; the existing SVG illustrations receive a restrained perspective/depth treatment so labels remain easy to read. The Grade 10 chemical-basis material (textbook opening pages) and Grade 11 living-tissues diagrams and meristem descriptions (textbook opening pages) informed the model presentation and terminology.

## Other notes

- The React app shell uses React, TypeScript, Tailwind CSS, Framer Motion and Lucide React.
- The source practical pages are served from `public/labs` so the parent app can communicate with the embedded pages and preserve their interactions.
- Progress, theme and language preferences are saved in local storage.
- The project does not require a database or API key.
