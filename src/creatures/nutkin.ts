export const chase = (dx: number, distance: number) =>
  distance <= 480 && distance > 40 ? Math.sign(dx) : 0;
