# Instructions for coding agents (Codex and others)

Read these before changing anything:

1. `docs/ARCHITECTURE.md`: how the project is organised, plus the file formats.
2. `docs/GAME_RULES.md`: how the game plays. The engine must follow it exactly.
3. `docs/STORY.md`: story, characters and tone, for UI text, cutscenes and art direction.
4. `docs/ART_AND_AUDIO.md`: **keep the prototype's look and sounds.** Extract its embedded art, and follow the music and sound-effect specs.

## Ownership

- **You own `src/`, `tools/`, `schemas/`, `.github/`, build config and tests.**
- **Claude owns `content/` and `docs/`.** Don't edit level, world, cutscene or text files, except:
  - converting the format when a schema changes (keep the meaning identical), or
  - test fixtures under `content/_fixtures/`.
  If a level needs a feature the engine lacks, add the feature in a general way and note it in `docs/ENGINE_CHANGES.md`. Never hard-code anything for one specific level.
- `prototype/WICK.html` is reference only. Don't build on top of it; reuse its look and ideas.

## Non-negotiable rules

- **Determinism:** fixed timestep, no `Math.random()` in simulation code (a seeded generator only), and no dependence on frame rate or device. The same level + the same solution must produce the same result every time, on every device.
- **Data-driven:** levels, worlds, music, text and cutscenes come from `content/`. Changing content must never require a code change.
- **Headless:** the simulation must run without rendering, for the testers and for server-side score checks.
- **Modular:** one file per part type and per creature type, each with its own unit test.
- **Phones first:** every control must work by touch in landscape, with tap targets of at least 56 px.

## Before every commit

- `npm run validate` (schemas), `npm run test` (unit tests) and `npm run test:levels` (level testers) all pass.
- Update `docs/ENGINE_CHANGES.md` with anything a level designer needs to know.
