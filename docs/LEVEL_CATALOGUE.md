# WICK — Level Catalogue

The master list of every level: what it teaches, what's new, and every known way to solve it, in plain words. **Claude checks this before writing each new batch** so that every batch adds something fresh instead of repeating earlier ideas.

Exact positions and settings for each solution are in the level files (`content/worlds/<world>/levels/NN.json`). When the shortcut hunter or a player finds a new way, it's added here and to the level file.

Legend: **Par** = fewest parts needed. 🦋 = how to rescue the moth (optional star).

---

## World 1 · The Dark Forest

### Batch 1 (levels 1–15), December 2026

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
- **Creatures fall through the ground at the left screen edge** when they turn around there (in failed runs). This creates fake "wins" (for example a spring placed at the very bottom of the screen in level 8). Reported to Codex.
- **Fans push creatures through closed gates.** Avoided in level 12 by not giving a fan. Reported to Codex.
- `content/_fixtures` uses the same level ids (01-01 to 01-03) as the real World 1 levels. Codex should rename or remove the fixtures.
