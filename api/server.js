import { createRequestHandler } from "@react-router/node";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { existsSync } from "node:fs";

// Get the directory of the current file
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Try multiple possible paths for build/server/index.js
const possiblePaths = [
  join(__dirname, "build", "server", "index.js"), // Vercel: /var/task/build/server/index.js
  join(__dirname, "..", "build", "server", "index.js"), // Local: api/../build/server/index.js
  resolve(process.cwd(), "build", "server", "index.js"), // Absolute from cwd
];

let buildModule;
let lastError;

for (const buildPath of possiblePaths) {
  try {
    if (existsSync(buildPath)) {
      buildModule = await import(buildPath);
      break;
    }
  } catch (e) {
    lastError = e;
    continue;
  }
}

if (!buildModule) {
  throw new Error(`Cannot find build/server/index.js. Tried: ${possiblePaths.join(", ")}. Last error: ${lastError?.message}`);
}

// The build exports default, so we use it directly
const build = buildModule.default || buildModule;

export default createRequestHandler({
  build,
  mode: process.env.NODE_ENV || "production",
});