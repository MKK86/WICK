import type { XY, Fixture } from "../engine/types";
export function blocks(p: XY, gate: Fixture) {
  return (
    Math.abs(gate.x - p.x) < 25 &&
    p.y <= gate.y + 10 &&
    p.y > gate.y - (gate.height ?? 300)
  );
}
