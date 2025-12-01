"use client";

import React from "react";

/**
 * Ads Banner Component
 * Displays placeholder advertisement banners
 * 
 * @param {string} position - 'left' or 'right' to determine banner position
 * @param {string} className - Additional CSS classes
 * @param {boolean} showBanners - Whether to show the banners (default: true)
 * @param {string} format - 'vertical' or 'horizontal' to determine banner format (default: 'vertical')
 */
export default function AdsBanner({ position = "left", className = "", showBanners = true, format = "vertical" }) {
  // Don't render if showBanners is false
  if (!showBanners) {
    return null;
  }
  
  // Placeholder banner dimensions
  let bannerWidth, bannerHeight, bannerText;
  
  if (format === "horizontal") {
    // Horizontal banner (16:9 aspect ratio)
    bannerWidth = 180; // 16:9 width
    bannerHeight = 180; // 16:9 height (320 * 9 / 16 = 180)
    bannerText = "Horizontalni banner (16:9)";
  } else {
    // Vertical banner
    bannerWidth = 180; // Standard skyscraper width
    // Use different height based on position (left = 400px, right = 600px)
    bannerHeight = position === "left" ? 400 : 600;
    bannerText = "Vertikalni banner";
  }

  return (
    <aside
      className={`hidden lg:block sticky ${className}`}
      style={{ height: "fit-content", top: "10rem" }}
      aria-label={`${position} advertisement banner`}
    >
      <div
        className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-center p-4"
        style={{
          width: format === "horizontal" ? "100%" : `${bannerWidth}px`,
          minHeight: `${bannerHeight}px`,
        }}
      >
        {/* Placeholder Content */}
        <div className="flex flex-col items-center justify-center h-full space-y-4">
          <div className="text-gray-400 text-xs font-medium uppercase tracking-wider">
            Reklama
          </div>
          <div className="text-gray-300 text-2xl font-bold">
            {bannerWidth} × {bannerHeight}
          </div>
          <div className="text-gray-400 text-xs">
            {bannerText}
          </div>
        </div>
      </div>
    </aside>
  );
}

