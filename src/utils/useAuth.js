import { useCallback } from 'react';
import { signIn, signOut } from "@auth/create/react";

function useAuth() {
  const callbackUrl = typeof window !== 'undefined' 
    ? new URLSearchParams(window.location.search).get('callbackUrl')
    : null;

  const signInWithCredentials = useCallback(async (options) => {
    console.log('[useAuth] signInWithCredentials called with:', {
      email: options.email,
      hasPassword: !!options.password,
      callbackUrl: callbackUrl ?? options.callbackUrl ?? "/",
      redirect: options.redirect ?? false,
    });
    
    try {
      const result = await signIn("credentials-signin", {
        email: options.email,
        password: options.password,
        callbackUrl: callbackUrl ?? options.callbackUrl ?? "/",
        redirect: options.redirect ?? false,
      });
      
      console.log('[useAuth] signIn result:', result);
      return result;
    } catch (error) {
      console.error('[useAuth] signIn error:', error);
      throw error;
    }
  }, [callbackUrl])

  const signUpWithCredentials = useCallback((options) => {
    return signIn("credentials-signup", {
      email: options.email,
      password: options.password,
      callbackUrl: callbackUrl ?? options.callbackUrl ?? "/",
      redirect: options.redirect ?? false,
    });
  }, [callbackUrl])

  const signInWithGoogle = useCallback((options) => {
    return signIn("google", {
      ...options,
      callbackUrl: callbackUrl ?? options.callbackUrl
    });
  }, [callbackUrl]);
  const signInWithFacebook = useCallback((options) => {
    return signIn("facebook", options);
  }, []);
  const signInWithTwitter = useCallback((options) => {
    return signIn("twitter", options);
  }, []);

  return {
    signInWithCredentials,
    signUpWithCredentials,
    signInWithGoogle,
    signInWithFacebook,
    signInWithTwitter,
    signOut,
  }
}

export default useAuth;