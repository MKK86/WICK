// Local sensitivity check. The grid exists only here. Replaying a successful
// sample still uses the real pointer displacement, fixed step and placement rules.
import { globSync, readFileSync } from "node:fs";
import { check } from "../../src/engine/schema";
import { position, Sim } from "../../src/engine/sim";
import { snap } from "../../src/engine/drop";
import { wire } from "../../src/engine/connect";
import type { Level, Solution } from "../../src/engine/types";
function run(level: Level, plan: Solution) {
  if (plan.parts.some((p, i) => !position(level, plan.parts.slice(0, i), p)))
    return "invalid";
  const sim = new Sim(level, plan);
  while (sim.tick < level.target_times.machine_s * 120 && sim.status === "run")
    sim.step();
  return sim.status === "run" ? "unfinished" : sim.status;
}
const names = process.argv.slice(2);
for (const file of names.length
  ? names
  : globSync("content/_forge/machines/*.json").sort()) {
  const l = check(JSON.parse(readFileSync(file, "utf8")));
  for (const solution of l.solutions) {
    console.log(l.title, solution.name, run(l, solution));
    const sweep = (label: string, plans: Solution[]) => {
      const counts: Record<string, number> = {};
      for (const p of plans) {
        const result = run(l, p);
        counts[result] = (counts[result] ?? 0) + 1;
      }
      console.log(" ", label, counts);
    };
    const offset = [-12, -6, 0, 6, 12];
    for (const [i, t] of solution.taps.entries()) {
      if (
        !["aim", "fire"].includes(t.action ?? "") ||
        t.angle === undefined ||
        t.power === undefined
      )
        continue;
      const a = (t.angle * Math.PI) / 180,
        r = t.power * 240;
      sweep(
        t.target + " pull offsets (6 world units per step)",
        offset.flatMap((dx) =>
          offset.map((dy) => {
            const p = structuredClone(solution);
            const x = Math.cos(a) * r + dx,
              y = Math.sin(a) * r + dy;
            p.taps[i].angle = (Math.atan2(y, x) * 180) / Math.PI;
            p.taps[i].power = Math.min(
              1.5,
              Math.max(0.25, Math.hypot(x, y) / 240),
            );
            return p;
          }),
        ),
      );
      if (t.at_s !== undefined)
        sweep(
          t.target + " release ±0.75 s",
          Array.from({ length: 13 }, (_, j) => {
            const p = structuredClone(solution);
            p.taps[i].at_s = Math.max(0, t.at_s! + (j - 6) / 8);
            return p;
          }),
        );
    }
    for (const [i, n] of solution.parts.entries()) {
      if (wire(n.part)) continue;
      const delta = [-60, 0, 60];
      sweep(
        n.part + " drop offsets (half cells)",
        delta.flatMap((dx) =>
          delta.map((dy) => {
            const p = structuredClone(solution);
            p.parts[i].x += dx;
            p.parts[i].y += dy;
            snap(l, p.parts[i]);
            return p;
          }),
        ),
      );
    }
  }
}
