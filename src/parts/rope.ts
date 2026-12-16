import type { XY } from "../engine/types";
export function slack(a: XY, b: XY) {
  return Math.hypot(a.x - b.x, a.y - b.y) / 120;
}
