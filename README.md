# SciLab LK — React Virtual Science Laboratory

A React + TypeScript + Tailwind virtual science laboratory for Sri Lankan Grade 10 and Grade 11 students.

## Native React animation conversion

The practical workbench no longer loads Grade 10 or Grade 11 legacy HTML documents in an iframe. The original experiment-specific scenes have been moved into the React application:

- **Grade 10:** 50 practical activities with 5 guided SVG scene states each (250 scene states total). The original scientific scene geometry and Sinhala step descriptions are retained in TypeScript/JSON data. React owns activity selection, step state, playback, speed, progress and rendering.
- **Grade 10 — Living characteristics:** the former multi-panel lesson has its own React/SVG studio with 14 activity models: microscope specimens, photosynthesis/food web, CO₂ and O₂ respiration models, Mimosa response and phototropism, excretion, sexual/asexual/vegetative reproduction, auxanometer growth, biological organization, movement, breathing, virus replication, and growth/development. Controls include microscope magnification, light, control setup, elapsed time, plant growth, organism selection and motion.
- **Grade 11:** 32 practical activities, 34 setup/specimen options and 123 guided SVG scene states. The original SVG drawings are bundled as scene data and mounted by React. Specimen cutting, adding a water drop, specimen placement, cover-slip placement and microscope magnification are React-selected animation states.
- **Motion:** Experiment-specific SVG motion is scoped in the React stylesheet (bubbles, drips, flames, stirring, waves, rays, heartbeat, breathing, cell division, chromatography/distillation flow and slide-preparation actions). Framer Motion manages scene transitions and reduced-motion preferences are respected.
- **Lesson content:** Sinhala aims, materials, methods, observations and safety notes from Grade 10 remain available in the React workbench. Grade 11 lesson titles, apparatus notes and stage descriptions are retained.

## Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Framer Motion for React transitions
- Lucide React icons
- Inline SVG scene engine for practical animations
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

- No runtime iframe or separate legacy lab HTML is required. Activity state, step changes, autoplay, playback speed and SVG stage rendering are controlled by React; the original experiment drawings are bundled as local scene data.
- Do not commit `node_modules/`, `.env` files or secrets.
- Real laboratory work involving chemicals, glassware, blades, flames or electricity must be carried out only under teacher supervision.
