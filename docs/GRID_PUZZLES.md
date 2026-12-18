# WICK — Grid puzzles: slingshot, walkers and rising sap

**Status:** direction agreed with Marek on 18 December 2026. This is the design brief for the next round of engine work. The Codex task list for it is **Batch 7** in `CODEX_TASKS.md`. Concept mockups of nine levels are in `docs/reference/grid-mockups/`.

Read alongside `GAME_RULES.md`, `TOYBOX.md` (section 4b: water and sap), `LEVEL_FORGE.md` and `PUZZLE_DESIGN_PLAYTEST.md`. Where this document and those disagree, this one describes the new direction, and the older rule still applies to existing World 1 levels until Claude updates them.

## 1. The idea in one line

**Angry Birds meets Lemmings, against a flood.** Three Glimmerfolk march on their own toward the cottage. The player has a slingshot and a small tray of ammo and parts. Hitting the right contraptions, in the right order, before the sap rises opens the way home.

## 2. Why grid-based

Generating levels is easy; generating *good* ones is hard. A solver can prove a level is fair and score how interesting it is only if the number of possible moves is finite. With free placement and free aiming, a tiny change in a position or angle gives a different result, so nothing can check every possibility.

On a grid:

- every placement is one of a few cells;
- every shot is "hit this target";
- every contraption is in one of a few states (gate open or shut, valve on or off, seesaw left or right);
- the hazard rises one countable step at a time.

A solver can then try every move order, prove each level solvable, count its solutions and measure how hard it is. That is what makes 100+ levels possible without hand-checking each one.

**What must not change:** there is still **one simulation**, the existing deterministic engine (`src/engine/sim.ts`). The grid limits where things go and what the player can choose; it does not replace the physics with a second, simpler model. `PUZZLE_DESIGN_PLAYTEST.md` warns that a second model lets generated answers drift from real play. The machine should still *look* physical: arcs, wobble, splashes, chain reactions.

## 3. The grid

The engine already measures in 120-unit cells (`scale = 120`; part widths are given in cells).

| Thing | Value |
|---|---|
| Screen | 1920 × 1080 = **16 × 9 cells** of 120 |
| Terrain | Corners on cell edges. Half cells (60) allowed for heights only. |
| Walker speed | 120 per second = **one cell per second** |
| Safe fall | 360 = **three cells** (more is lost, as now) |
| Placed parts | Snap to a cell centre (x) and to the surface below (y). Rotations snap to 0, 45 or 90 degrees where a part can rotate. |
| Slingshot targets | Named fixtures with a visible hit marker (the red-and-white rings in the mockups) |

Add `placement: "grid"` to the schema next to `"free"` and `"slots"`. In grid mode, the drop code snaps to cells and rejects anything else. The tutorial levels can keep `"slots"`.

## 4. The core loop

1. **BUILD.** The player sees the whole level. They place parts from the tray on cells, load the slingshot and choose targets. Nothing moves except ambient life.
2. **LAUNCH** (the mockups' green button, today's PLAY). The walkers start marching, the sap starts its countdown, and the machine runs.
3. **RUN.** The player can fire the slingshot again during the run by tapping a target, as long as ammo remains. This is where timing matters: open a gate too early and the walkers walk into the sap; too late and they're stuck.
4. **Result.** All three home is a win. A loss shows *why* in the language of the puzzle ("the gate was still shut when the sap reached Walker 1").

Every live tap is recorded with its time (`Tap.at_s` already exists), so any run replays exactly.

## 5. The slingshot: snap to targets

Free aiming is out for this mode. The player **taps a target** and the shot flies there.

- The engine already has `powerTo(origin, target, angle)` in `src/parts/slingshot_flower.ts` and the `aimAt` tap field. Use them: tapping a target computes the exact power, and the dotted arc preview shows the path.
- A target that can't be reached from the slingshot at any allowed angle is never highlighted. The level validator flags it as a design error.
- **Live shots (new):** during RUN, tapping a target fires the next loaded ammo at it. Record it as a tap with `at_s`. Today the flower fires once at tick zero; extend it to fire on each live tap.
- The arc is still real physics, so a shot can be blocked by something that moved into its path. That is allowed and should read clearly.

### Ammo and parts in the mockups

| Tray item (mockup name) | What it does | Engine today |
|---|---|---|
| **Stone** | Hits a target: breaks brittle things, rings a lock, knocks a weight free | `stone` loose object, exists |
| **Heavy** | Weight 3: tips a seesaw, presses a plate, sinks | New loose object (or a stone with mass 3) |
| **Bounce** | Ricochets once off a bouncy cap to hit a second target, so one shot can do two jobs | `bouncy_cap` exists; needs a two-target aim preview |
| **Float** | Lands on sap or water and floats; walkers can ride it | New, see the raft in section 6 |
| **Spring** | Placed on a cell; launches a walker or object | `spring`, exists |
| **Bellows** | Placed on a cell; one gust that pushes a walker, spins a windmill or blows out a lantern | `bellows`, exists |

## 6. The creeping hazard: rising sap

The sap is a visible timer **and** a tool. This is WICK's most original mechanic in this direction: sometimes the player *wants* the flood, because it lifts a raft or a float to a ledge. It matches `TOYBOX.md` section 4b ("Rising water / glowing sap"), so it belongs in World 2, with an early teaser possible in World 1.

Claude built a throwaway prototype of the sap and a raft in a separate workspace to check that it fits the engine. It isn't in the repo; build it properly from this spec.

### Sap flood

A level-wide field:

```json
"flood": { "y": 1090, "rise": 40, "delay_s": 10, "top": 722 }
```

- `y` is the starting surface (it can start below the screen), `rise` is units per second, `delay_s` holds it still after LAUNCH, and `top` is where it stops.
- Surface height at tick `t`: `max(top, y − rise × max(0, t / 120 − delay_s))`. Compute it once per tick, before the toybox update and before walkers move.
- A walker is lost when the sap closes over its feet: `walker.y > sap + 8`. Reason text: "swallowed by the sap". Check after all walkers have moved, every tick.
- For grid levels, prefer a `rise` that moves the surface **one cell every few seconds**, so the countdown is readable.

### Raft / float

- A surface part (like `leaf_ferry`, kinematic). It rests where it was placed until the sap reaches it, then rides the surface with its deck **10 units above** the sap: `deckY = min(restY, sap − 10)`.
- Update its body position in the toybox's `before()` step, so walkers standing on it are carried up through the normal floor code. Walkers can step off onto a ledge when the deck is level with it, or up to 25 units below it.
- Log "floats on the sap" the first time it lifts, so it counts as used.

### Drawing (no new sprites needed)

- **Sap:** drawn in code after the walkers, so a walker sinking into it disappears under it. An amber gradient, lighter at the surface and dark brown at depth, mostly opaque. A wobbling surface line (two sine waves), slow rising bubbles and a soft glow above the surface.
- **Raft:** 4–6 lashed logs drawn in code with two rope bands, partly submerged when floating.
- **BUILD view:** a dashed line at `top` labelled "sap rises to here", so the player can plan.
- **HUD:** "Sap rising: 12 s" counting down to the moment the sap starts moving, then a small level gauge. Use the mockups' gold text.

### Prototype test level

The prototype level, "Sap Lift", had a pit between two ledges, a raft slot in the pit and the sap stopping just below the right-hand ledge. With the raft, all three walkers rode it up and reached home at 25.0 s. Without it, Walker 1 was swallowed at 13.0 s. Rebuild it as a test fixture once the feature exists.

## 7. Contraptions as switches

Every target and contraption has a small set of visible states. The motion between them is animated and physical, but the **state change is a logged event** the solver can read.

| Contraption | States | Mockup |
|---|---|---|
| Gate / door | shut, open | 01, 03, 05 |
| Valve / drain | closed, open (sap or water flows or stops) | 03, 05, 07, 10 |
| Rotating junction | path A, path B | 05 |
| Seesaw | left down, right down | 07 |
| Pulley weight | hanging, dropped | 04, 10 |
| Lock (padlock, jar) | locked, open | 03, 06 |
| Lantern | lit, dark | 06, 08 |
| Mirror | angle 0, 45, 90 | 08 |
| Sleeping beast | asleep, awake | 06, 09 |
| Rail cart / sliding block | left, right | 04 |

Signals (`target`, the `active` set, `trigger()`) already work this way for gates and plates. Extend the same pattern to the new contraptions. One file per contraption, each with a unit test, as usual.

## 8. Hazards and worlds

One hazard per world. Each gets a simple per-tick rule so the solver can still check it, and each has a twist that makes it a tool.

| Hazard | Rule | Twist (the tool) | World |
|---|---|---|---|
| **Sap / water** | Rises at a set speed to `top` | Lifts rafts, floats and logs to new ledges | 2 (teaser in 1) |
| **Fire** | Spreads one cell per tick-interval across wood and grass | Burns ropes to drop weights, clears thorns. **Sap is flammable**: fire races across the flood. | 7, or second after sap |
| **Frost** | Freezes sap or water into a walkable floor | Ice bridges; walkers slide on ice until they hit something | 4 |
| **Wind** | Gusts push walkers and loose objects one cell on a rhythm | Bellows can work with or against it | 5 |
| **Darkness** | Walkers only move through lit cells | Lanterns, fireflies and mirrors light the path | 1 or 6 |
| **Growing thorns** | Vines extend one cell every few seconds and close paths | Cut with a stone, burn with fire | any |
| **Sleeping beast** | Loud items (stone, bounce) near it wake it; quiet ones (float, bellows) don't | A stealth limit on which ammo you can use | 1 (mockups 06, 09) |
| **Crumbling platform** | Collapses after one walker crosses | Forces walkers to split up or go in order | any |

Late worlds combine two hazards. Every new world should change at least one old item: the bellows spreads fire in the fire world and blows out lanterns in the dark world.

## 9. Extra puzzle layers

- **Colour-matched walkers:** the pink, teal and purple Glimmerfolk each need their own coloured door, plate or burrow. The three colours already exist, so this is cheap, and it makes splitting the trio meaningful. (Matches "Colour homes" in `IDEA_BANK.md`.)
- **Split the trio:** one walker waits on a pressure plate or takes a side path while the others cross.
- **Flow routing:** rotate junctions to send the sap away from the walkers (mockup 05).
- **Light beams:** aim mirrors to burn thorns, wake things or open light-locks (mockup 08).
- **Portals:** hollow logs that connect two spots (`hollow_log` exists).
- **Keys and locks:** the firefly in a jar opens a door (mockup 06).

## 10. Pacing over 100+ levels

Introduce one new item or contraption every **8–10 levels**, in four steps:

1. **Teach:** the obvious use.
2. **Twist:** an unexpected use.
3. **Combine:** with an earlier item.
4. **Trap:** a level where using it is the wrong move.

About 10–12 items in total is enough. Variety comes from how items **interact**, not from how many there are.

## 11. Solver and generator

This extends `LEVEL_FORGE.md`; it doesn't replace it.

**Split the jobs:**

- **An LLM** proposes layouts, themes and names. It's good at variety and bad at guaranteeing a level can be solved.
- **The solver** checks every level and throws out broken or trivial ones.
- **Marek** plays the survivors and keeps the ones with an "aha" moment.

**Solver:** in grid mode, enumerate every legal move (place part P on cell C, shoot target T at time step S) and search move orders with the real simulator. Use coarse time steps for live shots (for example every 0.5 s) so the search stays finite. Cache results by state.

**Score each level, not just pass/fail:**

| Score | Target |
|---|---|
| Moves needed | Few, but never one (2–5 for mid levels) |
| Dead ends | How many tempting wrong first moves exist; more is better, up to a point |
| Ordering | Does the order of shots matter? Prefer yes from the second world on. |
| Every tray item | Has a job, or is a deliberate decoy that's listed as one |
| Solutions | Keep levels with one non-obvious solution, or several distinct ones; drop levels with many trivial ones |
| Near-miss | Some wrong orders fail late (a walker reaches the gate a second too early), not instantly |

**Stars:** keep the three stars from `GAME_RULES.md` section 7, and give the third star for the shortest or most elegant solution the solver found. (The mockups show three or five stars; use three.)

## 12. Keeping it fun, not switch-tapping

The risk of this direction is that it feels like tapping switches in order. Avoid that with:

- **Cascades:** one shot tips a seesaw, which drops a stone, which opens a valve. The player sets it up, then watches it unfold over several seconds.
- **Several valid solutions** where possible, with the third star for the best.
- **Juicy feedback:** the arc, the hit, the creak of the gate, the sap bubbling, the Glimmerfolk panicking as it rises around them and hugging when they're saved.
- **Near-miss drama:** sap at their feet, then a last-second save. Make the camera and sound sell it.
- **An occasional hand-made sandbox level** with free physics and no solver, to break the rhythm.

## 13. Built for short videos

- **Share replay:** a button that saves the winning run in slow motion as a vertical (9:16) video, framed on the chain reaction.
- **"Can you solve this?"** export: a still of the BUILD view with the level name, for posting.
- **Daily level:** one solver-generated level a day with a shared leaderboard.

## 14. The nine mockups as level blueprints

Images: `docs/reference/grid-mockups/`. These are concept art, not exact layouts. Use them for mood, contraptions and what each level teaches.

| Mockup | Teaches | Contraptions and hazard |
|---|---|---|
| 01 The Sprout Slingshot | Shoot a barricade to clear the path; a drain controls the sap | Slingshot, breakable barricade, log on a gate frame, drain |
| 03 The Ricochet Siphon | A bounce shot: off a mushroom cap to a lock | Bouncy cap, padlocked door, spring, fan tower, valve target |
| 04 The Rail-Slide Sluice | Hit a block so it slides down a rail; a sliding bridge | Rail ladder, pulley weight, sliding bridge with a target, sap rising |
| 05 Root Junction Switch | Route the walkers along branching roots | Two rotating junctions, bellows, valve, glass lift, rope bridge |
| 06 Lock & Key Lantern | Free a firefly to unlock a door without waking the beast | Jar on pulleys, lantern, locked root door, sleeping tree beast |
| 07 The Seesaw Siphon | Heavy ammo tips a seesaw to raise a bridge | Seesaw with buckets, gear, drain target |
| 08 Light & Shadow Reflector | Aim light with mirrors to burn a path through thorns | Lantern, hanging mirrors on a rope frame, magnifier, bellows |
| 09 Chamber of the Sleepy Beast | Stay quiet; the beast's timer is the hazard | Sleeping beast with a wake timer, spring, bellows, gate with a gauge, sap |
| 10 The Great Flood Ascent | Ride the flood up: float plus raft to the top | Waterfalls of sap, raft, seesaw gate, pulley weight, valve, spring, rotating root |

## 15. Fix in the art before building these levels

The mockups were made quickly and disagree with each other. Settle these first:

- **Halos** on the Glimmerfolk usually mean "dead". On characters the player keeps alive, that confuses. Use a soft glow instead.
- **One Glimmerfolk design.** The mockups switch between coloured fluffballs, white puffs and ones with antennae. Use the existing pink, teal and purple sleepwalker sprites.
- **Three stars**, not five.
- **One timer label:** "Sap rising" for flood levels, nothing for others. Drop "Solve 24.5s" from the HUD; solve time belongs on the results screen.
- **Tray icons only,** as in Batch 4. No "(aimed)" or "Bounce tr switche" text.

## 16. Open decisions for Marek

- Does sap belong only to World 2 (with water), or does World 1 get a short sap teaser?
- Is the grid strict everywhere, or do later worlds allow free placement again for TIM-style contraption levels?
- How many live shots per level by default: one per ammo item, or a separate shot count?
