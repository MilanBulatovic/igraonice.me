"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router";
import { Heart } from "lucide-react";
import useFavorites from "@/utils/useFavorites";
import { normalizeFavoritePlayroomId } from "@/utils/favoritePlayroomId.js";
import useRouteGuard from "@/utils/useRouteGuard";
import { authFetch } from "@/utils/fetch";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { PlayroomCardSkeleton } from "../../components/SkeletonLoader";
import PlayroomCard from "../../components/PlayroomCard";
import { getOptimizedImageUrl } from "@/utils/imageOptimization";
import { useTranslation } from "@/i18n/useTranslation";
import generateSlug from "@/utils/slug.js";

const isVideoUrl = (url) => {
  if (!url) return false;
  return (
    /\.(mp4|webm|mov|avi|mkv)$/i.test(url) ||
    /\/video\/upload\//.test(url) ||
    /resource_type=video/.test(url)
  );
};

export default function FavoritesPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, loading, isAuthenticated } = useRouteGuard("/account/signin", "/account/favorites");
  const { isFavorite, toggleFavorite, refetch: refetchFavoriteIds } = useFavorites();
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const listAbortRef = useRef(null);

  /** Pun spisak kartica sa GET /api/favorites. Novi zahtev prekida prethodni (nema zastarelog setState). */
  const loadFavoritePlayrooms = useCallback(
    async (opts = { showSpinner: true }) => {
      if (!isAuthenticated || !user?.id) return;

      const token = typeof window !== "undefined" ? localStorage.getItem("playbnb_auth_token") : null;
      if (!token) {
        setFavorites([]);
        if (opts.showSpinner) setIsLoading(false);
        return;
      }

      listAbortRef.current?.abort();
      const ac = new AbortController();
      listAbortRef.current = ac;
      if (opts.showSpinner) setIsLoading(true);

      try {
        const response = await authFetch("/api/favorites", { signal: ac.signal });
        if (!response.ok) {
          if (response.status === 401) setFavorites([]);
          else throw new Error("Failed to fetch favorites");
          return;
        }
        const data = await response.json();
        setFavorites(data.favorites || []);
      } catch (error) {
        if (error?.name === "AbortError") return;
        console.error("Error fetching favorites:", error);
        setFavorites([]);
      } finally {
        if (opts.showSpinner) setIsLoading(false);
      }
    },
    [isAuthenticated, user?.id]
  );

  useEffect(
    () => () => {
      listAbortRef.current?.abort();
    },
    []
  );

  useEffect(() => {
    if (isAuthenticated && user) {
      void loadFavoritePlayrooms({ showSpinner: true });
    }
  }, [isAuthenticated, user?.id, loadFavoritePlayrooms]);

  useEffect(() => {
    if (!user) {
      setFavorites([]);
      setIsLoading(false);
    }
  }, [user]);

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-white">
          <div className="max-w-7xl mx-auto px-6 py-12">
            <div className="mb-8">
              <h1 className="text-4xl font-semibold text-gray-900 mb-2">{t("favorites.title")}</h1>
              <p className="text-lg text-gray-600">{t("favorites.subtitle")}</p>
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

  if (!user) {
    return null;
  }

  const handlePlayroomClick = (playroom) => {
    const slug = playroom.slug || (playroom.name ? generateSlug(playroom.name) : "");
    if (!slug) return;
    navigate(`/igraonica/${slug}`);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <div className="flex-1">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="mb-8">
            <h1 className="text-4xl font-semibold text-gray-900 mb-2">{t("favorites.title")}</h1>
            <p className="text-lg text-gray-600">
              {favorites.length === 0
                ? t("favorites.noFavorites")
                : `${favorites.length} ${t("playroom.title")}${favorites.length === 1 ? "" : "s"}`}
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
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">{t("favorites.noFavorites")}</h2>
              <p className="text-gray-600 mb-6">{t("favorites.startExploring")}</p>
              <button
                type="button"
                onClick={() => navigate("/")}
                className="px-6 py-3 bg-[#FF5A5F] text-white rounded-[0.4rem] font-medium hover:bg-[#E74C3C] transition-colors"
              >
                {t("favorites.explorePlayrooms")}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-3 md:gap-4 lg:gap-6">
              {favorites.map((favorite) => {
                let images = [];
                if (typeof favorite.images === "string") {
                  try {
                    images = JSON.parse(favorite.images);
                  } catch {
                    images = [];
                  }
                } else if (Array.isArray(favorite.images)) {
                  images = favorite.images;
                }

                images.sort((a, b) => (a.order || 0) - (b.order || 0));

                const firstMedia = images.length > 0 && images[0]?.url ? images[0].url : null;
                const isFirstVideo = firstMedia && isVideoUrl(firstMedia);

                const firstImage = firstMedia
                  ? isFirstVideo
                    ? firstMedia
                    : getOptimizedImageUrl(firstMedia, "thumbnail")
                  : null;

                const playroomId = favorite.playroom_id ?? favorite.playroom_id_full;
                const pid = normalizeFavoritePlayroomId(playroomId);

                const formatLocation = (location, neighborhood) => {
                  if (!location) return "Unknown Location";
                  const city = location.replace(/, Montenegro$/, "").trim();
                  if (neighborhood && neighborhood.trim()) {
                    return `${city} • ${neighborhood.trim()}`;
                  }
                  return city;
                };

                const formattedLocation = formatLocation(favorite.location, favorite.neighborhood);

                return (
                  <PlayroomCard
                    key={favorite.id ?? pid}
                    playroom={{
                      id: playroomId,
                      name: favorite.name,
                      slug: favorite.slug,
                      rating: favorite.rating ? parseFloat(favorite.rating) : 0,
                      reviews_count: favorite.reviews_count || 0,
                      google_reviews_rating: favorite.google_reviews_rating
                        ? parseFloat(favorite.google_reviews_rating)
                        : null,
                      google_reviews_total: favorite.google_reviews_total
                        ? parseInt(favorite.google_reviews_total, 10)
                        : null,
                      distance: formattedLocation,
                      location: favorite.location,
                      neighborhood: favorite.neighborhood,
                      price: favorite.price ? parseFloat(favorite.price) : null,
                      image: firstImage,
                      firstImage: firstImage,
                      isFirstVideo: isFirstVideo,
                    }}
                    onClick={() =>
                      handlePlayroomClick({
                        id: playroomId,
                        name: favorite.name,
                        slug: favorite.slug,
                      })
                    }
                    onFavoriteToggle={async () => {
                      const wasFavorite = isFavorite(playroomId);
                      const ok = await toggleFavorite(playroomId);
                      if (!ok) return;

                      if (wasFavorite) {
                        setFavorites((prev) =>
                          prev.filter(
                            (f) =>
                              normalizeFavoritePlayroomId(f.playroom_id ?? f.playroom_id_full) !== pid
                          )
                        );
                      }

                      void refetchFavoriteIds();
                      void loadFavoritePlayrooms({ showSpinner: false });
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
