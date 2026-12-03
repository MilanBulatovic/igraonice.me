import fs from "node:fs";

const file = new URL("../build/server/index.js", import.meta.url);
const source = fs.readFileSync(file, "utf8");
const next = source.replace(
  /await import\(\s*\/\/ @ts-expect-error[^\n]*\n\s*("\.\/assets\/server-build\.js")\s*\)/g,
  "await import($1)",
);

if (next === source) {
  console.error("Could not find the server-build import to collapse.");
  process.exit(1);
}

fs.writeFileSync(file, next);
console.log("Collapsed server-build import for Vercel file tracing.");
