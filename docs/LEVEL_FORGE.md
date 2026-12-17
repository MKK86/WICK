# Level Forge: generating puzzles automatically

**Why.** Hand-written levels (World 1 v2) pass every test but aren't fun. Marek: "nothing like TIM". The random player below proves it: on several levels, parts dropped in random spots win 20–44% of the time. Instead of writing levels one by one, the computer generates hundreds of machines, scores them with the headless simulator, and only the best reach Marek's phone. Research on physics-puzzle generators (Cut the Rope, Angry Birds) works the same way: generate, simulate, keep what plays well.

## What TIM levels are made of (study of ~35 TIM / Even More TIM puzzles)

1. **The machine is the star.** A busy screen of fixed parts (often 6–10) that almost works. You read it, spot the gaps, and fill them.
2. **The tray is mostly connectors,** not obstacles-jumpers: ropes through pulleys, belts between gears, a seesaw under a ball, a ramp that redirects, a motor that must face the other way.
3. **Long chains.** Ball falls → seesaw flips → rope pulls → gun fires → balloon pops. Four to eight links, each one visible and physical.
4. **Parts behave the way they look.** Scissors cut, fire lights fuses, balloons rise, buckets fill, light plus a lens burns. No hidden ranges.
5. **Recurring tricks:** reverse a motor; tie two things together as counterweights; delay one event so another finishes first; mirror a machine; size and angle of a ramp matter; one trigger feeds two machines.
6. **The goal is one simple, visible result** (ball in the hoop, pop the balloons). For WICK: the machine's result opens the way, and the three walkers are the payoff.

**What our levels got wrong:** one part + one obstacle; trays of jump tools (plank, spring, fan) instead of connectors; critters with invisible rules; single-tap solutions.

## The pipeline

> **Agreed with Codex (`PUZZLE_DESIGN_PLAYTEST.md`):** start with **one small puzzle family** (one dependency chain, many seeded layouts), not every block at once. Every candidate starts from a one-sentence discovery ("I realised I could …"). Add Codex's causality check (remove one link, replay: something must change) and failure quality (a loss, a useful wait, a stall and a timeout are different results). Keep candidates outside the live level folders.


1. **Block library** (`docs/BUILDING_BLOCKS.md`): small proven links with an input and an output, each with working numbers. Examples:
   - drop onto seesaw end → fling object to (x, y)
   - object into bucket → rope (via pulley) → drawbridge / gate / trapdoor
   - hatch → slope → stream of seeds
   - gust (Hoot, bellows) → windmill → drive band → conveyor carries a weight
   - Snip / fire / fuse cuts a rope → trapdoor, bridge or dropped weight
   - hard hit → brittle branch breaks → signal
   - weight on hook / plate → gate
   - Pip follows lights → Bloom switch → hatch
2. **Compose machines backwards** from the walkers' obstacle (chasm, gate, trapdoor) to a starting trigger (PLAY, first walker's step, a nudge). 3–6 blocks, randomized layout on the 1920×1080 screen.
3. **Simulate the full machine.** It must get 3/3 walkers home. Throw away everything else.
4. **Strip it.** Move 3–5 parts to the tray, preferring connectors (rope, drive band, pulley, seesaw, angled plank). Add 1–2 decoys.
5. **Score it** (all automatic, headless):
   - Random player win rate (random placements of the tray): target **0.1–2%** (now: up to 44%).
   - Every single tray part alone: **0%**. No parts: fails. A lone nudge: fails.
   - Intended solution needs **≥3 placements/connections**, tolerance **≥70%**.
   - A search (hill-climbing from random placements) finds **≥2 different solutions** for mid/late levels.
   - Chain length ≥4 links; ≥6 fixed parts on screen; ≤40% empty screen.
   - Near-miss: some "almost" placements fail late in the run (not instantly).
6. **Rank and curate.** Top 30 get screenshots; Claude picks and polishes ~10 (story, hints, names, art scene); Marek plays and rates 1–5. Ratings tune the score weights for the next round.

## Tools
- `tools/levelgen/randplay.ts`: the random player. `node --import tsx tools/levelgen/randplay.ts <level.json> 300` prints random win %, nudge-only wins and single-part win % per tray part.
- To build (Codex): block templates, the composer, the stripper, a parallel scorer and a contact sheet of screenshots. See `CODEX_TASKS.md` Batch 6.

## World 1 v2 baseline (random player, 300 tries)
| Level | Random win % | Note |
|---|---|---|
| 17 Burning Bridge | 43.7 | a nudge alone wins 27 times |
| 13 Shelly | 29.3 | nudge wins |
| 1 First Light | 24.7 | tutorial |
| 15 Croak | 24.3 | spring alone 25% |
| 3 Flip, 11 Slow Fuse | 21.3 | |
| 14 Hold Still | 14.0 | a plank alone 22% |
| 18, 2, 12, 8 | 8–12 | |
| 4, 5, 6, 7, 9, 10, 16 | 1.3–5.3 | better, but still one-trick |
| 19, 20 | 0 | need 2 parts or possession taps |
