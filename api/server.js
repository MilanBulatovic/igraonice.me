import { createRequestHandler } from "@react-router/node";

const handler = createRequestHandler({
  build: await import("../build/server/index.js"),
});

export default handler;

