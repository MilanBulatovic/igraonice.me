"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router";
import { Check, X, Eye, Loader2, X as XIcon } from "lucide-react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import useUser from "@/utils/useUser";
import { showSuccessToast, showErrorToast } from "@/utils/toast.jsx";
import { getOptimizedImageUrl } from "@/utils/imageOptimization";
import { useTranslation } from "@/i18n/useTranslation";
import generateSlug from "@/utils/slug.js";
import { apiFetch } from "@/utils/api.js";

export default function AdminPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, loading: userLoading } = useUser();
  const [pendingPlayrooms, setPendingPlayrooms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedPlayroom, setSelectedPlayroom] = useState(null);
  const [listingsActive, setListingsActive] = useState(null);
  const [updatingListings, setUpdatingListings] = useState(false);

  // Redirect if not admin
  useEffect(() => {
    if (!userLoading && user && !user.isAdmin) {
      navigate("/");
    }
  }, [user, userLoading, navigate]);

  // Fetch pending playrooms
  const fetchPendingPlayrooms = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await apiFetch("/api/admin/pending-playrooms");
      
      if (!response.ok) {
        if (response.status === 401) {
          showErrorToast("Morate biti ulogovani da biste pristupili admin panelu.");
          navigate("/");
          return;
        }
        if (response.status === 403) {
          showErrorToast(t("admin.title"));
          navigate("/");
          return;
        }
        throw new Error("Failed to fetch pending playrooms");
      }

      const data = await response.json();
      setPendingPlayrooms(data.playrooms || []);
    } catch (error) {
      console.error("Error fetching pending playrooms:", error);
      showErrorToast(t("common.messages.error"));
    } finally {
      setIsLoading(false);
    }
  }, [navigate]);

  const fetchListingsVisibility = useCallback(async () => {
    try {
      const response = await apiFetch("/api/admin/listings-visibility");
      if (!response.ok) return;
      const data = await response.json();
      setListingsActive(data.active === true);
    } catch (error) {
      console.error("Error fetching listings visibility:", error);
    }
  }, []);

  // Fetch playrooms when user is admin
  useEffect(() => {
    if (user?.isAdmin && !userLoading) {
      fetchPendingPlayrooms();
      fetchListingsVisibility();
    }
  }, [user?.isAdmin, userLoading, fetchPendingPlayrooms, fetchListingsVisibility]);

  const setAllListingsActive = async (active) => {
    if (!active && !window.confirm(t("admin.deactivateConfirm"))) {
      return;
    }

    try {
      setUpdatingListings(true);
      const response = await apiFetch("/api/admin/listings-visibility", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to update listings visibility");
      }

      const data = await response.json();
      setListingsActive(data.active === true);
      showSuccessToast(t("admin.listingsUpdated"));
    } catch (error) {
      console.error("Error updating listings visibility:", error);
      showErrorToast(error.message || t("common.messages.error"));
    } finally {
      setUpdatingListings(false);
    }
  };

  const updatePlayroomStatus = async (playroomId, status) => {
    try {
      setUpdatingId(playroomId);
      
      const response = await apiFetch(`/api/playrooms/${playroomId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update status");
      }

      const statusText = status === 'approved' ? t("playroom.approved") : status === 'rejected' ? t("playroom.rejected") : t("playroom.pending");
      showSuccessToast(`${t("playroom.title")} ${statusText}`);
      
      // Refresh playrooms list
      fetchPendingPlayrooms();
    } catch (error) {
      console.error("Error updating playroom status:", error);
      showErrorToast(error.message || t("common.messages.error"));
    } finally {
      setUpdatingId(null);
    }
  };

  const viewPlayroom = (playroom) => {
    setSelectedPlayroom(playroom);
  };

  // Show loading while checking user
  if (userLoading) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
          <div className="flex items-center justify-center min-h-[400px]">
            <Loader2 className="animate-spin text-[#357AFF]" size={32} />
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Redirect if not admin
  if (!user || !user.isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
        <div className="mb-3 sm:mb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">
              {t("admin.title")}
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              {t("admin.pendingPlayrooms")}
            </p>
          </div>
        </div>

        <div className="mb-3 sm:mb-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
          <p className="text-xs sm:text-sm text-gray-700">
            {listingsActive === null
              ? ""
              : listingsActive
                ? t("admin.listingsVisible")
                : t("admin.listingsHidden")}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setAllListingsActive(true)}
              disabled={updatingListings || listingsActive !== false}
              className="flex items-center justify-center gap-1.5 px-3 py-2 bg-green-600 text-white rounded-[0.4rem] text-xs font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed h-fit"
            >
              {updatingListings && listingsActive === false ? (
                <Loader2 className="animate-spin" size={14} />
              ) : (
                <Check size={14} />
              )}
              <span>{t("admin.activateAll")}</span>
            </button>
            <button
              type="button"
              onClick={() => setAllListingsActive(false)}
              disabled={updatingListings || listingsActive !== true}
              className="flex items-center justify-center gap-1.5 px-3 py-2 bg-red-600 text-white rounded-[0.4rem] text-xs font-medium hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed h-fit"
            >
              {updatingListings && listingsActive === true ? (
                <Loader2 className="animate-spin" size={14} />
              ) : (
                <X size={14} />
              )}
              <span>{t("admin.deactivateAll")}</span>
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <Loader2 className="animate-spin text-[#357AFF]" size={32} />
          </div>
        ) : pendingPlayrooms.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 text-center">
            <p className="text-gray-600 text-xs sm:text-sm">{t("admin.noPending")}</p>
          </div>
        ) : (
          <div className="space-y-2 sm:space-y-3">
            {pendingPlayrooms.map((playroom) => {
              // Parse images and amenities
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

              const firstImageUrl = images.length > 0 && images[0]?.url 
                ? images[0].url 
                : "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&h=600&fit=crop";
              
              // Optimize image for thumbnail display
              const firstImage = getOptimizedImageUrl(firstImageUrl, 'thumbnail');

              return (
                <div
                  key={playroom.id}
                  onClick={() => setSelectedPlayroom(playroom)}
                  className="bg-white rounded-lg border border-gray-200 p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 cursor-pointer hover:shadow-md transition-shadow"
                >
                  {/* Image */}
                  <div className="sm:col-span-2">
                    <img
                      src={firstImage}
                      alt={playroom.name}
                      className="w-full h-32 sm:h-24 object-cover rounded-lg"
                      loading="lazy"
                    />
                  </div>

                  {/* Details */}
                  <div className="sm:col-span-6 space-y-1">
                    <h3 className="text-sm sm:text-base font-semibold text-gray-900">
                      {playroom.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600">
                      {playroom.address || playroom.location}
                      {playroom.address && playroom.location && (
                        <span className="text-gray-500"> • {playroom.location.replace(/, Montenegro$/, "").trim()}</span>
                      )}
                    </p>
                    <p className="text-xs text-gray-500">
                      {t("playroom.host")}: {playroom.host_name || playroom.host_email || 'Unknown'}
                    </p>
                    {amenities.length > 0 && (
                      <p className="text-xs text-gray-500">
                        {t("playroom.amenities")}: {amenities.slice(0, 3).join(', ')}
                        {amenities.length > 3 && ` +${amenities.length - 3}`}
                      </p>
                    )}
                    {playroom.created_at && (
                      <p className="text-xs text-gray-500">
                        {t("playroom.createdAt")}:{" "}
                        {new Date(playroom.created_at).toLocaleString("sr-RS", {
                          day: "numeric",
                          month: "numeric",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div 
                    className="sm:col-span-4 flex flex-row flex-wrap gap-2 sm:justify-end items-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => viewPlayroom(playroom)}
                      className="flex items-center justify-center gap-1.5 px-3 py-2 bg-gray-100 text-gray-700 rounded-[0.4rem] text-xs font-medium hover:bg-gray-200 transition-colors h-fit"
                    >
                      <Eye size={14} />
                      <span>Pregled</span>
                    </button>
                    <button
                      onClick={() => updatePlayroomStatus(playroom.id, 'approved')}
                      disabled={updatingId === playroom.id}
                      className="flex items-center justify-center gap-1.5 px-3 py-2 bg-green-600 text-white rounded-[0.4rem] text-xs font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed h-fit"
                    >
                      {updatingId === playroom.id ? (
                        <Loader2 className="animate-spin" size={14} />
                      ) : (
                        <Check size={14} />
                      )}
                      <span>{t("admin.approve")}</span>
                    </button>
                    <button
                      onClick={() => updatePlayroomStatus(playroom.id, 'rejected')}
                      disabled={updatingId === playroom.id}
                      className="flex items-center justify-center gap-1.5 px-3 py-2 bg-red-600 text-white rounded-[0.4rem] text-xs font-medium hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed h-fit"
                    >
                      {updatingId === playroom.id ? (
                        <Loader2 className="animate-spin" size={14} />
                      ) : (
                        <X size={14} />
                      )}
                      <span>{t("admin.reject")}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <Footer />

      {/* Playroom Details Modal */}
      {selectedPlayroom && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedPlayroom(null)}
        >
          <div 
            className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 px-4 sm:px-6 py-4 flex items-center justify-between z-10">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                Detalji Playrooma
              </h2>
              <button
                onClick={() => setSelectedPlayroom(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <XIcon size={24} />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-4">
              {/* Images */}
              {(() => {
                let images = [];
                if (typeof selectedPlayroom.images === 'string') {
                  try {
                    images = JSON.parse(selectedPlayroom.images);
                  } catch (e) {
                    images = [];
                  }
                } else if (Array.isArray(selectedPlayroom.images)) {
                  images = selectedPlayroom.images;
                }

                return images.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {images.map((img, idx) => (
                      <img
                        key={idx}
                        src={getOptimizedImageUrl(img.url || img, 'medium')}
                        alt={`${selectedPlayroom.name} - ${idx + 1}`}
                        className="w-full h-32 sm:h-40 object-cover rounded-lg"
                      />
                    ))}
                  </div>
                ) : null;
              })()}

              {/* Basic Info */}
              <div className="space-y-2">
                <h3 className="text-xl sm:text-2xl font-semibold text-gray-900">
                  {selectedPlayroom.name}
                </h3>
                <p className="text-sm sm:text-base text-gray-600">
                  {selectedPlayroom.address || selectedPlayroom.location}
                  {selectedPlayroom.address && selectedPlayroom.location && (
                    <span className="text-gray-500"> • {selectedPlayroom.location.replace(/, Montenegro$/, "").trim()}</span>
                  )}
                </p>
                {selectedPlayroom.description && (
                  <p className="text-sm text-gray-700 mt-2">
                    {selectedPlayroom.description}
                  </p>
                )}
              </div>

              {/* Host Info */}
              <div className="border-t border-gray-200 pt-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-2">{t("playroom.host")}</h4>
                <p className="text-sm text-gray-600">
                  {t("auth.name")}: {selectedPlayroom.host_name || 'N/A'}
                </p>
                <p className="text-sm text-gray-600">
                  {t("auth.email")}: {selectedPlayroom.host_email || 'N/A'}
                </p>
              </div>

              {/* Amenities */}
              {(() => {
                let amenities = [];
                if (typeof selectedPlayroom.amenities === 'string') {
                  try {
                    amenities = JSON.parse(selectedPlayroom.amenities);
                  } catch (e) {
                    amenities = [];
                  }
                } else if (Array.isArray(selectedPlayroom.amenities)) {
                  amenities = selectedPlayroom.amenities;
                }

                return amenities.length > 0 ? (
                  <div className="border-t border-gray-200 pt-4">
                    <h4 className="text-sm font-semibold text-gray-900 mb-2">{t("playroom.amenities")}</h4>
                    <div className="flex flex-wrap gap-2">
                      {amenities.map((amenity, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs"
                        >
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null;
              })()}

              {/* Additional Info */}
              <div className="border-t border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {selectedPlayroom.price && (
                  <div>
                    <p className="text-xs text-gray-500">{t("common.labels.price")}</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {selectedPlayroom.price} RSD
                    </p>
                  </div>
                )}
                {selectedPlayroom.capacity && (
                  <div>
                    <p className="text-xs text-gray-500">{t("common.labels.capacity")}</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {selectedPlayroom.capacity} osoba
                    </p>
                  </div>
                )}
                {selectedPlayroom.age_range && (
                  <div>
                    <p className="text-xs text-gray-500">{t("common.labels.ageRange")}</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {selectedPlayroom.age_range}
                    </p>
                  </div>
                )}
                {selectedPlayroom.phone && (
                  <div>
                    <p className="text-xs text-gray-500">{t("playroom.phone")}</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {selectedPlayroom.phone}
                    </p>
                  </div>
                )}
                {selectedPlayroom.status && (
                  <div>
                    <p className="text-xs text-gray-500">{t("playroom.status")}</p>
                    <p className="text-sm font-semibold text-gray-900 capitalize">
                      {selectedPlayroom.status}
                    </p>
                  </div>
                )}
                {selectedPlayroom.created_at && (
                  <div>
                    <p className="text-xs text-gray-500">{t("playroom.createdAt")}</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {new Date(selectedPlayroom.created_at).toLocaleDateString('sr-RS')}
                    </p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="border-t border-gray-200 pt-4 flex flex-wrap gap-3">
                {selectedPlayroom.status === 'approved' && (
                  <button
                    onClick={() => {
                      const slug = selectedPlayroom.slug || (selectedPlayroom.name ? generateSlug(selectedPlayroom.name) : '');
                      if (!slug) return;
                      window.open(`/igraonica/${slug}`, '_blank');
                    }}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-[#357AFF] text-white rounded-[0.4rem] text-sm font-medium hover:bg-[#2a62cc] transition-colors"
                  >
                    <Eye size={16} />
                    <span>Pregled Stranice</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    updatePlayroomStatus(selectedPlayroom.id, 'approved');
                    setSelectedPlayroom(null);
                  }}
                  disabled={updatingId === selectedPlayroom.id}
                  className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-[0.4rem] text-sm font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {updatingId === selectedPlayroom.id ? (
                    <Loader2 className="animate-spin" size={16} />
                  ) : (
                    <Check size={16} />
                  )}
                  <span>{t("admin.approve")}</span>
                </button>
                <button
                  onClick={() => {
                    updatePlayroomStatus(selectedPlayroom.id, 'rejected');
                    setSelectedPlayroom(null);
                  }}
                  disabled={updatingId === selectedPlayroom.id}
                  className="flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-[0.4rem] text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {updatingId === selectedPlayroom.id ? (
                    <Loader2 className="animate-spin" size={16} />
                  ) : (
                    <X size={16} />
                  )}
                  <span>{t("admin.reject")}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
