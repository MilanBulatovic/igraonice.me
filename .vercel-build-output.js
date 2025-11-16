import { writeFileSync, mkdirSync, cpSync } from "fs";
import { join } from "path";

// Kreiraj .vercel/output strukturu
const outputDir = ".vercel/output";

mkdirSync(join(outputDir, "functions/index.func"), { recursive: true });
mkdirSync(join(outputDir, "static"), { recursive: true });

// Kopiraj client build u static
cpSync("build/client", join(outputDir, "static"), { recursive: true });

// Kreiraj serverless funkciju config
writeFileSync(
  join(outputDir, "functions/index.func/.vc-config.json"),
  JSON.stringify({
    runtime: "nodejs20.x",
    handler: "index.mjs",
    launcherType: "Nodejs",
    maxDuration: 10
  })
);

// Kreiraj funkciju handler
writeFileSync(
  join(outputDir, "functions/index.func/index.mjs"),
  `import { createRequestHandler } from "@react-router/node";

let requestHandler = null;

export default async function handler(req, res) {
  try {
    // Lazy load request handler
    if (!requestHandler) {
      console.log("Loading build and creating request handler...");
      const build = await import("./build/server/index.js");
      console.log("Build loaded, creating request handler...");
      requestHandler = createRequestHandler({ build });
      console.log("Request handler created");
    }
    
    // Use React Router's request handler
    return await requestHandler(req, res);
  } catch (error) {
    console.error("Handler error:", error);
    console.error("Error stack:", error.stack);
    if (!res.headersSent) {
      res.status(500).json({ 
        error: error.message,
        stack: error.stack?.split('\\n').slice(0, 10)
      });
    }
  }
}`
);

// Kopiraj server build
cpSync("build/server", join(outputDir, "functions/index.func/build/server"), { recursive: true });

// Kreiraj config.json
writeFileSync(
  join(outputDir, "config.json"),
  JSON.stringify({
    version: 3,
    routes: [
      { handle: "filesystem" },
      { src: "/(.*)", dest: "/index" }
    ]
  })
);

console.log("Build output created!");

