import { select, limit, tolerance } from "./design";
import { Sim, position } from "../src/engine/sim";
const { level, solution } = select(process.argv[2], process.argv[3]);
if (
  !solution.parts.every((p, i) =>
    position(level, solution.parts.slice(0, i), p),
  )
)
  throw Error("Invalid placement in " + solution.name);
const s = new Sim(level, solution),
  max = limit(level, solution),
  lines: string[] = [];
let logIndex = 0;
while (s.tick < max && s.status === "run") {
  s.step();
  for (const line of s.toys?.logs.slice(logIndex) ?? []) lines.push(line);
  logIndex = s.toys?.logs.length ?? 0;
  for (const event of s.events) {
    const [key, id] = event.split(":");
    if (
      ["walk", "bumble_walk", "breath", "flutter", "spawn", "stomp"].includes(
        key,
      )
    )
      continue;
    if (lines.length < 350)
      lines.push(
        (s.tick / 120).toFixed(2) +
          "s " +
          (id ? "Walker " + (+id + 1) + " " : "") +
          key,
      );
  }
  s.events = [];
}
console.log(level.id, level.title, "—", solution.name);
console.log(lines.join("\n"));
console.log(
  s.home + "/" + s.people.length + " home.",
  s.status === "run" ? "Timed out" : s.status,
  "at",
  (s.tick / 120).toFixed(2) + "s",
);
const f = s.failure;
if (f)
  console.log(
    "Walker " +
      (f.index + 1) +
      " " +
      f.reason +
      " at x=" +
      Math.round(f.x) +
      ", t=" +
      (f.tick / 120).toFixed(2) +
      " s.",
  );
for (const p of s.people)
  if (!p.home && p.waiting)
    console.log("Walker", p.index + 1, "waiting at", Math.round(p.x));
for (const b of s.toys?.nodes ?? [])
  if (b.type === "bucket")
    console.log(
      "Bucket",
      b.id,
      "weight reached",
      s.toys!.loads.get(b.id) ?? 0,
      "of",
      b.threshold ?? 1,
    );
console.log(
  "Unused parts",
  s.parts
    .filter((p) => !s.used.has(p.id!) && !s.toys?.used.has(p.id!))
    .map((p) => p.part)
    .join(", ") || "none",
);
const rate = tolerance(level, solution);
console.log("Tolerance", rate + "%", rate < 70 ? "below 70%" : "pass");
if (
  level.solutions.includes(solution)
    ? s.status !== "win" || rate < 70
    : s.status === "win"
)
  process.exitCode = 1;
