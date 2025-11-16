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
  `export default async function handler(req, res) {
  try {
    console.log("Handler called, importing build...");
    const build = await import("./build/server/index.js");
    console.log("Build imported, keys:", Object.keys(build));
    console.log("Build.default type:", typeof build.default);
    
    const appModule = build.default || build;
    console.log("AppModule keys:", Object.keys(appModule));
    console.log("Has fetch:", typeof appModule.fetch === "function");
    console.log("Has request:", typeof appModule.request === "function");
    
    // Read body if present
    let body = null;
    if (req.method !== "GET" && req.method !== "HEAD") {
      const chunks = [];
      for await (const chunk of req) {
        chunks.push(chunk);
      }
      if (chunks.length > 0) {
        body = Buffer.concat(chunks);
      }
    }
    
    // Create Web API Request
    const protocol = req.headers['x-forwarded-proto'] || 'https';
    const host = req.headers.host || 'localhost';
    const url = new URL(req.url || "/", \`\${protocol}://\${host}\`);
    
    const request = new Request(url.toString(), {
      method: req.method,
      headers: new Headers(req.headers),
      body: body,
    });
    
    console.log("Calling appModule.fetch...");
    let response;
    if (typeof appModule.fetch === "function") {
      response = await appModule.fetch(request);
    } else if (typeof appModule.request === "function") {
      response = await appModule.request(request);
    } else {
      throw new Error("No fetch or request method found on appModule. Available methods: " + Object.keys(appModule).join(", "));
    }
    
    console.log("Response received, status:", response.status);
    res.status(response.status);
    
    // Copy headers
    for (const [key, value] of response.headers.entries()) {
      res.setHeader(key, value);
    }
    
    const responseBody = await response.text();
    res.send(responseBody);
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

