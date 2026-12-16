export function walking(dir: number, blocked: boolean) {
  return 120 * (blocked ? -dir : dir);
}
