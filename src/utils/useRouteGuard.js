import React, { useEffect } from "react";
import { useNavigate } from "react-router";
import useUser from "./useUser";

/**
 * Route Guard Hook
 * Protects routes by checking if user is authenticated
 * Redirects to signin if not authenticated
 * 
 * @param {string} redirectPath - Optional custom redirect path (default: '/account/signin')
 * @param {string} callbackUrl - Optional callback URL to return to after login
 * @returns {object} - { user, loading, isAuthenticated }
 */
export default function useRouteGuard(redirectPath = "/account/signin", callbackUrl = null) {
  const navigate = useNavigate();
  const { user, loading } = useUser();
  const hasRedirectedRef = React.useRef(false);

  useEffect(() => {
    // Wait for loading to complete before checking
    if (loading) {
      return;
    }

    // Only redirect once
    if (!user && !hasRedirectedRef.current) {
      hasRedirectedRef.current = true;
      const currentPath = window.location.pathname;
      const callback = callbackUrl || currentPath;
      navigate(`${redirectPath}?callbackUrl=${encodeURIComponent(callback)}`);
    } else if (user) {
      // Reset redirect flag if user is logged in
      hasRedirectedRef.current = false;
    }
  }, [user, loading, navigate, redirectPath, callbackUrl]);

  return {
    user,
    loading,
    isAuthenticated: !!user,
  };
}

