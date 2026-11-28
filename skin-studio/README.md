# Skin Studio
Minecraft-compatible raster character editor and 3D workstation. [Open development route](https://euclidi.github.io/euclidi-labs/skin-studio/).
Use Paint for UV or raycast 3D painting; Create for starter texture palettes; Pose and Animate for joints and timeline; Scene for capture and capes; Library for browser-local projects, comparison and backup. Export PNG flattens working layers to vanilla-compatible 64×64 pixels. Save JSON backups before clearing browser storage. No account required. Username lookup sends only the entered Minecraft username to MCHeads.
[Specification](SPEC.md) · [Roadmap](ROADMAP.md) · [Status](STATUS.md)
Dependencies: Skinview3D 3.4.2 (MIT), Three.js 0.170.0 (MIT), JSZip 3.10.1 (MIT/GPL dual license). Assets generated from original pixel templates; no Minecraft texture files redistributed.
Testing: node skin-studio/test.mjs; serve repository at port 8123 and run node tests/skin-studio-smoke.mjs with Playwright installed.
