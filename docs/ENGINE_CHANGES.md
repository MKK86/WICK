# Phase 2 · Engine and Workshop

## Start

Use Node 24, Python 3 with NumPy and FFmpeg with libvorbis. Run `npm ci`, then `npm run dev`. For a static build run `npm run build` and serve dist with a fallback to index.html. Vite loads campaign JSON at build time. Only authored levels are playable. Test fixtures use the fx- prefix and appear in a separate report section.

Run `npm run validate`, `npm test`, `npm run test:levels` and `npm run lint`. The replay report is reports/levels.md. The CI job builds a downloadable preview and report. It has read access only. Live deployment, PR comments and automatic artwork commits are disabled.

## Editing

Open /editor or /editor?level=1 (zero-based). The editor works on a copy. Select terrain and tap ordered corners, then Finish shape. Draw a tube with three taps before placing its bellows. Place a gate before its hook, and the log before its beast. Use JSON for IDs, target wiring, text, creature lists, knob ranges, slot rules or custom paths. Reset edited solutions when changing geometry. Erase targets fixed origins and polygon vertices. Tray taps increase inventory and add a slot in slots mode. Test, play through, then Record solution or Record failure. Save downloads a checked file. The menu switches editing and testing. Save before closing.

## Fields and units

- Level id ends in a two-digit level number. Coordinates use 1920 × 1080, down positive. Spawn and goal y are floor heights. Terrain is a simple polygon. Draw top edges left to right. Heights up to 25 units can be stepped onto, including a resting plank. Weight units are independent of area.
- See schemas and fixtures for the supported snake_case names. Each tutorial slot is a placed part with x and y and optional fixed knobs. Free levels use tray ranges. Tap a placed part for knobs, flipping or removal. Drag to the tray to discard. Two fingers undo. Springs and fans face right by default.
- Hooks and plates target gate IDs. The weight snaps within 66 units of a hook. Ropes have from, to and optional via IDs. Drop near the nearest pair of anchors, with a pulley to route. A cuttable rope responds to a tap at its placement point in RUN. Knob length is in cells. A fragile plank breaks under Bumble.
- A moth_jar can require a part via requires. Set auto to a tube ID for automatic release. Pip visits unvisited lights in order of distance. A root_beast requires a gate ID and targets a log. The beast range bounds horizontal travel. The log landing is the centre of its top surface. Set wait to hold the group until the lift completes. Record possess, right or left, stop, action and exit as timestamped taps on the beast. Build taps use at=build. Other taps use at_s, rounded to the closest 120 Hz tick.
- Scores are local. Rewind replays from tick zero and new input replaces the future. A solve clock keeps counting retries. A level timer never forces a loss. The offline tester has a bounded time horizon. It compares exact final states for all authored replays and winning candidates. It samples 2,400 additional candidates per level, enumerates subsets up to 12 slots and caches equivalent attempts. It reuses recorded tap sequences. A sampled minimum is an upper bound outside finite enumerations. Review unexpected wins before release. Fixture fx-03 intentionally costs one part without the moth and two with it. Its par remains two.
- The spec gives no cutscene example. The provisional schema accepts id, optional music and shots with duration_s plus optional image, text and sound. Playback belongs to the later narrative phase.

## Media

Run `npm run audio` for offline placeholder generation. Dev and build do this automatically. Existing files are preserved. The generated Oggs are build outputs. Replace a track at its configured path before building. The 13 game images are decoded from WICK v0.2. Phaser PNGs are documented alongside them.

`npm run backgrounds` is manual. It uses OPENAI_API_KEY and the forest reference for missing levels only. It can incur API fees. Existing files are skipped. The three fixtures explicitly reference the forest so no image request is needed. The game falls back to the original forest. No key belongs in client code or version control.

## Limits

Local play and exports only. No rankings or server submission. Planck runs at a fixed timestep, with scripted character contacts on top. Test on the intended hardware before claiming cross-device bit identity. Later-world actors and services are outside this phase.

Generated Oggs are ignored. To track a hand-produced replacement use `git add -f assets/music/01-dark-forest/01.ogg` with its exact path.

### Root-Beast touch controls

One ACTION input now walks the possessed guardian into reach and lifts the linked log. Tapping the log issues the same input. A direction or Exit cancels the approach. Existing manual walking replays still work. The gate must be open and the authored movement range must reach the log. The ACTION button shows “Lift log” and the game confirms the approach and pickup on screen. Open `/play/<level-id>/` to start at a specific puzzle on hosts with the game’s fallback route.

### Character animation

- `assets/sprites/manifest.json` lists the eight sets, their canvas sizes, references and ordered frame paths relative to `assets/sprites/`. Each PNG faces right. Grounded actors share a baseline. The new Sleepwalker frames include both feet and the halo.
- Replace a PNG at its existing path and rebuild. Missing or undecoded frames fall back individually to the prototype WebPs. Bumble and the guard use their new idle frame first, then the original purple creature or moth.
- Manual generation only. Install ImageMagick 7 (`magick` on PATH), set `OPENAI_API_KEY` in the shell and run `npm run sprites` from the repo root. Limit to a single set with e.g. `npm run sprites -- sleepwalker-pink`. The command makes one paid edit request per missing frame, with the original sprites and, when available, the character's first PNG as references. It never replaces existing files. With no key, missing frames are reported and skipped. Normal builds and play do not use the API.
- Walk cycles, landings, turns, plate presses and arrival celebrations follow the simulation clock. The last cheer finishes before the results appear, without extending machine time. No changes are needed to existing levels.
- For future-world art previews, a fixed object with `type` set to `moth_baron_guard` uses `x` and ground `y`, optionally patrolling between two horizontal coordinates in `range`. It shows the spot pose when a walker is ahead. This is visual only. Guard capture, lures and possession are separate gameplay work.

### Batch 2 · World 1 replay review

Screen edges resolve before floor lookup. Gates check final motion after wind and launches. Surface-mounted parts require an upper terrain edge. Validation rejects duplicate level IDs. The replay runner keeps per-level seeds and runs up to six levels concurrently.

All 15 authored levels passed and matched par. The seeded search flagged 81 World 1 setups for review, down from 148 on main at 79911be. Rejecting invalid placements changes sampled combinations. Of these, 24 setups were absent from the previous report. Their exact parts and taps are listed in the committed `reports/levels.md` at these lines.

| Level | New review lines |
|---|---|
| 01-06 | 55, 57, 61, 63, 64, 67, 76, 80, 82 |
| 01-07 | 84, 86, 88, 91, 92, 93, 106, 108 |
| 01-08 | 112, 113, 115 |
| 01-11 | 119, 120, 122, 123 |

None beat par. Keep these candidates for design review.

## Batch 2 · Motion

Rendering interpolates adjacent 120 Hz samples. Steps follow distance, with separate Bumble timing. Turns hold for 18 ticks visually. Reactions, cheering, Pip’s flutter and Wick’s follow stay independent of physics. Touch rendering uses a 1280 × 720 buffer with 1920 × 1080 world coordinates. Slow frames reduce particles.

A four-second Chromium touch emulation sample (844 × 390, DPR 2, First Light during play) averaged 60 RAF callbacks/s. A physical mid-range phone test remains open.

## Batch 2 · Hints

Levels accept an optional `"hints": "One short nudge."` (up to 140 characters). The first documented solution supplies the fallback clue, part settings and ghost replay. A reset during a live run counts toward the three failed attempts so a stalled puzzle can unlock help. Ghosts never save a score or change the build.

Initial balance is six glimmers. Nudge, part and full replay cost one, three and six. Each home arrival, rescued moth and earned star pays one when the attempt ends. Balances persist locally. Hinted wins still earn stars but are ineligible for rankings.

## Batch 2 · World 1 art and verification

All 15 World 1 levels now have individual 1536 × 864 backdrops. Only the current level’s scene is requested. The renderer draws transparent objects and builds mossy terrain from the collision polygons. The arrival animation uses the same burrow check as the simulation. The authored World 1 puzzles are unchanged.

Batch 2 covers collision fixes and replay auditing, interpolated animation and sound, three glimmer-funded hints, and the Dark Forest artwork. Validation, 56 tests, level replays, lint and the production build passed. Each of the 15 levels loaded its own scene in a landscape touch browser check. Two four-second First Light runs with the final artwork averaged 58.8 and 59.3 animation callbacks/s in Chromium emulation. Verification on a physical phone remains open.

## Full-screen landscape

Keep designing puzzles at 1920 × 1080. The camera now extends the scenery beyond those bounds on other aspect ratios, with matching touch coordinates and a capped render budget. The browser has a Full screen button. Android uses its own immersive window. Tested rotation and full-width rendering at 844 × 316, 768 × 432 and 944 × 420 in touch emulation.

## Forest music

Fixed per-level music paths play continuously. Only paths containing `<NN>` generate placeholder music. The 90-second forest master is a stereo reconstruction of the original five-beat theme at 80 BPM. The manual score in tools/forest_score.py renders to a new file without sampling the video. The loop wraps the last notes and the room response. Decoded sample length is exactly 3,969,000 stereo frames at 44.1 kHz.

## World 1 v2 · Toybox

- See section 11 of GAME_RULES.md for anchor conventions, trigger fields and physics. The same headless Sim drives the workshop, replays and phone. Use unique IDs, define endpoints before a wire, select rope or band and drag between highlighted anchors. Route a rope over a pulley by passing over it. Tap a loose object to toggle a BUILD nudge. Pull a flower back to aim.
- `npm run sim -- 01-01 "Bridge only"` prints the timeline, losses, bucket totals, unused parts and win rate. The ID can instead be a path. Run `npm run test:levels` for repeated replay, seeded shortcuts (including wires and pushes), and the per-solution 70% tolerance gate in reports/levels.md.
- For screenshots install Python Playwright (`python3 -m pip install playwright`, then `python3 -m playwright install chromium`), or set CHROME_PATH for an existing browser. `npm run shot -- 01-01` captures the empty BUILD state. Add a quoted solution name to see a built machine, then optionally a time in seconds to advance it. The renderer writes a 1920 × 1080 PNG under reports.

## Batch 4 · Forest depth, lighting and controls

World and level files accept the same optional `scenery` field. A level overrides individual fields from its world. An explicit empty effects list switches off the ambient particle and weather passes. Density ranges from 0 to 3 (default 1). Foreground choices are `canopy`, `ferns`, `roots` and `none`. Grade defaults to the second colour in the world palette. Example with every effect enabled.

```json
"scenery": {
  "foreground": "canopy",
  "effects": ["fireflies", "spores", "mist", "light_shafts", "rain"],
  "density": 0.8,
  "grade": "#2ec4b6"
}
```

Wick and available tilt input only shift scenery. The touch camera reduces particle count first, then render resolution if frames are still slow. Simulation time and touch coordinates stay in world units. The rack shows counts on brass badges. Drag upward to place, or sideways to scroll long trays. The pause button exposes time controls. The 844 × 390 Chromium touch check exercised placement, pause, reset, undo, possession, movement and log placement. It measured 58.5 animation callbacks per second in a four-second First Light sample. Physical phone performance is still unverified.

Reproduce the comparison with `npm run shot -- 01-01`, `npm run shot -- 01-10 "Plank then fan"`, `npm run shot -- 01-15 "Wake the beast" 1.2`, and `npm run shot -- fx-02` for the Bellows Line test fixture.

## Batch 5 · World 1 v2

- Plank coordinates still describe the unrotated top edge. A board is 18 units thick and rotates about its centre. Dragging seats the lowest supported corner on a branch, including a slope. Rotations within ±5° settle flat. A plank longer than a gap rests on the banks. To recess a flush insert, put support lips one thickness below both edges. A length overshoot of up to 0.05 cells will fit this recess.
- A fixed plank normally stays anchored. Set `"dynamic": true` to give it mass 1 and attach a balloon by rope. A perch with `"holds": 2` and a leaf ferry ID in `target` holds the last two of three walkers, releasing one per completed ferry round trip. Omit the field for normal perch behaviour.
- Flowers fire both preloaded and collected projectiles with zero linear damping until a solid impact. Crossing a sensor has no effect on drag. The level 7 lob replays now use `"aimAt": "branch"` in place of the old drag-dependent power. This optional replay field takes an object ID. The simulator derives the ordinary launch power from the specified angle, starting positions and 120 Hz gravity. An unreachable shot fails validation. It does not steer the projectile. Touch aiming and recorded player solutions still use angle and power.
- Optional level `flavour` accepts contraption, timing, launch, balance, light, critters, detour or escape. The level generator preserves this value. Archived test layouts live in `content/_fixtures/v1/` and stay out of the game.
- All 20 forest backdrops were regenerated from the v2 scene descriptions. The existing renderer supplies moving foreground cutouts, parallax, light and weather. Level 3 (Flip) can also be solved below par by nudging the seed to the right in BUILD. The replay report flags this tutorial shortcut for design review.

### Android playtest build

The Android build uses the original fullscreen WebView activity and icon from WICK 0.4. The packager checks that input APK by SHA-256, replaces its game assets and emits an unsigned APK. Version 0.5 uses application ID `ee.wick.lanternlight` so it installs alongside 0.4. Each app keeps separate local saves. Keep the playtest key outside the repo and use the same key for future updates.

```sh
WICK_ANDROID=1 npm run build
python3 tools/build_android.py /path/to/WICK-0.4.apk /tmp/wick-unsigned.apk
apksigner sign --ks /path/to/playtest.p12 --out WICK-0.5.apk /tmp/wick-unsigned.apk
apksigner verify --verbose WICK-0.5.apk
```

The output path for the unsigned package must be unused. Normal browser builds still use ES modules. Android builds use a local script with relative assets and open the Workshop via the packaged index page.

## Forge phone playtest 0.6

The five candidate machines live in `content/_forge/first-five/`. A normal build loads the campaign. Run `VITE_FORGE=1 npm run dev` for the five candidates followed by the revised World 1 finale. For Android, set `VITE_FORGE=1` for **both** the offline build and packaging commands above. The separate WICK Forge application ID keeps campaign saves isolated.

- A fixed part with `eyelet: true` opts a machine into marked rope fittings. Mark both endpoints. In this mode a pulley serves as an intermediate guide and a player pulley dropped above a marked bucket within 90 horizontal units aligns with it. Unmarked machines retain the original anchor list.
- Tap Belt or Rope, then tap the glowing endpoints or drag between them. For a routed rope, include the pulley between the endpoints. Tap a line to remove it. Counts on fitted buckets show collected mass and required mass.
- The finale enables `wait` on its log and offers the weight and owl routes. Both lead to possession. A delayed ACTION is covered by the regression suite.
- Run `npm test -- tests/forge.test.ts` for candidate wins, part removal, placement tolerance, explicit losses and late possession. The campaign search still runs separately with `npm run test:levels`.

### Seeded random play

Run `node --import tsx tools/levelgen/randplay.ts content/_forge/first-five/01.json 500` for each candidate. Seed 4242, from zero to the available count of each part, physical parts before links, random anchor pairs and optional pulley routing. The old player skipped cables. Results across versions are therefore not directly comparable. This player does not simulate possession.

| Candidate | Random wins | Intended placement tolerance | Visible near miss |
| --- | ---: | ---: | --- |
| The Seed Mill | 5/500 | 20/20 | The swinging bucket misses the harvest |
| Against the Grain | 8/500 | 20/20 | A direct belt sends the seed away from the funnel |
| Little Giants | 0/500 | 18/20 | The misplaced seesaw launches a walker instead of the seed |
| Borrowed Wind | 3/500 | 20/20 | The seed falls on the wrong bank and the catch holds |
| Two Rivers | 6/500 | 20/20 | The first crossing opens and the second stays raised |

No random run remained unresolved at the cutoff. Each tray entry also had zero wins in 100 single-piece attempts. These are sample results. Human difficulty and ordering are pending the phone playtest.

### Forge 0.6.1 • Retrofitting a pulley

In BUILD a straight rope between a marked bucket and a marked drawbridge can now go over a pulley without removing either endpoint. Drag a pulley into alignment above the bucket. A teal preview shows the new rope path before release. If an aligned pulley is already installed, tap it. Both gestures require one unambiguous direct rope at that position and an unused pulley. Undo restores the previous setup.

The saved plan puts the pulley before its rope and records the existing `via` field. The simulation still runs direct ropes as drawn. In The Seed Mill the swinging bucket catches one seed and misses the other. The failure message now explains how to steady it. The replay tests cover both endpoint orders, a fixed pulley and a misplaced pulley.

## Forge 0.7.1 · Six rescues

Run `VITE_RESCUES=1 npm run dev` for the six experiments. The flag selects an isolated canvas entry at build time. Without it the campaign and earlier Forge entry stay intact. The preview has its own model, schema and input handling. The normal campaign editor, scoring and `randplay.ts` operate on a different level format.

Edit `content/_forge/rescues.json` and check it with `npm run validate`. Positions use a 960 × 540 design surface. Distances are in these units and times in seconds. Screen size affects drawing and pointer mapping only. The six types have fixed counts of objects per scene. Light propagates from source through lamps, scale equilibrium compares total mass, pools exchange water at a bounded rate, drive sign selects conveyor direction, diagonal mirrors reflect axis-aligned rays and the flower uses a bounded pull vector. Water and seed flight use 120 Hz samples. Use `npm test` for the headless examples in `tests/rescues.test.ts`. See [the playtest briefs](research/RESCUE_PLAYTEST.md).

For Android, export both `VITE_RESCUES=1` and `WICK_ANDROID=1` before `npm run build` and keep them set while invoking `python3 tools/build_android.py <original-0.4.apk> <new-unsigned.apk>`. Sign with the same playtest key as 0.6.1. The Forge package updates to versionCode 9. It replaces the prior Forge puzzle selection and stays separate from the campaign app.

On an offline Android build, run `python3 tools/test_rescues_phone.py` with Playwright and Chromium installed. Set `CHROMIUM_PATH` to use an existing executable. The two landscape sizes exercise fast drags immediately followed by Play, both failure and success, retry, undo, help and the final level selector. Version 0.7.1 handles touch releases even when Chromium suppresses a click right after dragging.
