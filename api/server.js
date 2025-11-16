import { createRequestListener } from "@react-router/node";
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
// With @vercel/react-router, the build output is in nodejs_* subdirectory
const possiblePaths = [
  // Vercel preset path (new structure)
  join(__dirname, "build", "server", "nodejs_eyJydW50aW1lIjoibm9kZWpzIn0", "index.js"),
  join(__dirname, "..", "build", "server", "nodejs_eyJydW50aW1lIjoibm9kZWpzIn0", "index.js"),
  resolve(process.cwd(), "build", "server", "nodejs_eyJydW50aW1lIjoibm9kZWpzIn0", "index.js"),
  // Try to find any nodejs_* directory dynamically
  ...(function() {
    const serverDir = join(__dirname, "..", "build", "server");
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
  // Fallback to old structure
  join(__dirname, "build", "server", "index.js"),
  join(__dirname, "..", "build", "server", "index.js"),
  resolve(process.cwd(), "build", "server", "index.js"),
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

// Create request listener for Vercel serverless function
const requestListener = createRequestListener({
  build,
  mode: process.env.NODE_ENV || "production",
});

// Export as default handler for Vercel
// Vercel serverless functions receive Request and return Response
export default async (request) => {
  // Convert Vercel Request to Node.js-compatible format
  const url = new URL(request.url);
  const headers = new Headers(request.headers);
  
  // Create a Node.js-like request object
  const nodeReq = {
    method: request.method,
    url: url.pathname + url.search,
    headers: headers,
    body: request.body,
  };
  
  // Create a response handler
  let response;
  const nodeRes = {
    statusCode: 200,
    headers: {},
    writeHead(status, headers) {
      this.statusCode = status;
      this.headers = headers || {};
    },
    setHeader(name, value) {
      this.headers[name] = value;
    },
    end(chunk) {
      response = new Response(chunk, {
        status: this.statusCode,
        headers: this.headers,
      });
    },
  };
  
  await requestListener(nodeReq, nodeRes);
  return response || new Response("Internal Server Error", { status: 500 });
};