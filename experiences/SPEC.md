# Specification

A symbolic multi-scale spatial editor: feet, clockwise orientation, relative elevations, parent-child relationships, floor identifiers, room/furniture geometry and floating emoji props. Plan defaults to floor objects; overhead layer separately controlled. Concealed drawer contents exposed by focusing or x-ray. Tilt/stack are orthographic 2.5D, not a full 3D engine. Hotel roof contains service equipment and decorative details. Templates are illustrative rather than construction-certified. Preserve legacy import, customization and interactive editing.

Layout checks use rotated footprints, same-floor room overlap, room containment and parent relationships. Templates include explicit linked openings, vertical links and nested domestic details. On mobile the Views menu reveals tilt, ceiling, x-ray and stack tools. Full construction-grade navigation and clearance validation are not implemented.

Camera controls are always visible: 2D, 2.5D, and 3D* (steeper orthographic view). Separate Move view mode prevents accidental object edits; two-finger pan/zoom works in all modes. AMOLED Black default, optional saved themes. No new asset import required for camera/theme correction.

0.3.3: 3D perspective playtest separate from editable 2D/Tilt views, uses read-only snapshot of active plan. Walk mode with floor/door/furniture collision; spectator free flight, adjustable locomotion and camera comfort, floor jumps and interaction-based linked stair/elevator transitions, touch and raw gamepad input. Symbolic furniture and emoji remain intentionally simplified.

0.3.3.1: local pinned Three.js module, mouse drag look fallback with explicit capture button, touch joystick toggle, current-floor rendering for FPS, recoverable startup errors and reduced GPU load. Tests exercise real same-origin engine and actual walk movement.
