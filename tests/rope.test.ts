import { test, expect } from "vitest";
import { slack } from "../src/parts/rope";
test("parts/rope", () =>
  expect(slack({ x: 0, y: 0 }, { x: 120, y: 0 })).toEqual(1));
