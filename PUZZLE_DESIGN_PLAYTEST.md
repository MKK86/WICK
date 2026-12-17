# WICK puzzle design and phone playtesting

A companion for Claude, Codex and human designers. Read alongside [Game Rules](docs/GAME_RULES.md), [Level Design Principles](docs/LEVEL_DESIGN_PRINCIPLES.md), [Toybox](docs/TOYBOX.md) and the [Level Catalogue](docs/LEVEL_CATALOGUE.md). This is a proposal for the next design pass. Existing rules and file ownership still apply. The examples below do not change any shipped level.

## The experience to aim for

The player is a little forest engineer helping three sleepy Glimmerfolk get home. They should be able to point at the screen, predict what their machine will do, watch a surprising chain reaction and immediately have another idea if it goes wrong.

Make building contraptions the main activity. Let the trio supply weight, timing and character. Use an occasional aimed shot to set a machine in motion. Keep the warm paper forest, but give moving parts the clearest silhouettes and keep decorative light away from interactive targets.

**First assignment for a designer** — Pitch one puzzle using the brief at the bottom. Start with the player's discovery and two plausible ways to achieve it. Leave coordinates until the logic makes sense. Keep unapproved candidates separate from campaign files.

## What we learned from World 1 v2

Baseline at `85fc7de`, including a landscape phone playtest of levels 17–20. These observations describe that build.

- 17 of 20 levels had a replayable win with just one placed part or one recorded action. A part may still need aiming or tuning. Count the choices a player makes separately from the events the engine animates.
- 24 of 52 `must_fail` setups were still running at the test cutoff. A useful wait, a slow machine and an endless loop all count as a non-win in that check. Review them separately.
- At 03:18–03:24 in the recording, the gate was open and a walker fell. The hint pointed at the glow-mushroom because it was nearby. The missing crossing was the useful clue.
- By 04:26 the spring controls covered much of the area the player needed to watch. A perfectly valid trajectory is hard to adjust when the landing is hidden.

### A concrete regression case for the Root-Beast

Run these from the project root.

```sh
npm run sim -- 01-20 "Lantern, then beast"
npm run sim -- 01-20 "Gate and fan"
```

The first replay possessed the beast at 0.51 s and won at 14.92 s. The second skipped possession entirely and won at 11.27 s. Both are documented successes. A player following the story has a harder job than a player ignoring it.

With only the lantern on the hook, the first walker was lost at 6.49 s. The level's log omitted the existing `wait` flag. That also prevented the waiting cue from directing attention to the beast. In a temporary simulation with `wait` enabled, delaying the possession sequence by 4, 8, 15 or 30 seconds still worked. Recheck all routes if adopting this change.

**Proposed finale** — Let the player open the gate with either a counterweight or Hoot's gust sending a seed onto the plate. Keep the beast and log central to both routes. Place the log clear of the walkers' silhouettes. When they reach the brink, let them queue, look back and show question marks. Pulse the beast's hollow chest. Show the lift action as Wick approaches the log. Preserve optional Pip rescue. Test the fan bypass again after changing the tray or geometry.

## Design backward, then play forward

1. **Name the discovery.** Finish “I realised I could …” in a single sentence. For example, “I could use the first walker to build the crossing for the others.”
2. **Trace causes backward from home.** What needs to change on the path? What physically changes it? What provides the force? Which connections does the player invent? Identify which events must happen in order and which may happen independently.
3. **Draw the machine in words first.** For each link, specify the incoming object, the rule that acts on it and a visible result. Check the rules against the engine. Flag unsupported behaviour as a proposal before designing around it.
4. **Build a working version.** Use the real simulator. Then remove the pieces that create interesting choices and put them in the tray. Let scenery explain where parts can attach. Keep the tutorial's teaching aids and use free placement elsewhere.
5. **Play the tempting mistake.** Predict what the player will see, what they will learn and what one adjustment they might make next. An understandable first-try win is fine. Never add a hidden obstruction just to force failure.
6. **Keep the good alternatives.** Reward distinct ways to solve the same underlying problem. A spare gadget can support another strategy or Pip's optional route. If a shortcut skips the level's whole discovery, change the layout or rethink the lesson.

### Worked pitch — The Last Seed

Unbuilt concept. Verify the physics and timing before accepting it.

A bucket needs two seeds to lower a drawbridge. One seed already rolls safely into it. The second rolls beneath the lip. The lead Glimmerfolk steps on a button to release the seeds, so the player can see exactly when the race starts.

- **Visible clue** — Two seed-shaped marks on the bucket. One lights as the first seed lands. The others look up as the rope twitches.
- **Decisions** — Where can the player intercept the low seed, and how can they guide it into the bucket without disturbing the first?
- **Routes to prototype** — A plank ramp feeding a spring, or a fan directing the seed into a funnel. Check the actual mass threshold, bucket capture, available surfaces and arrival times.
- **Near miss** — A steep launch clears the lip but overshoots. Briefly show the seed's previous arc and the bucket's single filled mark. The player can lower the launch or change where it begins.
- **Shortcut checks** — Try nudging a seed, placing a single funnel, spanning the gap and blowing walkers straight across. Review what each win teaches. Check that the third walker still benefits from the crossing.

## Extend the existing tests

WICK already has a deterministic [simulator](src/engine/sim.ts), [replay and shortcut search](tools/test_levels.ts), [placement tolerance trials](tools/design.ts) and a [level report](reports/levels.md). At baseline, 17 levels used free placement and the three tutorials used slots. Reuse these tools. A second physics model would make it easier for a generated answer to diverge from real play.

For a future generator, start with one small family of puzzles. Generate several layouts from the same dependency chain using a recorded seed. Vary heights, distances, direction and timing within the real part ranges. Keep candidates outside the live level glob. Preserve each candidate's seed, intended solution, shortest win found, failure traces and rejection reason.

| Check | What to look for |
|---|---|
| Reachability | Reproduce the win twice. Confirm every placement, aim and live action is possible through touch controls. |
| Shortcuts | Try doing nothing, single nudges, removing each part or tap, placing parts by spawn or the exit, direct fan and spring launches, and a plank across the gap. A bounded search only finds the cheapest solution seen so far. |
| Causality | Record which device changed the path and when. Remove one link and replay. If nothing meaningful changes, investigate a bypass or redundant scenery. |
| Tolerance | Keep the existing 20 placement trials and 14-win minimum. Also vary aim, release position, live input timing and delays before possession. Test the actual screen controls. |
| Failure quality | Separate a loss, a useful wait for input, a repeated state with no progress and an unresolved timeout. Check pending triggers and future motion before declaring a stall. Offer a quick return to Build with parts preserved. |
| Feedback | Identify the last successful event and the first missing effect. “The bucket still needs one seed” is more useful than guessing which nearby part to move. |

Rank surviving candidates by meaningful decisions, clarity of the chain, tolerance, variety of solutions and how much a miss teaches. Record idle time separately from active motion. Avoid rewarding long waits, compulsory use of every tray item or elaborate machines the player merely switches on. Shortlist a few distinct candidates for phone testing.

## Five puzzles before another batch

Prototype these one at a time. These are design goals, independent of campaign numbering.

| Puzzle | Discovery | What the player should see |
|---|---|---|
| The Last Seed | Change the path of just one of two seeds | The bucket fills in two beats and lowers a bridge |
| The Long Way Home | Send a scout backward to help the others | The scout hits a switch and rejoins the group |
| One Good Knock | Aim a shot to release a counterweight | A branch cracks, the weight drops and a gate rises |
| Pip's Shortcut | Use light to change the order of events | Pip visits a bloom while the trio takes a separate route |
| The Root-Beast | Solve the gate, then borrow the guardian's strength | The trio waits safely and the beast lays the log |

Prioritise repeatable physics and recovery first. Then test direct handles for plank ends, fan direction and spring arcs, with at least 56 px touch targets. Keep the landing visible under a thumb. Show tension in ropes, wind in leaves and compression in springs. Make slow motion, replay and quick retry easy to reach.

### Blind phone review

Give a fresh player a blank build in landscape. Hide the solution and allow an uninterrupted first attempt. Before Play, ask what they expect. After a miss, ask what happened and what they would change. After a win, ask which part made the difference. Record the first confused moment, accidental touches, blocked sightlines, unexplained waiting and whether they want to try another solution. Keep simulator results and human observations separate.

If multiple players misunderstand the same link, improve the cue or layout before adding a text hint. When comparing designers, give them the same parts, constraints and time. Hide authorship and alternate play order.

### Brief to return for each candidate

- Title, discovery and what the player sees before touching anything
- Dependencies, visible cues and the role of each walker
- Tray, adjustable settings and two plausible routes
- Likely first attempt, observable result and next adjustment
- Cheapest shortcut found and whether it preserves the discovery
- Verified replay results, tolerance, pending engine needs and unresolved stalls
- Blind phone observations, or explicitly “untested on phone”
- Recommendation to keep, revise or retire the puzzle, with one reason
