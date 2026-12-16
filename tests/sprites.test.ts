import { guardPose } from "../src/creatures/moth_baron_guard";
import { test, expect, vi } from "vitest";
import {
  readFileSync,
  mkdtempSync,
  rmSync,
  copyFileSync,
  mkdirSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import actorData from "../assets/sprites/manifest.json";
import {
  spriteKey,
  walkerActor,
  walkerPose,
  beastPose,
  wickPose,
} from "../src/game/animation";
import { generate, poseDirection } from "../tools/generate_sprites";
import { Sim } from "../src/engine/sim";
import { check } from "../src/engine/schema";
import first from "../content/_fixtures/01.json";
import third from "../content/_fixtures/03.json";

test("manifest lists 57 unique frames with transparent PNGs at the specified size", () => {
  const seen = new Set<string>();
  for (const [actor, spec] of Object.entries(actorData)) {
    expect(existsSync("assets/sprites/" + spec.reference + ".webp")).toBe(true);
    for (const [pose, files] of Object.entries<string[]>(spec.frames))
      files.forEach((f, i) => {
        expect(f).toBe(actor + "/" + pose + "_" + (i + 1) + ".png");
        expect(poseDirection(pose, i, files.length)).toBeTruthy();
        const png = readFileSync("assets/sprites/" + f);
        expect(png.toString("hex", 0, 8)).toBe("89504e470d0a1a0a");
        expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([
          spec.width,
          spec.height,
        ]);
        expect(png[25] === 6 || png.includes(Buffer.from("tRNS"))).toBe(true);
        seen.add(f);
      });
  }
  expect(seen.size).toBe(57);
});
test("walk cycles wrap, unavailable frames resolve independently", () => {
  const key = (i: number) =>
    spriteKey("sleepwalker-teal", "walk", i, (k) => !k.endsWith("walk_3.png"));
  expect([0, 1, 2, 3, 4].map(key)).toEqual([
    "assets/sprites/sleepwalker-teal/walk_1.png",
    "assets/sprites/sleepwalker-teal/walk_2.png",
    "teal",
    "assets/sprites/sleepwalker-teal/walk_4.png",
    key(0),
  ]);
  expect(spriteKey("root-beast", "lift", 0, () => false)).toBe("root-beast");
  expect(spriteKey("bumble", "fall", 0, (k) => k.includes("idle"))).toContain(
    "bumble/idle_1",
  );
  expect(spriteKey("moth", "fly", 3, () => false)).toBe("moth");
});
test("generator leaves present files alone even with a key", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  vi.stubEnv("OPENAI_API_KEY", "test");
  try {
    expect(await generate()).toEqual({ created: 0, missing: 0 });
    expect(fetch).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  }
});
test.skipIf(spawnSync("magick", ["-version"]).status !== 0)(
  "missing frame uses prototype, identity, pose prompt and alpha. Rerunning skips the new file",
  async () => {
    const d = mkdtempSync(join(tmpdir(), "wick-sprites-"));
    try {
      mkdirSync(join(d, "wick"));
      for (const name of [
        "wick.webp",
        "wick/idle_1.png",
        "wick/possess_1.png",
        "wick/thinking_1.png",
      ])
        copyFileSync("assets/sprites/" + name, join(d, name));
      const raw = readFileSync("assets/sprites/bumble/idle_1.png");
      const fetch = vi.fn(async (_url: string, r: { body: FormData }) => {
        expect(r.body.get("prompt")).toContain("clockwise");
        expect(r.body.getAll("image[]")).toHaveLength(2);
        expect(r.body.get("background")).toBe("transparent");
        return Response.json({ data: [{ b64_json: raw.toString("base64") }] });
      });
      vi.stubGlobal("fetch", fetch);
      vi.stubEnv("OPENAI_API_KEY", "test");
      expect((await generate(d, "wick")).created).toBe(1);
      const bytes = readFileSync(join(d, "wick/tap_1.png"));
      expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([
        116, 180,
      ]);
      expect((await generate(d, "wick")).created).toBe(0);
      expect(fetch).toHaveBeenCalledTimes(1);
    } finally {
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
      rmSync(d, { recursive: true, force: true });
    }
  },
);
test("walkers idle before spawn, turn, fall, land, wait, then cheer", () => {
  const s = new Sim(check(first)),
    p = s.people[0];
  const pose = () => walkerPose(p, s.tick, false);
  expect(pose()).toBe("idle");
  s.step();
  expect(pose()).toBe("walk");
  s.objects.push({ id: "closed", type: "gate", x: p.x + 10, y: p.y });
  s.step();
  expect(pose()).toBe("bump");
  p.x = 360;
  p.y = s.level.spawn.y - 8;
  p.air = true;
  s.step();
  expect(pose()).toBe("fall");
  for (let i = 0; i < 18; i++) s.step();
  expect(pose()).toBe("land");
  p.waiting = true;
  expect(pose()).toBe("wait");
  p.home = true;
  expect(pose()).toBe("cheer");
});
test("Bumble plate press and guard patrol use the level data", () => {
  const l = structuredClone(check(first));
  l.creatures = [{ type: "bumble" }];
  l.fixed.push({
    id: "plate",
    type: "pressure_plate",
    x: l.spawn.x,
    y: l.spawn.y,
  });
  const guard = {
    id: "g",
    type: "moth_baron_guard",
    range: [300, 500] as [number, number],
    x: 300,
    y: l.spawn.y,
  };
  l.fixed.push(guard);
  const s = new Sim(check(l));
  s.step();
  expect(walkerActor(s.people[0])).toBe("bumble");
  expect(walkerPose(s.people[0], s.tick, false)).toBe("press");
  expect(guardPose(guard, s, true).pose).toBe("idle");
  expect(guardPose(guard, s, false).pose).toBe("walk");
  s.people[0].x = 425;
  expect(guardPose(guard, s, false).pose).toBe("spot");
});
test("Wick and Root-Beast react to possession, approach and log lift", () => {
  const l = check(third),
    s = new Sim(l, { parts: l.solutions[0].parts, name: "tap", taps: [] }),
    b = s.objects.find((o) => o.type === "root_beast")!;
  expect(beastPose(s, b)).toBe("sleep");
  expect(wickPose(false, false, true)).toBe("thinking");
  expect(wickPose(false, true, false)).toBe("tap");
  s.input({ action: "possess", target: b.id });
  expect(beastPose(s, b)).toBe("wake");
  expect(wickPose(!!s.owner, true, false)).toBe("possess");
  s.input({ action: "action", target: b.id });
  expect(beastPose(s, b)).toBe("walk");
  for (let i = 0; i < 120; i++) s.step();
  expect(beastPose(s, b)).toBe("lift");
  for (let i = 0; i < 230; i++) s.step();
  expect(beastPose(s, b)).toBe("wake");
});
