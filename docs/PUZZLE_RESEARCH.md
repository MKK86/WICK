# Puzzle research: what makes TIM, Lemmings, Angry Birds and Sink or Swim puzzles work

December 2026. Read this before designing or generating any WICK level. Companion files: `docs/research/TIM1_PUZZLES.md` (all 87 TIM puzzles, one line each), `docs/research/OTHER_GAMES_NOTES.md` (raw notes), `docs/TIM_PATTERNS.md` (the pattern library), `docs/LEVEL_FORGE.md` (the generator), `docs/BUILDING_BLOCKS.md` (verified WICK physics).

## Sources
- **The Incredible Machine (1993):** a full fan walkthrough of all 87 puzzles (sierrahelp.com, by Larry Schneider), plus the first 31 puzzles of The Even More Incredible Machine and the part list of TIM 3.0 (GameFAQs guide). Every puzzle was summarised as goal, fixed parts, parts added, and the trick.
- **Lemmings / NeoLemmix / Lix:** design threads on lemmingsforums.net ("What makes a level challenging?", "What makes a good level"), where the community's most active level designers explain their rules.
- **Angry Birds:** the open-source generator that won the 2017 and 2018 AIBIRDS level generation competitions (IratusAves, github.com/stepmat/IratusAves) and its three research papers by Stephenson and Renz, read in full.
- **Sink or Swim (1993):** level 1 guide (StrategyWiki), game database descriptions and reviews. No full walkthrough exists online, so this part is thinner.
- **Research on generating physics puzzles:** papers on Cut the Rope and Angry Birds generators (AIIDE / CIG), and a survey of search-based level generation.

## The 12 lessons

### From TIM
1. **The machine is the puzzle.** Nearly every TIM puzzle shows a big machine that almost works. You read it, find the gaps, fill them. WICK levels had a nearly empty screen and one obstacle.
2. **The tray is connectors.** Across the 87 puzzles, the parts you add are mostly ropes, belts, pulleys, seesaws, inclines, motors and lenses: things that **link** fixed parts, not things that jump an obstacle. WICK trays were planks, springs and fans.
3. **Goals vary.** Pop the balloons, light all rockets, get the cat under the cage, keep the balloons from popping, make all four mice run at once. WICK always had the same goal ("get home").
4. **Teach, then twist.** A part appears alone in an easy puzzle, then reappears reversed (Mirror Images), repeated (Flip, Flip, Flip), delayed (Pop, Pop, Pop... stall the belts until the candle lights), or used for something it wasn't made for (Ignition Sequence: flip the rocket up with a seesaw; it never needs lighting).
5. **Everything is readable.** Balloons rise, scissors cut, fire lights fuses, a lens focuses light, cats chase mice, mice run when their cage is bumped. You can predict every part from its picture.

### From Lemmings (community designers)
6. **Difficulty is "entropy":** the number of plausible places each tool could go. A level that clearly signals where each tool belongs is easy; one where many spots look useful is hard. Our random-player score measures exactly this.
7. **Kill the backroutes.** A solution that skips the intended trick and leaves tools unused must be fixed before release. Be **stingy** with tools: when every tool has a purpose, the solve feels earned. Generous trays suit only the occasional open-ended level.
8. **Puzzle difficulty, not execution difficulty.** Hard to figure out, easy to carry out. Keep pixel-precise placement to a minimum (our 70% tolerance rule).
9. **Nothing hidden.** Everything that matters must be visible; hidden traps and secret rules feel unfair. (WICK's critters had invisible ranges: Hoot's 165 vertical, Croak's 240. Show them.)
10. **Mix single- and multi-solution levels,** start with one central trick and design around it, and **order levels by playtest feedback,** not by the designer's guess.

### From Angry Birds generators
11. **Give exactly what the solver needed.** The winning generator lets AI agents play each new level with plenty of birds, then gives the player the fewest birds any agent needed. Simple formulas alone made levels "either far too easy or extremely difficult". It also finds a structure's weak points and **reinforces** them, so the obvious shot fails and the player must find another, and it places TNT where falling blocks can set it off, creating chain reactions.

### From Sink or Swim
12. **Act during the run, and use the crowd.** You play Kevin inside the level while the passengers walk: plant bombs on bulkheads, use a crane to move boxes into bridges, flip control panels to reverse conveyors. Passengers can even be stacked as a bridge or a shield. Rising water is the clock. Levels need a save quota, not always everyone.

## What changes for WICK

| # | Change | Why (lesson) |
|---|---|---|
| 1 | Every level is a **machine first**: 6–10 fixed parts forming a visible chain that almost works. Walkers are the payoff at the end. | 1 |
| 2 | **Trays are mostly connectors:** rope (with pulleys), drive band, seesaw, angled plank, plus at most one "mover". The engine already lets players connect ropes and bands. | 2 |
| 3 | **Varied goals** that open the way: light all three lanterns, pop the balloons holding the cage, fill both buckets, keep the bridge rope from burning, make Nutkin and the windmill turn at the same time. | 3 |
| 4 | Each part's arc: **introduce → reverse → repeat → delay → misuse.** Plan worlds around these arcs. | 4 |
| 5 | **Show every rule** in BUILD mode: light radius, gust and fan cones, Croak's jump arc, Snip's path, a bucket's threshold as a number. | 5, 9 |
| 6 | **Stingy trays:** tray = the parts the solver needed + 0–2 decoys. Decoys must look useful. | 7, 11 |
| 7 | **Forge scoring = entropy:** random-play win rate 0.1–2%, no single-part or lone-nudge wins, intended solution survives jitter. | 6, 7, 8 |
| 8 | **Live controls during RUN** (Sink or Swim): tap a lever to reverse a conveyor, tap a marked rope to cut it, possess a creature. Gives timing puzzles that still need thinking. | 12 |
| 9 | **The trio as a tool:** a walker's weight tips a seesaw, two walkers sink a ferry, the first walker pays a toll; occasionally a save quota (2 of 3) with a star for all 3. | 12 |
| 10 | **Reinforce the obvious answer** (Angry Birds weak points): the first idea a player has should almost work, then fail visibly. That's our near-miss trap, now designed on purpose. | 11 |
| 11 | **Order levels by playtest,** not by design guess: Marek plays, rates, and we reorder. | 10 |

## What we can't do
- We can't reuse TIM's actual levels or art; they belong to their owners. We use the **patterns**, rebuilt with WICK parts and our own layouts.
- No full Sink or Swim walkthrough was found online; if Marek can record a few levels, we'll study them properly.
