import {
  clearFieldErrors,
  setButtonLoading,
  showFieldErrors,
} from './api.js';
import { register, renderNavigation } from './auth.js';

renderNavigation('register');

const form = document.getElementById('register-form');
const submitBtn = document.getElementById('register-submit-btn');
const noticeEl = document.getElementById('register-notice');

function showNotice(message, type = 'error') {
  noticeEl.className = `alert alert-${type}`;
  noticeEl.textContent = message;
  noticeEl.classList.remove('hidden');
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearFieldErrors(form);
  noticeEl.classList.add('hidden');
  setButtonLoading(submitBtn, true, 'Mendaftarkan...');

  const payload = {
    name: form.name.value.trim(),
    email: form.email.value.trim(),
    password: form.password.value,
    password_confirmation: form.password_confirmation.value,
  };

  try {
    await register(payload);
    window.location.href = 'index.html';
  } catch (error) {
    if (error.status === 422 && error.body?.errors) {
      showFieldErrors(form, error.body.errors);
      showNotice('Terdapat kesalahan validasi. Periksa kolom yang ditandai merah.', 'error');
    } else {
      showNotice(error.message || 'Registrasi gagal.', 'error');
    }
  } finally {
    setButtonLoading(submitBtn, false);
  }
});
