/**
 * Safe clean-dev launcher.
 * Removes only generated Next.js output (.next), then starts `next dev`.
 * Never deletes source, .env.local, or node_modules.
 */
import { spawn } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nextDir = path.join(root, ".next");
const cacheDir = path.join(root, "node_modules", ".cache");

function removeDir(dir) {
  if (!existsSync(dir)) return;
  rmSync(dir, { recursive: true, force: true });
  console.log(`Removed ${path.relative(root, dir)}`);
}

removeDir(nextDir);
removeDir(cacheDir);

const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");

const child = spawn(process.execPath, [nextBin, "dev"], {
  cwd: root,
  stdio: "inherit",
  env: process.env,
});

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 0);
});
