import { test, expect } from "vitest";
import { Physics, HZ } from "../src/engine/physics";
test("a tipped board settles identically", () => {
  function run() {
    let p = new Physics();
    p.terrain([
      [0, 600],
      [1920, 600],
      [1920, 1080],
      [0, 1080],
    ]);
    let b = p.box("board", 450, 60, 220, 30, 1, 25);
    for (let t = 0; t < 4 * HZ; t++) p.step();
    expect(b.getPosition().y * 120).toBeCloseTo(584, -1);
    return JSON.stringify(p.snapshot());
  }
  expect(run()).toEqual(run());
});
