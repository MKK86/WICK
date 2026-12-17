import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("drive_band chain", () => {
  const s = run(
    box([
      { id: "windmill", type: "windmill", x: 500, y: 240 },
      { id: "fan", type: "fan", x: 260, y: 240 },
      { id: "conveyor", type: "conveyor", x: 880, y: 780 },
      {
        id: "drive_band",
        type: "drive_band",
        x: 700,
        y: 300,
        from: "windmill",
        to: "conveyor",
      },
    ]),
    5,
  );
  expect(
    s.toys!.power.get("conveyor") === 1,
    JSON.stringify(s.toys?.logs),
  ).toBe(true);
});
