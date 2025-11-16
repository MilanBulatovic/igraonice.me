"use client";

import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useTranslation } from "@/i18n/useTranslation";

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
                {t("terms.account.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("terms.account.content")}
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>{t("terms.account.item1")}</li>
                <li>{t("terms.account.item2")}</li>
                <li>{t("terms.account.item3")}</li>
                <li>{t("terms.account.item4")}</li>
                <li>{t("terms.account.item5")}</li>
              </ul>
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
                <li>{t("terms.useOfService.item4")}</li>
                <li>{t("terms.useOfService.item5")}</li>
                <li>{t("terms.useOfService.item6")}</li>
                <li>{t("terms.useOfService.item7")}</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("terms.hosting.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("terms.hosting.content")}
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>{t("terms.hosting.item1")}</li>
                <li>{t("terms.hosting.item2")}</li>
                <li>{t("terms.hosting.item3")}</li>
                <li>{t("terms.hosting.item4")}</li>
                <li>{t("terms.hosting.item5")}</li>
                <li>{t("terms.hosting.item6")}</li>
                <li>{t("terms.hosting.item7")}</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("terms.content.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("terms.content.content")}
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>{t("terms.content.item1")}</li>
                <li>{t("terms.content.item2")}</li>
                <li>{t("terms.content.item3")}</li>
                <li>{t("terms.content.item4")}</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("terms.intellectualProperty.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("terms.intellectualProperty.content")}
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("terms.liability.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("terms.liability.content")}
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>{t("terms.liability.item1")}</li>
                <li>{t("terms.liability.item2")}</li>
                <li>{t("terms.liability.item3")}</li>
                <li>{t("terms.liability.item4")}</li>
                <li>{t("terms.liability.item5")}</li>
              </ul>
              <p className="text-gray-700 leading-relaxed mt-4 italic">
                {t("terms.liability.note")}
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("terms.moderation.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("terms.moderation.content")}
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>{t("terms.moderation.item1")}</li>
                <li>{t("terms.moderation.item2")}</li>
                <li>{t("terms.moderation.item3")}</li>
                <li>{t("terms.moderation.item4")}</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("terms.changes.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("terms.changes.content")}
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("terms.termination.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("terms.termination.content")}
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                {t("terms.contact.title")}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t("terms.contact.content")}
              </p>
              <p className="text-gray-700 leading-relaxed">
                {t("terms.contact.email")}
              </p>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
