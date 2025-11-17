"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  MapPin,
  Star,
  Heart,
  Filter,
  Grid,
  Map as MapIcon,
  X,
  Play,
  Construction,
} from "lucide-react";
import { APIProvider, Map, Marker } from "@vis.gl/react-google-maps";
import { useNavigate, useLocation } from "react-router";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { showSuccessToast } from "@/utils/toast.jsx";
import { PlayroomCardSkeleton } from "./components/SkeletonLoader";
import useFavorites from "@/utils/useFavorites";
import { getOptimizedImageUrl } from "@/utils/imageOptimization";
import { useTranslation } from "@/i18n/useTranslation";

// Helper to check if production
const isProduction = () => {
  if (typeof import.meta === 'undefined') return false;
  return import.meta.env?.PROD === true || import.meta.env?.MODE === 'production';
};

// Server-side meta function - executed on server before rendering
// This ensures meta tags are in the initial HTML for optimal SEO
export const meta = () => {
  const baseUrl = "https://igraonice.me";
  
  // Check if production - use different meta for production vs development
  if (isProduction()) {
    return [
      { title: "U izradi - igraonice.me" },
      { name: "description", content: "Sajt je trenutno u izradi. Uskoro ćemo biti online!" },
      { rel: "canonical", href: `${baseUrl}/` },
      { property: "og:title", content: "U izradi - igraonice.me" },
      { property: "og:description", content: "Sajt je trenutno u izradi. Uskoro ćemo biti online!" },
      { property: "og:url", content: baseUrl },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "U izradi - igraonice.me" },
      { name: "twitter:description", content: "Sajt je trenutno u izradi. Uskoro ćemo biti online!" },
    ];
  }
  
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
    
    // Twitter Card
    { name: "twitter:title", content: "igraonice.me - Pronađite dječije igraonice u Crnoj Gori" },
    { name: "twitter:description", content: "Pronađite sve dječije igraonice u Crnoj Gori na jednom mjestu." },
    { name: "twitter:image", content: `${baseUrl}/og-image.jpg` },
    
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
  // Check if production - show "U izradi" page
  const isProd = isProduction();
  
  if (isProd) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="max-w-2xl mx-auto px-6 py-16 text-center">
          <div className="mb-8 flex justify-center">
            <div className="w-24 h-24 bg-[#FF5A5F]/10 rounded-full flex items-center justify-center">
              <Construction size={48} className="text-[#FF5A5F]" />
            </div>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            U izradi
          </h1>
          
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            Sajt je trenutno u izradi. Uskoro ćemo biti online!
          </p>
          
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 md:p-8">
            <p className="text-base text-gray-700 leading-relaxed">
              Radimo na tome da vam pružimo najbolje iskustvo.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedNeighborhood, setSelectedNeighborhood] = useState("all");
  const [viewMode, setViewMode] = useState("grid");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const { isFavorite, toggleFavorite } = useFavorites();
  const [isLoading, setIsLoading] = useState(false);
  const [playrooms, setPlayrooms] = useState([]);
  const [isLoadingPlayrooms, setIsLoadingPlayrooms] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [currentOffset, setCurrentOffset] = useState(0);
  const observerTarget = useRef(null);
  const isFetchingRef = useRef(false);
  const [allPlayroomsForMap, setAllPlayroomsForMap] = useState([]);
  const [isLoadingMapPlayrooms, setIsLoadingMapPlayrooms] = useState(false);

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
      
      if (selectedCity && selectedCity !== 'all') {
        queryParams.append('location', `${selectedCity}, Montenegro`);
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
      
      const data = await response.json();
      
      // Handle case where API returns error object instead of array
      if (!Array.isArray(data)) {
        console.error('[Playrooms] API did not return an array:', data);
        if (data.error) {
          throw new Error(data.error);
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
        setPlayrooms(prev => [...prev, ...transformedPlayrooms]);
        setCurrentOffset(offset + ITEMS_PER_PAGE);
      } else {
        setPlayrooms(transformedPlayrooms);
        setCurrentOffset(ITEMS_PER_PAGE);
        setHasMore(data.length === ITEMS_PER_PAGE);
      }
    } catch (error) {
      console.error('Error fetching playrooms:', error);
      if (!append) {
        setPlayrooms([]);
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
    if (isLoadingMapPlayrooms) return;
    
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
  }, [transformPlayroom, isLoadingMapPlayrooms]);

  // Fetch all playrooms for map when switching to map view
  useEffect(() => {
    if (viewMode === 'map' && allPlayroomsForMap.length === 0 && !isLoadingMapPlayrooms) {
      fetchAllPlayroomsForMap();
    }
  }, [viewMode, allPlayroomsForMap.length, isLoadingMapPlayrooms, fetchAllPlayroomsForMap]);

  // Load more playrooms
  const loadMore = useCallback(() => {
    if (!isLoadingMore && hasMore && !isFetchingRef.current) {
      fetchPlayrooms(currentOffset, true);
    }
  }, [currentOffset, hasMore, isLoadingMore, fetchPlayrooms]);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore && !isFetchingRef.current) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, isLoadingMore, loadMore]);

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

  const cities = [
    "all",
    "Podgorica",
    "Budva",
    "Kotor",
    "Tivat",
    "Nikšić",
    "Herceg Novi",
    "Cetinje",
    "Bar",
  ];

  // Map of neighborhoods by city
  const neighborhoodsByCity = {
    "Podgorica": [
      "all",
      "Centar",
      "Stara Varoš",
      "Blok 5",
      "Blok 6",
      "Zabjelo",
      "Tološi",
      "Masline",
      "Golubovci",
      "Konik",
      "Donja Gorica",
    ],
    "Budva": [
      "all",
      "Stari Grad",
      "Bečići",
      "Petrovac",
      "Sveti Stefan",
      "Rafailovici",
      "Pržno",
      "Jaz",
      "Mogren",
    ],
    "Kotor": [
      "all",
      "Stari Grad",
      "Dobrota",
      "Muo",
      "Prčanj",
      "Perast",
      "Risan",
      "Orahovac",
    ],
    "Tivat": [
      "all",
      "Centar",
      "Krtoli",
      "Lepetane",
      "Krasići",
      "Radovići",
      "Donja Lastva",
      "Gornja Lastva",
    ],
    "Nikšić": [
      "all",
      "Centar",
      "Trebaljevo",
      "Ozimice",
      "Vukovići",
      "Humci",
      "Gradac",
    ],
    "Herceg Novi": [
      "all",
      "Stari Grad",
      "Igalo",
      "Bijela",
      "Zelenika",
      "Meljine",
      "Topla",
      "Savina",
    ],
    "Cetinje": [
      "all",
      "Centar",
      "Rijeka Crnojevića",
      "Njeguši",
      "Lovćen",
    ],
    "Bar": [
      "all",
      "Stari Bar",
      "Centar",
      "Sutomore",
      "Čanj",
      "Dobri Voda",
      "Topolica",
    ],
  };

  // No client-side filtering needed - all filtering is done server-side via API
  const filteredPlayrooms = playrooms;


  const navigateToDetails = (id) => {
    window.location.href = `/playroom/${id}`;
  };

  return (
    <div className="min-h-screen bg-white">
      <Header 
        showSearch={true}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedCity={selectedCity}
        onCityChange={setSelectedCity}
        selectedNeighborhood={selectedNeighborhood}
        onNeighborhoodChange={setSelectedNeighborhood}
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
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("common.labels.search")}
                </label>
                <input
                  type="text"
                  placeholder={t("common.labels.search")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent"
                />
              </div>

              {/* City Select */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("common.labels.city")}
                </label>
                <select
                  value={selectedCity}
                  onChange={(e) => {
                    setSelectedCity(e.target.value);
                    setSelectedNeighborhood("all");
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
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("common.labels.neighborhood")}
                </label>
                <select
                  value={selectedNeighborhood}
                  onChange={(e) => setSelectedNeighborhood(e.target.value)}
                  disabled={!selectedCity || selectedCity === "all"}
                  className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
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
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="sticky top-16 md:top-16 z-40 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center space-x-4 lg:space-x-8 flex-1 min-w-0">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <span className="font-medium">
                  {filteredPlayrooms.length} {t("playroom.title")}s
                </span>
              </div>

              {/* Desktop Filters - same design as Header */}
              <div className="hidden md:flex items-center border border-gray-300 rounded-full shadow-sm hover:shadow-md transition-shadow flex-shrink-0">
                <div className="flex items-center px-4 lg:px-6 py-3 border-r border-gray-300">
                  <input
                    type="text"
                    placeholder={t("common.labels.search")}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="text-sm font-medium focus:outline-none bg-transparent w-24 lg:min-w-[100px]"
                  />
                </div>
                <div className="px-4 lg:px-6 py-3 border-r border-gray-300">
                  <select
                    value={selectedCity}
                    onChange={(e) => {
                      setSelectedCity(e.target.value);
                      setSelectedNeighborhood("all");
                    }}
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
                    value={selectedNeighborhood}
                    onChange={(e) => setSelectedNeighborhood(e.target.value)}
                    disabled={!selectedCity || selectedCity === "all"}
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
                className="md:hidden flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-[0.4rem] text-sm font-medium hover:border-gray-400 transition-colors"
              >
                <Filter size={16} />
                <span>{t("common.buttons.filter")}</span>
              </button>

              {/* Mobile View Mode Toggle */}
              <div className="md:hidden flex items-center border border-gray-300 rounded-xl overflow-hidden">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 text-sm font-medium transition-colors ${
                    viewMode === "grid" ? "bg-gray-100" : "hover:bg-gray-50"
                  }`}
                >
                  <Grid size={16} />
                </button>
                <button
                  onClick={() => setViewMode("map")}
                  className={`p-2 text-sm font-medium transition-colors border-l border-gray-300 ${
                    viewMode === "map" ? "bg-gray-100" : "hover:bg-gray-50"
                  }`}
                >
                  <MapIcon size={16} />
                </button>
              </div>

              {/* Desktop View Mode Toggle */}
              <div className="hidden md:flex items-center border border-gray-300 rounded-xl overflow-hidden">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 text-sm font-medium transition-colors ${
                    viewMode === "grid" ? "bg-gray-100" : "hover:bg-gray-50"
                  }`}
                >
                  <Grid size={16} />
                </button>
                <button
                  onClick={() => setViewMode("map")}
                  className={`p-2 text-sm font-medium transition-colors border-l border-gray-300 ${
                    viewMode === "map" ? "bg-gray-100" : "hover:bg-gray-50"
                  }`}
                >
                  <MapIcon size={16} />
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
      <main className="max-w-7xl mx-auto px-6 py-6">
        {viewMode === "grid" ? (
                <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {isLoadingPlayrooms ? (
                      // Show skeleton loaders while loading/filtering
                      Array.from({ length: 8 }).map((_, index) => (
                        <PlayroomCardSkeleton key={`skeleton-${index}`} />
                      ))
                    ) : filteredPlayrooms.length === 0 ? (
                      <div className="col-span-full text-center py-12">
                        <p className="text-gray-600 text-lg">{t("common.messages.noPlayroomsFound")}</p>
                        <p className="text-gray-400 text-sm mt-2">{t("common.messages.makeSureApproved")}</p>
                      </div>
                    ) : (
                      filteredPlayrooms.map((playroom) => (
              <div
                key={playroom.id}
                className="group cursor-pointer"
                onClick={() => navigateToDetails(playroom.id)}
              >
                <div className="relative mb-3">
                  <div className="aspect-square rounded-xl overflow-hidden bg-gray-200">
                    {playroom.image ? (
                      playroom.isFirstVideo ? (
                        <div className="relative w-full h-full">
                          <video
                            src={playroom.image}
                            poster={playroom.videoThumbnail || undefined}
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
                          src={playroom.image}
                          alt={playroom.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      )
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <span>{t("playroom.noImage")}</span>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(playroom.id);
                    }}
                    className="absolute top-3 right-3 p-2 hover:scale-110 transition-transform"
                  >
                    <Heart
                      size={24}
                                className={`${isFavorite(playroom.id) ? "fill-red-500 text-red-500" : "fill-white/70 text-white stroke-2"} drop-shadow-sm`}
                    />
                  </button>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                              <p className="text-sm font-semibold text-gray-900 truncate pr-2">
                      {playroom.name}
                    </p>
                    <div className="flex items-center space-x-1">
                      <Star size={12} className="text-black fill-current" />
                      <span className="text-sm font-medium">
                        {playroom.rating.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <MapPin size={14} className="text-gray-500 flex-shrink-0" />
                    <p className="text-sm text-gray-600">{playroom.distance}</p>
                  </div>

                  <div className="pt-1">
                    <span className="text-sm font-semibold text-gray-900">
                      {playroom.price && playroom.price > 0 ? `€${playroom.price}` : t("common.labels.priceOnRequest")}
                    </span>
                    {playroom.price && playroom.price > 0 && (
                      <span className="text-sm text-gray-600"> {t("common.labels.perHour")}</span>
                    )}
                  </div>
                </div>
              </div>
                      ))
                    )}
                  </div>
                  
                  {/* Infinite scroll trigger and loading indicator */}
                  {!isLoadingPlayrooms && filteredPlayrooms.length > 0 && (
                    <div ref={observerTarget} className="mt-8 flex justify-center">
                      {isLoadingMore ? (
                        <div className="flex items-center space-x-2 text-gray-600">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-600"></div>
                          <span>{t("common.messages.loadingMore")}</span>
                        </div>
                      ) : hasMore ? (
                        <div className="text-gray-500 text-sm">
                          {t("common.messages.scrollToLoad")}
          </div>
                      ) : (
                        <div className="text-gray-500 text-sm">
                          {t("common.messages.noMorePlayrooms")}
                        </div>
                      )}
                    </div>
                  )}
                </>
        ) : import.meta.env.VITE_PUBLIC_GOOGLE_MAPS_API_KEY ? (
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
                {allPlayroomsForMap.length > 0 ? (
                  allPlayroomsForMap
                    .filter((playroom) => playroom.coordinates && playroom.coordinates.lat && playroom.coordinates.lng)
                    .map((playroom) => (
                      <Marker
                        key={`marker-${playroom.id}`}
                        position={playroom.coordinates}
                        title={playroom.name}
                        onClick={() => navigateToDetails(playroom.id)}
                      />
                    ))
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
        ) : (
          <div
            className="bg-white rounded-xl overflow-hidden border border-gray-200 flex items-center justify-center"
            style={{ height: "70vh" }}
          >
            <div className="text-center p-8">
              <MapPin size={48} className="mx-auto mb-4 text-gray-400" />
              <p className="text-gray-600">{t("common.messages.mapNotAvailable")}</p>
              <p className="text-sm text-gray-400 mt-2">{t("common.messages.googleMapsApiKeyNotConfigured")}</p>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
