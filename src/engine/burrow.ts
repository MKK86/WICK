import type { XY, Fixture } from "../engine/types";
export function accepts(p: XY, door: Fixture, color?: string) {
  return (
    (!door.color || door.color === color) &&
    Math.abs(p.x - door.x) < 36 &&
    Math.abs(p.y - door.y) < 65
  );
}
