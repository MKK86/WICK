import { test, expect } from "vitest";
import { globSync } from "node:fs";
test("reference artwork", () =>
  expect(globSync("assets/**/*.webp")).toHaveLength(13));
test("lockfile parses and matches the game package", async () => {
  const fs = await import("node:fs");
  const lock = JSON.parse(fs.readFileSync("package-lock.json", "utf8"));
  expect(lock.packages[""].dependencies).toEqual(
    JSON.parse(fs.readFileSync("package.json", "utf8")).dependencies,
  );
});
