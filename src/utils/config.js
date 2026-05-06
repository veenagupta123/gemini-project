/**
 * Frontend Configuration
 * 
 * NOTE: API Key is NO LONGER used in frontend
 * It's now managed securely on the backend
 */

export const config = {
  BACKEND_URL: import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000',
};

// Debug logging
console.log('[Config] Backend URL:', config.BACKEND_URL);
console.log('[Config] Frontend is using Backend API for Gemini calls');