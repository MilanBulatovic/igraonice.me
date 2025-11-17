"use client";

import React from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import { Globe } from "lucide-react";

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(language === 'sr' ? 'en' : 'sr');
  };

  const displayLabel = language === 'sr' ? 'CG' : 'EN';

  return (
    <button
      onClick={toggleLanguage}
      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors text-sm font-medium text-gray-700"
      title={language === 'sr' ? 'Switch to English' : 'Prebaci na srpski'}
    >
      <Globe size={18} />
      <span>{displayLabel}</span>
    </button>
  );
}

