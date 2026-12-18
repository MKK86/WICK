import { HZ } from "../engine/physics";
import type { Level } from "../engine/types";

export function sapHeight(
  f: NonNullable<Level["flood"]>,
  tick: number,
  drainAt?: number,
) {
  const high = Math.max(
    f.top,
    f.y - f.rise * Math.max(0, (drainAt ?? tick) / HZ - f.delay_s),
  );
  return drainAt === undefined
    ? high
    : Math.min(f.y, high + ((tick - drainAt) * f.rise * 2) / HZ);
}
export function deck(rest: number, sap: number, dock?: number) {
  return Math.max(dock ?? -Infinity, Math.min(rest, sap - 10));
}
