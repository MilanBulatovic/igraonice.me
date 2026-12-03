import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../build/server/", import.meta.url));
const pattern =
  /await import\(\s*\/\/ @ts-expect-error[^\n]*\n\s*("\.\/(?:assets\/)?server-build\.js")\s*\)/g;

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(fullPath));
    } else if (entry.name.endsWith(".js")) {
      files.push(fullPath);
    }
  }
  return files;
}

let collapsed = 0;
for (const file of walk(root)) {
  const source = fs.readFileSync(file, "utf8");
  const next = source.replace(pattern, "await import($1)");
  if (next !== source) {
    fs.writeFileSync(file, next);
    collapsed += 1;
    console.log(`Collapsed server-build import in ${path.relative(process.cwd(), file)}`);
  }
}

if (collapsed === 0) {
  console.log("No multiline server-build import found.");
}
