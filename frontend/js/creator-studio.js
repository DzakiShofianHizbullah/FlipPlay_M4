import {
  apiFetch,
  clearFieldErrors,
  escapeHtml,
  formatDate,
  formatViews,
  safeUrl,
  setButtonLoading,
  showFieldErrors,
  showToast,
} from './api.js';
import { getProfile, renderNavigation, requireCreatorAccess } from './auth.js';

// Route guard: redirect ke login jika belum login atau role adalah "user"
if (!requireCreatorAccess()) {
  throw new Error('Redirecting to login...');
}

renderNavigation('studio');

let currentPage = 1;
let studioItems = [];

const studioAlertEl = document.getElementById('studio-alert');
const studioSubtitleEl = document.getElementById('studio-subtitle');
const listStatusEl = document.getElementById('studio-list-status');
const listEl = document.getElementById('studio-content-list');
const countEl = document.getElementById('studio-count');
const paginationEl = document.getElementById('studio-pagination');
const refreshBtn = document.getElementById('refresh-studio-btn');

// Form Tambah
const createForm = document.getElementById('create-content-form');
const createSubmitBtn = document.getElementById('create-submit-btn');
const createFileInput = document.getElementById('cover_file');
const createPreview = document.getElementById('create-preview');

// Modal Edit
const editModal = document.getElementById('edit-modal');
const editForm = document.getElementById('edit-content-form');
const editIdInput = document.getElementById('edit-id');
const editSubmitBtn = document.getElementById('edit-submit-btn');
const editCloseBtn = document.getElementById('edit-close-btn');
const editCancelBtn = document.getElementById('edit-cancel-btn');
const editFileInput = document.getElementById('edit-cover_file');
const editPreview = document.getElementById('edit-preview');

function showStudioAlert(message, type = 'error') {
  studioAlertEl.className = `alert alert-${type}`;
  studioAlertEl.textContent = message;
  studioAlertEl.classList.remove('hidden');
}

function hideStudioAlert() {
  studioAlertEl.classList.add('hidden');
}

function bindImagePreview(fileInput, previewEl) {
  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file) {
      previewEl.innerHTML = '';
      previewEl.classList.add('hidden');
      return;
    }

    if (!file.type.startsWith('image/')) {
      previewEl.innerHTML = '';
      previewEl.classList.add('hidden');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = document.createElement('img');
      img.src = e.target.result;
      img.alt = 'Preview cover gambar';
      previewEl.innerHTML = '';
      previewEl.appendChild(img);
      previewEl.classList.remove('hidden');
    };
    reader.readAsDataURL(file);
  });
}

bindImagePreview(createFileInput, createPreview);
bindImagePreview(editFileInput, editPreview);

// Verifikasi token aktif ke backend (GET /api/auth/me) & muat daftar konten
async function initStudio() {
  try {
    const user = await getProfile();
    if (user) {
      renderNavigation('studio');
      studioSubtitleEl.textContent =
        user.role === 'admin'
          ? `Halo ${user.name} (Admin) — mengelola seluruh konten FlipPlay.`
          : `Halo ${user.name} — kelola dan publikasikan konten FlipPlay milikmu.`;

      if (user.role !== 'creator' && user.role !== 'admin') {
        showStudioAlert(
          'Akses ditolak (403): Akun kamu tidak memiliki izin Creator Studio.',
          'error'
        );
        return;
      }
    }
    await loadMyContents(1);
  } catch (error) {
    if (error.status === 401) return; // Sudah ditangani handleExpiredSession()
    if (error.status === 403) {
      showStudioAlert(
        `Akses ditolak (403): ${error.message}`,
        'error'
      );
      return;
    }
    showStudioAlert(`Gagal memverifikasi sesi: ${error.message}`, 'error');
  }
}

async function loadMyContents(page = 1) {
  currentPage = page;
  listStatusEl.className = 'alert alert-info';
  listStatusEl.textContent = 'Memuat daftar konten...';
  listStatusEl.classList.remove('hidden');
  paginationEl.innerHTML = '';

  try {
    const result = await apiFetch(`/creator/contents?page=${page}&per_page=6`);
    studioItems = result?.data || [];
    listStatusEl.classList.add('hidden');
    countEl.textContent = `${result?.meta?.total ?? studioItems.length} total`;

    if (studioItems.length === 0) {
      listEl.innerHTML = `
        <div class="state-box">
          <h3>Belum ada konten</h3>
          <p>Gunakan form di sebelah kiri untuk mengunggah konten pertamamu ke FlipPlay.</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = studioItems.map(renderStudioItem).join('');

    listEl.querySelectorAll('[data-action="edit"]').forEach((btn) => {
      btn.addEventListener('click', () => openEditModal(Number(btn.dataset.id)));
    });

    listEl.querySelectorAll('[data-action="delete"]').forEach((btn) => {
      btn.addEventListener('click', () => deleteContent(Number(btn.dataset.id), btn));
    });

    renderPagination(result.meta);
  } catch (error) {
    if (error.status === 401) return; // Ditangani global oleh apiFetch
    listStatusEl.className = `alert alert-error`;
    listStatusEl.textContent =
      error.status === 403
        ? `Akses ditolak (403): ${error.message}`
        : `Gagal memuat data: ${error.message}`;
    listStatusEl.classList.remove('hidden');

    if (error.status === 403) {
      showStudioAlert(
        `Akses ditolak (403): ${error.message}`,
        'error'
      );
    }
  }
}

function renderStudioItem(item) {
  const coverUrl = safeUrl(item.file_url);
  return `
    <article class="studio-item">
      <div class="studio-item-thumb">
        ${
          coverUrl
            ? `<img src="${escapeHtml(coverUrl)}" alt="${escapeHtml(item.title)}" loading="lazy">`
            : ''
        }
      </div>
      <div class="studio-item-info">
        <h3>${escapeHtml(item.title)}</h3>
        <div class="studio-item-meta">
          <span><strong>${escapeHtml(item.category)}</strong></span>
          <span>• ${escapeHtml(item.media_type)}</span>
          ${item.duration ? `<span>• ${escapeHtml(item.duration)}</span>` : ''}
          <span>• ${escapeHtml(formatViews(item.views_count))}</span>
          <span>• ${escapeHtml(formatDate(item.created_at))}</span>
        </div>
        ${
          coverUrl
            ? `<a class="studio-item-link" href="${escapeHtml(coverUrl)}" target="_blank" rel="noopener noreferrer">
                ↗ Lihat File Cover (URL API)
              </a>`
            : ''
        }
      </div>
      <div class="studio-item-actions">
        <button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="${escapeHtml(item.id)}">
          Edit
        </button>
        <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${escapeHtml(item.id)}">
          Hapus
        </button>
      </div>
    </article>
  `;
}

function renderPagination(meta) {
  paginationEl.innerHTML = '';
  if (!meta || meta.last_page <= 1) return;

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'btn btn-outline btn-sm';
  prevBtn.textContent = '← Sebelumnya';
  prevBtn.disabled = meta.current_page <= 1;
  prevBtn.addEventListener('click', () => loadMyContents(meta.current_page - 1));

  const info = document.createElement('span');
  info.className = 'page-info';
  info.textContent = `Hal. ${meta.current_page}/${meta.last_page}`;

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'btn btn-outline btn-sm';
  nextBtn.textContent = 'Berikutnya →';
  nextBtn.disabled = meta.current_page >= meta.last_page;
  nextBtn.addEventListener('click', () => loadMyContents(meta.current_page + 1));

  paginationEl.append(prevBtn, info, nextBtn);
}

// Tambah Konten Baru (POST dengan FormData)
createForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearFieldErrors(createForm);
  hideStudioAlert();
  setButtonLoading(createSubmitBtn, true, 'Menyimpan...');

  try {
    const formData = new FormData(createForm);
    const result = await apiFetch('/contents', {
      method: 'POST',
      body: formData,
    });

    createForm.reset();
    createPreview.innerHTML = '';
    createPreview.classList.add('hidden');
    showToast(result?.message || 'Konten berhasil ditambahkan.', 'success');
    await loadMyContents(1);
  } catch (error) {
    if (error.status === 401) return; // Redirect ke login oleh apiFetch
    if (error.status === 422 && error.body?.errors) {
      showFieldErrors(createForm, error.body.errors);
      showToast('Validasi gagal. Periksa error di bawah setiap field.', 'error');
    } else if (error.status === 403) {
      showStudioAlert(`Akses ditolak (403): ${error.message}`, 'error');
    } else {
      showStudioAlert(`Gagal menyimpan konten: ${error.message}`, 'error');
    }
  } finally {
    setButtonLoading(createSubmitBtn, false);
  }
});

// Buka Modal Edit
function openEditModal(contentId) {
  const item = studioItems.find((i) => i.id === contentId);
  if (!item) return;

  clearFieldErrors(editForm);
  editIdInput.value = item.id;
  editForm.title.value = item.title;
  editForm.category.value = item.category;
  editForm.media_type.value = item.media_type || 'video';
  editForm.duration.value = item.duration || '';
  editForm.description.value = item.description;
  editFileInput.value = '';

  const coverUrl = safeUrl(item.file_url);
  if (coverUrl) {
    const img = document.createElement('img');
    img.src = coverUrl;
    img.alt = item.title;
    editPreview.innerHTML = '';
    editPreview.appendChild(img);
    editPreview.classList.remove('hidden');
  } else {
    editPreview.innerHTML = '';
    editPreview.classList.add('hidden');
  }

  editModal.classList.remove('hidden');
}

function closeEditModal() {
  editModal.classList.add('hidden');
}

editCloseBtn.addEventListener('click', closeEditModal);
editCancelBtn.addEventListener('click', closeEditModal);
editModal.addEventListener('click', (event) => {
  if (event.target === editModal) closeEditModal();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !editModal.classList.contains('hidden')) {
    closeEditModal();
  }
});

// Update Konten (POST + _method=PATCH method spoofing untuk FormData upload file)
editForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearFieldErrors(editForm);
  hideStudioAlert();
  setButtonLoading(editSubmitBtn, true, 'Menyimpan...');

  const contentId = editIdInput.value;

  try {
    const formData = new FormData(editForm);
    // Method spoofing agar PHP mem-parsing multipart/form-data sebagai PATCH
    formData.append('_method', 'PATCH');

    // Jika tidak ada file baru dipilih, jangan kirim file kosong
    if (!editFileInput.files?.length) {
      formData.delete('cover_file');
    }

    const result = await apiFetch(`/contents/${contentId}`, {
      method: 'POST',
      body: formData,
    });

    closeEditModal();
    showToast(result?.message || 'Konten berhasil diperbarui.', 'success');
    await loadMyContents(currentPage);
  } catch (error) {
    if (error.status === 401) return; // Redirect ke login oleh apiFetch
    if (error.status === 422 && error.body?.errors) {
      showFieldErrors(editForm, error.body.errors, 'edit-');
      showToast('Validasi gagal saat memperbarui konten.', 'error');
    } else if (error.status === 403) {
      showStudioAlert(`Akses ditolak (403): ${error.message}`, 'error');
      closeEditModal();
    } else {
      showStudioAlert(`Gagal mengubah konten: ${error.message}`, 'error');
    }
  } finally {
    setButtonLoading(editSubmitBtn, false);
  }
});

// Hapus Konten dengan konfirmasi
async function deleteContent(contentId, button) {
  const confirmed = confirm(
    'Yakin ingin menghapus konten ini? Tindakan ini tidak bisa dibatalkan.'
  );
  if (!confirmed) return;

  hideStudioAlert();
  setButtonLoading(button, true, 'Menghapus...');

  try {
    const result = await apiFetch(`/contents/${contentId}`, {
      method: 'DELETE',
    });

    showToast(result?.message || 'Konten berhasil dihapus.', 'success');
    await loadMyContents(currentPage);
  } catch (error) {
    if (error.status === 401) return; // Redirect ke login oleh apiFetch
    if (error.status === 403) {
      showStudioAlert(`Akses ditolak (403): ${error.message}`, 'error');
    } else if (error.status === 404) {
      showToast('Konten tidak ditemukan, mungkin sudah dihapus sebelumnya.', 'error');
      await loadMyContents(currentPage);
    } else {
      showStudioAlert(`Gagal menghapus konten: ${error.message}`, 'error');
    }
  } finally {
    setButtonLoading(button, false);
  }
}

refreshBtn.addEventListener('click', () => loadMyContents(currentPage));

initStudio();
