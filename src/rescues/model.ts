import data from "../../content/_forge/rescues.json";

export type P = number[];
export type Puzzle = (typeof data)[number];
export const puzzles = data;
export const clamp = (n: number, lo = 0, hi = 1) =>
  Math.max(lo, Math.min(hi, n));
export const dist = ([x, y]: P, [u, v]: P) => Math.hypot(u - x, v - y);
export const lerp = ([x, y]: P, [u, v]: P, k: number) => [
  x + (u - x) * k,
  y + (v - y) * k,
];
export const hz = 120;
export function setup(p: Puzzle) {
  return {
    lamps: p.lamps?.map((a) => a.slice()) ?? [],
    loaded: p.weights?.map(() => false) ?? [],
    open: p.open?.slice() ?? [],
    motor: -1,
    slope: p.slope?.slice() ?? [],
    pull: p.sling?.slice() ?? [],
  };
}
export type Build = ReturnType<typeof setup>;

// Shortest path in a network of lamps. A sleeping friend can receive but never transmit.
export function relay(p: Puzzle, b: Build) {
  const nodes = [p.source!, ...b.lamps, ...p.friends!];
  const parent = nodes.map(() => -1),
    depth = nodes.map(() => Infinity);
  depth[0] = 0;
  const queue = [0];
  while (queue.length) {
    const i = queue.shift()!;
    nodes.forEach((v, j) => {
      if (depth[j] === Infinity && dist(nodes[i], v) <= p.reach!) {
        depth[j] = depth[i] + 1;
        parent[j] = i;
        if (j <= b.lamps.length) queue.push(j);
      }
    });
  }
  return { nodes, depth, parent };
}

export function lift(p: Puzzle, b: Build) {
  const mass = p.weights!.reduce((sum, w, i) => sum + (b.loaded[i] ? w : 0), 0);
  const delta = mass - p.load!;
  const dy = clamp(delta * 21, -72, 72);
  const [x, y] = p.pivot!,
    dx = Math.sqrt(p.arm! ** 2 - dy * dy);
  return {
    delta,
    left: [x - dx, y + p.drop! - dy],
    right: [x + dx, y + p.drop! + dy],
  };
}
export function cargo(p: Puzzle, b: Build, i: number) {
  const [x, y] = lift(p, b).right;
  return b.loaded[i] ? [x + (i - 1) * 63, y - 36] : [480 + (i - 1) * 98, 409];
}

// Equal-sized pools. Flow conserves volume and never overshoots equalisation.
export function flood(p: Puzzle, b: Build) {
  let [a, c] = p.depth!;
  const [feed, sluice, drain] = b.open;
  const frames = [[a, c, 0]];
  for (let n = 0; n < 3 * hz; n++) {
    a += (p.rain![0] + (feed ? p.inlet! : 0)) / hz;
    c += p.rain![1] / hz;
    const rate = sluice
      ? clamp(((a - c) * hz) / 2, -p.transfer!, p.transfer!)
      : 0;
    a -= rate / hz;
    c = Math.max(0, c + rate / hz - (drain ? p.drain! / hz : 0));
    frames.push([a, c, rate]);
    if (Math.max(a, c) >= p.limit!) break;
  }
  return frames;
}

export function beam(p: Puzzle, b: Build) {
  const path = [p.source!],
    seen = new Set<string>();
  let dx = 1,
    dy = 0;
  const lit = p.friends!.map(() => Infinity);
  let length = 0;
  for (;;) {
    const [x, y] = path.at(-1)!;
    let gap = dx ? (dx > 0 ? 956 - x : x - 4) : dy > 0 ? 454 - y : y - 78,
      hit = -1;
    p.mirrors!.forEach(([u, v], i) => {
      const d = (u - x) * dx + (v - y) * dy;
      if (d > 0 && d < gap && (u - x) * dy === (v - y) * dx) {
        gap = d;
        hit = i;
      }
    });
    const end = [x + gap * dx, y + gap * dy];
    p.friends!.forEach((q, i) => {
      const d = clamp((q[0] - x) * dx + (q[1] - y) * dy, 0, gap);
      if (dist(q, [x + d * dx, y + d * dy]) <= 34)
        lit[i] = Math.min(lit[i], length + d);
    });
    length += gap;
    path.push(end);
    const key = [hit, dx, dy].join();
    if (hit < 0 || seen.has(key)) break;
    seen.add(key);
    const s = b.slope[hit];
    [dx, dy] = [dy * s, dx * s];
  }
  return { path, lit, length };
}

export function stretch(p: Puzzle, point: P) {
  const len = dist(p.sling!, point);
  return lerp(p.sling!, point, len > 0 ? Math.min(1, p.stretch! / len) : 0);
}
// Both the dotted prediction and the released seed use the same fixed-step samples.
export function shot(p: Puzzle, b: Build) {
  const [x, y] = p.sling!,
    [u, v] = b.pull;
  const [l, t, w, h] = p.shield!;
  const path: P[] = [];
  let stop = "miss";
  for (let n = 0; n <= hz * 3; n++) {
    const k = n / hz;
    const a = x + (x - u) * p.power! * k,
      c = y + (y - v) * p.power! * k + 0.5 * p.gravity! * k * k;
    path.push([a, c]);
    if (dist([a, c], p.lock!) <= p.radius! + 12) {
      stop = "hit";
      break;
    }
    if (dist([a, c], [clamp(a, l, l + w), clamp(c, t, t + h)]) <= 12) {
      stop = "thorn";
      break;
    }
    if (c > 452 || a > 965 || a < 0 || c < 10) {
      stop = "miss";
      break;
    }
  }
  return { path, stop };
}

export function drive(p: Puzzle, b: Build) {
  const dir = b.motor < 0 ? 1 : p.rotation![b.motor];
  const end = dir > 0 ? p.press! : p.nest!;
  const arrivals = p.start!.map((x) => Math.abs(end - x) / p.speed!);
  return { dir, end, arrivals };
}

export function outcome(p: Puzzle, b: Build) {
  const result = (win: boolean, seconds: number, reason: string) => ({
    win,
    seconds,
    message: win ? p.success : reason,
  });
  switch (p.kind) {
    case "relay": {
      const { depth } = relay(p, b);
      const n = depth.slice(1 + b.lamps.length).filter(isFinite).length;
      return result(
        n === p.friends!.length,
        2.1,
        n ? "The light stopped short." : "The first lamp is dark.",
      );
    }
    case "scale": {
      const { delta } = lift(p, b);
      return result(
        !delta,
        1.35,
        delta > 0
          ? "The cargo is too heavy."
          : "The passengers are still lower.",
      );
    }
    case "tide": {
      const frames = flood(p, b),
        [a, c] = frames.at(-1)!;
      return result(
        Math.max(a, c) < p.limit!,
        (frames.length - 1) / hz,
        a > c ? "The left nest flooded." : "The right nest flooded.",
      );
    }
    case "drive": {
      const { dir, arrivals } = drive(p, b);
      return result(
        dir < 0,
        (dir < 0 ? Math.max(...arrivals) : Math.min(...arrivals)) + 0.36,
        "The belt fed the bottling press.",
      );
    }
    case "prism": {
      const { lit, length } = beam(p, b);
      return result(
        lit.every(isFinite),
        length / 770 + 0.4,
        lit.filter(isFinite).length + " of " + lit.length + " caught the beam.",
      );
    }
    case "launch": {
      const { path, stop } = shot(p, b);
      return result(
        stop === "hit",
        (path.length - 1) / hz + (stop === "hit" ? 1.25 : 0.32),
        stop === "thorn"
          ? "Caught in the thorns."
          : "The seed missed the lock.",
      );
    }
    default:
      throw Error("Unknown rescue " + p.kind);
  }
}
