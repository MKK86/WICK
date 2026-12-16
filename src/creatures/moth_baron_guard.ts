import type { Sim } from "../engine/sim";
import type { Fixture } from "../engine/types";

// Visual patrol for future worlds. Never changes collisions or win conditions.
export function guardPose(o: Fixture, s: Sim, build: boolean) {
  const [left, right] = o.range ?? [o.x, o.x];
  const length = right - left;
  const patrol = !build && length > 0;
  const phase = patrol
    ? (s.tick * 0.6 + Math.max(0, Math.min(length, o.x - left))) % (2 * length)
    : 0;
  const x = patrol ? left + Math.min(phase, 2 * length - phase) : o.x;
  const dir = patrol && phase >= length ? -1 : 1;
  const spot =
    !build &&
    s.people.some(
      (p) =>
        !p.home &&
        s.tick >= p.start &&
        Math.abs(p.y - o.y) < 100 &&
        (p.x - x) * dir >= 0 &&
        (p.x - x) * dir <= 360,
    );
  return { x, dir, pose: spot ? "spot" : patrol ? "walk" : "idle" };
}
