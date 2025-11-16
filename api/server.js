import { readdir } from "fs/promises";
import { join } from "path";

export default async function handler(req, res) {
  try {
    // Proveri šta postoji u build folderu
    const buildPath = join(process.cwd(), "build");
    const buildContents = await readdir(buildPath);
    
    let serverContents = [];
    try {
      const serverPath = join(buildPath, "server");
      serverContents = await readdir(serverPath);
    } catch (e) {
      serverContents = ["Error: " + e.message];
    }
    
    return res.status(200).json({ 
      cwd: process.cwd(),
      buildExists: buildContents,
      serverExists: serverContents
    });
  } catch (error) {
    return res.status(500).json({ 
      error: error.message 
    });
  }
}
