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

## Forge 0.8 · Manual machines

**18 December 2026 · Decisions after the grid mockup review.** For new prototypes this supersedes the target aiming, placement and static BUILD directions in GRID_PUZZLES §§3–5 and the corresponding Batch 7 tasks. The original brief and campaign remain in place. The player pulls the sling, assembles a real machine and can see the direction of power before starting. The sampling grid belongs in authoring and tests. There are no labelled answer slots, highlighted shooting destinations, automatic corrections or cell restrictions in these candidates.

Start with `VITE_FORGE=1 npm run dev`. Only [these three candidates](../content/_forge/machines/) appear in this playtest. A default build still opens the original campaign. For the offline package set both `VITE_FORGE=1` and `WICK_ANDROID=1` for the build and keep `VITE_FORGE=1` for tools/build_android.py. The Forge package updates the older preview under ee.wick.forgepreview. Keep the same signing key.

### Authoring

- Use `placement: "free"`. Players can put a reversing gear anywhere clear. A pulley dropped within 90 horizontal units of a fitted bucket and more than 100 above it aligns with its rope. Mark fitted rope ends with `eyelet: true`. Tap two ends to connect them, optionally tapping the pulley between. A pulley can also redirect an existing direct line. A taut line carries a load signal to a gate or bridge. A direct line allows a swing. Test both.
- A connected drive band previews power through the same motor graph used in RUN. Animated dashes and conveyor chevrons show direction. During BUILD the preview leaves walkers, contacts, inventory, timer, signals and part credit alone. The visible mass markers use the actual loose body definitions. The stone weighs three, the seed one.
- Give a loaded slingshot flower `manual: "build"` to store the pull until Play or `manual: "live"` to fire during RUN. Release fires one live load. Holding the live sling advances at 22% speed without changing the fixed 120 Hz step. Return to the origin within 34 units to cancel. A pull of 240 world units gives power 1, clamped to 0.25–1.5. The dotted arc is the initial ballistic path before contact. A funnel, surface or moving body can interrupt it.
- Replays record an explicit angle and power, with `action: "aim", at: "build"` or `action: "fire", at_s: 8.85`. The tap target names the **launcher**. Manual fixtures reject `aimAt`. Legacy authored replays still support the older destination field.
- A jar whose `auto` names a launcher is sealed against tapping and still responds to physical impact. A bloom switch linked to a Root-Beast marked `fragileSleep: true` wakes it and ends the run. This passive giant cannot be possessed. Pip still flies to the nearest unvisited light, with a one second rest. These scenes use light proximity, without microphone or sound detection.
- The level-wide `flood` uses starting height `y`, upper limit `top`, speed `rise` and `delay_s` from GRID_PUZZLES §6. An optional `drain` names a signal. At the start of the first tick with that signal active the flood reverses permanently at twice the rise speed, capped at its initial height. Feet below the surface by more than eight units are lost. There is one shared basin.
- A `raft` has a rest surface at y, width in world units and an optional vertical `landing: [x, dockY]`. Its deck rides 10 units above sap. Passengers queue 52 units from the forward edge, spaced 86 apart. At 90 units below a dock, the rail catches and hauls the raft up at 240 units/s. The deck stays locked through drainage. If the drain is already running for half a second and riders are stranded before the catch, the run explains the failed lift.
- This is a three-puzzle experiment. The full Batch 7 generator, multi-ammo magazine, independent sluices, mirror optics and rail carts are still future work.

### Testing and interpretation

Run `npm test` for deterministic, legal solutions, explicit failures, live vs recorded shots and the direct-rope shortcut. Run `node --import tsx tools/levelgen/manual.ts` to sample variations around a known winning solution. The tool uses Sim, the same surface placement rules and the same shot inputs as the game. It changes one input at a time. Counts measure tolerance around a known answer. They cannot establish difficulty or rule out other answers.

| Candidate | Winning pull samples out of 25 | Other checks |
| --- | ---: | --- |
| Four for the Lock | 24 | 9/9 gear drops. A direct belt sends the seed away and leaves the bucket one short. |
| Let Sleeping Roots Lie | 25 | 9/9 drops per mushroom. The right shot with only the path illuminated wakes the giant. |
| The Great Flood Ascent | 25 | 9/9 pulley drops. All 13 releases from 8.10 through 9.60 s worked with the reference pull. A shot at 6 s drains too early. |

On a muted phone, observe what people change after the first failed attempt. If they can state the mechanical problem but struggle to pull or connect, improve the control. If they can win by touching every highlighted object, change the machine. Keep at least one choice that changes the consequence of a later action.

### Reading the nine scenes

These are proposed interactions for the [concept art](reference/grid-mockups/). The three playable trials borrow mechanisms from several scenes. The other proposals are design notes.

| Image | Decision to preserve | How a wrong experiment should read |
| --- | --- | --- |
| 01 Sprout Slingshot | The barricade is above the walkers. Give the falling log a ramp and let the player choose its support. | Smash the wrong support and the log blocks the lower tunnel in full view. |
| 03 Ricochet Siphon | Let a belt select fan direction. A manually aimed rebound can reach the lock behind a lip. | The wrong airflow returns the seed. Show the previous flight until the next pull. |
| 04 Rail-Slide Sluice | Couple the lift and counterweight before releasing the cart. Draw both cable ends. | An unbalanced empty lift leaves before its passengers arrive. |
| 05 Root Junction Switch | Send one walker to a holding plate and two up the other branch. The first walker still needs a route out. | The short route strands the plate holder. Keep the split and the unpowered return visible. |
| 06 Lock & Key Lantern | Decide where Pip will fly after impact. Preview the light pool when moving a lamp. | The nearest dangerous bloom wakes the giant. Its eyes and the bloom react together even on mute. |
| 07 Seesaw Siphon | The shaft needs a visible connection to its load. Make the projectile itself part of the final balance. | A heavy stone moves the lever but leaves it short of the latch. A second source can add the missing mass. |
| 08 Light & Shadow | Use a shared axle so turning one mirror changes two reflections. Burn a support to move the beam again. | The beam clears one patch of thorns while another stays dark. Keep the focused spot visible. |
| 09 Chamber of the Sleepy Beast | Distinguish this from 06 with vibration. A falling weight needs a soft landing. | Show expanding rings travelling toward the beast and a twitch before waking. |
| 10 Great Flood Ascent | Clear the rock above the raft and give it an open shaft. One pull opens the exit and drains the lift. | Early drainage strands the raft. Late drainage buries the exit. A lit rail shows the safe interval. |

Next playtest priority is 05. It makes the three walkers participants in the machine. A split route should change their jobs and give the last walker a payoff.
