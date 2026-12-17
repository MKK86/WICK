# Research notes: Lemmings, Angry Birds generators, Sink or Swim

Raw notes behind `../PUZZLE_RESEARCH.md`.

## Lemmings community designers (lemmingsforums.net)
- "What makes a level challenging?" (2017): challenge = few skills used in new ways (Nessy); **entropy**, the number of plausible ways each skill could be used, and removing backroutes (IchoTolot); hide tricks in plain sight, introduce them in easier levels first; everything visible, fairness over looks; mix many-solution and single-hard-solution levels (grams88); start from one central trick or build terrain then carve a solution; sort levels by player feedback (Nepster).
- "What makes a good level": puzzle difficulty over execution difficulty; minimal pixel precision; backroutes that skip the trick must be fixed; stingy skill counts make every skill matter; mix single- and multi-solution levels; no trolling with hidden traps; difficulty should progress; clear visuals; play many levels and release early for feedback.
- Lix (github.com/SimonN/LixD): free, open-source Lemmings-like game with 700+ single-player puzzles and an editor; NeoLemmix has the most fan packs.

## Angry Birds generator (IratusAves, Stephenson & Renz; github.com/stepmat/IratusAves; papers in its research_papers folder)
- Won the 2017 and 2018 AIBIRDS level generation competitions.
- Builds stable structures row by row; places pigs where blocks protect them, spread apart, and where falling objects may hit them.
- Finds weak points (blocks whose removal topples a lot) and reinforces them, so the obvious shot fails.
- Places TNT where its blast reaches pigs and weak points, spread out, and lower than platforms so falling blocks can set it off (chain reactions).
- Shot paths: picks low/high trajectories to pigs and makes blocks on them one material, creating paths for specific birds.
- Difficulty: AI agents play each level with many birds; the player gets the fewest birds any agent needed. Simple formulas made levels far too easy or extremely hard.
- Competition levels were judged by a human panel on fun.

## Sink or Swim (1993, Zeppelin Games; 60 levels on PC, 100 on SNES/Mega Drive)
- Passengers drop in through a tube and walk like lemmings; each level has a save quota.
- You control Kevin inside the level during play: climb ladders, plant bombs on bulkheads and boxes, use a crane to move boxes into bridges, flip control panels to reverse conveyors.
- Passengers can be stacked (crane onto conveyors) to form a bridge over a gap or a shield from fire.
- Rising water is the clock in many levels; later levels add cracked pipes and steam bursts.
- Level 1 tutorial: bomb a bulkhead, reverse a conveyor; Kevin's exit opens after the passengers are out.
- No full walkthrough found online; a recording of real play would help.

## Generators in research
- Cut the Rope (Ropossum, Shaker et al.): evolves levels and checks solvability with a logic-based agent running alongside the physics.
- Angry Birds: see above. Sokoban generators: build backward from the solved state and keep layouts needing the most moves; only a small share of generated levels are good.
- Search-based level generation survey (arXiv 2311.04710): automated difficulty measures often disagree with human ratings; human playtests remain the final judge.
