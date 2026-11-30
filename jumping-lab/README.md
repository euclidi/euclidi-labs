# JUMP — The Mechanics of Human Motion

Six guided museum exhibits on the original Adriana rig: balance, countermovement, triple extension, feet/toes, flight and landing.

Development v0.2.0. [Catalog route](https://euclidi.github.io/euclidi-labs/jumping-lab/) is conditional on the existing private calibrated asset cache. The educational reference panels work without model bytes, but the actual 3D specimen must not be called playable until it loads. No downloads, manual import, replacement mannequin or new duplicate asset pack.

Babylon.js pinned to 9.37.2. Recovered original glTF/12 clips, Euclidi Motion Core quaternion interpolation, analytic two-bone stance lock and independently sampled weighted toe correction. Source is maintained here; private conversion is read-only and shared with Foot Pose Lab, not committed to public Git.

- [Specification](SPEC.md)
- [Roadmap](ROADMAP.md)
- [Evidence and current limitations](STATUS.md)

Engineering: node jumping-lab/test-core.mjs tests reference mechanics. The optional JUMP_PRIVATE_ASSETS environment path enables actual rig numerical checks in authorized development environments. Browser smoke covers empty-cache behavior and all reference exhibit controls. It cannot validate the private 3D renderer.
