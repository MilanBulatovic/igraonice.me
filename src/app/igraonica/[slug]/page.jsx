"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Star,
  MapPin,
  Heart,
  ChevronLeft,
  ChevronRight,
  Wifi,
  Car,
  Coffee,
  Camera,
  X,
  Cake,
  UserCheck,
  Wrench,
  Baby,
  Check,
  Play,
  Mail,
  Phone,
  Users,
  Utensils,
  Circle,
  Gamepad2,
  Sun,
  Accessibility,
  Gift,
  GraduationCap,
  CircleDot,
  Thermometer,
  HeartHandshake,
  CalendarCheck,
  Sparkles,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { APIProvider, Map, Marker } from "@vis.gl/react-google-maps";
import { useNavigate } from "react-router";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import GoogleMapsAttribution from "../../components/GoogleMapsAttribution.jsx";
import { PlayroomDetailSkeleton } from "../../components/SkeletonLoader";
import useFavorites from "@/utils/useFavorites";
import useUser from "@/utils/useUser";
import { apiFetch } from "@/utils/api.js";
import { showSuccessToast, showErrorToast } from "@/utils/toast.jsx";
import { getOptimizedImageUrl } from "@/utils/imageOptimization";
import { useTranslation } from "@/i18n/useTranslation";

// Server-side meta function - executed on server before rendering
// This ensures meta tags are in the initial HTML for optimal SEO
// Note: Meta tags are also updated client-side with dynamic playroom data
export const meta = ({ params }) => {
  const baseUrl = "https://igraonice.me";
  const slug = params?.slug;
  
  // Basic meta tags - will be updated client-side when playroom data loads
  const canonicalUrl = `${baseUrl}/igraonica/${slug}`;
  
  return [
    { title: "Igraonica - igraonice.me" },
    { name: "description", content: "Pronađite detalje o igraonici na igraonice.me - vašoj destinaciji za pronalaženje dječijih igraonica u Crnoj Gori." },
    { rel: "canonical", href: canonicalUrl },
    
    // Open Graph
    { property: "og:title", content: "Igraonica - igraonice.me" },
    { property: "og:description", content: "Pronađite detalje o igraonici na igraonice.me - vašoj destinaciji za pronalaženje dječijih igraonica u Crnoj Gori." },
    { property: "og:url", content: canonicalUrl },
    { property: "og:type", content: "website" },
    { property: "og:image", content: `${baseUrl}/og-image.jpg` },
    { property: "og:site_name", content: "igraonice.me" },
    { property: "og:locale", content: "sr_RS" },
    
    // Twitter Card
    { name: "twitter:title", content: "Igraonica - igraonice.me" },
    { name: "twitter:description", content: "Pronađite detalje o igraonici na igraonice.me - vašoj destinaciji za pronalaženje dječijih igraonica u Crnoj Gori." },
    { name: "twitter:card", content: "summary_large_image" },
    
    // Location
    { name: "geo.region", content: "ME" },
    { name: "geo.placename", content: "Crna Gora" },
  ];
};

// Helper function to detect if URL is a video
const isVideoUrl = (url) => {
  if (!url) return false;
  return /\.(mp4|webm|mov|avi|mkv)$/i.test(url) || 
         /\/video\/upload\//.test(url) ||
         /resource_type=video/.test(url);
};

/** Places API (New): weekdayDescriptions; legacy opening_hours: weekday_text */
function getGoogleOpeningWeekdayLines(openingHours) {
  if (!openingHours || typeof openingHours !== "object") return [];
  const fromNew = openingHours.weekdayDescriptions;
  if (Array.isArray(fromNew) && fromNew.length > 0) return fromNew;
  const fromLegacy = openingHours.weekday_text;
  if (Array.isArray(fromLegacy) && fromLegacy.length > 0) return fromLegacy;
  return [];
}

function formatGoogleOpeningHoursLine(line) {
  if (typeof line !== "string") return String(line);
  return line
    .replace(/Monday/g, "Ponedeljak")
    .replace(/Tuesday/g, "Utorak")
    .replace(/Wednesday/g, "Sreda")
    .replace(/Thursday/g, "Četvrtak")
    .replace(/Friday/g, "Petak")
    .replace(/Saturday/g, "Subota")
    .replace(/Sunday/g, "Nedelja")
    .replace(/Closed/g, "Zatvoreno")
    .replace(/Затворено/gi, "Zatvoreno");
}

/** Same 24h window as GET /api/playrooms/[id]/google-reviews — skip extra request when DB row is already complete and fresh. */
const GOOGLE_REVIEWS_CACHE_MS = 24 * 60 * 60 * 1000;

function needsGoogleReviewsApiFetch(playroomRow) {
  if (!playroomRow?.coordinates_lat || !playroomRow?.coordinates_lng) return false;

  let reviews = playroomRow.google_reviews;
  if (typeof reviews === "string") {
    try {
      reviews = JSON.parse(reviews);
    } catch {
      reviews = [];
    }
  }
  if (!Array.isArray(reviews)) reviews = [];

  const hasOpeningHours =
    playroomRow.google_opening_hours != null &&
    playroomRow.google_opening_hours !== "";

  const rating = playroomRow.google_reviews_rating;
  const hasRating = rating != null && String(rating).trim() !== "";

  if (reviews.length === 0) return true;
  if (!hasOpeningHours) return true;
  if (!hasRating) return true;

  const times = reviews
    .map((r) => (r.cached_at ? new Date(r.cached_at).getTime() : 0))
    .filter((t) => t > 0);
  if (times.length === 0) return true;
  const oldest = Math.min(...times);
  if (Date.now() - oldest >= GOOGLE_REVIEWS_CACHE_MS) return true;

  return false;
}

function PlayroomMapInner({ playroom, t }) {
  const [mapCoordinates, setMapCoordinates] = useState(null);

  useEffect(() => {
    if (playroom.coordinates && 
        playroom.coordinates.lat != null && 
        playroom.coordinates.lng != null) {
      const lat = typeof playroom.coordinates.lat === 'string' 
        ? parseFloat(playroom.coordinates.lat) 
        : Number(playroom.coordinates.lat);
      const lng = typeof playroom.coordinates.lng === 'string' 
        ? parseFloat(playroom.coordinates.lng) 
        : Number(playroom.coordinates.lng);
      
      if (!isNaN(lat) && !isNaN(lng)) {
        setMapCoordinates({ lat, lng });
      }
    }
  }, [playroom.coordinates]);

  if (!mapCoordinates || !mapCoordinates.lat || !mapCoordinates.lng) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100 text-gray-500">
        <MapPin size={48} className="mb-4 text-gray-400" />
        <p className="text-lg">{t("playroom.mapNotAvailable") || "Mapa nije dostupna"}</p>
        <p className="text-sm mt-2 text-gray-400">{playroom.address || playroom.location}</p>
      </div>
    );
  }

  return (
    <Map
      mapId="main-map"
      style={{ width: "100%", height: "100%" }}
      defaultCenter={mapCoordinates}
      defaultZoom={15}
      gestureHandling={"greedy"}
      mapTypeControl={true}
      fullscreenControl={true}
      streetViewControl={true}
      zoomControl={true}
    >
      <Marker 
        position={mapCoordinates}
        title={playroom.name}
        onClick={() => {
          let googleMapsUrl;
          if (playroom.googlePlaceId) {
            googleMapsUrl = `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(playroom.googlePlaceId)}`;
          } else {
            // Use address if available, otherwise use name + location, fallback to coordinates
            const searchQuery = playroom.address 
              ? playroom.address
              : playroom.name && playroom.location
              ? `${playroom.name}, ${playroom.location}`
              : playroom.coordinates && playroom.coordinates.lat && playroom.coordinates.lng
              ? `${playroom.coordinates.lat},${playroom.coordinates.lng}`
              : playroom.name || playroom.location || '';
            googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(searchQuery)}`;
          }
          window.open(googleMapsUrl, '_blank', 'noopener,noreferrer');
        }}
      />
    </Map>
  );
}

function PlayroomMap({ playroom }) {
  const { t } = useTranslation();
  const apiKey = import.meta.env.VITE_PUBLIC_GOOGLE_MAPS_API_KEY;
  
  if (!apiKey) {
  return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100 text-gray-500">
        <MapPin size={48} className="mb-4 text-gray-400" />
        <p className="text-lg">{t("playroom.noCoordinates")}</p>
        <p className="text-sm mt-2 text-gray-400">{playroom.address || playroom.location}</p>
      </div>
    );
  }
  
  return (
    <APIProvider apiKey={apiKey}>
      <PlayroomMapInner playroom={playroom} t={t} />
    </APIProvider>
  );
}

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

// Helper component to render image or video thumbnail
const MediaThumbnail = ({ src, alt, className, onClick, showVideoBadge = true }) => {
  const isVideo = isVideoUrl(src);
  const videoThumbnail = isVideo ? getVideoThumbnail(src) : null;
  // Optimize image for banner (800x800)
  const optimizedSrc = !isVideo ? getOptimizedImageUrl(src, 'medium') : src;
  // Don't optimize video thumbnails - they're already generated by Cloudinary with so_0
  // getOptimizedImageUrl would change /video/upload/ to /image/upload/ which breaks thumbnails
  const optimizedThumbnail = videoThumbnail; // Use thumbnail directly, don't optimize
  
  return (
    <div className="relative w-full h-full">
      {isVideo ? (
        <>
          <video
            src={src}
            poster={optimizedThumbnail || undefined}
            className={className}
            style={{ height: 'inherit' }}
            muted
            playsInline
            onClick={onClick}
            preload="metadata"
          />
          {/* Play icon overlay */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
            <div className="bg-black/50 rounded-full p-3 backdrop-blur-sm">
              <Play size={24} className="text-white fill-white ml-1" />
            </div>
          </div>
          {showVideoBadge && (
            <div className="absolute top-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded flex items-center gap-1 z-20">
              <Camera size={12} />
              <span>Video</span>
            </div>
          )}
        </>
      ) : (
        <img
          src={optimizedSrc}
          alt={alt}
          className={className}
          style={{ height: 'inherit' }}
          onClick={onClick}
        />
      )}
    </div>
  );
};

export default function PlayroomDetailPage({ params }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const [popupImageIndex, setPopupImageIndex] = useState(0);
  const [mobileImageIndex, setMobileImageIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isPopupTransitioning, setIsPopupTransitioning] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [playroom, setPlayroom] = useState(null);
  const [error, setError] = useState(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isBannerVisible, setIsBannerVisible] = useState(false);
  const [showMobileContact, setShowMobileContact] = useState(false);
  const [reviewSlideIndex, setReviewSlideIndex] = useState(0);
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const [reviewsPerSlide, setReviewsPerSlide] = useState(1); // How many reviews to move per slide
  const [reviewsPerView, setReviewsPerView] = useState(() => {
    // Initialize based on window width if available
    if (typeof window !== 'undefined') {
      return window.innerWidth < 768 ? 1 : 2;
    }
    return 1; // Default to mobile view
  }); // How many reviews visible at once
  const [imageSwipeOffset, setImageSwipeOffset] = useState(0);
  const [isImageSwiping, setIsImageSwiping] = useState(false);
  const hasFetchedRef = React.useRef(false);
  const isFetchingRef = React.useRef(false);
  const currentPlayroomIdRef = React.useRef(null);
  const bannerRef = React.useRef(null);
  const reviewSliderRef = React.useRef(null);
  const imageSliderRef = React.useRef(null);
  const touchStartXRef = React.useRef(null);
  const touchEndXRef = React.useRef(null);
  const touchStartTimeRef = React.useRef(null);
  const mouseStartXRef = React.useRef(null);
  const mouseEndXRef = React.useRef(null);
  const mouseStartTimeRef = React.useRef(null);
  const sliderWidthRef = React.useRef(null);
  const imageTouchStartXRef = React.useRef(null);
  const imageTouchEndXRef = React.useRef(null);
  const imageTouchStartTimeRef = React.useRef(null);
  const imageMouseStartXRef = React.useRef(null);
  const imageMouseEndXRef = React.useRef(null);
  const imageMouseStartTimeRef = React.useRef(null);
  const imageSliderWidthRef = React.useRef(null);
  const { user } = useUser();
  const [formattedUpdateTime, setFormattedUpdateTime] = useState(null);

  // Get slug from params and clean it (remove trailing dashes)
  const slug = React.useMemo(() => {
    if (!params?.slug) return null;
    return String(params.slug).replace(/-+$/, ''); // Remove trailing dashes
  }, [params?.slug]);

  // Fetch playroom data from API - find by slug first, then fetch details by ID
  useEffect(() => {
    if (!slug) {
      setError("Invalid slug");
      setIsLoading(false);
      return;
    }

    // Reset if slug changed
    if (currentPlayroomIdRef.current !== slug) {
      hasFetchedRef.current = false;
      isFetchingRef.current = false;
      currentPlayroomIdRef.current = slug;
    }

    // Skip if already fetched or currently fetching
    if (hasFetchedRef.current || isFetchingRef.current) {
      return;
    }

    const fetchPlayroom = async () => {
      try {
        isFetchingRef.current = true;
        setIsLoading(true);
        setError(null);
        
        // First, fetch all playrooms to find the one with matching slug
        const listResponse = await apiFetch('/api/playrooms?status=approved');
        
        if (!listResponse.ok) {
          throw new Error('Failed to fetch playrooms list');
        }
        
        const playroomsList = await listResponse.json();
        
        // Find playroom with matching slug (normalize both slugs for comparison)
        const normalizedSlug = slug.replace(/-+$/, ''); // Remove trailing dashes
        const matchingPlayroom = playroomsList.find(p => {
          const playroomSlug = (p.slug || '').replace(/-+$/, ''); // Remove trailing dashes
          return playroomSlug === normalizedSlug;
        });
        
        if (!matchingPlayroom) {
          setError("Playroom not found");
          setIsLoading(false);
          isFetchingRef.current = false;
          return;
        }
        
        // First fetch playroom data to check if we need Google Reviews API
        const playroomResponse = await apiFetch(`/api/playrooms/${matchingPlayroom.id}`);
        
        if (!playroomResponse.ok) {
          if (playroomResponse.status === 404) {
            setError("Playroom not found");
          } else {
            throw new Error('Failed to fetch playroom');
          }
          return;
        }
        
        const data = await playroomResponse.json();
        
        // Optional second request: only when DB row needs refresh or missing Google fields (see needsGoogleReviewsApiFetch).
        // GET /api/playrooms/:id already returns google_reviews, opening hours, etc. from the same table.
        let googleReviewsData = null;
        if (needsGoogleReviewsApiFetch(data)) {
          try {
            const googleReviewsResponse = await apiFetch(`/api/playrooms/${matchingPlayroom.id}/google-reviews`);
            if (googleReviewsResponse.ok) {
              googleReviewsData = await googleReviewsResponse.json();
            }
          } catch (e) {
            // Continue with database data if API fails
          }
        }
        
        // Parse images - extract URLs from response
        let images = [];
        if (data.images && Array.isArray(data.images)) {
          // Images are already an array of objects with url and order
          images = data.images
            .map(img => typeof img === 'string' ? { url: img, order: 0 } : img)
            .filter(img => img.url && img.url.trim() !== '')
            .sort((a, b) => (a.order || 0) - (b.order || 0));
        } else if (typeof data.images === 'string') {
          try {
            const parsed = JSON.parse(data.images);
            if (Array.isArray(parsed)) {
              images = parsed
                .map(img => typeof img === 'string' ? { url: img, order: 0 } : img)
                .filter(img => img.url && img.url.trim() !== '')
                .sort((a, b) => (a.order || 0) - (b.order || 0));
            }
          } catch (e) {
            images = [];
          }
        }
        
        // Extract URLs and detect if they're videos
        const imageUrls = images
          .map(img => {
            const url = img.url || img;
            if (!url) {
                            return null;
            }
            return url;
          })
          .filter(Boolean)
          .map(url => {
            // Check if URL is a video
            if (isVideoUrl(url)) {
              return url; // Return video URL as-is
            }
            
            // Optimize image URLs
            try {
              const optimized = getOptimizedImageUrl(url, 'large');
              return optimized || url; // Fallback to original if optimization fails
            } catch (error) {
              return url; // Fallback to original on error
            }
          })
          .filter(Boolean); // Remove any null values
        
        // Parse amenities - could be JSON string or array
        let amenities = [];
        if (typeof data.amenities === 'string') {
          try {
            amenities = JSON.parse(data.amenities);
          } catch (e) {
            amenities = [];
          }
        } else if (Array.isArray(data.amenities)) {
          amenities = data.amenities;
        }
        
        // Parse Google reviews if available
        let googleReviews = [];
        if (data.google_reviews) {
          if (typeof data.google_reviews === 'string') {
            try {
              googleReviews = JSON.parse(data.google_reviews);
          } catch (e) {
              googleReviews = [];
          }
          } else if (Array.isArray(data.google_reviews)) {
            googleReviews = data.google_reviews;
          }
        }
        
        // Format coordinates - handle both string and number types
        let coordinates = null;
        if (data.coordinates_lat != null && data.coordinates_lng != null) {
          const lat = typeof data.coordinates_lat === 'string' 
            ? parseFloat(data.coordinates_lat) 
            : Number(data.coordinates_lat);
          const lng = typeof data.coordinates_lng === 'string' 
            ? parseFloat(data.coordinates_lng) 
            : Number(data.coordinates_lng);
          
          // Only set coordinates if both are valid numbers
          if (!isNaN(lat) && !isNaN(lng)) {
            coordinates = { lat, lng };
          }
        }
        
        // Transform API data to match expected format
        const transformedPlayroom = {
          id: data.id,
          name: data.name || "Unnamed Playroom",
          location: data.location || "Unknown Location",
          neighborhood: data.neighborhood || "",
          address: data.address || "",
          coordinates: coordinates,
          rating: parseFloat(data.rating) || 0,
          reviews: data.reviews_count || 0,
          price: data.price != null ? parseFloat(data.price) : null,
          phone: data.phone || "",
          hostEmail: data.host_email || "",
          hostName: data.host_name || data.hostName || "Host",
          instagramUrl: data.instagram_url || "",
          facebookUrl: data.facebook_url || "",
          hostJoinedDate: "Joined recently", // Not in database
          hostRating: parseFloat(data.rating) || 0,
          hostReviews: data.reviews_count || 0,
          status: data.status || 'pending', // Add status
          images: imageUrls,
          ageRange: data.age_range || "N/A",
          capacity: data.capacity || 0,
          amenities: amenities.map(amenity => {
            // Map amenity name to icon (must match names from form)
            const iconMap = {
              'WiFi': Wifi,
              'Parking': Car,
              'Snack bar': Coffee,
              'Security cameras': Camera,
              'Rođendani': Cake,
              'Animatori': UserCheck,
              'Radionice': Sparkles,
              'Dnevni boravak': Baby,
              'Prostor za roditelje (kafić / lounge)': Users,
              'Hrana i piće (meni / ketering / dozvoljeno unošenje)': Utensils,
              'Soft play zona (1–3 godine)': Baby,
              'Trampolin zona / ninja poligon': Circle,
              'Video igre / PlayStation / VR': Gamepad2,
              'Prostor na otvorenom / dvorište': Sun,
              'Pristup za kolica (rampe)': Accessibility,
              'Baby corner': Baby,
              'Organizacija proslava "ključ u ruke"': Gift,
              'Posebne ponude za škole / vrtiće': GraduationCap,
              'Bazen sa lopticama / tobogani': CircleDot,
              'Klima / grijanje': Thermometer,
              'Prikladno za djecu sa posebnim potrebama': HeartHandshake,
              'Online rezervacija termina': CalendarCheck,
            };
            return {
              name: amenity,
              icon: iconMap[amenity] || Coffee,
            };
          }),
          description: data.description || "",
          policies: "Check-in: Flexible • Cancellation: Free cancellation for 48 hours",
          distance: data.location || "",
          videoUrl: "", // Not in database
          googleReviews: googleReviews,
          googleReviewsRating: data.google_reviews_rating ? parseFloat(data.google_reviews_rating) : null,
          googleReviewsTotal: data.google_reviews_total ? parseInt(data.google_reviews_total) : null,
          googlePlaceId: data.google_place_id || null,
          // Use Google Reviews API data if available, otherwise use database data
          googleOpeningHours: googleReviewsData?.openingHours 
            ? (typeof googleReviewsData.openingHours === 'string' ? JSON.parse(googleReviewsData.openingHours) : googleReviewsData.openingHours)
            : (data.google_opening_hours ? (typeof data.google_opening_hours === 'string' ? JSON.parse(data.google_opening_hours) : data.google_opening_hours) : null),
          userId: data.user_id || null,
          liveCrowd: data.live_crowd || null,
        };
        
        // Update with Google Reviews data if available
        if (googleReviewsData) {
          transformedPlayroom.googleReviews = googleReviewsData.reviews || transformedPlayroom.googleReviews;
          transformedPlayroom.googleReviewsRating = googleReviewsData.rating ? parseFloat(googleReviewsData.rating) : transformedPlayroom.googleReviewsRating;
          transformedPlayroom.googleReviewsTotal = googleReviewsData.totalReviews || transformedPlayroom.googleReviewsTotal;
          if (googleReviewsData.openingHours) {
            transformedPlayroom.googleOpeningHours = typeof googleReviewsData.openingHours === 'string' 
              ? JSON.parse(googleReviewsData.openingHours) 
              : googleReviewsData.openingHours;
          }
        }
        
        setPlayroom(transformedPlayroom);
        hasFetchedRef.current = true;
        
        // Update meta tags dynamically
        if (typeof document !== 'undefined') {
          const title = `${transformedPlayroom.name} - igraonice.me`;
          const description = transformedPlayroom.description 
            ? `${transformedPlayroom.description.substring(0, 155)}...`
            : `Pronađite ${transformedPlayroom.name} u ${transformedPlayroom.distance || 'Crnoj Gori'}. ${transformedPlayroom.capacity ? `Kapacitet: ${transformedPlayroom.capacity} gostiju.` : ''} ${transformedPlayroom.price ? `Cijena: €${transformedPlayroom.price}/sat.` : ''}`;
          const imageUrl = transformedPlayroom.images && transformedPlayroom.images.length > 0 
            ? transformedPlayroom.images[0]
            : 'https://igraonice.me/og-image.jpg';
          
          // Update title
          document.title = title;
          
          // Update meta description
          let metaDesc = document.querySelector('meta[name="description"]');
          if (!metaDesc) {
            metaDesc = document.createElement('meta');
            metaDesc.setAttribute('name', 'description');
            document.head.appendChild(metaDesc);
          }
          metaDesc.setAttribute('content', description);
          
          // Update Open Graph tags
          const updateOGTag = (property, content) => {
            let tag = document.querySelector(`meta[property="${property}"]`);
            if (!tag) {
              tag = document.createElement('meta');
              tag.setAttribute('property', property);
              document.head.appendChild(tag);
            }
            tag.setAttribute('content', content);
          };
          
          updateOGTag('og:title', title);
          updateOGTag('og:description', description);
          updateOGTag('og:image', imageUrl);
          updateOGTag('og:url', `https://igraonice.me/igraonica/${slug}`);
          
          // Update Twitter Card tags
          const updateTwitterTag = (name, content) => {
            let tag = document.querySelector(`meta[name="${name}"]`);
            if (!tag) {
              tag = document.createElement('meta');
              tag.setAttribute('name', name);
              document.head.appendChild(tag);
            }
            tag.setAttribute('content', content);
          };
          
          updateTwitterTag('twitter:title', title);
          updateTwitterTag('twitter:description', description);
          updateTwitterTag('twitter:image', imageUrl);
        }
      } catch (err) {
        console.error('Error fetching playroom:', err);
        setError(err.message || 'Failed to load playroom');
        hasFetchedRef.current = false; // Allow retry on error
      } finally {
        setIsLoading(false);
        isFetchingRef.current = false;
      }
    };
    
    fetchPlayroom();
  }, [slug]);

  const nextImage = (e) => {
    if (e) e.stopPropagation();
    if (playroom && playroom.images) {
      setPopupImageIndex((prev) =>
        prev === playroom.images.length - 1 ? 0 : prev + 1,
      );
    }
  };

  const prevImage = (e) => {
    if (e) e.stopPropagation();
    if (playroom && playroom.images) {
      setPopupImageIndex((prev) =>
        prev === 0 ? playroom.images.length - 1 : prev - 1,
      );
    }
  };

  // Mobile slider navigation
  const nextMobileImage = () => {
    if (playroom && playroom.images && !isTransitioning) {
      setIsTransitioning(true);
      setMobileImageIndex((prev) =>
        prev === playroom.images.length - 1 ? 0 : prev + 1
      );
      setTimeout(() => setIsTransitioning(false), 300);
    }
  };

  const prevMobileImage = () => {
    if (playroom && playroom.images && !isTransitioning) {
      setIsTransitioning(true);
      setMobileImageIndex((prev) =>
        prev === 0 ? playroom.images.length - 1 : prev - 1
      );
      setTimeout(() => setIsTransitioning(false), 300);
    }
  };

  // Reset mobile image index when playroom changes
  useEffect(() => {
    if (playroom && playroom.images) {
      setMobileImageIndex(0);
    }
  }, [playroom?.id]);

  // Detect screen size for reviews per slide
  useEffect(() => {
    const updateReviewsPerSlide = () => {
      // Mobile: 1 review per slide and view, Desktop (md and up): 1 per slide, 2 per view
      const isMobile = window.innerWidth < 768; // md breakpoint
      const newReviewsPerSlide = 1; // Move 1 review per slide
      const newReviewsPerView = isMobile ? 1 : 2; // Show 1 review on mobile, 2 on desktop
      setReviewsPerSlide(newReviewsPerSlide);
      setReviewsPerView(newReviewsPerView);
      
      // Recalculate total slides and ensure index is valid
      if (playroom) {
        const reviews = playroom.googleReviews && playroom.googleReviews.length > 0 
          ? playroom.googleReviews 
          : [];
        const totalSlides = Math.ceil(reviews.length / newReviewsPerSlide);
        // Reset slide index when reviews per slide changes, but ensure it's not out of bounds
        setReviewSlideIndex((prev) => Math.min(prev, Math.max(0, totalSlides - 1)));
      } else {
        setReviewSlideIndex(0);
      }
    };

    updateReviewsPerSlide();
    window.addEventListener('resize', updateReviewsPerSlide);
    
    return () => {
      window.removeEventListener('resize', updateReviewsPerSlide);
    };
  }, [playroom]);

  // Ensure reviewSlideIndex is always within bounds when reviewsPerSlide or playroom changes
  useEffect(() => {
    if (playroom) {
      const reviews = playroom.googleReviews && playroom.googleReviews.length > 0 
        ? playroom.googleReviews 
        : [];
      const reviewSlides = Math.ceil(reviews.length / reviewsPerSlide);
      const totalSlides = reviewSlides + 1; // +1 for the "View all reviews" slide
      if (reviewSlideIndex >= totalSlides) {
        setReviewSlideIndex(Math.max(0, totalSlides - 1));
      }
    }
  }, [playroom, reviewsPerSlide, reviewSlideIndex]);

  // Swipe handlers for review slider with free mode
  const minSwipeDistance = 50;

  // Shared function to calculate offset and bounds
  const calculateOffset = (currentX, startX) => {
    if (!startX || !sliderWidthRef.current) return 0;
    
    const diff = currentX - startX;
    const offsetPercent = (diff / sliderWidthRef.current) * 100;
    
    const reviews = playroom?.googleReviews && playroom.googleReviews.length > 0 
      ? playroom.googleReviews 
      : [];
    const reviewSlides = Math.ceil(reviews.length / reviewsPerSlide);
    const totalSlides = reviewSlides + 1; // +1 for the "View all reviews" slide
    
    const currentSlideIndex = Math.min(reviewSlideIndex, Math.max(0, totalSlides - 1));
    
    // Offset depends on how many reviews are visible at once
    const slideOffsetPercent = reviewsPerView === 1 ? 100 : 50;
    let minOffset = currentSlideIndex >= totalSlides - 1 ? 0 : -slideOffsetPercent;
    let maxOffset = currentSlideIndex <= 0 ? 0 : slideOffsetPercent;
    
    let clampedOffset = Math.max(minOffset, Math.min(maxOffset, offsetPercent));
    
    // Add resistance when trying to swipe beyond bounds
    if (offsetPercent < minOffset) {
      const excess = minOffset - offsetPercent;
      clampedOffset = minOffset - excess * 0.3;
    } else if (offsetPercent > maxOffset) {
      const excess = offsetPercent - maxOffset;
      clampedOffset = maxOffset + excess * 0.3;
    }
    
    return clampedOffset;
  };

  // Shared function to handle drag end
  const handleDragEnd = (startX, endX, startTime) => {
    if (!startX || !endX || !sliderWidthRef.current || !startTime) {
      setIsSwiping(false);
      setSwipeOffset(0);
      return;
    }
    
    const distance = endX - startX;
    const distancePercent = Math.abs(distance / sliderWidthRef.current) * 100;
    const timeElapsed = Date.now() - startTime;
    const velocity = Math.abs(distance) / timeElapsed;
    const isLeftDrag = distance < 0;
    const isRightDrag = distance > 0;

    const reviews = playroom?.googleReviews && playroom.googleReviews.length > 0 
      ? playroom.googleReviews 
      : [];
    const reviewSlides = Math.ceil(reviews.length / reviewsPerSlide);
    const totalSlides = reviewSlides + 1; // +1 for the "View all reviews" slide
    
    const fastDrag = velocity > 0.3;
    const longDrag = distancePercent > 15;
    const shouldSwitch = fastDrag || longDrag;
    
    if (shouldSwitch) {
      if (isLeftDrag && reviewSlideIndex < totalSlides - 1) {
        setReviewSlideIndex((prev) => Math.min(prev + 1, totalSlides - 1));
      } else if (isRightDrag && reviewSlideIndex > 0) {
        setReviewSlideIndex((prev) => Math.max(prev - 1, 0));
      }
    }
    
    setIsSwiping(false);
    setSwipeOffset(0);
  };

  const onTouchStart = (e) => {
    if (!reviewSliderRef.current) return;
    touchEndXRef.current = null;
    touchStartXRef.current = e.targetTouches[0].clientX;
    touchStartTimeRef.current = Date.now();
    setIsSwiping(true);
    setSwipeOffset(0);
    
    // Get slider width
    if (reviewSliderRef.current) {
      sliderWidthRef.current = reviewSliderRef.current.offsetWidth;
    }
  };

  const onTouchMove = (e) => {
    if (!touchStartXRef.current || !sliderWidthRef.current) return;
    
    e.preventDefault();
    
    const currentX = e.targetTouches[0].clientX;
    touchEndXRef.current = currentX;
    
    const clampedOffset = calculateOffset(currentX, touchStartXRef.current);
    setSwipeOffset(clampedOffset);
  };

  const onTouchEnd = () => {
    handleDragEnd(touchStartXRef.current, touchEndXRef.current, touchStartTimeRef.current);
    touchStartXRef.current = null;
    touchEndXRef.current = null;
    touchStartTimeRef.current = null;
  };

  // Mouse drag handlers for desktop
  const onMouseDown = (e) => {
    if (!reviewSliderRef.current) return;
    e.preventDefault();
    mouseEndXRef.current = null;
    mouseStartXRef.current = e.clientX;
    mouseStartTimeRef.current = Date.now();
    setIsSwiping(true);
    setSwipeOffset(0);
    
    if (reviewSliderRef.current) {
      sliderWidthRef.current = reviewSliderRef.current.offsetWidth;
    }
  };

  const onMouseMove = (e) => {
    if (!mouseStartXRef.current || !sliderWidthRef.current) return;
    
    const currentX = e.clientX;
    mouseEndXRef.current = currentX;
    
    const clampedOffset = calculateOffset(currentX, mouseStartXRef.current);
    setSwipeOffset(clampedOffset);
  };

  const onMouseUp = () => {
    handleDragEnd(mouseStartXRef.current, mouseEndXRef.current, mouseStartTimeRef.current);
    mouseStartXRef.current = null;
    mouseEndXRef.current = null;
    mouseStartTimeRef.current = null;
  };

  // Handle mouse leave to reset drag
  const onMouseLeave = () => {
    if (mouseStartXRef.current) {
      handleDragEnd(mouseStartXRef.current, mouseEndXRef.current || mouseStartXRef.current, mouseStartTimeRef.current);
      mouseStartXRef.current = null;
      mouseEndXRef.current = null;
      mouseStartTimeRef.current = null;
    }
  };

  // Global mouse event listeners for drag outside element
  useEffect(() => {
    if (!isSwiping || !mouseStartXRef.current) return;

    const handleGlobalMouseMove = (e) => {
      if (mouseStartXRef.current && sliderWidthRef.current) {
        const currentX = e.clientX;
        mouseEndXRef.current = currentX;
        const clampedOffset = calculateOffset(currentX, mouseStartXRef.current);
        setSwipeOffset(clampedOffset);
      }
    };

    const handleGlobalMouseUp = () => {
      if (mouseStartXRef.current) {
        handleDragEnd(mouseStartXRef.current, mouseEndXRef.current || mouseStartXRef.current, mouseStartTimeRef.current);
        mouseStartXRef.current = null;
        mouseEndXRef.current = null;
        mouseStartTimeRef.current = null;
      }
    };

    document.addEventListener('mousemove', handleGlobalMouseMove);
    document.addEventListener('mouseup', handleGlobalMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isSwiping]);

  // Image slider swipe handlers
  const calculateImageOffset = useCallback((currentX, startX) => {
    if (!startX || !imageSliderWidthRef.current) return 0;
    
    const diff = currentX - startX;
    const offsetPercent = (diff / imageSliderWidthRef.current) * 100;
    
    if (!playroom || !playroom.images) return 0;
    const totalImages = playroom.images.length;
    const currentImageIndex = Math.min(mobileImageIndex, Math.max(0, totalImages - 1));
    
    let minOffset = currentImageIndex >= totalImages - 1 ? 0 : -100;
    let maxOffset = currentImageIndex <= 0 ? 0 : 100;
    
    let clampedOffset = Math.max(minOffset, Math.min(maxOffset, offsetPercent));
    
    // Add resistance when trying to swipe beyond bounds
    if (offsetPercent < minOffset) {
      const excess = minOffset - offsetPercent;
      clampedOffset = minOffset - excess * 0.3;
    } else if (offsetPercent > maxOffset) {
      const excess = offsetPercent - maxOffset;
      clampedOffset = maxOffset + excess * 0.3;
    }
    
    return clampedOffset;
  }, [playroom, mobileImageIndex]);

  const handleImageDragEnd = useCallback((startX, endX, startTime) => {
    if (!startX || !endX || !imageSliderWidthRef.current || !startTime) {
      setIsImageSwiping(false);
      setImageSwipeOffset(0);
      return;
    }
    
    const distance = endX - startX;
    const distancePercent = Math.abs(distance / imageSliderWidthRef.current) * 100;
    const timeElapsed = Date.now() - startTime;
    const velocity = Math.abs(distance) / timeElapsed;
    const isLeftDrag = distance < 0;
    const isRightDrag = distance > 0;

    if (!playroom || !playroom.images) {
      setIsImageSwiping(false);
      setImageSwipeOffset(0);
      return;
    }
    
    const totalImages = playroom.images.length;
    const fastDrag = velocity > 0.3;
    const longDrag = distancePercent > 15;
    const shouldSwitch = fastDrag || longDrag;
    
    if (shouldSwitch) {
      if (isLeftDrag && mobileImageIndex < totalImages - 1) {
        setMobileImageIndex((prev) => Math.min(prev + 1, totalImages - 1));
      } else if (isRightDrag && mobileImageIndex > 0) {
        setMobileImageIndex((prev) => Math.max(prev - 1, 0));
      }
    }
    
    setIsImageSwiping(false);
    setImageSwipeOffset(0);
  }, [playroom, mobileImageIndex]);

  const onImageTouchStart = (e) => {
    if (!imageSliderRef.current) return;
    imageTouchEndXRef.current = null;
    imageTouchStartXRef.current = e.targetTouches[0].clientX;
    imageTouchStartTimeRef.current = Date.now();
    setIsImageSwiping(true);
    setImageSwipeOffset(0);
    
    if (imageSliderRef.current) {
      imageSliderWidthRef.current = imageSliderRef.current.offsetWidth;
    }
  };

  const onImageTouchMove = (e) => {
    if (!imageTouchStartXRef.current || !imageSliderWidthRef.current) return;
    
    e.preventDefault();
    
    const currentX = e.targetTouches[0].clientX;
    imageTouchEndXRef.current = currentX;
    
    const clampedOffset = calculateImageOffset(currentX, imageTouchStartXRef.current);
    setImageSwipeOffset(clampedOffset);
  };

  const onImageTouchEnd = () => {
    handleImageDragEnd(imageTouchStartXRef.current, imageTouchEndXRef.current, imageTouchStartTimeRef.current);
    imageTouchStartXRef.current = null;
    imageTouchEndXRef.current = null;
    imageTouchStartTimeRef.current = null;
  };

  const onImageMouseDown = (e) => {
    if (!imageSliderRef.current) return;
    e.preventDefault();
    imageMouseEndXRef.current = null;
    imageMouseStartXRef.current = e.clientX;
    imageMouseStartTimeRef.current = Date.now();
    setIsImageSwiping(true);
    setImageSwipeOffset(0);
    
    if (imageSliderRef.current) {
      imageSliderWidthRef.current = imageSliderRef.current.offsetWidth;
    }
  };

  const onImageMouseMove = (e) => {
    if (!imageMouseStartXRef.current || !imageSliderWidthRef.current) return;
    
    const currentX = e.clientX;
    imageMouseEndXRef.current = currentX;
    
    const clampedOffset = calculateImageOffset(currentX, imageMouseStartXRef.current);
    setImageSwipeOffset(clampedOffset);
  };

  const onImageMouseUp = () => {
    handleImageDragEnd(imageMouseStartXRef.current, imageMouseEndXRef.current, imageMouseStartTimeRef.current);
    imageMouseStartXRef.current = null;
    imageMouseEndXRef.current = null;
    imageMouseStartTimeRef.current = null;
  };

  const onImageMouseLeave = () => {
    if (imageMouseStartXRef.current) {
      handleImageDragEnd(imageMouseStartXRef.current, imageMouseEndXRef.current || imageMouseStartXRef.current, imageMouseStartTimeRef.current);
      imageMouseStartXRef.current = null;
      imageMouseEndXRef.current = null;
      imageMouseStartTimeRef.current = null;
    }
  };

  // Global mouse event listeners for image slider drag outside element
  useEffect(() => {
    if (!isImageSwiping || !imageMouseStartXRef.current) return;

    const handleGlobalMouseMove = (e) => {
      if (imageMouseStartXRef.current && imageSliderWidthRef.current) {
        const currentX = e.clientX;
        imageMouseEndXRef.current = currentX;
        const clampedOffset = calculateImageOffset(currentX, imageMouseStartXRef.current);
        setImageSwipeOffset(clampedOffset);
      }
    };

    const handleGlobalMouseUp = () => {
      if (imageMouseStartXRef.current) {
        handleImageDragEnd(imageMouseStartXRef.current, imageMouseEndXRef.current || imageMouseStartXRef.current, imageMouseStartTimeRef.current);
        imageMouseStartXRef.current = null;
        imageMouseEndXRef.current = null;
        imageMouseStartTimeRef.current = null;
      }
    };

    document.addEventListener('mousemove', handleGlobalMouseMove);
    document.addEventListener('mouseup', handleGlobalMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isImageSwiping, calculateImageOffset, handleImageDragEnd]);

  // Track banner visibility on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (bannerRef.current) {
        const rect = bannerRef.current.getBoundingClientRect();
        const isVisible = rect.bottom > 0 && rect.top < window.innerHeight;
        setIsBannerVisible(isVisible);
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check initial state

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [playroom]);

  // Update playroom status
  const updatePlayroomStatus = async (newStatus) => {
    if (!playroom || isUpdatingStatus) return;

    try {
      setIsUpdatingStatus(true);
      const response = await fetch(`/api/playrooms/${playroom.id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update status");
      }

      const data = await response.json();
      showSuccessToast(`Playroom ${newStatus === 'approved' ? 'odobren' : newStatus === 'rejected' ? 'odbijen' : 'postavljen na čekanje'}`);
      
      // Update local state
      setPlayroom(prev => ({
        ...prev,
        status: newStatus
      }));
    } catch (error) {
            showErrorToast(error.message || "Greška pri ažuriranju statusa");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const [isUpdatingLiveCrowd, setIsUpdatingLiveCrowd] = useState(false);

  const updateLiveCrowdStatus = async (status) => {
    if (!playroom || isUpdatingLiveCrowd) return;

    try {
      setIsUpdatingLiveCrowd(true);
      const response = await apiFetch(`/api/playrooms/${playroom.id}/live-crowd`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update live crowd status");
      }

      const data = await response.json();
      const statusLabels = {
        green: 'Mala gužva',
        yellow: 'Umjerena gužva',
        red: 'Velika gužva',
        unknown: 'Nepoznato'
      };
      showSuccessToast(`Status posjete ažuriran: ${statusLabels[status] || status}`);
      
      // Update live_crowd in state
      setPlayroom(prev => ({
        ...prev,
        liveCrowd: data.playroom?.live_crowd || null
      }));
    } catch (error) {
      console.error("Error updating live crowd status:", error);
      showErrorToast(error.message || "Failed to update live crowd status");
    } finally {
      setIsUpdatingLiveCrowd(false);
    }
  };

  // Check if current user is the owner of the playroom
  const isOwner = user && playroom && user.id === playroom.userId;

  // Handle ESC key to close the slider
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape" && showAllPhotos) {
        setShowAllPhotos(false);
      }
    };

    if (showAllPhotos) {
      document.addEventListener("keydown", handleEscape);
      // Prevent body scroll when slider is open
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [showAllPhotos]);

  // Show skeleton loader while loading
  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <PlayroomDetailSkeleton />
        <Footer />
      </div>
    );
  }

  if (!playroom) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-gray-800 mb-4">
            {t("playroom.title")} {t("common.messages.noResults")}
          </h1>
          <button
            onClick={() => window.history.back()}
            className="text-[#FF5A5F] underline hover:no-underline"
          >
            {t("common.buttons.back")}
          </button>
        </div>
      </div>
    );
  }

  // Generate structured data for playroom
  const structuredData = playroom ? {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": playroom.name,
    "description": playroom.description || `Igraonica ${playroom.name} u ${playroom.distance || 'Crnoj Gori'}`,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": playroom.address || playroom.distance || "",
      "addressLocality": playroom.distance || "",
      "addressCountry": "ME"
    },
    "telephone": playroom.phone || "",
    "priceRange": playroom.price ? `€${playroom.price}/sat` : "",
    "image": playroom.images && playroom.images.length > 0 ? playroom.images[0] : "",
    "aggregateRating": playroom.rating ? {
      "@type": "AggregateRating",
      "ratingValue": playroom.rating,
      "reviewCount": playroom.reviews || 0
    } : undefined,
    "amenityFeature": playroom.amenities ? playroom.amenities.map(amenity => ({
      "@type": "LocationFeatureSpecification",
      "name": typeof amenity === 'object' ? amenity.name : amenity
    })) : []
  } : null;

  return (
    <div className="min-h-screen bg-white">
      {/* Structured Data (JSON-LD) */}
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData)
          }}
        />
      )}
      
      {/* Full Screen Photo Slider Popup */}
      {showAllPhotos && (
        <div 
          className="fixed inset-0 z-50 bg-black bg-opacity-95 flex items-center justify-center"
          onClick={() => setShowAllPhotos(false)}
        >
          <div 
            className="relative w-full h-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowAllPhotos(false)}
              className="absolute top-6 right-6 text-white bg-gray-800 rounded-full w-12 h-12 flex items-center justify-center hover:bg-gray-700 transition-colors z-10 shadow-lg"
              aria-label="Close gallery"
            >
              <X size={24} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                prevImage(e);
              }}
              className="absolute left-6 top-1/2 transform -translate-y-1/2 text-white bg-gray-800 rounded-full w-10 h-10 flex items-center justify-center hover:bg-gray-700 transition-colors z-20"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                nextImage(e);
              }}
              className="absolute right-6 top-1/2 transform -translate-y-1/2 text-white bg-gray-800 rounded-full w-10 h-10 flex items-center justify-center hover:bg-gray-700 transition-colors z-20"
            >
              <ChevronRight size={20} />
            </button>

            <div className="w-full h-full flex items-center justify-center relative overflow-hidden">
              {/* Fade + Scale transition wrapper */}
              <div className="relative w-full h-full flex items-center justify-center">
                {playroom.images.map((image, index) => {
                  const isActive = index === popupImageIndex;
                  const isVideo = isVideoUrl(image);
                  
                  return (
                    <div
                      key={index}
                      className={`absolute w-full h-full flex items-center justify-center transition-all duration-500 ease-in-out ${
                        isActive 
                          ? 'opacity-100 scale-100 z-10' 
                          : 'opacity-0 scale-95 z-0 pointer-events-none'
                      }`}
                    >
                      {isVideo ? (
                        <video
                          src={image}
                          controls
                          autoPlay
                          className="max-w-full max-h-full object-contain"
                          playsInline
                          controlsList="nodownload"
                        />
                      ) : (
                        <img
                          src={image}
                          alt={`${playroom.name} - Image ${index + 1}`}
                          className="max-w-full max-h-full object-contain"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 text-white text-sm">
              {popupImageIndex + 1} / {playroom.images.length}
            </div>
          </div>
        </div>
      )}

      <Header />

      {/* Image Gallery - Hero Section */}
      {playroom && playroom.images && playroom.images.length > 0 && (
        <div className="w-full" ref={bannerRef}>
          {/* Desktop Grid Layout */}
          <div className="hidden md:block">
            <div className="grid grid-cols-2 gap-2 md:height-50vh rounded-none" style={{ height: "80vh" }}>
              {/* Left side - Full height main image/video */}
              {playroom.images[0] && (
                <div className="relative overflow-hidden rounded-br-lg h-full w-full">
                  <MediaThumbnail
                    src={playroom.images[0]}
                    alt={`${playroom.name} - Main image`}
                    className="w-full h-full object-cover object-center hover:brightness-90 transition-all cursor-pointer"
                    onClick={() => {
                      setPopupImageIndex(0);
                      setShowAllPhotos(true);
                    }}
                    showVideoBadge={true}
                  />
                </div>
              )}
              
              {/* Right side - 2x2 grid for 4 smaller images (always 4 squares) */}
              <div className="grid grid-cols-2 gap-2 h-full">
                {/* Top left - Image 2 */}
                <div className="relative overflow-hidden rounded-b-lg" style={{ height: "calc((80vh - 0.5rem) / 2)" }}>
                  {playroom.images[1] ? (
                    <MediaThumbnail
                      src={playroom.images[1]}
                      alt={`${playroom.name} - Image 2`}
                      className="w-full h-full object-cover object-center hover:brightness-90 transition-all cursor-pointer"
                      onClick={() => {
                        setPopupImageIndex(1);
                        setShowAllPhotos(true);
                      }}
                      showVideoBadge={true}
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200"></div>
                  )}
                </div>
                
                {/* Top right - Image 3 */}
                <div className="relative overflow-hidden rounded-bl-lg" style={{ height: "calc((80vh - 0.5rem) / 2)" }}>
                  {playroom.images[2] ? (
                    <MediaThumbnail
                      src={playroom.images[2]}
                      alt={`${playroom.name} - Image 3`}
                      className="w-full h-full object-cover object-center hover:brightness-90 transition-all cursor-pointer"
                      onClick={() => {
                        setPopupImageIndex(2);
                        setShowAllPhotos(true);
                      }}
                      showVideoBadge={true}
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200"></div>
                  )}
                </div>
                
                {/* Bottom left - Image 4 */}
                <div className="relative overflow-hidden rounded-lg" style={{ height: "calc((80vh - 0.5rem) / 2)" }}>
                  {playroom.images[3] ? (
                    <MediaThumbnail
                      src={playroom.images[3]}
                      alt={`${playroom.name} - Image 4`}
                      className="w-full h-full object-cover object-center hover:brightness-90 transition-all cursor-pointer"
                      onClick={() => {
                        setPopupImageIndex(3);
                        setShowAllPhotos(true);
                      }}
                      showVideoBadge={true}
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200"></div>
                  )}
                </div>
                
                {/* Bottom right - Image 5 or "Show all" button */}
                <div className="relative overflow-hidden rounded-bl-lg rounded-tl-lg" style={{ height: "calc((80vh - 0.5rem) / 2)" }}>
                  {playroom.images.length > 4 ? (
                    <>
                      {playroom.images[4] ? (
                        <MediaThumbnail
                          src={playroom.images[4]}
                          alt={`${playroom.name} - Image 5`}
                          className="w-full h-full object-cover object-center hover:brightness-90 transition-all cursor-pointer"
                          onClick={() => {
                            setPopupImageIndex(4);
                            setShowAllPhotos(true);
                          }}
                          showVideoBadge={true}
                        />
                      ) : null}
                      <button
                        className="no-border-radius absolute inset-0 bg-black bg-opacity-50 text-white font-medium text-sm hover:bg-opacity-60 transition-all flex items-center justify-center z-10"
                        onClick={() => {
                          setPopupImageIndex(playroom.images[4] ? 4 : 0);
                          setShowAllPhotos(true);
                        }}
                      >
                        {t("playroom.allPhotos")} ({playroom.images.length})
                      </button>
                    </>
                  ) : playroom.images[4] ? (
                    <MediaThumbnail
                      src={playroom.images[4]}
                      alt={`${playroom.name} - Image 5`}
                      className="w-full h-full object-cover object-center hover:brightness-90 transition-all cursor-pointer"
                      onClick={() => {
                        setPopupImageIndex(4);
                        setShowAllPhotos(true);
                      }}
                      showVideoBadge={true}
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200"></div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Slider Layout */}
          <div 
            className="md:hidden relative select-none cursor-grab active:cursor-grabbing"
            ref={imageSliderRef}
            onTouchStart={onImageTouchStart}
            onTouchMove={onImageTouchMove}
            onTouchEnd={onImageTouchEnd}
            onMouseDown={onImageMouseDown}
            onMouseMove={onImageMouseMove}
            onMouseUp={onImageMouseUp}
            onMouseLeave={onImageMouseLeave}
            style={{ touchAction: 'pan-x', willChange: isImageSwiping ? 'transform' : 'auto' }}
          >
            <div 
              className="relative w-full overflow-hidden" 
              style={{ 
                height: "400px"
              }}
            >
              {/* Images/Videos with swipe transition */}
              <div
                className="flex h-full"
                style={{
                  transform: `translateX(calc(-${mobileImageIndex * 100}% + ${imageSwipeOffset}%))`,
                  transition: isImageSwiping ? 'none' : 'transform 0.3s ease-out',
                  willChange: isImageSwiping ? 'transform' : 'auto'
                }}
              >
              {playroom.images.map((image, index) => {
                const isVideo = isVideoUrl(image);
                return (
                  <div
                    key={index}
                    className="flex-shrink-0 w-full h-full relative"
                  >
                    {isVideo ? (
                      <>
                        <video
                          src={image}
                          poster={getVideoThumbnail(image) || undefined}
                          className="w-full h-full object-cover object-center"
                          muted
                          playsInline
                          preload="metadata"
                          onClick={() => {
                            setPopupImageIndex(index);
                            setShowAllPhotos(true);
                          }}
                        />
                        {/* Play icon overlay */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                          <div className="bg-black/50 rounded-full p-3 backdrop-blur-sm">
                            <Play size={24} className="text-white fill-white ml-1" />
                          </div>
                        </div>
                        <div className="absolute top-4 left-4 bg-black/70 text-white text-xs px-2 py-1 rounded flex items-center gap-1 z-20">
                          <Camera size={12} />
                          <span>Video</span>
                        </div>
                      </>
                    ) : (
                      <img
                        src={getOptimizedImageUrl(image, 'medium')}
                        alt={`${playroom.name} - Image ${index + 1}`}
                        className="w-full h-full object-cover object-center"
                        loading={index < 4 ? "eager" : "lazy"}
                        onClick={() => {
                          setPopupImageIndex(index);
                          setShowAllPhotos(true);
                        }}
                      />
                    )}
                  </div>
                );
              })}
              </div>

              {/* Navigation Buttons - Left */}
              {playroom.images.length > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      prevMobileImage();
                    }}
                    onMouseDown={(e) => e.stopPropagation()}
                    onTouchStart={(e) => e.stopPropagation()}
                    className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition-all hover:scale-110"
                    aria-label="Previous image"
                  >
                    <ChevronLeft size={20} className="text-gray-800" />
                  </button>

                  {/* Navigation Buttons - Right */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      nextMobileImage();
                    }}
                    onMouseDown={(e) => e.stopPropagation()}
                    onTouchStart={(e) => e.stopPropagation()}
                    className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition-all hover:scale-110"
                    aria-label="Next image"
                  >
                    <ChevronRight size={20} className="text-gray-800" />
                  </button>
                </>
              )}

              {/* Dots Indicator */}
              {playroom.images.length > 1 && (
                <div 
                  className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2"
                  onMouseDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                >
                  {playroom.images.map((_, index) => (
                    <button
                      key={index}
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsTransitioning(true);
                        setMobileImageIndex(index);
                        setTimeout(() => setIsTransitioning(false), 300);
                      }}
                      className={`transition-all rounded-full ${
                        index === mobileImageIndex
                          ? 'w-2 h-2 bg-white'
                          : 'w-2 h-2 bg-white/50 hover:bg-white/75'
                      }`}
                      aria-label={`Go to image ${index + 1}`}
                    />
                  ))}
                </div>
              )}

              {/* Image Counter */}
              {playroom.images.length > 1 && (
                <div className="absolute top-4 right-4 z-20 bg-black/50 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm">
                  {mobileImageIndex + 1} / {playroom.images.length}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Fixed Layout if no images */}
      {playroom && (!playroom.images || playroom.images.length === 0) && (
        <div className="w-full mb-8" ref={bannerRef}>
          {/* Desktop Grid Layout */}
          <div className="hidden md:block">
            <div className="grid grid-cols-2 gap-2 rounded-none" style={{ height: "80vh" }}>
              {/* Left side - Full height main image */}
              <div className="relative overflow-hidden rounded-lg h-full w-full bg-gray-200 flex items-center justify-center">
                <span className="text-gray-400">{t("playroom.noImage")}</span>
              </div>
              
              {/* Right side - 2x2 grid for 4 smaller images */}
              <div className="grid grid-cols-2 gap-2 h-full">
                <div className="relative overflow-hidden rounded-lg bg-gray-200 flex items-center justify-center" style={{ height: "calc((80vh - 0.5rem) / 2)" }}>
                  <span className="text-gray-400 text-sm">{t("playroom.noImage")}</span>
                </div>
                <div className="relative overflow-hidden rounded-lg bg-gray-200 flex items-center justify-center" style={{ height: "calc((80vh - 0.5rem) / 2)" }}>
                  <span className="text-gray-400 text-sm">{t("playroom.noImage")}</span>
                </div>
                <div className="relative overflow-hidden rounded-lg bg-gray-200 flex items-center justify-center" style={{ height: "calc((80vh - 0.5rem) / 2)" }}>
                  <span className="text-gray-400 text-sm">{t("playroom.noImage")}</span>
                </div>
                <div className="relative overflow-hidden rounded-lg bg-gray-200 flex items-center justify-center" style={{ height: "calc((80vh - 0.5rem) / 2)" }}>
                  <span className="text-gray-400 text-sm">{t("playroom.noImage")}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Slider */}
          <div className="md:hidden relative">
            <div className="relative w-full bg-gray-200 rounded-xl flex items-center justify-center" style={{ height: "400px" }}>
              <span className="text-gray-400">{t("playroom.noImage")}</span>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
          {/* Title Section */}
          <div className="mb-6">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-2">
                  <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-semibold text-gray-900">
              {playroom.name}
            </h1>
              {/* Live Crowd Status - Next to title */}
              {playroom.liveCrowd && playroom.liveCrowd.status && playroom.liveCrowd.status !== 'unknown' && (
                <div className="flex items-center gap-2">
                  <span 
                    className={`w-3 h-3 rounded-full ${
                      playroom.liveCrowd.status === 'green' ? 'bg-green-500' :
                      playroom.liveCrowd.status === 'yellow' ? 'bg-yellow-500' :
                      playroom.liveCrowd.status === 'red' ? 'bg-red-500' :
                      'bg-gray-500'
                    }`}
                  ></span>
                  <span className="text-sm text-gray-600">
                    {playroom.liveCrowd.status === 'green' ? 'Mala gužva' :
                     playroom.liveCrowd.status === 'yellow' ? 'Umjerena gužva' :
                     playroom.liveCrowd.status === 'red' ? 'Velika gužva' :
                     ''}
                  </span>
                </div>
              )}
            </div>
          </div>
                {/* Mobile Contact Button */}
                <button
                  onClick={() => setShowMobileContact(true)}
                  className="lg:hidden inline-flex items-center gap-2 px-4 py-2 bg-[#FF5A5F] text-white rounded-lg font-medium hover:bg-[#E74C3C] transition-colors whitespace-nowrap w-fit"
                >
                  <Phone size={18} />
                  <span>{t("playroom.contact")}</span>
                </button>
          </div>

          {(() => {
                  const googleRating = playroom.googleReviewsRating != null ? Number(playroom.googleReviewsRating) : null;
                  const googleTotalReviews = playroom.googleReviewsTotal != null ? Number(playroom.googleReviewsTotal) : null;
                  const rating = googleRating || parseFloat(playroom.rating) || 0;
                  const totalReviews = googleTotalReviews || playroom.reviews || 0;

                  let googleMapsUrl;
                  if (playroom.googlePlaceId) {
                    googleMapsUrl = `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(playroom.googlePlaceId)}`;
                  } else {
                    const searchQuery = playroom.address
                      ? playroom.address
                      : playroom.name && playroom.location
                      ? `${playroom.name}, ${playroom.location}`
                      : playroom.coordinates && playroom.coordinates.lat && playroom.coordinates.lng
                      ? `${playroom.coordinates.lat},${playroom.coordinates.lng}`
                      : playroom.name || playroom.location || "";
                    googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(searchQuery)}`;
                  }

                  const locationLine =
                    playroom.location?.replace(/, Montenegro$/, "").trim() || playroom.location;

                  const renderStars = (ratingValue) => {
                    const stars = [];
                    const fullStars = Math.floor(ratingValue);
                    const remainder = ratingValue % 1;

                    for (let i = 0; i < 5; i++) {
                      if (i < fullStars) {
                        stars.push(
                          <Star key={i} size={14} className="text-yellow-400 fill-yellow-400" />
                        );
                      } else if (i === fullStars && remainder > 0) {
                        stars.push(
                          <div key={i} className="relative inline-block">
                            <Star size={14} className="text-gray-300 fill-gray-300" />
                            <div
                              className="absolute top-0 left-0 overflow-hidden"
                              style={{ width: `${remainder * 100}%` }}
                            >
                              <Star size={14} className="text-yellow-400 fill-yellow-400" />
                            </div>
                          </div>
                        );
                      } else {
                        stars.push(
                          <Star key={i} size={14} className="text-gray-300 fill-gray-300" />
                        );
                      }
                    }
                    return stars;
                  };

                  return (
                    <>
                      {/* Ispod lg: kolona samo na užem mobilnom; od sm — ratings + lokacija u jednom redu */}
                      <div className="lg:hidden flex flex-col sm:flex-row sm:items-center sm:justify-start sm:gap-4 gap-3 text-sm mt-3 mb-4 min-w-0">
                        <div className="flex flex-row flex-wrap sm:flex-nowrap items-center gap-x-3 gap-y-1 min-w-0">
                          <div className="flex flex-row items-center gap-2 shrink-0 min-w-0">
                            <div className="flex flex-row items-center space-x-0.5">
                              {rating > 0 ? renderStars(rating) : <Star size={14} className="text-gray-300 fill-gray-300" />}
                            </div>
                            <span className="font-medium tabular-nums">
                              {rating > 0 ? rating.toFixed(1) : playroom.rating}
                            </span>
                          </div>
                          {totalReviews > 0 && (
                            <a
                              href={googleMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-gray-500 hover:text-[#FF5A5F] hover:underline transition-colors inline-flex items-center gap-1 w-fit shrink-0"
                            >
                              ({totalReviews} {t("common.labels.reviews")})
                              <ExternalLink size={12} className="inline shrink-0" />
                            </a>
                          )}
                        </div>
                        <p className="text-gray-500 underline leading-snug min-w-0 sm:flex-1">
                          {locationLine}
                          {playroom.neighborhood && (
                            <span className="text-gray-500"> • {playroom.neighborhood}</span>
                          )}
                        </p>
                      </div>

                      {/* Desktop: jedan red bez prelamanja */}
                      <div className="hidden lg:flex lg:flex-nowrap lg:items-center lg:gap-x-1 text-sm mb-2">
                        <div className="flex items-center flex-nowrap gap-x-1 min-w-0">
                          <div className="flex items-center space-x-0.5">
                            {rating > 0 ? renderStars(rating) : <Star size={14} className="text-gray-300 fill-gray-300" />}
                          </div>
                          <span className="font-medium ml-1">{rating > 0 ? rating.toFixed(1) : playroom.rating}</span>
                          {totalReviews > 0 && (
                            <a
                              href={googleMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-gray-500 hover:text-[#FF5A5F] hover:underline transition-colors inline-flex items-center gap-1"
                            >
                              ({totalReviews} {t("common.labels.reviews")})
                              <ExternalLink size={12} className="inline" />
                            </a>
                          )}
                        </div>
                        <span className="text-gray-500">•</span>
                        <span className="text-gray-500 underline">
                          {locationLine}
                          {playroom.neighborhood && (
                            <span className="text-gray-500"> • {playroom.neighborhood}</span>
                          )}
                        </span>
                      </div>
                    </>
                  );
                })()}

            {/* Open/Closed Status - Below all (Desktop and Mobile) */}
            {(() => {
              const openingHours = playroom.googleOpeningHours || null;
              
              if (!openingHours) {
                return null;
              }
              
              const isOpen = openingHours.open_now !== undefined 
                ? openingHours.open_now 
                : openingHours.openNow !== undefined
                ? openingHours.openNow
                : null;
              
              if (isOpen !== null) {
                return (
                  <div className="pb-4 border-b border-gray-200">
                    <span className={`font-medium ${isOpen ? 'text-green-600' : 'text-red-600'}`}>
                      {isOpen ? 'Otvoreno' : 'Zatvoreno'}
                    </span>
                  </div>
                );
              }
              return null;
            })()}

            {/* Host Info - Always visible */}
            <div className="pb-8 border-b border-gray-200 mt-2">
              <p className="text-gray-600">
                <span className="font-medium">{t("common.labels.capacity")}:</span> {playroom.capacity} {t("common.labels.guestsPlural")} • <span className="font-medium">{t("common.labels.ageRange")}:</span> {playroom.ageRange}
              </p>
            </div>
          
          {/* Live Crowd Controls - Only for owner */}
          {isOwner && (
            <div className="mt-3 space-y-2">
              <h3 className="text-sm font-medium text-gray-700">{t("playroom.updateLiveCrowdStatus")}</h3>
              <div className="flex flex-wrap gap-2">
                {['green', 'yellow', 'red', 'unknown'].map((status) => {
                  const statusConfig = {
                    green: { label: t("playroom.noCrowd"), color: 'bg-green-600 hover:bg-green-700', emoji: '🟢' },
                    yellow: { label: t("playroom.moderateCrowd"), color: 'bg-yellow-600 hover:bg-yellow-700', emoji: '🟡' },
                    red: { label: t("playroom.largeCrowd"), color: 'bg-red-600 hover:bg-red-700', emoji: '🔴' },
                    unknown: { label: t("playroom.noStatus"), color: 'bg-gray-600 hover:bg-gray-700', emoji: '⚪' },
                  };
                  const config = statusConfig[status];
                  const isActive = playroom.liveCrowd?.status === status;
                  
                  return (
                    <button
                      key={status}
                      onClick={() => updateLiveCrowdStatus(status)}
                      disabled={isUpdatingLiveCrowd}
                      className={`flex items-center justify-center space-x-1 px-3 py-1.5 text-white rounded-[0.4rem] text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${
                        isActive ? `${config.color} ring-2 ring-offset-2 ring-gray-400` : config.color
                      }`}
                    >
                      {isUpdatingLiveCrowd && isActive ? (
                        <Loader2 className="animate-spin" size={14} />
                      ) : (
                        <>
                          <span>{config.emoji}</span>
                          <span>{config.label}</span>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Admin Status Badge and Controls */}
          {user?.isAdmin && (
            <div className="mt-3 space-y-2">
              {/* Status Badge */}
              <div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  playroom.status === 'approved' ? 'bg-green-100 text-green-800' :
                  playroom.status === 'rejected' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
              {t("playroom.status")}: {playroom.status === 'approved' ? t("playroom.approved") : playroom.status === 'rejected' ? t("playroom.rejected") : t("playroom.pending")}
                </span>
              </div>
              
              {/* Admin Status Controls */}
              <div className="flex flex-col sm:flex-row gap-2">
                {playroom.status === 'pending' && (
                  <>
                    <button
                      onClick={() => updatePlayroomStatus('approved')}
                      disabled={isUpdatingStatus}
                      className="flex items-center justify-center space-x-1 px-3 py-1.5 bg-green-600 text-white rounded-[0.4rem] text-xs font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      {isUpdatingStatus ? (
                        <Loader2 className="animate-spin" size={14} />
                      ) : (
                        <Check size={14} />
                      )}
                      <span>Odobri</span>
                    </button>
                    <button
                      onClick={() => updatePlayroomStatus('rejected')}
                      disabled={isUpdatingStatus}
                      className="flex items-center justify-center space-x-1 px-3 py-1.5 bg-red-600 text-white rounded-[0.4rem] text-xs font-medium hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      {isUpdatingStatus ? (
                        <Loader2 className="animate-spin" size={14} />
                      ) : (
                        <X size={14} />
                      )}
                      <span>Odbij</span>
                    </button>
                  </>
                )}
                {playroom.status === 'approved' && (
                  <button
                    onClick={() => updatePlayroomStatus('pending')}
                    disabled={isUpdatingStatus}
                    className="flex items-center justify-center space-x-1 px-3 py-1.5 bg-orange-600 text-white rounded-[0.4rem] text-xs font-medium hover:bg-orange-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    {isUpdatingStatus ? (
                      <Loader2 className="animate-spin" size={14} />
                    ) : (
                      <X size={14} />
                    )}
                    <span>Deaktiviraj</span>
                  </button>
                )}
                {playroom.status === 'rejected' && (
                  <button
                    onClick={() => updatePlayroomStatus('approved')}
                    disabled={isUpdatingStatus}
                    className="flex items-center justify-center space-x-1 px-3 py-1.5 bg-green-600 text-white rounded-[0.4rem] text-xs font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    {isUpdatingStatus ? (
                      <Loader2 className="animate-spin" size={14} />
                    ) : (
                      <Check size={14} />
                    )}
                    <span>Aktiviraj</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
            {/* Description */}
            <div className="pb-8 border-b border-gray-200">
              <p className="text-gray-700 leading-relaxed">
                {playroom.description}
              </p>
            </div>

            {/* Price - Mobile Only */}
            <div className="lg:hidden pb-8 border-b border-gray-200">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                Cijena: {playroom.price && playroom.price > 0 ? `${playroom.price}€` : t("common.labels.priceOnRequest")}
              
              </h2>
              
              {/* Google Opening Hours - Mobile */}
              {(() => {
                const weekdayLines = getGoogleOpeningWeekdayLines(playroom.googleOpeningHours);
                if (weekdayLines.length === 0) return null;
                return (
                  <div className="mt-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">
                      {t("common.labels.workingHours")}
                    </h3>
                    <div className="space-y-1 text-sm text-gray-700">
                      {weekdayLines.map((day, index) => (
                        <div key={index}>{formatGoogleOpeningHoursLine(day)}</div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Amenities */}
            <div className="pb-8 border-b border-gray-200">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                {t("playroom.amenities")}
              </h2>
              <div className="flex flex-wrap gap-3">
                {playroom.amenities.map((amenity, index) => {
                  const IconComponent = amenity.icon;
                  return (
                    <div key={index} className="flex items-center space-x-2">
                      <IconComponent size={18} className="text-gray-600" />
                      <span className="text-gray-700 text-sm">
                        {amenity.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Reviews */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold text-gray-900">
                  {t("common.labels.reviews")}
                </h2>
                <a 
                  href="https://developers.google.com/maps/documentation/places/web-service/policies" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-2 shrink-0"
                >
                  <img
                    src="/images/g-logo.png"
                    alt=""
                    width={124}
                    height={24}
                    className="shrink-0 object-contain object-left"
                    loading="lazy"
                  />
                 
                </a>
              </div>

              {(() => {
                const googleReviews = playroom.googleReviews && playroom.googleReviews.length > 0 ? playroom.googleReviews : [];
                const hasReviews = googleReviews.length > 0;
                
                if (!hasReviews) {
                  return (
                    <div className="text-center py-8">
                      <p className="text-gray-500 text-lg">
                        Trenutno nema recenzija.
                      </p>
                    </div>
                  );
                }

                return (
                  <>
              {/* Reviews Slider */}
              <div 
                className="relative select-none cursor-grab active:cursor-grabbing"
                ref={reviewSliderRef}
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
                onMouseDown={onMouseDown}
                onMouseLeave={onMouseLeave}
              >
                <div className="overflow-hidden">
                  <div 
                    className={`flex ${!isSwiping ? 'transition-transform duration-300 ease-in-out' : ''}`}
                    style={{ 
                            transform: `translateX(calc(-${reviewSlideIndex * (reviewsPerView === 1 ? 100 : 50)}% + ${swipeOffset * (reviewsPerView === 1 ? 1 : 0.5)}%))`,
                      touchAction: 'pan-x',
                      willChange: isSwiping ? 'transform' : 'auto'
                    }}
                  >
                    {(() => {
                            const reviews = googleReviews;
                      
                      // Create slides with 1 review each (move 1 at a time)
                      const slides = [];
                      for (let i = 0; i < reviews.length; i += reviewsPerSlide) {
                        slides.push(reviews.slice(i, i + reviewsPerSlide));
                      }
                      
                      // Add final slide with "View all reviews" link
                      const totalSlides = slides.length;
                      
                      return (
                        <>
                          {slides.map((slideReviews, slideIndex) => (
                            <div key={slideIndex} className="w-full md:w-[50%] flex-shrink-0 grid grid-cols-1 gap-6">
                          {slideReviews.map((review, index) => {
                  const reviewName = review.name || review.user_id || "Anonymous";
                                const reviewDate = review.date || (review.created_at ? new Date(review.created_at).toLocaleDateString('sr-RS', { month: 'long', year: 'numeric' }) : "Nedavno");
                  const reviewRating = review.rating || 5;
                  const reviewText = review.text || review.comment || "";
                                const isGoogleReview = review.source === 'google';
                  
                  return (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center space-x-3">
                                      {isGoogleReview && review.profile_photo_url ? (
                                        <img 
                                          src={review.profile_photo_url} 
                                          alt={reviewName}
                                          className="w-10 h-10 rounded-full object-cover"
                                        />
                                      ) : (
                      <div className="w-10 h-10 bg-gray-400 rounded-full"></div>
                                      )}
                      <div>
                          <p className="font-medium">{reviewName}</p>
                          <p className="text-sm text-gray-500">{reviewDate}</p>
                      </div>
                                      {isGoogleReview && (
                                        <span className="ml-auto text-xs text-gray-400">Google</span>
                                      )}
                    </div>
                    <div className="flex items-center space-x-1">
                        {[...Array(reviewRating)].map((_, i) => (
                        <Star
                          key={i}
                          size={12}
                                           className="text-yellow-400 fill-yellow-400"
                        />
                      ))}
                    </div>
                    <p className="text-gray-700 text-sm leading-relaxed">
                        {reviewText}
                    </p>
                  </div>
                  );
                })}
              </div>
                          ))}
                          
                          {/* Final slide with "View all reviews" link */}
                          <div className="w-full md:w-[50%] flex-shrink-0 flex items-center justify-center">
                            {(() => {
                              let googleMapsUrl;
                              if (playroom.googlePlaceId) {
                                googleMapsUrl = `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(playroom.googlePlaceId)}`;
                              } else {
                                // Use address if available, otherwise use name + location, fallback to coordinates
                                const searchQuery = playroom.address 
                                  ? playroom.address
                                  : playroom.name && playroom.location
                                  ? `${playroom.name}, ${playroom.location}`
                                  : playroom.coordinates && playroom.coordinates.lat && playroom.coordinates.lng
                                  ? `${playroom.coordinates.lat},${playroom.coordinates.lng}`
                                  : playroom.name || playroom.location || '';
                                googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(searchQuery)}`;
                              }
                              
                              return (
                                <a
                                  href={googleMapsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#FF5A5F] text-white rounded-[100px] font-medium hover:bg-[#E74C3C] transition-colors shadow-md hover:shadow-lg"
                                >
                                  <span>{t("playroom.viewAllReviews")}</span>
                                  <ExternalLink size={18} />
                                </a>
                              );
                    })()}
                          </div>
                        </>
                      );
                    })()}
                        </div>
            </div>
          </div>

                {/* Pagination */}
                {(() => {
                      const reviewSlides = Math.ceil(googleReviews.length / reviewsPerSlide);
                      const totalSlides = reviewSlides + 1; // +1 for the "View all reviews" slide
                  if (totalSlides <= 1) return null;
                  
                  return (
                    <div className="flex items-center justify-center mt-6">
                      {/* Pagination Dots */}
                      <div className="flex items-center gap-2">
                        {Array.from({ length: totalSlides }).map((_, index) => (
                          <button
                            key={index}
                            onClick={() => setReviewSlideIndex(index)}
                            className={`transition-all rounded-full ${
                              index === reviewSlideIndex
                                ? 'w-2.5 h-2.5 bg-[#FF5A5F]'
                                : 'w-2 h-2 bg-gray-300 hover:bg-gray-400'
                            }`}
                            aria-label={`Go to slide ${index + 1}`}
                          />
                        ))}
                      </div>
                    </div>
                      );
                    })()}
                  </>
                  );
                })()}

              <GoogleMapsAttribution className="mt-6 pt-4 border-t border-gray-100" />
            </div>
          </div>

          {/* Price and Contact Widget */}
          <div className="hidden lg:block lg:col-span-1">
            <div className="border border-gray-300 rounded-xl p-6 shadow-xl lg:sticky lg:top-24">
              {/* Price */}
              <div className="mb-6">
                <span className="text-3xl font-semibold text-gray-900">
                  {playroom.price && playroom.price > 0 ? `€${playroom.price}` : t("common.labels.priceOnRequest")}
                </span>
               
              </div>

              {/* Google Opening Hours - Desktop */}
              {(() => {
                const weekdayLines = getGoogleOpeningWeekdayLines(playroom.googleOpeningHours);
                if (weekdayLines.length === 0) return null;
                return (
                  <div className="border-t border-gray-200 pt-6 mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">
                      {t("common.labels.workingHours")}
                    </h3>
                    <div className="space-y-1 text-sm text-gray-700">
                      {weekdayLines.map((day, index) => (
                        <div key={index}>{formatGoogleOpeningHoursLine(day)}</div>
                      ))}
                    </div>
                  </div>
                );
              })()}


              {/* Contact Buttons - Desktop Only */}
              <div className="hidden lg:block space-y-2">
                {playroom.phone && (
                  <>
                    {/* WhatsApp */}
                    <a
                      href={`https://wa.me/${playroom.phone.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 bg-transparent border-2 border-gray-700 text-gray-700 py-3 rounded-[0.4rem] font-medium hover:bg-[#25D366] hover:text-white hover:border-[#25D366] transition-all"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" fill="currentColor"/>
                      </svg>
                      <span>WhatsApp</span>
                    </a>
                    
                    {/* Viber */}
                    <a
                      href={`viber://chat?number=${playroom.phone.replace(/[^0-9]/g, '')}`}
                      className="w-full flex items-center justify-center gap-2 bg-transparent border-2 border-gray-700 text-gray-700 py-3 rounded-[0.4rem] font-medium hover:bg-[#665CAC] hover:text-white hover:border-[#665CAC] transition-all"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M13.066 0C8.606 0 5.055 3.615 5.055 8.145c0 1.528.406 2.972 1.105 4.22L.057 24l11.89-6.09c1.248.699 2.692 1.105 4.22 1.105 4.46 0 8.011-3.615 8.011-8.145S17.526 0 13.066 0zm.02 14.305c-.305 0-.61-.046-.915-.137l-2.494-.682-2.494.682c-.305.091-.61.137-.915.137-1.676 0-3.048-1.372-3.048-3.048 0-1.676 1.372-3.048 3.048-3.048.305 0 .61.046.915.137l2.494.682 2.494-.682c.305-.091.61-.137.915-.137 1.676 0 3.048 1.372 3.048 3.048 0 1.676-1.372 3.048-3.048 3.048z" fill="currentColor"/>
                      </svg>
                      <span>Viber</span>
                    </a>
                    
                    {/* Phone Call */}
                    <a
                      href={`tel:${playroom.phone}`}
                      className="w-full flex items-center justify-center gap-2 bg-transparent border-2 border-gray-700 text-gray-700 py-3 rounded-[0.4rem] font-medium hover:bg-[#FF5A5F] hover:text-white hover:border-[#FF5A5F] transition-all"
                    >
                      <Phone size={20} />
                      <span>{t("playroom.contact")}</span>
                    </a>
                  </>
                )}
                
                {/* Email */}
                {playroom.hostEmail && (
                  <a
                    href={`mailto:${playroom.hostEmail}?subject=${encodeURIComponent(t("playroom.contact") + " - " + playroom.name)}`}
                    className="w-full flex items-center justify-center gap-2 bg-transparent border-2 border-gray-700 text-gray-700 py-3 rounded-[0.4rem] font-medium hover:bg-gray-700 hover:text-white hover:border-gray-700 transition-all"
                  >
                    <Mail size={20} />
                    <span>Email</span>
                  </a>
                )}
                
                {/* Social Media */}
                {playroom.instagramUrl && (
                  <a
                    href={playroom.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 bg-transparent border-2 border-gray-700 text-gray-700 py-3 rounded-[0.4rem] font-medium hover:bg-gradient-to-r hover:from-[#E4405F] hover:to-[#C13584] hover:text-white hover:border-[#E4405F] transition-all"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.024.06 1.379.06 3.808 0 2.43-.013 2.784-.06 3.808-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.024.048-1.379.06-3.808.06-2.43 0-2.784-.013-3.808-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808 0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C9.901 2.013 10.256 2 12.315 2zm0-2a9.985 9.985 0 00-1.567.12C9.064.24 8.13.38 7.26.617a6.904 6.904 0 00-2.498 1.625A6.904 6.904 0 00.617 7.26C.38 8.13.24 9.064.12 10.748.04 11.8 0 12.156 0 12.315s.04.515.12 1.567c.12 1.684.26 2.618.497 3.488a6.904 6.904 0 001.625 2.498 6.904 6.904 0 002.498 1.625c.87.237 1.804.377 3.488.497 1.052.08 1.408.12 1.567.12s.515-.04 1.567-.12c1.684-.12 2.618-.26 3.488-.497a6.904 6.904 0 002.498-1.625 6.904 6.904 0 001.625-2.498c.237-.87.377-1.804.497-3.488.08-1.052.12-1.408.12-1.567s-.04-.515-.12-1.567c-.12-1.684-.26-2.618-.497-3.488a6.904 6.904 0 00-1.625-2.498A6.904 6.904 0 0018.74.617c-.87-.237-1.804-.377-3.488-.497C13.8.04 13.444 0 13.285 0h-.57z" clipRule="evenodd"/>
                      <path fillRule="evenodd" d="M12.315 5.838a6.477 6.477 0 100 12.954 6.477 6.477 0 000-12.954zM8.23 12.315a4.085 4.085 0 118.17 0 4.085 4.085 0 01-8.17 0z" clipRule="evenodd"/>
                      <path d="M16.714 5.285a1.532 1.532 0 11-3.064 0 1.532 1.532 0 013.064 0z"/>
                    </svg>
                    <span>Instagram</span>
                  </a>
                )}
                
                {playroom.facebookUrl && (
                  <a
                    href={playroom.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 bg-transparent border-2 border-gray-700 text-gray-700 py-3 rounded-[0.4rem] font-medium hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2] transition-all"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd"/>
                    </svg>
                    <span>Facebook</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="mt-16 pt-8 border-t border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
            <div className="flex-1">
              <h3 className="text-2xl font-semibold text-gray-900 mb-2">
                {t("playroom.location")}
              </h3>
              <p className="text-gray-700 mb-1">
                {playroom.location?.replace(/, Montenegro$/, "").trim() || playroom.location}
                {playroom.neighborhood && (
                  <span className="text-gray-600"> • {playroom.neighborhood}</span>
                )}
              </p>
              <p className="text-sm text-gray-600">{playroom.address}</p>
            </div>
            {(playroom.coordinates || playroom.address) && (
              <a
                href={(() => {
                  if (playroom.googlePlaceId) {
                    return `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(playroom.googlePlaceId)}`;
                  } else {
                    // Use address if available, otherwise use name + location, fallback to coordinates
                    const searchQuery = playroom.address 
                      ? playroom.address
                      : playroom.name && playroom.location
                      ? `${playroom.name}, ${playroom.location}`
                      : playroom.coordinates && playroom.coordinates.lat && playroom.coordinates.lng
                      ? `${playroom.coordinates.lat},${playroom.coordinates.lng}`
                      : playroom.name || playroom.location || '';
                    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(searchQuery)}`;
                  }
                })()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 px-4 py-2 bg-[#FF5A5F] text-white rounded-[2rem] hover:bg-[#E74C3C] transition-colors whitespace-nowrap w-fit md:ml-auto"
              >
                <MapPin size={18} />
                <span className="text-sm font-medium">{t("playroom.openInMaps")}</span>
              </a>
            )}
          </div>

          {/* Map */}
          <div
            className="bg-white rounded-xl overflow-hidden border border-gray-200 shadow-lg md:h-[500px] h-[250px]"
          >
            <PlayroomMap playroom={playroom} />
          </div>
          <GoogleMapsAttribution className="mt-3" />
        </div>
      </div>

      {/* Mobile Contact Modal */}
      {showMobileContact && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setShowMobileContact(false)}>
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-lg max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">{t("playroom.contact")}</h2>
                <button
                  onClick={() => setShowMobileContact(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  aria-label="Close contact"
                >
                  <X size={20} className="text-gray-600" />
                </button>
              </div>

              {/* Contact Buttons */}
              <div className="overflow-y-auto px-6 py-6 space-y-2">
                {playroom.phone && (
                  <>
                    {/* WhatsApp */}
                    <a
                      href={`https://wa.me/${playroom.phone.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setShowMobileContact(false)}
                      className="w-full flex items-center justify-center gap-2 bg-transparent border-2 border-gray-700 text-gray-700 py-3 rounded-[0.4rem] font-medium hover:bg-[#25D366] hover:text-white hover:border-[#25D366] transition-all"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" fill="currentColor"/>
                      </svg>
                      <span>WhatsApp</span>
                    </a>
                    
                    {/* Viber */}
                    <a
                      href={`viber://chat?number=${playroom.phone.replace(/[^0-9]/g, '')}`}
                      onClick={() => setShowMobileContact(false)}
                      className="w-full flex items-center justify-center gap-2 bg-transparent border-2 border-gray-700 text-gray-700 py-3 rounded-[0.4rem] font-medium hover:bg-[#665CAC] hover:text-white hover:border-[#665CAC] transition-all"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M13.066 0C8.606 0 5.055 3.615 5.055 8.145c0 1.528.406 2.972 1.105 4.22L.057 24l11.89-6.09c1.248.699 2.692 1.105 4.22 1.105 4.46 0 8.011-3.615 8.011-8.145S17.526 0 13.066 0zm.02 14.305c-.305 0-.61-.046-.915-.137l-2.494-.682-2.494.682c-.305.091-.61.137-.915.137-1.676 0-3.048-1.372-3.048-3.048 0-1.676 1.372-3.048 3.048-3.048.305 0 .61.046.915.137l2.494.682 2.494-.682c.305-.091.61-.137.915-.137 1.676 0 3.048 1.372 3.048 3.048 0 1.676-1.372 3.048-3.048 3.048z" fill="currentColor"/>
                      </svg>
                      <span>Viber</span>
                    </a>
                    
                    {/* Phone Call */}
                    <a
                      href={`tel:${playroom.phone}`}
                      onClick={() => setShowMobileContact(false)}
                      className="w-full flex items-center justify-center gap-2 bg-transparent border-2 border-gray-700 text-gray-700 py-3 rounded-[0.4rem] font-medium hover:bg-[#FF5A5F] hover:text-white hover:border-[#FF5A5F] transition-all"
                    >
                      <Phone size={20} />
                      <span>{t("playroom.contact")}</span>
                    </a>
                  </>
                )}
                
                {/* Email */}
                {playroom.hostEmail && (
                  <a
                    href={`mailto:${playroom.hostEmail}?subject=${encodeURIComponent(t("playroom.contact") + " - " + playroom.name)}`}
                    onClick={() => setShowMobileContact(false)}
                    className="w-full flex items-center justify-center gap-2 bg-transparent border-2 border-gray-700 text-gray-700 py-3 rounded-[0.4rem] font-medium hover:bg-gray-700 hover:text-white hover:border-gray-700 transition-all"
                  >
                    <Mail size={20} />
                    <span>Email</span>
                  </a>
                )}
                
                {/* Social Media */}
                {playroom.instagramUrl && (
                  <a
                    href={playroom.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setShowMobileContact(false)}
                    className="w-full flex items-center justify-center gap-2 bg-transparent border-2 border-gray-700 text-gray-700 py-3 rounded-[0.4rem] font-medium hover:bg-gradient-to-r hover:from-[#E4405F] hover:to-[#C13584] hover:text-white hover:border-[#E4405F] transition-all"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.024.06 1.379.06 3.808 0 2.43-.013 2.784-.06 3.808-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.024.048-1.379.06-3.808.06-2.43 0-2.784-.013-3.808-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808 0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C9.901 2.013 10.256 2 12.315 2zm0-2a9.985 9.985 0 00-1.567.12C9.064.24 8.13.38 7.26.617a6.904 6.904 0 00-2.498 1.625A6.904 6.904 0 00.617 7.26C.38 8.13.24 9.064.12 10.748.04 11.8 0 12.156 0 12.315s.04.515.12 1.567c.12 1.684.26 2.618.497 3.488a6.904 6.904 0 001.625 2.498 6.904 6.904 0 002.498 1.625c.87.237 1.804.377 3.488.497 1.052.08 1.408.12 1.567.12s.515-.04 1.567-.12c1.684-.12 2.618-.26 3.488-.497a6.904 6.904 0 002.498-1.625 6.904 6.904 0 001.625-2.498c.237-.87.377-1.804.497-3.488.08-1.052.12-1.408.12-1.567s-.04-.515-.12-1.567c-.12-1.684-.26-2.618-.497-3.488a6.904 6.904 0 00-1.625-2.498A6.904 6.904 0 0018.74.617c-.87-.237-1.804-.377-3.488-.497C13.8.04 13.444 0 13.285 0h-.57z" clipRule="evenodd"/>
                      <path fillRule="evenodd" d="M12.315 5.838a6.477 6.477 0 100 12.954 6.477 6.477 0 000-12.954zM8.23 12.315a4.085 4.085 0 118.17 0 4.085 4.085 0 01-8.17 0z" clipRule="evenodd"/>
                      <path d="M16.714 5.285a1.532 1.532 0 11-3.064 0 1.532 1.532 0 013.064 0z"/>
                    </svg>
                    <span>Instagram</span>
                  </a>
                )}
                
                {playroom.facebookUrl && (
                  <a
                    href={playroom.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setShowMobileContact(false)}
                    className="w-full flex items-center justify-center gap-2 bg-transparent border-2 border-gray-700 text-gray-700 py-3 rounded-[0.4rem] font-medium hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2] transition-all"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd"/>
                    </svg>
                    <span>Facebook</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
