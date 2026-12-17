export function shot(angle = 45, power = 1) {
  const a = (angle * Math.PI) / 180;
  return { vx: 960 * power * Math.cos(a), vy: -960 * power * Math.sin(a) };
}
export function arc(angle = 45, power = 1) {
  const v = shot(angle, power);
  return Array.from({ length: 36 }, (_, i) => {
    const t = (i * 5) / 120;
    return [v.vx * t, v.vy * t + 600 * t * (t + 1 / 120)] as [number, number];
  });
}
