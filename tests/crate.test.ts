import { test, expect } from "vitest";
import { box } from "./toyhelper";
test("crate falls and settles reproducibly", () => {
  const run = () => {
    const s = box([{ type: "crate", id: "a", x: 600, y: 340 }]);
    const b = s.phy.bodies.get("a")!;
    expect(b.getMass()).toBeCloseTo(2);
    for (let i = 0; i < 320; i++) s.step();
    expect(b.getPosition().y * 120).toBeCloseTo(740, -1);
    return s.snapshot();
  };
  expect(run()).toBe(run());
});
