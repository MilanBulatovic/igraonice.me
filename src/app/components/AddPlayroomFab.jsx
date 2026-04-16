"use client";

import React from "react";
import { Link, useLocation } from "react-router";
import { Plus } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";

/**
 * Plutajuće dugme (donji desni ugao) → /dodaj-igraonicu. Isto mjesto kao bivši chat widget.
 */
export default function AddPlayroomFab() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const label = t("host.title");

  if (pathname === "/dodaj-igraonicu") return null;

  return (
    <Link
      to="/dodaj-igraonicu"
      className="fixed bottom-6 right-6 z-50 flex h-16 w-16 items-center justify-center rounded-full bg-[#FF5A5F] text-white shadow-lg transition-colors hover:bg-[#E74C3C] focus-visible:outline focus-visible:ring-2 focus-visible:ring-[#FF5A5F] focus-visible:ring-offset-2"
      aria-label={label}
      title={label}
    >
      <Plus className="h-7 w-7" strokeWidth={2.5} aria-hidden />
    </Link>
  );
}
