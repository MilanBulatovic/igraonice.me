"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router";
import { Heart } from "lucide-react";
import useFavorites from "@/utils/useFavorites";
import useRouteGuard from "@/utils/useRouteGuard";
import { authFetch } from "@/utils/fetch";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { PlayroomCardSkeleton } from "../../components/SkeletonLoader";
import PlayroomCard from "../../components/PlayroomCard";
import { getOptimizedImageUrl } from "@/utils/imageOptimization";
import { useTranslation } from "@/i18n/useTranslation";
import generateSlug from "@/utils/slug.js";

// Helper function to detect if URL is a video
const isVideoUrl = (url) => {
  if (!url) return false;
  return /\.(mp4|webm|mov|avi|mkv)$/i.test(url) || 
         /\/video\/upload\//.test(url) ||
         /resource_type=video/.test(url);
};

export default function FavoritesPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, loading, isAuthenticated } = useRouteGuard("/account/signin", "/account/favorites");
  // Only use useFavorites for toggle functionality, not for fetching data
  const { isFavorite, toggleFavorite } = useFavorites();
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const hasFetchedRef = React.useRef(false);
  const isFetchingRef = React.useRef(false);

  // Fetch favorite playrooms data - only once per user, with duplicate prevention
  const fetchFavorites = useCallback(async () => {
    if (!isAuthenticated || !user || hasFetchedRef.current || isFetchingRef.current) {
      return;
    }

    // Check if token exists before making API call
    const token = typeof window !== 'undefined' ? localStorage.getItem('playbnb_auth_token') : null;
    if (!token) {
      setFavorites([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      hasFetchedRef.current = true;
      isFetchingRef.current = true;
      
      const response = await authFetch('/api/favorites');
      
      if (!response.ok) {
        if (response.status === 401) {
          setFavorites([]);
          return;
        }
        throw new Error('Failed to fetch favorites');
      }

      const data = await response.json();
      setFavorites(data.favorites || []);
    } catch (error) {
      console.error('Error fetching favorites:', error);
      setFavorites([]);
      hasFetchedRef.current = false; // Allow retry on error
    } finally {
      setIsLoading(false);
      isFetchingRef.current = false;
    }
  }, [isAuthenticated, user?.id]);

  // Initial fetch - only once when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user && !hasFetchedRef.current && !isFetchingRef.current) {
      fetchFavorites();
    }
    
    // Reset when user changes
    return () => {
      if (!user) {
        hasFetchedRef.current = false;
        isFetchingRef.current = false;
        setFavorites([]);
      }
    };
  }, [isAuthenticated, user?.id, fetchFavorites]);

  // Listen for favorite updates to refresh the list (debounced, only if not already fetching)
  useEffect(() => {
    let timeoutId;
    
    const handleFavoriteUpdate = () => {
      // Debounce to avoid multiple rapid calls
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        if (!isFetchingRef.current) {
          hasFetchedRef.current = false; // Allow refetch
          fetchFavorites();
        }
      }, 500); // Delay to ensure API has updated
    };

    window.addEventListener('favorite:toggled', handleFavoriteUpdate);
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('favorite:toggled', handleFavoriteUpdate);
    };
  }, [fetchFavorites]);

  // Show loading state while checking authentication
  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-white">
          <div className="max-w-7xl mx-auto px-6 py-12">
            <div className="mb-8">
              <h1 className="text-4xl font-semibold text-gray-900 mb-2">
                {t("favorites.title")}
              </h1>
              <p className="text-lg text-gray-600">
                {t("favorites.subtitle")}
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, index) => (
                <PlayroomCardSkeleton key={`skeleton-${index}`} />
              ))}
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  // Don't render if not authenticated (will redirect)
  if (!user) {
    return null;
  }

  const handlePlayroomClick = (playroom) => {
    const slug = playroom.slug || (playroom.name ? generateSlug(playroom.name) : '');
    if (!slug) return;
    navigate(`/igraonica/${slug}`);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <div className="flex-1">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="mb-8">
            <h1 className="text-4xl font-semibold text-gray-900 mb-2">
              {t("favorites.title")}
            </h1>
            <p className="text-lg text-gray-600">
              {favorites.length === 0 
                ? t("favorites.noFavorites")
                : `${favorites.length} ${t("playroom.title")}${favorites.length === 1 ? '' : 's'}`}
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, index) => (
                <PlayroomCardSkeleton key={`skeleton-${index}`} />
              ))}
            </div>
          ) : favorites.length === 0 ? (
            <div className="text-center py-16">
              <Heart size={64} className="mx-auto text-gray-300 mb-4" />
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                {t("favorites.noFavorites")}
              </h2>
              <p className="text-gray-600 mb-6">
                {t("favorites.startExploring")}
              </p>
              <button
                onClick={() => navigate("/")}
                className="px-6 py-3 bg-[#FF5A5F] text-white rounded-[0.4rem] font-medium hover:bg-[#E74C3C] transition-colors"
              >
                {t("favorites.explorePlayrooms")}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-3 md:gap-4 lg:gap-6">
              {favorites.map((favorite) => {
                // Parse images - could be JSON string or array
                let images = [];
                if (typeof favorite.images === 'string') {
                  try {
                    images = JSON.parse(favorite.images);
                  } catch (e) {
                    images = [];
                  }
                } else if (Array.isArray(favorite.images)) {
                  images = favorite.images;
                }
                
                // Sort images by order if available
                images.sort((a, b) => (a.order || 0) - (b.order || 0));
                
                // Get first media (image or video)
                const firstMedia = images.length > 0 && images[0]?.url ? images[0].url : null;
                const isFirstVideo = firstMedia && isVideoUrl(firstMedia);
                
                // For images, optimize; for videos, use as-is
                const firstImage = firstMedia 
                  ? (isFirstVideo ? firstMedia : getOptimizedImageUrl(firstMedia, 'thumbnail'))
                  : null;

                const playroomId = favorite.playroom_id || favorite.playroom_id_full;

                // Format location: show city and neighborhood
                const formatLocation = (location, neighborhood) => {
                  if (!location) return "Unknown Location";
                  
                  // Remove ", Montenegro" from location
                  const city = location.replace(/, Montenegro$/, "").trim();
                  
                  // Show neighborhood if available
                  if (neighborhood && neighborhood.trim()) {
                    return `${city} • ${neighborhood.trim()}`;
                  }
                  
                  // No neighborhood, just city
                  return city;
                };
                
                const formattedLocation = formatLocation(favorite.location, favorite.neighborhood);

                return (
                  <PlayroomCard
                    key={favorite.id || playroomId}
                    playroom={{
                      id: playroomId,
                      name: favorite.name,
                      slug: favorite.slug,
                      rating: favorite.rating ? parseFloat(favorite.rating) : 0,
                      reviews_count: favorite.reviews_count || 0,
                      google_reviews_rating: favorite.google_reviews_rating ? parseFloat(favorite.google_reviews_rating) : null,
                      google_reviews_total: favorite.google_reviews_total ? parseInt(favorite.google_reviews_total) : null,
                      distance: formattedLocation,
                      location: favorite.location,
                      neighborhood: favorite.neighborhood,
                      price: favorite.price ? parseFloat(favorite.price) : null,
                      image: firstImage,
                      firstImage: firstImage,
                      isFirstVideo: isFirstVideo,
                    }}
                    onClick={() => handlePlayroomClick({
                      id: playroomId,
                      name: favorite.name,
                      slug: favorite.slug
                    })}
                    onFavoriteToggle={async () => {
                      await toggleFavorite(playroomId);
                      // Dispatch event to refresh favorites list (debounced in useEffect)
                      window.dispatchEvent(new CustomEvent('favorite:toggled'));
                      // Optimistically remove from local state if unfavorited
                      if (isFavorite(playroomId)) {
                        setFavorites(prev => prev.filter(f => (f.playroom_id || f.playroom_id_full) !== playroomId));
                      }
                    }}
                    isFavorite={isFavorite(playroomId)}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}

