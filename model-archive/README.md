# Model Archive — 0.1 development build

Open the [GitHub Pages route](https://euclidi.github.io/euclidi-labs/model-archive/).

## Implemented in source
- Four responsive workspaces: Library, Inspect, Animate, Sandbox.
- Browser-local archive with IndexedDB metadata and OPFS file storage when available, IndexedDB blob fallback, original-file export, search/tags/favorites, thumbnails and ZIP backup/restore.
- Native Three.js loaders for GLB/glTF, FBX, BVH, OBJ/MTL, DAE, STL and PLY. VRM is treated as glTF without avatar-specific extensions. AssimpJS 0.0.10 conversion worker for additional formats; conversion failure leaves the original archived.
- Orbit/zoom, framing, textured/clay/wireframe/skeleton views, mesh visibility, geometry diagnostics, material names and morph controls.
- Clip playback, pause, reverse, scrubbing, frame stepping, speed, looping, crossfades, queue, skeletal retarget attempt with direct-name fallback, heuristic root translation suppression, joint rotation, pose capture and pose keyframe clips.
- Multiple objects, transforms, scene save/restore, studio lighting presets, screenshots and optional Rapier bounding-box collision.

## Design decisions and limitations
The initial build uses pinned CDN ES modules rather than a bundled TypeScript/Vite build to fit the existing static Pages repository. CDN dependencies need connectivity; full offline support is not yet implemented. Import and restore batches are capped at 200 MB expanded data. Original files are retained, not necessarily the original ZIP container. ZIP and folder import use heuristic model/dependency grouping; arbitrary formats, external textures, custom shaders and rig mappings are not guaranteed. The archive is device/browser specific, not cloud synced. Export backups regularly. Multiple objects share transport controls; independent clip selection is supported, but independent playback clocks, advanced IK, animation layers, onion skins, motion trails, full editing/export of generated clips, rich environment geometry and formal glTF validation remain incomplete. Physics is a bounding-box approximation; not ragdoll or mesh-accurate. Scene and pose storage is local; generated animation clips are session-only. No external user files are uploaded by this application.

## Dependencies
Three.js 0.170.0 (MIT), AssimpJS 0.0.10 (MIT), fflate 0.8.2 (MIT), Rapier 3D compat 0.17.3 (Apache-2.0). Runtime imports use jsDelivr.

## Verification
JavaScript syntax check after removing static import declarations, control ID reference checks, and catalog-link source inspection performed. Browser execution, dependency availability, format-specific fixtures, Android interaction, reload persistence, and Pages HTTP response have not been verified in this environment. Do not treat this development build as release-tested.

## Playtest
1. Open the built-in motion sample, play Walk and Idle, scrub, change speed.
2. Import a small textured GLB with embedded animations. Reload and reopen it.
3. Import an FBX plus its textures or a BVH. Inspect the diagnostics and clips.
4. Add two objects, transform them, switch scenes and test box physics.
5. Export a ZIP backup, restore it and check original files. Do not delete your only copy.
