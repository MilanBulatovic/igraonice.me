"use client";

import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useTranslation } from "@/i18n/useTranslation";
import { SEO_CONFIG } from "@/config/seo";

export const meta = () => {
  const baseUrl = SEO_CONFIG.baseUrl;
  return [
    { title: "Politika privatnosti - igraonice.me" },
    { name: "description", content: "Politika privatnosti igraonice.me - saznajte kako prikupljamo, koristimo i štitimo vaše lične podatke." },
    { name: "keywords", content: "politika privatnosti, zaštita podataka, GDPR, privatnost, igraonice.me" },
    { rel: "canonical", href: `${baseUrl}/privacy` },
    
    // Open Graph
    { property: "og:title", content: "Politika privatnosti - igraonice.me" },
    { property: "og:description", content: "Politika privatnosti igraonice.me - saznajte kako prikupljamo, koristimo i štitimo vaše lične podatke." },
    { property: "og:url", content: `${baseUrl}/privacy` },
    { property: "og:type", content: "website" },
    
    // Twitter Card
    { name: "twitter:title", content: "Politika privatnosti - igraonice.me" },
    { name: "twitter:description", content: "Politika privatnosti igraonice.me - saznajte kako prikupljamo, koristimo i štitimo vaše lične podatke." },
  ];
};

export default function PrivacyPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <div className="flex-1">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <h1 className="text-4xl font-semibold text-gray-900 mb-8">
            {t("privacy.title")}
          </h1>
          
          <div className="prose prose-lg max-w-none">
            <p className="text-gray-600 mb-6">
              {t("privacy.lastUpdated")}: {new Date().toLocaleDateString()}
            </p>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("privacy.introduction.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("privacy.introduction.content")}
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("privacy.dataCollection.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("privacy.dataCollection.content")}
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>{t("privacy.dataCollection.item1")}</li>
                <li>{t("privacy.dataCollection.item2")}</li>
                <li>{t("privacy.dataCollection.item3")}</li>
                <li>{t("privacy.dataCollection.item4")}</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("privacy.dataUse.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("privacy.dataUse.content")}
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("privacy.dataSharing.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("privacy.dataSharing.content")}
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("privacy.userRights.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("privacy.userRights.content")}
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("privacy.contact.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed">
                {t("privacy.contact.content")}
              </p>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

