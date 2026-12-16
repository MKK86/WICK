import { test, expect } from "vitest";
import { result } from "../src/game/results";
test("rescue at par", () =>
  expect(result(60, 12, 2, 2, true)).toMatchObject({ score: 9160, stars: 3 }));
test("score floor", () =>
  expect(result(10000, 1, 1, 0, false).score).toBe(1000));
