# FlipPlay — Praktikum Pemrograman Web (Modul 1–6 & UAP)

Aplikasi **FlipPlay** lengkap (Backend Laravel REST API + Frontend JavaScript Murni) yang mengikuti ketentuan **Modul 6 — Integrasi Frontend, Dokumentasi & Deployment** serta siap digunakan sebagai proyek dasar **Ujian Akhir Praktikum (UAP)**.

## Deskripsi Project

FlipPlay adalah platform katalog dan pengelolaan konten media (video pendek, podcast, tutorial, musik, dokumenter, gaming) dengan pemisahan hak akses berbasis JWT:
- **Pengunjung / User (`role: user`)**: dapat menjelajahi katalog konten dengan pencarian, filter kategori, pagination, dan modal detail, tetapi tidak dapat melihat maupun mengakses Creator Studio.
- **Creator (`role: creator` / `admin`)**: memiliki akses ke **Creator Studio** untuk menambahkan konten baru dengan upload gambar cover (`FormData`), mengubah konten (`_method=PATCH` method spoofing), dan menghapus konten dengan konfirmasi.

## Teknologi yang Digunakan

- **Backend**: PHP 8.3, Laravel 13, JWT Auth (`php-open-source-saver/jwt-auth`), SQLite (default lokal) / MySQL (opsional production)
- **Frontend**: HTML5, CSS3, JavaScript Murni (ES Modules + `fetch` API terpusat lewat `apiFetch`)
- **Dokumentasi & Pengujian API**: Markdown (`README.md`, `API.md`), `.env.example`, Postman Collection v2.1

## Akun Demo

Password semua akun demo: **`password123`**

| Role | Nama | Email | Password | Akses Creator Studio |
| --- | --- | --- | --- | --- |
| `user` | Rina Penonton | `user@flipplay.test` | `password123` | Tidak (ditolak `403` / redirect ke login) |
| `creator` | Dzaki | `creator@flipplay.test` | `password123` | Ya (konten milik sendiri) |
| `creator` | Sari Studio | `sari@flipplay.test` | `password123` | Ya (konten milik sendiri) |
| `admin` | Admin FlipPlay | `admin@flipplay.test` | `password123` | Ya (semua konten) |

## Daftar Fitur & Cara Penggunaannya

1. **Katalog Konten Publik (`index.html`)**
   - Menampilkan daftar konten asli dari database via `GET /api/contents` lengkap dengan skeleton loading dan pagination (`Sebelumnya` / `Berikutnya`).
   - Gunakan tombol kategori atau kolom pencarian untuk menyaring konten.
   - Klik kartu konten untuk membuka **Detail Modal** dan tautan langsung **Buka URL File Cover dari API**.
2. **Autentikasi JWT (`register.html`, `login.html`, tombol `Logout`)**
   - Registrasi akun baru otomatis memperoleh role `user`.
   - Login menyimpan `token` JWT dan `userRole` di `localStorage` (tersedia tombol isi cepat akun demo di halaman login).
   - Logout memanggil `POST /api/auth/logout` untuk mem-blacklist token di server sekaligus menghapus sesi di browser.
3. **Role-Based Access Control (RBAC) & Route Guard**
   - Menu **Creator Studio** disembunyikan dari pengunjung dan role `user`.
   - Akses langsung ke `creator-studio.html` tanpa login atau sebagai `user` otomatis dialihkan ke `login.html` dengan pesan error yang jelas.
   - Backend middleware (`role:creator,admin`) tetap menolak request ilegal dengan HTTP **`403 Forbidden`**.
4. **Creator Studio — CRUD & Upload File (`creator-studio.html`)**
   - **Tambah konten** (`POST /api/contents` via `FormData`): isi form + pilih gambar cover (`jpg`/`jpeg`/`png`/`webp`, maks. 2 MB), tersedia preview gambar dan anti double-submit.
   - **Validasi `422` per field**: form menggunakan `novalidate` sehingga submit kosong/tidak valid menampilkan pesan error backend tepat di bawah setiap field.
   - **Edit konten** (`POST /api/contents/{id}` + `_method=PATCH`): file cover bersifat opsional; bila dikosongkan gambar lama tetap dipertahankan.
   - **Hapus konten** (`DELETE /api/contents/{id}`): menampilkan dialog konfirmasi sebelum menghapus data dan file cover.
5. **Penanganan Error & Keamanan**
   - `apiFetch` mencegat HTTP **`401`** secara global dan mengarahkan pengguna kembali ke login dengan pesan sesi berakhir.
   - Rendering konten menggunakan sanitasi `escapeHtml()` untuk mencegah celah XSS.
   - Kredensial sensitif (`APP_KEY`, `JWT_SECRET`, database) disimpan di `.env` dan tidak di-commit ke GitHub.

## Struktur Folder

```text
flipplay-modul6/
├── backend/                               # REST API Laravel + JWT + File Upload + CORS
│   ├── app/Http/Controllers/Api/          # AuthController & ContentController
│   ├── app/Http/Middleware/               # RoleMiddleware (RBAC)
│   ├── app/Http/Requests/                 # StoreContentRequest (validasi POST & PATCH)
│   ├── app/Http/Resources/                # ContentResource (menyertakan file_url)
│   ├── app/Models/                        # User (JWTSubject) & Content
│   ├── config/cors.php                    # Konfigurasi CORS (local & production)
│   ├── database/migrations/               # Migrasi users.role & contents
│   ├── database/seeders/                  # Seeder akun demo (Dzaki, Rina, Sari, Admin) & 10 konten
│   ├── routes/api.php                     # Daftar route API FlipPlay
│   └── .env.example
├── frontend/                              # Frontend Statis HTML/CSS/JS Murni
│   ├── css/style.css                      # Styling responsif dark cinematic FlipPlay
│   ├── js/config.js                       # Konfigurasi terpusat API_BASE_URL
│   ├── js/api.js                          # Wrapper terpusat apiFetch + helper error/UI/XSS
│   ├── js/auth.js                         # Login, Register, Logout, Route Guard, Navbar
│   ├── js/index.js                        # Logika halaman utama (GET, search, filter, paging)
│   ├── js/login.js                        # Logika halaman login & banner notice redirect
│   ├── js/register.js                     # Logika halaman register & error 422 per field
│   ├── js/creator-studio.js               # Logika Creator Studio (FormData, PATCH, DELETE)
│   ├── index.html                         # Halaman utama katalog konten FlipPlay
│   ├── login.html                         # Halaman login
│   ├── register.html                      # Halaman register
│   ├── creator-studio.html                # Halaman Creator Studio (protected route)
│   └── .env.example
├── .vscode/settings.json                  # Ignore backend & SQLite di VS Code Live Server
├── API.md                                 # Dokumentasi lengkap endpoint API
├── FlipPlay_Modul6.postman_collection.json # Koleksi pengujian Postman
├── .env.example                           # Contoh environment root
├── .gitignore                             # Blokir .env, vendor, log, dan zip dari GitHub
└── README.md
```

## Cara Instalasi & Menjalankan Backend

Masuk ke folder `backend`:

```bash
cd backend
composer install
# Windows PowerShell/CMD: copy .env.example .env
# Mac/Linux/Git Bash    : cp .env.example .env
copy .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

Backend berjalan di `http://127.0.0.1:8000` (API base URL: `http://127.0.0.1:8000/api`).

> **Catatan Windows (XAMPP):** Jika muncul `'php' is not recognized`, pastikan `C:\xampp\php` (PHP 8.3+) sudah ditambahkan ke **Environment Variables → Path** lalu restart VS Code, atau ganti perintah `php` dengan `C:\xampp\php\php.exe`.

> **Catatan Database MySQL (opsional):** Default `.env` menggunakan SQLite agar langsung berjalan tanpa setup database. Untuk menggunakan MySQL/phpMyAdmin, ubah `DB_CONNECTION=mysql` serta isi `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD` di `backend/.env`, lalu jalankan `php artisan migrate --seed`.

## Cara Menjalankan Frontend

Buka **terminal baru** (biarkan terminal backend tetap berjalan), lalu jalankan salah satu cara berikut:

1. **Direkomendasikan — PHP Built-in Server** *(tidak auto-reload saat SQLite berubah)*:
   ```bash
   cd frontend
   php -S 127.0.0.1:5500
   ```
   Lalu buka browser ke **`http://127.0.0.1:5500/index.html`** *(tanpa `/frontend/` di URL)*.
2. **VS Code Live Server**: pastikan `.vscode/settings.json` mengabaikan perubahan `backend/` & `*.sqlite`, lalu klik kanan `frontend/index.html` → **Open with Live Server**.
3. **Python**: `cd frontend` → `python -m http.server 5500` → buka `http://127.0.0.1:5500/index.html`.

Jika alamat backend berbeda, cukup ubah satu baris di `frontend/js/config.js`:

```js
export const API_BASE_URL =
  window.__FLIPPLAY_API_BASE_URL__ || 'http://localhost:8000/api';
```

## Ringkasan Dokumentasi Endpoint API

Detail lengkap (request body, contoh JSON, kode error) tersedia di [API.md](./API.md).

| Method | Endpoint | Auth | Role | Deskripsi |
| --- | --- | --- | --- | --- |
| `GET` | `/api` | Tidak | Public | Cek status API FlipPlay |
| `POST` | `/api/auth/register` | Tidak | Public | Registrasi akun baru (role `user`) & return JWT |
| `POST` | `/api/auth/login` | Tidak | Public | Login & mengembalikan `user` + `token` JWT |
| `GET` | `/api/auth/me` | Ya (Bearer) | Semua login | Menampilkan profil pengguna aktif |
| `POST` | `/api/auth/logout` | Ya (Bearer) | Semua login | Mem-blacklist token JWT saat ini |
| `GET` | `/api/contents`