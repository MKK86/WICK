import type { Tap } from "../engine/types";
export function frame(t: Tap) {
  return t.at === "build" ? -1 : Math.round((t.at_s ?? 0) * 120);
}
