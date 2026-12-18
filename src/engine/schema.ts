import { powerTo } from "../parts/slingshot_flower";
import { anchors, wire } from "./connect";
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
  if (
    data.flood &&
    (data.flood.top >= data.flood.y ||
      (data.flood.drain && !ids.has(data.flood.drain)))
  )
    throw Error("Invalid flood bounds or drain link");
  for (const o of data.fixed) {
    if (
      o.type === "raft" &&
      (!data.flood ||
        (o.landing && (o.landing[0] !== o.x || o.landing[1] >= o.y)))
    )
      throw Error("A raft needs sap and a vertical route to its dock");
    if (o.manual && (o.type !== "slingshot_flower" || !o.load))
      throw Error("Manual slingshot needs a load");
  }
  for (const o of data.fixed)
    if (
      [
        o.target,
        o.type === "moth_jar" ? undefined : o.requires,
        o.type === "hatch" && o.auto === "play" ? undefined : o.auto,
      ].some((x) => x && !ids.has(x))
    )
      throw Error("Broken link on " + o.id);
  for (const o of data.fixed) {
    if (
      o.holds &&
      (o.type !== "perch" ||
        o.holds >= data.creatures.length ||
        !data.fixed.some((f) => f.id === o.target && f.type === "leaf_ferry"))
    )
      throw Error("A holding perch needs a ferry target and a lead rider");
    if (o.dynamic && o.type !== "plank")
      throw Error("Only planks support dynamic decks");
  }
  for (const t of data.tray)
    for (const [a, b] of Object.values(t.knobs ?? {}))
      if (a > b) throw Error("Inverted knob range");
  for (const plan of [
    { parts: [], taps: [] },
    ...data.solutions,
    ...data.must_fail,
  ]) {
    const all = [
      ...data.fixed,
      ...plan.parts.map((a, i) => ({
        ...a,
        id: a.id ?? "piece" + i,
        type: a.part,
      })),
    ];
    const fired = new Set<string>();
    for (const tap of plan.taps) {
      const fixture = all.find((f) => f.id === tap.target);
      const manual = fixture && "manual" in fixture && fixture.manual;
      if (tap.action === "fire" || (manual && tap.action === "aim")) {
        if (
          !manual ||
          tap.aimAt ||
          tap.angle === undefined ||
          tap.power === undefined ||
          (tap.action === "fire"
            ? manual !== "live" ||
              tap.at_s === undefined ||
              tap.at === "build" ||
              fired.has(tap.target)
            : tap.at !== "build" || manual !== "build")
        )
          throw Error("Invalid manual shot");
        if (tap.action === "fire") fired.add(tap.target);
      }
    }
    for (const tap of plan.taps)
      if (tap.aimAt) {
        const flower = all.find((f) => f.id === tap.target);
        const target = all.find((f) => f.id === tap.aimAt);
        if (
          !target ||
          flower?.type !== "slingshot_flower" ||
          tap.action !== "aim" ||
          tap.power !== undefined
        )
          throw Error("Expected an aim with a flower and one destination");
        powerTo(flower, target, tap.angle ?? 45);
      }
    if (new Set(all.map((a) => a.id)).size !== all.length)
      throw Error("Duplicate part ID");
    for (const a of all)
      if (wire(a.type)) {
        const allowed = anchors(data.fixed, plan.parts, a.type);
        if (
          a.from === a.to ||
          ![a.from, a.to].every((id) => allowed.some((n) => n.id === id)) ||
          (a.via && !all.some((n) => n.id === a.via && n.type === "pulley"))
        )
          throw Error("Invalid endpoints on " + a.id);
      }
    if (
      plan.taps.filter((t) => t.action === "nudge").length > (data.nudges ?? 1)
    )
      throw Error("Too many nudges");
  }
  return data;
}
