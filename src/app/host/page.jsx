"use client";

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router";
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
} from "lucide-react";
import useUser from "@/utils/useUser";
import useRouteGuard from "@/utils/useRouteGuard";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { showSuccessToast, showErrorToast } from "@/utils/toast.jsx";
import { HostFormSkeleton } from "../components/SkeletonLoader";
import { useTranslation } from "@/i18n/useTranslation";
import { SEO_CONFIG } from "@/config/seo";

export const meta = () => {
  const baseUrl = SEO_CONFIG.baseUrl;
  return [
    { title: "Dodaj igraonicu - igraonice.me" },
    { name: "description", content: "Dodajte svoju igraonicu na igraonice.me i dođite do više roditelja i djece. Besplatno dodavanje listinga za sve dječije igraonice u Crnoj Gori." },
    { name: "keywords", content: "dodaj igraonicu, registracija igraonice, listing igraonice, Crna Gora, dječije igraonice" },
    { rel: "canonical", href: `${baseUrl}/host` },
    
    // Open Graph
    { property: "og:title", content: "Dodaj igraonicu - igraonice.me" },
    { property: "og:description", content: "Dodajte svoju igraonicu na igraonice.me i dođite do više roditelja i djece." },
    { property: "og:url", content: `${baseUrl}/host` },
    { property: "og:type", content: "website" },
    
    // Twitter Card
    { name: "twitter:title", content: "Dodaj igraonicu - igraonice.me" },
    { name: "twitter:description", content: "Dodajte svoju igraonicu na igraonice.me i dođite do više roditelja i djece." },
  ];
};

export default function HostPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  // Route guard - protects this route
  const { user, loading, isAuthenticated } = useRouteGuard("/account/signin", "/host");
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
  });

  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0); // Upload progress (0-100)
  const [imageFiles, setImageFiles] = useState([]); // Store File objects instead of URLs
  const [imagePreviews, setImagePreviews] = useState([]); // Store preview URLs for display

  const availableAmenities = [
    { id: "wifi", name: "WiFi", icon: Wifi },
    { id: "parking", name: "Parking", icon: Car },
    { id: "snack", name: "Snack bar", icon: Coffee },
    { id: "camera", name: "Security cameras", icon: Camera },
    { id: "birthdays", name: "Rođendani", icon: Cake },
    { id: "animators", name: "Animatori", icon: UserCheck },
    { id: "workshops", name: "Radionice", icon: Wrench },
    { id: "daycare", name: "Dnevni boravak", icon: Baby },
  ];

  const cities = [
    "Podgorica, Montenegro",
    "Budva, Montenegro",
    "Kotor, Montenegro",
    "Tivat, Montenegro",
    "Nikšić, Montenegro",
    "Herceg Novi, Montenegro",
    "Cetinje, Montenegro",
    "Bar, Montenegro",
  ];

  // Map of neighborhoods by city
  const neighborhoodsByCity = {
    "Podgorica, Montenegro": [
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
    "Budva, Montenegro": [
      "Stari Grad",
      "Bečići",
      "Petrovac",
      "Sveti Stefan",
      "Rafailovici",
      "Pržno",
      "Jaz",
      "Mogren",
    ],
    "Kotor, Montenegro": [
      "Stari Grad",
      "Dobrota",
      "Muo",
      "Prčanj",
      "Perast",
      "Risan",
      "Orahovac",
    ],
    "Tivat, Montenegro": [
      "Centar",
      "Krtoli",
      "Lepetane",
      "Krasići",
      "Radovići",
      "Donja Lastva",
      "Gornja Lastva",
    ],
    "Nikšić, Montenegro": [
      "Centar",
      "Trebaljevo",
      "Ozimice",
      "Vukovići",
      "Humci",
      "Gradac",
    ],
    "Herceg Novi, Montenegro": [
      "Stari Grad",
      "Igalo",
      "Bijela",
      "Zelenika",
      "Meljine",
      "Topla",
      "Savina",
    ],
    "Cetinje, Montenegro": [
      "Centar",
      "Rijeka Crnojevića",
      "Njeguši",
      "Lovćen",
    ],
    "Bar, Montenegro": [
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
      !formData.price ||
      !formData.hostName ||
      imageFiles.length === 0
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
          console.log(`[Host] Uploading file ${i + 1}/${imageFiles.length} to Cloudinary...`);
          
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
          
          // Upload to Cloudinary via our API
          const formData = new FormData();
          formData.append('file', file);
          
          const uploadResponse = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
          });
          
          if (!uploadResponse.ok) {
            const errorData = await uploadResponse.json();
            throw new Error(errorData.error || errorData.message || 'Upload failed');
          }
          
          const uploadResult = await uploadResponse.json();
          
          if (!uploadResult.url) {
            throw new Error('Upload did not return a URL');
          }
          
          uploadedImageUrls.push(uploadResult.url);
          
          // Update progress after successful upload
          const progressAfter = ((i + 1) / imageFiles.length) * 100;
          setUploadProgress(progressAfter);
          
          console.log(`[Host] File ${i + 1} uploaded successfully:`, uploadResult.url);
        } catch (error) {
          console.error(`[Host] Failed to upload file ${i + 1}:`, error);
          uploadError = `Failed to upload file ${i + 1}: ${error.message}`;
          setUploadProgress(0); // Reset on error
          break; // Stop on first error
        }
      }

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
      console.log(`[Host] Successfully uploaded ${uploadedImageUrls.length} files to Cloudinary`);
    } catch (error) {
      console.error('[Host] Upload error:', error);
      setError("Failed to upload files. Please try again.");
      showErrorToast("Failed to upload files. Please try again.");
      setIsSubmitting(false);
      setUploadProgress(0);
      return;
    }

    // Combine neighborhood and address if neighborhood is selected
    let finalAddress = formData.address;
    if (formData.neighborhood) {
      finalAddress = `${formData.neighborhood}, ${formData.address}`;
    }

    // Map amenity IDs to names
    const amenityNames = selectedAmenities.map(amenityId => {
      const amenity = availableAmenities.find(a => a.id === amenityId);
      return amenity ? amenity.name : amenityId;
    });

    try {
      // Send data to API
      const response = await fetch("/api/playrooms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.id,
          name: formData.name,
          location: formData.location,
          address: finalAddress, // Use combined address with neighborhood
          description: formData.description,
          ageRange: formData.ageRange,
          capacity: parseInt(formData.capacity),
          price: parseFloat(formData.price),
          phone: formData.phone,
          hostName: formData.hostName,
          coordinates: {
            lat: null, // You can add a map picker later
            lng: null,
          },
          images: uploadedImageUrls,
          amenities: amenityNames, // Send amenity names instead of IDs
          additionalInfo: formData.additionalInfo || null,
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
      const errorMessage = err.message || "Something went wrong. Please try again.";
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
          <p className="text-lg text-gray-600">
            {t("host.basicInfo")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="border-b border-gray-200 pb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              {t("host.basicInfo")}
            </h2>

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
                  placeholder="e.g., Durmitor Adventure Zone"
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

                {formData.location && availableNeighborhoods.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t("common.labels.neighborhood")}
                    </label>
                    <select
                      name="neighborhood"
                      value={formData.neighborhood}
                      onChange={handleInputChange}
                      className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                      disabled={isSubmitting}
                    >
                      <option value="">{t("common.labels.neighborhood")}</option>
                      {availableNeighborhoods.map((neighborhood) => (
                        <option key={neighborhood} value={neighborhood}>
                          {neighborhood}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("host.address")} *
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Street address"
                  className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("host.description")} *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your playroom, its features, and what makes it special..."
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
                  placeholder="e.g., Ages 2-14"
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
                  placeholder="Max guests"
                  min="1"
                  className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("host.price")} *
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
                  required
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </div>

          {/* Host Information */}
          <div className="border-b border-gray-200 pb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              Host information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Host name *
                </label>
                <input
                  type="text"
                  name="hostName"
                  value={formData.hostName}
                  onChange={handleInputChange}
                  placeholder="Your name"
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
                  placeholder="+382 XX XXX-XXX"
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
              {t("host.amenities")}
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
                      {amenity.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Additional Information */}
          <div className="border-b border-gray-200 pb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              Additional Information
            </h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Information (optional)
              </label>
              <textarea
                value={formData.additionalInfo}
                onChange={(e) =>
                  setFormData({ ...formData, additionalInfo: e.target.value })
                }
                placeholder="Add any additional information about your playroom..."
                rows={6}
                className="w-full rounded-[0.4rem] border border-gray-300 px-4 py-3 focus:border-[#FF5A5F] focus:ring-1 focus:ring-[#FF5A5F] outline-none resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                disabled={isSubmitting}
              />
            </div>
          </div>

          {/* Photos */}
          <div className="border-b border-gray-200 pb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              Photos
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
                    {t("host.uploadPhotos")}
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
                            <span>Video</span>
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
              Cancel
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

