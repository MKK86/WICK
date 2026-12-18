# WICK: five hand-designed levels (paper test)

**Status:** paper designs by Claude, 18 December 2026. None has been run in the simulator yet. The purpose is a test: if these five are fun to play, the problem was the generation pipeline. If they still feel flat, the mechanics need to change.

Read with `GAME_RULES.md` (sections 3, 5 and 11) and `GRID_PUZZLES.md`. Levels 1, 2, 4 and 5 use only parts that exist today. Level 3 needs Batch 7 (sap, raft, live shots).

## Why World 1 felt short

The repo's own numbers: **17 of 20 v2 levels can be won with one placed part or one action** (`PUZZLE_DESIGN_PLAYTEST.md`). The catalogue shows the causes:

1. **Each level has one obstacle and one answer.** Gap → plank. Gate → spring over it. The documented "near-miss traps" are mostly tuning ("spring too soft", "fan too gentle"), so the difficulty is fiddling with a knob, not having an idea.
2. **Springs, fans and planks move the walkers themselves.** They appear in almost every tray and solve "get across" directly, so they bypass the intended machine (levels 7, 15 and 16 can be skipped with a spring; level 20 with a fan).
3. **The walkers do nothing.** They're identical, never make choices, and rarely matter to the machine. In Lemmings, the walkers *are* the resource.
4. **Too many new toys.** World 1 brings in about 20 new ideas in 20 levels, so each toy is taught and then dropped. None ever gets a twist or a combination.

## Three rules for these five levels (and for the grid slice)

1. **Parts never move walkers.** No spring, fan or plank bridge for the trio. Parts move *objects* (seeds, stones, crates); walkers' paths change only through contraptions (gates, drawbridges, trapdoors, junctions). This is the Incredible Machine rule: you never push the goal directly.
2. **Walkers are part of the machine.** Their weight, their order, their 1.5-second spacing and the toggle they cause on buttons are all puzzle material.
3. **Every required part depends on another.** Solver check: remove any one required part or action and the level fails. Levels where any single part alone gets you more than halfway are rejected.

---

## 1. Hold the Door

**Discovery:** "One walker has to stay behind to hold the gate open, and the ones it saved come back for it."

This fixes the parked "Hold the Door" idea (the perch walker was locked out afterwards).

**Layout (left to right):** spawn → floor with a pressure plate (threshold 3) at column 7 → gate at column 9 → floor to home at column 14. Past the gate, at column 12, there's a button wired to a hatch over the plate (drops one stone, mass 3).

**Tray:** crate, perch.

**Obvious first try:** a crate on the plate. Mass 2 is less than 3, so the gate stays shut and all three walkers turn back. Next: perch on the plate. The walker weighs 1 (plus the perch), so still not enough.

**Solution:** place the crate one cell before the plate, so Walker 1 pushes it onto the plate (2). Put the perch on the plate: Walker 1 stops there (2 + 1 = 3), and the gate opens. Walkers 2 and 3 pass and hit the button. The hatch drops the stone on the plate, so the gate stays open, and Walker 1 is released and walks home.

**Beats:** push → hold → pass → payback → release. Five visible beats from two parts.

**Second route:** crate pushed onto the plate plus the stone dropped early, if the player can find another way to reach the hatch button (for example a seed nudged onto it). Decide whether to allow it.

**Verify:** that walkers can push a crate onto a plate at the same height; perch release timing (`>35 beyond its target` rule); that the stone lands on the plate and not on Walker 1.

---

## 2. Odd One Out

**Discovery:** "The button flips every time a walker steps on it. Three walkers means it ends up open–shut–open, and someone gets shut out. Make it flip an odd number of times *before* they arrive."

**Layout:** a toggle button at column 6 controls a gate at column 8. A seed rests on a small ledge above column 4.

**Tray:** plank (1 cell), and one nudge.

**Obvious first try:** do nothing. Walker 1 opens the gate, Walker 2 closes it in its own face and turns back, walks over the button again (opens) … The result looks chaotic, which is fine, because it ends with "1 of 3 home". The player has to *understand the toggle* to fix it.

**Solution:** raise the plank over the button as a step so walkers don't touch it, then nudge the seed down onto the button: one press, the gate stays open.

**Second route:** leave the button walkable and add presses until the total is odd at the right moments. For example the seed lands between Walker 1 and Walker 2. A pure timing answer.

**Verify:** that the plank can bridge over the button without touching it; the toggle behaviour (`button toggles on the leading contact`); that walkers turning back over the button produce a readable, repeatable pattern rather than a loop.

---

## 3. One Stone, Two Jobs *(needs Batch 7)*

**Discovery:** "I only have one stone, but a bounce shot does both jobs."

**Layout:** home on a high ledge on the right. Below it a pit with a raft, chained to the floor by a brittle branch. A gate on the high ledge is opened by a target. The sap rises after 8 seconds.

**Tray:** 1 stone (ammo), 1 bouncy cap.

**Obvious first try:** shoot the gate target. The gate opens, but the raft is still chained, so the sap swallows the walkers in the pit. Next: shoot the branch. The raft rises, but the gate stays shut on the high ledge.

**Solution:** place the bouncy cap so a shot at the branch ricochets onto the gate target. Then the timing: fire the shot during the run, after all three walkers are on the raft. If fired too early, the raft rises with only two on it.

**Second route:** shoot the branch in the build phase and use the cap to send the walkers' own seed … (leave for the solver to find).

**Verify:** the two-target aim preview; raft buoyancy with three walkers; that the solver finds the timing window and that it's at least 1–2 seconds wide.

---

## 4. Traffic Control

**Discovery:** "The junction alternates: walkers 1 and 3 go one way, walker 2 the other. Use that."

**Layout:** a junction switch at column 5 (flips after each walker). The upper branch is long and passes a toggle button wired to a drawbridge on the lower branch. Both branches lead home.

**Tray:** plank (upright, as a wall), plus tapping the junction in the build phase to set its first state.

**Obvious first try:** leave the junction as it is. Walker 1 takes the lower path and falls through the raised drawbridge. Flip it: Walker 1 goes up and lowers the bridge. Walker 2 goes down and crosses. But Walker 3 also goes up and *raises* the bridge again … which is fine, unless Walker 2 hasn't finished crossing.

**Solution:** set the junction to "up", and place the upright plank on the upper branch, so Walker 3 turns back once and loses about 2 seconds. Walker 2 is safely across before Walker 3 toggles the button.

**Why it's interesting:** the player is solving a scheduling problem, not a physics problem: who goes where, and in which order.

**Verify:** junction behaviour (`flips after each creature`); spawn spacing of 1.5 s; that the wall delay is enough with room to spare.

---

## 5. The Long Way Round

**Discovery:** "Walking *away* from home buys the machine time."

**Layout:** a button at column 4 starts a hatch over column 8 that drops three seeds, one every 0.3 seconds. A bucket at column 10 (threshold 3) lowers a drawbridge over a 4-cell gap at column 11. That's too wide for any plank (planks max out at 3 cells).

**Tray:** funnel, upright plank.

**Obvious first try:** funnel under the hatch. The seeds go into the bucket, but Walker 1 reaches the gap before the third seed lands, and falls. "The bridge came down 1.2 seconds too late."

**Solution:** funnel under the hatch, *and* the upright plank right after the button, so Walker 1 turns back, walks to the spawn wall, turns again, and returns. That's about 6 seconds gained, and the bridge is down when the trio arrives.

**Second route:** bouncy cap instead of funnel, if added to the tray later (a deliberate harder variant).

**Verify:** timing margins; that the funnel catches all three seeds; that walkers 2 and 3 also turn back at the wall (they do, since the wall stays). Check that this doesn't cost too much time in the "machine time" score.

---

## What to report back after playing

For each level: did you get it on the first try (too easy), never (unclear), or after 2–5 tries (good)? Was there an "oh!" moment? Which part of the screen were you watching when it clicked?

- **If 3+ of the 5 feel good:** keep the three rules above, and use the generator only for *variations* of proven levels (different layouts, same discovery).
- **If they still feel flat:** the core mechanics need changing. Cut back to walkers plus a small set of contraptions (gates, plates, toggles, junctions, crates) and grow from there.

---

## Update, 18 December: what actually got built

Codex was out of credits, so Claude built the playtest itself. Building in the real engine changed the plan, which is useful in itself:

- **Crates, stones and rolling seeds are too fiddly to build puzzles on.** Walkers push crates off plates and tip them into holes at an angle; stones stick on ramps; seeds scatter. Puzzles built on them turn into knob-tuning again. Dropped.
- **There is no junction switch in the engine**, so Traffic Control can't be built yet.
- **What is crisp and deterministic:** gates, the toggle button ("bell"), the perch (holds one walker until the others are home; a fixed perch with a target also holds a door open), and a seed resting on a bell (rings it once, then walkers can't flip it). Together these make a Lemmings-style scheduling system: who presses what, in which order, and who waits.

So the playtest is three levels on that one system, each checked by sweeping every placement in the simulator:

| Level | Discovery | Tray | No parts | Winning setups |
|---|---|---|---|---|
| pt-01 Hold the Door | The bell flips the door for each walker, so the held walker gets locked out. Hold back the second walker so the count comes out right. | perch | 2 of 3 home | Perch anywhere between the door and the bell (6 of 18 positions) |
| pt-02 Out of Reach | The bell for the first door sits behind it. A seed latches it from the start. | seed, perch (decoy) | 0 of 3 | Only the seed on the far bell |
| pt-03 Two Bells | Combine both: latch the first bell, hold back the second walker at the second door. | seed, perch | 1 of 3 | 6 of 196 pairs, all the same idea; neither part alone wins |

Files: `content/_fixtures/playtest/`. A build with only these levels: `VITE_LEVELS=playtest npm run build`.
