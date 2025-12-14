// ===================================
// CẤU HÌNH TOÀN BỘ ỨNG DỤNG
// ===================================

// 🔗 URL MockAPI
export const MOCKAPI_URL = import.meta.env.VITE_MOCKAPI_URL;

// 📧 Email Admin
export const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL;

// 🔐 Google OAuth Client ID
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

// 🎨 App info
export const APP_NAME = import.meta.env.VITE_APP_NAME;
export const APP_DESCRIPTION = import.meta.env.VITE_APP_DESCRIPTION;

// 🌐 Cấu hình khác
export const ITEMS_PER_PAGE = Number(import.meta.env.VITE_ITEMS_PER_PAGE) || 12;
export const MAX_SEARCH_RESULTS = Number(import.meta.env.VITE_MAX_SEARCH_RESULTS) || 50;
