# WICK

*Build impossible contraptions. Rescue tiny creatures. Bring light back to a dying world.*

A physics contraption puzzle game for browser, Android and iOS.

## Who does what

| Who | Owns | Works in |
|---|---|---|
| **Codex / GPT** | Engine, UI, editor, tools, servers, builds | `src/`, `tools/`, `schemas/`, `.github/` |
| **Claude** | Story, rules spec, worlds, levels, cutscenes, text | `content/`, `docs/` |
| **Marek** | Direction, playtesting for fun and feel, merging | Everything |

## Start here

- `docs/ARCHITECTURE.md`: structure, file formats, automation pipeline
- `docs/GAME_RULES.md`: how the game plays
- `docs/STORY.md`: story bible
- `docs/CODEX_KICKOFF.md`: the prompt that starts the engine build
- `AGENTS.md`: rules for coding agents

## The loop

1. Claude commits content (levels, worlds, text) in a pull request.
2. GitHub Actions validate it, generate missing backgrounds, run the level testers and deploy a preview.
3. Marek plays the preview, then merges or sends feedback.
4. Codex builds engine features in separate pull requests.

## Music

Each world has one music track (set in `content/worlds/<world>/world.json`). It loops through all of that world's levels and crossfades when the player moves to another world. Mood prompts for generating each track are in the same file.
