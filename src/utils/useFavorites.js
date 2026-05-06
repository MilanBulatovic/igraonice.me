"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import useUser from "./useUser";
import { showSuccessToast, showErrorToast } from "./toast.jsx";
import { getFavoritesCache, setFavoritesCache, clearFavoritesCache } from "./favoritesCache";
import { authFetch } from "./fetch";
import { normalizeFavoritePlayroomId } from "./favoritePlayroomId.js";

function playroomIdFromRow(row) {
  return normalizeFavoritePlayroomId(row?.playroom_id ?? row?.playroom_id_full);
}

function getCurrentLanguage() {
  if (typeof window === "undefined") return "sr";
  const language = localStorage.getItem("language");
  return language === "en" ? "en" : "sr";
}

function getFavoriteToastMessages(language) {
  if (language === "en") {
    return {
      signInRequired: "Please sign in to add favorites",
      invalidPlayroom: "Invalid playroom",
      removed: "Removed from favorites",
      added: "Added to favorites",
      updateFailed: "Failed to update favorite",
    };
  }

  return {
    signInRequired: "Prijavi se da dodaš omiljene",
    invalidPlayroom: "Nevažeća igraonica",
    removed: "Uklonjeno iz omiljenih",
    added: "Dodato u omiljene",
    updateFailed: "Neuspešno ažuriranje omiljenih",
  };
}

/**
 * Jedan izvor istine za ID-jeve omiljenih: Set<number>, keš, GET /api/favorites.
 * toggleFavorite čita prethodno stanje preko ref-a (izbegava Strict Mode / batch greške).
 */
export default function useFavorites() {
  const { user } = useUser();
  const [favorites, setFavorites] = useState(() => new Set());
  const favoritesRef = useRef(favorites);

  useEffect(() => {
    favoritesRef.current = favorites;
  }, [favorites]);

  const syncFromServer = useCallback(async () => {
    const userId = user?.id;
    if (!userId) return;

    const token = typeof window !== "undefined" ? localStorage.getItem("playbnb_auth_token") : null;
    if (!token) {
      setFavorites(new Set());
      return;
    }

    try {
      const res = await authFetch("/api/favorites");
      if (res.status === 401) {
        setFavorites(new Set());
        clearFavoritesCache(userId);
        return;
      }
      if (!res.ok) throw new Error("Failed to fetch favorites");

      const data = await res.json();
      const next = new Set();
      for (const row of data.favorites || []) {
        const id = playroomIdFromRow(row);
        if (Number.isFinite(id) && id > 0) next.add(id);
      }
      setFavorites(next);
      setFavoritesCache(userId, next);
      favoritesRef.current = next;
    } catch (e) {
      console.error("useFavorites sync:", e);
      const cached = getFavoritesCache(userId);
      if (cached) {
        const normalized = new Set();
        for (const x of cached) {
          const id = normalizeFavoritePlayroomId(x);
          if (Number.isFinite(id) && id > 0) normalized.add(id);
        }
        setFavorites(normalized);
        favoritesRef.current = normalized;
      }
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) {
      setFavorites(new Set());
      favoritesRef.current = new Set();
      clearFavoritesCache();
      return;
    }

    const cached = getFavoritesCache(user.id);
    if (cached) {
      const normalized = new Set();
      for (const x of cached) {
        const id = normalizeFavoritePlayroomId(x);
        if (Number.isFinite(id) && id > 0) normalized.add(id);
      }
      setFavorites(normalized);
      favoritesRef.current = normalized;
    } else {
      setFavorites(new Set());
      favoritesRef.current = new Set();
    }

    void syncFromServer();
  }, [user?.id, syncFromServer]);

  const toggleFavorite = useCallback(
    /** @returns {Promise<boolean>} */
    async (playroomId) => {
      const messages = getFavoriteToastMessages(getCurrentLanguage());
      const userId = user?.id;
      if (!userId) {
        showErrorToast(messages.signInRequired);
        return false;
      }

      const id = normalizeFavoritePlayroomId(playroomId);
      if (!Number.isFinite(id) || id <= 0) {
        showErrorToast(messages.invalidPlayroom);
        return false;
      }

      const wasFavorite = favoritesRef.current.has(id);

      const next = new Set(favoritesRef.current);
      if (wasFavorite) next.delete(id);
      else next.add(id);
      favoritesRef.current = next;
      setFavorites(next);
      setFavoritesCache(userId, next);

      try {
        if (wasFavorite) {
          const res = await authFetch(`/api/favorites?playroomId=${id}`, { method: "DELETE" });
          if (!res.ok) throw new Error("Failed to remove favorite");
          showSuccessToast(messages.removed);
        } else {
          const res = await authFetch("/api/favorites", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ playroomId: id }),
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || "Failed to add favorite");
          }
          showSuccessToast(messages.added);
        }
        return true;
      } catch (err) {
        console.error("toggleFavorite:", err);
        const reverted = new Set(favoritesRef.current);
        if (wasFavorite) reverted.add(id);
        else reverted.delete(id);
        favoritesRef.current = reverted;
        setFavorites(reverted);
        setFavoritesCache(userId, reverted);
        showErrorToast(err.message || messages.updateFailed);
        return false;
      }
    },
    [user?.id]
  );

  const isFavorite = useCallback((playroomId) => {
    const id = normalizeFavoritePlayroomId(playroomId);
    if (!Number.isFinite(id) || id <= 0) return false;
    return favorites.has(id);
  }, [favorites]);

  return {
    favorites,
    isFavorite,
    toggleFavorite,
    refetch: () => syncFromServer(),
  };
}
