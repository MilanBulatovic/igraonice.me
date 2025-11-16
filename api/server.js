import { createRequestHandler } from "@react-router/express";
import { installGlobals } from "@react-router/node";
import express from "express";
import path from "path";

installGlobals();

const app = express();

// Serve static files
app.use(express.static("build/client", { 
  immutable: true, 
  maxAge: "1y",
  index: false 
}));

// Handle all other requests
app.all("*", createRequestHandler({
  build: await import(path.resolve("build/server/index.js"))
}));

export default app;