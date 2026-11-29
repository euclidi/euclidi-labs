# Engine Playground

[Launch development build](https://euclidi.github.io/euclidi-labs/engine-playground/)

A 74-concept registry with 58 locally authored experiment entries and isolated runtime adapters. Search, browse, inspect, compare the shared material fixture, adjust complexity, reset, pause (where supported) and export configuration. Desktop orbit and touch controls. Local means code owned by this repository, not offline operation: pinned dependencies are fetched from CDNs.

## Assets

Khronos MetalRoughSpheres, Ed Mackey / Analytical Graphics, CC BY 4.0, reused unmodified; see assets/resource-library/gltf-render-fixtures/README.md and fixture license. Animated mannequin CC0 and Kenney prototype textures, original local licenses in resource-library. No new cover art. Procedural geometry deliberately used for controlled tests, not final environment art.

## Files

catalog.mjs is the declarative registry; app.mjs is lifecycle/UI; three.mjs, other.mjs, experiments.mjs audio-lab.mjs, gameplay.mjs, autonomy.mjs and playcanvas.mjs are adapters. New physical exhibits use explicitly labeled custom approximations. The audio adapter includes HRTF spatialization, convolution, synthesis and live FFT. See SPEC, ROADMAP, STATUS. Serve from repo root using python3 -m http.server 8123. Run node engine-playground/test.mjs. Browser smoke uses Playwright. No telemetry.

Version 0.3 adds genuine PlayCanvas lighting/material variants, 20 gameplay/autonomy concepts, favorites and configuration save/import. See STATUS.md for actual test coverage and implementation limits.

## 0.4 matched reference games

Snake and original maze chase each run in three genuine native rendering backends: Canvas 2D, DOM/CSS and raw WebGL 2. Shared deterministic JS rules and scene commands isolate rendering differences; compare panes independently. Select Reference games in the library. Direct links: [Snake](https://euclidi.github.io/euclidi-labs/engine-playground/?experiment=arcade-snake) and [Maze chase](https://euclidi.github.io/euclidi-labs/engine-playground/?experiment=arcade-maze). See STATUS for verification limits.

## 0.5 expanded arcade backends

Both reference games now have five genuine renderer paths: native Canvas 2D, DOM/CSS, raw WebGL 2, PixiJS 8.6.6 graphics and Phaser 3.90 graphics. Five selectable palette treatments are available on each. The game rules remain shared; these are renderer comparisons, not independent language implementations. See STATUS for limitations.

## 0.6 independent logic and native exhibits

C/WASM Snake uses compiled independent rules with a Canvas 2D presentation. Rebuild flags are in snake-wasm.mjs. New analytic IK and procedural connected caves use native Canvas 2D without a 3D engine. See STATUS for tests and limitations.

## 0.7 native GPU compute

GPU particles and Particles include a raw WebGL 2 transform-feedback simulation and a CPU Float32Array/Canvas 2D baseline. Both use matched deterministic initial states and equations; compare independently. Inspect reports frame rate and CPU submission cost, not GPU execution time. Complexity controls 1,000–15,000 particles. See STATUS for verified and pending checks.
