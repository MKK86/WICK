# Codex task list

Work through the open tasks in order. Before starting, pull the latest `main`. It now contains both the engine and Claude's World 1 levels (your `codex/engine-foundation` branch has been merged). Work on a new branch from `main`, **commit and push after each task**, and keep `npm run validate`, `npm test` and `npm run test:levels` passing. When a task is done, tick its box here.

---

## Batch 2 (December 2026)

### Task 1: Engine fixes found by the level testers
- [ ] **Creatures fall through the ground at the left screen edge.** When a creature walks left to x ≈ 0 and turns around, the floor lookup misses and it drops to y = 1080 (inside the ground). It then walks under the terrain, which allows fake wins (for example a spring placed at the very bottom of the screen in level 01-08). Keep creatures on the floor at both screen edges: clamp x inside the terrain and turn around there.
- [ ] **Fans push creatures through closed gates.** A closed gate must always block, even while a creature is in wind.
- [ ] **Fixture ids clash with real levels.** `content/_fixtures` uses ids 01-01 to 01-03, the same as the real World 1 levels. Rename the fixtures (for example `fx-01`) so the testers and the game never mix them up, and make the game load the real World 1 levels from `content/worlds/01-dark-forest/levels`.
- [ ] Re-run `npm run test:levels` and confirm all 15 World 1 levels still pass. List any newly flagged unexpected wins in `reports/levels.md`.

### Task 2: Make the creatures feel alive (motion polish)
Marek's main feedback: the creatures' movement feels rough. The new sprite frames are in; now polish the motion.
- [ ] **Smooth rendering:** interpolate positions between the 120 Hz simulation steps and the screen frame rate, so creatures glide instead of stuttering. (Rendering only: the simulation stays deterministic.)
- [ ] **Walk cycle:** play the 4 walk frames in time with the walking speed, plus a small up-down bob (2–3 px) and a slight lean in the walking direction.
- [ ] **Squash and stretch:** a quick squash on landing, a stretch when launched by a spring or bellows, a small wobble on bump, then turn around with a short pause (about 0.15 s, visual only).
- [ ] **Reactions:** use the bump, fall, land, wait and cheer frames at the right moments. Waiting creatures (dark zone, closed gate) idle with sleepy breathing and occasional blinks. Creatures reaching home do the cheer frame and hop into the burrow.
- [ ] **Bumble:** slower, heavier bob; a small screen shake (very subtle) when it lands or presses a plate.
- [ ] **Moth:** flap between fly frames, flutter in a soft curve instead of a straight line (visual only; the simulation path stays the same), land frame when resting.
- [ ] **Wick:** gentle floating bob, smoothed follow of the finger or cursor, tap frame on taps, possess frame and spark trail during possession.
- [ ] **Sounds in sync:** footstep sounds on walk-frame contacts, breathing during idle and walking, and the reaction sounds from `docs/ART_AND_AUDIO.md` at the matching animation moments.
- [ ] Test on a phone in landscape at 60 fps. If it drops below that on a mid-range phone, reduce particles first, never the simulation rate.

### Task 3: Hint system
- [ ] Implement glimmers and the three hint tiers from `docs/GAME_RULES.md` section 8 (nudge, show a part, full-solution ghost). Hints use each level's documented `solutions`. Add a `hints` field to the level schema (one short nudge text per level), with a sensible default if it's missing. Claude will write the nudge texts.

When all three tasks are done, write a short summary in `docs/ENGINE_CHANGES.md` and push.
