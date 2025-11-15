"use client";

import React from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "@/i18n/useTranslation";

export default function Footer() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">{t("footer.support")}</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <a href="#" className="hover:text-gray-900">
                  {t("footer.helpCenter")}
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gray-900">
                  {t("footer.safetyInfo")}
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gray-900">
                  {t("footer.cancellationOptions")}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">{t("footer.community")}</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <a href="#" className="hover:text-gray-900">
                  Playbnb.org
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gray-900">
                  {t("footer.hostingResources")}
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gray-900">
                  {t("footer.communityForum")}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">{t("footer.hosting")}</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <button
                  onClick={() => navigate("/host")}
                  className="hover:text-gray-900"
                >
                  {t("footer.hostYourSpace")}
                </button>
              </li>
              <li>
                <a 
                  href="mailto:info@playbnb.com?subject=Zahtjev za prikaz playroom-a na sajtu" 
                  className="hover:text-gray-900 font-medium text-[#FF5A5F]"
                >
                  {t("footer.contactForListing")}
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gray-900">
                  {t("footer.resourceCenter")}
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gray-900">
                  {t("footer.communityForum")}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">igraonice.me</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <button
                  onClick={() => navigate("/about")}
                  className="hover:text-gray-900 text-left"
                >
                  {t("footer.about")}
                </button>
              </li>
              <li>
                <a href="#" className="hover:text-gray-900">
                  {t("footer.newsroom")}
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gray-900">
                  {t("footer.newFeatures")}
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gray-900">
                  {t("footer.careers")}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-200 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-sm text-gray-600">
              <span>© 2024 igraonice.me</span>
              <span className="mx-2">·</span>
              <button
                onClick={() => navigate("/about")}
                className="hover:text-gray-900 hover:underline"
              >
                {t("footer.about")}
              </button>
              <span className="mx-2">·</span>
              <a href="/privacy" className="hover:text-gray-900 hover:underline">
                {t("sitemap.privacy")}
              </a>
              <span className="mx-2">·</span>
              <a href="/terms" className="hover:text-gray-900 hover:underline">
                {t("sitemap.terms")}
              </a>
              <span className="mx-2">·</span>
              <a href="/sitemap" className="hover:text-gray-900 hover:underline">
                {t("sitemap.sitemap")}
              </a>
            </div>
            <div className="flex items-center space-x-4 mt-4 md:mt-0">
              <button className="text-sm text-gray-600 hover:text-gray-900">
                English (US)
              </button>
              <button className="text-sm text-gray-600 hover:text-gray-900">
                $ USD
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

