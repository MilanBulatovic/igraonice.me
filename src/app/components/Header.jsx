"use client";

import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router";
import { Store } from "lucide-react";
import useUser from "@/utils/useUser";
import { clearFavoritesCache } from "@/utils/favoritesCache";
import { logout } from "@/utils/auth";
import { clearUserData } from "@/utils/userStorage";
import { useTranslation } from "@/i18n/useTranslation";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Header({ showSearch = false, searchTerm = "", onSearchChange = () => {}, selectedCity = "all", onCityChange = () => {}, selectedNeighborhood = "all", onNeighborhoodChange = () => {} }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading } = useUser();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { t } = useTranslation();
  
  // Check if user is on /dodaj-igraonicu page
  const isOnHostPage = location.pathname === "/dodaj-igraonicu";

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

  // Get neighborhoods for selected city
  // Remove ", Montenegro" from selectedCity to match neighborhoodsByCity keys
  const cityKey = selectedCity && selectedCity !== "all" 
    ? selectedCity.replace(/, Montenegro$/, "")
    : null;
  const availableNeighborhoods = cityKey
    ? neighborhoodsByCity[cityKey] || ["all"]
    : ["all"];

  const handleSignOut = async () => {
    try {
      setShowUserMenu(false);
      
      // Clear favorites cache
      if (user?.id) {
        clearFavoritesCache(user.id);
      }
      
      // Logout (clears token and user data)
      logout();
      
      // Redirect to home
      window.location.href = "/";
    } catch (error) {
      console.error("Error signing out:", error);
      // Clear everything even if logout fails
      logout();
      window.location.href = "/";
    }
  };

  const getUserInitials = () => {
    if (user?.name) {
      return user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    if (user?.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <a
              href="/"
              className="text-2xl font-semibold text-[#FF5A5F] hover:opacity-80 transition-opacity"
            >
              igraonice.me
            </a>
          </div>

          {/* Search Bar - Desktop - Hidden, moved to Filter Bar */}
          {false && showSearch && (
            <div className="hidden md:flex items-center border border-gray-300 rounded-full shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center px-6 py-3 border-r border-gray-300">
                <input
                  type="text"
                  placeholder={t("common.labels.search")}
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="text-sm font-medium focus:outline-none bg-transparent min-w-[100px]"
                />
              </div>
              <div className="px-6 py-3 border-r border-gray-300">
                <select
                  value={selectedCity}
                  onChange={(e) => {
                    onCityChange(e.target.value);
                    // Reset neighborhood when city changes
                    onNeighborhoodChange("all");
                  }}
                  className="text-sm font-medium focus:outline-none bg-transparent"
                >
                  {cities.map((city) => (
                    <option key={city} value={city === "all" ? "all" : `${city}, Montenegro`}>
                      {city === "all" ? t("common.labels.anyCity") : city}
                    </option>
                  ))}
                </select>
              </div>
              <div className="px-6 py-3">
                <select
                  value={selectedNeighborhood}
                  onChange={(e) => onNeighborhoodChange(e.target.value)}
                  disabled={!selectedCity || selectedCity === "all"}
                  className="text-sm font-medium focus:outline-none bg-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="all">{t("common.labels.anyNeighborhood")}</option>
                  {availableNeighborhoods.filter(n => n !== "all").map((neighborhood) => (
                    <option key={neighborhood} value={neighborhood}>
                      {neighborhood}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}


          <div className="flex items-center space-x-4">
            <LanguageSwitcher />
            {!loading && (
              <>
                {user ? (
                  <>
                    {!isOnHostPage && (
                      <button
                        onClick={() => navigate("/dodaj-igraonicu")}
                        className="hidden md:flex items-center space-x-2 text-sm font-semibold text-white bg-[#FF5A5F] hover:bg-[#E74C3C] px-5 py-2.5 rounded-[0.4rem] transition-all"
                      >
                        <Store size={18} />
                        <span>{t("navigation.host")}</span>
                      </button>
                    )}
                    <div className="relative">
                      <button
                        onClick={() => setShowUserMenu(!showUserMenu)}
                        className="flex items-center space-x-2 rounded-[0.4rem] hover:bg-gray-50 transition-colors border border-gray-300 hover:shadow-md"
                      >
                        {user?.image && user.image.trim() !== '' ? (
                          <img
                            key={`${user.id}-${user.image.substring(0, 50)}`}
                            src={user.image}
                            alt={user.name || user.email}
                            className="w-8 h-8 rounded-lg object-cover"
                            onError={(e) => {
                              // Fallback to initials if image fails to load
                              e.target.style.display = 'none';
                              const parent = e.target.parentElement;
                              if (parent && !parent.querySelector('.avatar-fallback')) {
                                const fallback = document.createElement('div');
                                fallback.className = 'avatar-fallback w-8 h-8 bg-[#FF5A5F] rounded-lg flex items-center justify-center text-white text-sm font-medium';
                                fallback.textContent = getUserInitials();
                                parent.appendChild(fallback);
                              }
                            }}
                          />
                        ) : (
                          <div className="w-8 h-8 bg-[#FF5A5F] rounded-lg flex items-center justify-center text-white text-sm font-medium">
                            {getUserInitials()}
                          </div>
                        )}
                      </button>

                    {showUserMenu && (
                      <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50">
                        <div className="px-4 py-3 border-b border-gray-200">
                          <p className="text-sm font-semibold text-gray-900">
                            {user.name || user.email || "User"}
                          </p>
                          {user.name && user.email && (
                            <p className="text-xs text-gray-500 mt-1">{user.email}</p>
                          )}
                        </div>
                        <div className="py-1">
                          <button
                            onClick={() => {
                              navigate("/dodaj-igraonicu");
                              setShowUserMenu(false);
                            }}
                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            {t("navigation.host")}
                          </button>
                          <button
                            onClick={() => {
                              navigate("/account/profile");
                              setShowUserMenu(false);
                            }}
                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            {t("navigation.profile")}
                          </button>
                          <button
                            onClick={() => {
                              navigate("/account/favorites");
                              setShowUserMenu(false);
                            }}
                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            {t("navigation.favorites")}
                          </button>
                          {/* Admin Panel - only show if user is admin */}
                          {user?.isAdmin && (
                            <button
                              onClick={() => {
                                navigate("/account/admin");
                                setShowUserMenu(false);
                              }}
                              className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                            >
                              {t("navigation.admin")}
                            </button>
                          )}
                        </div>
                        <div className="border-t border-gray-200 pt-1">
                          <button
                            onClick={handleSignOut}
                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            {t("navigation.signOut")}
                          </button>
                        </div>
                      </div>
                    )}
                    </div>
                  </>
                ) : (
                        <>
                          <button
                            onClick={() => navigate("/account/signin?callbackUrl=/dodaj-igraonicu")}
                            className="hidden md:flex items-center space-x-2 text-sm font-semibold text-white bg-[#FF5A5F] hover:bg-[#E74C3C] px-5 py-2.5 rounded-[0.4rem] transition-all"
                          >
                            <Store size={18} />
                            <span>{t("navigation.host")}</span>
                          </button>
                          <button
                            onClick={() => navigate("/account/signin")}
                            className="text-sm font-medium text-white bg-[#FF5A5F] hover:bg-[#E74C3C] px-4 py-2 rounded-[0.4rem] transition-colors"
                          >
                            {t("navigation.signIn")}
                          </button>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Close menu when clicking outside */}
      {showUserMenu && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowUserMenu(false)}
        />
      )}
    </header>
  );
}

