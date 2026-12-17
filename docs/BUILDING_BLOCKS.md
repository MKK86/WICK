# Building blocks

Small, proven links for the Level Forge (`docs/LEVEL_FORGE.md`). Each block has an **input** (what sets it off), an **output** (what it does next) and working numbers verified in the headless sim while building World 1 v2. Units: 1 cell = 120, floor y = 780, gravity +1200. Formulas are in GAME_RULES section 11. Each block needs a unit test across its range (Codex, Batch 6).

**Chaining rule:** a block's output must be a valid input for the next one. Inputs/outputs: `play` (starts at PLAY), `step` (a walker steps on it), `nudge`, `drop` (an object falls onto it), `hit` (hard contact ≥440), `land` (something lands nearby), `light`, `gust`, `power` (a turning shaft), `cut` (a rope is cut), `signal` (opens a gate, lowers a bridge, opens a trapdoor, drops a hatch), `object at (x, y)`.

## Movers (output: object at a new place)
| Block | In → Out | Verified numbers |
|---|---|---|
| **Seesaw fling** | drop/step → object at (x, y) | S = min(1180, (590 + 125M + .38V)/√Q); velocity (±.56S, −S). Croak (M 2, V≈290) or a lantern dropped from ~60 above flings a seed from a 300-wide seesaw at y 420 to a cliff plate ~620 right and ~300 up (level 18). A lantern dropped from 260 above overshoots. |
| **Hoot / bellows gust** | light → object at (x, y) | (facing × 660, −370) on mass <3 within 650 ahead, 165 vertical. Seed 240 ahead flies ~400 right; needs a backstop wall to land (level 12). |
| **Fan push** | play → object/walkers moved | reach 600P, speed 440P. P 0.6 nudges a seed off a ledge gently; P 1.0 pins light objects against walls (slow). Tilted fan −20° to −40° lifts walkers over a chasm or onto a ledge 360 up (levels 11, 16). |
| **Spring pop** | drop/step → object/walker launched | vx = P(232+5A)/M, vy = −929P cosA/M. Mass 1 at P1.0 A20–30 jumps ~500. Mass 3 barely moves (good trap). Gate hop: spring 170 before a 300-tall gate, P1.0 A5. |
| **Slingshot** | aim in BUILD → projectile | Seed lobs: angle 55–70°, power 1.3–1.4 travel ~800 and arrive steep (level 7). |
| **Hatch** | play/signal → `count` objects | drops every 36 ticks, vx alternating ±54. |
| **Croak jump** | land within 240 → Croak (mass 2) at +290/−710 | jumps the way he faces, ~240 right and up to 210 high; lands on plates (threshold 2) or seesaws. 180-tick cooldown: stop the trigger object rolling near him (lip). |
| **Shelly roll** | hit/startle → Shelly mass 3 rolling 185 | on a slope she gains speed and flies off the end ~165 per 180 of drop. Mass 3 breaks a brittle branch. |
| **Nutkin wheel** | acorn visible ≤480 → power | Acorn on the same shelf (cup with lips) keeps him running; acorn closer than 40 stops him. |
| **Conveyor** | power → carries walkers/objects ±264 | gears reverse direction. |
| **Hollow log** | enter within 52 → delivered to landing | walkers and loose bodies. |

## Switches (output: signal)
| Block | In → Out | Verified numbers |
|---|---|---|
| **Held plate in a cup** | object at → signal while loaded | `pressure_plate` threshold 1–3, plus a 12-wide lip 40 tall on the open side so bouncing seeds stay (levels 12, 18, 20). |
| **Bucket + rope + pulley** | objects into bucket ≥ threshold → bridge lowers | mouth 108, depth 85. Rope `from: pail, via: wheel, to: bridge`. |
| **Hook + weight** | weight within 66 → gate opens | lantern weight mass 3. |
| **Brittle branch** | hit ≥440 or mass ≥3 → signal (latched) | |
| **Button** | step/touch → signal (toggle) | bouncing objects toggle it twice: prefer held plates. |
| **Bloom switch** | Pip lands → signal | Pip flies to the nearest visible unvisited light; mushrooms make a trail. |
| **Gear/windmill target** | power → signal while turning | a gust spins a windmill 240 ticks only. |

## Cutters (output: cut)
| Block | In → Out | Verified numbers |
|---|---|---|
| **Snip** | play → cuts every rope near his path | walks 105 on branches; an upright plank (dropped from 120+ above) turns him; a music box within ~480 freezes him 600 ticks, restarted by each walker that bumps it (level 14). |
| **Ember + fuse** | hit/tilt/fall → flame → fuse burns 180/s → cut or signal | flame cuts ropes within 30 of the fuse line on the way: keep target ropes off the fuse line. Walkers don't knock embers over. A dewdrop on the fuse puts it out. A button can light a fuse (`target: fuse`). |

## Things that don't work (as of Batch 5)
- Balloons can't lift a fixed plank (use the new dynamic deck).
- A light_button lets go when a seed rolls off.
- A perched walker is locked out after the others pass (ferry queues are new in Batch 5: test before using).
