export const scissors = (dx: number, dy: number) =>
  dx * dx + dy * dy <= 38 ** 2;
