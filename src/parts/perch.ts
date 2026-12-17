export const stay = (home: number, total: number, passed: boolean) =>
  home < total - 1 && !passed;
