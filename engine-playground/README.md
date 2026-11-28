# Engine Playground

[Launch development build](https://euclidi.github.io/euclidi-labs/engine-playground/)

A 72-concept registry with 53 locally authored experiment entries and isolated runtime adapters. Search, browse, inspect, compare the shared material fixture, adjust complexity, reset, pause (where supported) and export configuration. Desktop orbit and touch controls. Local means code owned by this repository, not offline operation: pinned dependencies are fetched from CDNs.

## Assets

Khronos MetalRoughSpheres, Ed Mackey / Analytical Graphics, CC BY 4.0, reused unmodified; see assets/resource-library/gltf-render-fixtures/README.md and fixture license. Animated mannequin CC0 and Kenney prototype textures, original local licenses in resource-library. No new cover art. Procedural geometry deliberately used for controlled tests, not final environment art.

## Files

catalog.mjs is the declarative registry; app.mjs is lifecycle/UI; three.mjs, other.mjs, experiments.mjs audio-lab.mjs, gameplay.mjs, autonomy.mjs and playcanvas.mjs are adapters. New physical exhibits use explicitly labeled custom approximations. The audio adapter includes HRTF spatialization, convolution, synthesis and live FFT. See SPEC, ROADMAP, STATUS. Serve from repo root using python3 -m http.server 8123. Run node engine-playground/test.mjs. Browser smoke uses Playwright. No telemetry.

Version 0.3 adds genuine PlayCanvas lighting/material variants, 20 gameplay/autonomy concepts, favorites and configuration save/import. See STATUS.md for actual test coverage and implementation limits.
