# Status — 0.3.1-dev

Clinical facility: 40 × 40 ft arena, orbit/plan and room focus, full-wall toggle, independent object registry, selected object wetness appearance preview. Revision 2 added authored wash basins, plumbing, drainage, drying rack, hose reel, lab bench, microscope, centrifuge, specimen rack, clean storage, prep counter, briefing furniture, lockers, changing bench, handwash vanity, WC and shower. Five procedural normal-map treatments for rubber, resin, steel, vinyl and wall coating. No external equipment requests in this clinical mode; Three.js and addons still load from CDN. No private anatomical source assets published.

Regression repair: owner screenshot showed old 0.1.0 interface and external asset list. Following the separate cooperative storefront split, clinical HTML had been reverted while revised scene.js remained. Restored required objectList element, current version badge, status copy and renderer error handling. Versioned module requests to reduce stale cached JS. Canonical clinical route remains /equine-facility/; the cooperative is independent and unchanged.

Asset-first discovery already performed during preceding development: lab and hospital packs inspected; high-fidelity Blender source conversion unavailable. Authored fixtures are conceptual, not scanned/manufacturer-calibrated. No new cover art. This repair targets compatibility and deployment visibility, not a claim of final visual quality.

Validation: source compatibility checks and Git readback; browser/CI/Pages verification pending. User screenshot is evidence of the OLD revision only. No current rendered screenshot claimed.

## Project boundary

Clinical route and source remain independent of the Cooperative storefront. No storefront UI, inventory, water bar or reference-flow scripts belong in this project. The Cooperative entrypoint was separately corrected to remove its inherited clinical markup.

## Environmental refinement — 0.3.0-dev

Full-height sliding door leaves, frames, rails, rollers and handles; six hinged room doors, staff entrance and three access doors. Door operation and close-up focus in inspector. Reduced lighting intensity, basin support rims, corrected hose mounting and vanity height. Authored geometry, not manufacturer models. Prior asset discovery identified hospital/lab and adjacent office/PBR candidates; conversion of large Blender pack remains unavailable. No private meshes published. Source-level checks only; browser, visual and Pages verification pending.

## Private reference integration — 0.3.1-dev

Added local GLB loader, embedded-resource validation, persistent IndexedDB storage, model placement on a preparation worktop and inspection focus. User-supplied anatomy stays out of public Git and is not transmitted by the loader. The online converted archive contains equine skeleton nodes but only two canine surface meshes; original Blender archive retains two equine meshes, 57,440 triangles and source color/normal maps. A static GLB was recovered in the private work environment; skinning not recovered, orientation/scale and clinical accuracy unverified. Binary transfer to the public repository unavailable; one-time local selection is required. No model is claimed loaded in the deployed site. Reference is inspection-only; environmental wetness controls remain separate. No Cooperative changes. Local source syntax/structural checks only; live browser and deployment unverified.
