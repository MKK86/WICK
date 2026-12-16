export function wind(
  dx: number,
  dy: number,
  power: number,
  tilt: number,
  weight: number,
) {
  return dx >= 0 &&
    dx < 600 * power &&
    Math.abs(dy - dx * Math.tan((tilt * Math.PI) / 180)) < 72 + dx * 0.32 &&
    weight < 3
    ? power * 440
    : 0;
}
