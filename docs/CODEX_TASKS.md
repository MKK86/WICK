# Codex task list

Work through the open tasks in order. Before starting, pull the latest `main`. It now contains both the engine and Claude's World 1 levels (your `codex/engine-foundation` branch has been merged). Work on a new branch from `main`, **commit and push after each task**, and keep `npm run validate`, `npm test` and `npm run test:levels` passing. When a task is done, tick its box here.

---

## Batch 2 (December 2026)

### Task 1: Engine fixes found by the level testers
- [x] **Creatures fall through the ground at the left screen edge.** When a creature walks left to x ≈ 0 and turns around, the floor lookup misses and it drops to y = 1080 (inside the ground). It then walks under the terrain, which allows fake wins (for example a spring placed at the very bottom of the screen in level 01-08). Keep creatures on the floor at both screen edges: clamp x inside the terrain and turn around there.
- [x] **Fans push creatures through closed gates.** A closed gate must always block, even while a creature is in wind.
- [x] **Fixture ids clash with real levels.** `content/_fixtures` uses ids 01-01 to 01-03, the same as the real World 1 levels. Rename the fixtures (for example `fx-01`) so the testers and the game never mix them up, and make the game load the real World 1 levels from `content/worlds/01-dark-forest/levels`.
- [x] Re-run `npm run test:levels` and confirm all 15 World 1 levels still pass. List any newly flagged unexpected wins in `reports/levels.md`.

### Task 2: Make the creatures feel alive (motion polish)
Marek's main feedback: the creatures' movement feels rough. The new sprite frames are in; now polish the motion.
- [x] **Smooth rendering:** interpolate positions between the 120 Hz simulation steps and the screen frame rate, so creatures glide instead of stuttering. (Rendering only: the simulation stays deterministic.)
- [x] **Walk cycle:** play the 4 walk frames in time with the walking speed, plus a small up-down bob (2–3 px) and a slight lean in the walking direction.
- [x] **Squash and stretch:** a quick squash on landing, a stretch when launched by a spring or bellows, a small wobble on bump, then turn around with a short pause (about 0.15 s, visual only).
- [x] **Reactions:** use the bump, fall, land, wait and cheer frames at the right moments. Waiting creatures (dark zone, closed gate) idle with sleepy breathing and occasional blinks. Creatures reaching home do the cheer frame and hop into the burrow.
- [x] **Bumble:** slower, heavier bob; a small screen shake (very subtle) when it lands or presses a plate.
- [x] **Moth:** flap between fly frames, flutter in a soft curve instead of a straight line (visual only; the simulation path stays the same), land frame when resting.
- [x] **Wick:** gentle floating bob, smoothed follow of the finger or cursor, tap frame on taps, possess frame and spark trail during possession.
- [x] **Sounds in sync:** footstep sounds on walk-frame contacts, breathing during idle and walking, and the reaction sounds from `docs/ART_AND_AUDIO.md` at the matching animation moments.
- [ ] Test on a phone in landscape at 60 fps. If it drops below that on a mid-range phone, reduce particles first, never the simulation rate.

### Task 3: Hint system
- [x] Implement glimmers and the three hint tiers from `docs/GAME_RULES.md` section 8 (nudge, show a part, full-solution ghost). Hints use each level's documented `solutions`. Add a `hints` field to the level schema (one short nudge text per level), with a sensible default if it's missing. Claude will write the nudge texts.

### Task 4: Fresh backgrounds and object art for every level
Right now every level falls back to the two old prototype backgrounds, which don't match the new level layouts. Things look out of place, especially in levels 2 and 3.
- [x] Generate a **new background for each of the 15 World 1 levels** from its `background.scene` text plus the world's `background_style`, following `docs/ART_AND_AUDIO.md` section 1 and ARCHITECTURE.md section 7. Use the prototype backgrounds as the style reference. Use the built-in image generator, as you did for the sprites; `tools/generate_backgrounds` stays for later runs with an API key.
- [x] Backgrounds are scenery only: no platforms, gaps, ledges, walls, characters, machines or UI painted in, because the game draws all of those on top. Keep the lower part of each image soft and dark so the drawn terrain reads clearly. Nothing in the background may look like a path or a gap that isn't really there.
- [x] Save them as `assets/backgrounds/01-dark-forest/NN.png` and make the game use them (fallback only if a file is missing). Replace any older generated backgrounds.
- [x] **Redraw the level objects** in the same style, as separate transparent PNGs that sit naturally on the terrain: the burrow (home door), gate, hook, moth jar on chain, pressure plate, bloom switch, log, thorns, dark-zone edges, plus the parts (plank, spring, fan, lantern weight, glow-mushroom). Make the burrow's doorway line up exactly with the spot where creatures enter.
- [x] Draw the terrain itself (ground, ledges, walls, pit edges) as mossy root shapes with a clean readable edge, so players can see exactly where they can walk.
- [x] Show Marek a contact sheet of the 15 backgrounds and one of the objects when done.

When all four tasks are done, write a short summary in `docs/ENGINE_CHANGES.md` and push.


---

## Batch 3 (December 2026): the Toybox

Marek's playtest: the v1 levels are too easy and nothing like The Incredible Machine. Claude has redesigned World 1 as real chain-reaction puzzles (`docs/WORLD1_REDESIGN.md`) built from a new set of parts and critters (`docs/TOYBOX.md`). Build the engine side so Claude can write those levels as files.

- [x] **Loose objects:** seed, stone, acorn, puffball (pops in a spore burst on a hard hit), dewdrop (puts out flames, washes sap), crate. Real deterministic physics: rolling, bouncing, collisions with terrain, parts and each other.
- [x] **Mechanisms:** seesaw that flings objects and creatures, bucket that weighs its contents, rope (drag between any two anchors; can be cut or burned), pulley, funnel, hatch, drawbridge, trapdoor, button, bellows triggered by hits, balloon (lift, pops), windmill, drive band, powered conveyor, gear, sticky sap, leaf glider, ember lantern and fuse vine (flame travels at a set speed and burns ropes), music box (freezes critters 5 s).
- [x] **Critters:** Snip (cuts ropes it walks into), Nutkin (squirrel wheel that runs toward an acorn in view and powers banded things), Hoot (wakes in light, one strong gust), Shelly (hides and rolls as weight 3 when touched), Croak (leaps when something lands nearby). Follow `docs/TOYBOX.md` section 4. Ask Codex's image tool for their sprites in the established style.
- [x] **Launch and breakage:** slingshot flower (aim in BUILD mode with a dotted preview of the first arc; fires its loaded object on PLAY), bouncy mushroom cap (one-bounce deflector), brittle branch (breaks on a hard hit or weight ≥ 3), shadow moss (solid only while lit).
- [x] **Minimal UI during RUN:** when PLAY is pressed, slide the tray and big buttons away (keep a small pause/reset button), so the scene and the trio fill the screen.
- [x] **Readable failure:** creatures react to near-misses (gasp, wobble, facepalm); after a failed run, highlight the part closest to working so the player knows what to tweak.
- [x] **Walker-triggered parts:** light buttons and perches that a single walker (weight 1) holds down while standing on them; a one-passenger leaf ferry on a rope that sinks if two board. Walkers waiting on a perch stay put until it drops or the door they hold is no longer needed.
- [x] **Wick's nudge:** tapping a loose object in BUILD mode gives it a small push when PLAY starts (count limited per level).
- [x] **Schema and editor:** every new type gets a schema entry, editor support and a unit test. Ropes are drawn by dragging between anchors.
- [x] **Design simulator CLI** (`npm run sim -- <level> [solution name]`): runs one level headless and prints a readable log of what happened, for example "2/3 home. Walker 3 fell into the pit at x=640, t=9.2 s. Unused parts: fan. Bucket weight reached 2 of 3." Claude uses this in a loop while building levels.
- [x] **Tolerance test:** for every documented solution, rerun it with each part moved up to ±60 units and knobs nudged slightly (seeded, about 20 variations). At least 70% must still win; report the rate per level.
- [x] **Screenshot export:** `npm run shot -- <level> [solution name] [time]` saves a PNG of the level (BUILD view, or the run at a given time) for the critic pass.
- [x] **Testers:** the shortcut hunter must also try nudges and rope connections. Keep everything deterministic (replay the same solution twice and compare).
- [x] When done, write the exact numbers (speeds, weights, launch strengths, fuse speed) into `docs/GAME_RULES.md` so Claude can design levels precisely, then tell Marek it's ready for Claude to write World 1 v2.


## Small task: World 1 music (do it first, it's quick)
- [x] Claude added the real World 1 track: `assets/music/01-dark-forest/world.ogg` (from the concept gameplay video Marek loves, made into a seamless 28.5 s loop). World 1's `world.json` now points every level to this one file.
- [x] Make the mixer keep playing the same track without restarting when the next level uses the same file (no fade-out and fade-in between World 1 levels).
- [x] Make `tools/generate_music` skip any world whose `per_level_tracks` has no `<NN>` (a fixed track), and never overwrite or shadow this file. Delete any locally generated World 1 per-level placeholders so they can't override it.
- [x] Other worlds keep their generated placeholders until real tracks arrive.
- [x] **Replace the World 1 track with a clean, music-only version.** The current `world.ogg` was cut from the concept video and still has the video's sound effects mixed in. You made that concept video, so recreate its background music as clean music with **no sound effects, creature sounds or voices**, and save it over `assets/music/01-dark-forest/world.ogg` (same file name).
  - Match the concept video's music as closely as you can: soft, slow and magical (about 70–80 BPM), a music-box or celesta melody on top, warm sustained pads underneath, gentle plucked harp or kalimba, light glass chimes and sparkles, no drums (at most a very soft heartbeat-like pulse), bittersweet but hopeful (a minor key that lifts toward major), dreamy and slightly mysterious like a glowing forest at night.
  - 60–90 seconds, looping seamlessly (the end must flow straight into the start), normalised so it sits under the sound effects.
  - If you can't produce audio at this quality yourself, tell Marek, and he'll generate it in Suno with this description instead.


## Batch 4: Look and feel (match the concept art)

Marek's verdict after playing: the game doesn't yet look like the concept art. The objects look pasted onto the background, the tray and buttons are plain boxes with text, and the scenes feel flat. **Target images are in `docs/reference/`:** `concept-gameplay-ui.png` (the UI and machine look), `concept-forest-scene.png`, `concept-root-beast.png` and `concept-wick-and-jar.png`. `current-game-root-beast-level.jpg` shows how it looks now. Match the concepts as closely as the engine allows.

### Multi-layered, living scenes
- [x] **Layers:** every level is drawn in depth layers: far background, mid background, the playfield (terrain, parts, creatures), and a dark foreground frame (ferns, roots, leaves at the edges, as in the concepts). Subtle parallax: the layers shift slightly with Wick's movement and the device tilt, if available.
- [x] **Ambient life:** each layer has its own gentle animation: drifting fireflies and glowing spores, mushroom caps pulsing softly, ferns and hanging moss swaying, mist rolling slowly, light shafts, distant critters (a tiny moth crossing far away, a blinking owl in the dark). Deterministic or purely visual, never affecting the simulation.
- [x] **Level data:** add an optional `scenery` block to the level schema so Claude can choose per level: foreground set, ambient effects (fireflies, spores, mist, light shafts, rain), their density and the colour grade. Sensible defaults from the world when missing.
- [x] **Objects sit in the scene:** soft contact shadows under every part and creature; glow sources (Wick, the moth, lanterns, mushrooms) light nearby surfaces with additive light; one colour grade and a light fog layer over the whole scene, so everything shares the same lighting.
- [x] **Painted parts:** replace every remaining placeholder drawing (hook, pulley, fan icon on the hook) with painted art in the concept style.

### Animated, beautiful UI
- [x] **Tray:** an ornate brass-and-moss frame as in `concept-gameplay-ui.png`, with **icons only** (no text labels like "weight ×1"; show the count as a small brass badge). Parts gently bob in their slots; picking one up lifts it with a soft glow, and dropping it back settles it with a little bounce.
- [x] **Play button:** the round teal button with a gold rim from the concept, softly pulsing with light. Press: it sinks, flashes and ripples. It turns into a reset icon during the run.
- [x] **All buttons:** press and hover animations, soft chime sounds, and smooth transitions between screens (fade through a glow).
- [x] **During RUN:** the tray slides down out of view and the buttons fade to a small pause and reset in the corner (see Batch 3), sliding back on reset.
- [x] **Small HUD:** creature counter dots top-left that light up and pop as each creature gets home; the title as a gold serif plaque that fades away after a few seconds.

When done, export screenshots of three levels next to the concept images (`npm run shot`) and show them to Marek.

## Batch 5: World 1 v2 follow-ups (found while building levels 1–20)

World 1 v2 is in `content/worlds/01-dark-forest/levels/01–20.json` (branch `claude/world1-v2`). Every solution wins and every `must_fail` fails in the simulator; every solution passes the 70% tolerance check. Please fix these, then re-run `npm run test:levels`.

### Engine bugs
- [x] **Snap ignores a rotated plank's size.** `snap()` in `src/engine/drop.ts` puts any part's centre on the surface. An upright plank (rotation 90) then sits half inside the branch and the level fails. Snap rotated planks so their lowest corner rests on the surface. (Level 8's wall solution drops the plank from above to work around it.)
- [x] **Tiny rotations break bridge planks.** A plank placed across a gap works at rotation 0 but fails at 0.1°–4°, which is what the tolerance jitter (and a shaky finger) produces. Snap rotations within ±5° to 0, and make a plank across a gap rest on both edges either way. (Level 19 locks the rotation knob to work around it.)
- [x] **A plank only slightly longer than its gap falls in.** A 2-cell plank (240) over a 200-wide gap is snapped flush into the gap, overlaps both edges and gets pushed out. It should rest across the edges.
- [x] **Slingshot stones keep their damping in flight.** GAME_RULES section 11 says damping is zero until impact. Levels load seeds for now.
- [x] **A fixed `plank` is static.** Balloons tied to it can't lift or lower it. Add a dynamic deck (or `dynamic: true` on a fixed plank) so a Balloon Bridge level is possible.

### Tests that still read World 1 v1 content
- [x] `edges`, `hints`, `forest-music` and `light_button` tests load v1 level files that no longer exist in that form. Move what they need into `content/_fixtures/` so content changes can't break them.
- [x] `art.test.ts` expects a backdrop per level: generate backgrounds **16–20**, and regenerate **1–15** from each level's new `background.scene` text (the scenes changed in v2).

### Features the parked levels need (later, not urgent)
- [x] A way to hold back walkers 2 and 3 (for The Ferry): for example a `holds` count on the perch, or a gate that only lets one walker through per opening.
- [x] Optional per-level `flavour` field in the level schema (contraption, timing, launch, balance, light, critters, detour, escape) so the catalogue tooling can check the no-two-in-a-row rule.

## Batch 6: Level Forge (automatic puzzle generator)

Read `docs/LEVEL_FORGE.md` first. Goal: the computer generates hundreds of TIM-style machine puzzles, scores them in the headless sim, and outputs the best for Claude to polish and Marek to play.

- [ ] **Scorer** (`npm run forge:score <level|dir>`): extend `tools/levelgen/randplay.ts` into a parallel scorer (worker threads, both cores) that reports every metric in LEVEL_FORGE "Score it", including a hill-climbing solution search that clusters distinct solutions. Also simulate possession taps and rope/drive-band connections in random play (pick random anchor pairs).
- [ ] **Block templates** (`tools/forge/blocks/*.ts`): one file per block in LEVEL_FORGE step 1. Each block: parameters, input event, output event, placement constraints, and a unit test that it works across its parameter range.
- [ ] **Composer** (`npm run forge:make -- --count 500 --seed N`): chains 3–6 blocks backwards from a walker obstacle to a trigger, lays them out on the screen (no overlaps, readable left-to-right or top-to-bottom flow), simulates, keeps machines that get 3/3 home.
- [ ] **Stripper:** moves 3–5 parts to the tray (connectors first: rope, drive_band, pulley, seesaw, angled plank), adds 1–2 decoys, writes `solutions` (the original) and `must_fail` (each single part, no parts, near-misses the search found).
- [ ] **Contact sheet:** `reports/forge/index.html` with a screenshot, scores and a one-line chain description per surviving level, best first.
- [ ] Output to `content/_forge/<run>/` (never straight into a world). Claude picks levels from there.

## Batch 7: Grid puzzles, snap-to-target slingshot and rising sap

Read `docs/GRID_PUZZLES.md` first. Mockups are in `docs/reference/grid-mockups/`. Goal: a vertical slice of about 15 grid levels that a solver can check, built on the existing engine (no second physics model).

### Phase 1: the slice
- [ ] **Grid placement:** `placement: "grid"` in the schema. Parts snap to 120-unit cells and to the surface below; rotations snap to 0/45/90. Everything else is rejected in grid mode.
- [ ] **Snap-to-target slingshot:** tapping a target fixture aims the flower at it with `powerTo`; unreachable targets are never highlighted, and the validator flags them. Show the arc preview.
- [ ] **Live shots:** during RUN, tapping a target fires the next loaded ammo at it. Record as taps with `at_s`; replays must match exactly.
- [ ] **Sap flood:** the level-wide `flood` field, the swallowed rule and the drawing from GRID_PUZZLES section 6, plus the "sap rises to here" line in BUILD and the "Sap rising" HUD countdown.
- [ ] **Raft / float:** a buoyant surface part that rests until the sap reaches it, then carries walkers (section 6). Also add the Float ammo, which becomes a small raft where it lands on sap.
- [ ] **Heavy ammo:** a mass-3 loose object for seesaws and plates.
- [ ] **Contraption states:** every contraption in section 7 logs its state changes as events. Add rotating junction, rail cart / sliding block and valve if they don't exist yet; one file and one unit test each.
- [ ] **Grid solver** (`npm run grid:solve -- <level>`): enumerates legal placements and target shots (live shots on 0.5 s steps), replays with the real simulator, and reports: solvable or not, minimum moves, number of distinct solutions, dead-end first moves, whether order matters, and unused tray items. Parallel on both cores.
- [ ] **Test fixtures:** rebuild the prototype "Sap Lift" level (section 6) in `content/_fixtures/` plus one fixture per new contraption.
- [ ] Note every new field and number in `docs/ENGINE_CHANGES.md` and `docs/GAME_RULES.md` section 11, so Claude can design the 15 slice levels.

### Phase 2: after Marek plays the slice
- [ ] Fire hazard (spreads per cell, burns ropes and thorns, races across sap).
- [ ] Mirrors and light beams.
- [ ] Colour-matched doors, plates and burrows.
- [ ] Share replay as a 9:16 video and a "Can you solve this?" still.

---

## Batch 8: Five hand-designed levels (paper test)

Read `docs/HAND_DESIGNED_5.md` first. These are Claude's paper designs, built to test whether WICK's puzzle problem is the generator or the mechanics. Do this before more generated levels.

- [ ] Build **Hold the Door**, **Odd One Out**, **Traffic Control** and **The Long Way Round** as candidate levels in `content/_fixtures/` (not in the campaign glob). They use existing parts only.
- [ ] For each, check every point in its **Verify** list with `npm run sim`. Where the engine behaves differently from the design, change the layout first; add an engine feature only if the layout can't work, and note it in `docs/ENGINE_CHANGES.md`.
- [ ] Run the shortcut search on each. Report any win that skips the level's discovery, and any win that uses only one part or action.
- [ ] **One Stone, Two Jobs** waits for Batch 7 (sap, raft, live shots, two-target aim).
- [ ] Put all four in a playable build so Marek can play them on his phone, then record his verdict per level in `docs/HAND_DESIGNED_5.md`.
