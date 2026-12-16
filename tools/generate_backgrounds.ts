import {
  existsSync,
  globSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname } from "node:path";
import { read } from "./validate_content";
import { check } from "../src/engine/schema";
export function prompt(style: string, scene: string) {
  return [
    "Use the reference only for art direction. A new landscape for WICK, a layered handmade paper diorama with fibrous edges, distant mist and firefly light.",
    style,
    scene,
    "Empty scene, no characters, no machines, no text or UI, 16:9, paper-cutout layers, bioluminescent glow, keep the lower third darker and simple.",
  ].join("\n");
}
if (!process.exitCode)
  for (let f of globSync("content/**/levels/*.json").concat(
    globSync("content/_fixtures/**/*.json"),
  )) {
    const l = check(read(f)),
      num = l.id.split("-").at(-1)!;
    if (!/^[a-z0-9-]+$/.test(l.world) || !/^\d+$/.test(num))
      throw Error("Invalid level path");
    const dest = "assets/backgrounds/" + l.world + "/" + num + ".png";
    if (
      existsSync(dest) ||
      (l.background.image && existsSync(l.background.image))
    )
      continue;
    const w = read("content/worlds/" + l.world + "/world.json");
    let form = new FormData();
    form.set("model", "gpt-image-2");
    form.set("size", "1536x864");
    form.set("output_format", "png");
    form.set("prompt", prompt(w.background_style, l.background.scene));
    form.set(
      "image",
      new Blob([readFileSync("assets/backgrounds/prototype/forest.webp")], {
        type: "image/webp",
      }),
      "forest.webp",
    );
    if (!process.env.OPENAI_API_KEY) {
      console.warn("Missing OPENAI_API_KEY, skipped", dest);
      continue;
    }
    const response = await fetch("https://api.openai.com/v1/images/edits", {
      method: "POST",
      headers: { Authorization: "Bearer " + process.env.OPENAI_API_KEY },
      body: form,
    });
    if (!response.ok)
      throw Error("Image request failed " + response.status + " for " + dest);
    const bytes = Buffer.from(
      (await response.json()).data[0].b64_json,
      "base64",
    );
    if (bytes.readUInt32BE(0) !== 0x89504e47) throw Error("Expected PNG");
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, bytes, { flag: "wx" });
  }
