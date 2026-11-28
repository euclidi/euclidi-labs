# Engine Playground

[Launch development build](https://euclidi.github.io/euclidi-labs/engine-playground/)

A 72-concept registry with 15 locally authored experiment entries and isolated runtime adapters. Search, browse, inspect, compare the shared material fixture, adjust complexity, reset, pause (where supported) and export configuration. Desktop orbit and touch controls. Local means code owned by this repository, not offline operation: pinned dependencies are fetched from CDNs.

## Assets

Khronos MetalRoughSpheres, Ed Mackey / Analytical Graphics, CC BY 4.0, reused unmodified; see assets/resource-library/gltf-render-fixtures/README.md and fixture license. Animated mannequin CC0 and Kenney prototype textures, original local licenses in resource-library. No new cover art. Procedural geometry deliberately used for controlled tests, not final environment art.

## Files

catalog.mjs is the declarative registry; app.mjs is lifecycle/UI; three.mjs and other.mjs are adapters. See SPEC, ROADMAP, STATUS. Serve from repo root using python3 -m http.server 8123. Run node engine-playground/test.mjs. Browser smoke uses Playwright. No telemetry.
