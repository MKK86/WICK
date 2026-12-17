import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("gear chain", () => {
  const s = run(
    box([
      { id: "windmill", type: "windmill", x: 500, y: 240 },
      { id: "fan", type: "fan", x: 260, y: 240 },
      { id: "gear", type: "gear", x: 880, y: 440 },
      {
        id: "drive_band",
        type: "drive_band",
        x: 710,
        y: 300,
        from: "windmill",
        to: "gear",
      },
    ]),
    4,
  );
  expect(s.toys!.power.get("gear") === -1, JSON.stringify(s.toys?.logs)).toBe(
    true,
  );
});
