import { seatPlank } from "../parts/plank";
import type { Piece, Level } from "./types";
import { surface } from "./terrain";
// Use the very same magnetic targets for finger releases and tolerance replays.
export function snap(level: Level, p: Piece) {
  const d = (q: { x: number; y: number }) => Math.hypot(p.x - q.x, p.y - q.y);
  if (level.placement === "slots") {
    const slot = level.slots
      ?.filter((a) => a.part === p.part && d(a) < 150)
      .sort((a, b) => d(a) - d(b))[0];
    if (slot) {
      Object.assign(p, structuredClone(slot));
      if (p.part === "plank") seatPlank(level, p, 0);
    }
    return;
  }
  if (p.part === "pulley") {
    const bucket = level.fixed.find(
      (o) =>
        o.type === "bucket" &&
        o.eyelet &&
        p.y < o.y - 100 &&
        Math.abs(o.x - p.x) <= 90,
    );
    if (bucket) p.x = bucket.x;
    return;
  }
  if (p.part === "lantern_weight") {
    const anchor = level.fixed.find(
      (o) =>
        ["hook", "pressure_plate"].includes(o.type) &&
        Math.hypot(
          p.x - o.x,
          p.y - o.y + (o.type === "pressure_plate" ? 35 : 0),
        ) < 86,
    );
    if (anchor) {
      p.x = anchor.x;
      p.y = anchor.y - (anchor.type === "pressure_plate" ? 35 : 0);
      return;
    }
  }
  if (p.part === "glow_mushroom") {
    const radius = 120 * (p.knobs?.radius ?? 2);
    for (const z of level.fixed)
      if (z.type === "dark_zone" && Math.abs(z.y - p.y) <= 60) {
        const half = (z.width ?? 120) / 2;
        const targets =
          radius >= half - 3
            ? [z.x]
            : [z.x - half + radius, z.x + half - radius];
        const x = targets.find((a) => Math.abs(p.x - a) <= 60);
        if (x !== undefined) {
          p.x = x;
          p.y = z.y;
          return;
        }
      }
  }
  const edges = level.terrain.flatMap((t) =>
    t.points.flatMap((a, i) => {
      const b = t.points[(i + 1) % t.points.length];
      return b[0] > a[0] ? [{ a, b }] : [];
    }),
  );
  if (p.part === "plank") return seatPlank(level, p);
  if (["spring", "fan", "glow_mushroom"].includes(p.part)) {
    const near = edges
      .map(({ a, b }) => {
        const x = Math.min(b[0], Math.max(a[0], p.x));
        return { x, y: surface(a, b, x) };
      })
      .filter((v) => Math.abs(v.y - p.y) <= 60 && Math.abs(v.x - p.x) <= 60)
      .sort((a, b) => d(a) - d(b))[0];
    if (near) Object.assign(p, near);
  }
  let nearest = Infinity;
  for (const t of level.terrain)
    t.points.forEach((v, i) => {
      const end = t.points[(i + 1) % t.points.length];
      if (end[0] <= v[0]) return;
      const h = surface(v, end, p.x);
      if (Math.abs(p.y - h) < Math.abs(p.y - nearest)) nearest = h;
    });
  if (Math.abs(p.y - nearest) <= 60) p.y = nearest;
}
