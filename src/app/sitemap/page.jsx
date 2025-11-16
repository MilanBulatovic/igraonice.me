"use client";

import React from "react";
import { useNavigate } from "react-router";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useTranslation } from "@/i18n/useTranslation";

export default function SitemapPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const links = [
    {
      category: t("sitemap.mainPages"),
      items: [
        { label: t("navigation.home"), path: "/" },
        { label: t("navigation.host"), path: "/dodaj-igraonicu" },
        { label: t("navigation.favorites"), path: "/account/favorites" },
        { label: t("navigation.profile"), path: "/account/profile" },
      ],
    },
    {
      category: t("sitemap.account"),
      items: [
        { label: t("navigation.signIn"), path: "/account/signin" },
        { label: t("navigation.signUp"), path: "/account/signup" },
        { label: t("navigation.profile"), path: "/account/profile" },
        { label: t("navigation.favorites"), path: "/account/favorites" },
      ],
    },
    {
      category: t("sitemap.legal"),
      items: [
        { label: t("footer.about"), path: "/o-nama" },
        { label: t("sitemap.privacy"), path: "/privacy" },
        { label: t("sitemap.terms"), path: "/terms" },
        { label: t("sitemap.sitemap"), path: "/sitemap" },
      ],
    },
    {
      category: t("sitemap.support"),
      items: [
        { label: t("footer.helpCenter"), path: "#" },
        { label: t("footer.safetyInfo"), path: "#" },
        { label: t("footer.contactForListing"), path: "#" },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <div className="flex-1">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <h1 className="text-4xl font-semibold text-gray-900 mb-8">
            {t("sitemap.title")}
          </h1>
          
          <div className="space-y-8">
            {links.map((section, index) => (
              <div key={index}>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  {section.category}
                </h2>
                <ul className="space-y-2">
                  {section.items.map((item, itemIndex) => (
                    <li key={itemIndex}>
                      <button
                        onClick={() => {
                          if (item.path.startsWith("#")) {
                            return;
                          }
                          navigate(item.path);
                        }}
                        className="text-[#FF5A5F] hover:text-[#E74C3C] hover:underline transition-colors text-lg"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

