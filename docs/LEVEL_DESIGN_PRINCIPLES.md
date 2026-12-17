# WICK — Level Design Principles

> **Read first:** `PUZZLE_RESEARCH.md` (lessons from TIM, Lemmings, Angry Birds, Sink or Swim) `TIM_PATTERNS.md` (pattern library and 30 puzzle seeds) and `PUZZLE_DESIGN_PLAYTEST.md` (Codex: discovery-first design, causality and failure checks, phone playtesting). They override older rules here where they disagree.

Claude reads this before writing any batch of levels, together with `TOYBOX.md`, `LEVEL_CATALOGUE.md` and `IDEA_BANK.md`. **Every batch must bring in at least one idea or twist the catalogue hasn't used yet**, taken from the idea bank or the toybox, and the catalogue records which.

**Genre in one line:** The Incredible Machine meets Lemmings. The walkers move entirely on their own once PLAY is pressed, so every solution has to run itself: triggered by the machine or by the walkers themselves.

(Exception: rare possession levels such as the Root-Beast, where the player steers one creature during the run. Those are special moments, not the norm.)

---

## The patterns

Every level from the end of the tutorial on uses at least one **machine pattern** (parts set off parts) and at least one **trio pattern** (the walkers are part of the machine).

### Machine patterns
1. **Chain reaction:** gadget → world prop → path change. Example: fan → jar → pulley → log bridge.
2. **Beat the walkers' timer:** the walkers start moving at once, so the machine has a built-in deadline (about 6 seconds until the lead walker reaches the edge). The chain must finish in time, and sometimes not *too* early either (fuse vines, Snip).
3. **Dual-purpose gadget:** one part does two jobs in the same run. Example: a weight drops onto a seesaw to launch something, then stays there and holds a door open.

### Trio patterns
4. **First walker pays the toll (scout):** walker 1 triggers something (a fragile branch, a high switch, a loose weight) that changes the path just in time for walkers 2 and 3, and walker 1 still has a safe way to rejoin.
5. **Desync / traffic jam:** if they arrive together they fail (a ferry or log only takes one, a seesaw tips under two), so the player loops, bounces or delays some of them to arrive on different beats.
6. **Walk backward to go forward:** something important is behind the spawn; a walker has to be bounced or blown back to trigger it, then turn around again.
7. **Split the trio:** one walker takes another route to open the way for the other two, then they reunite.

## Puzzle flavours and pacing

Every level has one main flavour. **Never put two levels of the same main flavour back to back.** Rotate through:

| Flavour | What the player is mainly doing |
|---|---|
| **Contraption** | Building a chain of parts that set each other off |
| **Timing and spacing** | Staggering the trio, beating (or waiting for) the walkers' clock |
| **Launch** (Angry Birds) | Aiming a slingshot flower or spring shot to break, knock loose or ricochet |
| **Balance** | Counterweights, buckets, seesaws, weight thresholds that hold one walker but not two |
| **Light** | Lighting the way, shadow moss, waking Hoot, guiding Pip (later worlds: mirrors and beams) |
| **Guardian and critters** | Using Snip, Nutkin, Hoot, Shelly, Croak or the Root-Beast as the key piece |
| **Detour** | High road / low road, walk backward to go forward |
| **Escape** | A creeping hazard (water, gloom, frost, lava, a furnace line) gets worse during the run; open the way before the trio is trapped |

A world of 20 levels uses every flavour at least twice, and each world finale combines three or more.

## The near-miss trap (required)

Every level must have an **obvious first try that almost works**. The player tries it, watches it fail in an interesting way, and learns something. "Almost" matters: two of three walkers make it, the bridge drops a second too late, Snip cuts the wrong rope. The trap is listed in every level's design and tested as a `must_fail` entry.

**Readable failure:** when something misses by an inch, the creatures react (a gasp, a wobble, a facepalm) and the player can fix it by adjusting a single part. Failing should feel funny and fixable, never punishing.

## Level template

Each level is designed in this order, and the catalogue records all of it:

1. **Title, main flavour and core twist** (which patterns it uses).
2. **Layout:** spawn, burrow, fixed props and hazards.
3. **Tray:** the exact parts, usually 3–5: what's needed plus 1–2 tempting decoys.
4. **Why the obvious first try fails:** the near-miss trap.
5. **Intended solution, step by step:** how the machine and the three walkers interact in order.
6. **Other solutions:** at least one more (tutorials excepted).
7. **Moth star:** how Pip gets home.

## Other rules
- **Parts aren't stuck at 0° and 90°.** Planks, fans, caps, springs and conveyors can be rotated to any angle and planks stretched to any length in their range. Use that: tilted planks as ramps and deflectors, tilted fans that lift, angled springs. Give trays rotation knobs wherever an angle opens a second solution, and lock the knob only when a flat placement is the point (a bridge plank).
- Walkers don't knock ember lanterns over; to light one, hit it (seed, nudge) or drop it.
- A held plate (`pressure_plate`, `threshold: 1`) plus a small lip is the reliable way to keep a launched seed "pressing" something. A `light_button` lets go as soon as the seed rolls off.
- Never a plain "put a bridge over the gap" level after the tutorial.
- Spawn spacing is a design tool: walkers normally leave about 1 second apart, but a level can bunch or spread them.
- Self-resetting machines are welcome: a mechanism that works once per walker is a natural desync puzzle.
- Check the catalogue first, so every batch adds something new.

## How Claude builds a level (the pipeline)

Levels are never written blind. Every level goes through these passes, using the headless simulator:

1. **Build the solution first.** Place the terrain, the burrow, the hazards and every part in its working position. Simulate until all three walkers get home.
2. **Strip it.** Move 2–6 key parts into the tray (plus 1–2 decoys). Leave the fixed half of the machine in place.
3. **Break the lazy bypass.** Simulate the obvious shortcuts (flat plank across the gap, spring straight at the burrow, every single part alone). If one works, change the level (a low ceiling, a reverse draught, a brittle branch) until it fails. These become the `must_fail` entries, including the near-miss trap.
4. **Tolerance check.** The intended solutions must still work when each part is moved a little (about half a cell) or a knob is nudged. A solution that only works to the exact pixel is rejected, because it'd feel random on a phone.
5. **Critic pass.** A second, separate reviewer (a sub-agent that didn't build the level) looks at a screenshot and the solution and rejects the level if it:
   - is solved with fewer than 2 interactions (after the tutorial),
   - leaves more than about 40% of the screen as dead empty space,
   - repeats the main gadget combination of the previous level, or
   - has no clear near-miss trap.
6. **Tag it.** Flavour, patterns, difficulty (1–10) and the "aha" in one line, into the catalogue, so the progression curve stays smooth.

## Building blocks

`docs/BUILDING_BLOCKS.md` (written once the Batch 3 parts exist) lists 20 or so small, proven two-part interactions with exact working numbers, for example "a weight dropped 2 cells onto a seesaw end flings a seed 4 cells up". Levels combine two or three blocks instead of inventing physics from scratch, and each block has its own test.
