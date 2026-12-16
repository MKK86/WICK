import { test, expect } from "vitest";
import { accepts } from "../src/engine/burrow";
test("engine/burrow", () =>
  expect(
    accepts(
      { x: 0, y: 0 },
      { type: "burrow", id: "h", x: 1, y: 0, color: "pink" },
      "teal",
    ),
  ).toEqual(false));
