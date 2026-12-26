# SciLab LK — Aurora edition

This edition keeps the Grade 10 and 11 practical collections and uses the
AP LAB visual system: the floating-island observatory backdrop, glass cards,
cyan, violet and pink gradients, and Outfit headings. Light and dark themes
are both available.

## Run locally

Install Node.js 20 or newer, then run from this folder.

```sh
npm install
npm run dev
```

Open the local address printed by Vite.

## Check and build

```sh
npm run typecheck
npm run build
npm run preview
```

The production output is in `dist/`. Serve it from the root of a web
server. The practical pages use root-relative URLs under `/labs/`.

## Using the platform

- Explore a grade or choose a subject from the overview.
- Search the practical library in Sinhala or English.
- Open a practical to load its original guided laboratory.
- Use My Progress to reopen recently visited modules.
- Language, theme and progress are saved in the browser on this device.
- Existing practical workbooks retain their own local storage behavior.

## Interactive titration bench

Choose **Lab bench** in the navigation or open `/#titration`.
Drag the highlighted tool to its target, or select it in the tool tray
and then select the target. Follow the Sinhala instructions to fill the
burette, transfer 20.00 mL of 0.10 M NaOH and add BTB. Remove the funnel,
then open the stopcock or add individual 0.10 mL doses. Record the
green endpoint to calculate the HCl concentration from the readings.
An overshoot turns the indicator yellow; reset to try again.

Bench and Board switch between the 3D scene and an instructional diagram.
The report, zoom and optional sound controls are available around the
bench. The simulation models an ideal strong acid–strong base titration
at 25 °C. The indicator colour is an approximation of BTB's transition.
This virtual exercise does not replace teacher-supervised laboratory work.

The reusable bench scene and apparatus are in `src/components/lab/`.
Three.js is loaded when the bench is opened. Lower-power devices use
transparent glass in place of the desktop refraction pass.

## Project notes

The React shell is in `src/App.tsx`, the original styles are in
`src/styles.css`, and the theme is in `src/aurora.css`.
The WebGL scene engine and original practical pages remain in the project.
No database, login or API key is required.

The interface uses a static hero image when WebGL initialization fails.
External fonts are optional and fall back to system fonts when unavailable.
Physical experiments require teacher supervision.
