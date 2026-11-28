Three.js r170, exact upstream file `build/three.module.min.js` from https://github.com/mrdoob/three.js/tree/r170. Upstream Git blob SHA 282d1087068fab752a7e59b65aaa61c8b0a4be8c. MIT license, included locally; no runtime CDN. The renderer is a separate optional presentation path and does not change solver results.


The staging build bundles @dimforge/rapier3d-compat 0.17.3 through pinned Vite; the compatibility bundle embeds WASM and copies its package license. See stage-deps.mjs. No runtime CDN. Source-only checkout can run the explicit mechanical approximation if the generated rapier-runtime.mjs is absent.
