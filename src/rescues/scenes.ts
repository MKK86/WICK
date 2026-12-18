import {
  type Build,
  type Puzzle,
  type P,
  beam,
  relay,
  shot,
  flood,
  lift,
  drive,
  hz,
  cargo,
  clamp,
  lerp,
  dist,
} from "./model";
import {
  c,
  forest,
  friend,
  wick,
  pic,
  glow,
  pulse,
  flow,
  line,
  dot,
  label,
  arrow,
  spray,
  ink,
  gold,
  aqua,
  rose,
  colors,
} from "./paint";
export interface Drag {
  i: number;
  start: P;
  q: P;
}
export interface View {
  p: Puzzle;
  b: Build;
  t: number;
  elapsed: number;
  drag?: Drag;
  last: P[];
  win: boolean;
}
const ids = [0, 1, 2];
function firstSpark({ p, b, t, elapsed: e, drag }: View) {
  const { nodes, parent, depth } = relay(p, b);
  const start = b.lamps.length + 1;
  if (e < 0) {
    c.save();
    c.setLineDash([6, 10]);
    for (let i = 0; i < start; i++) {
      if (i === 0 || drag?.i === i - 1 || (!drag && isFinite(depth[i])))
        dot(
          nodes[i],
          p.reach!,
          "#ffcf7808",
          isFinite(depth[i]) ? "#ffdb8aba" : "#a8c8ed70",
        );
    }
    c.restore();
  }
  nodes.forEach((q, i) => {
    if (i === 0 || parent[i] === -1) return;
    const a = nodes[parent[i]];
    flow(a, q, t, gold, 4);
    if (e >= 0) glow(lerp(a, q, clamp(e / 0.42 - depth[i] + 1)), 33, gold);
  });
  wick(nodes[0], t);
  nodes.forEach((q, i) => {
    const [x, y] = q;
    const on = isFinite(depth[i]),
      time = e - depth[i] * 0.42;
    if (i >= start) {
      pic("moss-root", [x, y + 53], 151, 53);
      if (on) dot(q, 44, "#fee2961f", gold);
      friend(i - start, q, t, time >= 0 ? "cheer" : "wait", 81);
      spray(q, time, colors[i - start]);
    } else if (i > 0) {
      if (on) glow(q, 94, gold);
      pulse(q, 44, t, on ? gold : aqua);
      c.save();
      c.globalAlpha = on ? 1 : 0.73;
      pic("lamp", q, 67, 86);
      c.restore();
      if (on) glow(q, 35, gold);
      if (e < 0 && !drag && !on)
        arrow([x, y - 50], [x, y - 73 + 4 * Math.sin(5 * t)], aqua);
    }
  });
}
function scale({ p, b, t, elapsed: e, drag, win }: View) {
  const { left, right, delta } = lift(p, b);
  // A short, damped rock under load, with no change to the equilibrium or score.
  const rock = e < 0 ? 0 : Math.sin(e * 10) * Math.exp(-3.6 * e) * 18;
  left[1] -= rock;
  right[1] += rock;
  const [x, y] = p.pivot!,
    target = y + p.drop!;
  line([x, 0], [x, y], "#51372e", 16);
  line([x, 0], [x, y], gold, 3, [3, 7]);
  line([75, target], [885, target], delta === 0 ? aqua : gold, 4, [15, 9]);
  const ends = [left, right].map(([u, v]) => [u, v - p.drop!]);
  line(ends[0], ends[1], "#1b1111", 24);
  line(ends[0], ends[1], "#92512d", 18);
  line(ends[0], ends[1], gold, 3);
  pic("sheave", [x, y], 95, 95, delta * 0.28 + Math.sin(t) * 0.04);
  for (const [j, [u, v]] of [left, right].entries()) {
    for (const s of [-1, 1]) {
      const q = [u + s * 109, v];
      line(ends[j], q, "#382421", 7);
      line(ends[j], q, "#efbf7b", 3);
      dot(q, 8, gold, ink);
    }
    pic("cog", ends[j], 46, 46, -delta * 0.38);
    pic("plank", [u, v + 4], 248, 34);
    line([u - 103, v - 8], [u + 103, v - 8], delta === 0 ? aqua : gold, 3);
  }
  ids.forEach((i) => {
    const u = left[0] + (i - 1) * 65;
    friend(i, [u, left[1] - 38], t, win ? "cheer" : "idle", 68);
    dot([u, left[1] + 4], 5, gold, ink);
  });
  if (!win && delta !== 0) {
    const s = Math.sign(delta);
    arrow(
      [right[0] + 140, right[1]],
      [right[0] + 140, right[1] - s * (32 + 5 * Math.sin(t * 5))],
      gold,
    );
  }
  if (drag) glow(right, 128, aqua);
  for (const i of ids) {
    const q = drag?.i === i ? drag.q : cargo(p, b, i);
    if (b.loaded[i] && drag?.i !== i) q[1] += rock;
    if (e < 0) pulse(q, b.loaded[i] ? 30 : 39, t, b.loaded[i] ? aqua : gold);
    pic(p.cargo![i], q, 64);
    const n = p.weights![i];
    for (let j = 0; j < n; j++)
      dot(
        [q[0] + (j - (n - 1) / 2) * 14, q[1] + (b.loaded[i] ? 40 : 36)],
        5,
        gold,
        ink,
      );
  }
  spray([x, y], e - (delta === 0 ? 0.45 : 10));
}
function tide({ p, b, t, elapsed: e, win }: View) {
  const frames = flood(p, b);
  const [a, d, rate] = frames[clamp(Math.round(e * hz), 0, frames.length - 1)];
  const floor = 433,
    limit = floor - p.limit!;
  const [inlet, gate, drain] = p.wheels!;
  const levels = [a, d];
  for (const [j, h] of levels.entries()) {
    const x = j ? 490 : 92,
      y = floor - h;
    const g = c.createLinearGradient(0, y, 0, floor);
    g.addColorStop(0, "#3ceaf7bf");
    g.addColorStop(1, "#122a65f0");
    c.fillStyle = g;
    c.fillRect(x, y, 378, h);
    for (let i = 0; i < 378; i += 6)
      line(
        [x + i, y + Math.sin(i * 0.05 + t * 5) * 3],
        [x + i + 6, y + Math.sin((i + 6) * 0.05 + t * 5) * 3],
        aqua,
        3,
      );
    line([x, limit], [x + 378, limit], rose, 3, [10, 7]);
    for (let i = 0; i < 24; i++) {
      const u = x + ((i * 91) % 370),
        v = 89 + ((i * 91 + t * 236) % Math.max(1, y - 90));
      line([u, v], [u - 3, v + 12], "#90effda1", 2);
    }
    if (h >= p.limit!) glow([x + 188, limit], 170, rose);
    if (e < 0) {
      const prediction = frames.at(-1)![j];
      const u = x + 345;
      if (Math.abs(h - prediction) > 6)
        arrow(
          [u, y],
          [u, floor - prediction],
          prediction >= p.limit! ? rose : aqua,
        );
    }
  }
  for (const u of [82, 480, 878]) pic("log", [u, 346], 221, 31, Math.PI / 2);
  pic("moss-root", [480, 456], 852, 48);
  for (const [i, x] of [281, 585, 689].entries()) {
    pic("perch", [x, limit + 2], 128, 65);
    friend(
      i,
      [x, limit - 38],
      t,
      win ? "cheer" : levels[+!!i] >= p.limit! ? "bump" : "idle",
      73,
    );
  }
  const pipes = [
    [inlet[0], 0],
    [375, 349],
    [drain[0], 381],
  ];
  // Intake tails stay submerged as the two water lines separate.
  for (const [x, y, i] of [
    [375, 349, 1],
    [589, 349, 1],
    [drain[0], 345, 2],
  ]) {
    const q = [x, y],
      z = [x, floor - 7];
    line(q, z, "#ad7544", 19);
    line(q, z, ink, 13);
    if (b.open[i]) flow(x === 589 ? q : z, x === 589 ? z : q, t, aqua, 4);
  }
  const ends = [
    [inlet[0], floor - a],
    [589, 349],
    [933, 381],
  ];
  p.wheels!.forEach((q, i) => {
    const open = b.open[i],
      from = pipes[i],
      to = ends[i];
    line(from, to, "#48291b", 24);
    line(from, to, "#bb7844", 20);
    line(from, to, ink, 13);
    if (open) {
      if (i === 1 && e >= 0 && rate < 0) flow(to, from, t);
      else if (i !== 1 || e < 0 || rate !== 0) flow(from, to, t);
    }
    if (!i && !open) flow(from, q, t);
    pulse(q, 42, t, open ? aqua : gold);
    pic("sheave", q, 85, 85, open ? t * 1.35 : 0);
    dot(q, 19, ink, open ? aqua : gold);
    const [x, y] = q;
    if (open)
      arrow(
        [x - (i ? 11 : 0), y - (i ? 0 : 11)],
        [x + (i ? 11 : 0), y + (i ? 0 : 11)],
        aqua,
        3,
      );
    else
      for (const s of [1, -1])
        line([x - 9, y - s * 9], [x + 9, y + s * 9], gold, 4);
  });
  if (e >= 0) line([343, 100], [343 + 274 * clamp(e / 3), 100], aqua, 5);
}
function factory({ p, b, t, elapsed: e, drag, win }: View) {
  const { dir, end, arrivals } = drive(p, b);
  const [x, y] = p.roller!,
    a = p.nest!,
    z = p.press!;
  const theta = t * dir * 2.7;
  pic("moss-root", [480, y + 64], 907, 55);
  line([a, y], [z, y], "#2a1718", 68);
  line([a, y], [z, y], "#925834", 57);
  for (let u = a; u < z; u += 62) pic("cog", [u, y], 55, 55, theta);
  flow(
    [dir > 0 ? a : z, y - 35],
    [dir > 0 ? z : a, y - 35],
    t,
    dir < 0 ? aqua : rose,
    9,
  );
  line([a, y + 34], [z, y + 34], gold, 5, [15, 9], dir * t * 90);
  glow([a, 296], 111, aqua);
  pic("ferry", [a, 322], 212, 106);
  pic("glow_mushroom", [a - 58, 256], 98, 103);
  const jam = e >= Math.min(...arrivals) && dir > 0;
  const drop = jam ? 81 : 13 * Math.sin(4 * t);
  glow([z, 266], 119, rose);
  pic("log", [z, 69 + drop], 217, 48, Math.PI / 2);
  // An empty glass bell. The campaign jar sprite already contains Pip.
  const glass = c.createLinearGradient(z - 50, 0, z + 50, 0);
  for (const [j, color] of [
    "#ff94adab",
    "#ffdfed35",
    "#2032563a",
    "#ffa3c37a",
  ].entries())
    glass.addColorStop(j / 3, color);
  const cap = 123 + drop;
  c.fillStyle = glass;
  c.strokeStyle = "#ffb5ce";
  c.lineWidth = 4;
  c.beginPath();
  c.roundRect(z - 49, cap, 98, 127, [31, 31, 5, 5]);
  c.stroke();
  c.fill();
  line([z - 36, cap + 37], [z - 36, cap + 79], "#fff4f8bc", 5);
  for (const dy of [120, 128])
    line([z - 55, cap + dy], [z + 55, cap + dy], gold, 5);
  line([z - 61, 123 + drop], [z + 61, 123 + drop], gold, 7);
  if (dir > 0) arrow([z, 261], [z, 293], rose);
  if (drag || b.motor >= 0) {
    const src = p.motors![drag ? drag.i : b.motor],
      dst = drag ? drag.q : p.roller!;
    const angle = Math.atan2(dst[1] - src[1], dst[0] - src[0]);
    for (const s of [-1, 1]) {
      const off = (q: P) => [
        q[0] - Math.sin(angle) * 36 * s,
        q[1] + Math.cos(angle) * 36 * s,
      ];
      line(off(src), off(dst), ink, 10);
      line(off(src), off(dst), gold, 5, [9, 8], s * dir * t * 90);
    }
  }
  p.motors!.forEach((q, i) => {
    const s = p.rotation![i];
    pulse(q, 50, t, i === b.motor ? aqua : gold);
    pic("cog", q, 99, 99, s * t * 2.7);
    arrow([q[0] - s * 23, q[1] - 56], [q[0] + s * 23, q[1] - 56], gold, 4);
  });
  p.start!.forEach((u, i) => {
    const travel = jam ? Math.min(...arrivals) : e;
    const r = travel - arrivals[i],
      q = [
        u + dir * Math.min(Math.max(0, travel), arrivals[i]) * p.speed!,
        292,
      ];
    if (r > 0 && dir < 0) {
      q[0] = a + (i - 1) * 52;
      q[1] -= 28;
      spray(q, r, colors[i]);
    }
    friend(
      i,
      q,
      t,
      win || (r > 0 && dir < 0) ? "cheer" : jam ? "bump" : "wait",
      71,
    );
  });
  pulse([x, y], 47, t, b.motor >= 0 ? aqua : gold);
  pic("sheave", [x, y], 100, 100, theta);
}
function prism({ p, b, t, elapsed: e }: View) {
  const { path, lit } = beam(p, b);
  let length = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      z = path[i],
      gap = dist(a, z);
    const k = e < 0 ? 1 : clamp((e * 770 - length) / gap);
    line(a, z, "#ffe49532", 16);
    if (k > 0) flow(a, lerp(a, z, k), t, gold, 6);
    length += gap;
  }
  wick(path[0], t);
  p.mirrors!.forEach(([x, y], i) => {
    pulse([x, y], 44, t, path.some((q) => dist(q, [x, y]) < 1) ? gold : aqua);
    dot([x, y], 40, ink, "#b58548", 4);
    const s = b.slope[i];
    line([x - 27, y - 27 * s], [x + 27, y + 27 * s], "#557f97", 18);
    line([x - 27, y - 27 * s], [x + 27, y + 27 * s], "#b8ffff", 10);
    line([x - 15, y - 15 * s], [x + 15, y + 15 * s], "white", 5);
  });
  p.friends!.forEach((q, i) => {
    const time = e - lit[i] / 770;
    if (time < 0) {
      dot(q, 42, "#091d33c0", isFinite(lit[i]) ? gold : colors[i], 3);
      dot([q[0] - 19, q[1] - 25], 6, "#fefaffb0");
    }
    friend(i, q, t, time >= 0 ? "cheer" : "wait", 67);
    spray(q, time, colors[i]);
  });
}
function launch({ p, b, t, elapsed: e, last, drag }: View) {
  const [x, y] = p.sling!,
    [u, v] = p.lock!,
    [l, h, w, height] = p.shield!;
  const { path, stop } = shot(p, b),
    n = Math.min(path.length - 1, Math.floor(e * hz));
  const time = e - (path.length - 1) / hz,
    opened = stop === "hit" ? clamp(time * 1.6) : 0;
  pic("moss-root", [x, 435], 393, 93);
  pic("moss-root", [u, 433], 387, 99);
  pic("log", [l + w / 2, h + height / 2], height + 25, w, Math.PI / 2);
  for (let i = 0; i < 4; i++)
    pic("thorns", [l + w / 2, h + 36 + i * 57], w + 22, 85);
  for (const i of ids)
    friend(
      i,
      [u + (i - 1) * 78, 345 - opened * (96 + 27 * Math.sin(i))],
      t,
      opened ? "cheer" : "wait",
      81,
    );
  for (let i = -3; i <= 3; i++) {
    const q = [u + i * 40, v + 33],
      a = [u + i * 40 + Math.sign(i) * 85 * opened, 391 + 110 * opened];
    if (i === 0 && opened > 0) continue;
    c.save();
    c.globalAlpha = 1 - opened;
    line(q, a, "#2c1720", 11);
    line(q, a, "#d39450", 5);
    c.restore();
  }
  for (const s of [-1, 1]) {
    const angle = opened * 1.4 * s;
    pic(
      "plank",
      [u + s * (68 + 74 * opened), v + 33 + 100 * opened],
      158,
      32,
      angle,
    );
  }
  if (!opened) {
    pulse([u, v], p.radius!, t, gold);
    glow([u, v], 95, "#ff8534");
    dot([u, v], p.radius! - 4, "#bf5628", gold, 4);
    dot([u, v], 24, "#ffb535", gold);
    line([u + 8, v - 32], [u - 11, v + 3], ink, 6);
    line([u - 11, v + 3], [u + 8, v], ink, 6);
    line([u + 8, v], [u - 9, v + 34], ink, 6);
  }
  pic("flower", [x, y + 36], 154, 152);
  const q = drag ? b.pull : p.sling!;
  for (const s of [-1, 1]) {
    line([x + s * 34, y + 8], q, ink, 9);
    line([x + s * 34, y + 8], q, gold, 4);
  }
  if (e < 0 || (time >= 0.31 && stop !== "hit")) {
    for (let i = 0; i < last.length; i += 6) dot(last[i], 3, "#f2eee1ad");
    if (drag) {
      for (let i = 0; i < path.length; i += 4) dot(path[i], 4, gold, ink, 1);
    } else {
      pulse(q, 40, t);
      arrow([x - 49, y + 11], [x - 86 - 8 * Math.sin(t * 5), y + 38], gold);
    }
    pic("seed", q, 65);
    if (e >= 0) spray(path.at(-1)!, time, rose);
  } else {
    if (time <= 0) pic("seed", path[n], 42, 42, t * 10);
    for (let i = 0; i < n; i += 5) dot(path[i], 3, "#ffe6b1a0");
    spray(path.at(-1)!, time, stop === "hit" ? gold : rose);
    if (opened)
      ids.forEach((i) =>
        spray([u + (i - 1) * 78, 301], time - 0.2 * i, colors[i]),
      );
  }
}
export function render(view: View) {
  const { p, t } = view;
  forest(p.bg, t);
  switch (p.kind) {
    case "relay":
      firstSpark(view);
      break;
    case "scale":
      scale(view);
      break;
    case "tide":
      tide(view);
      break;
    case "drive":
      factory(view);
      break;
    case "prism":
      prism(view);
      break;
    case "launch":
      launch(view);
      break;
  }
}
