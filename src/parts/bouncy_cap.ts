export const reflect = (vx: number, vy: number, a: number) => {
  const dot = vy * Math.cos(a) - vx * Math.sin(a);
  return { vx: vx + 1.9 * dot * Math.sin(a), vy: vy - 1.9 * dot * Math.cos(a) };
};
