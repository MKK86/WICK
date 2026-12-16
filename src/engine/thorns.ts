import type { XY, Fixture } from "../engine/types";
export function danger(p: XY, o: Fixture) {
  return (
    Math.abs(p.x - o.x) < (o.width ?? 120) / 2 &&
    p.y <= o.y + 20 &&
    p.y >= o.y - (o.height ?? 60)
  );
}
