"use client";

import React, { useState } from "react";
import { Star } from "lucide-react";
import { APIProvider, Map, Marker, InfoWindow, useMarkerRef } from "@vis.gl/react-google-maps";
import { useTranslation } from "@/i18n/useTranslation";
import { getOptimizedImageUrl } from "@/utils/imageOptimization";

// Component for Marker with Hover functionality
function MapMarkerWithHover({
  playroom,
  position,
  onNavigate,
  onHover,
  onHoverEnd,
  isHovered,
  renderStars,
  rating,
  totalReviews,
  optimizedImage,
  liveCrowdStatus,
  crowdStatusColors,
  crowdStatusLabels,
  t
}) {
  const [markerRef, marker] = useMarkerRef();
  const hoverTimeoutRef = React.useRef(null);

  React.useEffect(() => {
    if (!marker || typeof window === 'undefined' || !window.google?.maps) return;

    const handleMouseOver = () => {
      // Clear any pending close timeout
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
        hoverTimeoutRef.current = null;
      }
      onHover();
    };

    const handleMouseOut = () => {
      // Add small delay before closing to prevent flickering
      // This allows mouse to move from marker to InfoWindow without closing
      hoverTimeoutRef.current = setTimeout(() => {
        onHoverEnd();
      }, 100);
    };

    // Add event listeners using Google Maps API
    try {
      if (marker && window.google.maps.event) {
        const mouseoverListener = window.google.maps.event.addListener(marker, 'mouseover', handleMouseOver);
        const mouseoutListener = window.google.maps.event.addListener(marker, 'mouseout', handleMouseOut);

        return () => {
          if (hoverTimeoutRef.current) {
            clearTimeout(hoverTimeoutRef.current);
          }
          if (mouseoverListener) {
            window.google.maps.event.removeListener(mouseoverListener);
          }
          if (mouseoutListener) {
            window.google.maps.event.removeListener(mouseoutListener);
          }
        };
      }
    } catch (error) {
      console.error('Error adding marker event listeners:', error);
    }
  }, [marker, onHover, onHoverEnd]);

  return (
    <React.Fragment>
      <Marker
        ref={markerRef}
        position={position}
        title={playroom.name}
        onClick={onNavigate}
      />
      {isHovered && (
        <InfoWindow
          position={position}
          onCloseClick={onHoverEnd}
          disableAutoPan={false}
        >
          <style>{`
            .gm-ui-hover-effect {
              display: none !important;
            }
          `}</style>
          <div 
            className="w-64 p-0 relative"
            onMouseEnter={() => {
              // Keep InfoWindow open when mouse enters it
              if (hoverTimeoutRef.current) {
                clearTimeout(hoverTimeoutRef.current);
                hoverTimeoutRef.current = null;
              }
            }}
            onMouseLeave={() => {
              // Close InfoWindow when mouse leaves it
              hoverTimeoutRef.current = setTimeout(() => {
                onHoverEnd();
              }, 100);
            }}
          >
            {/* Content */}
            <div className="p-2">
              {/* Header with name and status */}
              <div className="flex items-start justify-between mb-1">
                <h3 className="text-sm font-semibold text-gray-900 flex-1 pr-2">
                  {playroom.name}
                </h3>
                {liveCrowdStatus && (
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: crowdStatusColors[liveCrowdStatus] || '#6B7280' }}
                    />
                    <span className="text-xs text-gray-600 whitespace-nowrap">
                      {crowdStatusLabels[liveCrowdStatus] || 'Nepoznato'}
                    </span>
                  </div>
                )}
              </div>

              {/* Rating */}
              {rating > 0 && (
                <div className="flex items-center gap-1 mb-1">
                  <div className="flex items-center">
                    {renderStars(rating)}
                  </div>
                  <span className="text-xs font-medium text-gray-900">
                    {rating.toFixed(1)}
                  </span>
                  <span className="text-xs text-gray-500">
                    ({totalReviews})
                  </span>
                </div>
              )}

              {/* Price */}
              <div className="mb-2">
                <span className="text-sm font-semibold text-gray-900">
                  {playroom.price && playroom.price > 0 
                    ? `€${playroom.price}` 
                    : t("common.labels.priceOnRequest")}
                </span>
                {playroom.price && playroom.price > 0 && (
                  <span className="text-xs text-gray-600 ml-1">
                    {t("common.labels.perHour")}
                  </span>
                )}
              </div>

              {/* Link */}
              <button
                onClick={onNavigate}
                className="w-full mt-2 px-3 py-1.5 bg-[#FF5A5F] text-white text-xs font-medium rounded-[0.4rem] hover:bg-[#FF4A4F] transition-colors"
              >
                Pogledaj detalje
              </button>
            </div>
          </div>
        </InfoWindow>
      )}
    </React.Fragment>
  );
}

export default function MapView({
  playrooms,
  isLoadingMapPlayrooms,
  onPlayroomClick,
}) {
  const { t } = useTranslation();
  const [hoveredPlayroomId, setHoveredPlayroomId] = useState(null);

  // Render stars function
  const renderStars = (ratingValue) => {
    const stars = [];
    const fullStars = Math.floor(ratingValue);
    const remainder = ratingValue % 1;
    
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <Star key={i} size={10} className="text-yellow-400 fill-yellow-400" />
        );
      } else if (i === fullStars && remainder > 0) {
        stars.push(
          <div key={i} className="relative inline-block">
            <Star size={10} className="text-gray-300 fill-gray-300" />
            <div 
              className="absolute top-0 left-0 overflow-hidden"
              style={{ width: `${remainder * 100}%` }}
            >
              <Star size={10} className="text-yellow-400 fill-yellow-400" />
            </div>
          </div>
        );
      } else {
        stars.push(
          <Star key={i} size={10} className="text-gray-300 fill-gray-300" />
        );
      }
    }
    return stars;
  };

  const crowdStatusColors = {
    green: '#10B981',
    yellow: '#F59E0B',
    red: '#EF4444',
    unknown: '#6B7280'
  };

  const crowdStatusLabels = {
    green: 'Mala gužva',
    yellow: 'Umjerena',
    red: 'Velika gužva',
    unknown: 'Nepoznato'
  };

  if (!import.meta.env.VITE_PUBLIC_GOOGLE_MAPS_API_KEY) {
    return (
      <div
        className="bg-white rounded-xl overflow-hidden border border-gray-200 flex items-center justify-center"
        style={{ height: "70vh" }}
      >
        <div className="text-center p-8">
          <p className="text-gray-600">{t("common.messages.mapNotAvailable")}</p>
          <p className="text-sm text-gray-400 mt-2">{t("common.messages.googleMapsApiKeyNotConfigured")}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="bg-white rounded-xl overflow-hidden border border-gray-200"
      style={{ height: "70vh" }}
    >
      <APIProvider apiKey={import.meta.env.VITE_PUBLIC_GOOGLE_MAPS_API_KEY}>
        <Map
          mapId="main-map"
          style={{ width: "100%", height: "100%" }}
          defaultCenter={{ lat: 42.4304, lng: 18.7717 }}
          defaultZoom={7}
          minZoom={6}
          maxZoom={18}
          gestureHandling={"greedy"}
        >
          {playrooms.length > 0 ? (
            playrooms
              .filter((playroom) => playroom.coordinates && playroom.coordinates.lat && playroom.coordinates.lng)
              .map((playroom) => {
                const rating = playroom.google_reviews_rating || playroom.rating || 0;
                const totalReviews = playroom.google_reviews_total || playroom.reviews_count || 0;
                const image = playroom.image || (playroom.images && playroom.images[0]);
                const optimizedImage = image ? getOptimizedImageUrl(image, 'thumbnail') : null;
                const liveCrowdStatus = playroom.live_crowd?.status;

                return (
                  <MapMarkerWithHover
                    key={`marker-${playroom.id}`}
                    playroom={playroom}
                    position={playroom.coordinates}
                    onNavigate={() => onPlayroomClick(playroom)}
                    onHover={() => setHoveredPlayroomId(playroom.id)}
                    onHoverEnd={() => setHoveredPlayroomId(null)}
                    isHovered={hoveredPlayroomId === playroom.id}
                    renderStars={renderStars}
                    rating={rating}
                    totalReviews={totalReviews}
                    optimizedImage={optimizedImage}
                    liveCrowdStatus={liveCrowdStatus}
                    crowdStatusColors={crowdStatusColors}
                    crowdStatusLabels={crowdStatusLabels}
                    t={t}
                  />
                );
              })
          ) : !isLoadingMapPlayrooms ? (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="bg-white/90 px-4 py-2 rounded-lg shadow-md">
                <p className="text-gray-600 text-sm">{t("common.messages.noPlayroomsFound")}</p>
              </div>
            </div>
          ) : null}
        </Map>
      </APIProvider>
    </div>
  );
}

