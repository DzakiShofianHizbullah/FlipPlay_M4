# FlipPlay — Praktikum Pemrograman Web (UAP)

FlipPlay adalah aplikasi katalog dan manajemen konten media (video pendek, podcast, tutorial, musik, dokumenter, gaming) yang dibangun dengan REST API Laravel dan frontend HTML/CSS/JavaScript murni. Repository ini merupakan kelanjutan proyek praktikum Modul 4–6 sebagai dasar pengerjaan Ujian Akhir Praktikum (UAP).

## Teknologi
- Backend: PHP 8.3, Laravel 13, JWT Auth (`php-open-source-saver/jwt-auth`), SQLite (bisa diganti MySQL)
- Frontend: HTML, CSS, JavaScript (ES Modules + `fetch` API)
- Dokumentasi & Testing: `README.md`, `API.md`, `.env.example`, Postman

## Akun Demo
Password semua akun: `password123`

| Role | Nama | Email | Akses |
| --- | --- | --- | --- |
| `user` | Rina Penonton | `user@flipplay.test` | Lihat katalog saja |
| `creator` | Dzaki | `creator@flipplay.test` | Akses Creator Studio (konten sendiri) |
| `creator` | Sari Studio | `sari@flipplay.test` | Akses Creator Studio (konten sendiri) |
| `admin` | Admin FlipPlay | `admin@flipplay.test` | Akses Creator Studio (semua konten) |

## Fitur & Cara Penggunaan

1. **Katalog Konten (`index.html`)**
   - Menampilkan daftar konten dari API `GET /api/contents` dengan pagination, pencarian, dan filter kategori.
   - Klik salah satu kartu konten untuk membuka detail dan link gambar cover dari server.

2. **Login, Register & Logout (`login.html`, `register.html`)**
   - Register membuat akun baru dengan role `user`.
   - Login menyimpan token JWT dan role di `localStorage`.
   - Logout memanggil `POST /api/auth/logout` untuk mem-blacklist token di server sekaligus menghapus data sesi di browser.

3. **Hak Akses / RBAC & Route Guard**
   - Menu Creator Studio disembunyikan untuk guest dan role `user`.
   - Membuka `creator-studio.html` langsung tanpa izin akan diarahkan kembali ke halaman login.
   - Proteksi tetap dijalankan di backend melalui middleware `role:creator,admin` (respons `403`).

4. **Creator Studio (`creator-studio.html`)**
   - Tambah konten baru lengkap dengan upload gambar cover (`jpg`, `jpeg`, `png`, `webp`, maks. 2 MB) menggunakan `FormData`.
   - Edit konten menggunakan `POST` + `_method=PATCH` (gambar lama tetap dipakai kalau tidak memilih file baru).
   - Hapus konten dilengkapi dialog konfirmasi.
   - Validasi `422` tampil langsung di bawah masing-masing input, dan tombol submit dinonaktifkan selama request berjalan.

## Cara Menjalankan Proyek

### Backend
```bash
cd backend
composer install
copy .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed
php artisan storage:link
php artisan serve
```
Server API berjalan di `http://127.0.0.1:8000` (base URL: `http://127.0.0.1:8000/api`).

Catatan: jika ingin memakai MySQL, ubah `DB_CONNECTION=mysql` beserta konfigurasi `DB_*` di `backend/.env` lalu jalankan `php artisan migrate --seed`. Konfigurasi sensitif (`APP_KEY`, `JWT_SECRET`, database) disimpan di `.env` dan tidak di-push ke GitHub.

### Frontend
Buka terminal baru:
```bash
cd frontend
php -S 127.0.0.1:5500
```
Buka browser di `http://127.0.0.1:5500/index.html`. Jika alamat API berubah, sesuaikan variabel `API_BASE_URL` di `frontend/js/config.js`.

## Dokumentasi Endpoint API
Daftar lengkap request, response, dan kode error ada di [API.md](./API.md).

| Method | Endpoint | Auth | Role | Keterangan |
| --- | --- | --- | --- | --- |
| `GET` | `/api` | Tidak | Public | Cek status API |
| `POST` | `/api/auth/register` | Tidak | Public | Registrasi akun baru (`user`) |
| `POST` | `/api/auth/login` | Tidak | Public | Login & ambil token JWT |
| `GET` | `/api/auth/me` | Ya | Semua login | Profil user aktif |
| `POST` | `/api/auth/logout` | Ya | Semua login | Logout & blacklist token |
| `GET` | `/api/contents` | Tidak | Public | List konten (paginated, search, filter) |
| `GET` | `/api/contents/{id}` | Tidak | Public | Detail konten & `file_url` |
| `GET` | `/api/creator/contents` | Ya | `creator`, `admin` | Daftar konten milik creator |
| `POST` | `/api/contents` | Ya | `creator`, `admin` | Tambah konten + upload cover |
| `PATCH` | `/api/contents/{id}` | Ya | `creator`, `admin` | Ubah konten (`POST` + `_method=PATCH`) |
| `DELETE` | `/api/contents/{id}` | Ya | `creator`, `admin` | Hapus konten dan file cover |

## Pengujian API (Postman)
1. Import `FlipPlay_Modul6.postman_collection.json` dan `FlipPlay_Local.postman_environment.json` ke Postman.
2. Pilih environment `FlipPlay Local` di pojok kanan atas.
3. Jalankan request secara berurutan dari folder `0` sampai `5` (termasuk pengujian error `401`, `403`, dan `422`).

## Status & Catatan Pasca-UAP
Bagian ini akan diperbarui setelah pelaksanaan UAP dengan ringkasan fitur Development Challenge serta kendala atau bagian yang belum selesai (jika ada).