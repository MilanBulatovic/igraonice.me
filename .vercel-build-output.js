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
    const build = await import("./build/server/index.js");
    
    const url = new URL(req.url || "/", \`https://\${req.headers.host}\`);
    const request = new Request(url.toString(), {
      method: req.method,
      headers: new Headers(req.headers),
    });
    
    const appModule = build.default || build;
    const response = await (appModule.fetch ? appModule.fetch(request) : appModule.handler(request));
    
    res.status(response.status);
    for (const [key, value] of response.headers.entries()) {
      res.setHeader(key, value);
    }
    res.send(await response.text());
  } catch (error) {
    console.error("Error:", error);
    res.status(500).send("Error: " + error.message);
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

