"use client";

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useTranslation } from "@/i18n/useTranslation";
import { Mail, Phone, MapPin, Send, Loader2 } from "lucide-react";
import { apiFetch } from "@/utils/api.js";

// Server-side meta function - executed on server before rendering
// This ensures meta tags are in the initial HTML for optimal SEO
export const meta = () => {
  const baseUrl = "https://igraonice.me";
  return [
    { title: "Kontakt - igraonice.me" },
    { name: "description", content: "Kontaktirajte nas na igraonice.me. Imate pitanja, prijedloge ili želite da postavite svoju igraonicu? Javite nam se!" },
    { name: "keywords", content: "kontakt, igraonice.me, pitanja, podrška, saradnja" },
    { rel: "canonical", href: `${baseUrl}/kontakt` },
    
    // Open Graph
    { property: "og:title", content: "Kontakt - igraonice.me" },
    { property: "og:description", content: "Kontaktirajte nas na igraonice.me. Imate pitanja, prijedloge ili želite da postavite svoju igraonicu?" },
    { property: "og:url", content: `${baseUrl}/kontakt` },
    { property: "og:type", content: "website" },
    { property: "og:image", content: `${baseUrl}/og-image.jpg` },
    { property: "og:site_name", content: "igraonice.me" },
    
    // Twitter Card
    { name: "twitter:title", content: "Kontakt - igraonice.me" },
    { name: "twitter:description", content: "Kontaktirajte nas na igraonice.me. Imate pitanja, prijedloge ili želite da postavite svoju igraonicu?" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
};

// Load reCAPTCHA script
const loadRecaptcha = () => {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve();
      return;
    }

    const siteKey = import.meta.env.VITE_PUBLIC_RECAPTCHA_SITE_KEY;
    if (!siteKey) {
      resolve();
      return;
    }

    if (window.grecaptcha) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = `https://www.google.com/recaptcha/api.js?render=${siteKey}`;
    script.async = true;
    script.defer = true;
    
    script.onload = () => {
      if (window.grecaptcha) {
        window.grecaptcha.ready(() => {
          resolve();
        });
      } else {
        resolve();
      }
    };
    
    script.onerror = () => {
      resolve();
    };
    
    document.head.appendChild(script);
  });
};

// Get reCAPTCHA token
const getRecaptchaToken = async () => {
  if (typeof window === 'undefined' || !window.grecaptcha) {
    return null;
  }
  
  try {
    const siteKey = import.meta.env.VITE_PUBLIC_RECAPTCHA_SITE_KEY;
    if (!siteKey) {
      return null;
    }
    
    // Wait for grecaptcha to be ready
    await new Promise((resolve) => {
      if (window.grecaptcha.ready) {
        window.grecaptcha.ready(() => resolve());
      } else {
        resolve();
      }
    });
    
    const token = await window.grecaptcha.execute(siteKey, { action: 'submit_contact_form' });
    return token;
  } catch (error) {
    return null;
  }
};

export default function ContactPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  // Load reCAPTCHA on mount
  useEffect(() => {
    loadRecaptcha().catch(console.error);
  }, []);

  // Client-side fallback for development mode (when SSR might not work)
  // In production, meta function handles this server-side
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const title = "Kontakt - igraonice.me";
      const description = "Kontaktirajte nas na igraonice.me. Imate pitanja, prijedloge ili želite da postavite svoju igraonicu? Javite nam se!";
      const baseUrl = "https://igraonice.me";
      
      // Only update if title hasn't been set by SSR
      if (document.title !== title) {
        document.title = title;
      }
      
      // Update meta description
      let metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && metaDesc.getAttribute('content') !== description) {
        metaDesc.setAttribute('content', description);
      } else if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        metaDesc.setAttribute('content', description);
        document.head.appendChild(metaDesc);
      }
      
      // Update Open Graph tags
      const updateOGTag = (property, content) => {
        let tag = document.querySelector(`meta[property="${property}"]`);
        if (tag && tag.getAttribute('content') !== content) {
          tag.setAttribute('content', content);
        } else if (!tag) {
          tag = document.createElement('meta');
          tag.setAttribute('property', property);
          tag.setAttribute('content', content);
          document.head.appendChild(tag);
        }
      };
      
      updateOGTag('og:title', title);
      updateOGTag('og:description', description);
      updateOGTag('og:url', `${baseUrl}/kontakt`);
      updateOGTag('og:type', 'website');
      updateOGTag('og:image', `${baseUrl}/og-image.jpg`);
      updateOGTag('og:site_name', 'igraonice.me');
      
      // Update Twitter Card tags
      const updateTwitterTag = (name, content) => {
        let tag = document.querySelector(`meta[name="${name}"]`);
        if (tag && tag.getAttribute('content') !== content) {
          tag.setAttribute('content', content);
        } else if (!tag) {
          tag = document.createElement('meta');
          tag.setAttribute('name', name);
          tag.setAttribute('content', content);
          document.head.appendChild(tag);
        }
      };
      
      updateTwitterTag('twitter:title', title);
      updateTwitterTag('twitter:description', description);
      updateTwitterTag('twitter:card', 'summary_large_image');
    }
  }, []);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // 'success' | 'error' | null
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear status when user starts typing
    if (submitStatus) {
      setSubmitStatus(null);
      setErrorMessage("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);
    setErrorMessage("");

    try {
      // Get reCAPTCHA token
      const recaptchaToken = await getRecaptchaToken();
      const response = await apiFetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
          submissionType: "general",
          recaptchaToken: recaptchaToken,
        }),
      });

      if (!response.ok) {
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();
          throw new Error(errorData.error || t("contact.errors.submitFailed"));
        } else {
          const text = await response.text();
          throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }
      }

      const result = await response.json();
      
      if (result.success) {
        setSubmitStatus("success");
        setFormData({
          name: "",
          email: "",
          subject: "",
          message: "",
        });
      } else {
        throw new Error(result.error || t("contact.errors.submitFailed"));
      }
    } catch (err) {
      setSubmitStatus("error");
      setErrorMessage(err.message || t("contact.errors.somethingWentWrong"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <div className="flex-1">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <h1 className="text-4xl font-semibold text-gray-900 mb-4">
            {t("contact.title")}
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            {t("contact.description")}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Contact Info */}
            <div className="lg:col-span-1">
              <div className="bg-gray-50 rounded-lg p-6 space-y-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    {t("contact.info.title")}
                  </h2>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <Mail className="w-5 h-5 text-[#FF5A5F] mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{t("contact.info.email")}</p>
                      <a 
                        href={`mailto:${t("footer.email")}`}
                        className="text-sm text-gray-600 hover:text-[#FF5A5F]"
                      >
                        {t("footer.email")}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <Phone className="w-5 h-5 text-[#FF5A5F] mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{t("contact.info.phone")}</p>
                      <a 
                        href={`tel:${t("footer.phone")}`}
                        className="text-sm text-gray-600 hover:text-[#FF5A5F]"
                      >
                        {t("footer.phone")}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <MapPin className="w-5 h-5 text-[#FF5A5F] mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{t("contact.info.address")}</p>
                      <p className="text-sm text-gray-600">
                        {t("footer.address")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-lg p-6 space-y-6">
                {submitStatus === "success" && (
                  <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">
                    {t("contact.success.message")}
                  </div>
                )}

                {submitStatus === "error" && (
                  <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
                    {errorMessage || t("contact.errors.somethingWentWrong")}
                  </div>
                )}

                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    {t("contact.form.name")} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent"
                    placeholder={t("contact.form.namePlaceholder")}
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    {t("contact.form.email")} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent"
                    placeholder={t("contact.form.emailPlaceholder")}
                  />
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                    {t("contact.form.subject")} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent"
                    placeholder={t("contact.form.subjectPlaceholder")}
                  />
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                    {t("contact.form.message")}
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows={6}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF5A5F] focus:border-transparent resize-none"
                    placeholder={t("contact.form.messagePlaceholder")}
                  />
                </div>

                <div className="flex flex-col items-end space-y-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-[#FF5A5F] text-white px-6 py-3 rounded-lg font-medium hover:bg-[#E74C3C] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>{t("contact.form.submitting")}</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        <span>{t("contact.form.submit")}</span>
                      </>
                    )}
                  </button>
                  <p className="text-sm text-gray-500">
                    <span className="text-red-500">*</span> {t("contact.form.required")}
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

