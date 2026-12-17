import { test, expect } from "vitest";
import { readFileSync } from "node:fs";
test.each([
  ["backgrounds/prototype", "forest ravine"],
  [
    "sprites",
    "bellows burrow fern jar moss-root moth pink purple root-beast teal wick",
  ],
  [
    "canopy",
    "canopy cluster cog hook-gold lamp play reset sheave tray turbine",
  ],
])("reference artwork and game cutouts in %s", (dir, names) => {
  for (const name of names.split(" ")) {
    const path = "assets/" + dir + "/" + name + ".webp";
    const data = readFileSync(path);
    expect(data.subarray(8, 12).toString(), path).toBe("WEBP");
    expect(data.readUInt32LE(4) + 8, path).toBe(data.length);
  }
});
test("lockfile parses and matches the game package", async () => {
  const fs = await import("node:fs");
  const lock = JSON.parse(fs.readFileSync("package-lock.json", "utf8"));
  expect(lock.packages[""].dependencies).toEqual(
    JSON.parse(fs.readFileSync("package.json", "utf8")).dependencies,
  );
});
