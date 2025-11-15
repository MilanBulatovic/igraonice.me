"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router";
import { Check, X, Eye, Loader2 } from "lucide-react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import useUser from "@/utils/useUser";
import { showSuccessToast, showErrorToast } from "@/utils/toast.jsx";
import { getOptimizedImageUrl } from "@/utils/imageOptimization";

export default function AdminPage() {
  const navigate = useNavigate();
  const { user, loading: userLoading } = useUser();
  const [pendingPlayrooms, setPendingPlayrooms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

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
      const response = await fetch("/api/admin/pending-playrooms");
      
      if (!response.ok) {
        if (response.status === 403) {
          showErrorToast("Nemate pristup admin panelu");
          navigate("/");
          return;
        }
        throw new Error("Failed to fetch pending playrooms");
      }

      const data = await response.json();
      setPendingPlayrooms(data.playrooms || []);
    } catch (error) {
      console.error("Error fetching pending playrooms:", error);
      showErrorToast("Greška pri učitavanju pending playrooms");
    } finally {
      setIsLoading(false);
    }
  }, [navigate]);

  // Fetch playrooms when user is admin
  useEffect(() => {
    if (user?.isAdmin && !userLoading) {
      fetchPendingPlayrooms();
    }
  }, [user?.isAdmin, userLoading, fetchPendingPlayrooms]);

  const updatePlayroomStatus = async (playroomId, status) => {
    try {
      setUpdatingId(playroomId);
      
      const response = await fetch(`/api/playrooms/${playroomId}/status`, {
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

      showSuccessToast(`Playroom ${status === 'approved' ? 'odobren' : status === 'rejected' ? 'odbijen' : 'postavljen na čekanje'}`);
      
      // Refresh playrooms list
      fetchPendingPlayrooms();
    } catch (error) {
      console.error("Error updating playroom status:", error);
      showErrorToast(error.message || "Greška pri ažuriranju statusa");
    } finally {
      setUpdatingId(null);
    }
  };

  const viewPlayroom = (id) => {
    window.open(`/playroom/${id}`, '_blank');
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
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-1">
            Admin Panel
          </h1>
          <p className="text-xs sm:text-sm text-gray-600">
            Odobravanje i upravljanje pending playrooms
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <Loader2 className="animate-spin text-[#357AFF]" size={32} />
          </div>
        ) : pendingPlayrooms.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 text-center">
            <p className="text-gray-600 text-xs sm:text-sm">Nema pending playrooms za pregled.</p>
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
                  className="bg-white rounded-lg border border-gray-200 p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4"
                >
                  {/* Image */}
                  <div className="sm:col-span-2">
                    <img
                      src={firstImage}
                      alt={playroom.name}
                      className="w-full h-32 sm:h-24 object-cover rounded-lg"
                    />
                  </div>

                  {/* Details */}
                  <div className="sm:col-span-6 space-y-1">
                    <h3 className="text-sm sm:text-base font-semibold text-gray-900">
                      {playroom.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600">
                      {playroom.address || playroom.location}
                    </p>
                    <p className="text-xs text-gray-500">
                      Host: {playroom.host_name || playroom.host_email || 'Unknown'}
                    </p>
                    {amenities.length > 0 && (
                      <p className="text-xs text-gray-500">
                        Amenities: {amenities.slice(0, 3).join(', ')}
                        {amenities.length > 3 && ` +${amenities.length - 3}`}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="sm:col-span-4 flex flex-row flex-wrap gap-2 sm:justify-end items-center">
                    <button
                      onClick={() => viewPlayroom(playroom.id)}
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
                      <span>Odobri</span>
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
                      <span>Odbij</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
