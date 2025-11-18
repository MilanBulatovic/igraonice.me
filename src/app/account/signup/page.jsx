"use client";

import { useState } from "react";
import { useNavigate } from "react-router";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { showErrorToast, showSuccessToast } from "@/utils/toast.jsx";
import { signup } from "@/utils/auth";
import { useTranslation } from "@/i18n/useTranslation";
import { SEO_CONFIG } from "@/config/seo";

// Server-side meta function - executed on server before rendering
// This ensures meta tags are in the initial HTML for optimal SEO
export const meta = () => {
  const baseUrl = SEO_CONFIG.baseUrl;
  return [
    { title: "Registruj se - igraonice.me" },
    { name: "description", content: "Kreirajte novi nalog na igraonice.me - registrujte se i počnite da koristite sve funkcionalnosti platforme za pronalaženje dječijih igraonica." },
    { name: "keywords", content: "registracija, signup, novi nalog, kreiranje naloga, igraonice.me" },
    { rel: "canonical", href: `${baseUrl}/account/signup` },
    
    // Open Graph
    { property: "og:title", content: "Registruj se - igraonice.me" },
    { property: "og:description", content: "Kreirajte novi nalog na igraonice.me - registrujte se i počnite da koristite sve funkcionalnosti platforme." },
    { property: "og:url", content: `${baseUrl}/account/signup` },
    { property: "og:type", content: "website" },
    { property: "og:image", content: `${baseUrl}/og-image.jpg` },
    { property: "og:site_name", content: "igraonice.me" },
    
    // Twitter Card
    { name: "twitter:title", content: "Registruj se - igraonice.me" },
    { name: "twitter:description", content: "Kreirajte novi nalog na igraonice.me - registrujte se i počnite da koristite sve funkcionalnosti platforme." },
    { name: "twitter:card", content: "summary_large_image" },
  ];
};

export default function SignUpPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!email || !password) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    try {
      const user = await signup(email, password, name || null);
      
      showSuccessToast("Account created successfully!");
      
      // Dispatch event for useUser hook to pick up
      window.dispatchEvent(new CustomEvent('user:login-success'));
      
      // Redirect after successful signup
      window.location.href = "/";
    } catch (err) {
      console.error("Signup error:", err);
      const errorMessage = err.message || "Something went wrong. Please try again.";
      setError(errorMessage);
      showErrorToast(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <div className="flex-1 flex items-center justify-center bg-gray-50 py-12 px-4">
        <form
        noValidate
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-xl bg-white p-10 shadow-xl"
      >
        <h1 className="mb-8 text-center text-3xl font-bold text-gray-800">
          {t("auth.createAccount")}
        </h1>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                {t("auth.nameOptional")}
              </label>
              <div className="overflow-hidden rounded-[0.4rem] border border-gray-200 bg-white px-4 pt-2 pb-2 focus-within:border-[#357AFF] focus-within:ring-1 focus-within:ring-[#357AFF]">
                <input
                  name="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("auth.enterName")}
                  className="w-full bg-transparent text-lg outline-none"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                {t("auth.email")}
              </label>
              <div className="overflow-hidden rounded-[0.4rem] border border-gray-200 bg-white px-4 pt-2 pb-2 focus-within:border-[#357AFF] focus-within:ring-1 focus-within:ring-[#357AFF]">
                <input
                  required
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("auth.enterEmail")}
                  className="w-full bg-transparent text-lg outline-none"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                {t("auth.password")}
              </label>
              <div className="overflow-hidden rounded-[0.4rem] border border-gray-200 bg-white px-4 pt-2 pb-2 focus-within:border-[#357AFF] focus-within:ring-1 focus-within:ring-[#357AFF]">
                <input
                  required
                  name="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-[0.4rem] bg-transparent text-lg outline-none"
                  placeholder={t("auth.enterPassword")}
                  minLength={6}
                />
              </div>
              <p className="text-xs text-gray-500">{t("auth.passwordMinLength")}</p>
            </div>

          {error && (
            <div className="rounded-xl bg-red-50 p-3 text-sm text-red-500">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-[0.4rem] bg-black px-4 pt-2 pb-2 text-base font-medium text-white transition-colors hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 disabled:opacity-50"
          >
            {loading ? t("auth.signingUp") : t("auth.signUp")}
          </button>
          <p className="text-center text-sm text-gray-600">
            {t("auth.alreadyHaveAccount")}{" "}
            <a
              href={`/account/signin${
                typeof window !== "undefined" ? window.location.search : ""
              }`}
              className="text-black hover:text-gray-700"
            >
              {t("auth.signInLink")}
            </a>
          </p>
        </div>
      </form>
      </div>
      <Footer />
    </div>
  );
}
