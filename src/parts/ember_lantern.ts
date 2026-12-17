export const spilled = (angle: number, drop: number) =>
  Math.abs(angle) > 0.7 || drop > 36;
