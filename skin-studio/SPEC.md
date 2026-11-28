# Skin Studio — approved specification
Approved 2026-11-28. A browser-based Minecraft character creation workstation with classic/slim player models; 2D and direct 3D raster painting; selection, symmetry, patterns, color management, advanced working layers; modular wardrobe and character generation; pose joints, presets, timeline keyframes and reusable motion; photography, lighting, multi-character scenes; local project library and versions; Java PNG, legacy and HD imports, Bedrock pack and project export, PNG/GIF/WebM render export; desktop and touch-first workspace.
Approved stack: Skinview3D, Three.js, Canvas 2D, TypeScript, IndexedDB, Web Workers, JSZip and Vite. The first branch-hosted build uses native ES modules and pinned CDN imports in lieu of a compiled TypeScript/Vite bundle because the connector cannot run a local networked package build. This is a disclosed implementation limitation, not a change to the approved target. No custom cover art has been published.

2026-11-28 owner addition: Steve and Alex must be available as default editable skins; use the classic and slim models respectively. Preserve saved work on return.

Owner requested mobile-first layout overhaul. Preserve desktop functionality, provide viewport-contained portrait/landscape layouts and access to all original controls.
