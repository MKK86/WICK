import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import manifest from "../assets/sprites/manifest.json";

const directions: Record<string, string> = {
  idle: "Standing still or hovering gently, relaxed.",
  bump: "Recoiling from a wall, eyes squeezed, tilted halo. Do not draw the wall.",
  fall: "Feet dangling, startled eyes and O mouth, airborne.",
  land: "Soft landing, crouching low with feet tucked in.",
  wait: "Standing dozing with closed eyes, head tilted in a yawn.",
  cheer: "Mid joyful hop, eyes in happy arcs, legs spread, broad smile.",
  press: "Squat down, weight on both forepaws, no plate visible.",
  tap: "Tilt clockwise toward the right with a golden glint on the right glass.",
  possess:
    "A surge of golden light, flame streaming upward within the lantern.",
  thinking: "Tilt a little counterclockwise, eyes looking up inquisitively.",
  sleep: "Sleeping hunched low with head on arms. Dark hollow and closed eyes.",
  wake: "Head raised, awake, eyes and chest shining bright amber.",
  lift: "Both hands raised and open to the right as if lifting a log, hands EMPTY.",
  spot: "Startled wide eyes, leaning forward, raising the lantern to see.",
};
export function poseDirection(pose: string, index: number, count: number) {
  if (pose === "walk")
    return (
      [
        "Near limb stretched forward, far limb back.",
        "Passing stride, near limb vertical, far knee raised.",
        "Near limb extended behind, opposite limb forward.",
        "Passing stride with near knee lifted high.",
      ][index] +
      " Walk phase " +
      (index + 1) +
      " of " +
      count +
      "."
    );
  if (pose === "fly")
    return [
      "Wings raised vertically.",
      "Wings sweeping outward horizontally.",
      "Wings down low.",
    ][index];
  return directions[pose];
}
function png(input: Buffer, width: number, height: number, ground: boolean) {
  if (!input.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")))
    throw Error("Expected PNG");
  const convert = (args: string[]) =>
    execFileSync("magick", ["png:-", ...args], {
      input,
      maxBuffer: 32 * 1024 * 1024,
    });
  const [lo, hi] = convert([
    "-alpha",
    "extract",
    "-format",
    "%[fx:minima] %[fx:maxima]",
    "info:",
  ])
    .toString()
    .split(" ")
    .map(Number);
  if (!(lo < 0.03 && hi > 0.7))
    throw Error("Expected an isolated sprite on transparent alpha");
  return convert([
    "-background",
    "none",
    "-bordercolor",
    "none",
    "-border",
    "1",
    "-fuzz",
    "3%",
    "-trim",
    "+repage",
    "-resize",
    width - 4 + "x" + (height - 4),
    "-gravity",
    ground ? "south" : "center",
    "-extent",
    width + "x" + (height - 2),
    "-gravity",
    "south",
    "-splice",
    "0x2",
    "-strip",
    "png32:-",
  ]);
}
export async function generate(root = "assets/sprites", only?: string) {
  if (only && !Object.hasOwn(manifest, only))
    throw Error("Unknown character " + only);
  let created = 0,
    missing = 0;
  for (const [name, actor] of Object.entries(manifest)) {
    if (only && only !== name) continue;
    const anchor = join(root, Object.values(actor.frames)[0][0]);
    for (const [pose, files] of Object.entries<string[]>(actor.frames)) {
      for (const [index, path] of files.entries()) {
        if (!/^[a-z0-9-]+\/[a-z]+_\d+\.png$/.test(path))
          throw Error("Invalid frame " + path);
        const dest = join(root, path);
        if (existsSync(dest)) continue;
        const key = process.env.OPENAI_API_KEY;
        if (!key) {
          missing++;
          continue;
        }
        const form = new FormData();
        form.set("model", "gpt-image-2");
        form.set("background", "transparent");
        form.set("output_format", "png");
        form.set(
          "size",
          actor.width > actor.height * 1.25
            ? "1536x1024"
            : actor.height > actor.width * 1.25
              ? "1024x1536"
              : "1024x1024",
        );
        const refs = [actor.reference];
        if (name === "bumble") refs.push("root-beast");
        if (name === "moth-baron-guard") refs.push("wick");
        for (const ref of refs)
          form.append(
            "image[]",
            new Blob([readFileSync(join(root, ref + ".webp"))], {
              type: "image/webp",
            }),
            ref + ".webp",
          );
        const hasAnchor = existsSync(anchor);
        if (hasAnchor)
          form.append(
            "image[]",
            new Blob([readFileSync(anchor)], { type: "image/png" }),
            "identity.png",
          );
        form.set(
          "prompt",
          [
            "Draw ONE complete game sprite, orthographic side view facing RIGHT. Transparent background, no ground, text, props or cast shadow. Clear padding all around.",
            "Match the WICK prototype WebP references for soft torn paper edges, texture and inner glow. " +
              actor.description,
            hasAnchor
              ? "Preserve the exact character design, palette and proportions of the last PNG reference."
              : "",
            name === "moth" && pose === "land"
              ? "Perched on tiny feet, wings folded upright."
              : poseDirection(pose, index, files.length),
          ].join("\n"),
        );
        console.log("Generating", dest);
        const response = await fetch("https://api.openai.com/v1/images/edits", {
          method: "POST",
          headers: { Authorization: "Bearer " + key },
          body: form,
        });
        if (!response.ok)
          throw Error(
            "Image request failed " + response.status + " for " + dest,
          );
        const raw = Buffer.from(
          (await response.json()).data[0].b64_json,
          "base64",
        );
        const bytes = png(
          raw,
          actor.width,
          actor.height,
          name !== "moth" && name !== "wick",
        );
        mkdirSync(dirname(dest), { recursive: true });
        writeFileSync(dest, bytes, { flag: "wx" });
        created++;
      }
    }
  }
  if (missing)
    console.warn("No OPENAI_API_KEY. Skipped " + missing + " missing frames.");
  return { created, missing };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  generate(undefined, process.argv[2])
    .then(console.log)
    .catch((e) => {
      console.error(e.message);
      process.exitCode = 1;
    });
