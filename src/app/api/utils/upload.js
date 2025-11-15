async function upload({
  url,
  buffer,
  base64
}) {
  try {
    console.log('[Upload] Starting upload to api.createanything.com', {
      hasBuffer: !!buffer,
      hasUrl: !!url,
      hasBase64: !!base64
    });
    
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
    
    console.log('[Upload] Request details:', {
      hasBuffer: !!buffer,
      hasBase64: !!base64,
      hasUrl: !!url,
      contentType: headers["Content-Type"] || 'unknown',
      bodySize: body ? (typeof body === 'string' ? body.length : Buffer.isBuffer(body) ? body.length : body.length) : 0,
      bodyType: typeof body,
      isBuffer: Buffer.isBuffer(body)
    });
    
    console.log('[Upload] Sending request to api.createanything.com/v0/upload...');
    console.log('[Upload] Request body preview:', {
      bodyType: typeof body,
      bodyLength: typeof body === 'string' ? body.length : 'not string',
      bodyPreview: typeof body === 'string' ? body.substring(0, 200) : 'not string',
      hasBase64: base64 ? true : false,
      base64Length: base64 ? (typeof base64 === 'string' ? base64.length : 'not string') : 0,
      base64Preview: base64 && typeof base64 === 'string' ? base64.substring(0, 100) : 'not string'
    });
    
    const response = await fetch(`https://api.createanything.com/v0/upload`, {
      method: "POST",
      headers,
      body
    });
    
    console.log('[Upload] Response status:', response.status, response.statusText);
    console.log('[Upload] Response headers:', Object.fromEntries(response.headers.entries()));
    
    if (!response.ok) {
      console.error('[Upload] API error:', response.status, response.statusText);
      let errorText = '';
      let errorJson = null;
      try {
        const contentType = response.headers.get('content-type');
        console.log('[Upload] Error response content-type:', contentType);
        if (contentType && contentType.includes('application/json')) {
          errorJson = await response.json();
          errorText = JSON.stringify(errorJson);
          console.error('[Upload] Error response JSON:', errorJson);
        } else {
          errorText = await response.text();
          console.error('[Upload] Error response text:', errorText.substring(0, 500));
        }
      } catch (e) {
        console.error('[Upload] Could not read error response:', e);
      }
      
      // Include the actual error message from the API if available
      const errorMessage = errorJson?.error || errorJson?.message || errorText || `${response.status} ${response.statusText}`;
      throw new Error(`Upload API error: ${errorMessage}`);
    }
    
  const data = await response.json();
    console.log('[Upload] API response:', { 
      url: data.url ? `${data.url.substring(0, 50)}...` : null, 
      mimeType: data.mimeType,
      hasUrl: !!data.url,
      responseKeys: Object.keys(data),
      fullResponse: data
    });
    
    // Check if response has error field
    if (data.error) {
      console.error('[Upload] Response contains error:', data.error);
      throw new Error(data.error);
    }
    
    if (!data.url) {
      console.error('[Upload] No URL in response:', data);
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