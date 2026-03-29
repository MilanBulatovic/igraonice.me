"use client";

import React, { useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useTranslation } from "@/i18n/useTranslation";
import { ChevronDown, ChevronUp } from "lucide-react";

export default function FAQPage() {
  const { t } = useTranslation();
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      question: t("faq.howToFind.question"),
      answer: t("faq.howToFind.answer"),
    },
    {
      question: t("faq.howToAdd.question"),
      answer: t("faq.howToAdd.answer"),
    },
    {
      question: t("faq.howToSave.question"),
      answer: t("faq.howToSave.answer"),
    },
    {
      question: t("faq.howToSeeReviews.question"),
      answer: t("faq.howToSeeReviews.answer"),
    },
    {
      question: t("faq.howToContact.question"),
      answer: t("faq.howToContact.answer"),
    },
    {
      question: t("faq.isFree.question"),
      answer: t("faq.isFree.answer"),
    },
    {
      question: t("faq.howToChangeLanguage.question"),
      answer: t("faq.howToChangeLanguage.answer"),
    },
    {
      question: t("faq.areReviewsReliable.question"),
      answer: t("faq.areReviewsReliable.answer"),
      answerLinkLabel: t("faq.areReviewsReliable.answerLinkLabel"),
      answerLinkUrl: t("faq.areReviewsReliable.answerLinkUrl"),
    },
  ];

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <div className="flex-1">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <h1 className="text-4xl font-semibold text-gray-900 mb-4">
            {t("faq.title")}
          </h1>
          <p className="text-lg text-gray-600 mb-12">
            {t("faq.subtitle")}
          </p>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-[32px] overflow-hidden"
              >
                <button
                  onClick={() => toggleFAQ(index)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <span className="font-semibold text-gray-900 pr-4">
                    {faq.question}
                  </span>
                  {openIndex === index ? (
                    <ChevronUp size={20} className="text-gray-500 flex-shrink-0" />
                  ) : (
                    <ChevronDown size={20} className="text-gray-500 flex-shrink-0" />
                  )}
                </button>
                {openIndex === index && (
                  <div className="px-6 py-4 bg-gray-50 border-gray-200">
                    <div className="text-gray-700 leading-relaxed whitespace-pre-line">
                      {faq.answer}
                    </div>
                    {faq.answerLinkUrl && faq.answerLinkLabel && (
                      <p className="mt-3 text-gray-700">
                        <a
                          href={faq.answerLinkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#FF5A5F] hover:text-[#E74C3C] hover:underline font-medium"
                        >
                          {faq.answerLinkLabel}
                        </a>
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-12 p-6 bg-gray-50 rounded-lg border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {t("faq.needMoreHelp.title")}
            </h2>
            <p className="text-gray-700 mb-4">
              {t("faq.needMoreHelp.content")}
            </p>
            <a
              href="/kontakt"
              className="text-[#FF5A5F] hover:text-[#E74C3C] hover:underline font-medium"
            >
              {t("faq.needMoreHelp.link")}
            </a>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

