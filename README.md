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
  art/
    science-laboratory-hero.webp  Custom hero and subject artwork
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
- The About page focuses on the SciLab LK learning mission and laboratory safety.
- The project does not require a database or API key.
- The React home page and practical cards use a compressed custom science-laboratory artwork in `public/art/science-laboratory-hero.webp`; native simulation scenes remain responsive SVG animated with Framer Motion.
- The lab documents are intentionally served from `public/labs` so the parent React app can communicate with the embedded lab documents and preserve all original interactions.


## Deploy to GitHub Pages

This repository is configured for the project URL `https://mitsuhaai-team.github.io/tes/`.
The GitHub Pages workflow is in `.github/workflows/deploy.yml`. It builds the app with
`GITHUB_PAGES=true` so Vite uses `/tes/` as its base path. The original grade lab
iframes also use Vite's `BASE_URL`, so their paths work from the repository subpath.

1. Push the project root (the folder containing `package.json`) to the `main` branch.
2. Open **Settings → Pages** in the `MitsuhaAI-Team/tes` repository.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Open the **Actions** tab and wait for **Deploy SciLab LK to GitHub Pages** to finish.
5. Visit `https://mitsuhaai-team.github.io/tes/`.

The Vite base path defaults to `/` outside the GitHub Pages workflow, so this setup
does not change the normal Vercel deployment path.
