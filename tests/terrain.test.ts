import { test, expect } from "vitest";
import { surface } from "../src/engine/terrain";
test("engine/terrain", () =>
  expect(surface([0, 10], [100, 50], 25)).toEqual(20));
