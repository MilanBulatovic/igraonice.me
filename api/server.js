import { createRequestHandler } from "@react-router/node";

// In Vercel, the file is copied to /var/task/server.js, so we need to use relative path from there
// build/server should be at /var/task/build/server
let buildModule;
try {
  // Try relative path first (works in Vercel when file is at /var/task/server.js)
  buildModule = await import("./build/server/index.js");
} catch (e) {
  // Fallback to parent directory (works locally when file is at api/server.js)
  buildModule = await import("../build/server/index.js");
}

// The build exports default, so we use it directly
const build = buildModule.default || buildModule;

export default createRequestHandler({
  build,
  mode: process.env.NODE_ENV || "production",
});