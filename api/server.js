export default async function handler(req, res) {
  try {
    const build = await import("../build/server/index.js");
    
    // Konvertuj Node.js request u Web API Request
    const protocol = req.headers['x-forwarded-proto'] || 'https';
    const host = req.headers.host || 'localhost';
    const url = new URL(req.url || "/", `${protocol}://${host}`);
    
    // Read body if present
    let body = null;
    if (req.method !== "GET" && req.method !== "HEAD") {
      const chunks = [];
      for await (const chunk of req) {
        chunks.push(chunk);
      }
      body = Buffer.concat(chunks);
    }
    
    const request = new Request(url.toString(), {
      method: req.method,
      headers: new Headers(req.headers),
      body: body,
    });
    
    const response = await build.default.fetch(request);
    
    res.status(response.status);
    response.headers.forEach((value, key) => {
      res.setHeader(key, value);
    });
    
    const responseBody = await response.text();
    res.send(responseBody);
  } catch (error) {
    console.error("Error:", error);
    res.status(500).send("Internal Server Error: " + error.message);
  }
}
