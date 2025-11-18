"use client";

import React, { useEffect } from "react";
import { Link } from "react-router";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useTranslation } from "@/i18n/useTranslation";

// Server-side meta function - executed on server before rendering
export const meta = () => {
  const baseUrl = "https://igraonice.me";
  return [
    { title: "Vijesti - igraonice.me" },
    { name: "description", content: "Pratite najnovije vijesti i obavještenja o dječijim igraonicama u Crnoj Gori." },
    { name: "keywords", content: "vijesti, obavještenja, igraonice, Crna Gora, novosti" },
    { rel: "canonical", href: `${baseUrl}/vijesti` },
    
    // Open Graph
    { property: "og:title", content: "Vijesti - igraonice.me" },
    { property: "og:description", content: "Pratite najnovije vijesti i obavještenja o dječijim igraonicama u Crnoj Gori." },
    { property: "og:url", content: `${baseUrl}/vijesti` },
    { property: "og:type", content: "website" },
    { property: "og:image", content: `${baseUrl}/og-image.jpg` },
    { property: "og:site_name", content: "igraonice.me" },
    
    // Twitter Card
    { name: "twitter:title", content: "Vijesti - igraonice.me" },
    { name: "twitter:description", content: "Pratite najnovije vijesti i obavještenja o dječijim igraonicama u Crnoj Gori." },
    { name: "twitter:card", content: "summary_large_image" },
  ];
};

export default function NewsPage() {
  const { t } = useTranslation();

  // Client-side fallback for development mode
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const title = "Vijesti - igraonice.me";
      const description = "Pratite najnovije vijesti i obavještenja o dječijim igraonicama u Crnoj Gori.";
      const baseUrl = "https://igraonice.me";
      
      if (document.title !== title) {
        document.title = title;
      }
      
      let metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && metaDesc.getAttribute('content') !== description) {
        metaDesc.setAttribute('content', description);
      }
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        <div className="max-w-4xl mx-auto px-6 py-16">
          <div className="text-center">
            <h1 className="text-4xl font-semibold text-gray-900 mb-6">
              {t("footer.newsroom")}
            </h1>
            
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 md:p-12 mt-8">
              <p className="text-lg text-gray-700 leading-relaxed">
                {t("footer.announcement")}
              </p>
              <p className="text-base text-gray-600 leading-relaxed mt-4">
                Za više informacija,{" "}
                <Link 
                  to="/kontakt" 
                  className="text-[#FF5A5F] hover:text-[#E74C3C] hover:underline transition-colors"
                >
                  kontaktirajte nas
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

