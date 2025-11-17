"use client";

import React from "react";

/**
 * Vertical Ads Banner Component
 * Displays placeholder advertisement banners
 * 
 * @param {string} position - 'left' or 'right' to determine banner position
 * @param {string} className - Additional CSS classes
 * @param {boolean} showBanners - Whether to show the banners (default: true)
 */
export default function AdsBanner({ position = "left", className = "", showBanners = true }) {
  // Don't render if showBanners is false
  if (!showBanners) {
    return null;
  }
  // Placeholder banner dimensions - vertical banner
  // Standard vertical ad sizes: 160x600 (Wide Skyscraper), 300x600 (Half Page)
  const bannerWidth = 160; // Standard skyscraper width
  const bannerHeight = 600; // Standard skyscraper height

  return (
    <aside
      className={`hidden lg:block sticky ${className}`}
      style={{ height: "fit-content", top: "10rem" }}
      aria-label={`${position} advertisement banner`}
    >
      <div
        className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-center p-4"
        style={{
          width: `${bannerWidth}px`,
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
            Vertikalni banner
          </div>
        </div>
      </div>
    </aside>
  );
}

