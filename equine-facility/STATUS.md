# Status — 0.2.1-dev

Clinical facility: 40 × 40 ft arena, orbit/plan and room focus, full-wall toggle, independent object registry, selected object wetness appearance preview. Revision 2 added authored wash basins, plumbing, drainage, drying rack, hose reel, lab bench, microscope, centrifuge, specimen rack, clean storage, prep counter, briefing furniture, lockers, changing bench, handwash vanity, WC and shower. Five procedural normal-map treatments for rubber, resin, steel, vinyl and wall coating. No external equipment requests in this clinical mode; Three.js and addons still load from CDN. No private anatomical source assets published.

Regression repair: owner screenshot showed old 0.1.0 interface and external asset list. Following the separate cooperative storefront split, clinical HTML had been reverted while revised scene.js remained. Restored required objectList element, current version badge, status copy and renderer error handling. Versioned module requests to reduce stale cached JS. Canonical clinical route remains /equine-facility/; the cooperative is independent and unchanged.

Asset-first discovery already performed during preceding development: lab and hospital packs inspected; high-fidelity Blender source conversion unavailable. Authored fixtures are conceptual, not scanned/manufacturer-calibrated. No new cover art. This repair targets compatibility and deployment visibility, not a claim of final visual quality.

Validation: source compatibility checks and Git readback; browser/CI/Pages verification pending. User screenshot is evidence of the OLD revision only. No current rendered screenshot claimed.

## Project boundary

Clinical route and source remain independent of the Cooperative storefront. No storefront UI, inventory, water bar or reference-flow scripts belong in this project. The Cooperative entrypoint was separately corrected to remove its inherited clinical markup.
