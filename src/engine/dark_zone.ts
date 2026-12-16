import type { XY, Fixture } from "../engine/types";
export function inside(p: XY, o: Fixture) {
  return (
    Math.abs(p.x - o.x) < (o.width ?? 120) / 2 &&
    Math.abs(p.y - o.y) < (o.height ?? 120)
  );
}
