import type { Point } from "../engine/types";
export function sample(path: Point[], t: number) {
  return path[Math.min(Math.floor(t * (path.length - 1)), path.length - 2)].map(
    (a, i) =>
      a +
      (path[Math.min(Math.floor(t * (path.length - 1)) + 1, path.length - 1)][
        i
      ] -
        a) *
        (t === 1 ? 1 : (t * (path.length - 1)) % 1),
  );
}
