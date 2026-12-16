# WICK — The Toybox

Every part, object and critter that puzzles are built from, and **how they affect each other**. WICK puzzles are chain reactions in the spirit of The Incredible Machine: parts set off other parts, not just the creatures. Exact physics numbers live in `GAME_RULES.md` once a part is built; this file describes behaviour.

Each entry says which world it first appears in. The first four sections are what World 1 (the redesign) needs.

---

## 1. Loose objects (real physics: roll, fall, bounce, collide)

| Object | Weight | Behaviour |
|---|---|---|
| **Seed** | 1 | Small round seed. Rolls down slopes, bounces a little, gets launched by springs, fans and seesaws. The basic "ball". |
| **Stone** | 3 | Heavy round pebble. Rolls slowly, hardly bounces, presses plates, tips seesaws, breaks fragile things. |
| **Acorn** | 1 | Like a seed, but squirrels chase it (section 4). |
| **Puffball** | 1 | Soft mushroom ball. When something hits it hard, it pops in a spore burst that pushes everything within 2 cells away (a small, harmless blast). |
| **Dewdrop** | 1 | Water drop. Rolls; puts out embers and fuses it touches; makes sap slippery. |
| **Crate (nutshell)** | 2 | Box. Slides on slopes and conveyors, doesn't roll; something to stand on, push or drop. |
| **Lantern weight** | 3 | Heavy lantern (already built). Also a small light source. |

## 2. Mechanisms (placeable as parts or fixed in levels)

| Part | What it does | Knobs |
|---|---|---|
| **Plank** | Board: bridge, ramp, wall, deflector. Anything rolls along it. | length, rotation |
| **Spring** | Launches what lands on or walks onto it. | tension, angle |
| **Fan** | Blows things in a cone: carries creatures, pushes seeds, balloons, puffballs, spins windmills. | strength, tilt, facing |
| **Seesaw** | Tips toward the heavier side. Something landing on one end **flings** whatever sits on the other end. | length, pivot position |
| **Rope** | Ties two things together (drag from one anchor to another). Pulls, hangs, swings. Can be cut or burned. | length |
| **Pulley** | Redirects a rope over itself. | none |
| **Bucket** | Hangs on a rope; collects whatever falls in, so its weight grows. The classic "fill it to lower it". | none |
| **Bellows** | Puffs a gust when something lands on or presses its top (creature, seed, stone). | facing |
| **Balloon** | Floats upward; lifts what it's tied to (weight up to 2). Pops on thorns, sharp parts, embers and Snip. | lift |
| **Windmill** | Spins when wind hits it; powers anything connected with a drive band. | facing |
| **Drive band** | Connects two rotating things (windmill, squirrel wheel, conveyor, gear) so that one powers the other. | none |
| **Conveyor** | Moves things along while powered (by a band). Without power it's just a floor. | direction |
| **Gear** | Passes rotation on; flips direction with each gear. | none |
| **Trapdoor** | Opens when its rope is pulled or its plate is pressed; drops what's on it. | none |
| **Funnel** | Catches falling objects and drops them out of its spout in a straight line. | rotation |
| **Sticky sap** | A patch that stops rolling objects (not creatures). Dewdrops wash it away. | width |
| **Leaf glider** | A big leaf that slows falling objects and creatures (they float down gently). | none |
| **Glow-mushroom** | Light source (already built): lures the moth and guards, lights dark zones, wakes the owl. | radius |
| **Ember lantern** | Carries a tiny flame. If it tips over or falls, the ember lands and **lights whatever it touches**: fuse vines burn along their length, ropes burn through, balloons pop. | none |
| **Fuse vine** | A dry vine. Once lit, a flame travels along it at a set speed and burns any rope at its end. A timer! | length |
| **Button** | Something touches it, and its linked thing toggles (gate, trapdoor, conveyor, bellows). | none |
| **Pressure plate** | Active while weight ≥ 3 is on it (already built). | none |
| **Slingshot flower** | Angry Birds-style launcher. In BUILD mode, drag back to aim (angle and power, with a dotted preview of the first arc); it fires its loaded seed or stone when PLAY starts, or flings whatever walks into its cup. | angle, power |
| **Brittle branch** | Breaks when hit hard (a launched stone, a falling weight) or when weight ≥ 3 stands on it; whatever it held falls. Can block a path or hold up a dam, jar or stone. | none |
| **Shadow moss** | A ledge that only exists while lit (by Wick's lantern, a glow-mushroom, Pip, Hoot's window). Walkers and objects fall through it in the dark. | width |
| **Music box** | Plays when an object hits its crank. Every critter within 4 cells stops and listens (freezes) while it plays (5 s). | none |

## 3. Level fixtures (part of the level, never in the tray)

Gaps, walls, ledges, burrows, gates, hooks, moth jars, bloom switches, dark zones, thorns, the Root-Beast and its log (all already built), plus **drawbridges** (lowered and raised by a rope), **hatches** that release a stored object, and **hollow logs** (tunnels that objects roll through and creatures walk through).

## 4. Critters (characters with their own behaviour, the heart of the comedy)

| Critter | Behaviour | How puzzles use it |
|---|---|---|
| **Pip the moth** | Flies to the nearest light it can see; lands on Bloom switches. | A guided messenger: light a trail to make it trigger far switches. |
| **Snip** (scissor beetle) | Walks along surfaces, turning at walls. **Cuts any rope it walks into.** Falls off edges harmlessly. | A walking rope-cutter: guide it (planks, conveyors) to the right rope, and keep it away from the wrong ones. |
| **Nutkin** (squirrel in a wheel) | Sits in a wheel. When it sees an **acorn** within 4 cells, it runs toward it, spinning the wheel, which powers anything banded to it. Stops when the acorn is gone or reached. | A motor that you switch on with bait. |
| **Hoot** (owl) | Sleeps on a branch. Light shining on it wakes it; it flaps its wings once, making a strong gust, then goes back to sleep. | A one-shot bellows triggered by light. |
| **Shelly** (snail) | Crawls slowly. When anything touches it, it hides in its shell and becomes a **heavy rolling ball** (weight 3) until it comes to rest, then crawls again. | A walking stone you can "activate". |
| **Croak** (frog) | Sits still. When anything lands within 2 cells, it leaps up in an arc (a living spring) and lands with a thump (weight 2). | A spring that moves itself. |
| **Sleepwalkers, Bumble, Root-Beast** | Already built (see GAME_RULES). | The creatures you're rescuing, plus possession. |

Later worlds add their own critters (Moth Baron guards, Drift, Frost, Boing, Skitter, Munch).

## 4b. World 2 · The Sunken Gardens: water

Water is **not** a fluid simulation. Each pool is a flat glowing surface with a level that moves at a set speed, which keeps it simple and perfectly repeatable.

| Thing | Behaviour |
|---|---|
| **Rising water / glowing sap** | A pool's surface rises (or falls) at a set speed once PLAY is pressed. It's a visible timer: no clock needed. Walkers can't swim: water over their path sweeps them back to the last safe spot with a sad "blub" (counts as lost). |
| **Buoyant objects** | Logs, cork planks, empty jars and nutshell crates float on the surface and rise and fall with it. A sunken log becomes a bridge when the water lifts it to ledge height. |
| **Drain plug** | Brittle stopper: break it (a dropped weight, a launched stone) and the water level falls. |
| **Spout and valve** | Adds water while open; a button, plate or rope opens and closes it. Blocking a drain makes the water rise. |
| **Float switch** | Triggers its device (gate, hatch, bridge) when the water, or something floating on it, reaches it. |
| **Current** | Moving water that carries floating things sideways. |
| **Drift** | World 2 critter-creature: floats on water and rides currents (the one walker that doesn't fear the flood). |

Puzzle ideas this unlocks: the flood as a built-in timer; a sunken log that floats up into a bridge just as the walkers arrive; drain the water to pass under a low root, or flood it to float a raft up to a switch; a stranded walker in a lower chamber that floods first and has to be lifted out before the others can go home; dewdrops and water putting out embers (interacts with fuses).

## 5. Interaction rules (what sets what off)

- **Hits:** any moving object hitting a button, bellows, puffball, music box crank, Croak or Shelly triggers it.
- **Weight:** plates, seesaws, buckets and trapdoors respond to total weight resting on them.
- **Wind:** fans, bellows, puffball bursts and Hoot's gust push seeds, puffballs, balloons, crates and light creatures, and spin windmills.
- **Fire:** ember lanterns light fuse vines; flames burn ropes and pop balloons; dewdrops put flames out.
- **Ropes:** cut by Snip, burned by flames, released by trapdoors. Cutting a rope drops or releases whatever it held.
- **Light:** makes shadow moss solid, lights moths, wakes Hoot, lights dark zones, attracts guards (later: beams, mirrors and lenses in the Crystal Caves).
- **Power:** windmills and squirrel wheels power conveyors, gears and other wheels through drive bands.

- **Impact:** launched or falling objects break brittle branches, pop balloons and puffballs, and knock jars and lanterns loose.

## 6. Puzzle design rules (for Claude)

- The goal is reached at the **end of a chain**, never by just walking there.
- Levels come **half-built**: the player adds 2–6 parts. Late levels: more.
- **The tray holds what's needed plus 1–2 tempting decoys**, never a pile of random parts.
- Every level has at least **two working solutions** (except tutorials), and the late ones are open-ended.
- Use critters for surprise and comedy: Snip cutting the wrong rope, Croak leaping at the worst moment, Shelly rolling away.
- Each level teaches or twists one idea, and the catalogue tracks which.
