import { createRequestHandler } from "@react-router/node";

// Koristi new URL da bi path bio validan u serverless funkciji
import buildModule from new URL('../../build/server/index.js', import.meta.url);

// buildModule export default
const build = buildModule.default || buildModule;

export default createRequestHandler({
  build,
  mode: process.env.NODE_ENV || "production",
});