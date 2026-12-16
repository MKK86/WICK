import type { Solution } from "../engine/types";
export function result(
  solve: number,
  machine: number,
  count: number,
  par: number,
  rescue: boolean,
) {
  return {
    solve,
    machine,
    count,
    rescue,
    stars: 1 + Number(rescue) + Number(count <= par),
    score: Math.max(
      1000,
      10000 - 10 * solve - 20 * machine - 500 * count + 1000 * Number(rescue),
    ),
  };
}
export function save(
  id: string,
  r: ReturnType<typeof result>,
  plan: Solution,
  eligible: boolean,
) {
  try {
    const key = "wick.v2." + id,
      old = JSON.parse(localStorage.getItem(key) ?? "{}");
    const best = old.score > r.score ? old : { ...r, plan, eligible };
    localStorage.setItem(
      key,
      JSON.stringify({
        ...best,
        stars: Math.max(old.stars || 0, r.stars),
        lastWin: plan,
        fastestSolve: Math.min(old.fastestSolve ?? Infinity, r.solve),
        fastestMachine: Math.min(old.fastestMachine ?? Infinity, r.machine),
        fewest: Math.min(old.fewest ?? Infinity, r.count),
      }),
    );
  } catch {
    console.warn("Storage unavailable");
  }
}
