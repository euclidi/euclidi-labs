# Momentum · 0.1.0-dev

[Open the editor](https://euclidi.github.io/euclidi-labs/momentum/). Start on the right foot, switch sides, or choose Body. Orbit by dragging and zoom with pinch or scroll. Click a view again to frame it. Choose a pose before adjusting joints. Save GLB downloads only the selected surface. Reset clears the whole session.

Requires WebGL2 and gzip DecompressionStream. The initial load transfers 42,592,437 bytes of model data. No sign-in, Companion, remote character service or model upload is used.

## Reproduction

Beside the Labs checkout clone https://github.com/azakhary/humanoit at 7c9c8984a696cb7cc65d9bc0a5bf421b79cc6da4 as humanoit. Run npm ci there. From this directory temporarily link node_modules to ../../humanoit/node_modules and run their esbuild 0.28.2 on editor.js with --bundle --minify --format=esm --outfile=studio.js then remove the link. The local Three.js 0.181.2 bundle and split data are required for direct branch Pages serving.

Extract Meta MHR v1.2.2 common and lod0 release ZIPs into a single assets folder. Run Humanoit's scripts/body/pack.py with MHR_ASSETS_DEST set to its parent. Split Addons/body/momentum.fmr into 3,000,000 byte decimal parts starting at 00 for transport. See [notices](credits.txt). No private Humanoit preview files are distributed.
