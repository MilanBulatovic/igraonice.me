"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Filter,
  Grid,
  Map as MapIcon,
  X,
  Play,
  Construction,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { showSuccessToast } from "@/utils/toast.jsx";
import useFavorites from "@/utils/useFavorites";
import { getOptimizedImageUrl } from "@/utils/imageOptimization";
import { useTranslation } from "@/i18n/useTranslation";
import generateSlug from "@/utils/slug.js";
import AdsBanner from "./components/AdsBanner";
import { getCitiesWithAll, getNeighborhoodsWithAll, neighborhoodsByCity } from "@/config/locations";
import GridView from "./components/GridView";
import MapView from "./components/MapView";
import LottieInteractive from "./components/LottieInteractive.jsx";
import { LOTTIE } from "@/lottie";

// Helper to check if production
// const isProduction = () => {
//   if (typeof import.meta === 'undefined') return false;
//   return import.meta.env?.PROD === true || import.meta.env?.MODE === 'production';
// };

// Helper to check if current hostname is main domain (not subdomain)
// const isMainDomain = () => {
//   if (typeof window === 'undefined') return true; // Server-side: default to main domain
//   const hostname = window.location.hostname;
//   // Remove www. prefix if present
//   const cleanHostname = hostname.replace(/^www\./, '');

//   const parts = cleanHostname.split('.');
//   // Main domain: "igraonice.me" (2 parts)
//   // Subdomain: "something.igraonice.me" (3+ parts)
//   return parts.length === 2 && cleanHostname === 'igraonice.me';
// };

// Server-side meta function - executed on server before rendering
// This ensures meta tags are in the initial HTML for optimal SEO
export const meta = () => {
  const baseUrl = "https://igraonice.me";
  
  return [
    { title: "igraonice.me - Pronađite dječije igraonice u Crnoj Gori" },
    { name: "description", content: "Pronađite sve dječije igraonice u Crnoj Gori na jednom mjestu. Pretražujte po gradovima, pogledajte lokacije na mapi i planirajte rođendane i zabavne aktivnosti za najmlađe." },
    { name: "keywords", content: "igraonice, dječije igraonice, Crna Gora, rođendani, zabava za djecu, igraonice Podgorica, igraonice Budva, igraonice Kotor, igraonice Tivat, igraonice Nikšić" },
    
    // Open Graph
    { property: "og:title", content: "igraonice.me - Pronađite dječije igraonice u Crnoj Gori" },
    { property: "og:description", content: "Pronađite sve dječije igraonice u Crnoj Gori na jednom mjestu. Pretražujte po gradovima, pogledajte lokacije na mapi i planirajte rođendane i zabavne aktivnosti za najmlađe." },
    { property: "og:url", content: baseUrl },
    { property: "og:image", content: `${baseUrl}/og-image.jpg` },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: "igraonice.me" },
    
    // Twitter Card
    { name: "twitter:title", content: "igraonice.me - Pronađite dječije igraonice u Crnoj Gori" },
    { name: "twitter:description", content: "Pronađite sve dječije igraonice u Crnoj Gori na jednom mjestu." },
    { name: "twitter:image", content: `${baseUrl}/og-image.jpg` },
    { name: "twitter:card", content: "summary_large_image" },
    
    // Structured Data (JSON-LD will be added in component)
  ];
};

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
      const pathWithoutVersion = version ? pathAfterUpload.substring(version.length) : pathAfterUpload;
      
      // Remove video extension and add .jpg
      const cleanPublicId = pathWithoutVersion.replace(/\.(mp4|webm|mov|avi|mkv)$/i, '');
      
      // Build thumbnail URL: Keep /video/upload/ and add so_0 transformation
      // Format: https://res.cloudinary.com/{cloud}/video/upload/so_0/v{version}/{path}.jpg
      const thumbnailUrl = `${baseUrl}/upload/so_0/${version}${cleanPublicId}.jpg`;
      
      return thumbnailUrl;
    } catch (error) {
      // Thumbnail generation failed, return null
    }
  }
  
  return null;
};



const ITEMS_PER_PAGE = 12; // Number of playrooms per page

export default function PlayroomsPage() {
  // Check if production and main domain - show "U izradi" page only on main domain
  // const isProd = isProduction();
  // const isMain = isMainDomain();
  
  // Show "U izradi" page only if:
  // 1. We're in production AND
  // 2. We're on the main domain (not subdomain)
  // if (isProd && isMain) {
  //   return (
  //     <div className="min-h-screen bg-white flex items-center justify-center">
  //       <div className="max-w-2xl mx-auto px-6 py-16 text-center">
  //         <div className="mb-8 flex justify-center">
  //           <div className="w-24 h-24 bg-[#FF5A5F]/10 rounded-full flex items-center justify-center">
  //             <Construction size={48} className="text-[#FF5A5F]" />
  //           </div>
  //         </div>
          
  //         <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
  //           U izradi
  //         </h1>
          
  //         <p className="text-xl text-gray-600 mb-8 leading-relaxed">
  //           Sajt je trenutno u izradi. Uskoro ćemo biti online!
  //         </p>
          
  //         <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 md:p-8">
  //           <p className="text-base text-gray-700 leading-relaxed">
  //             Radimo na tome da vam pružimo najbolje iskustvo.
  //           </p>
  //         </div>
  //       </div>
  //     </div>
  //   );
  // }

  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  
  // Initialize state from URL params
  const searchParams = new URLSearchParams(location.search);
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const [selectedCity, setSelectedCity] = useState(searchParams.get("location") || "all");
  const [selectedNeighborhood, setSelectedNeighborhood] = useState(searchParams.get("neighborhood") || "all");
  const [viewMode, setViewMode] = useState("grid");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Check if any filters are active
  const hasActiveFilters = searchTerm.trim() !== "" || selectedCity !== "all" || selectedNeighborhood !== "all";

  // Function to update URL with current filters
  const updateURL = useCallback((city, neighborhood, search) => {
    const params = new URLSearchParams();
    if (city && city !== "all") {
      params.set("location", city);
    }
    if (neighborhood && neighborhood !== "all") {
      params.set("neighborhood", neighborhood);
    }
    if (search && search.trim()) {
      params.set("search", search.trim());
    }
    const newSearch = params.toString();
    const newUrl = newSearch ? `${location.pathname}?${newSearch}` : location.pathname;
    navigate(newUrl, { replace: true });
  }, [location.pathname, navigate]);

  // Wrapper functions to update state and URL
  const handleCityChange = useCallback((city) => {
    setSelectedCity(city);
    setSelectedNeighborhood("all"); // Reset neighborhood when city changes
    updateURL(city, "all", searchTerm);
  }, [searchTerm, updateURL]);

  const handleNeighborhoodChange = useCallback((neighborhood) => {
    setSelectedNeighborhood(neighborhood);
    updateURL(selectedCity, neighborhood, searchTerm);
  }, [selectedCity, searchTerm, updateURL]);

  const handleSearchChange = useCallback((search) => {
    setSearchTerm(search);
  }, []);

  // Update URL when searchTerm changes (debounced)
  // Note: city and neighborhood URL updates are handled directly in handleCityChange and handleNeighborhoodChange
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      updateURL(selectedCity, selectedNeighborhood, searchTerm);
    }, searchTerm ? 500 : 0);
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]); // Only update URL when searchTerm changes, city/neighborhood are handled by their handlers
  const { isFavorite, toggleFavorite } = useFavorites();
  const [isLoading, setIsLoading] = useState(false);
  const [playrooms, setPlayrooms] = useState([]);
  const [isLoadingPlayrooms, setIsLoadingPlayrooms] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [currentOffset, setCurrentOffset] = useState(0);
  const observerTarget = useRef(null);
  const isFetchingRef = useRef(false);
  const mapFetchedRef = useRef(false);
  const [showBanners, setShowBanners] = useState(false);
  const [allPlayroomsForMap, setAllPlayroomsForMap] = useState([]);
  const [isLoadingMapPlayrooms, setIsLoadingMapPlayrooms] = useState(false);
  /** Total rows matching current filters (from API), not just loaded page size */
  const [playroomsTotal, setPlayroomsTotal] = useState(null);

  // Test skeleton loader - remove this in production
  // Set to true to see skeleton loaders
  // useEffect(() => {
  //   setIsLoading(true);
  //   const timer = setTimeout(() => setIsLoading(false), 3000);
  //   return () => clearTimeout(timer);
  // }, []);

  // Transform API data to match expected format
  const transformPlayroom = useCallback((playroom) => {
    // Parse images - could be JSON string or array
    let images = [];
    if (typeof playroom.images === 'string') {
      try {
        images = JSON.parse(playroom.images);
      } catch (e) {
        images = [];
      }
    } else if (Array.isArray(playroom.images)) {
      images = playroom.images;
    }
    
    // Sort images by order if available
    images.sort((a, b) => (a.order || 0) - (b.order || 0));
    
    // Get first media (image or video)
    const firstMedia = images.length > 0 && images[0]?.url ? images[0].url : null;
    const isFirstVideo = firstMedia && isVideoUrl(firstMedia);
    const videoThumbnail = isFirstVideo ? getVideoThumbnail(firstMedia) : null;
    
    // For images, optimize; for videos, use as-is
    const firstImage = firstMedia 
      ? (isFirstVideo ? firstMedia : getOptimizedImageUrl(firstMedia, 'thumbnail'))
      : null;
    
    // Parse amenities - could be JSON string or array
    let amenities = [];
    if (typeof playroom.amenities === 'string') {
      try {
        amenities = JSON.parse(playroom.amenities);
      } catch (e) {
        amenities = [];
      }
    } else if (Array.isArray(playroom.amenities)) {
      amenities = playroom.amenities;
    }
    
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
    
    const formattedLocation = formatLocation(playroom.location, playroom.neighborhood);
    
    return {
      id: playroom.id,
      name: playroom.name || "Unnamed Playroom",
      location: playroom.location || "Unknown Location",
      address: playroom.address || "",
      rating: parseFloat(playroom.rating) || 0,
      reviews: playroom.reviews_count || 0,
      google_reviews_rating: playroom.google_reviews_rating ? parseFloat(playroom.google_reviews_rating) : null,
      google_reviews_total: playroom.google_reviews_total ? parseInt(playroom.google_reviews_total) : null,
      google_opening_hours: playroom.google_opening_hours || null,
      live_crowd: playroom.live_crowd || null,
      price: playroom.price != null ? parseFloat(playroom.price) : null,
      image: firstImage,
      isFirstVideo: isFirstVideo,
      videoThumbnail: videoThumbnail,
      images: images.map(img => img.url).filter(Boolean),
      coordinates: playroom.coordinates_lat != null && playroom.coordinates_lng != null 
        ? { 
            lat: typeof playroom.coordinates_lat === 'string' ? parseFloat(playroom.coordinates_lat) : Number(playroom.coordinates_lat),
            lng: typeof playroom.coordinates_lng === 'string' ? parseFloat(playroom.coordinates_lng) : Number(playroom.coordinates_lng)
          }
        : null,
      ageRange: playroom.age_range || "N/A",
      capacity: playroom.capacity || 0,
      amenities: amenities,
      description: playroom.description || "",
      distance: formattedLocation, // Use formatted location instead of raw location
      slug: playroom.slug || generateSlug(playroom.name || "Unnamed Playroom"), // Add slug for navigation
    };
  }, []);

  // Fetch playrooms from API
  const fetchPlayrooms = useCallback(async (offset = 0, append = false) => {
    if (isFetchingRef.current) {
      return;
    }
    
    try {
      isFetchingRef.current = true;
      
      if (append) {
        setIsLoadingMore(true);
      } else {
        setIsLoadingPlayrooms(true);
      }
      
      // Build query URL with pagination and filters
      const queryParams = new URLSearchParams({
        status: 'approved', // Only show approved playrooms
        limit: ITEMS_PER_PAGE.toString(),
        offset: offset.toString(),
      });
      // Ask server for total count only on the first page (same filters)
      if (offset === 0 && !append) {
        queryParams.set('includeTotal', 'true');
      }
      
      if (selectedCity && selectedCity !== 'all') {
        queryParams.append('location', selectedCity);
      }
      
      if (selectedNeighborhood && selectedNeighborhood !== 'all') {
        queryParams.append('neighborhood', selectedNeighborhood);
      }
      
      if (searchTerm && searchTerm.trim()) {
        queryParams.append('search', searchTerm.trim());
      }
      
      const apiUrl = `/api/playrooms?${queryParams.toString()}`;
      const response = await fetch(apiUrl);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('[Playrooms] API error:', response.status, errorText);
        throw new Error(`Failed to fetch playrooms: ${response.status}`);
      }
      
      // Check if response has content
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('[Playrooms] Non-JSON response:', text);
        throw new Error('API did not return JSON');
      }
      
      const payload = await response.json();
      
      let data;
      let totalFromApi = null;
      if (Array.isArray(payload)) {
        data = payload;
      } else if (payload && Array.isArray(payload.data)) {
        data = payload.data;
        if (payload.total != null) {
          totalFromApi = Number(payload.total);
        }
      } else {
        console.error('[Playrooms] Unexpected API shape:', payload);
        if (payload?.error) {
          throw new Error(payload.error);
        }
        throw new Error('Invalid response format from API');
      }
      
      // Transform API data
      const transformedPlayrooms = data.map(transformPlayroom);
      
      // Check if we have more data
      if (data.length < ITEMS_PER_PAGE) {
        setHasMore(false);
      } else {
        setHasMore(true);
      }
      
      if (append) {
        // Filter out duplicates by ID when appending
        setPlayrooms(prev => {
          const existingIds = new Set(prev.map(p => p.id));
          const newPlayrooms = transformedPlayrooms.filter(p => !existingIds.has(p.id));
          return [...prev, ...newPlayrooms];
        });
        setCurrentOffset(offset + ITEMS_PER_PAGE);
      } else {
        setPlayrooms(transformedPlayrooms);
        setPlayroomsTotal(totalFromApi != null && !Number.isNaN(totalFromApi) ? totalFromApi : null);
        setCurrentOffset(ITEMS_PER_PAGE);
        setHasMore(data.length === ITEMS_PER_PAGE);
      }
    } catch (error) {
      console.error('Error fetching playrooms:', error);
      if (!append) {
        setPlayrooms([]);
        setPlayroomsTotal(null);
      }
    } finally {
      setIsLoadingPlayrooms(false);
      setIsLoadingMore(false);
      isFetchingRef.current = false;
    }
  }, [selectedCity, selectedNeighborhood, searchTerm, transformPlayroom]);

  // Initial fetch - debounced for search
  useEffect(() => {
    setCurrentOffset(0);
    setHasMore(true);
    // Reset playrooms state before fetching and show loading
    setPlayrooms([]);
    setPlayroomsTotal(null);
    setIsLoadingPlayrooms(true); // Show skeleton immediately when filters change
    
    // Debounce search to avoid too many API calls
    const timeoutId = setTimeout(() => {
      fetchPlayrooms(0, false);
    }, searchTerm ? 500 : 0); // 500ms delay for search, immediate for city change
    
    return () => {
      clearTimeout(timeoutId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCity, selectedNeighborhood, searchTerm]); // Re-fetch when city, neighborhood or search changes

  // Fetch all playrooms with coordinates for map view
  const fetchAllPlayroomsForMap = useCallback(async () => {
    try {
      setIsLoadingMapPlayrooms(true);
      
      // Fetch all playrooms with coordinates in batches to get all results
      let allPlayrooms = [];
      let offset = 0;
      const batchSize = 200; // Increased batch size for better performance
      let hasMore = true;
      
      while (hasMore) {
        // Use hasCoordinates=true parameter to filter on backend
        const url = `/api/playrooms?status=approved&hasCoordinates=true&limit=${batchSize}&offset=${offset}`;
        
        const response = await fetch(url);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch playrooms for map: ${response.status}`);
        }
        
        const data = await response.json();
        if (!Array.isArray(data)) {
          throw new Error('Invalid response format from API');
        }
        
        if (data.length === 0) {
          hasMore = false;
        } else {
          // Transform API data - all returned playrooms already have coordinates
          const transformedPlayrooms = data.map(transformPlayroom);
          allPlayrooms = [...allPlayrooms, ...transformedPlayrooms];
          offset += batchSize;
          
          // If we got less than batchSize, we've reached the end
          if (data.length < batchSize) {
            hasMore = false;
          }
        }
      }
      
      setAllPlayroomsForMap(allPlayrooms.filter(
        (playroom) => playroom.coordinates?.lat != null && playroom.coordinates?.lng != null
      ));
    } catch (error) {
      console.error('Error fetching playrooms for map:', error);
      setAllPlayroomsForMap([]);
    } finally {
      setIsLoadingMapPlayrooms(false);
    }
  }, [transformPlayroom]);

  // Fetch once when map view opens. An empty result must not retrigger this,
  // otherwise the request loops while there are no playrooms with coordinates.
  useEffect(() => {
    if (viewMode !== "map" || mapFetchedRef.current) return;
    mapFetchedRef.current = true;
    fetchAllPlayroomsForMap();
  }, [viewMode, fetchAllPlayroomsForMap]);

  // Load more playrooms
  const loadMore = useCallback(() => {
    if (!isLoadingMore && hasMore && !isFetchingRef.current) {
      fetchPlayrooms(currentOffset, true);
    }
  }, [currentOffset, hasMore, isLoadingMore, fetchPlayrooms]);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    // Only set up observer when in grid view
    if (viewMode !== 'grid') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore && !isFetchingRef.current) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    // Use a small delay to ensure the element is in the DOM
    const timeoutId = setTimeout(() => {
      const currentTarget = observerTarget.current;
      if (currentTarget) {
        observer.observe(currentTarget);
      }
    }, 100);

    return () => {
      clearTimeout(timeoutId);
      const currentTarget = observerTarget.current;
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [viewMode, hasMore, isLoadingMore, loadMore]);

  // Show success toast if redirected from playroom submission
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    if (searchParams.get("success") === "playroom_submitted") {
      // Use setTimeout to ensure toast is shown after navigation completes
      const timer = setTimeout(() => {
        showSuccessToast(t("host.success"), true);
        // Clean up URL by removing the query parameter
        const newUrl = window.location.pathname;
        window.history.replaceState({}, "", newUrl);
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [location.search]);

  const cities = getCitiesWithAll();

  // No client-side filtering needed - all filtering is done server-side via API
  const filteredPlayrooms = playrooms;


  const navigateToDetails = (playroom) => {
    // Use slug from playroom if available, otherwise generate it
    const slug = playroom.slug || (playroom.name ? generateSlug(playroom.name) : '');
    if (!slug) return;
    window.location.href = `/igraonica/${slug}`;
  };

  return (
    <div className="min-h-screen bg-white">
      <Header 
        showSearch={true}
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        selectedCity={selectedCity}
        onCityChange={handleCityChange}
        selectedNeighborhood={selectedNeighborhood}
        onNeighborhoodChange={handleNeighborhoodChange}
      />

      {/* Mobile Filters Modal */}
      {showMobileFilters && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setShowMobileFilters(false)}>
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-lg max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  aria-label="Close filters"
                >
                  <X size={20} className="text-gray-600" />
                </button>
            </div>

              {/* Filters Content */}
              <div className="overflow-y-auto px-6 py-6 space-y-6">
              {/* Search Input */}
              <div>
                <label htmlFor="home-search-mobile" className="block text-sm font-medium text-gray-700 mb-2">
                  {t("common.labels.search")}
                </label>
                <input
                  id="home-search-mobile"
                  name="q"
                  type="text"
                  autoComplete="off"
                  placeholder={t("common.labels.search")}
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent"
                />
              </div>

              {/* City Select */}
              <div>
                <label htmlFor="home-city-mobile" className="block text-sm font-medium text-gray-700 mb-2">
                  {t("common.labels.city")}
                </label>
                <select
                  id="home-city-mobile"
                  name="city"
                  autoComplete="off"
                  value={selectedCity}
                  onChange={(e) => {
                    handleCityChange(e.target.value);
                  }}
                  className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent"
                >
                  {cities.map((city) => (
                    <option key={city} value={city}>
                      {city === "all" ? t("common.labels.anyCity") : city}
                    </option>
                  ))}
                </select>
              </div>

              {/* Neighborhood Select */}
              <div>
                <label htmlFor="home-neighborhood-mobile" className="block text-sm font-medium text-gray-700 mb-2">
                  {t("common.labels.neighborhood")}
                </label>
                <select
                  id="home-neighborhood-mobile"
                  name="neighborhood"
                  autoComplete="off"
                  value={selectedNeighborhood}
                  onChange={(e) => handleNeighborhoodChange(e.target.value)}
                  disabled={!selectedCity || selectedCity === "all"}
                  className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="all">{t("common.labels.anyNeighborhood")}</option>
                  {selectedCity && selectedCity !== "all" && getNeighborhoodsWithAll(selectedCity)
                    .filter(n => n !== "all")
                    .map((neighborhood) => (
                      <option key={neighborhood} value={neighborhood}>
                        {neighborhood}
                      </option>
                    ))}
                </select>
              </div>
            </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="sticky top-[calc(4rem+10px)] z-40 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center space-x-4 lg:space-x-8 flex-1 min-w-0">
              <div className="relative flex min-w-[88px] flex-1 items-center text-sm text-gray-600">
                <div className="absolute -left-5 top-1 z-10 flex -translate-y-1/2">
                  <div className="relative inline-flex">
                    <LottieInteractive mode="once" src={LOTTIE.shopOpen} />
                    <span
                      role="status"
                      aria-label={
                        playroomsTotal != null
                          ? `${playroomsTotal} ${t("playroom.title")}`
                          : t("playroom.title")
                      }
                      className="absolute -right-1 -top-1 flex min-h-[22px] min-w-[22px] -translate-x-[5px] translate-y-[10px] items-center justify-center rounded-full bg-[#FF5A5F] px-1 text-[11px] font-bold tabular-nums leading-none text-white shadow-sm ring-2 ring-white"
                    >
                      {playroomsTotal != null
                        ? playroomsTotal
                        : isLoadingPlayrooms
                          ? "…"
                          : filteredPlayrooms.length}
                    </span>
                  </div>
                </div>
              </div>

              {/* Desktop Filters - same design as Header */}
              <div className="hidden md:flex items-center border border-gray-300 rounded-full shadow-sm hover:shadow-md transition-shadow flex-shrink-0">
                <div className="flex items-center px-4 lg:px-6 py-3 border-r border-gray-300">
                  <input
                    id="home-search"
                    name="q"
                    type="text"
                    autoComplete="off"
                    aria-label={t("common.labels.search")}
                    placeholder={t("common.labels.search")}
                    value={searchTerm}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="text-sm font-medium focus:outline-none bg-transparent w-24 lg:min-w-[100px]"
                  />
                </div>
                <div className="px-4 lg:px-6 py-3 border-r border-gray-300">
                  <select
                    id="home-city"
                    name="city"
                    autoComplete="off"
                    value={selectedCity}
                    onChange={(e) => {
                      handleCityChange(e.target.value);
                    }}
                    aria-label={t("common.labels.city")}
                    className="text-sm font-medium focus:outline-none bg-transparent"
                  >
                    {cities.map((city) => (
                      <option key={city} value={city}>
                        {city === "all" ? t("common.labels.anyCity") : city}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="px-4 lg:px-6 py-3">
                  <select
                    id="home-neighborhood"
                    name="neighborhood"
                    autoComplete="off"
                    value={selectedNeighborhood}
                    onChange={(e) => handleNeighborhoodChange(e.target.value)}
                    disabled={!selectedCity || selectedCity === "all"}
                    aria-label={t("common.labels.neighborhood")}
                    className="text-sm font-medium focus:outline-none bg-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="all">{t("common.labels.anyNeighborhood")}</option>
                    {selectedCity && selectedCity !== "all" && (() => {
                      const cityKey = selectedCity.replace(/, Montenegro$/, "");
                      return neighborhoodsByCity[cityKey]?.filter(n => n !== "all").map((neighborhood) => (
                        <option key={neighborhood} value={neighborhood}>
                          {neighborhood}
                        </option>
                      ));
                    })()}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Mobile Filter Button */}
              <button
                onClick={() => setShowMobileFilters(true)}
                className={`md:hidden flex items-center space-x-2 px-4 py-2 rounded-[0.4rem] text-sm font-medium transition-colors ${
                  hasActiveFilters
                    ? "bg-[#FF5A5F] text-white border border-[#FF5A5F] hover:bg-[#E74C3C]"
                    : "border border-gray-300 hover:border-gray-400"
                }`}
              >
                <Filter size={16} />
                <span>{t("common.buttons.filter")}</span>
              </button>

              {/* Mobile View Mode Toggle */}
              <div className="md:hidden flex items-center border border-gray-300 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label={t("common.buttons.viewGrid")}
                  aria-pressed={viewMode === "grid"}
                  className={`view-mode-button p-2 text-sm font-medium transition-colors ${
                    viewMode === "grid" ? "bg-gray-100" : "hover:bg-gray-50"
                  }`}
                >
                  <Grid size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("map")}
                  aria-label={t("common.buttons.viewMap")}
                  aria-pressed={viewMode === "map"}
                  className={`view-mode-button p-2 text-sm font-medium transition-colors border-l border-gray-300 ${
                    viewMode === "map" ? "bg-gray-100" : "hover:bg-gray-50"
                  }`}
                >
                  <MapIcon size={16} aria-hidden="true" />
                </button>
              </div>

              {/* Desktop View Mode Toggle */}
              <div className="hidden md:flex items-center border border-gray-300 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label={t("common.buttons.viewGrid")}
                  aria-pressed={viewMode === "grid"}
                  className={`view-mode-button p-2 text-sm font-medium transition-colors ${
                    viewMode === "grid" ? "bg-gray-100" : "hover:bg-gray-50"
                  }`}
                >
                  <Grid size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("map")}
                  aria-label={t("common.buttons.viewMap")}
                  aria-pressed={viewMode === "map"}
                  className={`view-mode-button p-2 text-sm font-medium transition-colors border-l border-gray-300 ${
                    viewMode === "map" ? "bg-gray-100" : "hover:bg-gray-50"
                  }`}
                >
                  <MapIcon size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Structured Data (JSON-LD) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": "igraonice.me",
            "url": "https://igraonice.me",
            "description": "Pronađite sve dječije igraonice u Crnoj Gori na jednom mjestu. Pretražujte po gradovima, pogledajte lokacije na mapi i planirajte rođendane i zabavne aktivnosti za najmlađe.",
            "inLanguage": "sr-RS",
            "potentialAction": {
              "@type": "SearchAction",
              "target": {
                "@type": "EntryPoint",
                "urlTemplate": "https://igraonice.me/?search={search_term_string}"
              },
              "query-input": "required name=search_term_string"
            }
          })
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            "name": "igraonice.me",
            "url": "https://igraonice.me",
            "logo": "https://igraonice.me/logo.png",
            "description": "Vaša destinacija za pronalaženje dječijih igraonica u Crnoj Gori",
            "address": {
              "@type": "PostalAddress",
              "addressCountry": "ME"
            },
            "sameAs": []
          })
        }}
      />
      {/* Main Content */}
      <main className="relative py-6">
        <div className="flex gap-4 justify-center items-start">
          {/* Left Ad Banner - Only visible on XL screens - Outside wrapper */}
          <div className="hidden xl:block flex-shrink-0 sticky" style={{ marginLeft: '100px', top: '10rem', height: 'fit-content', alignSelf: 'flex-start' }}>
            <div className="flex flex-col gap-4">
              {/* Horizontal Banner Below */}
              <AdsBanner position="left" showBanners={showBanners} format="horizontal" />
              {/* Vertical Banner */}
              <AdsBanner position="left" showBanners={showBanners} format="vertical" />
         
            </div>
          </div>
          
          {/* Main Content Area - Inside wrapper */}
          <div className="flex-1 max-w-7xl mx-auto px-6">
            {viewMode === "grid" ? (
              <GridView
                playrooms={filteredPlayrooms}
                isLoadingPlayrooms={isLoadingPlayrooms}
                isLoadingMore={isLoadingMore}
                hasMore={hasMore}
                observerTarget={observerTarget}
                onPlayroomClick={navigateToDetails}
                onFavoriteToggle={toggleFavorite}
                isFavorite={isFavorite}
              />
            ) : (
              <MapView
                playrooms={allPlayroomsForMap}
                isLoadingMapPlayrooms={isLoadingMapPlayrooms}
                onPlayroomClick={navigateToDetails}
              />
            )}
          </div>
          
          {/* Right Ad Banner - Only visible on XL screens - Outside wrapper */}
          <div className="hidden xl:block flex-shrink-0 sticky" style={{ marginRight: '100px', top: '10rem', height: 'fit-content', alignSelf: 'flex-start' }}>
            <div className="flex flex-col gap-4">
              {/* Vertical Banner */}
              <AdsBanner position="right" showBanners={showBanners} format="vertical" />
              {/* Horizontal Banner Below */}

            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
