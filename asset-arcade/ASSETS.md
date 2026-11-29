# Asset provenance and distribution

Public build integrates selected derivatives from the following source packs. Kenney packs contain explicit CC0 licenses; GGBotNet PSX Style Cars is CC0 according to https://ggbot.itch.io/psx-style-cars and 0x72 Robot Tileset is CC0 according to https://0x72.itch.io/16x16-robot-tileset. All acquired binary hashes were matched against the master index when integrated. No Drive IDs or credentials are published.

- Kenney 1-Bit Pack 1.2 — tile and sprite PNGs.
- Kenney Mini Skate — original animated character, skateboard, obstacle and floor GLBs; external textures embedded.
- Kenney City Kit Roads 1.1 — road and construction GLBs; textures embedded.
- GGBotNet PSX Style Cars — converted OBJ geometry, textures, selected OGG audio.
- Kenney Isometric Miniature Farm — resized registered PNGs.
- Kenney Isometric Library — resized registered PNGs.
- Kenney Isometric Prototype Tiles — resized floor PNG.
- Kenney Board Game Icons — knight and award PNGs.
- Kenney Isometric Dungeon 2.3 — stone tile, half wall, open/closed gate, open/closed chest, crate, bridge and barrel PNGs.
- 0x72 16x16+ Robot Tileset — original robot idle/walk sprites cropped; jump and sword swing frames adapted for the platformer.

Public-only equivalents: original generated pixel planets and Kenney asteroid tiles replace Norma 2D art; 0x72 robot replaces the private Hooded Seeker; Kenney skater replaces the private mannequin; original synthesized game feedback replaces JDSherbert sounds. Private files and restricted render captures are not included. Credit Kenney (https://kenney.nl), GGBotNet and 0x72. CC0: https://creativecommons.org/publicdomain/zero/1.0/.

- Kenney Prototype Textures 1.0 — `PNG/Dark/texture_01.png` resized to 128×128, embedded on Impulse Table playing surface. Archive SHA-256 `a1d3e0ea60194b3fc3cc95b9d296af6551e879eef8a9497c914cc85705326cb6`; verified against master index; included License.txt declares CC0. Source: https://kenney.nl/assets/prototype-textures . Fishing pack excluded from public builds because its license prohibits redistribution, even after modification.

- Kenney Crosshair Pack — original `PNG/White/crosshair001.png`, `002.png`, `003.png` (64×64); embedded unchanged in `signal.js`. Archive SHA-256 `917ecd9b4ae3cf532396b984f319d1493df0f0c8998ad611d6a2a43a31ba2621`, matching master manifest; License.txt explicitly CC0. 32rogues and Rocky the Chicken excluded from public build because redistribution is prohibited; 32rogues also prohibits generative AI project use.

- Kenney Isometric Dungeon 2.3 — same verified CC0 archive, SHA-256 187a0888451317fe47caac5f26e984bb79c5ddce9b8630926f0f5d9c0247d343. New dungeon-actor.png derivative: four directions (0,2,4,6), Idle0/Run2/Run7, crop (96,314)-(160,470), resample to 20×50, 3×4 atlas, 16-color PNG. Used in Gatekeeper and Dungeon Courier with foot registration and shadow. Isometric Miniature Bases 1.0 archive also inspected, verified SHA-256 95021c94dd902599d54b17d8f03bbb4ba56ed956609576b04c487ee7d6198ac7, CC0; not integrated because it contains bases rather than the matching character. Original source archive remains private.
