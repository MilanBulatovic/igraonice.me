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
    // For FormData, we need to use req as a stream
    // For JSON, Vercel may parse it automatically
    let body = null;
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      const contentType = headers.get('content-type') || '';
      
      // For multipart/form-data, use req as ReadableStream
      // Vercel doesn't parse FormData automatically, so we need raw stream
      if (contentType.includes('multipart/form-data')) {
        // In Vercel, req is a stream that we can read directly
        // Convert Node.js ReadableStream to Web API ReadableStream
        try {
          body = new ReadableStream({
            start(controller) {
              // Handle data chunks
              const dataHandler = (chunk) => {
                if (Buffer.isBuffer(chunk)) {
                  controller.enqueue(chunk);
                } else {
                  controller.enqueue(Buffer.from(chunk));
                }
              };
              
              // Handle end
              const endHandler = () => {
                controller.close();
                cleanup();
              };
              
              // Handle errors
              const errorHandler = (err) => {
                controller.error(err);
                cleanup();
              };
              
              // Cleanup function
              const cleanup = () => {
                req.removeListener('data', dataHandler);
                req.removeListener('end', endHandler);
                req.removeListener('error', errorHandler);
              };
              
              req.on('data', dataHandler);
              req.on('end', endHandler);
              req.on('error', errorHandler);
            }
          });
        } catch (streamError) {
          // If stream creation fails, try to use req.body as fallback
          // This shouldn't happen, but provides a fallback
          body = req.body;
        }
      } else if (req.body !== undefined && req.body !== null) {
        // For other content types, use req.body
        if (typeof req.body === 'string') {
          body = req.body;
        } else if (Buffer.isBuffer(req.body)) {
          body = req.body;
        } else if (contentType.includes('application/json')) {
          // If it's JSON and already parsed, stringify it back
          body = JSON.stringify(req.body);
          if (!headers.has('Content-Type')) {
            headers.set('Content-Type', 'application/json');
          }
        } else {
          // For other types, try to use as-is
          body = req.body;
        }
      } else {
        // Vercel leaves JSON on the raw stream. Without this, login gets an empty body.
        const chunks = [];
        for await (const chunk of req) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        }
        if (chunks.length > 0) {
          body = Buffer.concat(chunks);
        }
      }
    }
    
    // Create Web API Request
    const requestInit = {
      method: req.method,
      headers: headers,
    };
    
    // Only add body if it exists
    if (body !== null) {
      requestInit.body = body;
      // Add duplex for streaming body (FormData)
      if (body instanceof ReadableStream) {
        requestInit.duplex = 'half';
      }
    }
    
    const request = new Request(url.toString(), requestInit);
    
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

