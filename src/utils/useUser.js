import * as React from 'react';
import { getCurrentUser, isAuthenticated, getAuthToken, isTokenExpired } from './auth';
import { removeAuthToken } from './auth';
import { getUserData, saveUserData, clearUserData } from './userStorage';

/**
 * Custom useUser hook - uses localStorage + JWT token
 * - On login: saves user data and token to localStorage
 * - During session: uses localStorage data (NO API calls)
 * - On logout: clears localStorage
 * - On user update: updates localStorage when 'user:updated' event is fired
 */
const useUser = () => {
  const [user, setUser] = React.useState(() => {
    if (typeof window !== 'undefined') {
      return getCurrentUser();
    }
    return null;
  });
  
  const [loading, setLoading] = React.useState(true);
  const hasLoadedRef = React.useRef(false);

  // Verify token and load user data on mount
  React.useEffect(() => {
    const loadUser = async () => {
      if (hasLoadedRef.current) {
        return;
      }

      setLoading(true);
      
      try {
        const token = getAuthToken();
        
        if (!token || isTokenExpired(token)) {
          // No token - user is logged out
          setUser(null);
          clearUserData();
          removeAuthToken();
          hasLoadedRef.current = true;
          setLoading(false);
          return;
        }

        // Get user data from localStorage (token verification happens on server)
        const userData = getUserData();
        
        if (userData) {
          // Use cached data
          setUser(userData);
        } else {
          // No cached data - user might need to login again
          setUser(null);
          clearUserData();
          removeAuthToken();
        }
      } catch (error) {
        console.error('[useUser] Error loading user:', error);
        setUser(null);
        clearUserData();
      } finally {
        hasLoadedRef.current = true;
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  // Listen for user update events (e.g., profile update)
  React.useEffect(() => {
    const handleUserUpdate = () => {
      // Reload from localStorage (which was updated by the component that triggered the event)
      const updatedUser = getUserData();
      setUser(updatedUser || null);
    };

    const handleLoginSuccess = () => {
      // Reload user data after successful login
      hasLoadedRef.current = false;
      const userData = getCurrentUser();
      if (userData) {
        setUser(userData);
        hasLoadedRef.current = true;
      }
    };

    window.addEventListener('user:updated', handleUserUpdate);
    window.addEventListener('user:login-success', handleLoginSuccess);
    return () => {
      window.removeEventListener('user:updated', handleUserUpdate);
      window.removeEventListener('user:login-success', handleLoginSuccess);
    };
  }, []);

  return {
    user,
    loading,
    isAuthenticated: !!user && isAuthenticated(),
  };
};

export default useUser;
export { useUser };
