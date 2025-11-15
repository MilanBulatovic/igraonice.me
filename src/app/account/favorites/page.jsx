"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router";
import { Heart, Star, MapPin } from "lucide-react";
import useFavorites from "@/utils/useFavorites";
import useRouteGuard from "@/utils/useRouteGuard";
import { authFetch } from "@/utils/fetch";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { PlayroomCardSkeleton } from "../../components/SkeletonLoader";
import { getOptimizedImageUrl } from "@/utils/imageOptimization";

export default function FavoritesPage() {
  const navigate = useNavigate();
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
      console.warn('[Favorites Page] No auth token found, skipping API call');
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
                My Favorites
              </h1>
              <p className="text-lg text-gray-600">
                Your saved playrooms
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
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

  const handlePlayroomClick = (playroomId) => {
    navigate(`/playroom/${playroomId}`);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <div className="flex-1">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="mb-8">
            <h1 className="text-4xl font-semibold text-gray-900 mb-2">
              My Favorites
            </h1>
            <p className="text-lg text-gray-600">
              {favorites.length === 0 
                ? "You haven't saved any playrooms yet" 
                : `${favorites.length} saved playroom${favorites.length === 1 ? '' : 's'}`}
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, index) => (
                <PlayroomCardSkeleton key={`skeleton-${index}`} />
              ))}
            </div>
          ) : favorites.length === 0 ? (
            <div className="text-center py-16">
              <Heart size={64} className="mx-auto text-gray-300 mb-4" />
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                No favorites yet
              </h2>
              <p className="text-gray-600 mb-6">
                Start exploring and save playrooms you love!
              </p>
              <button
                onClick={() => navigate("/")}
                className="px-6 py-3 bg-[#FF5A5F] text-white rounded-[0.4rem] font-medium hover:bg-[#E74C3C] transition-colors"
              >
                Explore Playrooms
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {favorites.map((favorite) => {
                // Parse images - could be JSON string or array
                let images = [];
                if (typeof favorite.images === 'string') {
                  try {
                    images = JSON.parse(favorite.images);
                  } catch (e) {
                    console.warn('Failed to parse images JSON:', e);
                    images = [];
                  }
                } else if (Array.isArray(favorite.images)) {
                  images = favorite.images;
                }
                
                // Sort images by order if available
                images.sort((a, b) => (a.order || 0) - (b.order || 0));
                
                const firstImage = images.length > 0 && images[0]?.url 
                  ? getOptimizedImageUrl(images[0].url, 'thumbnail')
                  : null;

                const playroomId = favorite.playroom_id || favorite.playroom_id_full;

                return (
                  <div
                    key={favorite.id || playroomId}
                    className="group cursor-pointer"
                    onClick={() => handlePlayroomClick(playroomId)}
                  >
                    <div className="relative mb-3">
                      <div className="aspect-square rounded-xl overflow-hidden">
                        <img
                          src={firstImage}
                          alt={favorite.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          await toggleFavorite(playroomId);
                          // Dispatch event to refresh favorites list (debounced in useEffect)
                          window.dispatchEvent(new CustomEvent('favorite:toggled'));
                          // Optimistically remove from local state if unfavorited
                          if (isFavorite(playroomId)) {
                            setFavorites(prev => prev.filter(f => (f.playroom_id || f.playroom_id_full) !== playroomId));
                          }
                        }}
                        className="absolute top-3 right-3 p-2 hover:scale-110 transition-transform bg-white/80 rounded-full"
                      >
                        <Heart
                          size={24}
                          className={`${isFavorite(playroomId) ? "fill-red-500 text-red-500" : "fill-white/70 text-white stroke-2"} drop-shadow-sm`}
                        />
                      </button>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-900 truncate pr-2">
                          {favorite.name}
                        </p>
                        <div className="flex items-center space-x-1">
                          <Star size={12} className="text-black fill-current" />
                          <span className="text-sm font-medium">
                            {favorite.rating ? parseFloat(favorite.rating).toFixed(2) : '0.00'}
                          </span>
                        </div>
                      </div>

                      <p className="text-sm text-gray-600 flex items-center">
                        <MapPin size={12} className="mr-1" />
                        {favorite.location}
                      </p>

                      <div className="pt-1">
                        <span className="text-sm font-semibold text-gray-900">
                          ${favorite.price ? parseFloat(favorite.price).toFixed(2) : '0.00'}
                        </span>
                        <span className="text-sm text-gray-600"> per hour</span>
                      </div>
                    </div>
                  </div>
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

