/**
 * Konfigurasi terpusat FlipPlay Frontend (Modul 6).
 * Ubah API_BASE_URL di satu tempat ini saja saat pindah dari local ke production.
 */
export const API_BASE_URL =
  window.__FLIPPLAY_API_BASE_URL__ || 'http://localhost:8000/api';

export const APP_CONFIG = {
  apiBaseUrl: API_BASE_URL,
  defaultPerPage: 8,
  maxCoverSizeMB: 2,
  categories: [
    'Video Pendek',
    'Podcast',
    'Tutorial',
    'Musik',
    'Dokumenter',
    'Gaming',
  ],
};
