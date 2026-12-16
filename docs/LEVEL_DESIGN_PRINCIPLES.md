# WICK — Level Design Principles

Claude reads this before writing any batch of levels, together with `TOYBOX.md` and `LEVEL_CATALOGUE.md`.

**Genre in one line:** The Incredible Machine meets Lemmings. The walkers move entirely on their own once PLAY is pressed, so every solution has to run itself: triggered by the machine or by the walkers themselves.

(Exception: rare possession levels such as the Root-Beast, where the player steers one creature during the run. Those are special moments, not the norm.)

---

## The patterns

Every level from the end of the tutorial on uses at least one **machine pattern** (parts set off parts) and at least one **trio pattern** (the walkers are part of the machine).

### Machine patterns
1. **Chain reaction:** gadget → world prop → path change. Example: fan → jar → pulley → log bridge.
2. **Beat the walkers' timer:** the walkers start moving at once, so the machine has a built-in deadline (about 6 seconds until the lead walker reaches the edge). The chain must finish in time, and sometimes not *too* early either (fuse vines, Snip).
3. **Dual-purpose gadget:** one part does two jobs in the same run. Example: a weight drops onto a seesaw to launch something, then stays there and holds a door open.

### Trio patterns
4. **First walker pays the toll (scout):** walker 1 triggers something (a fragile branch, a high switch, a loose weight) that changes the path just in time for walkers 2 and 3, and walker 1 still has a safe way to rejoin.
5. **Desync / traffic jam:** if they arrive together they fail (a ferry or log only takes one, a seesaw tips under two), so the player loops, bounces or delays some of them to arrive on different beats.
6. **Walk backward to go forward:** something important is behind the spawn; a walker has to be bounced or blown back to trigger it, then turn around again.
7. **Split the trio:** one walker takes another route to open the way for the other two, then they reunite.

## Puzzle flavours and pacing

Every level has one main flavour. **Never put two levels of the same main flavour back to back.** Rotate through:

| Flavour | What the player is mainly doing |
|---|---|
| **Contraption** | Building a chain of parts that set each other off |
| **Timing and spacing** | Staggering the trio, beating (or waiting for) the walkers' clock |
| **Launch** (Angry Birds) | Aiming a slingshot flower or spring shot to break, knock loose or ricochet |
| **Balance** | Counterweights, buckets, seesaws, weight thresholds that hold one walker but not two |
| **Light** | Lighting the way, shadow moss, waking Hoot, guiding Pip (later worlds: mirrors and beams) |
| **Guardian and critters** | Using Snip, Nutkin, Hoot, Shelly, Croak or the Root-Beast as the key piece |
| **Detour** | High road / low road, walk backward to go forward |

A world of 20 levels uses every flavour at least twice, and each world finale combines three or more.

## The near-miss trap (required)

Every level must have an **obvious first try that almost works**. The player tries it, watches it fail in an interesting way, and learns something. "Almost" matters: two of three walkers make it, the bridge drops a second too late, Snip cuts the wrong rope. The trap is listed in every level's design and tested as a `must_fail` entry.

**Readable failure:** when something misses by an inch, the creatures react (a gasp, a wobble, a facepalm) and the player can fix it by adjusting a single part. Failing should feel funny and fixable, never punishing.

## Level template

Each level is designed in this order, and the catalogue records all of it:

1. **Title, main flavour and core twist** (which patterns it uses).
2. **Layout:** spawn, burrow, fixed props and hazards.
3. **Tray:** the exact parts, usually 3–5: what's needed plus 1–2 tempting decoys.
4. **Why the obvious first try fails:** the near-miss trap.
5. **Intended solution, step by step:** how the machine and the three walkers interact in order.
6. **Other solutions:** at least one more (tutorials excepted).
7. **Moth star:** how Pip gets home.

## Other rules
- Never a plain "put a bridge over the gap" level after the tutorial.
- Spawn spacing is a design tool: walkers normally leave about 1 second apart, but a level can bunch or spread them.
- Self-resetting machines are welcome: a mechanism that works once per walker is a natural desync puzzle.
- Check the catalogue first, so every batch adds something new.
