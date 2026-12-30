import { API_BASE_URL } from './config.js';
import { apiFetch, escapeHtml, showToast } from './api.js';

/**
 * Mengambil data user yang tersimpan di localStorage (hanya untuk keperluan UI).
 */
export function getStoredUser() {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getToken() {
  return localStorage.getItem('token');
}

export function getUserRole() {
  return localStorage.getItem('userRole');
}

export function saveSession(result) {
  localStorage.setItem('token', result.token);
  localStorage.setItem('userRole', result.user.role);
  localStorage.setItem('user', JSON.stringify(result.user));
}

export function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('userRole');
  localStorage.removeItem('user');
}

/**
 * Login menggunakan fetch manual (bukan apiFetch) sesuai materi Modul 6 Bab 2.1,
 * karena token belum ada saat login dan error 401 di sini berarti kredensial salah,
 * bukan sesi kedaluwarsa.
 */
export async function login(email, password) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });
  } catch (networkError) {
    const error = new Error(
      'Tidak dapat terhubung ke server API. Pastikan backend Laravel berjalan.'
    );
    error.status = 0;
    error.cause = networkError;
    throw error;
  }

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(result?.message || 'Login gagal.');
    error.status = response.status;
    error.body = result;
    throw error;
  }

  // Response auth mengembalikan { message, user, token } langsung (tanpa wrapper data)
  saveSession(result);
  return result;
}

/**
 * Registrasi pengguna baru (otomatis mendapat role "user" dari backend).
 */
export async function register(payload) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch (networkError) {
    const error = new Error(
      'Tidak dapat terhubung ke server API. Pastikan backend Laravel berjalan.'
    );
    error.status = 0;
    error.cause = networkError;
    throw error;
  }

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(result?.message || 'Registrasi gagal.');
    error.status = response.status;
    error.body = result;
    throw error;
  }

  saveSession(result);
  return result;
}

/**
 * Mengambil profil pengguna aktif dari protected route GET /api/auth/me.
 * Token dilampirkan otomatis oleh apiFetch.
 */
export async function getProfile() {
  const result = await apiFetch('/auth/me');
  if (result?.user) {
    localStorage.setItem('userRole', result.user.role);
    localStorage.setItem('user', JSON.stringify(result.user));
  }
  return result?.user || null;
}

/**
 * Logout sesuai Modul 6 Bab 2.5: panggil endpoint logout di server agar token
 * di-blacklist, lalu tetap hapus sesi lokal di blok finally.
 */
export async function logout() {
  try {
    if (getToken()) {
      await apiFetch('/auth/logout', { method: 'POST' });
    }
  } catch {
    // Tetap lanjut hapus sesi lokal meski token sudah kedaluwarsa di server
  } finally {
    clearSession();
    window.location.href = 'login.html?reason=logged_out';
  }
}

/**
 * Route guard untuk halaman Creator Studio.
 * Mengalihkan pengguna ke halaman login jika belum login atau bukan role creator/admin.
 */
export function requireCreatorAccess() {
  const token = getToken();
  const role = getUserRole();

  if (!token) {
    window.location.replace('login.html?reason=unauthenticated');
    return false;
  }

  if (role !== 'creator' && role !== 'admin') {
    window.location.replace('login.html?reason=forbidden');
    return false;
  }

  return true;
}

/**
 * Menyesuaikan tampilan navbar berdasarkan status login dan role pengguna.
 * Menu Creator Studio TIDAK ditampilkan sama sekali untuk guest maupun role "user".
 */
export function renderNavigation(activePage = 'home') {
  const navContainer = document.getElementById('navbar-root');
  if (!navContainer) return;

  const token = getToken();
  const role = getUserRole();
  const user = getStoredUser();
  const isCreator = Boolean(token && (role === 'creator' || role === 'admin'));

  const userDisplay = user?.name || (role ? role.toUpperCase() : 'Pengguna');

  navContainer.innerHTML = `
    <header class="navbar">
      <div class="container navbar-inner">
        <a href="index.html" class="brand" aria-label="FlipPlay Beranda">
          <span class="brand-icon" aria-hidden="true">▶</span>
          <span class="brand-text">Flip<span class="brand-accent">Play</span></span>
        </a>

        <nav class="nav-links" aria-label="Navigasi utama">
          <a href="index.html" class="nav-link ${activePage === 'home' ? 'active' : ''}">
            Beranda
          </a>
          ${
            isCreator
              ? `<a href="creator-studio.html" id="creator-studio-menu" class="nav-link nav-link-studio ${activePage === 'studio' ? 'active' : ''}">
                  ✦ Creator Studio
                </a>`
              : ''
          }
        </nav>

        <div class="nav-actions">
          ${
            token
              ? `
                <div class="user-pill">
                  <span class="user-name">${escapeHtml(userDisplay)}</span>
                  <span class="role-badge role-${escapeHtml(role || 'user')}">${escapeHtml(role || 'user')}</span>
                </div>
                <button type="button" id="logout-btn" class="btn btn-outline btn-sm">Logout</button>
              `
              : `
                <a href="login.html" class="btn btn-ghost btn-sm ${activePage === 'login' ? 'active' : ''}">Masuk</a>
                <a href="register.html" class="btn btn-primary btn-sm ${activePage === 'register' ? 'active' : ''}">Daftar</a>
              `
          }
        </div>
      </div>
    </header>
  `;

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      logoutBtn.disabled = true;
      logoutBtn.textContent = 'Keluar...';
      showToast('Mengakhiri sesi...', 'info');
      await logout();
    });
  }
}
