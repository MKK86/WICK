import { test, expect } from "vitest";
import { attached } from "../src/parts/lantern_weight";
test("parts/lantern_weight", () =>
  expect(attached({ x: 0, y: 4 }, { x: 13, y: 4 })).toEqual(true));
