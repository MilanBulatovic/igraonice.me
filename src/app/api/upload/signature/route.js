import { v2 as cloudinary } from 'cloudinary';
import { createHash } from 'crypto';
import { requireAuth } from '../../utils/auth.js';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * GET /api/upload/signature
 * Generates Cloudinary upload signature for client-side direct upload
 * This allows large files (>4MB) to be uploaded directly to Cloudinary
 * without going through Vercel serverless function (which has 4.5MB limit)
 */
export async function GET(request) {
  try {
    // Authenticate user
    const authResult = await requireAuth(request);
    if (authResult instanceof Response) {
      return authResult;
    }
    const user = authResult;

    // Get query parameters
    const url = new URL(request.url);
    const resourceTypeParam = url.searchParams.get('resource_type');
    // Normalize immediately - convert to lowercase and trim
    const resourceType = resourceTypeParam ? String(resourceTypeParam).trim().toLowerCase() : 'auto';
    const folder = url.searchParams.get('folder') || 'playbnb';
    const publicId = url.searchParams.get('public_id') || `${user.id}_${Date.now()}`;

    // Generate upload signature
    // IMPORTANT: Parameters must match exactly what will be sent in FormData
    // NOTE: api_key is NOT included in signature, only in the request
    const timestamp = Math.round(new Date().getTime() / 1000);
    
    // Build params object - must include all params that will be sent (except api_key and file)
    // According to Cloudinary docs: exclude file, cloud_name, resource_type, and api_key
    // IMPORTANT: resource_type is determined by the URL endpoint (/video/upload vs /image/upload)
    // It should NEVER be included in FormData or signature
    // Parameters must be sorted alphabetically for signature generation
    // Reference: https://cloudinary.com/documentation/signatures
    const params = {};
    
    // CRITICAL: resource_type is NEVER included in signature
    // The resource type is specified in the URL endpoint, not as a parameter
    // /video/upload = video, /image/upload = image
    
    // Add folder if specified
    if (folder) {
      params.folder = folder;
    }
    
    // Add overwrite as boolean false - will be converted to string "false" when formatting
    params.overwrite = false;
    
    // Add public_id
    if (publicId) {
      params.public_id = publicId;
    }
    
    // Add timestamp
    params.timestamp = timestamp.toString();

    // Validate that we have required environment variables
    // Check for empty strings as well (Vercel might set them as empty strings)
    if (!process.env.CLOUDINARY_API_SECRET || process.env.CLOUDINARY_API_SECRET.trim() === '') {
      throw new Error('CLOUDINARY_API_SECRET is not configured or is empty');
    }
    if (!process.env.CLOUDINARY_API_KEY || process.env.CLOUDINARY_API_KEY.trim() === '') {
      throw new Error('CLOUDINARY_API_KEY is not configured or is empty');
    }
    if (!process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME.trim() === '') {
      throw new Error('CLOUDINARY_CLOUD_NAME is not configured or is empty');
    }

    // Generate signature manually using crypto (more reliable than SDK)
    // Parameters must be sorted alphabetically and formatted as key=value&key=value
    const sortedKeys = Object.keys(params).sort();
    
    // Verify resource_type is NOT in params (it should never be included)
    if ('resource_type' in params) {
      throw new Error('resource_type should not be included in signature params - it\'s specified in the URL endpoint');
    }
    
    // Verify resource_type is NOT in sortedKeys (it should never be there)
    if (sortedKeys.includes('resource_type')) {
      throw new Error('resource_type should not be in signature - it\'s specified in the URL endpoint');
    }
    
    const paramsString = sortedKeys
      .map(key => {
        // Convert boolean false to string "false" for signature
        const value = params[key];
        const formattedValue = value === false ? 'false' : String(value);
        return `${key}=${formattedValue}`;
      })
      .join('&');
    
    // CRITICAL CHECK: resource_type should NEVER be in paramsString
    // The resource type is determined by the URL endpoint, not the signature
    if (paramsString.includes('resource_type=')) {
      throw new Error('resource_type should not be in signature string - it\'s specified in the URL endpoint');
    }
    
    // Get API secret - ensure it's trimmed and valid
    const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
    if (!apiSecret) {
      throw new Error('CLOUDINARY_API_SECRET is missing or empty');
    }
    
    // String to sign: params + API secret (exactly as Cloudinary expects)
    const stringToSign = paramsString + apiSecret;
    
    // Generate SHA-1 hash (default for most Cloudinary accounts)
    const signature = createHash('sha1')
      .update(stringToSign)
      .digest('hex');
    
    // FINAL VERIFICATION: Ensure resource_type is NOT in the signature
    // It should be specified in the URL endpoint, not in the signature
    if (paramsString.includes('resource_type=')) {
      throw new Error('Cannot return signature: resource_type should not be in signature string - use URL endpoint instead');
    }

    return Response.json({
      signature,
      timestamp,
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      folder,
      public_id: publicId,
      resource_type: resourceType,
    }, { status: 200 });

  } catch (error) {
    console.error('[Upload Signature API] Error:', error);
    return Response.json(
      { 
        error: 'Failed to generate upload signature',
        message: error.message || 'Unknown error',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}

