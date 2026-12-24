# SciLab LK — React Virtual Science Laboratory

A React + TypeScript + Tailwind virtual science laboratory for Sri Lankan Grade 10 and Grade 11 students.

## Native React animation conversion

The practical workbench no longer loads Grade 10 or Grade 11 legacy HTML documents in an iframe. The original experiment-specific scenes have been moved into the React application:

- **Grade 10:** 50 practical activities with 5 guided SVG scene states each (250 scene states total). The original scientific scene geometry and Sinhala step descriptions are retained in TypeScript/JSON data. React owns activity selection, step state, playback, speed, progress and rendering.
- **Grade 10 — Living characteristics:** the former multi-panel lesson has its own React/SVG studio with 14 activity models: microscope specimens, photosynthesis/food web, CO₂ and O₂ respiration models, Mimosa response and phototropism, excretion, sexual/asexual/vegetative reproduction, auxanometer growth, biological organization, movement, breathing, virus replication, and growth/development. Controls include microscope magnification, light, control setup, elapsed time, plant growth, organism selection and motion.
- **Grade 11:** 32 practical activities, 34 setup/specimen options and 123 guided SVG scene states. The original SVG drawings are bundled as scene data and mounted by React. Specimen cutting, adding a water drop, specimen placement, cover-slip placement and microscope magnification are React-selected animation states.
- **Motion:** Experiment-specific SVG motion is scoped in the React stylesheet (bubbles, drips, flames, stirring, waves, rays, heartbeat, breathing, cell division, chromatography/distillation flow and slide-preparation actions). Framer Motion manages scene transitions and reduced-motion preferences are respected.
- **Lesson content:** Sinhala aims, materials, methods, observations and safety notes from Grade 10 remain available in the React workbench. Grade 11 lesson titles, apparatus notes and stage descriptions are retained.

## Practical animation refinement

- Each standard practical now includes a custom animated process panel built from inline SVG and CSS motion (no stock animation images).
- The process panel is selected from the active practical: particle collisions, trolley/force motion, friction, balanced moments, atomic electron shells, cellular activity, liquid-pressure vectors, wave propagation, optics ray paths, filtration, recrystallization, solvent extraction, chromatography, distillation/condensation, photosynthesis exchange, breathing, kidney filtration, capillary/heart flow and neural impulses.
- A dedicated live-motion pause/resume control pauses the SVG animation layers without changing the guided experiment step.
- Playback speed now affects both guided step autoplay and the original Grade 10/11 SVG animation timing.
- Grade 11 separation and human-body practicals use different process details for their specific activities rather than one generic animation for the entire module.
- Grade 10 now has dedicated process models for the mole concept (virtual weighing and Avogadro-scale particle count) and chemical bonding (electron transfer for ionic bonding and electron sharing for covalent bonding). Moment-of-force and equilibrium-of-forces lessons are routed to distinct moment/vector models.
- The added process scenes are original inline SVG components with animated particles, forces, electron transfer, crystal formation, fluid flow and wave propagation; they do not rely on stock pictures or external animation assets.

## Dimensional practical scenes

The practical process panel now includes a second, depth-rendered scene built entirely from original React markup and CSS 3D geometry (no stock images, GIFs or raster illustration assets):

- Perspective camera stage with layered Z-depth, pointer parallax/orbit, ambient lighting, glass reflections, specular highlights, contact shadows and translucent materials.
- Subject-specific models: molecular structures and electron shells, a biological cell cutaway, a perspective trolley/force rig, a liquid-pressure vessel, layered 3D wave ribbons, optical lenses and rays, separation glassware, a photosynthesis plant model, and heart/lung/kidney/capillary/neuron models.
- Grade 10 Living Characteristics has dedicated apparatus and organism scenes: CO₂ absorber/limewater gas path, germinating-seed respirometer, six selected organism movement models, five breathing models, virus-host replication, cell development, Mimosa response and auxanometer pulley-pointer setup.
- The Grade 11 capillary practical has a separate arteriole-to-capillary-bed-to-venule model with red-cell flow paths; it is not reused from the heart scene.
- Pause/resume and playback speed are connected to the same workbench controls; the original 2D SVG diagram remains below as a scientific reference view.
- Reduced-motion preferences are respected. On desktop, move the pointer across the 3D stage to adjust its viewing angle.

The depth scenes use CSS 3D transforms and layered material shading rather than a Three.js/WebGL dependency, keeping the project lightweight and straightforward to deploy on GitHub Pages, Vercel and Cloudflare Pages.

## Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Framer Motion for React transitions
- Lucide React icons
- Inline SVG scene engine and custom CSS 3D model scenes for practical animations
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

## Build compatibility fix

The practical animation speed CSS variable (`--motion-speed`) is applied to regular React wrapper elements, not directly to Framer Motion elements. Framer Motion now owns only enter/exit transitions. This avoids the `CSSProperties` versus `MotionStyle` type conflict seen on hosted builds while preserving pause, playback-speed, and scene animation CSS behavior.
