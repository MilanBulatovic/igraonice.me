import { createRequestHandler } from "@react-router/express";
import { installGlobals } from "@react-router/node";
import express from "express";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { existsSync, readdirSync } from "node:fs";

// Install globals for React Router (Request, Response, etc.)
// This ensures Node.js environment has Web API globals that React Router needs
installGlobals();

// Dynamically find the build server file
async function getBuildPath() {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = dirname(__filename);
  
  const possiblePaths = [
    // Vercel: /var/task/build/server/nodejs_*/index.js
    resolve(process.cwd(), "build", "server", "nodejs_eyJydW50aW1lIjoibm9kZWpzIn0", "index.js"),
    // Try to find any nodejs_* directory dynamically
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

  for (const buildPath of possiblePaths) {
    if (existsSync(buildPath)) {
      return buildPath;
    }
  }
  
  throw new Error(`Cannot find build/server/index.js. Tried: ${possiblePaths.join(", ")}`);
}

// Vite dev server (only in development)
const viteDevServer =
  process.env.NODE_ENV === "production"
    ? undefined
    : await import("vite").then((vite) =>
        vite.createServer({
          server: { middlewareMode: true },
        })
      ).catch(() => undefined); // Silently fail if Vite is not available

const app = express();

if (viteDevServer) {
  // Use Vite middleware in development
  app.use(viteDevServer.middlewares);
} else {
  // Serve static files from build/client in production
  app.use(express.static("build/client"));
}

// Handle all routes with React Router
app.all(
  "*",
  createRequestHandler({
    build: viteDevServer
      ? () => viteDevServer.ssrLoadModule("virtual:react-router/server-build")
      : async () => {
          const buildPath = await getBuildPath();
          return import(buildPath);
        },
  })
);

// Export Express app - Vercel will automatically convert it to a serverless function
export default app;