import { Sim } from "../engine/sim";
import type { Level, Piece } from "../engine/types";

export const prices = { nudge: 1, part: 3, ghost: 6 };
export type Tier = keyof typeof prices;
const key = "wick.v2.glimmers";

export class Wallet {
  balance = 6;
  constructor() {
    try {
      const saved = localStorage.getItem(key);
      if (saved !== null && Number.isSafeInteger(+saved) && +saved >= 0)
        this.balance = +saved;
    } catch {
      /* Private browsing can block storage. */
    }
  }
  private add(amount: number) {
    this.balance += amount;
    try {
      localStorage.setItem(key, String(this.balance));
    } catch {
      /* Continue in memory. */
    }
  }
  spend(tier: Tier) {
    if (this.balance < prices[tier]) return false;
    this.add(-prices[tier]);
    return true;
  }
  // Settle once on a result or an abandoned attempt, never on a rewind or hint replay.
  award(s: Sim, stars = 0) {
    const value = s.home + Number(!!s.pip?.home) + stars;
    this.add(value);
    return value;
  }
}
export function nudge(level: Level) {
  const p = level.solutions[0]?.parts[0];
  return (
    level.hints?.trim() ||
    (p
      ? "Look for a place to use the " + p.part.replaceAll("_", " ") + "."
      : "Try tapping the glowing objects.")
  );
}
export function settings(p: Piece) {
  return [
    p.part.replaceAll("_", " "),
    "(" + p.x + ", " + p.y + ")",
    p.facing ?? (["fan", "spring"].includes(p.part) ? "right" : ""),
    p.rotation === undefined ? "" : p.rotation + "°",
    ...Object.entries(p.knobs ?? {}).map(([k, v]) => k + " " + v),
    ...[p.from, p.via, p.to].filter(Boolean),
  ]
    .filter(Boolean)
    .join(" · ");
}
export function preview(level: Level) {
  return new Sim(level, structuredClone(level.solutions[0]));
}
