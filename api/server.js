import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { existsSync, readdirSync } from "node:fs";

// Get the directory of the current file
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Try multiple possible paths for build/server/index.js
// With @vercel/react-router, the build output is in nodejs_* subdirectory
// On Vercel, the working directory is /var/task, and build is at /var/task/build
const possiblePaths = [
  // Vercel: /var/task/build/server/nodejs_*/index.js
  resolve(process.cwd(), "build", "server", "nodejs_eyJydW50aW1lIjoibm9kZWpzIn0", "index.js"),
  // Try to find any nodejs_* directory dynamically (Vercel path)
  ...(function() {
    const serverDir = resolve(process.cwd(), "build", "server");
    if (existsSync(serverDir)) {
      try {
        const dirs = readdirSync(serverDir, { withFileTypes: true });
        return dirs
          .filter(d => d.isDirectory() && d.name.startsWith('nodejs_'))
          .map(d => join(serverDir, d.name, "index.js"));
      } catch (e) {
        return [];
      }
    }
    return [];
  })(),
  // Local development paths
  join(__dirname, "..", "build", "server", "nodejs_eyJydW50aW1lIjoibm9kZWpzIn0", "index.js"),
  join(__dirname, "build", "server", "nodejs_eyJydW50aW1lIjoibm9kZWpzIn0", "index.js"),
  // Fallback to old structure
  resolve(process.cwd(), "build", "server", "index.js"),
  join(__dirname, "..", "build", "server", "index.js"),
  join(__dirname, "build", "server", "index.js"),
];

let buildModule;
let lastError;
let foundPath = null;

for (const buildPath of possiblePaths) {
  try {
    if (existsSync(buildPath)) {
      buildModule = await import(buildPath);
      foundPath = buildPath;
      break;
    }
  } catch (e) {
    lastError = e;
    continue;
  }
}

if (!buildModule) {
  const errorMsg = `Cannot find build/server/index.js. Tried: ${possiblePaths.join(", ")}. Last error: ${lastError?.message}`;
  console.error("[Server] FATAL:", errorMsg);
  throw new Error(errorMsg);
}

// The build exports entry.module.default which is handleRequest (from @vercel/react-router)
// handleRequest receives Request and returns Response
const handleRequest = buildModule.entry?.module?.default || buildModule.default || buildModule.handleRequest || buildModule;

// Export as default handler for Vercel
// Vercel serverless functions receive Request and return Response
export default handleRequest;