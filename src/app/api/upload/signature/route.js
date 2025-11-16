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

    // Debug: Log incoming request with raw values
    console.log('[Upload Signature] ===== INCOMING REQUEST =====');
    console.log('[Upload Signature] Full URL:', request.url);
    console.log('[Upload Signature] Raw resource_type param:', resourceTypeParam);
    console.log('[Upload Signature] Raw resource_type type:', typeof resourceTypeParam);
    console.log('[Upload Signature] Normalized resource_type:', resourceType);
    console.log('[Upload Signature] Normalized resource_type type:', typeof resourceType);
    console.log('[Upload Signature] Normalized resource_type length:', resourceType?.length);
    console.log('[Upload Signature] Is video? (strict)', resourceType === 'video');
    console.log('[Upload Signature] Is video? (includes)', resourceType?.includes('video'));
    console.log('[Upload Signature] Full query string:', url.search);
    console.log('[Upload Signature] All query params:', Object.fromEntries(url.searchParams));
    
    // CRITICAL: Force check - if the param contains 'video' in any form, treat it as video
    const isVideoUpload = resourceType === 'video' || resourceTypeParam?.toLowerCase().includes('video');
    console.log('[Upload Signature] isVideoUpload (forced check):', isVideoUpload);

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
    console.log('[Upload Signature] ===== PROCESSING PARAMS =====');
    console.log('[Upload Signature] resourceType (for endpoint selection only):', resourceType);
    console.log('[Upload Signature] Note: resource_type is NOT included in signature - it\'s in the URL endpoint');
    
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
    
    // Log params after all additions
    console.log('[Upload Signature] Params after all additions:', JSON.stringify(params, null, 2));
    console.log('[Upload Signature] Has resource_type?', 'resource_type' in params);
    if ('resource_type' in params) {
      console.log('[Upload Signature] resource_type value:', params.resource_type);
    }
    
    // Add timestamp
    params.timestamp = timestamp.toString();
    
    // Debug: Log all params before signature generation
    console.log('[Upload Signature] ===== PARAMS BEFORE SIGNATURE =====');
    console.log('[Upload Signature] All params:', JSON.stringify(params, null, 2));
    console.log('[Upload Signature] Params keys:', Object.keys(params));
    console.log('[Upload Signature] Has resource_type?', 'resource_type' in params);
    console.log('[Upload Signature] resource_type value:', params.resource_type);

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
    console.log('[Upload Signature] ===== VERIFYING PARAMS =====');
    console.log('[Upload Signature] Params keys:', Object.keys(params));
    console.log('[Upload Signature] Has resource_type in params?', 'resource_type' in params);
    
    if ('resource_type' in params) {
      console.error('[Upload Signature] ❌ ERROR: resource_type should NOT be in params!');
      console.error('[Upload Signature] Resource type is determined by URL endpoint, not FormData parameter');
      console.error('[Upload Signature] Params:', JSON.stringify(params, null, 2));
      throw new Error('resource_type should not be included in signature params - it\'s specified in the URL endpoint');
    }
    
    console.log('[Upload Signature] ✓ Verification passed - resource_type correctly excluded from signature');
    
    console.log('[Upload Signature] ===== BUILDING PARAMS STRING =====');
    console.log('[Upload Signature] Sorted keys:', sortedKeys);
    
    // Verify resource_type is NOT in sortedKeys (it should never be there)
    if (sortedKeys.includes('resource_type')) {
      console.error('[Upload Signature] ❌❌❌ FATAL: resource_type should NOT be in sortedKeys!');
      console.error('[Upload Signature] Sorted keys:', sortedKeys);
      console.error('[Upload Signature] Params:', JSON.stringify(params, null, 2));
      throw new Error('resource_type should not be in signature - it\'s specified in the URL endpoint');
    }
    console.log('[Upload Signature] ✓ resource_type correctly excluded from signature');
    
    const paramsString = sortedKeys
      .map(key => {
        // Convert boolean false to string "false" for signature
        const value = params[key];
        const formattedValue = value === false ? 'false' : String(value);
        const pair = `${key}=${formattedValue}`;
        console.log(`[Upload Signature] Formatting param: ${pair}`);
        if (key === 'resource_type') {
          console.log(`[Upload Signature] ✓✓✓ FOUND resource_type in sortedKeys with value: ${formattedValue}`);
        }
        return pair;
      })
      .join('&');
    console.log('[Upload Signature] Final paramsString BEFORE verification:', paramsString);
    
    // CRITICAL CHECK: resource_type should NEVER be in paramsString
    // The resource type is determined by the URL endpoint, not the signature
    if (paramsString.includes('resource_type=')) {
      console.error('[Upload Signature] ❌❌❌ FATAL ERROR: resource_type should NOT be in paramsString!');
      console.error('[Upload Signature] ParamsString:', paramsString);
      console.error('[Upload Signature] Resource type is specified in URL endpoint (/video/upload vs /image/upload)');
      console.error('[Upload Signature] Sorted keys were:', sortedKeys);
      console.error('[Upload Signature] Full params object:', JSON.stringify(params, null, 2));
      throw new Error('resource_type should not be in signature string - it\'s specified in the URL endpoint');
    }
    console.log('[Upload Signature] ✓✓✓ CONFIRMED: resource_type correctly excluded from paramsString');
    
    // Get API secret - ensure it's trimmed and valid
    const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
    if (!apiSecret) {
      throw new Error('CLOUDINARY_API_SECRET is missing or empty');
    }
    
    // String to sign: params + API secret (exactly as Cloudinary expects)
    const stringToSign = paramsString + apiSecret;
    
    // Debug: Log the final string to sign (without secret)
    console.log('[Upload Signature] Final paramsString (for signature):', paramsString);
    
    // Generate SHA-1 hash (default for most Cloudinary accounts)
    const signature = createHash('sha1')
      .update(stringToSign)
      .digest('hex');
    
    // Also generate SHA-256 in case account requires it
    const signatureSHA256 = createHash('sha256')
      .update(stringToSign)
      .digest('hex');
    
    // Debug: Log signature generation (always log for debugging)
    console.log('[Upload Signature] Resource type requested:', resourceType);
    console.log('[Upload Signature] Params object:', JSON.stringify(params, null, 2));
    console.log('[Upload Signature] Sorted keys:', sortedKeys);
    console.log('[Upload Signature] Sorted params string:', paramsString);
    console.log('[Upload Signature] Expected string to sign:', paramsString);
    console.log('[Upload Signature] API Secret exists:', !!apiSecret);
    console.log('[Upload Signature] API Secret length:', apiSecret?.length);
    console.log('[Upload Signature] API Secret first 4 chars:', apiSecret?.substring(0, 4) + '...');
    console.log('[Upload Signature] Generated SHA-1 signature:', signature);
    console.log('[Upload Signature] Generated SHA-256 signature:', signatureSHA256);
    
    // Use SHA-1 by default, but log SHA-256 in case account requires it
    // If SHA-1 doesn't work, try changing to signatureSHA256 below
    
    // FINAL VERIFICATION: Ensure resource_type is NOT in the signature
    // It should be specified in the URL endpoint, not in the signature
    if (paramsString.includes('resource_type=')) {
      console.error('[Upload Signature] ❌❌❌ FATAL: About to return signature WITH resource_type!');
      console.error('[Upload Signature] Final paramsString that was signed:', paramsString);
      console.error('[Upload Signature] Resource type should be in URL endpoint, not signature!');
      throw new Error('Cannot return signature: resource_type should not be in signature string - use URL endpoint instead');
    }
    console.log('[Upload Signature] ✓✓✓ FINAL CHECK PASSED: resource_type correctly excluded from signature');
    
    // Log final response data (without sensitive info)
    console.log('[Upload Signature] ===== RETURNING SIGNATURE =====');
    console.log('[Upload Signature] Signature data:', {
      timestamp,
      folder,
      public_id: publicId,
      resource_type: resourceType,
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      signature_length: signature.length,
      api_key_length: process.env.CLOUDINARY_API_KEY?.length,
      paramsString_used: paramsString, // Show what was actually signed
    });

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

