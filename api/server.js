import { createRequestHandler } from "@react-router/node";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { existsSync, readdirSync } from "node:fs";

// Get the directory of the current file
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Debug: Log current directory and available files
console.log("[Server] Current file:", __filename);
console.log("[Server] Current directory:", __dirname);
console.log("[Server] Process cwd:", process.cwd());

// Try to list files in current directory and parent
try {
  console.log("[Server] Files in __dirname:", readdirSync(__dirname).slice(0, 10));
} catch (e) {
  console.log("[Server] Cannot read __dirname:", e.message);
}

// Try multiple possible paths for build/server/index.js
const possiblePaths = [
  join(__dirname, "build", "server", "index.js"), // Vercel: /var/task/build/server/index.js
  join(__dirname, "..", "build", "server", "index.js"), // Local: api/../build/server/index.js
  resolve(process.cwd(), "build", "server", "index.js"), // Absolute from cwd
];

let buildModule;
let lastError;
let foundPath = null;

for (const buildPath of possiblePaths) {
  try {
    console.log("[Server] Trying path:", buildPath);
    if (existsSync(buildPath)) {
      console.log("[Server] Found build at:", buildPath);
      buildModule = await import(buildPath);
      foundPath = buildPath;
      break;
    } else {
      console.log("[Server] Path does not exist:", buildPath);
    }
  } catch (e) {
    console.log("[Server] Error trying path:", buildPath, e.message);
    lastError = e;
    continue;
  }
}

if (!buildModule) {
  const errorMsg = `Cannot find build/server/index.js. Tried: ${possiblePaths.join(", ")}. Last error: ${lastError?.message}. Current dir: ${__dirname}, CWD: ${process.cwd()}`;
  console.error("[Server] FATAL:", errorMsg);
  throw new Error(errorMsg);
}

console.log("[Server] Successfully loaded build from:", foundPath);

// The build exports default, so we use it directly
const build = buildModule.default || buildModule;

export default createRequestHandler({
  build,
  mode: process.env.NODE_ENV || "production",
});