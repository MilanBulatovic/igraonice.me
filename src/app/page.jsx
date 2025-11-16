"use client";

import React, { useEffect } from "react";
import { Construction } from "lucide-react";
import PlayroomsPage, { meta as playroomsMeta } from "./PlayroomsPage";

// Server-side meta function - executed on server before rendering
export const meta = () => {
  // Check if production - use different meta for production vs development
  const isProduction = typeof import.meta !== 'undefined' && import.meta.env?.PROD;
  const baseUrl = "https://igraonice.me";
  
  if (isProduction) {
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
  
  // Development meta - use normal page meta
  return playroomsMeta ? playroomsMeta() : [
    { title: "igraonice.me - Pronađite dječije igraonice u Crnoj Gori" },
    { name: "description", content: "Pronađite sve dječije igraonice u Crnoj Gori na jednom mjestu." },
  ];
};

export default function Page() {
  // Check if production
  const isProduction = typeof import.meta !== 'undefined' && import.meta.env?.PROD;

  // Client-side fallback for development mode
  useEffect(() => {
    if (typeof document !== 'undefined' && isProduction) {
      const title = "U izradi - igraonice.me";
      const description = "Sajt je trenutno u izradi. Uskoro ćemo biti online!";
      const baseUrl = "https://igraonice.me";

      if (document.title !== title) {
        document.title = title;
      }

      let metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && metaDesc.getAttribute('content') !== description) {
        metaDesc.setAttribute('content', description);
      } else if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        metaDesc.setAttribute('content', description);
        document.head.appendChild(metaDesc);
      }

      let canonicalLink = document.querySelector('link[rel="canonical"]');
      if (canonicalLink && canonicalLink.getAttribute('href') !== baseUrl) {
        canonicalLink.setAttribute('href', baseUrl);
      } else if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.setAttribute('rel', 'canonical');
        canonicalLink.setAttribute('href', baseUrl);
        document.head.appendChild(canonicalLink);
      }
    }
  }, [isProduction]);

  // Show "U izradi" only in production
  if (isProduction) {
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

  // Development - show normal page
  return <PlayroomsPage />;
}
