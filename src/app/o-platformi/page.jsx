"use client";

import React, { useEffect } from "react";
import { useNavigate } from "react-router";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useTranslation } from "@/i18n/useTranslation";

// Server-side meta function - executed on server before rendering
// This ensures meta tags are in the initial HTML for optimal SEO
export const meta = () => {
  const baseUrl = "https://igraonice.me";
  return [
    { title: "Platforma igraonice - igraonice.me" },
    { name: "description", content: "igraonice.me okuplja podatke o dječijim igraonicama u Crnoj Gori na jednom mjestu: lokacija, kontakt, sadržaji, radno vrijeme i recenzije, kako bi roditelji mogli da uporede ponudu i izaberu." },
    { name: "keywords", content: "o nama, igraonice.me, misija, Crna Gora, dječije igraonice" },
    { rel: "canonical", href: `${baseUrl}/o-platfromi` },
    
    // Open Graph
    { property: "og:title", content: "O nama - igraonice.me" },
    { property: "og:description", content: "igraonice.me okuplja podatke o dječijim igraonicama u Crnoj Gori na jednom mjestu: lokacija, kontakt, sadržaji, radno vrijeme i recenzije." },
    { property: "og:url", content: `${baseUrl}/o-nama` },
    { property: "og:type", content: "website" },
    { property: "og:image", content: `${baseUrl}/og-image.jpg` },
    { property: "og:site_name", content: "igraonice.me" },
    
    // Twitter Card
    { name: "twitter:title", content: "O nama - igraonice.me" },
    { name: "twitter:description", content: "igraonice.me okuplja podatke o dječijim igraonicama u Crnoj Gori na jednom mjestu: lokacija, kontakt, sadržaji, radno vrijeme i recenzije." },
    { name: "twitter:card", content: "summary_large_image" },
  ];
};

export default function AboutPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  // Client-side fallback for development mode (when SSR might not work)
  // In production, meta function handles this server-side
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const title = `${t("about.title")} - igraonice.me`;
      const description = t("about.metaDescription");
      const baseUrl = "https://igraonice.me";
      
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
      updateOGTag('og:url', `${baseUrl}/o-platformi`);
      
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
  }, [t]);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <div className="flex-1">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <h1 className="text-4xl font-semibold text-gray-900 mb-8">
            {t("about.title")}
          </h1>
          
          <div className="prose prose-lg max-w-none">
            <section className="mb-8">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">
                {t("about.headline")}
              </h2>
            </section>

            <section className="mb-8">
              <p className="text-gray-700 leading-relaxed text-lg mb-6">
                {t("about.intro")}
              </p>
            </section>

            <section className="mb-8">
              <p className="text-gray-700 leading-relaxed text-lg mb-6">
                <strong>{t("about.paragraph1.brand")}</strong> {t("about.solution")}
              </p>
            </section>

            <section className="mb-8">
              <p className="text-gray-700 leading-relaxed text-lg mb-6">
                {t("about.benefit")}
              </p>
            </section>

            <section className="mb-8 flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => navigate("/dodaj-igraonicu")}
                className="bg-[#FF5A5F] text-white px-6 py-3 rounded-lg font-medium hover:bg-[#E74C3C] transition-colors"
              >
                {t("host.title")}
              </button>
              <button
                onClick={() => navigate("/")}
                className="bg-white border-2 border-[#FF5A5F] text-[#FF5A5F] px-6 py-3 rounded-lg font-medium hover:bg-[#FF5A5F]/5 transition-colors"
              >
                {t("about.viewAll")}
              </button>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

