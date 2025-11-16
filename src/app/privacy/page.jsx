"use client";

import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useTranslation } from "@/i18n/useTranslation";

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
                {t("privacy.dataStorage.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("privacy.dataStorage.content")}
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>{t("privacy.dataStorage.item1")}</li>
                <li>{t("privacy.dataStorage.item2")}</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("privacy.dataUse.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("privacy.dataUse.content")}
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>{t("privacy.dataUse.item1")}</li>
                <li>{t("privacy.dataUse.item2")}</li>
                <li>{t("privacy.dataUse.item3")}</li>
                <li>{t("privacy.dataUse.item4")}</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("privacy.dataSharing.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("privacy.dataSharing.content")}
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>{t("privacy.dataSharing.item1")}</li>
                <li>{t("privacy.dataSharing.item2")}</li>
                <li>{t("privacy.dataSharing.item3")}</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("privacy.userRights.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("privacy.userRights.content")}
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>{t("privacy.userRights.item1")}</li>
                <li>{t("privacy.userRights.item2")}</li>
                <li>{t("privacy.userRights.item3")}</li>
                <li>{t("privacy.userRights.item4")}</li>
                <li>{t("privacy.userRights.item5")}</li>
                <li>{t("privacy.userRights.item6")}</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("privacy.security.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("privacy.security.content")}
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>{t("privacy.security.item1")}</li>
                <li>{t("privacy.security.item2")}</li>
                <li>{t("privacy.security.item3")}</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("privacy.changes.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("privacy.changes.content")}
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("privacy.contact.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("privacy.contact.content")}
              </p>
              <p className="text-gray-700 leading-relaxed mb-2">
                {t("privacy.contact.email")}
              </p>
              <p className="text-gray-700 leading-relaxed">
                {t("privacy.contact.note")}
              </p>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
