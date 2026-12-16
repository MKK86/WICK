import type { Point } from "../engine/types";
export function surface(a: Point, b: Point, x: number) {
  return a[0] === b[0] || x < Math.min(a[0], b[0]) || x > Math.max(a[0], b[0])
    ? Infinity
    : a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
}
