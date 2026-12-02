# Studyroom

[Open the browser edition](https://euclidi.github.io/euclidi-labs/studyroom/). Interactive design prototype for the separate Windows painting practice application. Import reference images or folders, choose a layout, start a timed study, draw on layers, and export the result. Files remain local to the browser. No account or backend needed.

See [SPEC](SPEC.md), [ROADMAP](ROADMAP.md), [STATUS](STATUS.md).

## Practice modes (0.2)

Study keeps references stationary; Slideshow advances unpinned panels at each timer interval; Trace overlays a selected reference with opacity and grayscale without changing the artwork; Lightbox enlarges a selected reference with display-only brightness and grayscale. Shuffle permutes each folder without duplicate images inside its cycle. Appearance has dark/light/system, accent, workspace lighting and interface scale controls, persisted locally.

## 0.3 workspace

Custom reference desk (1–8 panels, columns and per-panel spans), panel ordering, panning, independent slideshow intervals, guide positioning/rotation/scale, selection transforms, textured procedural brushes, pressure response presets, blend modes, layer naming/duplication and local IndexedDB recovery. Browser recovery is opt-in through Recover, not automatic replacement. Private files are not uploaded.

## 0.4 workbench

Practice routines with timed stages and archive-first progression, local study archive and contact sheets, reference thumbnails/favorites/exclusions and metadata duplicate removal, paper and comparison views, non-destructive rotation/mirror/pan/grid, brush cursor and presets, alpha lock, recent/custom colors, keyboard gestures and optional quiet notification. Workbench preferences are local; no telemetry. Use Recover for latest session, Workbench > Recovery history for bounded previous snapshots.

## 0.5 portable workspaces

Workbench > Named sessions saves independent local workspaces (up to 20, subject to available browser storage). Export complete workspace produces a documented binary `.studyroompack` containing layered PNG artwork, reference files and workspace metadata. Open complete workspace restores it. Original artwork-only `.studyroom` files remain supported. Portable limit: 512 MiB. No upload or remote account.
