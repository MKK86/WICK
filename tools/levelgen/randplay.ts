// Seeded, bounded play from a blank board. No access to solution positions.
import { select, limit } from "../design";
import { Sim, position } from "../../src/engine/sim";
import { anchors, cablePiece, wire } from "../../src/engine/connect";
import { snap } from "../../src/engine/drop";
import { seeded } from "../../src/engine/physics";
import { loose } from "../../src/parts/loose";
import type { Level, Piece, Tap } from "../../src/engine/types";
const file = process.argv[2],
  N = Number(process.argv[3] ?? 300);
if (!Number.isSafeInteger(N) || N < 1)
  throw Error("Positive trial count required");
const { level } = select(file);
const rand = seeded(4242);
const pick = <T>(a: T[]) => a[Math.floor(rand() * a.length)];
const objects = level.fixed.filter((o) => loose[o.type]);
type Item = Level["tray"][number];
function randomPart(t: Item, parts: Piece[]) {
  if (wire(t.part)) {
    const nodes = anchors(level.fixed, parts, t.part);
    const ends = nodes.filter(
      (o) => o.type !== "pulley" || !level.fixed.some((f) => f.eyelet),
    );
    if (ends.length < 2) return;
    const a = pick(ends),
      b = pick(ends.filter((o) => o !== a));
    const wheels = nodes.filter(
      (o) => o.type === "pulley" && o !== a && o !== b,
    );
    const via =
      t.part === "rope" && wheels.length && rand() < 0.5
        ? pick(wheels).id
        : undefined;
    return cablePiece(nodes, t.part, a, b, via);
  }
  const p: Piece = {
    part: t.part,
    x: Math.round(60 + rand() * 1800),
    y: Math.round(60 + rand() * 720),
    knobs: {},
  };
  for (const [k, [a, b]] of Object.entries(t.knobs ?? {}))
    p.knobs![k] = Math.round((a + rand() * (b - a)) * 20) / 20;
  if (rand() < 0.5) p.facing = "left";
  snap(level, p);
  return p;
}
function trial(only?: Item) {
  const parts: Piece[] = [],
    taps: Tap[] = [];
  // Place physical pieces before cables, so a newly placed gear is reachable.
  const tray = only
    ? [only]
    : [...level.tray].sort(
        (a, b) => Number(wire(a.part)) - Number(wire(b.part)),
      );
  for (const t of tray) {
    const n = only ? 1 : Math.floor(rand() * (1 + t.count));
    for (let i = 0; i < n; i++)
      for (let tries = 0; tries < 20; tries++) {
        const p = randomPart(t, parts);
        if (!p) break;
        if (position(level, parts, p)) {
          parts.push({ ...p, id: "random" + parts.length });
          break;
        }
      }
  }
  if (!only && (level.nudges ?? 1) > 0 && objects.length && rand() < 0.5)
    taps.push({
      at: "build",
      action: "nudge",
      target: pick(objects).id,
      direction: rand() < 0.5 ? -1 : 1,
    });
  const plan = { name: "random", parts, taps };
  const sim = new Sim(level, plan),
    max = limit(level, plan);
  while (sim.tick < max && sim.status === "run") {
    sim.step();
    sim.events = [];
  }
  return { status: sim.status, parts, taps };
}
const t0 = Date.now();
let wins = 0,
  nudgeOnly = 0,
  unresolved = 0,
  withCable = 0;
for (let i = 0; i < N; i++) {
  const r = trial();
  if (r.parts.some((p) => wire(p.part))) withCable++;
  if (r.status === "run") unresolved++;
  if (r.status === "win") {
    wins++;
    if (!r.parts.length && r.taps.length) nudgeOnly++;
  }
}
const single: Record<string, number> = {};
const M = Math.max(20, Math.round(N / 5));
for (const t of level.tray) {
  let w = 0;
  for (let i = 0; i < M; i++) if (trial(t).status === "win") w++;
  single[t.part] = Math.round((1000 * w) / M) / 10;
}
console.log(
  JSON.stringify({
    level: level.id,
    title: level.title,
    trials: N,
    wins,
    withCable,
    unresolved,
    randomWinPct: Math.round((1000 * wins) / N) / 10,
    nudgeOnlyWins: nudgeOnly,
    singleTrials: M,
    singlePartWinPct: single,
    secs: Math.round((Date.now() - t0) / 1000),
  }),
);
