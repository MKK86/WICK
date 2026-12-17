export const linked = (a: string, b: string, from?: string, to?: string) =>
  (a === from && b === to) || (a === to && b === from);
