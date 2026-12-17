import { expect, test } from "vitest";
import { toWorld, viewport } from "../src/game/viewport";

test.each([
  [844, 316],
  [944, 420],
  [768, 432],
  [1024, 768],
])("canvas fills %i × %i with matching touch coordinates", (width, height) => {
  const v = viewport(width, height, true);
  expect(v.w / v.h).toBeCloseTo(width / height);
  expect(v.pixelsX * v.pixelsY).toBeLessThan(925000);
  expect(v.padX).toBeGreaterThanOrEqual(0);
  expect(v.padY).toBeGreaterThanOrEqual(0);
  const scale = Math.min(width / 1920, height / 1080);
  for (const [x, y] of [
    [0, 0],
    [1920, 1080],
    [620, 330],
    [960, 780],
    [1750, 780],
  ]) {
    expect(
      toWorld(
        v,
        0.5 + ((x - 960) * scale) / width,
        0.5 + ((y - 540) * scale) / height,
      ),
    ).toEqual({ x, y });
  }
});
