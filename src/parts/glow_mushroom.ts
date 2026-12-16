import type { XY } from "../engine/types";
export function lit(p: XY, q: XY, radius = 2) {
  return Math.hypot(p.x - q.x, p.y - q.y) <= 120 * radius;
}
