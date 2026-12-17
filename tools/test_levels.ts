import { anchors, cablePiece, wire } from "../src/engine/connect";
import { loose } from "../src/parts/loose";
import { tolerance } from "./design";
import { fork } from "node:child_process";
import { availableParallelism } from "node:os";
import { globSync, mkdirSync, writeFileSync } from "node:fs";
import { read } from "./validate_content";
import { check } from "../src/engine/schema";
import type { Piece, Solution, Level } from "../src/engine/types";
import { Sim, position, distance } from "../src/engine/sim";
import { seeded } from "../src/engine/physics";
function replay(l: Level, s: Solution) {
  let sim = new Sim(l, s);
  const limit = Math.max(
    40,
    2 * l.target_times.machine_s,
    ...s.taps.map((t) => (t.at_s ?? 0) + 25),
  );
  for (let i = 0; i < 120 * limit && sim.status === "run"; i++) {
    sim.step();
    sim.events = [];
    if (
      !sim.toys &&
      sim.people.every((a) => a.waiting || a.home) &&
      (!sim.pip || sim.pip.home) &&
      !sim.approaching &&
      !sim.lift &&
      !sim.move &&
      i > 120 * Math.max(0, ...s.taps.map((t) => t.at_s ?? 0))
    )
      break;
  }
  return {
    win: sim.status === "win",
    state: sim.snapshot(),
    moth: !!sim.pip?.home,
  };
}
function* search(l: Level) {
  const rand = seeded(9128),
    items = l.tray.flatMap((t) => Array.from({ length: t.count }, () => t)),
    taps = [[], ...l.solutions.map((s) => s.taps)];
  const choice = <T>(a: T[]) => a[Math.floor(rand() * a.length)];
  for (const plan of [{ name: "empty", parts: [], taps: [] }, ...l.solutions]) {
    const fixed = anchors(l.fixed, plan.parts, "rope");
    if ((l.nudges ?? 1) > 0)
      for (const obj of fixed.filter((a) => loose[a.type])) {
        for (const direction of [-1, 1])
          yield {
            ...plan,
            taps: [
              ...plan.taps.filter((t) => t.action !== "nudge"),
              {
                action: "nudge",
                target: obj.id,
                direction,
                at: "build" as const,
              },
            ],
          };
      }
    for (const entry of l.tray.filter((a) => wire(a.part))) {
      const nodes = anchors(l.fixed, plan.parts, entry.part);
      for (let i = 0; i < nodes.length; i++)
        for (let j = i + 1; j < nodes.length; j++) {
          for (const via of [
            undefined,
            ...nodes.filter((a) => a.type === "pulley").map((a) => a.id),
          ]) {
            const c = cablePiece(nodes, entry.part, nodes[i], nodes[j], via);
            if (c)
              yield {
                ...plan,
                parts: [...plan.parts.filter((a) => a.part !== entry.part), c],
              };
          }
        }
    }
  }
  for (let s of l.solutions)
    for (let i = 0; i < s.parts.length; i++)
      yield { ...s, parts: s.parts.filter((_, k) => k !== i) };
  if (l.placement === "slots" && l.slots!.length <= 12) {
    for (let mask = 0; mask < 2 ** l.slots!.length; mask++)
      for (let t of taps) {
        let parts = l.slots!.filter((_, j) => mask & (1 << j));
        yield { parts, taps: t, name: "subset" };
      }
  }
  for (let j = 0; j < 2400; j++) {
    const parts: Piece[] = [];
    let count = j % (items.length + 1),
      pool = [...items];
    while (count-- > 0) {
      let item = choice(pool);
      pool.splice(pool.indexOf(item), 1);
      let p: Piece = {
        part: item.part,
        x: j % 2 ? Math.floor(rand() * 1920) : 60 * (j % 32),
        y: j % 2 ? Math.floor(rand() * 1080) : 60 * (Math.floor(j / 32) % 18),
      };
      if (l.placement === "slots") {
        let spots = l.slots!.filter((t) => t.part === p.part);
        if (!spots.length) continue;
        p = { ...choice(spots) };
      } else if (j % 3) {
        let [x, y] = choice(choice(l.terrain).points);
        p.x = Math.min(1920, Math.max(0, x + Math.round(rand() * 240) - 120));
        p.y = y;
      }
      if (["spring", "fan"].includes(p.part))
        p.facing = rand() < 0.5 ? "left" : "right";
      for (let [key, [a, b]] of Object.entries(item.knobs ?? {})) {
        p.knobs ??= {};
        p.knobs[key] = +(a + (b - a) * rand()).toFixed(2);
      }
      if (wire(p.part)) {
        const nodes = anchors(l.fixed, parts, p.part);
        if (nodes.length < 2) continue;
        const line = cablePiece(
          nodes,
          p.part,
          choice(nodes),
          choice(nodes),
          nodes.find((a) => a.type === "pulley")?.id,
        );
        if (!line) continue;
        p = line;
      }
      if (position(l, parts, p))
        parts.push(
          wire(p.part) || l.tray.some((t) => wire(t.part))
            ? { ...p, id: "search" + parts.length }
            : p,
        );
    }
    yield { parts, taps: choice(taps), name: "search" };
  }
}
function near(a: Solution, b: Solution) {
  return (
    a.parts.length === b.parts.length &&
    a.parts.every((p) =>
      b.parts.some(
        (q) =>
          q.part === p.part &&
          distance(p, q) < 70 &&
          (q.facing ?? "right") === (p.facing ?? "right") &&
          Object.entries(p.knobs ?? {}).every(
            ([k, v]) => Math.abs(v - (q.knobs?.[k] ?? 1)) < 0.2,
          ),
      ),
    )
  );
}

function testLevel(l: Level) {
  let notes: string[] = [],
    failed = false;
  const cache = new Map<string, boolean>();
  let best = Infinity,
    tried = 0,
    passed = true;
  const attempt = (s: Solution, expected?: boolean) => {
    tried++;
    const fail = (why: string) => {
      passed = false;
      notes.push(why + " " + l.id + " " + JSON.stringify(s));
      failed = true;
    };
    if (!s.parts.every((p, i) => position(l, s.parts.slice(0, i), p))) {
      if (expected === true) fail("Invalid placement");
      return;
    }
    let key = JSON.stringify([s.parts, s.taps]);
    if (expected === undefined && cache.has(key)) return;
    try {
      let r = replay(l, s);
      if ((expected !== undefined || r.win) && r.state !== replay(l, s).state)
        fail("Divergence");
      if (expected !== undefined && expected !== r.win)
        fail("Unexpected outcome");
      cache.set(key, r.win);
      if (r.win) {
        best = Math.min(best, s.parts.length);
        if (
          s.parts.length < l.par_parts ||
          !l.solutions.some((a) => near(a, s))
        )
          notes.push("Review " + l.id + " " + JSON.stringify(s));
      }
    } catch (e) {
      fail(String(e));
    }
  };
  const rates = l.solutions.map((s) => {
    attempt(s, true);
    const rate = tolerance(l, s);
    if (rate < 70) {
      failed = true;
      passed = false;
    }
    return s.name + " " + rate + "%";
  });
  l.must_fail.forEach((s) => attempt(s, false));
  for (let s of search(l)) attempt(s);
  if (!l.solutions.length || best > l.par_parts) {
    passed = false;
    failed = true;
  }
  if (best < l.par_parts) {
    notes.push("Below par on " + l.id + " — check optional rescue cost.");
    if (!l.tutorial) failed = true;
  }

  return {
    notes,
    failed,
    row:
      "| " +
      l.id +
      " | " +
      (passed ? "pass" : "fail") +
      " | " +
      tried +
      " / " +
      cache.size +
      " | " +
      best +
      " / " +
      l.par_parts +
      " | " +
      rates.join(", ") +
      " |",
  };
}
type Report = ReturnType<typeof testLevel>;
// Run independent levels concurrently. Each keeps its own seed and replay cache.
function runWorker(level: Level) {
  return new Promise<Report>((resolve, reject) => {
    const child = fork(process.argv[1], ["--replay"], {
      stdio: ["ignore", "ignore", "inherit", "ipc"],
    });
    let result: Report | undefined;
    child.once("error", reject);
    child.once("message", (report: Report) => {
      result = report;
    });
    child.once("exit", (code) => {
      if (code !== 0 || !result) reject(Error("Replay failed for " + level.id));
      else resolve(result);
    });
    child.send(level);
  });
}
async function run() {
  const out = [
    "# WICK · Replay and search",
    "Seed 9128. Free placement search is bounded. Repeated setups share cached results.",
  ];
  let groups = Map.groupBy(
    globSync("content/**/levels/*.json")
      .concat(globSync("content/_fixtures/**/*.json"))
      .sort()
      .map((f) => check(read(f))),
    (l) => (l.id.startsWith("fx-") ? "Test fixtures" : l.world),
  );

  const pending = Array.from(groups.values()).flat().reverse();
  const results = new Map<Level, Report>();
  await Promise.all(
    Array.from({ length: Math.min(6, availableParallelism()) }, async () => {
      let level;
      while ((level = pending.pop())) {
        const report = await runWorker(level);
        results.set(level, report);
        console.log(report.row);
      }
    }),
  );
  for (let [world, levels] of groups) {
    out.push(
      "",
      "## " + world,
      "",
      "| Level | Replay | Attempts / unique | Best / par | Tolerance (20 variations each) |",
      "|---|---|---|---|---|",
    );
    let notes: string[] = [];
    for (let l of levels) {
      const report = results.get(l)!;
      out.push(report.row);
      notes.push(...report.notes);
      if (report.failed) process.exitCode = 1;
    }
    out.push("", "~~~", ...notes, "~~~");
  }
  mkdirSync("reports", { recursive: true });
  writeFileSync("reports/levels.md", out.join("\n") + "\n");
}
if (process.argv[2] === "--replay" && process.send) {
  process.once("message", (level: Level) =>
    process.send!(testLevel(level), () => process.disconnect()),
  );
} else
  run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
