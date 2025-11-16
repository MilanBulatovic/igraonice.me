let cachedBuild = null;

export default async function handler(req, res) {
  try {
    if (!cachedBuild) {
      console.log("Loading build for the first time...");
      cachedBuild = await import("../build/server/index.js");
      console.log("Build loaded, keys:", Object.keys(cachedBuild));
    }
    
    // Probaj da pozoveš handler
    const build = cachedBuild.default || cachedBuild;
    
    // Kreiraj Web API Request
    const url = new URL(req.url || "/", `https://${req.headers.host}`);
    const request = new Request(url.toString(), {
      method: req.method,
      headers: new Headers(req.headers),
    });
    
    // Pokušaj različite načine pozivanja
    let response;
    if (typeof build.fetch === "function") {
      response = await build.fetch(request);
    } else if (typeof build.handler === "function") {
      response = await build.handler(request);
    } else {
      throw new Error("No fetch or handler method found");
    }
    
    // Vrati response
    res.status(response.status);
    for (const [key, value] of response.headers.entries()) {
      res.setHeader(key, value);
    }
    const body = await response.text();
    res.send(body);
    
  } catch (error) {
    console.error("Handler error:", error);
    return res.status(500).send("Error: " + error.message);
  }
}