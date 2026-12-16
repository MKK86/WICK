import Ajv from "ajv";
import schema from "../../schemas/level.json";
import type { Level } from "./types";
export const ajv = new Ajv({ strict: false, allErrors: true });
export const valid = ajv.compile<Level>(schema);
export function check(data: unknown): Level {
  if (!valid(data)) throw Error(ajv.errorsText(valid.errors));
  const ids = new Set(data.fixed.map((o) => o.id));
  if (
    ids.size !== data.fixed.length ||
    !data.fixed.some((o) => o.type === "burrow")
  )
    throw Error("Unique object IDs and a burrow required");
  for (const o of data.fixed)
    if (
      (o.type === "bellows" && !o.target) ||
      [o.target, o.type === "moth_jar" ? undefined : o.requires, o.auto].some(
        (x) => x && !ids.has(x),
      )
    )
      throw Error("Broken link on " + o.id);
  for (const t of data.tray)
    for (const [a, b] of Object.values(t.knobs ?? {}))
      if (a > b) throw Error("Inverted knob range");
  return data;
}
