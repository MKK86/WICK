import type { Piece } from "../engine/types";
export function span(p: Piece) {
  return 120 * (p.knobs?.length ?? 1);
}
