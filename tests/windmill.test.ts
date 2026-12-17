import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("windmill chain", () => {
  const s = run(
    box([
      { id: "fan", type: "fan", x: 300, y: 400 },
      { id: "windmill", type: "windmill", x: 530, y: 415 },
    ]),
    12,
  );
  expect(s.toys!.power.has("windmill"), JSON.stringify(s.toys?.logs)).toBe(
    true,
  );
});
