# WICK — Level Catalogue

The master list of every level: what it teaches, what's new, and every known way to solve it, in plain words. **Claude checks this before writing each new batch** so that every batch adds something fresh instead of repeating earlier ideas.

Exact positions and settings for each solution are in the level files (`content/worlds/<world>/levels/NN.json`). When the shortcut hunter or a player finds a new way, it's added here and to the level file.

Legend: **Par** = fewest parts needed. 🦋 = how to rescue the moth (optional star).

---

## World 1 · The Dark Forest

### World 1 v2 (levels 1–20), December 2026: **live version**

Replaces Batch 1 below (kept for history). Every level after the tutorial has at least 2 verified solutions with ≥70% tolerance and at least one near-miss trap (`must_fail`). Generator: `tools/levelgen/w1.py`.

| # | Title | Flavour | New idea | Tray | Ways to solve | Near-miss trap |
|---|---|---|---|---|---|---|
| 1 | First Light | tutorial | Planks, moth jar | Plank | Plank across the gap (slot). 🦋 Tap the jar. | Tapping the jar alone |
| 2 | Roll Along | tutorial | Nudges, rolling seeds, buttons | Plank | Flush plank in the notch, nudge the seed onto the button. | Plank but no push / push but no plank |
| 3 | Flip | tutorial | Seesaw, bucket, drawbridge | Seesaw | First walker steps on the seesaw and flings the seed into the bucket; the bridge drops. Nudges are off here (a nudge alone used to roll the seed in). | No parts |
| 4 | The Drawbridge | contraption | Free placement of a machine | Seesaw, plank, spring, mushroom (decoy) | (a) Seesaw flings the seed into the bucket. (b) Angled spring jumps the ravine. | Plank too short; seesaw too far back |
| 5 | Snip! | critters | Snip cuts ropes | Plank ×2, fan | (a) Plank bridges Snip's gap so he reaches the rope. (b) Fan blows Snip across. | Snip falls through the gap |
| 6 | Counting Seeds | balance | Weight adds up (3 seeds) | Funnel, bouncy cap, spring | (a) Funnel catches all three. (b) Cap tilted −55° bounces them back in. | Flat cap; spring |
| 7 | Knock It Loose | launch | Slingshot flower, brittle branch | Bouncy cap, plank, spring | (a) Lob at 60°/1.35. (b) Steeper lob 65°/1.4. (c) Spring hops the gate. | Straight shot; too soft; spring too hard |
| 8 | Not That One! | critters | Snip cuts every rope (only one should go) | Plank ×2, fan, seesaw | (a) Upright plank turns Snip back before the trapdoor rope. (b) Fan blows him the other way. | Plank over the trapdoor (bridge drops too late) |
| 9 | Pip's Errand | light | Moth as a messenger in a chain | Mushroom ×2, lantern, spring | (a) Two-mushroom trail leads Pip to the Bloom → hatch → stone → seesaw → seed onto the cliff button. (b) Drop the lantern on the seesaw. | One mushroom (Pip goes home) |
| 10 | Nutkin's Wheel | critters | Nutkin, drive band, gear | Plank, fan, spring | (a) Gentle fan blows the acorn down to Nutkin's shelf. (b) Spring under the acorn pops it over. | Fan too strong (acorn overshoots); fan the wrong way |
| 11 | Slow Fuse | timing | Ember lantern, fuse vine | Plank, fan, mushroom | (a) Nudge the seed into the lantern: the fuse burns in time. (b) Tilted fan blows the walkers over the chasm. | Fan too gentle; plank wall (walkers wait forever) |
| 12 | Wake Hoot | light | Hoot's gust, held plate | Mushroom, fan, plank | (a) Mushroom on the next branch wakes Hoot; the gust knocks the seed onto the plate. (b) Gentle fan pushes the seed instead. | Mushroom on the floor (too far to reach Hoot) |
| 13 | Shelly | critters | Shelly hides and rolls (weight 3) | Plank ×2, fan, spring | (a) Nudge the seed into Shelly: she rolls off and breaks the cracked branch. (b) Fan blows her off. | Fan too hard (she flies over the branch) |
| 14 | Hold Still | timing | Music box freezes critters; each walker restarts it | Music box, plank, fan | (a) Music box on the path at the right spot. (b) Upright plank on the branch between the two ropes. | Music too early (rope 1 never cut); wall too early |
| 15 | Croak | critters | Croak jumps when something lands near | Plank, spring, mushroom | (a) Drop the seed by Croak; he lands on the plate. (b) Spring hops the gate. | Spring too hard |
| 16 | The Long Way Round | detour | Hollow log; walk away from the goal | Spring, fan, plank ×2 | Walkers bounce off the wall, then (a) a left-facing spring or (b) an up-tilted fan sends them to the log. | Spring too soft; spring facing the wall |
| 17 | Burning Bridge | escape | Creeping hazard: fuse to a trapdoor; dewdrop | Plank, fan, spring | (a) Nudge the dew onto the vine. (b) Long plank over the trapdoor. | Fan too gentle |
| 18 | Tipping Point | balance | Croak as a seesaw weight; not too hard | Lantern, plank, mushroom | (a) Drop the seed by Croak: he lands on the seesaw and flings the seed onto the cliff plate. (b) Drop the lantern from a low height. | Lantern dropped from too high |
| 19 | Hollow Run | contraption (breather) | Conveyor + log ride; 12 s machine challenge | Plank ×2, spring, fan | (a) Two long planks. (b) Plank + spring. | Short planks |
| 20 | The Root-Beast | finale | Hoot → seed → plate → gate → possession | Lantern, mushroom ×2, spring, fan | (a) Mushroom wakes Hoot, then possess the beast and drop the log. (b) Lantern on the hook, then the beast. (c) Gate + fan (no beast). 🦋 Mushroom under the jar. | Beast still asleep; gate stays shut |

**Flavour count:** contraption 2 (+finale), timing 2, launch 1, balance 2, light 2, critters 6, detour 1, escape 1. World 2 should lean on launch, detour and escape to even this out.

**Parked for later worlds (engine limits found while building):** The Ferry (spacing needs a way to hold back walkers 2–3), Hold the Door (perch walker is locked out afterwards), Bumble's Catapult, Balloon Bridge (needs a dynamic deck that balloons can lift).

### Batch 1 (levels 1–15), December 2026 — replaced by v2

| # | Title | New idea | Parts in tray | Par | Ways to solve |
|---|---|---|---|---|---|
| 1 | First Light | Planks; tapping the moth jar | Plank | 1 | Plank across the gap (tutorial slot). 🦋 Tap the chain. |
| 2 | Spring Step | Springs | Spring | 1 | Spring at the gap edge bounces them over (tutorial slot). 🦋 Tap the chain. |
| 3 | Breeze | Fans | Fan | 1 | Fan blows them across the wide chasm (tutorial slot). 🦋 Tap the chain. |
| 4 | Lantern Gate | Lantern weight, hook, gate | Lantern weight | 1 | Hang the lantern on the hook to lift the gate (tutorial slot). 🦋 Tap the chain. |
| 5 | Pip's Bloom | Moth follows the nearest light; Bloom switch | Glow-mushroom | 1 | Place the mushroom (slot) and tap the jar: the moth flies to the mushroom, then the flower, which opens the gate. The moth is **required** here. |
| 6 | Open Ground | **Free placement**; knobs | Plank (1–3 long), spring, fan | 1 | (a) Long plank across the gap. (b) Spring before the gap. (c) Fan before the gap. Also: dropping a long plank into the gap from above works. 🦋 Tap the chain. |
| 7 | The Ledge | Spring angle; fan tilt | Spring, fan | 1 | (a) Spring angled about 20° onto the high ledge. (b) Fan tilted upward (−30°) from far back, so they rise above the cliff before reaching it. A flat fan fails (they hit the cliff). 🦋 Tap the chain. |
| 8 | Over the Wall | Walls turn creatures around | Spring, fan | 1 | (a) Angled spring just before the wall. (b) Upward-tilted fan from far back. A flat fan fails. 🦋 Tap the chain. |
| 9 | Lights Out | Dark zones; mushroom radius knob | 2 glow-mushrooms (radius 2–3) | 1 | (a) One big mushroom (radius 3) in the middle of the dark. (b) Two small mushrooms (radius 2) spread across it. One small one isn't enough. 🦋 Tap the chain. |
| 10 | Two Gaps | Combining parts | Plank, spring, fan | 2 | (a) Plank on gap 1 + fan for gap 2. (b) Plank on gap 1 + strong angled spring for gap 2. (c) Spring for gap 1 + fan for gap 2. |
| 11 | Meet Bumble | **Bumble** (too heavy for springs and fans); thorns | Plank, spring | 1 | (a) Plank (2 long) over the thorn pit. (b) Plank (3 long). A spring alone gets the sleepwalkers over but Bumble walks into the thorns. Plank + spring also works. 🦋 Tap the chain. |
| 12 | Heavy Door | Pressure plate | Lantern weight, plank (red herring) | 1 | (a) Lantern on the pressure plate. (b) Lantern on the hook. 🦋 Tap the chain. |
| 13 | Long Way Round | Two obstacles in a row | Lantern weight, 2 glow-mushrooms | 2 | (a) Lantern on the plate + mushroom in the dark. (b) Lantern on the hook + mushroom in the dark. 🦋 Tap the chain. |
| 14 | Pip's Errand | Moth light-trail across the screen | 2 glow-mushrooms, lantern weight | 1 | (a) Lantern on the hook (1 part). (b) A trail of two mushrooms that leads the moth to the far flower, which opens the gate (2 parts, and the moth gets home too). One mushroom isn't enough: the moth heads straight home. |
| 15 | The Root-Beast | **Possession**; finale | Lantern, glow-mushroom, spring, fan | 1 | Lantern on the hook opens the gate, then either (a) possess the Root-Beast and drop the log across the chasm, (b) a strong angled spring before the chasm, or (c) a fan before the chasm. 🦋 Mushroom under the jar, then tap the chain. |

### Ideas used so far
- **Parts:** plank (length), spring (tension, angle), fan (strength, tilt), lantern weight, glow-mushroom (radius).
- **Objects:** gap, wall, ledge, thorn pit, gate + hook, pressure plate, dark zone, bloom switch, moth jar, Root-Beast + log.
- **Creatures:** sleepwalkers, Bumble, moth.
- **Puzzle patterns:** bridge a gap, jump up, fly over, light the way, open a door two ways, two obstacles in a row, lure the moth, possession.

### Not used yet (ideas for World 1 levels 16–20 and later)
- Ropes and pulleys, seesaws, bellows and tubes in free-placement levels, fragile planks, Bumble on a seesaw, moth + dark zone together, a "no springs" rule level, a level where the fewest-parts solution is very different from the obvious one.

---

## Known engine issues found by the testers
- ~~Creatures fall through the ground at the left screen edge~~: fixed in Codex batch 2 (the fake level 8 wins are gone).
- ~~Fans push creatures through closed gates~~: fixed in Codex batch 2. Level 12 could get a fan back as a red herring later.
- ~~Fixture ids clash with World 1~~: fixtures renamed to fx-01 to fx-03.
