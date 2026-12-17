import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { expect, test } from "vitest";
import { levels } from "../src/game/content";

function png(path: string) {
  const bytes = readFileSync(path);
  expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  return bytes;
}

test("every first-world scene has a distinct 16:9 backdrop", () => {
  const ids = new Set<string>();
  for (const l of levels.filter((l) => l.world === "01-dark-forest")) {
    const path =
      "assets/backgrounds/" + l.world + "/" + l.id.slice(-2) + ".png";
    expect(l.background.image).toBe(path);
    const bytes = png(path);
    expect(bytes.readUInt32BE(16) * 9).toBe(bytes.readUInt32BE(20) * 16);
    const digest = createHash("sha256").update(bytes).digest("hex");
    expect(ids.has(digest)).toBe(false);
    ids.add(digest);
  }
  expect(ids.size).toBeGreaterThanOrEqual(20);
});

test("environment and part cutouts have alpha channels", () => {
  for (const name of [
    "home",
    "gate",
    "hook",
    "moth_jar",
    "pressure_plate",
    "bloom_switch",
    "log",
    "thorns",
    "dark_edge",
    "plank",
    "spring",
    "fan",
    "lantern_weight",
    "glow_mushroom",
    "root",
  ]) {
    const bytes = png("assets/objects/" + name + ".png");
    expect(bytes[25], name).toBe(6); // PNG IHDR colour type RGBA
  }
});
