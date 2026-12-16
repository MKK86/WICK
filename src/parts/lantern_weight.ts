import type { XY } from "../engine/types";
export function attached(p: XY, h: XY) {
  return Math.hypot(p.x - h.x, p.y - h.y) < 66;
}
