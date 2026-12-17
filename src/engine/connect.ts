import type { Fixture, Piece, XY } from "./types";
export const shaft = ["nutkin", "gear", "windmill", "conveyor"];
export const wire = (part: string) => ["rope", "drive_band"].includes(part);
export function anchors(objects: Fixture[], pieces: Piece[], part: string) {
  // A machine with brass eyelets only accepts rope at its marked fittings.
  const fitted = part === "rope" && objects.some((o) => o.eyelet);
  return [
    ...objects,
    ...pieces.map((p) => ({ ...p, type: p.part, id: p.id! })),
  ].filter(
    (o) =>
      o.id &&
      !wire(o.type) &&
      Number.isFinite(o.x) &&
      (part === "rope"
        ? !fitted || o.type === "pulley" || ("eyelet" in o && o.eyelet)
        : shaft.includes(o.type)),
  );
}
export function nearestAnchor(nodes: Fixture[], p: XY, r = 84) {
  const d = (a: XY) => Math.hypot(a.x - p.x, a.y - p.y);
  return nodes.filter((n) => d(n) <= r).sort((a, b) => d(a) - d(b))[0];
}
export function cablePiece(
  nodes: Fixture[],
  part: string,
  start: XY,
  end: XY,
  via?: string,
): Piece | undefined {
  const a = nearestAnchor(nodes, start),
    b = nearestAnchor(nodes, end);
  if (!a || !b || a === b) return;
  return {
    part,
    from: a.id,
    to: b.id,
    via: part === "rope" && via !== a.id && via !== b.id ? via : undefined,
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
  };
}
