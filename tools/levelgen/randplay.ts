// Random player: how often do random placements of the tray parts win?
import { select, limit } from "../design";
import { Sim, position } from "../../src/engine/sim";
import { snap } from "../../src/engine/drop";
import { seeded } from "../../src/engine/physics";
const file = process.argv[2], N = +(process.argv[3] ?? 300);
const { level } = select(file);
const rand = seeded(4242);
const loose = level.fixed.filter((o: any) => ["seed","acorn","stone","dewdrop","puffball","lantern_weight","crate"].includes(o.type)).map((o: any) => o.id);
const nudges = (level as any).nudges ?? 1;
const knobDefault = (k: string) => (["tilt","rotation","angle","pivot"].includes(k) ? 0 : 1);
function randomPart(t: any) {
  const p: any = { part: t.part, x: Math.round(60 + rand() * 1800), y: Math.round(60 + rand() * 720), knobs: {} };
  for (const [k, [a, b]] of Object.entries(t.knobs ?? {}) as any) p.knobs[k] = Math.round((a + rand() * (b - a)) * 20) / 20;
  if (rand() < 0.5) p.facing = "left";
  snap(level, p);
  return p;
}
function trial(useAll: boolean, only?: any) {
  const parts: any[] = [];
  const tray = only ? [only] : level.tray;
  for (const t of tray as any[]) {
    if (["rope", "drive_band"].includes(t.part)) continue;
    const n = useAll ? (t.count ?? 1) : (rand() < 0.5 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      for (let tries = 0; tries < 20; tries++) { const p = randomPart(t); if (position(level, parts, p)) { parts.push(p); break; } }
    }
  }
  const taps: any[] = [];
  if (!only && nudges > 0 && loose.length && rand() < 0.5) taps.push({ at: "build", action: "nudge", target: loose[Math.floor(rand() * loose.length)], direction: rand() < 0.5 ? -1 : 1 });
  const plan: any = { name: "r", parts, taps };
  try { const sim = new Sim(level, plan), max = limit(level, plan);
    while (sim.tick < max && sim.status === "run") { sim.step(); sim.events = []; }
    return sim.status === "win" ? { win: true, plan } : { win: false };
  } catch { return { win: false }; }
}
const t0 = Date.now();
let wins = 0, nudgeOnly = 0; const winning: any[] = [];
for (let i = 0; i < N; i++) { const r = trial(false); if (r.win) { wins++; winning.push(r.plan); if (!r.plan.parts.length) nudgeOnly++; } }
const single: Record<string, number> = {};
for (const t of level.tray as any[]) { if (["rope","drive_band"].includes(t.part)) continue; let w = 0; const M = Math.max(20, Math.round(N / 5)); for (let i = 0; i < M; i++) if (trial(true, { ...t, count: 1 }).win) w++; single[t.part] = Math.round(100 * w / M); }
console.log(JSON.stringify({ level: level.id, title: (level as any).title, randomWinPct: Math.round(1000 * wins / N) / 10, nudgeOnlyWins: nudgeOnly, singlePartWinPct: single, secs: Math.round((Date.now() - t0) / 1000) }));
