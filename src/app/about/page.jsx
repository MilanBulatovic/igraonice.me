"use client";

import React from "react";
import { useNavigate } from "react-router";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useTranslation } from "@/i18n/useTranslation";

export const meta = () => {
  const baseUrl = "https://igraonice.me";
  return [
    { title: "O nama - igraonice.me" },
    { name: "description", content: "Saznajte više o igraonice.me - vašoj destinaciji za pronalaženje dječijih igraonica u Crnoj Gori. Naša misija je da roditeljima i djeci olakšamo pronalazak idealnog mjesta za igru i zabavu." },
    { name: "keywords", content: "o nama, igraonice.me, misija, Crna Gora, dječije igraonice" },
    { rel: "canonical", href: `${baseUrl}/about` },
    
    // Open Graph
    { property: "og:title", content: "O nama - igraonice.me" },
    { property: "og:description", content: "Saznajte više o igraonice.me - vašoj destinaciji za pronalaženje dječijih igraonica u Crnoj Gori." },
    { property: "og:url", content: `${baseUrl}/about` },
    { property: "og:type", content: "website" },
    
    // Twitter Card
    { name: "twitter:title", content: "O nama - igraonice.me" },
    { name: "twitter:description", content: "Saznajte više o igraonice.me - vašoj destinaciji za pronalaženje dječijih igraonica u Crnoj Gori." },
  ];
};

export default function AboutPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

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
                {t("about.subtitle")}
              </h2>
            </section>

            <section className="mb-8">
              <p className="text-gray-700 leading-relaxed text-lg mb-4">
                {t("about.paragraph1.part1")}
              </p>
              <p className="text-gray-900 leading-relaxed text-xl font-semibold mb-4">
                {t("about.paragraph1.brand")}
              </p>
            </section>

            <section className="mb-8">
              <p className="text-gray-700 leading-relaxed text-lg mb-4">
                {t("about.paragraph2.content")}
              </p>
            </section>

            <section className="mb-8">
              <p className="text-gray-700 leading-relaxed text-lg mb-4">
                {t("about.paragraph3.part1")}
              </p>
              <p className="text-gray-900 leading-relaxed text-xl font-semibold mb-4">
                {t("about.paragraph3.brand")}
              </p>
            </section>

            <section className="mb-8 flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => navigate("/")}
                className="bg-[#FF5A5F] text-white px-6 py-3 rounded-lg font-medium hover:bg-[#E74C3C] transition-colors"
              >
                {t("about.cta.viewList")}
              </button>
              <button
                onClick={() => navigate("/")}
                className="bg-white border-2 border-[#FF5A5F] text-[#FF5A5F] px-6 py-3 rounded-lg font-medium hover:bg-[#FF5A5F]/5 transition-colors"
              >
                {t("about.cta.findNearest")}
              </button>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

