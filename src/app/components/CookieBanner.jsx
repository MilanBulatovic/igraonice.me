"use client";

import React, { useState, useEffect } from "react";
import { useTranslation } from "@/i18n/useTranslation";
import { X } from "lucide-react";

const COOKIE_CONSENT_KEY = "cookie_consent";

export default function CookieBanner() {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    // Provjeri da li korisnik već ima sačuvan izbor
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
    
    // Ako nema izbora, prikaži banner
    if (!consent) {
      // Dodaj malu animaciju delay za bolji UX
      setTimeout(() => {
        setIsVisible(true);
        setTimeout(() => setIsAnimating(true), 100);
      }, 500);
    }
  }, []);

  const handleAccept = () => {
    // Sačuvaj izbor korisnika
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({
      accepted: true,
      timestamp: new Date().toISOString()
    }));
    
    // Sakrij banner sa animacijom
    setIsAnimating(false);
    setTimeout(() => setIsVisible(false), 300);
    
    // Ovdje možete dodati logiku za uključivanje analytics cookies-a
    // Na primjer: enableGoogleAnalytics();
  };

  const handleReject = () => {
    // Sačuvaj izbor korisnika
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({
      accepted: false,
      timestamp: new Date().toISOString()
    }));
    
    // Sakrij banner sa animacijom
    setIsAnimating(false);
    setTimeout(() => setIsVisible(false), 300);
    
    // Ovdje možete dodati logiku za onemogućavanje analytics cookies-a
    // Na primjer: disableGoogleAnalytics();
  };

  // Ne prikazuj banner ako korisnik već ima izbor
  if (!isVisible) {
    return null;
  }

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-50 transition-all duration-300 ease-in-out ${
        isAnimating ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 pb-4 sm:px-6 sm:pb-6">
        <div className="bg-white rounded-[28px] shadow-lg border border-gray-200 p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            {/* Tekst i informacije */}
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {t("cookies.title")}
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {t("cookies.description")}
              </p>
              <div className="mt-3 text-xs text-gray-500">
                <a
                  href="/privacy"
                  className="text-[#FF5A5F] hover:underline"
                >
                  {t("cookies.learnMore")}
                </a>
              </div>
            </div>

            {/* Dugmad */}
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <button
                onClick={handleReject}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:ring-offset-2"
              >
                {t("cookies.reject")}
              </button>
              <button
                onClick={handleAccept}
                className="px-4 py-2 text-sm font-medium text-white bg-[#FF5A5F] rounded-lg hover:bg-[#E74C3C] transition-colors focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] focus:ring-offset-2"
              >
                {t("cookies.accept")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper funkcija za provjeru da li je korisnik prihvatio cookies
export function hasCookieConsent() {
  if (typeof window === "undefined") return false;
  
  try {
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!consent) return false;
    
    const parsed = JSON.parse(consent);
    return parsed.accepted === true;
  } catch (error) {
    return false;
  }
}

// Helper funkcija za provjeru da li korisnik ima sačuvan izbor (bilo prihvatio ili odbio)
export function hasCookieConsentChoice() {
  if (typeof window === "undefined") return false;
  
  try {
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
    return consent !== null;
  } catch (error) {
    return false;
  }
}

