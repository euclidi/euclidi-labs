# Studyroom full-scope completion ledger

Baseline 2026-12-02. Fixed 20 acceptance groups, each worth 5 points. Score 0 missing, 0.5 partial (including implemented but unverified), 1 acceptance complete. This is scope coverage, not elapsed time or effort. Reassess with evidence each pass; never shrink denominator or mark untested features complete.

| Group | Score | Acceptance / outstanding |
|---|---:|---|
| Local reference import | 1 | Multiple image/folder import, drop, per-panel navigation; browser test reference loading passed v0.4. |
| Slideshow and timing | 0.5 | Shuffle, pins, independent intervals exist; timer progression/endurance and queue edge cases need validation. |
| Workspace docking | 0.5 | Custom grid; free docking and saved arbitrary arrangements outstanding. |
| Trace/lightbox/comparison/paper | 0.5 | Modes exist; physical-screen and alternating comparison UX, trace alignment validation outstanding. |
| Appearance/accessibility | 0.5 | Themes and preferences; complete contrast, keyboard and responsive review needed. |
| Raster brushes/pen | 0.5 | Brush basics; custom import, pressure calibration, natural quality and actual stylus verification outstanding. |
| Layers/editing | 0.5 | Blend, alpha lock, filters; clipping masks and advanced adjustments outstanding. |
| Selection/transforms | 0.5 | Rectangle transforms; proper masks and selection-constrained drawing outstanding. |
| Drawing ergonomics | 0.5 | Cursor, presets, pan/mirror; customizable shortcuts/radial menu/pen mapping outstanding. |
| Timer visuals/atmosphere | 0.5 | Preliminary timer art and optional tone; high-fidelity artwork, optional textures/audio outstanding. |
| Practice routines | 0.5 | Stages and archive progression; breaks, unattended timer tests, recovery of routine state outstanding. |
| Reference library/analysis | 0.5 | Thumbnails, favorites, exclusions, simple analysis; bookmarks/history, hash dedup, measurement/edge/value isolation outstanding. |
| Study archive | 0.5 | PNG archive/contact sheets; search, sort, tags, session-level grouping and comprehensive tests outstanding. |
| Session persistence | 0.5 | Rolling recovery and now named/portable workspace; round-trip tests pending, exact complete state portability outstanding. |
| Recording | 0.5 | Browser artwork recorder, memory cutoff; disk streaming and hour-long validation outstanding. |
| Performance/reliability | 0.5 | Storage guard; tile undo, incremental large-library loading and endurance benchmarks outstanding. |
| Native Windows executable | 0.5 | Initial separate prototype delivered earlier; current parity, packaging and Windows runtime verification outstanding. |
| Local/offline ownership | 0.5 | Local-first browser data; offline browser caching/native offline validation and portable format tests outstanding. |
| Professional visual polish | 0.5 | Functional design, real CI captures; final coherent iconography, timer art and owner visual review outstanding. |
| End-to-end acceptance | 0.5 | v0.4 desktop/mobile tests and Pages passed; comprehensive coverage, physical tablet, native Windows and recording endurance outstanding. |

**Baseline: 52.5/100 = 52.5%; remaining 47.5%.** This conservative baseline includes partial engineering implementations. No percentage-point gain claimed for v0.5 until its new acceptance checks pass; persistence still partial. Evidence: v0.4 CI [46825215052](https://github.com/euclidi/euclidi-labs/actions/runs/46825215052) and Pages [46825212038](https://github.com/euclidi/euclidi-labs/actions/runs/46825212038). New v0.5 syntax only checked at commit time. Native executable and physical hardware not reverified.

## 0.6 major implementation pass — evidence pending

Fixed denominator and criteria retained. New code materially advances workspace docking, raster brushes/pen, layers/editing, selection/transforms, drawing ergonomics, practice routines, reference library/analysis, archive and persistence (9 groups). Browser suite now exercises pixel invariants, stamp import, normalized floating geometry, reference palette/measurement and hash dedup, configurable shortcut/radial menu, routine break and recovery, and archive search. Previous 0.5 dedicated browser and storage checks passed; latest expanded tests have been submitted to GitHub Actions but have not yet returned a confirmed pass. No category is upgraded merely for code presence. Verified ledger remains 52.5% pending acceptance evidence; 80% target not yet achieved. Native, physical pen, endurance, free whole-workspace docking, session archive grouping, and complete portability remain outstanding.
