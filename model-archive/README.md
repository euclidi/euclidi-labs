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

## 0.2 quality-of-life revision

- Responsive viewport-first workspace, collapsible desktop sidebars, mobile tabs and fullscreen focus fallback; keyboard shortcuts and visible help.
- Asset list/grid, format and motion filters, sort, import progress, duplicate count, last-opened asset, saved preferences and detailed file diagnostics. Bundle fingerprints now include dependent file contents; legacy hashes may not match until reimported.
- glTF compressed assets: Draco, Meshopt and KTX2 loaders configured through pinned Three.js dependencies.
- Camera presets, grid and orbit toggles, on-object transform gizmos, grounding and reset, duplicate objects, background/exposure/shadow/floor controls and resource cleanup.
- Clip search, autoplay preference, playback scope, per-object speed/direction, frame-step FPS, first/last frame, persistent edited clips, clip JSON export and reset to original animations.
- GLB export via Three.js exporter, including clips when exportable. Unsupported materials, animation bindings and geometry can still fail to export.

Static source syntax and control references were checked; no real browser, file fixture, mobile rendering, or GPU tests were available. GitHub Pages public route could not be accessed by the verification tool. Deployment is not confirmed. The advanced IK, layered animation, offline and other limitations above remain. The new UI is an incremental extension of the existing implementation, not a replacement.

## 0.3 editor and sandbox revision
- Dedicated Pose workspace: joint markers and ray selection, searchable node hierarchy, local/world transform gizmos with XYZ axis constraints and snap, local numeric rotations/translations/scales, undo/redo, reset and copy/paste. Part display names are stored separately from original animation binding names. Named pose library includes save, update, rename, favorite, delete and JSON import/export.
- Motion clip favorites, deletion and persistence through Save edits; originals remain intact.
- Multi-model spawn selector, object picking, naming, visibility, duplicate/remove, frame all. Named scene library with save/restore/favorite/rename/delete and pose and behavior settings; backup includes new pose and scene collections.
- Rapier body types (dynamic/fixed/kinematic), primitive box/sphere/capsule colliders, mass/friction/restitution and gravity. AI steering modes wander, follow, square patrol, face target, optional animation clip. AI with physics uses kinematic bodies; no navigation mesh, obstacle avoidance, articulated ragdoll or collision-aware pathfinding.
- Numeric pose fields are local transforms; world mode applies to the viewport gizmo. Pose JSON matches hierarchy paths, so cross-rig application is not assured. Named libraries use localStorage and are subject to quota; archive backup is recommended. Legacy single-scene and single-pose data remain in storage but the new named libraries do not automatically migrate those entries.
- Static checks only: no real browser, GPU or model fixture run; live Pages URL inaccessible to verification tool. Advanced IK and animation layers remain incomplete.

## 0.4 — Adaptive Hybrid R3

- Slate default, Graphite, Porcelain, Obsidian and Sandstone palettes, independent of scene lighting. Persistent UI scale/density, feedback options, optional sound/vibration, reduced motion, resize grips and mobile portrait/landscape drawers.
- Library collections, multi-selection and bulk favorites, drag-to-collection control, contextual actions, workspace-oriented floating tools and feedback notifications. Context menu on archive assets does not replace the scene merely to select a menu item.
- Canvas timeline for actual Three.js clip tracks: grouped track browsing, time scrubbing, key retiming, insertion by interpolation, deletion, undo, zoom and loop range. Existing save-edit mechanism persists changes. Additive overlay and clip duplication.
- Pose: selectable IK target with a bounded CCD bone-chain solver, local Euler-axis limits, heuristic left/right quaternion mirroring, plus prior pose operations. Limits and active IK are session settings, and mirroring assumes local X symmetry; not a full humanoid constraint system.
- Sandbox: spawn box, sphere and visual ramp, toss impulses, local separation steering, primitive scene saves, duplicate pose preservation. The ramp collider is an approximate bounding box; no articulated ragdoll, full pathfinding or collision-accurate ramp simulation.
- Existing format imports, original file storage, named poses/scenes, GLB and JSON exports remain in the source. Living animated thumbnails, curve editor, arbitrary layer masks, complete material/texture isolation, dock-anywhere panels, robust drag/grab/throw gestures, trash recovery, fully offline operation and universal IK/rig compatibility remain unfinished. The timeline supports key times, not a full value/curve editor.

Verification: static syntax, control references and catalog links checked. Real browser/GPU, actual imported files and physical-device touch tests are unverified. Network DNS resolution and public Pages retrieval failed in the available test environment; commit to main is confirmed, public deployment is not. This is a development build, not an approved visual-quality release.

## 0.5 — Editing and interaction refinement
- Recoverable asset trash: originals remain in archive storage and backups, restore individually or in bulk, permanent deletion requires explicit confirmation. Trashed assets are hidden from ordinary import duplicate checks, source selectors and spawn lists. Existing scene restoration can still read trashed originals; permanently deleting an asset may break scenes that reference it.
- Material workbench: select and isolate meshes by shared material, inspect six texture channels, adjust color/roughness/metalness/opacity, reset and persist overrides separately from original files. Compressed textures and non-image texture sources may not display in the 2D preview. Isolation operates at mesh level, not individual material faces. Overrides apply to archived instances on normal reopening.
- Numeric curve workbench: choose a track and component, drag key times/values, use exact time/value inputs, choose supported interpolation, undo through existing key edit history. Quaternion values are normalized on component edits. No custom tangent handles or full graph-editor multi-selection yet. Additive overlays may be masked by comma-separated track-name substrings.
- Sandbox Grab tool: pointer-pick and drag a visible object along a camera-facing plane, release dynamic bodies with bounded estimated velocity. Kinematic/fixed bodies can be repositioned. This is direct manipulation, not a constraint-based physical grab.
- Optional animated desktop hover previews use a separate low-resolution Three.js renderer and the first available imported clip; only one preview runs at a time. Off by default to avoid additional GPU load. Touch preview gestures are not implemented.
- Static syntax, ID references and isolated logic tests passed: trash retains originals and metadata, restore retains identity, selection cleanup, numeric curve component edit and invalid input rejection. These tests use mocks and do not establish browser persistence, GPU rendering or actual Rapier behavior. Local network DNS and public Pages retrieval were unavailable; main-branch commit verified, public deployment unconfirmed. Advanced rig limits persistence, full curve tangents, articulated ragdoll physics, dock-anywhere layouts and offline operation remain incomplete.
