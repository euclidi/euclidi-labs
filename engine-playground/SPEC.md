# Approved Revision 2 — retained scope

Architecture C: modular independent engines, 72 concepts in nine categories, 15 visual directions, six reusable environments (Courtyard, Workshop, Wilderness, District, Chamber, Movement Grounds), Explore, Compare, Inspect, Stress and Compose modes; true engine implementations with no emulation; Svelte/TypeScript/Vite, WASM, glTF/KTX2, IndexedDB, Web Workers, Playwright/Vitest, static GitHub Pages; Model Archive integration, offline caching, controls and reusable source.

The authoritative concept and style names are in catalog.mjs. Each local variant has an actual adapter; reference-only and unsupported are not local implementations. Compare currently shares the material fixture, not synchronized cameras or controlled benchmarks. Export is configuration only. No native builds or external streaming hosts are provisioned.

Initial development implementation differs from approved stack: directly served ES modules because dependency installation and Vite compilation are inaccessible in the connector-only environment. Phaser 3 is pinned, not approved Phaser 4. These are disclosed temporary deviations, not claims of completion or substitutions for absent engines. No engine is mislabeled.
