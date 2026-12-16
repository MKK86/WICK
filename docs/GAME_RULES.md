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
