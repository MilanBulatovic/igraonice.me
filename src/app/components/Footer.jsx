"use client";

import React, { useState } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "@/i18n/useTranslation";
import AccessibilityWidget from "./AccessibilityWidget";

export default function Footer() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [phoneRevealed, setPhoneRevealed] = useState(false);

  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 pt-12 pb-6 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Prva kolona - Logo */}
          <div>
            <a
              href="/"
              className="inline-block hover:opacity-80 transition-opacity mb-4"
            >
              <img 
                src="/images/logo1.svg" 
                alt="igraonice.me logo" 
                className="h-[1.5rem] md:h-[2rem] w-auto"
              />
            </a>
            {/* App Store and Google Play Store Links */}
            {/* <div>
              <h3 className="font-semibold text-gray-900 mb-2">{t("footer.downloadApp")}</h3>
              <div className="flex flex-row gap-3">
                <a
                  href="https://apps.apple.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block hover:opacity-80 transition-opacity"
                  aria-label="Download on App Store"
                >
                  <img 
                    src="/images/apple.svg" 
                    alt="Download on App Store" 
                    className="h-12"
                  />
                </a>
                <a
                  href="https://play.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block hover:opacity-80 transition-opacity flex items-center"
                  aria-label="Get it on Google Play"
                >
                  <img 
                    src="/images/playstore.png" 
                    alt="Get it on Google Play"
                    width={100}


                  />
                </a>
              </div>
            </div> */}
          </div>

          {/* Druga kolona - Linkovi */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">{t("footer.links")}</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <button
                  onClick={() => navigate("/o-nama")}
                  className="hover:text-gray-900 text-left"
                >
                  {t("footer.about")}
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/kontakt")}
                  className="hover:text-gray-900 text-left"
                >
                  {t("footer.contact")}
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/vijesti")}
                  className="hover:text-gray-900 text-left"
                >
                  {t("footer.newsroom")}
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/faq")}
                  className="hover:text-gray-900 text-left"
                >
                  {t("footer.faq")}
                </button>
              </li>
            </ul>
          </div>

          {/* Treća kolona - Hosting */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">{t("footer.hosting")}</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <button
                  onClick={() => navigate("/dodaj-igraonicu")}
                  className="hover:text-gray-900 text-left"
                >
                  {t("footer.hostYourSpace")}
                </button>
              </li>
              <li>
                <a 
                  href={`mailto:${t("footer.email")}?subject=${t("footer.contactForCooperation")}`}
                  className="hover:text-gray-900"
                >
                  {t("footer.contactForCooperation")}
                </a>
              </li>
              <li>
                <a 
                  href={`mailto:${t("footer.email")}?subject=${encodeURIComponent("Izrada web i mobilnih aplikacija")}`}
                  className="hover:text-gray-900"
                >
                  {t("footer.webAndMobileApps")}
                </a>
              </li>
            </ul>
          </div>

          {/* Četvrta kolona - Kontakt */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">{t("footer.contact")}</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <a href={`mailto:${t("footer.email")}`} className="hover:text-gray-900">
                  {t("footer.email")}
                </a>
              </li>
              <li>
                {phoneRevealed ? (
                  <a href={`tel:${t("footer.phone")}`} className="hover:text-gray-900">
                    {t("footer.phone")}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPhoneRevealed(true)}
                    className="hover:text-gray-900 text-left"
                    aria-label={`${t("footer.revealPhone")}: ${t("footer.phoneMasked")}`}
                  >
                    {t("footer.phoneMasked")}
                  </button>
                )}
              </li>
              <li className="text-gray-600">
                {t("footer.address")}
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-200 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-sm text-gray-600">
              <span>© {new Date().getFullYear()} igraonice.me</span>
              <span className="mx-2">·</span>
              <a href="/privacy" className="hover:text-gray-900 hover:underline">
                {t("sitemap.privacy")}
              </a>
              <span className="mx-2">·</span>
              <a href="/terms" className="hover:text-gray-900 hover:underline">
                {t("sitemap.terms")}
              </a>
              <span className="mx-2">·</span>
              <a 
                href="https://developers.google.com/maps/terms" 
                target="_blank" 
                rel="noopener noreferrer"
                className="hover:text-gray-900 hover:underline"
              >
                Google Maps Terms
              </a>
            </div>
            <div className="text-xs text-gray-600 mt-4 md:mt-0 flex items-center gap-1.5">
              <span>by</span>
              <img 
                src="/images/Kinoqi.svg" 
                alt="kinoqi logo" 
                className="h-3 w-auto"
              />
               {/* <span className="sixtyfour-convergence">kinoqi</span> */}
            </div>
          </div>
        </div>
      </div>
      {/* <AccessibilityWidget /> */}
    </footer>
  );
}

