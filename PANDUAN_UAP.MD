# Panduan Ringkas UAP FlipPlay (Bahasa Santai / Pemula)

Panduan ini dibuat supaya kamu siap 100% dari **Pra-UAP → Hari-H (45 Menit) → Demo Postman → Pasca-UAP**, termasuk buat kamu yang **belum pernah pakai Postman**.

---

## 1. Panduan Postman dari NOL (WAJIB untuk UAP — Nilai 10%!)

### A. Install & Import (5 menit)
1. Download & install **Postman Desktop** dari https://www.postman.com/downloads/ *(klik Skip sign-in / Create account gratis kalau diminta)*.
2. Buka Postman → klik tombol **`Import`** (pojok kiri atas).
3. Drag & drop **2 file** ini dari folder `D:\flipplay-modul6`:
   - `FlipPlay_Modul6.postman_collection.json`
   - `FlipPlay_Local.postman_environment.json`
4. Lihat **pojok kanan atas** Postman → klik dropdown environment → pilih **`FlipPlay Local`**.

### B. Cara Menjalankan Pengujian (Urutan Demo ke Aslab)
Pastikan `php artisan serve` sedang menyala di terminal backend (`http://127.0.0.1:8000`).

1. **`0. Health Check` → `API Status (200)`** → klik **Send** → lihat tab **Test Results** muncul hijau **`PASS`**.
2. **`1. Autentikasi (JWT)`:**
   - Klik **`Login Creator — Dzaki (200)`** → **Send** *(token otomatis tersimpan ke `creator_token`!)*.
   - Klik **`Login User — Rina (200)`** → **Send** *(token otomatis tersimpan ke `user_token`, tidak menimpa token Dzaki!)*.
   - Klik **`Me — Profil Aktif (200)`** → **Send**.
3. **`2. Konten Publik`:**
   - Klik **`List Konten Paginated (200)`** → **Send**.
   - Klik **`Detail Konten (200)`** → **Send**.
4. **`3. Creator Studio (Protected)`:**
   - Klik **`Daftar Konten Saya (200)`** → **Send**.
   - Klik **`Tambah Konten — FormData + Upload (201)`** → buka tab **`Body`** → di baris `cover_file` klik **`Select Files`** → pilih 1 gambar `.png`/`.jpg` (maks 2 MB) → klik **Send**. *(`content_id` otomatis tersimpan!)*
   - Klik **`Update Konten — Method Spoofing PATCH (200)`** → **Send**.
   - Klik **`Hapus Konten (200)`** → **Send**.
5. **`4. Pengujian Error (401, 403, 422)`:**
   - Klik satu per satu: **`Login Password Salah (401)`**, **`Akses /auth/me Tanpa Token (401)`**, **`User Akses Creator Studio (403)`**, **`Tambah Konten Form Kosong (422)`** → semuanya hijau **`PASS`**!
6. **`5. Logout (Blacklist Token)`:**
   - Klik **`Logout Creator (200)`** → **Send** *(jalankan paling akhir!)*.

> **Tips cepat saat UAP:** Kalau nanti ada endpoint baru dari *Development Challenge*, klik titik tiga (`...`) di folder collection → **Add request** → isi URL `{{base_url}}/endpoint-baru` → kalau butuh login, di tab **Headers** tambahkan:
> - `Accept` : `application/json`
> - `Authorization` : `Bearer {{creator_token}}` *(atau `{{user_token}}`)*
> Lalu klik **`Ctrl + S`** dan **Export** ulang collection ke folder proyek sebelum push ke GitHub!

---

## 2. Langkah Push ke GitHub (WAJIB Pra-UAP!)

1. Buka **github.com** → klik **`+`** → **New repository** → beri nama (misal `flipplay-uap`) → **Public** → **jangan centang** README/.gitignore → klik **Create repository**.
2. Di terminal VS Code, ketik satu per satu:
   ```powershell
   cd D:\flipplay-modul6
   git init
   git add .
   git status
   ```
   **Cek keamanan:** pastikan **`backend/.env`** dan **`backend/vendor/`** **TIDAK** muncul di daftar file `git status`!
3. Lanjutkan:
   ```powershell
   git commit -m "Pra-UAP: FlipPlay lengkap + Postman Collection"
   git branch -M main
   git remote add origin https://github.com/USERNAME/NAMA-REPO.git
   git push -u origin main
   ```
4. Refresh halaman GitHub, pastikan file `README.md`, `API.md`, `FlipPlay_Modul6.postman_collection.json`, `backend/`, dan `frontend/` tampil — **tanpa `backend/.env`**.
5. **Kumpulkan link GitHub ke spreadsheet pengumpulan dari aslab!**

---

## 3. Checklist Hari-H UAP (45 Menit)

- [ ] **Sebelum waktu mulai:** Terminal 1 (`cd backend` → `php artisan serve`) & Terminal 2 (`cd frontend` → `php -S 127.0.0.1:5500`) sudah nyala, Postman sudah terbuka.
- [ ] **Menit 0–5:** Pahami soal *Development Challenge* (fitur, role yang boleh akses, data yang disimpan).
- [ ] **Menit 5–25:** Implementasi backend (`migration`/`model`/`controller`/`routes/api.php`) + frontend (`apiFetch` di `frontend/js/`). Ingat: semua secret tetap di `.env`!
- [ ] **Menit 25–35:** Uji fitur baru di browser **DAN** tambahkan request barunya ke Postman Collection lalu klik **Send**.
- [ ] **Menit 35–45:** Pahami alur kode (tombol frontend → `apiFetch` → `routes/api.php` → Controller → Database) karena **Pemahaman = 40%**!

---

## 4. Checklist Pasca-UAP (Setelah Selesai)

- [ ] Buka `README.md` → isi bagian **`## Pasca-UAP — Development Challenge`** (deskripsi fitur baru + daftar bagian belum selesai/kendala jika ada).
- [ ] Export ulang Postman Collection bila kamu menambahkan request baru.
- [ ] Push perubahan ke GitHub:
  ```powershell
  cd D:\flipplay-modul6
  git add .
  git commit -m "Pasca-UAP: implementasi Development Challenge & update README"
  git push
  ```