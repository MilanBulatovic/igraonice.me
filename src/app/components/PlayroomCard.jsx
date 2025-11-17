"use client";

import React from "react";
import { MapPin, Star, Heart, Play } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { getOptimizedImageUrl } from "@/utils/imageOptimization";

// Helper function to detect if URL is a video
const isVideoUrl = (url) => {
  if (!url) return false;
  return /\.(mp4|webm|mov|avi|mkv)$/i.test(url) || 
         /\/video\/upload\//.test(url) ||
         /resource_type=video/.test(url);
};

// Helper function to get video thumbnail from Cloudinary
const getVideoThumbnail = (videoUrl) => {
  if (!videoUrl || !isVideoUrl(videoUrl)) return null;
  
  if (/res\.cloudinary\.com/.test(videoUrl)) {
    try {
      // Remove query parameters
      let cleanUrl = videoUrl.split('?')[0];
      
      // Extract base URL (everything before /upload/)
      const uploadIndex = cleanUrl.indexOf('/upload/');
      if (uploadIndex === -1) return null;
      
      // Keep the original base URL (with /video/ or /image/)
      // For video thumbnails, we use /video/upload/ with so_0 transformation
      const baseUrl = cleanUrl.substring(0, uploadIndex);
      
      const pathAfterUpload = cleanUrl.substring(uploadIndex + '/upload/'.length);
      
      // Extract version if present
      const versionMatch = pathAfterUpload.match(/^(v\d+\/)/);
      const version = versionMatch ? versionMatch[1] : '';
      const pathWithoutVersion = versionMatch 
        ? pathAfterUpload.substring(versionMatch[0].length)
        : pathAfterUpload;
      
      // Build thumbnail URL with so_0 (seek offset 0) for first frame
      return `${baseUrl}/upload/so_0/${version}${pathWithoutVersion}`;
    } catch (e) {
      console.error('Error generating video thumbnail:', e);
      return null;
    }
  }
  
  return null;
};

export default function PlayroomCard({
  playroom,
  onClick,
  onFavoriteToggle,
  isFavorite,
  favoriteButtonClassName = "",
}) {
  const { t } = useTranslation();

  // Extract image/video data
  const image = playroom.image || playroom.firstImage;
  const isFirstVideo = playroom.isFirstVideo || (image && isVideoUrl(image));
  const videoThumbnail = isFirstVideo ? getVideoThumbnail(image) : null;
  const optimizedImage = image 
    ? (isFirstVideo ? image : getOptimizedImageUrl(image, 'thumbnail'))
    : null;

  // Extract playroom data
  const name = playroom.name;
  const rating = playroom.rating ? parseFloat(playroom.rating).toFixed(2) : '0.00';
  
  // Format location: show city and neighborhood
  const formatLocation = (location, neighborhood) => {
    if (!location) return "Unknown Location";
    
    // Remove ", Montenegro" from location
    const city = location;
    
    // Show neighborhood if available
    if (neighborhood && neighborhood.trim()) {
      return `${city} • ${neighborhood.trim()}`;
    }
    
    // No neighborhood, just city
    return city;
  };
  
  // Use formatted location if distance is already formatted, otherwise format it
  const distance = playroom.distance || formatLocation(playroom.location, playroom.neighborhood);
  const price = playroom.price;

  return (
    <div
      className="group cursor-pointer"
      onClick={onClick}
    >
      <div className="relative mb-3">
        <div className="aspect-square rounded-xl overflow-hidden bg-gray-200">
          {optimizedImage ? (
            isFirstVideo ? (
              <div className="relative w-full h-full">
                <video
                  src={optimizedImage}
                  poster={videoThumbnail || undefined}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  muted
                  playsInline
                  preload="metadata"
                />
                {/* Play icon overlay */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                  <div className="bg-black/50 rounded-full p-2 backdrop-blur-sm">
                    <Play size={20} className="text-white fill-white ml-0.5" />
                  </div>
                </div>
              </div>
            ) : (
              <img
                src={optimizedImage}
                alt={name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            )
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-200">
              <span>{t("playroom.noImage")}</span>
            </div>
          )}
        </div>
        {onFavoriteToggle && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onFavoriteToggle();
            }}
            className={`absolute top-3 right-3 p-2 hover:scale-110 transition-transform ${favoriteButtonClassName}`}
          >
            <Heart
              size={24}
              className={`${isFavorite ? "fill-red-500 text-red-500" : "fill-white/70 text-white stroke-2"} drop-shadow-sm`}
            />
          </button>
        )}
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-gray-900 truncate pr-2">
            {name}
          </p>
          <div className="flex items-center space-x-1">
            <Star size={12} className="text-black fill-current" />
            <span className="text-sm font-medium">
              {rating}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <MapPin size={14} className="text-gray-500 flex-shrink-0" />
          <p className="text-sm text-gray-600">{distance}</p>
        </div>

        <div className="pt-1">
          <span className="text-sm font-semibold text-gray-900">
            {price && price > 0 ? `€${price}` : t("common.labels.priceOnRequest")}
          </span>
          {price && price > 0 && (
            <span className="text-sm text-gray-600"> {t("common.labels.perHour")}</span>
          )}
        </div>
      </div>
    </div>
  );
}

