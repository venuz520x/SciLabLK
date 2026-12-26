# SciLab LK

A React, TypeScript and Vite virtual science lab for Sri Lankan Grade 10 and 11 learners.

## Start

Install Node.js 20 or newer, then run

    npm install
    npm run dev

Open the local address printed in the terminal. Use Practicals to select a grade and lesson. Lab bench opens the acid–base titration. The language switch changes the interface between Sinhala and English.

## Included

- Grade 10 and 11 lesson libraries, activity selectors, step playback, observation notes and original Sinhala guides.
- A shared Three.js classroom bench with drag-to-rotate, zoom, reset, reduced-motion support and a lower-cost rendering mode.
- Grade 10 step-specific scientific diagrams in Board view and topic-specific 3D models. Grade 11 includes tissue, photosynthesis, separation, wave, optics and human-body models.
- The interactive titration bench has draggable apparatus, stopcock controls, live readings, hints, a results table and a printable report.
- Observation notes in the standard workbench are stored in the current browser.

## Model limits

The curriculum models are simplified teaching visualizations. Several activities share model-building components and some use a shared topic animation with activity-specific settings. They do not all reproduce the full free-form apparatus manipulation of the titration bench. Review the diagrams and lesson content with a science teacher before classroom use. Real practicals require teacher supervision.

## Checks

    npm run typecheck
    npm run build
    npm run preview

The 3D views require WebGL. If it is unavailable, curriculum lessons offer a Board view. The titration bench displays a WebGL availability message.

## Botanical models

Plant scenes use curved, veined leaf surfaces, tapered stems and subtle movement. The touch-response model folds mimosa leaflets and the light-response model bends the shoot. Plant tissue views are schematic microscope illustrations.

## Hands-on practicals

Open Practicals, select a lesson and choose an activity. The bench displays the apparatus and a highlighted interaction point. Drag a tool to the point, or select it and then select the point. For a leaf cut, select the scissors and drag across the marked line. For a peel, select the tweezers and pull the highlighted area to the right. Drag a dial to turn it. Keyboard users can select a tool and activate the highlighted target with Enter.

The microscope sequence includes cutting, lifting the specimen, adding water, mounting the coverslip, placing the slide and focusing. Students can record observations after completing the interaction. Explanations remain behind the recorded observation. The next activity can be opened from the notebook.

The bench uses lightweight 3D models where WebGL is available, with schematic fallbacks. The original topic models and the new interaction recipes cover the existing activity library. These are simplified simulations. Some interactions use a shared tool or model and do not yet reproduce every physical movement or every textbook procedure. A science teacher should review the content and specimen representations before classroom use.

## Vibrant fantasy theme edition

This edition adds a colourful blue, violet, pink and cyan visual theme inspired by a fantasy science-lab setting. The homepage uses an optimized fantasy landscape image, while navigation, learning-space cards, practical cards, progress panels and buttons share a glass/neon visual style. The same palette is applied to the embedded Grade 10 and Grade 11 practical pages. This is a presentation update; the existing practical data, 3D models, lab interactions, local progress storage and Sinhala/English controls are retained.

The hero artwork is stored at `public/art/scilab-fantasy-world.webp`.
