export const ferryX = (age: number, range: number) =>
  (range * (1 - Math.cos(Math.PI * Math.min(1, age / 300)))) / 2;
