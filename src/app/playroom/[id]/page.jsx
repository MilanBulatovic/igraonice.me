"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  Star,
  MapPin,
  Clock,
  Users,
  Heart,
  Share,
  Calendar,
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
  Loader2,
  Play,
} from "lucide-react";
import { APIProvider, Map, Marker } from "@vis.gl/react-google-maps";
import { useNavigate } from "react-router";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { PlayroomDetailSkeleton } from "../../components/SkeletonLoader";
import useFavorites from "@/utils/useFavorites";
import useUser from "@/utils/useUser";
import { showSuccessToast, showErrorToast } from "@/utils/toast.jsx";
import { getOptimizedImageUrl } from "@/utils/imageOptimization";
import { useTranslation } from "@/i18n/useTranslation";

// SEO Meta tags for playroom detail page
export const meta = ({ params }) => {
  const baseUrl = "https://igraonice.me";
  const playroomId = params?.id;
  
  // Basic meta tags - will be updated client-side when playroom data loads
  const canonicalUrl = `${baseUrl}/playroom/${playroomId}`;
  
  return [
    { title: "Igraonica - igraonice.me" },
    { name: "description", content: "Pronađite detalje o igraonici na igraonice.me - vašoj destinaciji za pronalaženje dječijih igraonica u Crnoj Gori." },
    { rel: "canonical", href: canonicalUrl },
    
    // Open Graph
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: "igraonice.me" },
    { property: "og:locale", content: "sr_RS" },
    
    // Twitter Card
    { name: "twitter:card", content: "summary_large_image" },
    
    // Location
    { name: "geo.region", content: "ME" },
    { name: "geo.placename", content: "Crna Gora" },
  ];
};

const SAMPLE_REVIEWS = [
  {
    name: "Jennifer",
    date: "October 2024",
    rating: 5,
    text: "Amazing place for kids! My 5-year-old had a blast and didn't want to leave. Very clean and well-organized.",
  },
  {
    name: "Marcus",
    date: "September 2024",
    rating: 5,
    text: "Perfect for birthday parties. The staff was incredibly helpful and the kids loved every minute.",
  },
  {
    name: "Emily",
    date: "September 2024",
    rating: 4,
    text: "Great facilities and friendly staff. Only minor complaint is it can get quite busy on weekends.",
  },
];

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
      
      let baseUrl = cleanUrl.substring(0, uploadIndex);
      // Replace /video/ with /image/ in base URL
      baseUrl = baseUrl.replace('/video/', '/image/');
      
      const pathAfterUpload = cleanUrl.substring(uploadIndex + '/upload/'.length);
      
      // Extract version if present
      const versionMatch = pathAfterUpload.match(/^(v\d+\/)/);
      const version = versionMatch ? versionMatch[1] : '';
      const pathWithoutVersion = version ? pathAfterUpload.substring(version.length) : pathAfterUpload;
      
      // Remove video extension
      const cleanPublicId = pathWithoutVersion.replace(/\.(mp4|webm|mov|avi|mkv)$/i, '');
      
      // Build thumbnail URL: add so_0 transformation
      const thumbnailUrl = `${baseUrl}/upload/so_0/${version}${cleanPublicId}.jpg`;
      
      return thumbnailUrl;
    } catch (error) {
      console.warn('[VideoThumbnail] Error:', error);
    }
  }
  
  return null;
};

// Helper component to render image or video thumbnail
const MediaThumbnail = ({ src, alt, className, onClick, showVideoBadge = true }) => {
  const isVideo = isVideoUrl(src);
  const videoThumbnail = isVideo ? getVideoThumbnail(src) : null;
  
  return (
    <div className="relative w-full h-full">
      {isVideo ? (
        <>
          <video
            src={src}
            poster={videoThumbnail || undefined}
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
          src={src}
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
  const hasFetchedRef = React.useRef(false);
  const isFetchingRef = React.useRef(false);
  const currentPlayroomIdRef = React.useRef(null);
  const bannerRef = React.useRef(null);
  const { user } = useUser();

  // Clean ID parameter - remove any file extensions like .data
  const cleanId = React.useMemo(() => {
    if (!params?.id) return null;
    // Remove any file extension (e.g., .data, .json, etc.)
    const id = String(params.id).split('.')[0];
    return id;
  }, [params?.id]);

  // Redirect if ID has file extension
  React.useEffect(() => {
    if (params?.id && params.id.includes('.')) {
      const cleanId = params.id.split('.')[0];
      navigate(`/playroom/${cleanId}`, { replace: true });
      return;
    }
  }, [params?.id, navigate]);

  // Fetch playroom data from API - only once per playroom ID
  useEffect(() => {
    // Use cleaned ID
    const playroomId = cleanId;
    
    if (!playroomId) {
      setError("Invalid playroom ID");
      setIsLoading(false);
      return;
    }

    // Reset if playroom ID changed
    if (currentPlayroomIdRef.current !== playroomId) {
      hasFetchedRef.current = false;
      isFetchingRef.current = false;
      currentPlayroomIdRef.current = playroomId;
    }

    // Skip if already fetched or currently fetching
    if (hasFetchedRef.current || isFetchingRef.current) {
      return;
    }

    // Validate ID - must be a number
    if (isNaN(Number(playroomId))) {
      setError("Invalid playroom ID");
      setIsLoading(false);
      return;
    }

    const fetchPlayroom = async () => {
      try {
        isFetchingRef.current = true;
        setIsLoading(true);
        setError(null);
        
        const response = await fetch(`/api/playrooms/${playroomId}`);
        
        if (!response.ok) {
          if (response.status === 404) {
            setError("Playroom not found");
          } else {
            throw new Error('Failed to fetch playroom');
          }
          return;
        }
        
        const data = await response.json();
        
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
            console.warn('Failed to parse images JSON:', e);
            images = [];
          }
        }
        
        // Extract URLs and detect if they're videos
        const imageUrls = images
          .map(img => {
            const url = img.url || img;
            if (!url) {
              console.warn('[PlayroomDetail] Empty image URL found:', img);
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
              console.error('[PlayroomDetail] Error optimizing image URL:', url, error);
              return url; // Fallback to original on error
            }
          })
          .filter(Boolean); // Remove any null values
        
        console.log('[PlayroomDetail] Processed images:', {
          originalCount: images.length,
          processedCount: imageUrls.length,
          firstUrl: imageUrls[0]?.substring(0, 100)
        });
        
        // Parse amenities - could be JSON string or array
        let amenities = [];
        if (typeof data.amenities === 'string') {
          try {
            amenities = JSON.parse(data.amenities);
          } catch (e) {
            console.warn('Failed to parse amenities JSON:', e);
            amenities = [];
          }
        } else if (Array.isArray(data.amenities)) {
          amenities = data.amenities;
        }
        
        // Parse reviews - could be JSON string or array
        let reviews = [];
        if (typeof data.reviews === 'string') {
          try {
            reviews = JSON.parse(data.reviews);
          } catch (e) {
            console.warn('Failed to parse reviews JSON:', e);
            reviews = [];
          }
        } else if (Array.isArray(data.reviews)) {
          reviews = data.reviews;
        }
        
        // Transform API data to match expected format
        const transformedPlayroom = {
          id: data.id,
          name: data.name || "Unnamed Playroom",
          location: data.location || "Unknown Location",
          address: data.address || "",
          coordinates: data.coordinates_lat && data.coordinates_lng 
            ? { lat: parseFloat(data.coordinates_lat), lng: parseFloat(data.coordinates_lng) }
            : null,
          rating: parseFloat(data.rating) || 0,
          reviews: data.reviews_count || 0,
          price: parseFloat(data.price) || 0,
          phone: data.phone || "",
          hostName: data.host_name || data.hostName || "Host",
          hostJoinedDate: "Joined recently", // Not in database
          hostRating: parseFloat(data.rating) || 0,
          hostReviews: data.reviews_count || 0,
          status: data.status || 'pending', // Add status
          images: imageUrls,
          ageRange: data.age_range || "N/A",
          capacity: data.capacity || 0,
          amenities: amenities.map(amenity => {
            // Map amenity string to icon
            const iconMap = {
              'WiFi': Wifi,
              'Parking': Car,
              'Snack bar': Coffee,
              'Security cameras': Camera,
              'Rođendani': Cake,
              'Animatori': UserCheck,
              'Radionice': Wrench,
              'Dnevni boravak': Baby,
            };
            return {
              name: amenity,
              icon: iconMap[amenity] || Coffee,
            };
          }),
          description: data.description || "",
          policies: data.additional_info || "Check-in: Flexible • Cancellation: Free cancellation for 48 hours",
          distance: data.location || "",
          videoUrl: "", // Not in database
          reviewsData: reviews,
        };
        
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
          updateOGTag('og:url', `https://igraonice.me/playroom/${cleanId}`);
          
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
  }, [params.id]);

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
      console.error("Error updating playroom status:", error);
      showErrorToast(error.message || "Greška pri ažuriranju statusa");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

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
            <div className="grid grid-cols-2 gap-2 rounded-none" style={{ height: "80vh" }}>
              {/* Left side - Full height main image/video */}
              {playroom.images[0] && (
                <div className="relative overflow-hidden rounded-lg h-full w-full">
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
                <div className="relative overflow-hidden rounded-lg" style={{ height: "calc((80vh - 0.5rem) / 2)" }}>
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
                <div className="relative overflow-hidden rounded-lg" style={{ height: "calc((80vh - 0.5rem) / 2)" }}>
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
                <div className="relative overflow-hidden rounded-lg" style={{ height: "calc((80vh - 0.5rem) / 2)" }}>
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
                        className="absolute inset-0 bg-black bg-opacity-50 text-white font-medium text-sm hover:bg-opacity-60 transition-all flex items-center justify-center z-10"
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
          <div className="md:hidden relative">
            <div className="relative w-full" style={{ height: "400px" }}>
              {/* Images/Videos with fade transition */}
              {playroom.images.map((image, index) => {
                const isVideo = isVideoUrl(image);
                return (
                  <div
                    key={index}
                    className={`absolute inset-0 transition-opacity duration-300 ${
                      index === mobileImageIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
                    }`}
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
                        src={image}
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

              {/* Navigation Buttons - Left */}
              {playroom.images.length > 1 && (
                <>
                  <button
                    onClick={prevMobileImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition-all hover:scale-110"
                    aria-label="Previous image"
                  >
                    <ChevronLeft size={20} className="text-gray-800" />
                  </button>

                  {/* Navigation Buttons - Right */}
                  <button
                    onClick={nextMobileImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition-all hover:scale-110"
                    aria-label="Next image"
                  >
                    <ChevronRight size={20} className="text-gray-800" />
                  </button>
                </>
              )}

              {/* Dots Indicator */}
              {playroom.images.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
                  {playroom.images.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => {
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
      
      {/* Fallback if no images */}
      {playroom && (!playroom.images || playroom.images.length === 0) && (
        <div className="w-full h-[500px] md:h-[500px] bg-gray-200 flex items-center justify-center">
          <p className="text-gray-500">{t("playroom.noImage")}</p>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Title Section */}
        <div className="mb-6">
          <h1 className="text-3xl font-semibold text-gray-900 mb-2">
            {playroom.name}
          </h1>
          <div className="flex items-center space-x-1 text-sm mb-2">
            <Star size={14} className="text-black fill-current" />
            <span className="font-medium">{playroom.rating}</span>
            <span className="text-gray-500">({playroom.reviews} {t("common.labels.reviews")})</span>
            <span className="text-gray-500">•</span>
            <span className="text-gray-500 underline">{playroom.location}</span>
          </div>
          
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
                  Status: {playroom.status === 'approved' ? 'Odobren' : playroom.status === 'rejected' ? 'Odbijen' : 'Na čekanju'}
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Host Info */}
            <div className="pb-8 border-b border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {t("playroom.title")} {t("playroom.host")}: {playroom.hostName}
                  </h2>
                  <p className="text-gray-600">
                    {playroom.capacity} {t("common.labels.guestsPlural")} • {playroom.ageRange}
                  </p>
                </div>
                <div className="w-12 h-12 bg-gray-400 rounded-full"></div>
              </div>
            </div>

            {/* Description */}
            <div className="pb-8 border-b border-gray-200">
              <p className="text-gray-700 leading-relaxed">
                {playroom.description}
              </p>
            </div>

            {/* Reviews */}
            <div>
              <div className="flex items-center space-x-2 mb-6">
                <Star size={20} className="text-black fill-current" />
                <span className="text-xl font-semibold">
                  {playroom.rating} • {playroom.reviews} {t("common.labels.reviews")}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {(playroom.reviewsData && playroom.reviewsData.length > 0 ? playroom.reviewsData : SAMPLE_REVIEWS).map((review, index) => {
                  // Handle both API review format and sample review format
                  const reviewName = review.name || review.user_id || "Anonymous";
                  const reviewDate = review.date || (review.created_at ? new Date(review.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : "Recently");
                  const reviewRating = review.rating || 5;
                  const reviewText = review.text || review.comment || "";
                  
                  return (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gray-400 rounded-full"></div>
                      <div>
                          <p className="font-medium">{reviewName}</p>
                          <p className="text-sm text-gray-500">{reviewDate}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                        {[...Array(reviewRating)].map((_, i) => (
                        <Star
                          key={i}
                          size={12}
                          className="text-black fill-current"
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
            </div>
          </div>

          {/* Booking Widget */}
          <div className="lg:col-span-1">
            <div className="border border-gray-300 rounded-xl p-6 shadow-xl sticky top-24">
              <div className="mb-6">
                <span className="text-2xl font-semibold">
                  ${playroom.price}
                </span>
                <span className="text-gray-600"> {t("common.labels.perHour")}</span>
              </div>

              <div className="space-y-4 mb-6">
                <div className="border border-gray-300 rounded-[0.4rem] p-3">
                  <label className="block text-xs font-semibold text-gray-900 mb-1">
                    {t("common.labels.hours")}
                  </label>
                  <select className="w-full text-sm border-0 p-0 focus:ring-0">
                    <option>1 {t("common.labels.hour")}</option>
                    <option>2 {t("common.labels.hoursPlural")}</option>
                    <option>3 {t("common.labels.hoursPlural")}</option>
                    <option>4 {t("common.labels.hoursPlural")}</option>
                  </select>
                </div>
                <div className="border border-gray-300 rounded-[0.4rem] p-3">
                  <label className="block text-xs font-semibold text-gray-900 mb-1">
                    {t("common.labels.guests")}
                  </label>
                  <select className="w-full text-sm border-0 p-0 focus:ring-0">
                    <option>1 {t("common.labels.guest")}</option>
                    <option>2 {t("common.labels.guestsPlural")}</option>
                    <option>3 {t("common.labels.guestsPlural")}</option>
                    <option>4 {t("common.labels.guestsPlural")}</option>
                  </select>
                </div>
              </div>

              <button className="w-full bg-[#FF5A5F] text-white py-3 rounded-[0.4rem] font-medium mb-6 hover:bg-[#E74C3C] transition-colors">
                {t("playroom.contact")}
              </button>

              {/* What this place offers */}
              <div className="border-t border-gray-200 pt-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">
                  {t("playroom.amenities")}
                </h4>
                <div className="space-y-3">
                  {playroom.amenities.map((amenity, index) => {
                    const IconComponent = amenity.icon;
                    return (
                      <div key={index} className="flex items-center space-x-3">
                        <IconComponent size={18} className="text-gray-600" />
                        <span className="text-gray-700 text-sm">
                          {amenity.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="mt-16 pt-8 border-t border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            {t("playroom.location")}
          </h3>
          <p className="text-gray-700 mb-4">{playroom.location}</p>
          <p className="text-sm text-gray-600 mb-6">{playroom.distance}</p>

          {/* Map */}
          <div
            className="bg-white rounded-xl overflow-hidden border border-gray-200"
            style={{ height: "400px" }}
          >
            <APIProvider apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}>
              <Map
                style={{ width: "100%", height: "100%" }}
                defaultCenter={playroom.coordinates}
                defaultZoom={15}
                gestureHandling={"greedy"}
              >
                <Marker position={playroom.coordinates} />
              </Map>
            </APIProvider>
          </div>

          <div className="mt-4 text-sm text-gray-600">
            <p className="font-medium">{playroom.address}</p>
            <p>{playroom.distance}</p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
