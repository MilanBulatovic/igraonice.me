/**
 * Optimize Cloudinary image URLs for better performance
 * Adds transformations for size, quality, and format optimization
 */

/**
 * Check if URL is from Cloudinary
 */
export function isCloudinaryUrl(url) {
  if (!url || typeof url !== 'string') return false;
  return url.includes('res.cloudinary.com') || url.includes('cloudinary.com');
}

/**
 * Extract public_id from Cloudinary URL
 */
function extractPublicId(url) {
  if (!isCloudinaryUrl(url)) return null;
  
  // Cloudinary URL format: https://res.cloudinary.com/{cloud_name}/{resource_type}/{type}/v{version}/{public_id}.{format}
  // Or: https://res.cloudinary.com/{cloud_name}/image/upload/{public_id}.{format}
  const match = url.match(/\/v\d+\/(.+)$|\/upload\/(.+)$/);
  if (match) {
    return match[1] || match[2];
  }
  return null;
}

/**
 * Optimize Cloudinary image URL with transformations
 * @param {string} url - Original Cloudinary URL
 * @param {object} options - Optimization options
 * @param {number} options.width - Target width in pixels
 * @param {number} options.height - Target height in pixels
 * @param {number|string} options.quality - Quality (1-100 or 'auto', default: 'auto')
 * @param {string} options.format - Format (auto, webp, jpg, png, default: auto)
 * @param {string} options.crop - Crop mode (fill, scale, fit, default: fill)
 * @returns {string} - Optimized Cloudinary URL
 */
export function optimizeCloudinaryUrl(url, options = {}) {
  if (!url || typeof url !== 'string') {
    console.warn('[ImageOptimization] optimizeCloudinaryUrl: Invalid URL input', url);
    return url;
  }
  
  // If not Cloudinary URL, return as is
  if (!isCloudinaryUrl(url)) {
    return url;
  }
  
  const {
    width,
    height,
    quality = 'auto',
    format = 'auto',
    crop = 'fill'
  } = options;
  
  // Extract public_id - everything after /upload/
  // Example: v1763170556/playbnb/filename.jpg
  // Or with existing transformations: w_400,h_400/v1763170556/playbnb/filename.jpg
  const extractPublicId = (url) => {
    try {
      const parts = url.split('/upload/');
      if (parts.length !== 2) return null;
      
      let publicId = parts[1];
      
      // Remove query parameters if any
      if (publicId.includes('?')) {
        publicId = publicId.split('?')[0];
      }
      
      // Remove existing transformations if present
      // Transformations look like: w_400,h_400,c_fill/ or f_auto,q_auto/
      const transformationPattern = /^([wchqfg]_[^\/,]+(?:,[wchqfg]_[^\/,]+)*)\//;
      const transformationMatch = publicId.match(transformationPattern);
      if (transformationMatch) {
        // Remove transformations, keep the rest (version + folder + filename)
        publicId = publicId.substring(transformationMatch[0].length);
      }
      
      return publicId;
    } catch (error) {
      console.warn('[ImageOptimization] Error extracting public_id:', error);
      return null;
    }
  };
  
  const publicId = extractPublicId(url);
  if (!publicId) {
    console.warn('[ImageOptimization] Could not extract public_id from URL:', url);
    return url;
  }
  
  // Build transformation array - order: f_auto,q_auto,w_1200,c_fill,g_auto
  const transform = [];
  
  transform.push(`f_${format}`);
  transform.push(`q_${quality}`);
  if (width) transform.push(`w_${width}`);
  if (height) transform.push(`h_${height}`);
  
  if (crop === 'fill') {
    transform.push('c_fill');
    transform.push('g_auto'); // Smart cropping
  } else {
    transform.push('c_fit');
  }
  
  // Build final URL: https://res.cloudinary.com/{cloud}/image/upload/{transformations}/{publicId}
  // Format: /upload/f_auto,q_auto,w_1200,c_fill,g_auto/v1763170556/playbnb/filename.jpg
  const optimizedUrl = `https://res.cloudinary.com/milanbuli/image/upload/${transform.join(',')}/${publicId}`;
  
  // Validate
  if (!optimizedUrl || optimizedUrl === 'https://res.cloudinary.com/milanbuli/image/upload/') {
    console.warn('[ImageOptimization] Invalid URL generated, using original');
    return url;
  }
  
  if (process.env.NODE_ENV === 'development') {
    console.log('[ImageOptimization]', {
      original: url.substring(0, 80),
      optimized: optimizedUrl.substring(0, 150),
      publicId: publicId.substring(0, 60)
    });
  }
  
  return optimizedUrl;
}

/**
 * Get optimized image URL for different use cases
 */
export function getOptimizedImageUrl(url, useCase = 'thumbnail') {
  // Return null if no URL (don't optimize empty values)
  if (!url || typeof url !== 'string' || url.trim() === '') {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[ImageOptimization] getOptimizedImageUrl: Empty URL provided');
    }
    return null;
  }
  
  // If URL already has Cloudinary transformations, check if we should re-optimize
  // For now, we'll always optimize Cloudinary URLs
  if (!isCloudinaryUrl(url)) {
    // Not a Cloudinary URL, return as is (could be external URL like Unsplash)
    if (process.env.NODE_ENV === 'development') {
      console.log('[ImageOptimization] Not a Cloudinary URL, returning as is:', url.substring(0, 100));
    }
    return url;
  }
  
  const presets = {
    // Small thumbnail (playroom cards)
    thumbnail: {
      width: 400,
      height: 400,
      quality: 'auto', // Use auto quality for better optimization
      format: 'auto',
      crop: 'fill'
    },
    // Medium image (detail page grid)
    medium: {
      width: 800,
      height: 800,
      quality: 'auto',
      format: 'auto',
      crop: 'fill'
    },
    // Large image (detail page main)
    large: {
      width: 1200,
      height: 1200,
      quality: 'auto',
      format: 'auto',
      crop: 'fill'
    },
    // Full size (lightbox/popup)
    full: {
      quality: 'auto',
      format: 'auto'
    }
  };
  
  const preset = presets[useCase] || presets.medium;
  const optimized = optimizeCloudinaryUrl(url, preset);
  
  // If optimization failed, return original URL
  return optimized || url;
}

