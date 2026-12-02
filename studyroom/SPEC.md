# Studyroom specification

Minimal reference-first art practice. Browser edition is a design and interaction companion to the native Win32 application, not a replacement. Scope: flexible reference arrangements with individual folder queues; time intervals and optional visual metaphors; raster painting with pressure, stabilization, brushes, layers, colors, editing, export, project persistence and recording. Canvas raster API selected for the browser artwork surface; native DOM controls for interface. Reference images supplied by the user stay local. Default canvas 1200×900, customizable. No telemetry.

## Practice modes and appearance

Manual study, timed slideshows, non-destructive trace overlay, reference-only lightbox, shuffled folder cycles, individual pin controls, dark/light/system themes, accent presets, workspace lighting and interface scale. Appearance and trace guides must never change exported/recorded artwork. Browser implementation first; port approved behavior to native Windows after playtesting.

### 0.3 extension

Custom grid arrangement and per-panel timing; reference panning; independently movable and lockable trace guide; selection transforms; pressure response; blend modes; device-local recoverable artwork and reference session. Layout is a configurable grid, not arbitrary floating windows. Maintain independent browser and native implementations.

## Approved workbench quality-of-life direction

Utilitarian, affordable, local-first studio: routine builder, archive/contact sheets, reference library, presentation-only analysis, drawing ergonomics, compact optional controls, recovery history. No compulsory cloud, social reward systems, subscription, or decorative distractions. Preserve actual artwork independent of visual modes. Full approved audit remains the backlog, not all implemented in 0.4.

Portable workspace format v1: UTF-8 magic `STUDYROOM-PACK-1` plus newline, little-endian unsigned 32-bit JSON header length, UTF-8 JSON metadata, then layer PNG blobs and reference file blobs in header order. Metadata includes lengths, filenames, reference queues, layout, view, active layer, blend and alpha-lock state and practice settings. No arbitrary executable content. Limits: 512 MiB total, 8 MiB header, 4096² artwork, eight layers/panels. Independent named local sessions are separate from rolling recovery.
