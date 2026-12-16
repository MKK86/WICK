import { globSync, readFileSync } from "node:fs";
for (const path of globSync("content/**/*.json"))
  JSON.parse(readFileSync(path, "utf8"));
