"use client";

import { useState } from "react";
import { useNavigate } from "react-router";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { showErrorToast, showSuccessToast } from "@/utils/toast.jsx";
import { login } from "@/utils/auth";
import { useTranslation } from "@/i18n/useTranslation";
import { SEO_CONFIG } from "@/config/seo";

// Server-side meta function - executed on server before rendering
// This ensures meta tags are in the initial HTML for optimal SEO
export const meta = () => {
  const baseUrl = SEO_CONFIG.baseUrl;
  return [
    { title: "Prijavi se - igraonice.me" },
    { name: "description", content: "Prijavite se na svoj nalog na igraonice.me - pristupite svojim omiljenim igraonicama i postavkama profila." },
    { name: "keywords", content: "prijava, login, nalog, igraonice.me" },
    { rel: "canonical", href: `${baseUrl}/account/signin` },
    
    // Open Graph
    { property: "og:title", content: "Prijavi se - igraonice.me" },
    { property: "og:description", content: "Prijavite se na svoj nalog na igraonice.me - pristupite svojim omiljenim igraonicama." },
    { property: "og:url", content: `${baseUrl}/account/signin` },
    { property: "og:type", content: "website" },
    { property: "og:image", content: `${baseUrl}/og-image.jpg` },
    { property: "og:site_name", content: "igraonice.me" },
    
    // Twitter Card
    { name: "twitter:title", content: "Prijavi se - igraonice.me" },
    { name: "twitter:description", content: "Prijavite se na svoj nalog na igraonice.me - pristupite svojim omiljenim igraonicama." },
    { name: "twitter:card", content: "summary_large_image" },
  ];
};

export default function SignInPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const user = await login(email, password);
      
      showSuccessToast("Successfully signed in!");
      
      // Dispatch event for useUser hook to pick up
      window.dispatchEvent(new CustomEvent('user:login-success'));
      
      // Redirect after successful login
      window.location.href = "/";
    } catch (err) {
      console.error("Login error:", err);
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
          onSubmit={handleSubmit}
          className="w-full max-w-md rounded-xl bg-white p-10 shadow-xl"
        >
          <h1 className="mb-8 text-center text-3xl font-bold text-gray-800">
            {t("auth.signIn")}
          </h1>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                {t("auth.email")}
              </label>
              <div className="overflow-hidden rounded-[0.4rem] border border-gray-200 bg-white px-4 pt-2 pb-2 focus-within:border-[#357AFF] focus-within:ring-1 focus-within:ring-[#357AFF]">
                <input
                  required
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
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("auth.enterPassword")}
                  className="w-full rounded-[0.4rem] bg-transparent text-lg outline-none"
                />
              </div>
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
              {loading ? t("auth.signingIn") : t("auth.signIn")}
            </button>

            <p className="text-center text-sm text-gray-600">
              {t("auth.dontHaveAccount")}{" "}
              <a
                href="/account/signup"
                className="text-black hover:text-gray-700"
              >
                {t("auth.signUpLink")}
              </a>
            </p>
          </div>
        </form>
      </div>
      <Footer />
    </div>
  );
}
