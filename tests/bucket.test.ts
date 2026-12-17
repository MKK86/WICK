import { test, expect } from "vitest";
import { box, run, inspect } from "./toyhelper";
test("bucket chain", () => {
  const s = run(
    box([
      { id: "bucket", type: "bucket", x: 700, y: 770 },
      { id: "seed", type: "seed", x: 700, y: 220 },
    ]),
    140,
  );
  expect(s.toys!.loads.get("bucket") === 1, JSON.stringify(s.toys?.logs)).toBe(
    true,
  );
});
