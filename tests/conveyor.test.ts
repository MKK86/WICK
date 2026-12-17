import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("conveyor chain", () => {
  const s = run(
    box([
      { id: "windmill", type: "windmill", x: 500, y: 240 },
      { id: "fan", type: "fan", x: 260, y: 240 },
      { id: "conveyor", type: "conveyor", x: 880, y: 740 },
      {
        id: "drive_band",
        type: "drive_band",
        x: 700,
        y: 300,
        from: "windmill",
        to: "conveyor",
      },
      { id: "seed", type: "seed", x: 820, y: 708 },
    ]),
    44,
  );
  const { x } = inspect(s);
  expect(x("seed") > 870, JSON.stringify(s.toys?.logs)).toBe(true);
});
