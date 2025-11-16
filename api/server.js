export default async function handler(req, res) {
  try {
    console.log("Attempting to import build...");
    const build = await import("../build/server/index.js");
    console.log("Build imported successfully:", Object.keys(build));
    
    return res.status(200).json({ 
      success: true,
      buildKeys: Object.keys(build),
      hasFetch: typeof build.default?.fetch === "function",
      hasHandler: typeof build.default?.handler === "function"
    });
  } catch (error) {
    console.error("Import error:", error);
    return res.status(500).json({ 
      error: error.message,
      stack: error.stack 
    });
  }
}