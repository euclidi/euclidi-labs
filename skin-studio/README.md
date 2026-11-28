# Skin Studio
Minecraft-compatible raster character editor and 3D workstation. [Open development route](https://euclidi.github.io/euclidi-labs/skin-studio/).
Use Paint for UV or raycast 3D painting; Create for starter texture palettes; Pose and Animate for joints and timeline; Scene for capture and capes; Library for browser-local projects, comparison and backup. Export PNG flattens working layers to vanilla-compatible 64×64 pixels. Save JSON backups before clearing browser storage. No account required. Username lookup sends only the entered Minecraft username to MCHeads.
[Specification](SPEC.md) · [Roadmap](ROADMAP.md) · [Status](STATUS.md)
Dependencies: Skinview3D 3.4.2 (MIT), Three.js 0.156.1 (MIT), JSZip 3.10.1 (MIT/GPL dual license). Assets generated from original pixel templates; no Minecraft texture files redistributed.
Testing: node skin-studio/test.mjs; serve repository at port 8123 and run node tests/skin-studio-smoke.mjs with Playwright installed.

0.2.0 adds selection transforms, stamps and accessory overlays.

0.2.1: Steve and Alex are authentic built-in default skin templates. Steve opens on first launch; saved work is restored on later visits. Click either preset to make an editable copy with the correct arm model. [Asset credits](ASSET_CREDITS.md).

0.3.0: Mobile uses Model/UV/Split, bottom workspace tabs (left rail in landscape), on-demand Project and Tools drawers, quick painting controls and Focus. Use Pan UV to scroll a zoomed atlas, then Paint UV to edit. Desktop retains full inspector panels.
