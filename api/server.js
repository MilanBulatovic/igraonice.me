import { createRequestHandler } from "@react-router/express";
import { installGlobals } from "@react-router/node";
import express from "express";

installGlobals();

const app = express();

app.use(express.static("build/client", { immutable: true, maxAge: "1y" }));

app.all(
  "*",
  createRequestHandler({
    build: await import("../build/server/index.js"),
  })
);

export default app;