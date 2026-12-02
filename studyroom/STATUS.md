# Status — 0.5.0-dev

Browser prototype: functional preset reference layouts, split resizing, input/drop files, timer, raster brush and fill, layers, color wheel, undo/redo, PNG and JSON project export, MediaRecorder artwork capture. Timer artwork is preliminary, not final high-fidelity art. Recording codec and hardware pen support depend on browser. Save project preserves artwork layers, not references or settings. No free docking or independent timer intervals yet.

Asset-first: consulted Drive catalog, README and workflow rules, manifest retrieval returned no readable text through connector; identified brush stamp, UI, font and anatomy reference categories. No private files copied; user supplies reference imagery, native raster operations and system fonts support prototype; final authored timer assets and brush textures outstanding.

JS syntax checked via parser. Full browser input, screenshots, shared CI profile and storage guard not executed in this environment. Deployment verification pending. No new cover art.

## 0.2 changes

Added explicit Study, Slideshow, Trace and Lightbox modes; folder shuffle permutation and pinning; opacity/grayscale trace guide excluded from artwork canvas; lightbox brightness, grayscale, flip and navigation; persisted appearance settings. Trace uses a fitted image overlay rather than a transformable reference layer. Lightbox is a reference viewer, not hardware brightness control. Asset manifest category inventory already available from prior pass; no new external assets required for these UI features. JS parse and shuffle permutation invariants (1–30 images, all starting positions) passed. Browser interaction, screenshot, storage guard and live Pages verification not run. Native executable unchanged.

Follow-up static correction: lighting above 100% mixes toward white, and interface scale applies to compact controls and labels. Live route verification attempted but inaccessible from this environment.

## 0.3 implementation

Custom reference grid with 1–8 panels, ordering/spans/panning; per-panel intervals; guide transform and lock; rectangular selection pixel transforms; pressure response, procedural chalk/charcoal, layer blend/name/duplicate; IndexedDB recovery of local artwork and reference file objects. Separate Studyroom CI workflow exercises actual input and writes screenshots/trace/video. New code syntax checked; CI and live verification pending at commit time. Reference grid is not unrestricted docking; selections do not yet constrain brush strokes. Recovery stores a single local snapshot and does not guarantee long session storage. Recording engine unchanged. No new native executable. Asset discovery: reviewed catalog, manifest and rules; available brush packs are pixel-art ABR and computer-port material stamps, not directly compatible natural media brush textures. No external assets imported for these procedural brush experiments. High-fidelity timer artwork remains open.

First dedicated CI attempt failed at browser installation (Ubuntu 26.04 incompatible with Playwright 1.56); switched to Ubuntu 24.04. Added explicit saved-layout recovery assertions and actual shuffle-cycle index checking; browser checks not yet confirmed. Recording now has a 256 MiB memory safety cutoff to avoid unlimited accumulation; clips may slightly exceed cutoff due to the final encoded chunk. This is not long-session recording support.

## 0.4 workbench implementation

Previous 0.3 dedicated desktop/mobile browser tests and Pages deployment passed (run 46801486470 and 46801483890). New source: local archive/routine workflow, contact sheets, reference list/favorites/exclusions, metadata-only dedup, paper/comparison modes, view transforms, guides, brush presets/cursor/alpha lock, recent/custom colors, keyboard controls, local recovery history and preferences. New JS syntax checked; browser test and Pages verification pending. Archive uses flattened artwork PNG and retains up to 36 recent images per contact sheet; recovery retains latest plus up to three periodic backups. No subscription/telemetry. Asset-first catalog and rules reviewed; wooden UI sound pack, palette archive and paper UI packs identified, not imported (no verified compatible extracted files); interval sound is a quiet procedural tone, not authentic mechanical sound. High fidelity timer/texture work remains. Native build unchanged, long-duration recording and true clipping still outstanding.

## 0.5 portability

0.4 browser validation passed (run 46825215052) and Pages deployed (46825212038). Added versioned portable workspace format, independent named local snapshots, validated metadata and exact image dimensions, shuffle order persistence, and test coverage for round-trip export/import and named sessions. JS syntax passed, runtime tests pending. Portable archives are capped at 512 MiB; local sessions at 20, quota dependent. Routine execution state, library archive, and all global preferences are not included. No new external artwork needed for this storage-focused pass; current Drive catalog and rules reviewed, relevant brush/palette/anatomy categories checked. No native build changes.


## 0.5 recovery hardening (2026-12-02)

Confirmed previous 0.5 desktop/mobile browser validation passed (46826047711) and storage guard passed (46826047892). Its Pages workflow failed at catalog smoke line 63 because it counted a closed developer dialog as a modal; corrected the assertion to count only open dialogs, preserving the no-modal boot requirement. Shared playtest also failed in Drivetrain Lab desktop (screenshot) and mobile (wait-for-function); unrelated project changes were not made and the deployment gate was not bypassed.

Studyroom now requires confirmation before replacing even a reference-only workspace, disposes successfully decoded layer images when another image fails, rejects workspace mutations during decode/capture, and avoids marking stale autosaves current. Added browser regressions for invalid pack headers and invalid layer decoding, checking that existing reference panels survive. Updated session script cache key. JavaScript syntax parsed successfully; updated CI has been triggered, results and Pages publication not yet verified at this commit. No native executable change. Asset-first: reviewed Drive catalog, README and hard rules, including brush/palette/paper and anatomy candidates; structured manifest search returned no file. No new art assets needed for recovery/test changes. No completion increase claimed until new evidence supports a ledger change.
