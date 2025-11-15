/**
 * Simple localStorage utility for user data
 * Stores user data once on login, clears on logout
 */

const STORAGE_KEY = 'playbnb_user_data';

export const saveUserData = (userData) => {
  if (typeof window === 'undefined') return;
  
  try {
    const dataToSave = {
      id: userData.id,
      email: userData.email,
      name: userData.name,
      role: userData.role || 'user',
      image: userData.image || null,
      savedAt: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
  } catch (error) {
    console.error('[userStorage] Error saving user data:', error);
  }
};

export const getUserData = () => {
  if (typeof window === 'undefined') return null;
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    
    const data = JSON.parse(stored);
    return {
      id: data.id,
      email: data.email,
      name: data.name,
      role: data.role || 'user',
      image: data.image || null,
      isAdmin: data.role === 'admin',
    };
  } catch (error) {
    console.error('[userStorage] Error reading user data:', error);
    return null;
  }
};

export const clearUserData = () => {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('[userStorage] Error clearing user data:', error);
  }
};

