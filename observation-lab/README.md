# Observation Lab — 0.10.1-dev

[Play](https://euclidi.github.io/euclidi-labs/observation-lab/) · [Specification](SPEC.md) · [Roadmap](ROADMAP.md) · [Status](STATUS.md)

First-person two-room facility. WASD / mouse, touch directions, gamepad left/right sticks, A interact, B settings, X grab chair, Y reset. E interacts with equipment; G grabs a nearby chair. Settings → Controller / GameSir exposes detected device IDs, standard or raw mappings, live axes/buttons, four-axis guided calibration, inversion, button remapping and deadzone. Mappings saved locally per device ID. Press any controller button to activate browser detection; if no browser-visible device appears, use a full browser and a native gamepad mode rather than touch mapping. Sound requires a user gesture. Three.js r170 and Reflector pinned CDN dependencies; shared GINPUT radial helper reused. No telemetry. Node controller tests and dedicated browser smoke workflow cover input fixtures and chair geometry structure.
