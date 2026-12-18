import { globSync, readFileSync } from "node:fs";
import { ajv, check } from "../src/engine/schema";
export const read = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const files = globSync("content/**/*.json");
const levelIds = new Set<string>();
const worlds = new Set(
  files.filter((f) => f.endsWith("/world.json")).map((f) => read(f).id),
);
for (const path of files)
  try {
    let v = read(path);
    const kind =
      path === "content/_forge/rescues.json"
        ? "rescues"
        : path.endsWith("/world.json")
          ? "world"
          : path.includes("/cutscenes/")
            ? "cutscene"
            : path.includes("/music/")
              ? "music"
              : path.includes("/audio/")
                ? "sfx"
                : path.includes("/text/")
                  ? "text"
                  : "level";
    if (kind === "level") {
      const level = check(v);
      if (!worlds.has(level.world)) throw Error("unknown world");
      if (levelIds.has(level.id)) throw Error("duplicate level id " + level.id);
      levelIds.add(level.id);
    } else if (!ajv.validate(read("schemas/" + kind + ".json"), v))
      throw Error(ajv.errorsText());
  } catch (e) {
    console.error(path, e);
    process.exitCode = 1;
  }
console.log(files.length + " content files checked");
