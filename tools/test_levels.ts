import { globSync } from "node:fs";
if (globSync("content/**/levels/*.json").length)
  throw Error("Replay support required");
