"use client";

import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { APIProvider, useMapsLibrary, Map, Marker, useApiIsLoaded } from "@vis.gl/react-google-maps";
import {
  MapPin,
  Camera,
  Wifi,
  Car,
  Coffee,
  X,
  Upload,
  Cake,
  UserCheck,
  Wrench,
  Baby,
  Loader2,
} from "lucide-react";
import useUser from "@/utils/useUser";
import useRouteGuard from "@/utils/useRouteGuard";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { showSuccessToast, showErrorToast } from "@/utils/toast.jsx";
import { HostFormSkeleton } from "../components/SkeletonLoader";
import { useTranslation } from "@/i18n/useTranslation";
import { SEO_CONFIG } from "@/config/seo";
import { apiFetch } from "@/utils/api.js";

// Server-side meta function - executed on server before rendering
// This ensures meta tags are in the initial HTML for optimal SEO
export const meta = () => {
  const baseUrl = SEO_CONFIG.baseUrl;
  return [
    { title: "Dodaj igraonicu - igraonice.me" },
    { name: "description", content: "Dodajte svoju igraonicu na igraonice.me i dođite do više roditelja i djece. Besplatno dodavanje listinga za sve dječije igraonice u Crnoj Gori." },
    { name: "keywords", content: "dodaj igraonicu, registracija igraonice, listing igraonice, Crna Gora, dječije igraonice" },
    { rel: "canonical", href: `${baseUrl}/dodaj-igraonicu` },
    
    // Open Graph
    { property: "og:title", content: "Dodaj igraonicu - igraonice.me" },
    { property: "og:description", content: "Dodajte svoju igraonicu na igraonice.me i dođite do više roditelja i djece." },
    { property: "og:url", content: `${baseUrl}/dodaj-igraonicu` },
    { property: "og:type", content: "website" },
    
    // Twitter Card
    { name: "twitter:title", content: "Dodaj igraonicu - igraonice.me" },
    { name: "twitter:description", content: "Dodajte svoju igraonicu na igraonice.me i dođite do više roditelja i djece." },
  ];
};

// Google Places Autocomplete Component
function AddressAutocompleteInner({ value, onChange, placeholder, disabled }) {
  const inputRef = useRef(null);
  const places = useMapsLibrary('places');
  const autocompleteRef = useRef(null);
  const isApiLoaded = useApiIsLoaded();

  useEffect(() => {
    if (!isApiLoaded) {
      return;
    }
    
    if (!places) {
      console.warn('[Places Autocomplete] Places library not loaded yet. Waiting...');
      return;
    }
    
    if (!inputRef.current) {
      return;
    }

    // Cleanup previous autocomplete
    if (autocompleteRef.current && typeof google !== 'undefined' && google.maps && google.maps.event) {
      google.maps.event.clearInstanceListeners(autocompleteRef.current);
    }

    let listener = null;
    try {
    const autocompleteInstance = new places.Autocomplete(inputRef.current, {
      fields: ['formatted_address', 'geometry'],
      types: ['address'],
      componentRestrictions: { country: 'me' }, // Restrict to Montenegro
    });

      listener = autocompleteInstance.addListener('place_changed', () => {
      const place = autocompleteInstance.getPlace();
      if (place.formatted_address && place.geometry?.location) {
        const address = place.formatted_address;
        const coordinates = {
          lat: place.geometry.location.lat(),
          lng: place.geometry.location.lng(),
        };
          
          // Update input value
        if (inputRef.current) {
          inputRef.current.value = address;
        }
          
          // Update form state - mapa će se automatski ažurirati
        onChange(address, coordinates);
      }
    });

    autocompleteRef.current = autocompleteInstance;
    } catch (error) {
      console.error('[Places Autocomplete] Error creating autocomplete:', error);
      console.error('[Places Autocomplete] Make sure Places API is enabled in Google Cloud Console.');
    }

    return () => {
      if (autocompleteRef.current && listener) {
        if (typeof google !== 'undefined' && google.maps && google.maps.event) {
          google.maps.event.removeListener(listener);
          google.maps.event.clearInstanceListeners(autocompleteRef.current);
        }
      }
    };
  }, [isApiLoaded, places, onChange]);

  return (
    <input
      ref={inputRef}
      type="text"
      defaultValue={value || ''}
      placeholder={placeholder}
      className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
      required
      disabled={disabled}
    />
  );
}

// Map component to show selected location
function LocationMap({ coordinates, address }) {
  // All hooks must be called before any conditional returns
  const [mapCenter, setMapCenter] = React.useState(
    coordinates && coordinates.lat && coordinates.lng 
      ? { lat: parseFloat(coordinates.lat), lng: parseFloat(coordinates.lng) }
      : { lat: 42.4304, lng: 18.7717 }
  );

  const apiKey = import.meta.env.VITE_PUBLIC_GOOGLE_MAPS_API_KEY;
  const { t } = useTranslation();

  React.useEffect(() => {
    if (coordinates && coordinates.lat && coordinates.lng) {
      const lat = parseFloat(coordinates.lat);
      const lng = parseFloat(coordinates.lng);
      setMapCenter({ lat, lng });
    }
  }, [coordinates]);

  // Now we can do conditional returns after all hooks
  if (!coordinates || !coordinates.lat || !coordinates.lng) {
    // If address is provided but no coordinates, show link to Google Maps
    if (address && address.trim()) {
      const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
      return (
        <div className="w-full h-64 bg-gray-100 rounded-[0.4rem] flex flex-col items-center justify-center border border-gray-300 space-y-3">
          <p className="text-gray-500 text-sm text-center px-4">Izaberite adresu iz liste da vidite lokaciju na mapi</p>
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-2 px-4 py-2 bg-[#FF5A5F] text-white rounded-[0.4rem] hover:bg-[#E74C3C] transition-colors text-sm font-medium"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
            </svg>
            <span>Otvori u Google Maps</span>
          </a>
        </div>
      );
    }
    return (
      <div className="w-full h-64 bg-gray-100 rounded-[0.4rem] flex items-center justify-center border border-gray-300">
        <p className="text-gray-500 text-sm">Izaberite adresu da vidite lokaciju na mapi</p>
      </div>
    );
  }
  
  if (!apiKey) {
  return (
      <div className="w-full h-64 rounded-[0.4rem] overflow-hidden border border-gray-300 flex items-center justify-center bg-gray-100">
        <p className="text-gray-500 text-sm">{t("common.messages.googleMapsApiKeyNotConfigured")}</p>
      </div>
    );
  }

  // Convert to numbers to ensure proper format
  const lat = parseFloat(coordinates.lat);
  const lng = parseFloat(coordinates.lng);
  const position = { lat, lng };
  
  return (
    <APIProvider apiKey={apiKey}>
      <div className="w-full h-64 rounded-[0.4rem] overflow-hidden border border-gray-300">
        <Map
          mapId="location-map"
          key={`${lat}-${lng}`} // Force re-render when coordinates change
          style={{ width: "100%", height: "100%" }}
          defaultCenter={mapCenter}
          defaultZoom={15}
          gestureHandling={"greedy"}
          disableDefaultUI={false}
        >
          <Marker
            position={position}
            title="Izabrana lokacija"
          />
        </Map>
      </div>
    </APIProvider>
  );
}

// Wrapper component with APIProvider
function AddressAutocomplete({ value, onChange, placeholder, disabled }) {
  const apiKey = import.meta.env.VITE_PUBLIC_GOOGLE_MAPS_API_KEY;
  
  if (!apiKey) {
  return (
      <input
        type="text"
        value={value || ''}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full px-4 py-2 border border-gray-300 rounded-md"
      />
    );
  }
  
  return (
    <APIProvider apiKey={apiKey} libraries={['places']}>
      <AddressAutocompleteInner
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
      />
    </APIProvider>
  );
}

export default function HostPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  
  // Client-side fallback for development mode (when SSR might not work)
  // In production, meta function handles this server-side
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const title = "Dodaj igraonicu - igraonice.me";
      const description = "Dodajte svoju igraonicu na igraonice.me. Besplatno dodavanje listinga za sve dječije igraonice u Crnoj Gori.";
      const baseUrl = SEO_CONFIG.baseUrl;
      
      // Only update if title hasn't been set by SSR
      if (document.title !== title) {
        document.title = title;
      }
      
      // Update meta description
      let metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && metaDesc.getAttribute('content') !== description) {
        metaDesc.setAttribute('content', description);
      } else if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        metaDesc.setAttribute('content', description);
        document.head.appendChild(metaDesc);
      }
      
      // Update Open Graph tags
      const updateOGTag = (property, content) => {
        let tag = document.querySelector(`meta[property="${property}"]`);
        if (tag && tag.getAttribute('content') !== content) {
          tag.setAttribute('content', content);
        } else if (!tag) {
          tag = document.createElement('meta');
          tag.setAttribute('property', property);
          tag.setAttribute('content', content);
          document.head.appendChild(tag);
        }
      };
      
      updateOGTag('og:title', title);
      updateOGTag('og:description', description);
      updateOGTag('og:url', `${baseUrl}/dodaj-igraonicu`);
      
      // Update Twitter Card tags
      const updateTwitterTag = (name, content) => {
        let tag = document.querySelector(`meta[name="${name}"]`);
        if (tag && tag.getAttribute('content') !== content) {
          tag.setAttribute('content', content);
        } else if (!tag) {
          tag = document.createElement('meta');
          tag.setAttribute('name', name);
          tag.setAttribute('content', content);
          document.head.appendChild(tag);
        }
      };
      
      updateTwitterTag('twitter:title', title);
      updateTwitterTag('twitter:description', description);
    }
  }, []);
  
  // Route guard - protects this route
  const { user, loading, isAuthenticated } = useRouteGuard("/account/signin", "/dodaj-igraonicu");
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    neighborhood: "",
    address: "",
    description: "",
    ageRange: "",
    capacity: "",
    price: "",
    phone: "",
    hostName: "",
    amenities: [],
    additionalInfo: "",
    instagramUrl: "",
    facebookUrl: "",
  });

  const [selectedCoordinates, setSelectedCoordinates] = useState({ lat: null, lng: null });
  const addressInputRef = useRef(null);

  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0); // Upload progress (0-100)
  const [imageFiles, setImageFiles] = useState([]); // Store File objects instead of URLs
  const [imagePreviews, setImagePreviews] = useState([]); // Store preview URLs for display

  const availableAmenities = [
    { id: "wifi", icon: Wifi },
    { id: "parking", icon: Car },
    { id: "snack", icon: Coffee },
    { id: "camera", icon: Camera },
    { id: "birthdays", icon: Cake },
    { id: "animators", icon: UserCheck },
    { id: "workshops", icon: Wrench },
    { id: "daycare", icon: Baby },
  ];

  const cities = [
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
      "Stari Grad",
      "Dobrota",
      "Muo",
      "Prčanj",
      "Perast",
      "Risan",
      "Orahovac",
    ],
    "Tivat": [
      "Centar",
      "Krtoli",
      "Lepetane",
      "Krasići",
      "Radovići",
      "Donja Lastva",
      "Gornja Lastva",
    ],
    "Nikšić": [
      "Centar",
      "Trebaljevo",
      "Ozimice",
      "Vukovići",
      "Humci",
      "Gradac",
    ],
    "Herceg Novi": [
      "Stari Grad",
      "Igalo",
      "Bijela",
      "Zelenika",
      "Meljine",
      "Topla",
      "Savina",
    ],
    "Cetinje": [
      "Centar",
      "Rijeka Crnojevića",
      "Njeguši",
      "Lovćen",
    ],
    "Bar": [
      "Stari Bar",
      "Centar",
      "Sutomore",
      "Čanj",
      "Dobri Voda",
      "Topolica",
    ],
  };

  // Get neighborhoods for selected city
  const availableNeighborhoods = formData.location && neighborhoodsByCity[formData.location]
    ? neighborhoodsByCity[formData.location]
    : [];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const newData = {
        ...prev,
        [name]: value,
      };
      // Reset neighborhood when city changes
      if (name === "location") {
        newData.neighborhood = "";
      }
      return newData;
    });
  };

  const toggleAmenity = (amenity) => {
    if (isSubmitting) return; // Prevent toggle during submission
    
    setSelectedAmenities((prev) => {
      if (prev.includes(amenity.id)) {
        return prev.filter((id) => id !== amenity.id);
      }
      return [...prev, amenity.id];
    });
  };

  const handleImageUpload = (e) => {
    if (isSubmitting) return; // Prevent upload during submission
    
    const files = Array.from(e.target.files);
    
    // Create temporary blob URLs for preview
    const tempBlobUrls = files.map((file) => URL.createObjectURL(file));
    
    // Store files and previews
    setImageFiles((prev) => [...prev, ...files]);
    setImagePreviews((prev) => [...prev, ...tempBlobUrls]);
  };

  const removeImage = (index) => {
    if (isSubmitting) return; // Prevent removal during submission
    
    // Revoke blob URL to free memory
    if (imagePreviews[index]) {
      URL.revokeObjectURL(imagePreviews[index]);
    }
    
    // Remove file and preview
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      imagePreviews.forEach((preview) => {
        if (preview && preview.startsWith('blob:')) {
          URL.revokeObjectURL(preview);
        }
      });
    };
  }, [imagePreviews]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    // Basic validation
    if (
      !formData.name ||
      !formData.location ||
      !formData.address ||
      !formData.description ||
      !formData.ageRange ||
      !formData.capacity ||
      !formData.hostName
    ) {
      setError(t("common.messages.error"));
      setIsSubmitting(false);
      return;
    }

    // Upload all images/videos to Cloudinary
    const uploadedImageUrls = [];
    let uploadError = null;
    setUploadProgress(0); // Reset progress

    try {
      for (let i = 0; i < imageFiles.length; i++) {
        const file = imageFiles[i];
        
        try {
          // Update progress before upload
          const progressBefore = (i / imageFiles.length) * 100;
          setUploadProgress(progressBefore);
          
          // Validate file type (images and videos)
          const isValidType = file.type.startsWith('image/') || file.type.startsWith('video/');
          if (!isValidType) {
            throw new Error(`Invalid file type: ${file.type}. Only images and videos are allowed.`);
          }
          
          // Validate file size (max 10MB for images, 50MB for videos)
          const maxSize = file.type.startsWith('video/') ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
          if (file.size > maxSize) {
            throw new Error(`File too large: ${(file.size / 1024 / 1024).toFixed(2)}MB. Max size: ${(maxSize / 1024 / 1024).toFixed(0)}MB`);
          }
          
          // Direct upload to Cloudinary (bypasses Vercel 4.5MB limit and is faster)
          // Get upload signature from our API
          const resourceType = file.type.startsWith('video/') ? 'video' : 'auto';
          const signatureUrl = `/api/upload/signature?resource_type=${encodeURIComponent(resourceType)}`;
          const signatureResponse = await apiFetch(signatureUrl);
          
          if (!signatureResponse.ok) {
            const errorData = await signatureResponse.json();
            if (signatureResponse.status === 401) {
              throw new Error('Morate biti ulogovani da biste uploadovali fajlove. Molimo prijavite se i pokušajte ponovo.');
            }
            throw new Error(errorData.error || errorData.message || 'Failed to get upload signature');
          }
          
          const signatureData = await signatureResponse.json();
          
          // Prepare FormData for Cloudinary direct upload
          // IMPORTANT: Parameters must match exactly what was used for signature generation
          // CRITICAL: Do NOT include resource_type in FormData - it's specified in the URL endpoint
          // Order doesn't matter in FormData, but values must match
          const cloudinaryFormData = new FormData();
          cloudinaryFormData.append('file', file);
          cloudinaryFormData.append('api_key', signatureData.api_key);
          cloudinaryFormData.append('timestamp', signatureData.timestamp.toString());
          cloudinaryFormData.append('signature', signatureData.signature);
          cloudinaryFormData.append('folder', signatureData.folder);
          cloudinaryFormData.append('public_id', signatureData.public_id);
          cloudinaryFormData.append('overwrite', 'false'); // String "false" - matches what Cloudinary SDK generates
          // DO NOT append resource_type - it's determined by the URL endpoint (/video/upload vs /image/upload)
          
          // Upload directly to Cloudinary
          // CRITICAL: Resource type is determined by the URL endpoint, not FormData parameter
          // Use /video/upload for videos, /image/upload for images
          const isVideo = file.type.startsWith('video/');
          const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${signatureData.cloud_name}/${isVideo ? 'video' : 'image'}/upload`;
          
          const cloudinaryResponse = await fetch(cloudinaryUrl, {
            method: 'POST',
            body: cloudinaryFormData,
          });
          
          if (!cloudinaryResponse.ok) {
            let errorText;
            try {
              const errorJson = await cloudinaryResponse.json();
              errorText = JSON.stringify(errorJson, null, 2);
            } catch (e) {
              errorText = await cloudinaryResponse.text();
            }
            
            // Provide more helpful error messages
            if (cloudinaryResponse.status === 401) {
              throw new Error(`Cloudinary authentication failed. Please check your API credentials. Details: ${errorText}`);
            } else if (cloudinaryResponse.status === 400) {
              throw new Error(`Cloudinary upload rejected: ${errorText}. This might be a signature mismatch or invalid parameters.`);
            } else if (cloudinaryResponse.status === 413) {
              throw new Error(`File too large for Cloudinary. Max size: ${isVideo ? '50MB' : '10MB'}`);
            } else {
              throw new Error(`Cloudinary upload failed (${cloudinaryResponse.status}): ${errorText}`);
            }
          }
          
          const cloudinaryResult = await cloudinaryResponse.json();
          
          if (!cloudinaryResult || !cloudinaryResult.secure_url) {
            throw new Error('Cloudinary upload succeeded but did not return a valid URL');
          }
          
          // Generate thumbnail URL for videos (same logic as server-side)
          let thumbnailUrl = null;
          if (cloudinaryResult.resource_type === 'video' && cloudinaryResult.secure_url) {
            try {
              const urlParts = cloudinaryResult.secure_url.split('/upload/');
              if (urlParts.length === 2) {
                let path = urlParts[1];
                if (path.includes('?')) {
                  path = path.split('?')[0];
          }
                const versionMatch = path.match(/^(v\d+\/)/);
                const version = versionMatch ? versionMatch[1] : '';
                const pathWithoutVersion = version ? path.substring(version.length) : path;
                const thumbnailPath = version
                  ? `so_0/${version}${pathWithoutVersion.replace(/\.(mp4|webm|mov|avi|mkv)$/i, '.jpg')}`
                  : `so_0/${pathWithoutVersion.replace(/\.(mp4|webm|mov|avi|mkv)$/i, '.jpg')}`;
                thumbnailUrl = urlParts[0] + '/upload/' + thumbnailPath;
              }
            } catch (error) {
              // Thumbnail generation failed, but continue without it
            }
          }
          
          if (!cloudinaryResult.secure_url) {
            throw new Error('Upload did not return a URL');
          }
          
          uploadedImageUrls.push(cloudinaryResult.secure_url);
          
          // Update progress after successful upload
          const progressAfter = ((i + 1) / imageFiles.length) * 100;
          setUploadProgress(progressAfter);
        } catch (error) {
          console.error(`[Host] Failed to upload file ${i + 1}:`, error);
          uploadError = `Failed to upload file ${i + 1}: ${error.message}`;
          setUploadProgress(0); // Reset on error
          break; // Stop on first error
        }
      }

      // Only validate upload errors if there were files to upload
      if (imageFiles.length > 0) {
        if (uploadError || uploadedImageUrls.length !== imageFiles.length) {
          const errorMsg = uploadError || `Failed to upload ${imageFiles.length - uploadedImageUrls.length} file(s). Please try again.`;
          setError(errorMsg);
          showErrorToast(errorMsg);
          setIsSubmitting(false);
          setUploadProgress(0);
          return;
        }
        
        // Set progress to 100% after all uploads complete
        setUploadProgress(100);
      }
    } catch (error) {
      console.error('[Host] Upload error:', error);
      setError(t("host.errors.uploadFailed"));
      showErrorToast(t("host.errors.uploadFailed"));
      setIsSubmitting(false);
      setUploadProgress(0);
      return;
    }

    // Use only the address from Google Maps autocomplete (no neighborhood)
    const finalAddress = formData.address;

    // Map amenity IDs to string names
    const amenityIdToNameMap = {
      'wifi': 'WiFi',
      'parking': 'Parking',
      'snack': 'Snack bar',
      'camera': 'Security cameras',
      'birthdays': 'Rođendani',
      'animators': 'Animatori',
      'workshops': 'Radionice',
      'daycare': 'Dnevni boravak',
    };
    
    const amenityNames = selectedAmenities
      .filter(amenityId => amenityId !== null && amenityId !== undefined && amenityId !== '')
      .map(amenityId => amenityIdToNameMap[amenityId] || amenityId);

    try {
      // Send data to API
      const response = await apiFetch("/api/playrooms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.id,
          name: formData.name,
          location: formData.location ? `${formData.location}, Montenegro` : formData.location,
          address: finalAddress, // Address from Google Maps autocomplete
          neighborhood: formData.neighborhood || null, // Neighborhood as separate field
          description: formData.description,
          ageRange: formData.ageRange,
          capacity: parseInt(formData.capacity),
          price: formData.price ? parseFloat(formData.price) : null,
          phone: formData.phone,
          hostName: formData.hostName,
          coordinates: {
            lat: selectedCoordinates.lat,
            lng: selectedCoordinates.lng,
          },
          images: uploadedImageUrls,
          amenities: amenityNames, // Send amenity names instead of IDs
          additionalInfo: formData.additionalInfo || null,
          instagramUrl: formData.instagramUrl || null,
          facebookUrl: formData.facebookUrl || null,
        }),
      });

      if (!response.ok) {
        // Check if response is JSON before parsing
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Failed to submit playroom");
        } else {
          // If not JSON, read as text to see what we got
          const text = await response.text();
          console.error("Non-JSON error response:", text);
          throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }
      }

      // Check if response is JSON before parsing
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON response:", text);
        throw new Error("Server returned invalid response format");
      }

      const result = await response.json();

      // Cleanup blob URLs after successful submission
      imagePreviews.forEach((preview) => {
        if (preview && preview.startsWith('blob:')) {
          URL.revokeObjectURL(preview);
        }
      });

      // Redirect to home - toast will be shown on home page
      navigate("/?success=playroom_submitted");
    } catch (err) {
      const errorMessage = err.message || t("host.errors.somethingWentWrong");
      setError(errorMessage);
      showErrorToast(errorMessage);
      setIsSubmitting(false);
    }
  };

  // Show loading state while checking authentication
  if (loading) {
    return (
      <>
        <Header />
        <HostFormSkeleton />
        <Footer />
      </>
    );
  }

  // Don't render form if not authenticated (will redirect)
  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <div className="flex-1">
        <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-semibold text-gray-900 mb-2">
            {t("host.title")}
          </h1>
      
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="border-b border-gray-200 pb-8">
          

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("host.name")} *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder={t("host.placeholders.name")}
                  className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t("host.location")} *
                  </label>
                  <select
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                    required
                    disabled={isSubmitting}
                  >
                    <option value="">{t("common.labels.city")}</option>
                    {cities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t("common.labels.neighborhood")}
                  </label>
                  <select
                    name="neighborhood"
                    value={formData.neighborhood}
                    onChange={handleInputChange}
                    className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                    disabled={isSubmitting || !formData.location || availableNeighborhoods.length === 0}
                  >
                    <option value="">{t("common.labels.neighborhood")}</option>
                    {availableNeighborhoods.map((neighborhood) => (
                      <option key={neighborhood} value={neighborhood}>
                        {neighborhood}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("host.address")} *
                </label>
                <AddressAutocomplete
                  value={formData.address}
                  onChange={(address, coordinates) => {
                    setFormData(prev => ({ ...prev, address }));
                    if (coordinates) {
                      setSelectedCoordinates(coordinates);
                    } else {
                      // Clear coordinates if address is cleared
                      setSelectedCoordinates({ lat: null, lng: null });
                    }
                  }}
                  placeholder={t("host.placeholders.address")}
                  disabled={isSubmitting}
                />
                <div className="mt-3">
                  <LocationMap coordinates={selectedCoordinates} address={formData.address} />
                </div>
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("host.description")} *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder={t("host.placeholders.description")}
                  rows={6}
                  className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                  required
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="border-b border-gray-200 pb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              {t("playroom.details")}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("host.ageRange")} *
                </label>
                <input
                  type="text"
                  name="ageRange"
                  value={formData.ageRange}
                  onChange={handleInputChange}
                  placeholder={t("host.placeholders.ageRange")}
                  className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("host.capacity")} *
                </label>
                <input
                  type="number"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleInputChange}
                  placeholder={t("host.placeholders.capacity")}
                  min="1"
                  className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("host.price")}
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="0"
                  min="0"
                  step="0.01"
                  className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </div>

          {/* Host Information */}
          <div className="border-b border-gray-200 pb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              {t("host.hostInfo")}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("host.hostName")} *
                </label>
                <input
                  type="text"
                  name="hostName"
                  value={formData.hostName}
                  onChange={handleInputChange}
                  placeholder={t("host.placeholders.hostName")}
                  className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("host.phone")} *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder={t("host.placeholders.phone")}
                  className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                  required
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </div>

          {/* Amenities */}
          <div className="border-b border-gray-200 pb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              {t("host.amenitiesLabel")}
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {availableAmenities.map((amenity) => {
                const IconComponent = amenity.icon;
                const isSelected = selectedAmenities.includes(amenity.id);
                return (
                  <button
                    key={amenity.id}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    disabled={isSubmitting}
                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                      isSelected
                        ? "border-[#FF5A5F] bg-[#FF5A5F]/5"
                        : "border-gray-300 hover:border-gray-400"
                    } ${isSubmitting ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    <IconComponent
                      size={24}
                      className={
                        isSelected ? "text-[#FF5A5F]" : "text-gray-600"
                      }
                    />
                    <span
                      className={`mt-2 text-sm font-medium ${
                        isSelected ? "text-[#FF5A5F]" : "text-gray-700"
                      }`}
                    >
                      {t(`host.amenities.${amenity.id}`)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Social Media */}
          <div className="border-b border-gray-200 pb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              {t("host.socialMedia") || "Društvene mreže (opciono)"}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Instagram URL (opciono)
                </label>
                <input
                  type="url"
                  value={formData.instagramUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, instagramUrl: e.target.value })
                  }
                  placeholder="https://instagram.com/yourpage"
                  className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 focus:border-[#FF5A5F] focus:ring-1 focus:ring-[#FF5A5F] outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Facebook URL (opciono)
                </label>
                <input
                  type="url"
                  value={formData.facebookUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, facebookUrl: e.target.value })
                  }
                  placeholder="https://facebook.com/yourpage"
                  className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 focus:border-[#FF5A5F] focus:ring-1 focus:ring-[#FF5A5F] outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="border-b border-gray-200 pb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              {t("host.additionalInfo")}
            </h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t("host.additionalInfoOptional")}
              </label>
              <textarea
                value={formData.additionalInfo}
                onChange={(e) =>
                  setFormData({ ...formData, additionalInfo: e.target.value })
                }
                placeholder={t("host.placeholders.additionalInfo")}
                rows={6}
                className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 focus:border-[#FF5A5F] focus:ring-1 focus:ring-[#FF5A5F] outline-none resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                disabled={isSubmitting}
              />
            </div>
          </div>

          {/* Photos */}
          <div className="border-b border-gray-200 pb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              {t("host.photos")}
            </h2>

            <div className="space-y-4">
              <div className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                isSubmitting 
                  ? "border-gray-200 bg-gray-50 cursor-not-allowed" 
                  : "border-gray-300 hover:border-[#FF5A5F]"
              }`}>
                <label className={`flex flex-col items-center ${isSubmitting ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}>
                  <Upload size={32} className={`mb-2 ${isSubmitting ? "text-gray-300" : "text-gray-400"}`} />
                  <span className={`text-sm font-medium mb-1 ${isSubmitting ? "text-gray-400" : "text-gray-700"}`}>
                    {t("host.uploadPhotos")}
                  </span>
                  <span className="text-xs text-gray-500">
                    {t("host.fileFormats")}
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*,video/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={isSubmitting}
                  />
                </label>
              </div>
              
              {/* Upload Progress Bar */}
              {isSubmitting && uploadProgress > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>{t("host.submitting")}</span>
                    <span>{Math.round(uploadProgress)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-[#FF5A5F] h-2.5 rounded-full transition-all duration-300 ease-out"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {imagePreviews.map((preview, index) => {
                    const file = imageFiles[index];
                    const isVideo = file && file.type.startsWith('video/');
                    
                    return (
                      <div key={index} className="relative group">
                        {isVideo ? (
                          <video
                            src={preview}
                            className="w-full h-32 object-cover rounded-xl"
                            muted
                            playsInline
                            preload="auto"
                            onLoadedData={(e) => {
                              // Show first frame
                              if (e.target.readyState >= 2) {
                                e.target.currentTime = 0.1;
                              }
                            }}
                            onLoadedMetadata={(e) => {
                              // Show first frame when metadata is loaded
                              e.target.currentTime = 0.1;
                            }}
                          />
                        ) : (
                          <img
                            src={preview}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-32 object-cover rounded-xl"
                          />
                        )}
                        {isVideo && (
                          <div className="absolute top-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
                            <Camera size={12} />
                            <span>{t("host.video")}</span>
                          </div>
                        )}
                        {!isSubmitting && (
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X size={16} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <div className="flex items-center justify-end space-x-4 pt-6">
            <button
              type="button"
              onClick={() => navigate("/")}
              disabled={isSubmitting}
              className="px-6 py-3 text-base font-medium text-gray-700 hover:bg-gray-50 rounded-[0.4rem] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t("host.cancel")}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3 text-base font-medium text-white bg-[#FF5A5F] rounded-[0.4rem] hover:bg-[#E74C3C] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? t("host.submitting") : t("host.submit")}
            </button>
          </div>
        </form>
        </div>
      </div>
      <Footer />
    </div>
  );
}

