# SciLab LK — React + TypeScript + Tailwind

A responsive virtual science laboratory for Sri Lankan Grade 10 and Grade 11 students.

## Requirements

- Node.js 18.18+ (Node 20 LTS recommended)
- npm 9+
- A modern browser for interactive practicals and animations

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
    Science3DScene.tsx  Self-contained WebGL 3D geometry and animation engine
  main.tsx      React entry point
  styles.css    Tailwind layers and SciLab LK visual system
public/
  labs/
    grade10.html  Original Sinhala Grade 10 practicals and animation engine
    grade11.html  Original Sinhala Grade 11 practicals and animation engine
```

## Practical content retained

The practical pages contain their own lesson-specific activities and interactive simulations. The shared, repeated 3D model panel has been removed from individual practical pages so it does not interrupt the practical guide. The homepage's decorative 3D artwork remains.

The existing Grade 10 and Grade 11 practical collections are retained:

- **Grade 10 (17 lessons):** chemical basis of life, linear motion, atomic structure, Newton's laws, friction, plant and animal cells, mole concept, characteristics of living things, resultant force, chemical bonding, moment of a force, equilibrium, living world, continuity of life, liquid pressure, changes in matter and rate of reaction.
- **Grade 11 (6 lessons):** living tissues, photosynthesis, separation of mixtures, waves, geometrical optics and human body processes.

The homepage 3D artwork uses the browser's built-in WebGL API. The repeated 3D panel previously shown inside every practical has been removed.

The Grade 10 and Grade 11 source practical pages remain available with their Sinhala instructions, step-by-step activities and embedded practical-specific animations.

## Other notes

- The React app shell uses React, TypeScript, Tailwind CSS, Framer Motion and Lucide React.
- The source practical pages are served from `public/labs` so the parent app can communicate with the embedded pages and preserve their interactions.
- Progress, theme and language preferences are saved in local storage.
- The project does not require a database or API key.
