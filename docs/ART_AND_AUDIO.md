# WICK — Art and Audio Guide

**Keep the look and sound of the first prototype (`prototype/WICK.html`).** Marek loves it. Everything new should look and sound like it belongs to that prototype.

---

## 1. Visual style (from the prototype)

**Target images:** `docs/reference/` holds the concept art Marek wants the game to match (scenes, machines, UI and the Root-Beast). When in doubt, match those.

**Rule:** reuse the prototype's art, don't redraw it. `prototype/WICK.html` embeds 16 images (3 PNG, 13 WebP as base64 data URLs). Extract every one into `assets/sprites/` (or `assets/backgrounds/prototype/`) with clear names, and use them as the official art for Wick, the creatures, the moth, the burrow, the Root-Beast, parts and backgrounds. New art (new creatures, parts, worlds) must match their style.

**Look and feel:**

- **World:** paper-cutout layers with soft torn edges, lit from within by bioluminescence. Deep indigo and near-black darkness; glowing teal mushrooms; warm amber light from Wick and lanterns; soft pink accents. Strong parallax depth: dark foreground roots and ferns, mossy root platforms in the middle, misty giant mushrooms behind.
- **Wick:** a small amber flame inside a cracked glass lantern with a brass cap, big round friendly eyes, a sparkling trail. Floats with a gentle bob.
- **Sleepwalkers:** small round fluffy creatures (pink, teal, purple) with tiny golden halos, closed sleepy eyes and little feet. They glow softly in their own colour.
- **Moth (Pip):** small pink glowing moth with big eyes and soft wings.
- **Burrow:** a cosy round wooden door in a mossy mound, warm window light, little steps, pink mushrooms.
- **Machines:** brass, copper, glass tubes, gears, velvet ropes. Everything slightly handmade and storybook-like.
- **UI:** dark translucent panels with thin gold borders; gold serif headings (Georgia-style); round teal buttons with gold rims; a brass-framed parts tray at the bottom; small dot counters top-left for creatures home.
- **Effects:** sparks, soft glow bursts, floating fireflies, gentle light flicker. No harsh flashes.

**Backgrounds per level** follow ARCHITECTURE.md section 7 and must match this style. Use the prototype's backgrounds as the style reference image when calling the image API, so every new background stays consistent.

## 2. Music

The prototype's music (a soft, slow, looping music-box/synth melody) is the starting point. Keep that gentle, magical mood.

**Every level gets its own music file, so each one can be replaced individually later (for example with Suno tracks):**

```
assets/music/<world-id>/world.ogg     the world's main theme
assets/music/<world-id>/<NN>.ogg      one file per level (variation of the world theme)
assets/music/special/<name>.ogg       intro, menu, sanctuary, boss, endings
```

- **Placeholder generation:** `tools/generate_music` renders the placeholder tracks offline (no network needed, deterministic). It uses the prototype's synth approach (sine/triangle tones, music-box melody, soft pads), extended with a few instruments.
  - Each **world** gets its own scale, tempo and instrument set from `world.json` → `music.mood_prompt`, so worlds sound clearly different.
  - Each **level** track is a variation of its world theme (same key and instruments, different melody or arrangement), so levels in one world feel continuous and the change is obvious when a new world starts.
  - 60–90 s seamless loops, normalised volume, `.ogg` (plus `.m4a` if iOS needs it).
  - Never overwrite a file that already exists: replaced files (Suno etc.) must survive regeneration.
- **Playback:** a level plays `assets/music/<world>/<NN>.ogg` if it exists, otherwise the world's `world.ogg`. Crossfade 1.5 s between levels in the same world and 2.5 s when the world changes. A level's `music_override` wins over both.
- **Volume:** music sits under the sound effects. Separate music and effects sliders, and a mute button.

## 3. Sound effects

The prototype's sounds are good: keep their character (soft, rounded, chime-like synth tones). Every sound is a **separate file** in `assets/sounds/`, listed in `content/audio/sfx.json` (event → files + volume + pitch range), so any sound can be replaced without touching code. `tools/generate_sfx` renders the placeholders.

**Rules for all creature sounds:** tiny, cute, soft, never annoying when repeated. Each event has 2–4 variations, played with a small random pitch shift (a seeded generator, so replays stay identical). Each creature colour has its own base pitch, so three sleepwalkers sound like three individuals.

### Creatures

| Creature | Event | Sound |
|---|---|---|
| **Sleepwalker** | Walking | Soft tiny footsteps (pat-pat) plus gentle sleepy breathing every ~2 s ("hhh… fff…") |
| | Spawning / waking | A small yawn or "mmh?" |
| | Turning at a wall / bump | A little "oh!" or "bonk" with a tiny squeak |
| | Waiting (dark zone, closed gate) | Sleepy mumbles, a soft sigh |
| | Launched by a spring or fan | A delighted "wheee!" |
| | Falling (safe) | A short "ooo" then a soft landing "pff" |
| | Near an edge or danger | A worried "uh-oh" |
| | Reaching the burrow | A happy giggle or chirp plus a door-close "tuk" |
| | Lost | A soft sad "aww" and a sparkle poof (never scary) |
| **Bumble** | Walking | Slow heavy "thmp… thmp…" with a deep sleepy breath |
| | Pressing a plate | A satisfied "hmmf" |
| | Reaching home | A deep content "mmm" |
| **Boing** | Hopping | "boi!" springy sounds |
| **Skitter** | Seeing light | A nervous squeak, quick pitter-patter running away |
| **Munch** | Eating | Happy "nom nom" chomps |
| **Moth (Pip)** | Freed | A glass shatter, then a happy flutter and chirp |
| | Flying | A soft wing flutter loop |
| | Landing on a light | A tiny "pip!" |
| **Wick** | Tap / action | A short "pwip" |
| | Possessing | A whoosh into the creature, then "hnn!" |
| | Thinking (idle in BUILD) | An occasional soft "hm?" |
| **Root-Beast** | Waking | A deep creaking groan, wood and earth |
| | Moving | Heavy, slow root-creak footsteps |
| **Moth Baron guard** | Patrolling | Velvet wing rustle, a lantern clink |
| | Spotting a creature | A stern low "hmm!" |

### Parts and objects

| Part / object | Sound |
|---|---|
| Plank placed | Soft wooden "tok" |
| Spring | Springy "boing" (pitch follows tension) |
| Fan | Airy whoosh loop (volume follows strength) |
| Rope | Creak and stretch |
| Lantern weight | Metal clink, heavy thud |
| Glow-mushroom | Gentle shimmer when placed |
| Gate / door | Wooden creak, latch |
| Pressure plate | Stone click |
| Bellows | Big airy puff |
| Glass tube | Squeaky slide "fwip" |
| Jar breaking | Glass tinkle |
| Seesaw | Wooden tilt creak |

### UI

Part pick-up and drop, knob turning (small ticks), PLAY (bright chime), RESET (soft rewind whoosh), win (rising music-box flourish; each creature home plays a note of a chord, as in the prototype), star earned (sparkle), fail (gentle descending tones, never harsh), menu taps (soft clicks).

### Ambience

One ambient loop per world (`world.json` → `ambient`): forest night (crickets, wind in leaves, distant chimes), dripping water, factory hum, icy wind, and so on.

## 4. Voices in cutscenes

There are no spoken words. Cutscenes use the same creature sound sets plus music; story text appears on screen (see STORY.md, "Opening sequence").
