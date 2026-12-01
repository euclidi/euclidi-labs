# Status — 0.2.1-dev

Moved the cooperative into a separate canonical project at `equine-cooperative/`; restored clinical Equine Facility to its pre-cooperative state. User corrected scale and project identity: 9 × 7 m storefront rather than institutional campus. New source includes entry glazing, canopy, integrated signage, reception and fitted counters, compact potable-water bar, two-jet exterior basin, planting and reference rig. Retained pressure/viscosity, two-vessel finite transfer, pause/refill, ideal Reynolds number, damped surface-wave solver, optional sound and inventory interaction. Reused solver/test files; no duplicate active build.

Executed exact numerical function definitions before migration: water 1.930194526 mL/s, Reynolds 1532.928, 1000× viscosity ratio, conservation/empty clamp, 180 finite/damped wave steps all passed. Committed Node and browser profiles; actual browser execution, screenshots, storage guard and live Pages revision remain unverified. Local environment DNS failed for GitHub. Drive catalog, README and hard rules retrieved; manifest absent from query, model binaries not transferred/converted. Public runtime model candidates and authored material/vegetation geometry are not verified high-fidelity assets. No private raw assets published; no cover created.

## Entrypoint isolation

Removed the copied clinical HTML shell (room selector, surface inspector, clinical status text) and its runtime hiding/replacement code. Cooperative now boots directly into its storefront-specific controls and error handling. Retained storefront scene, fluid module, inventory, audio and navigation unchanged. No cross-project script imports. Browser profile asserts no clinical DOM or global. Source checks and repository readback only; browser/Pages verification pending.

Route isolation guard: each renderer rejects the other project's HTML identity. Both entrypoints use distinct versioned module paths; clinical controls are absent from storefront HTML and vice versa. Verified source-level separation and catalog references, not deployed browser output.
