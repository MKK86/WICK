import { existsSync, globSync, readFileSync } from "node:fs";
import { Sim, position, empty, clamp } from "../src/engine/sim";
import { check } from "../src/engine/schema";
import { seeded } from "../src/engine/physics";
import { snap } from "../src/engine/drop";
import type { Solution, Level } from "../src/engine/types";

export function select(input: string, name?: string) {
  const file = existsSync(input)
    ? input
    : globSync("content/**/levels/*.json")
        .concat(globSync("content/_fixtures/**/*.json"))
        .find((f) => JSON.parse(readFileSync(f, "utf8")).id === input);
  if (!file) throw Error("Supply a level ID or JSON path");
  const level = check(JSON.parse(readFileSync(file, "utf8")));
  const solution = name
    ? level.solutions.concat(level.must_fail).find((o) => o.name === name)
    : (level.solutions[0] ?? empty());
  if (!solution)
    throw Error(
      "Unknown solution. Options include " +
        level.solutions.map((v) => v.name).join(", "),
    );
  return { level, solution };
}
export const limit = (l: Level, s: Solution) =>
  120 *
  Math.max(
    40,
    2 * l.target_times.machine_s,
    ...s.taps.map((t) => (t.at_s ?? 0) + 25),
  );
export function tolerance(l: Level, s: Solution) {
  const rand = seeded(9128),
    delta = () => 2 * rand() - 1;
  let wins = 0;
  for (let j = 0; j < 20; j++) {
    const plan = structuredClone(s);
    for (const p of plan.parts) {
      p.x += Math.round(delta() * 60);
      p.y += Math.round(delta() * 60);
      snap(l, p);
      const ranges = l.tray.find((a) => a.part === p.part)?.knobs ?? {};
      for (const [key, [a, b]] of Object.entries(ranges)) {
        const value =
          p.knobs?.[key] ??
          (["tilt", "rotation", "angle", "pivot"].includes(key) ? 0 : 1);
        p.knobs ??= {};
        p.knobs[key] = clamp(
          Math.round((value + delta() * (b - a) * 0.025) * 20) / 20,
          a,
          b,
        );
      }
    }
    if (!plan.parts.every((p, i) => position(l, plan.parts.slice(0, i), p)))
      continue;
    const sim = new Sim(l, plan),
      max = limit(l, plan);
    while (sim.tick < max && sim.status === "run") {
      sim.step();
      sim.events = [];
    }
    if (sim.status === "win") wins++;
  }
  return wins * 5;
}
