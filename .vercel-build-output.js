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
    maxDuration: 30
  })
);

// Kreiraj funkciju handler - koristi Hono server fetch metodu
writeFileSync(
  join(outputDir, "functions/index.func/index.mjs"),
  `let honoServer = null;

export default async function handler(req, res) {
  try {
    // Lazy load Hono server
    if (!honoServer) {
      console.log("[Vercel] Loading Hono server...");
      const build = await import("./build/server/index.js");
      honoServer = build.default || build;
      console.log("[Vercel] Hono server loaded, has fetch:", typeof honoServer?.fetch === "function");
    }
    
    if (!honoServer || typeof honoServer.fetch !== "function") {
      throw new Error("Hono server not loaded or fetch method not available");
    }
    
    // Read request body if present
    let body = null;
    if (req.method !== "GET" && req.method !== "HEAD" && req.method !== "OPTIONS") {
      const chunks = [];
      for await (const chunk of req) {
        chunks.push(chunk);
      }
      if (chunks.length > 0) {
        body = Buffer.concat(chunks);
      }
    }
    
    // Create Web API Request from Node.js request
    const protocol = req.headers['x-forwarded-proto'] || 'https';
    const host = req.headers.host || req.headers[':authority'] || 'localhost';
    const url = new URL(req.url || "/", \`\${protocol}://\${host}\`);
    
    // Copy headers, excluding host which is in URL
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (key.toLowerCase() !== 'host' && value) {
        if (Array.isArray(value)) {
          value.forEach(v => headers.append(key, v));
        } else {
          headers.set(key, String(value));
        }
      }
    }
    
    const request = new Request(url.toString(), {
      method: req.method,
      headers: headers,
      body: body,
    });
    
    // Call Hono server's fetch method
    console.log("[Vercel] Calling honoServer.fetch for:", req.method, url.pathname);
    const response = await honoServer.fetch(request);
    
    // Convert Web API Response to Node.js response
    res.status(response.status);
    
    // Copy response headers
    for (const [key, value] of response.headers.entries()) {
      // Skip headers that Node.js handles automatically
      if (key.toLowerCase() !== 'content-encoding' && key.toLowerCase() !== 'transfer-encoding') {
        res.setHeader(key, value);
      }
    }
    
    // Send response body
    const responseBody = await response.text();
    res.send(responseBody);
    
  } catch (error) {
    console.error("[Vercel] Handler error:", error);
    console.error("[Vercel] Error stack:", error.stack);
    if (!res.headersSent) {
      res.status(500).json({ 
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack?.split('\\n').slice(0, 10) : undefined
      });
    }
  }
}`
);

// Kopiraj server build u funkciju
cpSync("build/server", join(outputDir, "functions/index.func/build/server"), { recursive: true });

// Kreiraj package.json za funkciju da osigura ES modules
writeFileSync(
  join(outputDir, "functions/index.func/package.json"),
  JSON.stringify({
    type: "module"
  })
);

// Kreiraj config.json za routing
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

console.log("✅ Vercel build output created successfully!");
console.log("   - Static files: .vercel/output/static");
console.log("   - Serverless function: .vercel/output/functions/index.func");
console.log("   - Server build: .vercel/output/functions/index.func/build/server");
