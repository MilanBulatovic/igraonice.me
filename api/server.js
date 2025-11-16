export default async function handler(req, res) {
  try {
    // Lazy load build to avoid timeout
    const build = await import("../build/server/index.js");
    const server = build.default;
    
    // Convert Node.js request to Web API Request
    const protocol = req.headers['x-forwarded-proto'] || 'https';
    const host = req.headers.host || req.headers['x-forwarded-host'] || 'localhost';
    const url = new URL(req.url || '/', `${protocol}://${host}`);
    
    // Copy all headers
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value) {
        if (Array.isArray(value)) {
          value.forEach(v => headers.append(key, v));
        } else {
          headers.set(key, value);
        }
      }
    }
    
    // Get request body if present
    // Vercel may parse JSON automatically, but we need raw body for Hono
    let body = null;
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      // Try to get raw body first (if available)
      if (req.body !== undefined) {
        if (typeof req.body === 'string') {
          body = req.body;
        } else if (Buffer.isBuffer(req.body)) {
          body = req.body;
        } else {
          // If it's already parsed, stringify it back
          body = JSON.stringify(req.body);
          if (!headers.has('Content-Type')) {
            headers.set('Content-Type', 'application/json');
          }
        }
      }
    }
    
    // Create Web API Request
    const request = new Request(url.toString(), {
      method: req.method,
      headers: headers,
      body: body,
    });
    
    // Call Hono server's fetch method
    const response = await server.fetch(request);
    
    // Convert Web API Response to Node.js response
    res.status(response.status);
    
    // Copy all headers
    response.headers.forEach((value, key) => {
      res.setHeader(key, value);
    });
    
    // Send response body
    const responseBody = await response.text();
    res.send(responseBody);
    
  } catch (error) {
    console.error("Handler error:", error);
    res.status(500).json({ 
      error: error.message,
      stack: error.stack 
    });
  }
}

