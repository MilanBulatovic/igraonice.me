import { createRequestHandler } from "@react-router/node";

// Lazy load the build
let handlerPromise = null;

async function getHandler() {
  if (!handlerPromise) {
    const build = await import("../build/server/index.js");
    handlerPromise = createRequestHandler({ build });
  }
  return handlerPromise;
}

// Vercel serverless function handler
export default async function handler(req, res) {
  const h = await getHandler();
  return h(req, res);
}
