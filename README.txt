SciLab LK TypeScript build fix

Fixes the TS2740 error where SceneKind was extended in Science3DScene.tsx
but SimulationLab.tsx did not define matching SceneInfo entries.

How to apply:
1. Extract this patch at the root of your current SciLab LK project.
2. Allow it to replace src/components/SimulationLab.tsx.
3. Keep your current src/components/Science3DScene.tsx (the one that declares
   the expanded SceneKind union).
4. Run: npm run build

The replacement adds SceneInfo entries for all 14 added SceneKind values:
excretion, reproduction, virus, food-tests, sodium, fungus,
plant-propagation, flower, germination, buoyancy, conductivity,
plant-response, phototropism, plant-growth.

This is a focused patch for the reported TS2740 error. It does not replace
other project files or claim to verify the deployment/browser build.
