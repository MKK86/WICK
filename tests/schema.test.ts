import { expect, test } from "vitest";
import { check } from "../src/engine/schema";
test("reject incomplete levels", () =>
  expect(() => check({ id: "oops" })).toThrow());
