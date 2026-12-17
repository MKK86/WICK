import type { Level, Piece, Point } from "../engine/types";
export const thickness = 18;
export function span(p: Piece) {
  return p.width ?? 120 * (p.knobs?.length ?? 1);
}
export function levelAngle(p: Piece) {
  const angle = p.knobs?.rotation ?? p.rotation ?? 0;
  if (Math.abs(angle) > 5) return angle;
  if (p.knobs?.rotation !== undefined) p.knobs = { ...p.knobs, rotation: 0 };
  if (p.rotation !== undefined) p.rotation = 0;
  return 0;
}

// y is the old unrotated top edge. The rigid body rotates about (x,y+9).
// Clip its underside to the extent of the supporting edge, including slopes.
function restHeight(
  a: Point,
  b: Point,
  x: number,
  length: number,
  angle: number,
) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([i, j]) => [
    x + (i * length * c) / 2 - (j * thickness * s) / 2,
    (i * length * s) / 2 + (j * thickness * c) / 2,
  ]);
  const slope = (b[1] - a[1]) / (b[0] - a[0]);
  let top = Infinity;
  for (let i = 0; i < 4; i++) {
    const [u, v] = corners[i],
      [r, t] = corners[(i + 1) % 4];
    const left = Math.max(a[0], Math.min(u, r)),
      right = Math.min(b[0], Math.max(u, r));
    if (right < left) continue;
    for (const at of [left, right]) {
      const bottom =
        r === u ? Math.max(t, v) : v + ((t - v) * (at - u)) / (r - u);
      top = Math.min(top, a[1] + (at - a[0]) * slope - bottom - thickness / 2);
    }
  }
  return top;
}

export function seatPlank(level: Level, p: Piece, reach = 60) {
  const angle = (levelAngle(p) * Math.PI) / 180,
    length = span(p);
  const edges = level.terrain.flatMap((t) =>
    t.points.flatMap((a, i) => {
      const b = t.points[(i + 1) % t.points.length];
      return b[0] > a[0] ? [{ a, b }] : [];
    }),
  );
  if (angle === 0) {
    // A flush insert with separate supporting lips (Roll Along) is different
    // from a longer board which must rest on top of both banks.
    for (const left of edges)
      for (const right of edges) {
        const [lo, y] = left.b,
          [hi, z] = right.a,
          mid = (lo + hi) / 2;
        if (
          y !== z ||
          hi <= lo ||
          hi - lo > length ||
          Math.abs(p.x - mid) > reach ||
          Math.abs(p.y - y) > Math.max(reach, thickness)
        )
          continue;
        // Small length jitter on a recessed insert should still fit the socket.
        const recessed =
          length - (hi - lo) <= 6.001 &&
          !p.width &&
          edges.some((e) => e.a[0] === lo && e.a[1] === y + thickness) &&
          edges.some((e) => e.b[0] === hi && e.b[1] === y + thickness);
        if (recessed && length !== hi - lo)
          p.knobs = { ...p.knobs, length: (hi - lo) / 120 };
        p.x = mid;
        p.y = y - (hi - lo < length && !recessed ? thickness : 0);
        return;
      }
  }
  let best = Infinity,
    chosen = p.y;
  for (const { a, b } of edges) {
    if (p.x < a[0] || p.x > b[0]) continue;
    const y = restHeight(a, b, p.x, length, angle);
    const surface = a[1] + ((b[1] - a[1]) * (p.x - a[0])) / (b[0] - a[0]);
    const distance = Math.min(Math.abs(p.y - surface), Math.abs(p.y - y));
    if (distance <= reach && distance < best) {
      best = distance;
      chosen = y;
    }
  }
  p.y = chosen;
}
