export function opens(requires: string | undefined, items: string[]) {
  return !requires || items.includes(requires);
}
