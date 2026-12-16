import { test, expect } from "vitest";
import { frame } from "../src/creatures/wick";
test("creatures/wick", () =>
  expect(frame({ target: "beast", at_s: 1.75 })).toEqual(210));
