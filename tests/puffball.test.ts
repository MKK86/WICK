import { test, expect } from "vitest";
import { box } from "./toyhelper";
test("puffball impact repeats reproducibly", () => {
  const run = () => {
    const s = box([{ type: "puffball", id: "a", x: 600, y: 340 }]);
    const b = s.phy.bodies.get("a")!;
    expect(b.getMass()).toBeCloseTo(1);
    for (let i = 0; i < 320; i++) s.step();
    expect(b.getPosition().y * 120).toBeCloseTo(753, -1);
    return s.snapshot();
  };
  expect(run()).toBe(run());
});
