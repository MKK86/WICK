export const toggle = (on: boolean, hit: boolean, wasHit: boolean) =>
  hit && !wasHit ? !on : on;
