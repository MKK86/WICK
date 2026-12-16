import { test, expect } from "vitest";
import { span } from "../src/parts/plank";
test("parts/plank", () =>
  expect(span({ part: "plank", x: 0, y: 0, knobs: { length: 2 } })).toEqual(
    240,
  ));
