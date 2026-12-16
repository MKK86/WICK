import actors from "../../assets/sprites/manifest.json";
import type { Sim } from "../engine/sim";
import type { Fixture } from "../engine/types";

export type Actor = keyof typeof actors;
type Walker = Sim["people"][number];
export const cheerTicks = 72;

// A missing or still-decoding frame must never make a character disappear.
// The two new characters have no prototype of their own, so try their idle first.
export function spriteKey(
  actor: Actor,
  pose: string,
  step: number,
  ready: (key: string) => boolean,
) {
  const spec = actors[actor],
    clips: Record<string, string[]> = spec.frames;
  const frames = clips[pose];
  if (frames?.length) {
    const key = "assets/sprites/" + frames[Math.floor(step) % frames.length];
    if (ready(key)) return key;
  }
  if (actor === "bumble" || actor === "moth-baron-guard") {
    const idle = "assets/sprites/" + clips.idle[0];
    if (ready(idle)) return idle;
    if (actor === "bumble") return "purple";
  }
  return spec.reference;
}
export function walkerActor(p: Walker): Actor {
  if (p.type === "bumble") return "bumble";
  if (p.color === "teal") return "sleepwalker-teal";
  if (p.color === "purple") return "sleepwalker-purple";
  return "sleepwalker-pink";
}
export function walkerPose(p: Walker, tick: number, build: boolean) {
  if (p.home) return "cheer";
  if (build || tick <= p.start) return "idle";
  if (p.waiting) return p.type === "bumble" ? "idle" : "wait";
  if (p.air || p.tube) return "fall";
  if (tick - p.reactionTick < 32) return p.reaction;
  return "walk";
}
export function beastPose(s: Sim, beast: Fixture) {
  if (s.lift && s.log?.id === beast.target)
    return s.progress < 1 ? "lift" : "wake";
  if (s.owner !== beast.id) return "sleep";
  return s.move || s.approaching ? "walk" : "wake";
}
export function wickPose(owned: boolean, tapping: boolean, thinking: boolean) {
  return owned ? "possess" : tapping ? "tap" : thinking ? "thinking" : "idle";
}
