export const stuck = (washed: boolean, speed: number) =>
  !washed && Math.abs(speed) < 500;
