export function launch(
  power: number,
  angle: number,
  weight: number,
  dir: number,
) {
  return {
    vy: (-929.516 * power * Math.cos((angle * Math.PI) / 180)) / weight,
    vx: (dir * power * (232.38 + angle * 5)) / weight,
  };
}
