import { API_BASE_URL } from './config.js';

/**
 * Menghapus sesi lokal dan mengarahkan pengguna kembali ke halaman login
 * ketika token JWT kedaluwarsa, tidak valid, atau dihapus (HTTP 401).
 */
export function handleExpiredSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('userRole');
  localStorage.removeItem('user');

  // Hindari redirect loop jika sudah berada di halaman login
  if (!window.location.pathname.endsWith('login.html')) {
    window.location.href = 'login.html?reason=expired';
  }
}

/**
 * Fungsi fetch terpusat sesuai materi Modul 6 (Bab 1.2).
 * Otomatis menyusun URL lengkap, melampirkan token JWT Bearer, menangani FormData
 * (tanpa menimpa Content-Type), mencegat 401 secara global, dan mem-parse JSON error.
 */
export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('token');

  const headers = {
    Accept: 'application/json',
    ...options.headers,
  };

  // Jangan set Content-Type manual jika body adalah FormData agar browser
  // otomatis mengisi multipart/form-data lengkap dengan boundary.
  if (!(options.body instanceof FormData) && options.body) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${normalizedEndpoint}`, {
      ...options,
      headers,
    });
  } catch (networkError) {
    const error = new Error(
      'Tidak dapat terhubung ke server API. Pastikan backend Laravel berjalan dan konfigurasi CORS sudah benar.'
    );
    error.status = 0;
    error.cause = networkError;
    throw error;
  }

  if (response.status === 401) {
    handleExpiredSession();
    const error = new Error('Sesi kamu telah berakhir, silakan login kembali.');
    error.status = 401;
    throw error;
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    const error = new Error(
      errorBody?.message || `Terjadi kesalahan pada server (HTTP ${response.status}).`
    );
    error.status = response.status;
    error.body = errorBody;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

/**
 * Sanitasi string sebelum dimasukkan ke template HTML untuk mencegah XSS.
 * (Catatan keamanan penting Modul 6 Bab 2.1.)
 */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Memastikan URL gambar hanya berasal dari protokol aman (http/https atau relatif).
 */
export function safeUrl(url) {
  if (!url) return '';
  const trimmed = String(url).trim();
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('./')
  ) {
    return trimmed;
  }
  return '';
}

/**
 * Menampilkan error validasi HTTP 422 dari Laravel tepat di bawah masing-masing field.
 * Menggunakan prefix opsional agar form tambah dan modal edit tidak saling bentrok.
 */
export function showFieldErrors(form, errors = {}, idPrefix = '') {
  clearFieldErrors(form);
  if (!errors || typeof errors !== 'object') return;

  Object.entries(errors).forEach(([field, messages]) => {
    const errorEl = form.querySelector(`#error-${idPrefix}${field}`);
    if (errorEl) {
      errorEl.textContent = Array.isArray(messages) ? messages[0] : String(messages);
      errorEl.classList.add('visible');
    }

    const inputEl = form.querySelector(`[name="${field}"]`);
    if (inputEl) {
      inputEl.classList.add('is-invalid');
    }
  });
}

/**
 * Membersihkan seluruh pesan error per field pada form.
 */
export function clearFieldErrors(form) {
  form.querySelectorAll('.field-error').forEach((el) => {
    el.textContent = '';
    el.classList.remove('visible');
  });
  form.querySelectorAll('.is-invalid').forEach((el) => {
    el.classList.remove('is-invalid');
  });
}

/**
 * Mengaktifkan/menonaktifkan tombol submit selama request berlangsung
 * untuk mencegah double-submit.
 */
export function setButtonLoading(button, isLoading, loadingText = 'Memproses...') {
  if (!button) return;
  if (isLoading) {
    if (!button.dataset.defaultText) {
      button.dataset.defaultText = button.textContent.trim();
    }
    button.disabled = true;
    button.textContent = loadingText;
    button.classList.add('is-loading');
  } else {
    button.disabled = false;
    button.textContent = button.dataset.defaultText || button.textContent;
    button.classList.remove('is-loading');
  }
}

/**
 * Menampilkan notifikasi toast sementara di sudut layar.
 */
export function showToast(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.setAttribute('role', 'status');
  toast.textContent = message;
  container.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add('show'));

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 250);
  }, 3800);
}

export function formatViews(count) {
  const num = Number(count || 0);
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)} jt tayangan`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)} rb tayangan`;
  return `${num} tayangan`;
}

export function formatDate(isoString) {
  if (!isoString) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}
