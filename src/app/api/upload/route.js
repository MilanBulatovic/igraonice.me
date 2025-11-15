import { v2 as cloudinary } from 'cloudinary';
import { requireAuth } from '../utils/auth.js';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request) {
  try {
    // Authenticate user
    const authResult = await requireAuth(request);
    if (authResult instanceof Response) {
      return authResult;
    }
    const user = authResult;

    // Parse form data
    const formData = await request.formData();
    const file = formData.get('file');
    
    if (!file) {
      return Response.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file type
    const isValidType = file.type.startsWith('image/') || file.type.startsWith('video/');
    if (!isValidType) {
      return Response.json(
        { error: 'Invalid file type. Only images and videos are allowed.' },
        { status: 400 }
      );
    }

    // Validate file size (max 10MB for images, 50MB for videos)
    const maxSize = file.type.startsWith('video/') ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return Response.json(
        { 
          error: `File too large: ${(file.size / 1024 / 1024).toFixed(2)}MB. Max size: ${(maxSize / 1024 / 1024).toFixed(0)}MB` 
        },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: file.type.startsWith('video/') ? 'video' : 'auto',
          folder: 'playbnb', // Organize files in folder
          public_id: `${user.id}_${Date.now()}`, // Unique filename
          overwrite: false,
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      );

      uploadStream.end(buffer);
    });

    // Generate video thumbnail URL for Cloudinary videos
    let thumbnailUrl = null;
    if (uploadResult.resource_type === 'video' && uploadResult.secure_url) {
      try {
        // Cloudinary video thumbnail: add so_0 transformation and change extension to jpg
        // Format: https://res.cloudinary.com/cloud/video/upload/v123/folder/file.mp4
        // Thumbnail: https://res.cloudinary.com/cloud/video/upload/so_0/v123/folder/file.jpg
        const urlParts = uploadResult.secure_url.split('/upload/');
        if (urlParts.length === 2) {
          let path = urlParts[1];
          // Remove query params
          if (path.includes('?')) {
            path = path.split('?')[0];
          }
          
          // Extract version if present
          const versionMatch = path.match(/^(v\d+\/)/);
          const version = versionMatch ? versionMatch[1] : '';
          const pathWithoutVersion = version ? path.substring(version.length) : path;
          
          // Build thumbnail path
          const thumbnailPath = version
            ? `so_0/${version}${pathWithoutVersion.replace(/\.(mp4|webm|mov|avi|mkv)$/i, '.jpg')}`
            : `so_0/${pathWithoutVersion.replace(/\.(mp4|webm|mov|avi|mkv)$/i, '.jpg')}`;
          
          thumbnailUrl = urlParts[0] + '/upload/' + thumbnailPath;
        }
      } catch (error) {
        console.warn('[Upload API] Error generating thumbnail URL:', error);
      }
    }

    // Return media URL and metadata
    return Response.json({
      success: true,
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id,
      resourceType: uploadResult.resource_type,
      format: uploadResult.format,
      width: uploadResult.width,
      height: uploadResult.height,
      bytes: uploadResult.bytes,
      duration: uploadResult.duration, // For videos
      thumbnailUrl: thumbnailUrl,
    }, { status: 200 });

  } catch (error) {
    console.error('[Upload API] Error:', error);
    return Response.json(
      { 
        error: 'Upload failed',
        message: error.message || 'Unknown error',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}

