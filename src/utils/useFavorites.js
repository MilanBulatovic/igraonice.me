"use client";

import * as React from 'react';
import useUser from './useUser';
import { showSuccessToast, showErrorToast } from './toast.jsx';
import { getFavoritesCache, setFavoritesCache, clearFavoritesCache } from './favoritesCache';
import { authFetch } from './fetch';

/**
 * Custom hook for managing favorites
 * Efficiently manages favorite state with API integration and localStorage caching
 * 
 * Strategy:
 * 1. Load from cache immediately for instant UI
 * 2. Fetch from API in background to sync (silent, no loading state)
 * 3. Update cache on every successful API response
 * 4. Optimistic updates on toggle with cache sync
 */
export default function useFavorites() {
  const { user } = useUser();
  const [favorites, setFavorites] = React.useState(new Set());
  const [isLoading, setIsLoading] = React.useState(false);
  const [isInitialized, setIsInitialized] = React.useState(false);
  
  // Track if we're currently fetching to prevent duplicate calls
  const isFetchingRef = React.useRef(false);
  const hasFetchedRef = React.useRef(false);
  const currentUserIdRef = React.useRef(null);

  // Fetch favorites from API (silent sync in background if cache exists)
  const fetchFavorites = React.useCallback(async (forceRefresh = false, showLoading = false) => {
    if (!user) {
      setFavorites(new Set());
      clearFavoritesCache();
      setIsInitialized(true);
      hasFetchedRef.current = false;
      currentUserIdRef.current = null;
      return;
    }

    // Ensure we have a token before making API call
    const token = typeof window !== 'undefined' ? localStorage.getItem('playbnb_auth_token') : null;
    if (!token) {
      console.warn('[useFavorites] No auth token found, skipping API call');
      setFavorites(new Set());
      clearFavoritesCache();
      setIsInitialized(true);
      return;
    }

    // Prevent duplicate fetches
    if (isFetchingRef.current && !forceRefresh) {
      return;
    }

    // Reset fetch tracking if user changed
    if (currentUserIdRef.current !== user.id) {
      hasFetchedRef.current = false;
      currentUserIdRef.current = user.id;
    }

    // If we already fetched for this user and not forcing refresh, skip
    if (hasFetchedRef.current && !forceRefresh) {
      return;
    }

    isFetchingRef.current = true;
    
    if (showLoading) {
      setIsLoading(true);
    }

    try {
      const response = await authFetch('/api/favorites');
      
      if (!response.ok) {
        if (response.status === 401) {
          // Not authenticated, clear favorites and cache
          setFavorites(new Set());
          clearFavoritesCache(user.id);
          setIsInitialized(true);
          hasFetchedRef.current = true;
          return;
        }
        throw new Error('Failed to fetch favorites');
      }

      const data = await response.json();
      const favoriteIds = new Set(data.favorites.map(f => f.playroom_id));
      setFavorites(favoriteIds);
      
      // Save to cache
      setFavoritesCache(user.id, favoriteIds);
      hasFetchedRef.current = true;
    } catch (error) {
      console.error('Error fetching favorites:', error);
      // Don't show error toast on initial silent load
      if (showLoading || isInitialized) {
        showErrorToast('Failed to load favorites');
      }
      // If we have cache, keep using it (don't overwrite with empty set)
      const cachedFavorites = getFavoritesCache(user.id);
      if (cachedFavorites) {
        // Only use cache if current favorites is empty (initial state)
        setFavorites(prev => prev.size === 0 ? cachedFavorites : prev);
      }
    } finally {
      setIsLoading(false);
      setIsInitialized(true);
      isFetchingRef.current = false;
    }
  }, [user?.id, isInitialized]);

  // Initialize favorites on mount and when user changes
  // Only fetch if we're not on the favorites page (which has its own fetch)
  React.useEffect(() => {
    if (!user) {
      // Clear favorites and cache when user logs out
      setFavorites(new Set());
      clearFavoritesCache();
      setIsInitialized(false);
      hasFetchedRef.current = false;
      currentUserIdRef.current = null;
      return;
    }

    // Skip fetch if we're on favorites page (it has its own fetch)
    if (typeof window !== 'undefined' && window.location.pathname === '/account/favorites') {
      // Just load from cache for toggle functionality
      const cachedFavorites = getFavoritesCache(user.id);
      if (cachedFavorites) {
        setFavorites(cachedFavorites);
        setIsInitialized(true);
      }
      return;
    }

    // Reset tracking if user changed
    if (currentUserIdRef.current !== user.id) {
      hasFetchedRef.current = false;
      currentUserIdRef.current = user.id;
    }

    // Ensure we have a token before fetching
    const token = typeof window !== 'undefined' ? localStorage.getItem('playbnb_auth_token') : null;
    if (!token) {
      console.warn('[useFavorites] No auth token found, skipping API fetch');
      setIsInitialized(true);
      return;
    }

    // Load from cache immediately for instant UI
    const cachedFavorites = getFavoritesCache(user.id);
    if (cachedFavorites) {
      setFavorites(cachedFavorites);
      setIsInitialized(true);
      
      // Fetch from API in background to sync (silent, no loading state)
      if (!hasFetchedRef.current) {
        fetchFavorites(false, false);
      }
    } else {
      // No cache, fetch from API with loading state
      if (!hasFetchedRef.current) {
        fetchFavorites(false, true);
      }
    }
  }, [user?.id, fetchFavorites]);

  // Toggle favorite - optimistic update with API sync
  const toggleFavorite = React.useCallback(async (playroomId) => {
    if (!user) {
      showErrorToast('Please sign in to add favorites');
      return;
    }

    const isFavorite = favorites.has(playroomId);
    const playroomIdNum = typeof playroomId === 'string' ? parseInt(playroomId) : playroomId;

    // Optimistic update
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (isFavorite) {
        newFavorites.delete(playroomIdNum);
      } else {
        newFavorites.add(playroomIdNum);
      }
      
      // Update cache immediately
      setFavoritesCache(user.id, newFavorites);
      
      return newFavorites;
    });

    try {
      if (isFavorite) {
        // Remove favorite
        const response = await authFetch(`/api/favorites?playroomId=${playroomIdNum}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          throw new Error('Failed to remove favorite');
        }

        showSuccessToast('Removed from favorites');
      } else {
        // Add favorite
        const response = await authFetch('/api/favorites', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ playroomId: playroomIdNum }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to add favorite');
        }

        showSuccessToast('Added to favorites');
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      
      // Revert optimistic update
      setFavorites(prev => {
        const newFavorites = new Set(prev);
        if (isFavorite) {
          newFavorites.add(playroomIdNum);
        } else {
          newFavorites.delete(playroomIdNum);
        }
        
        // Update cache with reverted state
        setFavoritesCache(user.id, newFavorites);
        
        return newFavorites;
      });

      showErrorToast(error.message || 'Failed to update favorite');
    }
  }, [user, favorites]);

  // Check if a playroom is favorited
  const isFavorite = React.useCallback((playroomId) => {
    const playroomIdNum = typeof playroomId === 'string' ? parseInt(playroomId) : playroomId;
    return favorites.has(playroomIdNum);
  }, [favorites]);

  return {
    favorites,
    isFavorite,
    toggleFavorite,
    isLoading,
    isInitialized,
    refetch: (forceRefresh = false) => fetchFavorites(forceRefresh, true),
  };
}

