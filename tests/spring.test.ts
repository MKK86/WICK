import { test, expect } from "vitest";
import { launch } from "../src/parts/spring";
test("parts/spring", () =>
  expect(launch(1, 0, 3, -1)).toEqual({ vx: -232.38 / 3, vy: -929.516 / 3 }));
