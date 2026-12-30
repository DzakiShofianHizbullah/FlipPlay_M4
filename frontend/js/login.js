import {
  clearFieldErrors,
  setButtonLoading,
  showFieldErrors,
} from './api.js';
import { login, renderNavigation } from './auth.js';

renderNavigation('login');

const form = document.getElementById('login-form');
const submitBtn = document.getElementById('login-submit-btn');
const noticeEl = document.getElementById('login-notice');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');

showReasonNotice();

function showNotice(message, type = 'warning') {
  noticeEl.className = `alert alert-${type}`;
  noticeEl.textContent = message;
  noticeEl.classList.remove('hidden');
}

function showReasonNotice() {
  const params = new URLSearchParams(window.location.search);
  const reason = params.get('reason');

  const messages = {
    expired: {
      text: 'Sesi kamu telah berakhir atau token tidak valid (401). Silakan login kembali.',
      type: 'warning',
    },
    unauthenticated: {
      text: 'Silakan login terlebih dahulu untuk mengakses Creator Studio.',
      type: 'warning',
    },
    forbidden: {
      text: 'Akses ditolak (403): Halaman Creator Studio hanya dapat diakses oleh role Creator. Silakan login menggunakan akun Creator.',
      type: 'error',
    },
    logged_out: {
      text: 'Kamu telah berhasil logout. Token sesi lama telah dihapus.',
      type: 'success',
    },
  };

  if (reason && messages[reason]) {
    showNotice(messages[reason].text, messages[reason].type);
  }
}

// Isi cepat akun demo untuk mempermudah pengujian praktikum
document.querySelectorAll('.demo-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    emailInput.value = btn.dataset.email || '';
    passwordInput.value = btn.dataset.password || '';
    clearFieldErrors(form);
    noticeEl.classList.add('hidden');
  });
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearFieldErrors(form);
  noticeEl.classList.add('hidden');
  setButtonLoading(submitBtn, true, 'Memverifikasi...');

  try {
    const result = await login(emailInput.value.trim(), passwordInput.value);
    const role = result?.user?.role;

    if (role === 'creator' || role === 'admin') {
      window.location.href = 'creator-studio.html';
    } else {
      window.location.href = 'index.html';
    }
  } catch (error) {
    if (error.status === 422 && error.body?.errors) {
      showFieldErrors(form, error.body.errors);
      showNotice('Periksa kembali input email dan password.', 'error');
    } else {
      showNotice(error.message || 'Login gagal.', 'error');
    }
  } finally {
    setButtonLoading(submitBtn, false);
  }
});
