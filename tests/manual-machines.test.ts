import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { Sim, position } from "../src/engine/sim";
import { check } from "../src/engine/schema";
import { sapHeight, deck } from "../src/parts/raft";
import type { Level, Solution } from "../src/engine/types";
function candidate(i: number) {
  return check(
    JSON.parse(readFileSync("content/_forge/machines/0" + i + ".json", "utf8")),
  );
}
function run(l: Level, p: Solution) {
  const sim = new Sim(l, p);
  for (let n = 0; n < 2400 && sim.status === "run"; n++) sim.step();
  return sim;
}
describe("manual machines", () => {
  for (const id of [1, 2, 3]) {
    const l = candidate(id),
      plan = l.solutions[0];
    it(
      l.title + " wins twice in the actual engine with legal inputs",
      () => {
        for (const [i, p] of plan.parts.entries())
          expect(position(l, plan.parts.slice(0, i), p)).toBe(true);
        const s = run(l, plan);
        expect(s.status).toBe("win");
        expect(s.pip?.home).toBe(true);
        expect(run(l, plan).snapshot()).toEqual(s.snapshot());
        for (const bad of l.must_fail)
          expect(run(l, bad).status, bad.name).toBe("fail");
      },
      20000,
    );
    it(
      l.title + " rejects fixed targets and ignores a tap without a pull",
      () => {
        const q = structuredClone(l);
        q.solutions[0].taps[0].aimAt = "home";
        expect(() => check(q)).toThrow();
        const s = new Sim(l);
        s.input({
          target: "sling",
          action: id === 3 ? "fire" : "aim",
          at: id === 3 ? undefined : "build",
        });
        s.step();
        expect(s.toys!.fired.size).toBe(0);
      },
    );
  }
  it("the direct belt visibly sends the seed the wrong way before launch", () => {
    const l = candidate(1),
      p = structuredClone(l.solutions[0]);
    p.parts = [
      { part: "drive_band", from: "motor", to: "belt", x: 1275, y: 295 },
      p.parts[3],
    ];
    const s = new Sim(l, p);
    s.toys!.motors(true);
    expect(s.toys!.power.get("belt")).toBe(1);
    expect(s.toys!.used.size).toBe(0);
    expect(s.tick).toBe(0);
    const reversed = new Sim(l, l.solutions[0]);
    reversed.toys!.motors(true);
    expect(reversed.toys!.power.get("belt")).toBe(-1);
    const miss = run(l, p);
    expect(miss.toys!.loads.get("pail")).toBe(3);
    expect(miss.status).toBe("fail");
  });
  it("Pip can wake the beast even on a perfect shot", () => {
    const l = candidate(2),
      p = l.solutions[0];
    const miss = run(l, { ...p, parts: p.parts.slice(0, 1) });
    expect(miss.pip?.visited).toEqual(["alarm"]);
    expect(miss.failure?.reason).toMatch(/woke/);
  });
  it("a pressure drop before the catch strands the raft, omitting the pulley fails", () => {
    const l = candidate(3),
      p = structuredClone(l.solutions[0]);
    p.taps[0].at_s = 6;
    expect(run(l, p).failure?.reason).toMatch(/catch/);
    const direct = structuredClone(l.solutions[0]);
    direct.parts.shift();
    delete direct.parts[0].via;
    expect(run(l, direct).status).toBe("fail");
  });
  it("the live shot has a forgiving window, a single charge and deterministic replay", () => {
    const l = candidate(3),
      p = structuredClone(l.solutions[0]);
    for (const time of [8, 8.5, 9, 9.5]) {
      p.taps[0].at_s = time;
      expect(run(l, p).status, String(time)).toBe("win");
    }
    const s = new Sim(l, { ...p, taps: p.taps.slice(1) });
    while (s.tick < 1140) s.step();
    s.input(p.taps[0]);
    s.input(p.taps[0]);
    while (s.status === "run" && s.tick < 2400) s.step();
    expect(s.toys!.serial).toBe(1);
    expect(s.snapshot()).toBe(run(l, p).snapshot());
  }, 15000);
  it("sap and the floating deck use tick time, with an optional one-way drain", () => {
    const f = { y: 1090, delay_s: 10, rise: 40, top: 722 };
    expect(sapHeight(f, 1200)).toBe(1090);
    expect(sapHeight(f, 1320)).toBe(1050);
    expect(sapHeight(f, 2400)).toBe(722);
    expect(sapHeight(f, 1350, 1320)).toBe(1070);
    expect(deck(780, 900)).toBe(780);
    expect(deck(780, 722)).toBe(712);
  });
});
