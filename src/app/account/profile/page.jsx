"use client";

import React, { useState, useEffect, useRef } from "react";
import { User, Mail, Save, Camera, X } from "lucide-react";
import useUser from "@/utils/useUser";
import useRouteGuard from "@/utils/useRouteGuard";
import useUpload from "@/utils/useUpload";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { showSuccessToast, showErrorToast } from "@/utils/toast.jsx";
import { ProfilePageSkeleton } from "../../components/SkeletonLoader";
import { saveUserData } from "@/utils/userStorage";
import { useTranslation } from "@/i18n/useTranslation";

export default function ProfilePage() {
  // Route guard - protects this route
  const { t } = useTranslation();
  const { user, loading, isAuthenticated } = useRouteGuard("/account/signin", "/account/profile");
  const [upload, { loading: isUploading }] = useUpload();
  const fileInputRef = useRef(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    image: "",
  });
  const [hasInitialized, setHasInitialized] = useState(false);

  // Initialize form data from user session (useUser hook already fetches from API)
  useEffect(() => {
    if (!loading && isAuthenticated && user && !hasInitialized) {
      // Use user data from useUser hook (which already fetches from API)
      setFormData({
        name: user.name || "",
        email: user.email || "",
        image: user.image || "",
      });
      setHasInitialized(true);
    }
  }, [isAuthenticated, loading, user?.id, hasInitialized]);

  // Update formData when user data changes (e.g., after API fetch completes)
  useEffect(() => {
    if (user && hasInitialized) {
      // Only update if user data has changed (especially image)
      setFormData((prev) => {
        if (
          prev.name !== (user.name || "") ||
          prev.email !== (user.email || "") ||
          prev.image !== (user.image || "")
        ) {
          return {
            name: user.name || "",
            email: user.email || "",
            image: user.image || "",
          };
        }
        return prev;
      });
    }
  }, [user?.name, user?.email, user?.image, hasInitialized]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Helper function to save image to profile
  const saveImageToProfile = async (updatedFormData, imageUrl) => {
    try {
      const requestBody = {
        name: updatedFormData.name || null,
        image: imageUrl,
      };
      
      console.log('[Profile] Sending update request:', { 
        name: requestBody.name, 
        image: imageUrl ? (imageUrl.substring(0, 50) + '...') : null,
        imageLength: imageUrl ? imageUrl.length : 0
      });
      
      const response = await fetch("/api/user/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Failed to save image");
        } else {
          throw new Error(`Server error: ${response.status}`);
        }
      }

      const saveResult = await response.json();
      console.log('[Profile] Save result:', saveResult);
      
      if (saveResult.user) {
        console.log('[Profile] Updated user data:', { 
          name: saveResult.user.name, 
          email: saveResult.user.email, 
          image: saveResult.user.image ? `${saveResult.user.image.substring(0, 50)}...` : null 
        });
        
        setFormData({
          name: saveResult.user.name || "",
          email: saveResult.user.email || "",
          image: saveResult.user.image || "",
        });
      } else {
        console.error('[Profile] No user data in response:', saveResult);
      }

      showSuccessToast(t("profile.profileImageUpdated"), true);
      
      // Update localStorage with new user data
      if (saveResult.user && user?.id) {
        saveUserData({
          id: user.id,
          email: saveResult.user.email || user.email,
          name: saveResult.user.name || user.name,
          role: user.role || 'user',
          image: saveResult.user.image || null,
        });
      }
      
      // Dispatch custom event to notify all components about user update
      window.dispatchEvent(new CustomEvent('user:updated'));
    } catch (saveError) {
      console.error("Error saving image:", saveError);
      showErrorToast(t("profile.failedToSave"));
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      showErrorToast(t("profile.selectImageFile"));
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      showErrorToast(t("profile.imageSizeLimit"));
      return;
    }

    try {
      // Try upload first
      let imageUrl = null;
      const uploadResult = await upload({ file });
      
      if (uploadResult.error) {
        console.warn('[Profile] Upload failed, using base64 fallback:', uploadResult.error);
        // Fallback to base64 if upload fails
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64String = reader.result;
          if (typeof base64String !== 'string') {
            showErrorToast("Failed to convert image to base64");
            return;
          }
          imageUrl = base64String;
          
          // Update formData with base64
          const updatedFormData = {
            ...formData,
            image: base64String,
          };
          setFormData(updatedFormData);
          
          // Save to profile
          await saveImageToProfile(updatedFormData, base64String);
        };
        reader.readAsDataURL(file);
        return; // Exit early, will continue in reader.onloadend
      }
      
      if (uploadResult.url && typeof uploadResult.url === 'string' && uploadResult.url.trim() !== '') {
        imageUrl = uploadResult.url;
        console.log('[Profile] Upload successful, URL:', imageUrl);
      } else {
        // Fallback to base64 if no URL
        console.warn('[Profile] No URL returned, using base64 fallback');
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64String = reader.result;
          if (typeof base64String !== 'string') {
            showErrorToast("Failed to convert image to base64");
            return;
          }
          imageUrl = base64String;
          
          const updatedFormData = {
            ...formData,
            image: base64String,
          };
          setFormData(updatedFormData);
          
          await saveImageToProfile(updatedFormData, base64String);
        };
        reader.readAsDataURL(file);
        return;
      }
      
      if (imageUrl) {
        // Update formData immediately
        const updatedFormData = {
          ...formData,
          image: imageUrl,
        };
        setFormData(updatedFormData);
        
        // Save to profile
        await saveImageToProfile(updatedFormData, imageUrl);
      }
    } catch (error) {
      showErrorToast(t("profile.failedToUpload"));
      console.error("Upload error:", error);
    }
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveImage = () => {
    setFormData((prev) => ({
      ...prev,
      image: "",
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const response = await fetch("/api/user/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          image: formData.image || null,
        }),
      });

      // Check if response is JSON before parsing
      const contentType = response.headers.get("content-type");
      if (!response.ok) {
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();
          throw new Error(errorData.error || t("profile.failedToUpdate"));
        } else {
          const text = await response.text();
          console.error("Non-JSON error response:", text);
          throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }
      }

      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON response:", text);
        throw new Error("Server returned invalid response format");
      }

      const result = await response.json();

      // Update formData with new data from server immediately
      if (result.user) {
        setFormData({
          name: result.user.name || "",
          email: result.user.email || "",
          image: result.user.image || "",
        });
      }

      showSuccessToast(t("profile.profileUpdated"), true);
      setIsEditing(false);
      
      // Update localStorage with new user data
      if (result.user && user?.id) {
        saveUserData({
          id: user.id,
          email: result.user.email || user.email,
          name: result.user.name || user.name,
          role: user.role || 'user',
          image: result.user.image || user.image || null,
        });
      }
      
      // Dispatch custom event to notify all components about user update
      window.dispatchEvent(new CustomEvent('user:updated'));
    } catch (err) {
      const errorMessage = err.message || "Something went wrong. Please try again.";
      showErrorToast(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  // Show loading state while checking authentication
  if (loading) {
    return (
      <>
        <Header />
        <ProfilePageSkeleton />
        <Footer />
      </>
    );
  }

  // Don't render if not authenticated (will redirect)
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
              {t("profile.title")}
            </h1>
            <p className="text-lg text-gray-600">
              {t("profile.subtitle")}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8">
            {/* Profile Header */}
            <div className="flex items-center space-x-6 mb-8 pb-8 border-b border-gray-200">
              <div className="relative group">
                {formData.image ? (
                  <>
                    <img
                      key={formData.image}
                      src={formData.image}
                      alt={formData.name || formData.email || "User"}
                      className="w-24 h-24 rounded-lg object-cover border-4 border-gray-100"
                    />
                    {isEditing && (
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors shadow-lg z-10"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </>
                ) : (
                  <div className="w-24 h-24 rounded-lg bg-[#FF5A5F] flex items-center justify-center border-4 border-gray-100">
                    <span className="text-white text-3xl font-semibold">
                      {formData.name
                        ? formData.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()
                            .slice(0, 2)
                        : formData.email
                        ? formData.email[0].toUpperCase()
                        : "U"}
                    </span>
                  </div>
                )}
                {/* Upload button - always visible */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 w-8 h-8 bg-[#FF5A5F] text-white rounded-full flex items-center justify-center hover:bg-[#E74C3C] transition-colors shadow-lg border-2 border-white cursor-pointer"
                  disabled={isUploading}
                  title={t("profile.uploadImage")}
                >
                  {isUploading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Camera size={16} />
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-semibold text-gray-900">
                  {formData.name || formData.email || "User"}
                </h2>
                {formData.name && (
                  <p className="text-gray-600 mt-1">{formData.email}</p>
                )}
              </div>
              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-6 py-2.5 bg-[#FF5A5F] text-white rounded-[0.4rem] hover:bg-[#E74C3C] transition-colors font-medium"
                >
                  {t("profile.editProfile")}
                </button>
              )}
            </div>

            {/* Profile Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                {/* Name Field */}
                <div>
                  <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                    <User size={16} />
                    <span>{t("profile.fullName")}</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="w-full px-4 py-3 border border-gray-300 rounded-[0.4rem] focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed"
                    placeholder={t("profile.fullName")}
                  />
                </div>

                {/* Email Field */}
                <div>
                  <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
                    <Mail size={16} />
                    <span>{t("profile.emailAddress")}</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={true}
                    className="w-full px-4 py-3 border border-gray-300 rounded-[0.4rem] focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed"
                    placeholder={t("auth.email")}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {t("profile.emailCannotChange")}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              {isEditing && (
                <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      // Reset form data to original user data
                      setFormData({
                        name: user.name || "",
                        email: user.email || "",
                        image: user.image || "",
                      });
                    }}
                    className="px-6 py-3 text-base font-medium text-gray-700 hover:bg-gray-50 rounded-[0.4rem] transition-colors"
                  >
                    {t("profile.cancel")}
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-8 py-3 text-base font-medium text-white bg-[#FF5A5F] rounded-[0.4rem] hover:bg-[#E74C3C] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    <Save size={18} />
                    <span>{isSaving ? t("profile.saving") : t("profile.saveChanges")}</span>
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

