"use client";

import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useTranslation } from "@/i18n/useTranslation";
import { SEO_CONFIG } from "@/config/seo";

export const meta = () => {
  const baseUrl = SEO_CONFIG.baseUrl;
  return [
    { title: "Uslovi korištenja - igraonice.me" },
    { name: "description", content: "Uslovi korištenja igraonice.me - pročitajte pravila i uslove za korištenje naše platforme za pronalaženje dječijih igraonica." },
    { name: "keywords", content: "uslovi korištenja, pravila, terms of service, igraonice.me" },
    { rel: "canonical", href: `${baseUrl}/terms` },
    
    // Open Graph
    { property: "og:title", content: "Uslovi korištenja - igraonice.me" },
    { property: "og:description", content: "Uslovi korištenja igraonice.me - pročitajte pravila i uslove za korištenje naše platforme." },
    { property: "og:url", content: `${baseUrl}/terms` },
    { property: "og:type", content: "website" },
    
    // Twitter Card
    { name: "twitter:title", content: "Uslovi korištenja - igraonice.me" },
    { name: "twitter:description", content: "Uslovi korištenja igraonice.me - pročitajte pravila i uslove za korištenje naše platforme." },
  ];
};

export default function TermsPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <div className="flex-1">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <h1 className="text-4xl font-semibold text-gray-900 mb-8">
            {t("terms.title")}
          </h1>
          
          <div className="prose prose-lg max-w-none">
            <p className="text-gray-600 mb-6">
              {t("terms.lastUpdated")}: {new Date().toLocaleDateString()}
            </p>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("terms.acceptance.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("terms.acceptance.content")}
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("terms.useOfService.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("terms.useOfService.content")}
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>{t("terms.useOfService.item1")}</li>
                <li>{t("terms.useOfService.item2")}</li>
                <li>{t("terms.useOfService.item3")}</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("terms.hosting.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("terms.hosting.content")}
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("terms.bookings.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("terms.bookings.content")}
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("terms.liability.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("terms.liability.content")}
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("terms.changes.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed">
                {t("terms.changes.content")}
              </p>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

