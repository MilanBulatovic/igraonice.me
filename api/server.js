export default async function handler(req, res) {
  try {
    console.log("Attempting to import build...");
    const build = await import("../build/server/index.js");
    console.log("Build imported successfully!");
    
    return res.status(200).json({ 
      success: true,
      message: "Build imported without crash!",
      buildKeys: Object.keys(build),
      hasDefault: !!build.default
    });
  } catch (error) {
    console.error("Import error:", error);
    return res.status(500).json({ 
      error: error.message,
      stack: error.stack 
    });
  }
}

