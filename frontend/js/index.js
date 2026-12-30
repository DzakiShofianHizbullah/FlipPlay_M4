import { APP_CONFIG } from './config.js';
import {
  apiFetch,
  escapeHtml,
  formatDate,
  formatViews,
  safeUrl,
} from './api.js';
import { getToken, getUserRole, renderNavigation } from './auth.js';

let currentPage = 1;
let currentCategory = '';
let currentSearch = '';
let currentItems = [];

const listEl = document.getElementById('content-list');
const statusEl = document.getElementById('status-message');
const paginationEl = document.getElementById('pagination');
const heroActionsEl = document.getElementById('hero-actions');
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const categoryPills = document.getElementById('category-pills');

const detailModal = document.getElementById('detail-modal');
const detailTitle = document.getElementById('detail-title');
const detailBody = document.getElementById('detail-body');
const detailCloseBtn = document.getElementById('detail-close-btn');

renderNavigation('home');
renderHeroActions();
loadContents(1);

function renderHeroActions() {
  const token = getToken();
  const role = getUserRole();

  if (token && (role === 'creator' || role === 'admin')) {
    heroActionsEl.innerHTML = `
      <a href="creator-studio.html" class="btn btn-primary">✦ Buka Creator Studio</a>
    `;
  } else if (token) {
    heroActionsEl.innerHTML = `
      <span class="btn btn-outline" style="cursor:default;">Masuk sebagai User (Penonton)</span>
    `;
  } else {
    heroActionsEl.innerHTML = `
      <a href="register.html" class="btn btn-primary">Mulai Sekarang</a>
      <a href="login.html" class="btn btn-outline">Masuk</a>
    `;
  }
}

function renderSkeletons(count = 8) {
  listEl.innerHTML = Array.from({ length: count })
    .map(
      () => `
        <div class="skeleton-card" aria-hidden="true">
          <div class="skeleton skeleton-thumb"></div>
          <div class="card-body">
            <div class="skeleton skeleton-line"></div>
            <div class="skeleton skeleton-line short"></div>
          </div>
        </div>
      `
    )
    .join('');
}

async function loadContents(page = 1) {
  currentPage = page;
  statusEl.className = 'alert alert-info';
  statusEl.textContent = 'Memuat konten FlipPlay dari API...';
  statusEl.classList.remove('hidden');
  paginationEl.innerHTML = '';
  renderSkeletons(APP_CONFIG.defaultPerPage);

  try {
    const params = new URLSearchParams({
      page: String(page),
      per_page: String(APP_CONFIG.defaultPerPage),
    });

    if (currentCategory) params.set('category', currentCategory);
    if (currentSearch) params.set('search', currentSearch);

    const result = await apiFetch(`/contents?${params.toString()}`);
    currentItems = result?.data || [];
    statusEl.classList.add('hidden');

    if (currentItems.length === 0) {
      listEl.innerHTML = `
        <div class="state-box" style="grid-column: 1 / -1;">
          <h3>Konten tidak ditemukan</h3>
          <p>Belum ada konten yang sesuai dengan pencarian atau kategori yang dipilih.</p>
          ${
            currentCategory || currentSearch
              ? `<button type="button" id="reset-filter-btn" class="btn btn-outline btn-sm">Tampilkan Semua</button>`
              : ''
          }
        </div>
      `;
      const resetBtn = document.getElementById('reset-filter-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          currentCategory = '';
          currentSearch = '';
          searchInput.value = '';
          document.querySelectorAll('#category-pills .pill').forEach((p, idx) => {
            p.classList.toggle('active', idx === 0);
          });
          loadContents(1);
        });
      }
      return;
    }

    listEl.innerHTML = currentItems.map(renderContentCard).join('');

    listEl.querySelectorAll('.content-card').forEach((card) => {
      card.addEventListener('click', () => {
        const id = Number(card.dataset.id);
        openDetailModal(id);
      });
    });

    renderPagination(result.meta);
  } catch (error) {
    listEl.innerHTML = `
      <div class="state-box" style="grid-column: 1 / -1;">
        <h3>Gagal memuat konten</h3>
        <p>${escapeHtml(error.message)}</p>
        <button type="button" id="retry-btn" class="btn btn-primary btn-sm">Coba Lagi</button>
      </div>
    `;
    statusEl.className = 'alert alert-error';
    statusEl.textContent = `Error: ${error.message}`;
    statusEl.classList.remove('hidden');

    document.getElementById('retry-btn')?.addEventListener('click', () => loadContents(currentPage));
  }
}

function renderContentCard(item) {
  const coverUrl = safeUrl(item.file_url);
  const mediaIcon = item.media_type === 'audio' ? '♪' : item.media_type === 'series' ? '▤' : '▶';
  const creatorName = item.creator?.name || 'Kreator FlipPlay';

  return `
    <article class="content-card" data-id="${escapeHtml(item.id)}" tabindex="0">
      <div class="card-thumb">
        ${
          coverUrl
            ? `<img src="${escapeHtml(coverUrl)}" alt="${escapeHtml(item.title)}" loading="lazy">`
            : ''
        }
        <span class="thumb-badge">${mediaIcon} ${escapeHtml(item.category)}</span>
        ${
          item.duration
            ? `<span class="thumb-duration">${escapeHtml(item.duration)}</span>`
            : ''
        }
      </div>
      <div class="card-body">
        <h3 class="card-title">${escapeHtml(item.title)}</h3>
        <p class="card-desc">${escapeHtml(item.description)}</p>
        <div class="card-meta">
          <span class="card-creator">${escapeHtml(creatorName)}</span>
          <span>${escapeHtml(formatViews(item.views_count))}</span>
        </div>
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
  prevBtn.addEventListener('click', () => {
    loadContents(meta.current_page - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  const info = document.createElement('span');
  info.className = 'page-info';
  info.textContent = `Halaman ${meta.current_page} dari ${meta.last_page} (${meta.total} konten)`;

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'btn btn-outline btn-sm';
  nextBtn.textContent = 'Berikutnya →';
  nextBtn.disabled = meta.current_page >= meta.last_page;
  nextBtn.addEventListener('click', () => {
    loadContents(meta.current_page + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  paginationEl.append(prevBtn, info, nextBtn);
}

async function openDetailModal(contentId) {
  const cached = currentItems.find((item) => item.id === contentId);
  if (cached) {
    renderDetailContent(cached);
    detailModal.classList.remove('hidden');
  }

  try {
    const response = await apiFetch(`/contents/${contentId}`);
    if (response?.data) {
      renderDetailContent(response.data);
    }
  } catch (error) {
    if (!cached) {
      detailBody.innerHTML = `<div class="alert alert-error">${escapeHtml(error.message)}</div>`;
      detailModal.classList.remove('hidden');
    }
  }
}

function renderDetailContent(item) {
  const coverUrl = safeUrl(item.file_url);
  detailTitle.textContent = item.title;

  detailBody.innerHTML = `
    ${coverUrl ? `<img class="detail-cover" src="${escapeHtml(coverUrl)}" alt="${escapeHtml(item.title)}">` : ''}
    <div class="detail-meta">
      <span class="detail-tag">${escapeHtml(item.category)}</span>
      <span class="detail-tag">${escapeHtml(item.media_type)}</span>
      ${item.duration ? `<span class="detail-tag">⏱ ${escapeHtml(item.duration)}</span>` : ''}
      <span>• ${escapeHtml(formatViews(item.views_count))}</span>
      <span>• ${escapeHtml(formatDate(item.created_at))}</span>
    </div>
    <p style="margin: 0 0 14px; color: var(--text-muted);">${escapeHtml(item.description)}</p>
    <p style="margin: 0 0 14px; font-size: 0.9rem;">
      Kreator: <strong>${escapeHtml(item.creator?.name || '-')}</strong>
    </p>
    ${
      coverUrl
        ? `<a href="${escapeHtml(coverUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
            ↗ Buka URL File Cover dari API
          </a>`
        : ''
    }
  `;
}

function closeDetailModal() {
  detailModal.classList.add('hidden');
}

detailCloseBtn.addEventListener('click', closeDetailModal);
detailModal.addEventListener('click', (event) => {
  if (event.target === detailModal) closeDetailModal();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !detailModal.classList.contains('hidden')) {
    closeDetailModal();
  }
});

// Event listener filter kategori
categoryPills.addEventListener('click', (event) => {
  const pill = event.target.closest('.pill');
  if (!pill) return;

  categoryPills.querySelectorAll('.pill').forEach((p) => p.classList.remove('active'));
  pill.classList.add('active');
  currentCategory = pill.dataset.category || '';
  loadContents(1);
});

// Event listener pencarian
searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  currentSearch = searchInput.value.trim();
  loadContents(1);
});
