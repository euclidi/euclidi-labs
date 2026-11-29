# Specification

Maintain all twenty existing cabinets and their objectives, input paths, score and restart behavior. The arcade catalog is searchable by asset pack, genre and game. New Gatekeeper cabinet is a push-crate switch puzzle; Dungeon Courier uses acceleration, momentum, timed pickup and moving collision obstacles. Shared master volume, audio lifecycle cleanup and pause-on-hidden protect playability. Rendering is original native browser 2D, textured isometric sprites, and WebGL2 with software triangle rendering fallback. Public edition substitutes cleared source art for restricted assets, while retaining mechanics. Never commit private library locators, raw restricted archives or private builds.

## Requirements
- REQ-01: All 20 cabinet routes launch, preserve prior gameplay and provide feedback.
- REQ-02: New dungeon assets are real CC0 derivatives; pressure plate and gate respond to crate state; courier supplies and lives update.
- REQ-03: Public assets have documented redistribution rights; no restricted raw or embedded data.
- REQ-04: Keyboard, touch, pause, restart, local scores, and no horizontal overflow.
- REQ-05: Test actual input outcomes, including completing Gatekeeper, and save visual evidence.

- REQ-06: Impulse Table provides three target layouts, six-shot budget, mass-weighted collision impulses, wall bounce and damping, keyboard/touch aiming, score, pause and restart. Use verified CC0 grid texture; no network requirement.

- REQ-07: Signal Lock implements eight timed rounds with one correct reticle per board, fault penalties, three-fault defeat, keyboard/touch, restart and score persistence.
- REQ-08: Shelf shows source and saved best scores, supports multi-keyword search, and retains locally chosen volume.

- REQ-09: Keep all 20 cabinets with consistent neutral shell, family filter, readable metadata and contextual control layout; preserve cabinet-native rendering rather than enforce a single medium.
- REQ-10: Use perspective-matched dungeon character art with registered foot placement and directional motion; retain distinct retro and non-retro texture sampling.
- REQ-11: Capture each actual cabinet on desktop and mobile emulation and replay the dedicated profile; report failures, missing baselines and physical-device limitations.
