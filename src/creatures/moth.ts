import type { XY } from "../engine/types";
export function nearest(a: XY, candidates: XY[]) {
  return candidates
    .map((b, i) => ({ i, d: Math.hypot(a.x - b.x, a.y - b.y) }))
    .sort((a, b) => a.d - b.d)[0]?.i;
}
