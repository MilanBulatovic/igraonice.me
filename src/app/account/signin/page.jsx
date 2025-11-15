"use client";

import { useState } from "react";
import { useNavigate } from "react-router";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { showErrorToast, showSuccessToast } from "@/utils/toast.jsx";
import { login } from "@/utils/auth";

export default function SignInPage() {
  const navigate = useNavigate();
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
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 py-12 px-4">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md rounded-xl bg-white p-10 shadow-xl"
        >
          <h1 className="mb-8 text-center text-3xl font-bold text-gray-800">
            Welcome Back
          </h1>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <div className="overflow-hidden rounded-[0.4rem] border border-gray-200 bg-white px-4 py-2 focus-within:border-[#357AFF] focus-within:ring-1 focus-within:ring-[#357AFF]">
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full bg-transparent text-lg outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <div className="overflow-hidden rounded-[0.4rem] border border-gray-200 bg-white px-4 py-2 focus-within:border-[#357AFF] focus-within:ring-1 focus-within:ring-[#357AFF]">
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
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
              className="w-full rounded-[0.4rem] bg-[#357AFF] px-4 py-3 text-base font-medium text-white transition-colors hover:bg-[#2E69DE] focus:outline-none focus:ring-2 focus:ring-[#357AFF] focus:ring-offset-2 disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>

            <p className="text-center text-sm text-gray-600">
              Don't have an account?{" "}
              <a
                href="/account/signup"
                className="text-[#357AFF] hover:text-[#2E69DE]"
              >
                Sign up
              </a>
            </p>
          </div>
        </form>
      </div>
      <Footer />
    </div>
  );
}
