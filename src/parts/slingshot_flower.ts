import { gravity, HZ } from "../engine/physics";
import type { XY } from "../engine/types";
// Solve the same discrete gravity equation as the preview for a named target.
export function powerTo(origin: XY, target: XY, angle: number) {
  const v = shot(angle);
  const dx = target.x - origin.x;
  const fall = target.y - origin.y - (dx * v.vy) / v.vx;
  const halfTick = 0.5 / HZ;
  const seconds = Math.sqrt((2 * fall) / gravity + halfTick ** 2) - halfTick;
  const power = dx / (v.vx * seconds);
  if (!(seconds > 0 && power >= 0.25 && power <= 1.5))
    throw Error("Target out of reach at this angle");
  return power;
}
export function shot(angle = 45, power = 1) {
  const a = (angle * Math.PI) / 180;
  return { vx: 960 * power * Math.cos(a), vy: -960 * power * Math.sin(a) };
}
export function arc(angle = 45, power = 1) {
  const v = shot(angle, power);
  return Array.from({ length: 36 }, (_, i) => {
    const t = (i * 5) / 120;
    return [v.vx * t, v.vy * t + 600 * t * (t + 1 / 120)] as [number, number];
  });
}
