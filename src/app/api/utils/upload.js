async function upload({
  url,
  buffer,
  base64
}) {
  try {
    // Prepare headers and body based on input type
    let headers = {};
    let body;
    
    if (buffer) {
      // For buffer, send directly as octet-stream
      // This matches how the endpoint expects it (application/octet-stream)
      headers["Content-Type"] = "application/octet-stream";
      body = buffer;
    } else if (base64) {
      // For base64, strip data URL prefix if present (e.g., "data:image/png;base64,")
      let cleanBase64 = base64;
      if (typeof base64 === 'string' && base64.includes(',')) {
        // Extract just the base64 part after the comma
        cleanBase64 = base64.split(',')[1];
      }
      
      // For base64, send as JSON - try both 'base64' and 'data' fields
      headers["Content-Type"] = "application/json";
      // Some APIs expect 'data' instead of 'base64'
      body = JSON.stringify({ 
        base64: cleanBase64,
        data: cleanBase64 
      });
    } else if (url) {
      // For URL, send as JSON
      headers["Content-Type"] = "application/json";
      body = JSON.stringify({ url });
    } else {
      throw new Error("No valid input provided (buffer, base64, or url)");
    }
    
    const response = await fetch(`https://api.createanything.com/v0/upload`, {
      method: "POST",
      headers,
      body
    });
    
    if (!response.ok) {
      let errorText = '';
      let errorJson = null;
      try {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          errorJson = await response.json();
          errorText = JSON.stringify(errorJson);
        } else {
          errorText = await response.text();
        }
      } catch (e) {
        // Could not read error response
      }
      
      // Include the actual error message from the API if available
      const errorMessage = errorJson?.error || errorJson?.message || errorText || `${response.status} ${response.statusText}`;
      throw new Error(`Upload API error: ${errorMessage}`);
    }
    
  const data = await response.json();
    
    // Check if response has error field
    if (data.error) {
      throw new Error(data.error);
    }
    
    if (!data.url) {
      throw new Error('Upload API did not return a URL');
    }
    
  return {
    url: data.url,
    mimeType: data.mimeType || null
  };
  } catch (error) {
    console.error('[Upload] Error in upload function:', error);
    // Re-throw so it can be caught by the endpoint
    throw error;
  }
}
export { upload };
export default upload;