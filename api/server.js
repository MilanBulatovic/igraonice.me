import { createRequestHandler } from "@react-router/node";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

// Get the directory of the current file (works in both local and Vercel serverless)
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Use absolute path that works in Vercel serverless environment
const buildPath = join(__dirname, "..", "build", "server", "index.js");
const buildModule = await import(buildPath);

// The build exports default, so we use it directly
const build = buildModule.default || buildModule;

export default createRequestHandler({
  build,
  mode: process.env.NODE_ENV || "production",
});