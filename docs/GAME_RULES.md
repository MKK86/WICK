# WICK — Game Rules

This is the source of truth for how WICK plays. The engine implements these rules; levels only use them. Story and characters are in `STORY.md` (the story bible).

Units: the level is **1920 × 1080 world units**; **1 cell = 120 units** (used for sizes below). Time is in seconds.

---

## 1. The core loop

1. **BUILD mode.** The world is frozen. The player places parts from the tray, adjusts their knobs, connects ropes, and taps interactive objects.
2. **RUN mode.** PLAY starts the simulation. Creatures walk out and the machine does its thing.
3. **Win:** every creature reaches a burrow. **Fail:** any creature is lost (fall too far, pit, thorns, furnace, captured). Failing never ends anything: RESET returns to BUILD with everything kept.

In RUN mode the player can **pause**, **slow motion** (0.25×), **fast forward** (2×) and **rewind** (scrub back on a timeline; possible because the simulation is deterministic and can be re-run to any moment). The player can't place parts in RUN mode, except where a level allows live interaction (possession, live taps).

## 2. Physics principles

- **Real physics, always repeatable.** Parts and loose objects are real rigid bodies: they roll, tip, collide and fall. The simulation uses a fixed timestep and no randomness, so the same machine always gives the same result on every device. This is what makes shared solutions and leaderboards fair.
- **Creatures are characters, not ragdolls.** They walk using scripted movement on top of the physics world: they stand on surfaces, are pushed by forces (wind, springs, conveyors, explosions), and fall under gravity. This keeps their behaviour readable and fair.
- **Gravity:** standard, tuned so a creature falling 1 cell takes about 0.45 s.
- **Safe fall:** creatures survive a fall of up to **3 cells (360 units)**. More than that = lost (a soft "poof" into sparkles, never anything upsetting).

## 3. Creatures

All creatures spawn from the level's spawn point, one at a time (default every 1.5 s), walking at **1 cell per second**.

| Creature | From | Behaviour |
|---|---|---|
| **Sleepwalker** | World 1 | Walks forward. Turns around at walls, closed gates and steep slopes (over 45°). Stops and waits at the edge of a dark zone. |
| **Bumble** | World 1 (late) | Heavy (weight 3). Presses pressure plates, tilts seesaws. Springs barely move it; fans don't. Breaks fragile planks. |
| **Drift** | World 2 | Floats on water, is carried by currents, can't walk uphill out of water. |
| **Frost** | World 4 | Slides on ice and can't stop until it hits something. Freezes water it touches into ice. |
| **Boing** | World 5 | Hops over gaps up to 1 cell on its own. Springs launch it twice as far. |
| **Skitter** | World 6 | Turns away from any light within 2 cells (except burrows). Won't cross light beams. |
| **Munch** | World 7 | Walks toward the nearest berry within 5 cells, eats it (1 s), then carries on. |
| **Moth** (optional star) | World 1 | Freed when its jar breaks. Flies to the nearest light it can see, rests there 1 s, then the next. Lands on Bloom switches. Ends at the burrow. |

Weights: small creatures = 1, Bumble = 3.

### Wick and possession
Wick follows the finger/cursor and performs taps. **Possession** (Root-Beast in World 1, Moth guards from World 3, giants in World 9): tap the target in RUN mode; the player then controls it with ◀ ▶, ACTION and EXIT (desktop: A/D, Space, E). Possession inputs are recorded with their timestamps so solutions replay exactly.

## 4. Parts and knobs

Each part has knobs: adjustable settings. A level decides which knobs are unlocked and their allowed range (in its `tray`). Locked knobs use the default.

| Part | From | What it does | Knobs (default) |
|---|---|---|---|
| **Plank** | W1 | A rigid board. Bridge, ramp or wall. | length 1–3 cells (1), rotation (0°) |
| **Spring** | W1 | Launches whatever lands on or walks onto it, along its facing direction. | tension 0.5–1.5 (1.0 ≈ 3 cells up, 3 forward), angle −45° to 45° (0°) |
| **Fan** | W1 | Blows wind in a cone. Carries creatures across gaps; pushes light objects. | strength 0.5–1.5 (1.0 = 5-cell reach), facing left/right, tilt −30° to 30° |
| **Lantern weight** | W1 | Heavy (weight 3) object and a small light source. Hangs on hooks and ropes. | none |
| **Glow-mushroom** | W1 | Light source, radius 2 cells. Lures moths and guards, lights dark zones, repels Skitter. | radius 1–3 cells (2), from World 6 |
| **Rope** | W1 (late) | Connects two anchor points (hooks, parts, pulleys). Pulls, hangs, swings. | length (set by dragging), cut-able by tapping in RUN mode where allowed |
| **Pulley** | W1 (late) | Redirects a rope. | none |
| **Balloon** | W5 | Lifts whatever it's tied to. | lift 0.5–1.5 |
| **Mirror crystal** | W6 | Reflects light beams. | angle (any, snaps every 15°) |
| **Prism** | W6 | Splits one beam into two. | angle |
| **Berry** | W7 | Lures Munch. | none |
| **Heat stone** | W7 | Heats nearby objects: melts ice, builds steam pressure. | heat 0.5–1.5 |
| **Portal pair** | W8 | Whatever enters one exits the other, keeping its speed. | facing of each portal |

Placement:
- **Tutorial levels:** parts snap into glowing slots.
- **All other levels:** free placement anywhere valid (shown green or red while dragging). Parts can overlap scenery only where it makes sense (springs and fans on surfaces; mirrors, balloons and ropes anywhere).
- **Phone controls:** drag from tray to place; tap a part to select it, then a small radial knob ring appears around it (drag around the ring to rotate, drag a slider for strength or tension); drag back to the tray to remove; two-finger tap = undo.

## 5. Fixed objects (part of a level)

Burrow (goal; colour-coded variants), moth jar on chain, bellows and tube, hook and gate, pressure plate (weight ≥ 3), button (any touch), trapdoor, Bloom switch (moth), target bloom (hit by a seed), rotating root (bridge/wall/ramp, tap in BUILD), seesaw, slingshot flower (aim in BUILD), bouncy cap, conveyor (tap to reverse), junction switch (flips after each creature), light source and beam, light lock, dark zone, Moth Baron guard (patrols; 3-cell lantern cone captures creatures; lured by glow-mushrooms; frozen while hit by a beam), furnace, thorns, lever (possessed creatures only), water (W2), current (W2), ice (W4), steam vent (W7), gravity flipper (W8).

New fixed objects are added per world as needed; each one gets a short entry here before a level uses it.

## 6. Levels and difficulty

- **20 levels per world, 10 worlds.** Each world teaches its new ideas one at a time, then combines them with older ones.
- Inside a world: levels 1–4 introduce, 5–12 combine, 13–18 are hard, 19 is a breather with a surprise, 20 is the finale.
- **Multiple solutions (required):** every level after the World 1 tutorial has at least 2 documented working solutions; mid-world levels 3+; hard and finale levels are open-ended (the tray holds many more parts than needed, and knobs are unlocked).
- **Red herrings are fine; dead ends are not.** Reset always works.
- Every level passes the three automatic testers before release (see ARCHITECTURE.md).

## 7. Stars, timers and scoring

**Stars per level:** 1 for completing, 1 for rescuing the moth, 1 for using no more than `par_parts`.
**Hidden challenge:** revealed after the first win (for example "solve without fans", "under 10 seconds"); completing it earns a badge, not a star.

**Clocks:**
- **Solve time:** from level open to pressing PLAY on the winning run (includes every reset). Pauses when the app is in the background or the menu is open.
- **Machine time:** how long the winning run takes until the last creature is home.

**Score:**

```
score = 10000 − 10·solve_s − 20·machine_s − 500·parts_used + 1000·moth_rescued
minimum 1000 for any win
```

**Leaderboards per level:** top score, fastest solve, fastest machine, fewest parts. Also world totals, daily puzzle, and friends.
- Relaxed mode hides the clock and doesn't submit scores.
- Runs that used a hint don't go on leaderboards.
- Every submitted score includes its full solution; the server replays it and rejects scores it can't reproduce.
- Leaderboards are tied to the level's content hash; changing a level resets its board.

## 8. Feel and feedback

- **Instant retry:** under 1 second from fail to BUILD mode.
- **Near-miss:** "2 of 3 home!" plus a faint ghost of the last run's paths.
- **Win:** chain-reaction glow burst, creatures cheer, stars fly in, rank shown ("4 seconds from the top 10%").
- **Hints cost glimmers, never real money.** Glimmers are an in-game currency earned by playing (each creature brought home, each star, each moth). Hints come in three tiers:
  1. **Nudge** (cheap): a one-line clue, for example "The fan matters here."
  2. **Show a part** (medium): reveals the position and settings of one part of a working solution.
  3. **Full solution** (expensive): plays a ghost of a complete solution.
  The hint button appears after 3 failed runs. Any hinted run still counts as a win and earns its stars, but isn't submitted to leaderboards. Glimmers can't be bought.
- **Replay export:** one tap makes a 15-second vertical clip of the winning run for sharing.

## 9. Audio

- **Music:** one track per world (see each `world.json`), looping across all its levels and crossfading on world change. Special tracks for intro, menu, sanctuary, boss levels and endings.
- **Creature voices:** gibberish only. Each species has its own sound set (sleepwalker coos, Bumble "hmmf", Boing "boi!", Skitter squeaks, Munch chomps, Wick's "pwip", Barons' velvet flutters).
- **Parts:** every part has a distinct, satisfying sound (spring boing, fan whoosh, rope creak, glass chime for mirrors).

## 10. Meta systems (built in later phases)

- **World map** that regains colour as levels are completed.
- **Sanctuary:** rescued creatures live there, nap, play, can be named; rare cosmetic colour variants.
- **Glimmerpedia:** collection book of species, variants and moths.
- **Daily puzzle** with a gentle streak (streak freeze available).
- **Weekly engineering challenge** with a twist rule.
- **Sandbox mode** with every unlocked part.
- **Level editor:** the same tool used to build official levels; later opened to players with sharing, ratings and moderation (report button, name filter, creator must solve their level before publishing).
- **Glimmer Grove:** WICK+ subscribers' rescues plant real trees (monthly server job via a tree-planting API; see STORY.md).
- **Business model:** free World 1; €4.99 full game; optional WICK+ subscription (new worlds, archive, challenges, cosmetics, Grove).

## 11. Toybox calibration for World 1 v2

The numbers here describe the executable rules for authors. Positions and speeds use world units and seconds. Positive x points right and positive y goes down. Angles in JSON are degrees. A cell is 120 units. Planck runs 120 steps/s, gravity +1200, with 8 velocity and 3 position iterations. Walkers use velocity first, then position, also at 120 Hz. A one-cell fall from rest takes 54 ticks. A drop over 360 from takeoff loses a walker. Speed is 120, default spawn spacing 180 ticks. Sleepwalkers weigh 1 and Bumble weighs 3. Pip moves 3 units/tick and rests 120 ticks per light.

Use `fixed[].type` for prebuilt objects and `tray[].part` and `solutions[].parts[].part` for player pieces. Give connections and endpoints distinct IDs. Supply x and y even for a wire (its selectable midpoint). Place endpoints before connections. Use centers for loose bodies, feet for walking critters, the bottom plate for a bucket, the mouth for a launcher, the left/start end for a fuse and the midpoint of the top surface for a deck. Set `width` in units or `knobs.length` in cells. Width takes priority. Default deck length 2 cells, plank 1, seesaw 3. Facing defaults right.

| Loose body | Mass | Radius | Restitution | Damping |
|---|---:|---:|---:|---:|
| seed | 1 | 21 | .28 | .16 |
| stone | 3 | 30 | .04 | 1.30 |
| acorn | 1 | 22 | .19 | .30 |
| puffball | 1 | 27 | .38 | .35 |
| dewdrop | 1 | 21 | .08 | .28 |
| crate | 2 | 40 (square half-side) | 0 | .35 |

Round objects have friction .62, the upright crate .34, terrain .8. Walkers push crates at 120. A lantern_weight is 49 × 60, mass 3. A weight placed within 66 of a hook hangs with 78 units of slack. Use a separate explicit rope for cut puzzles, with the weight away from the hook. A BUILD nudge sets vx to +240 (direction −1 gives −240) and vy to zero. Set top-level `nudges` to limit the count, default 1, zero disables.

### Launches and forces

- Flower (`slingshot_flower`) fires `load` at tick zero. Set angle A (0–180, default 45 measured up from right), power P (.25–1.5, default 1). Velocity is (960 P cos A, −960 P sin A). Before first contact the displacement at tick n is (vx t, vy t + 600 t (t + 1/120)), t = n/120. Preview samples every 5 ticks. Damping resumes at impact.
- Spring with tension P, angle A and passenger mass M gives vx = facing × P × (232.38 + 5 A) / M, vy = −929.516 × P × cos A / M. Defaults 1 and 0°. A bouncy_cap reflects once per passenger per cap, using at least 520 downward speed and restitution .9 about its rotated normal. Default cap width 150.
- Seesaw mass 2, thickness 20, travel ±.44 radians about the initial angle. Pivot offset is `knobs.pivot` × half length. For incoming mass M and downward speed V (minimum 0), opposite mass Q launches at speed S = min(1180, (590 + 125 M + .38 V) / √Q). Velocity (±.56 S, −S) points away from the pivot.
- Fan with strength P and tilt A reaches 0 ≤ forward x < 600 P within |dy − x tan A| < 72 + .32 x. Velocity (facing × 440 P, 440 P tan A). Fans and gusts move mass below 3. Bellows or Hoot gust gives (facing × 660, −370) from −45 to <650 ahead and within 165 vertically. A gust spins a windmill for 240 ticks. A bellows targeting a tube retains its scripted flight.
- Hard contact means relative speed ≥440. A brittle_branch also breaks at combined mass ≥3. Hard hits pop balloons and puffballs and detach roped ember lanterns. Puff radius 240, horizontal speed 530 away, vy = min(−190, 530 dy / distance). A leaf_glider limits downward velocity to 105 in the 360 units below it. A funnel mouth captures within 95 horizontally and from −70 to +10 vertically, ejecting 55 below at (180 sin A, 180 cos A).
- Balloon mass 1, damping 1.7, upward force 1200 × (1 + 2.35 × lift) in world units. Default lift 1 raises a load of mass 2. A rope uses the initial separation or `knobs.length` in cells. A `via` pulley preserves the sum of both legs at ratio 1. A suspended glow_mushroom weighs 1.

### Signals, timing and critters

- Use `target` for a device ID. A button toggles on the leading contact. Pressure plate threshold defaults to 3, light_button and perch to 1. Effective default switch width 144 and vertical tolerance 26. The first walker on a perch waits until the others are home or >35 beyond its target. A signal to the perch drops its floor. A gate blocks within 25 horizontally and defaults to height 300.
- Bucket mouth width 108, capture depth 85. Its base weighs 1 and `threshold` counts collected mass only (default 1). A full bucket lowers a linked drawbridge and pays out 120 rope units. Pulling an endpoint down >40 also operates a gate, trapdoor or drawbridge. Cutting a bridge rope lowers it. Set `cuttable:true` for player cuts. Snip and fire also cut unmarked rope.
- A hatch with `auto:"play"` or a signal drops `count` copies of `load` every 36 ticks starting immediately (defaults 1 seed, vx alternating ±54, vy 10). A hollow_log takes ceil(120 × distance / 420) ticks to its `landing:[x,y]`. A leaf_ferry travels horizontally to landing x, its rope endpoint or +480. It travels out in 300 ticks, holds 60, then returns over 300. Two simultaneous riders or a cut line sink it at 360/s.
- A drive_band joins nutkin, gear, windmill and conveyor shafts. Each gear reverses sign. Powered belt speed is ±264, added to walking speed. Sticky_sap arrests rolling objects with |vx| <500. Dew wets sap, an ember or the current flame tip within 70. An ember spills beyond .7 radians tilt or 36 fall. Flame radius 52, cuts rope within 30. A fuse_vine burns at 180/s (1.5/tick) along rotation, then activates its target or cuts a target rope.
- Pip lights within 140 while travelling. A lantern weight lights 180, glow_mushroom defaults to 240 (radius knob in cells), light, balloon and the possessed character default to 240. Shadow moss tests light at its center. Cursor motion is cosmetic so recorded solutions stay deterministic.
- Snip walks at 105 and cuts within 38 of jaws 30 ahead. Nutkin runs toward a visible acorn at distance >40 and ≤480. Hoot fires once on illumination. Shelly walks at 44, hides on touch or an impact >300, rolls initially at 185 with mass 3, and resumes mass 1 when untouched after >75 ticks below speed 12. Croak weighs 2 and jumps (±290, −710) on landings within 240, cooldown 180 ticks. A music_box hit freezes critters within 480 for 600 ticks.

Example fixed connection and BUILD inputs, in separate arrays in the level and solution respectively.

```json
{"type":"rope","id":"line","x":920,"y":415,"from":"pail","via":"wheel","to":"bridge","cuttable":true}
```
```json
[{"at":"build","action":"nudge","target":"seed1","direction":1},{"at":"build","action":"aim","target":"flower","angle":48,"power":1.1}]
```

Run `npm run sim -- 01-01 "Bridge only"` or substitute a JSON file path. Check `reports/levels.md` for 20 seeded trials per solution. Each release varies by up to 60 on each axis before normal snap, with knob jitter up to 2.5% of the range in .05 increments. At least 14 must win.
