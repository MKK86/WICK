export const spout = (angle: number) => ({
  vx: 180 * Math.sin(angle),
  vy: 180 * Math.cos(angle),
});
