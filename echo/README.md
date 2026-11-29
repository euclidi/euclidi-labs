# ECHO — v0.8.0

[Open](https://euclidi.github.io/euclidi-labs/echo/). English voice-driven miniature worlds. Choose an effect at the bottom. Tap Preview before enabling the microphone to see sample speech; real speech is never faked. Terminal remains available. Words uses browser English recognition; Literal is experimental local phoneme inference (~90 MB first download). Recognition accuracy depends on the underlying recognizer. In Words mode an additional microphone stream supplies local volume/pitch analysis when permitted; browsers may refuse concurrent capture, in which case transcript-driven behavior remains available. Literal shares its existing stream. No audio or transcript history is saved. Theme, effect and recognition preferences persist.

- **Terminal:** The original disappearing words.
- **Living Bubbles:** Inflate, collide, merge and rupture.
- **Terrarium:** Cultivate a miniature forest.
- **Liquid Language:** Pour, stir and pool liquid speech.
- **Frost:** Grow ice crystals; crack them with sound.
- **Deep Sea:** Nurture pulsing, feeding jellyfish.
- **Contraption:** Feed a kinetic marble apparatus.
- **Ink:** Paint a living cloud of pigment.
- **Electrical Storm:** Charge a network of electrical arcs.
- **Paper World:** Fold phrases into a flock of paper birds.
- **Culture:** Grow, feed and divide microscopic cells.

Touch the scene to interact. Simulations are stylized 2D approximations, not scientific solvers: bubbles have deforming rendered membranes and merge by radius, liquid uses local particle attraction/repulsion, ink uses advected pigment particles, frost uses geometric dendrites, plants grow procedural branches, jellyfish feed on particles, machinery uses rails and animated decorative gears, electrical arcs are procedural, birds flock locally, cells feed and divide. See SPEC.md and STATUS.md. Prior effects remain in repository history/source but are removed from the active selector as superseded.

## Migration

Moved from [Euclidi Games at 4989a6b](https://github.com/euclidi/euclidi-games/tree/4989a6bec38cfca435617c9ab7c1e84c274134c5/echo). Original development history remains in the source repository.
