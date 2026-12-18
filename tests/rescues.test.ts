import { describe, it, expect } from "vitest";
import {
  puzzles,
  setup,
  outcome,
  relay,
  beam,
  drive,
  lift,
  flood,
  shot,
  stretch,
  dist,
  hz,
} from "../src/rescues/model";
const [light, balance, water, line, mirror, sling] = puzzles;

describe("Forge • six rescues", () => {
  it.each(puzzles)(
    "rejects an untouched $kind and gives fast feedback",
    (p) => {
      const verdict = outcome(p, setup(p));
      expect(verdict.win).toBe(false);
      expect(verdict.seconds).toBeLessThan(4);
    },
  );
  it("only lanterns relay power, even with their order swapped", () => {
    const b = setup(light);
    b.lamps = [
      [556, 282],
      [331, 276],
    ];
    expect(outcome(light, b).win).toBe(true);
    expect(relay(light, b).depth[1]).toBe(2);
    b.lamps[1] = [894, 407];
    expect(outcome(light, b).win).toBe(false);
  });
  it("accepts either load and tips a heavy pan the other way", () => {
    const b = setup(balance);
    for (const loaded of [
      [true, true, false],
      [false, false, true],
      [true, false, true],
      [false, true, false],
    ]) {
      b.loaded = loaded;
      const { left, right, delta } = lift(balance, b);
      expect(Math.sign(right[1] - left[1])).toBe(Math.sign(delta));
      expect(outcome(balance, b).win).toBe(loaded[0] === loaded[1]);
    }
  });
  it("tests every valve state, including the tempting open-all flood", () => {
    const b = setup(water);
    for (let i = 0; i < 8; i++) {
      b.open = b.open.map((_, j) => !!(i & (1 << j)));
      expect(outcome(water, b).win).toBe(i === 6);
      const frames = flood(water, b);
      expect(frames.every(([a, d]) => a >= 0 && d >= 0)).toBe(true);
      if (i === 2) {
        const [a, d] = frames.at(-1)!;
        expect(a + d).toBeCloseTo(198 + ((frames.length - 1) * 82) / hz);
      }
    }
  });
  it("uses motor sense and waits for the last arrival", () => {
    const b = setup(line);
    b.motor = 0;
    expect(outcome(line, b).win).toBe(false);
    b.motor = 1;
    expect(outcome(line, b).win).toBe(true);
    expect(outcome(line, b).seconds).toBeGreaterThan(
      Math.max(...drive(line, b).arrivals),
    );
  });
  it("traces four turns and distinguishes two lights from three", () => {
    const b = setup(mirror);
    b.slope = [-1, -1, 1, -1];
    expect(beam(mirror, b).lit.filter(isFinite)).toHaveLength(2);
    b.slope[3] = 1;
    expect(outcome(mirror, b).win).toBe(true);
  });
  it("stops a shallow shot, clamps long pulls and tolerates a cluster of aims", () => {
    const b = setup(sling);
    b.pull = stretch(sling, [115, 350]);
    expect(shot(sling, b).stop).toBe("thorn");
    expect(dist(stretch(sling, [0, 540]), sling.sling!)).toBeCloseTo(
      sling.stretch!,
    );
    for (const x of [126, 130, 134])
      for (const y of [404, 407, 410]) {
        b.pull = stretch(sling, [x, y]);
        expect(outcome(sling, b).win).toBe(true);
        expect(shot(sling, b)).toEqual(shot(sling, b));
      }
  });
});
