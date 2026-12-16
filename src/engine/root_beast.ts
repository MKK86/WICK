import type { XY } from "../engine/types";
export function canLift(a: XY, b: XY) {
  return Math.abs(a.x - b.x) <= 125 && Math.abs(a.y - b.y) < 170;
}
