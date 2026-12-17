export const spin = (dir: number, until: number, tick: number) =>
  until > tick ? dir : 0;
