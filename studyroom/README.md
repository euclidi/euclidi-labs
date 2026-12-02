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

## 0.6 major browser workbench

New raster workflow: PNG/JPEG/WebP stamp tips with pressure floor, ceiling, and spacing; clipped layers; rectangular and polygon lasso masks; constrained brushes, flood fill, clear, grayscale, invert, brightness, contrast and saturation. Free layout provides independent draggable/resizable reference panels in the reference desk (not unrestricted floating OS windows). Keyboard and radial tool selection are configurable; pen barrel mappings depend on device/browser events. Reference analysis includes edge detection, five-value posterization, sampled palette and two-point measurement; reference queues have exact SHA-256 deduplication (up to 64 MiB/file), bookmarks and recent history. Archive search, sorting and tags; timed breaks and paused routine recovery in workspace saves. Existing project and portable workspace formats are backward compatible. Stamp and shortcut preferences are device-local; they do not transfer with portable workspaces. All files and processing remain local. Browser acceptance suite extended; new revision runtime results and deployment are not yet confirmed.
