"use client";

import React from "react";
import { useTranslation } from "@/i18n/useTranslation";

const PLACES_POLICIES =
  "https://developers.google.com/maps/documentation/places/web-service/policies";
const MAPS_PLATFORM_TERMS = "https://cloud.google.com/maps-platform/terms";

/**
 * Public attribution for Google Maps / Places API usage (reviews, map, opening hours).
 */
export default function GoogleMapsAttribution({ className = "" }) {
  const { t } = useTranslation();

  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-start gap-2 text-[11px] sm:text-xs text-gray-500 leading-snug ${className}`}
      role="note"
    >
   
      <div className="min-w-0 space-y-1">
        <p className="text-gray-600">{t("playroom.googleAttributionNotice")}</p>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <a
            href={PLACES_POLICIES}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#FF5A5F] hover:underline font-medium"
          >
            {t("playroom.googleAttributionPlacesLink")}
          </a>
          <span className="text-gray-400" aria-hidden>
            ·
          </span>
          <a
            href={MAPS_PLATFORM_TERMS}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#FF5A5F] hover:underline font-medium"
          >
            {t("playroom.googleAttributionPlatformLink")}
          </a>
        </div>
      </div>
    </div>
  );
}
