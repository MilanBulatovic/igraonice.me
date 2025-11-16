import { createRequestHandler } from "@react-router/node";
import buildModule from "../build/server/index.js";

// The build exports default, so we use it directly
const build = buildModule.default || buildModule;

export default createRequestHandler({
  build,
  mode: process.env.NODE_ENV || "production",
});

