import { test, expect } from "vitest";
import { globSync } from "node:fs";
test("reference artwork", () =>
  expect(globSync("assets/**/*.webp")).toHaveLength(13));
