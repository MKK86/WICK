# Codex kickoff prompt (Phase 2: engine and editor)

Copy everything below the line into Codex, with this repository selected.

---

You are building **WICK**, a physics contraption puzzle game for browser, Android and iOS. Read `AGENTS.md`, `docs/ARCHITECTURE.md`, `docs/GAME_RULES.md` and `docs/STORY.md` first. They are the specification. `prototype/WICK.html` is the earlier prototype: keep its visual style (bioluminescent paper-cutout forest, glowing creatures, brass UI), but don't reuse its code structure.

Build Phase 2 in this order, committing after each step with passing tests:

1. **Project setup:** Phaser 3 + TypeScript + Vite, the folder layout from ARCHITECTURE.md section 1, ESLint, Vitest, and npm scripts `dev`, `build`, `validate`, `test`, `test:levels`.
2. **Schemas and loader:** JSON Schemas in `schemas/` for world, level and cutscene files exactly as in ARCHITECTURE.md sections 3 and 4; `tools/validate_content` checks every file in `content/`; a loader that reads worlds and levels at build time.
3. **Deterministic simulation:** pick Planck.js or Rapier (deterministic mode), with a fixed timestep of 1/120 s, seeded randomness only, and a headless mode. Prove it with a test that runs a scene twice and compares final states exactly.
4. **World 1 content types:** creatures (sleepwalker, Bumble, moth) and Wick's taps and possession; parts (plank, spring, fan, lantern weight, glow-mushroom, rope, pulley) with their knobs; fixed objects (terrain polygons, burrow, moth jar on chain, bellows and tube, hook and gate, pressure plate, seesaw, dark zone, Root-Beast, thorns). One file per type in `src/parts`, `src/creatures` and `src/engine`, each with unit tests. Follow GAME_RULES.md sections 2–5.
5. **Level scene:** BUILD and RUN modes, tray, free placement and tutorial slots, the radial knob ring for phones, undo, reset under 1 s, pause, slow motion, fast forward, rewind timeline, the HUD, the win screen with stars, near-miss feedback.
6. **Timers and scoring:** solve and machine clocks, score formula, stars, all as in GAME_RULES.md section 7. Local save only for now (localStorage), storing best results and winning solutions per level id.
7. **Audio manager:** per-world music from `world.json` that loops across levels and crossfades on world change; `music_override`; special tracks from `content/music/special_tracks.json`; creature and part sounds. If an audio file is missing, log a warning and keep going silently.
8. **Level testers** (`npm run test:levels`): the solution replayer (wins, must-fails, determinism), the shortcut hunter and the solver, as in ARCHITECTURE.md section 5. Write `reports/levels.md`.
9. **Level editor** (`/editor` route): place terrain polygons, fixed objects, spawn, burrow and tray; record solutions by playing them; save as a level JSON file that passes the schema.
10. **Background generator** (`tools/generate_backgrounds`): for every level whose `background.image` is missing, build the prompt from ARCHITECTURE.md section 7 and call the OpenAI Images API (key from the `OPENAI_API_KEY` environment variable), saving into `assets/backgrounds/<world>/<NN>.png`. Never overwrite existing images.
11. **GitHub Actions:** on pull requests touching `content/`, run validate, generate missing backgrounds (commit them to the PR branch), run the level testers, and post `reports/levels.md` as a PR comment. Also deploy a preview build of every PR (GitHub Pages or Netlify).
12. **Fixtures:** recreate the prototype's 3 levels as `content/_fixtures/` level files (fixed, so they are fully solvable) to test everything end to end, until Claude's real World 1 levels arrive.

Not in this phase: world map, sanctuary, server, accounts, payments, community features. Leave clean extension points for them.

When finished, write `docs/ENGINE_CHANGES.md` summarising what's built, any rule you had to interpret, and anything level designers must know.
