import { createServer } from "vite";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { select } from "./design";

const args = process.argv.slice(2);
const time = args.at(-1),
  hasTime = args.length > 1 && Number.isFinite(Number(time));
const { level, solution } = select(
  args[0],
  args.length > (hasTime ? 2 : 1) ? args[1] : undefined,
);
const seconds = hasTime ? Number(time) : undefined;
if (seconds !== undefined && (seconds < 0 || seconds > 600))
  throw Error("Time must be between 0 and 600 seconds");
const server = await createServer({
  server: { host: "127.0.0.1", port: 0 },
  logLevel: "error",
});
try {
  await server.listen();
  mkdirSync("reports", { recursive: true });
  const file =
    "reports/" +
    level.id.replace(/[^\w-]/g, "_") +
    "-" +
    (seconds === undefined ? "build" : seconds + "s") +
    ".png";
  const child = spawn(
    "python3",
    ["tools/capture.py", server.resolvedUrls!.local[0], file],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  child.stdin.end(
    JSON.stringify({ level, plan: solution, seconds, placed: !!args[1] }),
  );
  await new Promise<void>((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", (code) =>
      code === 0
        ? resolve()
        : reject(
            Error(
              "Capture failed. Install Playwright for Python with Chromium or set CHROME_PATH.",
            ),
          ),
    );
  });
  console.log(file);
} finally {
  await server.close();
}
