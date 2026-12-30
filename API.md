# Dokumentasi Endpoint API — FlipPlay (Modul 6)

Base URL lokal: `http://localhost:8000/api`

Header umum untuk semua request:
- `Accept: application/json`
- `Authorization: Bearer <token>` (wajib pada endpoint dengan Auth = **Ya**)
- `Content-Type: application/json` (untuk body JSON; **jangan** diset manual ketika mengirim `FormData`)

---

## Ringkasan Endpoint

| Method | Endpoint | Auth | Role | Deskripsi |
| --- | --- | --- | --- | --- |
| `GET` | `/api` | Tidak | Public | Cek status server FlipPlay REST API |
| `POST` | `/api/auth/register` | Tidak | Public | Mendaftarkan akun baru (role otomatis `user`) |
| `POST` | `/api/auth/login` | Tidak | Public | Login dan mengembalikan token JWT + data user |
| `GET` | `/api/auth/me` | Ya (Bearer) | `user`, `creator`, `admin` | Menampilkan profil pengguna aktif |
| `POST` | `/api/auth/logout` | Ya (Bearer) | `user`, `creator`, `admin` | Mengakhiri sesi dan mem-blacklist token JWT |
| `GET` | `/api/contents` | Tidak | Public | Menampilkan daftar konten FlipPlay (paginated) |
| `GET` | `/api/contents/{id}` | Tidak | Public | Menampilkan detail satu konten & menambah jumlah tayangan |
| `GET` | `/api/creator/contents` | Ya (Bearer) | `creator`, `admin` | Daftar konten milik creator yang sedang login (admin: semua) |
| `POST` | `/api/contents` | Ya (Bearer) | `creator`, `admin` | Menambahkan konten baru dengan upload gambar (`FormData`) |
| `PATCH` | `/api/contents/{id}` | Ya (Bearer) | `creator`, `admin` | Mengubah konten milik sendiri (support `POST` + `_method=PATCH`) |
| `DELETE` | `/api/contents/{id}` | Ya (Bearer) | `creator`, `admin` | Menghapus konten milik sendiri dan file cover dari storage |

---

## Detail Autentikasi

> **Penting:** Response endpoint `/api/auth/*` mengembalikan `message`, `user`, dan `token` secara langsung di root JSON (**tidak** dibungkus `{ "data": ... }`).

### `POST /api/auth/register`
Request JSON:
```json
{
  "name": "Dina Pratama",
  "email": "dina@example.com",
  "password": "password123",
  "password_confirmation": "password123"
}
```
Response `201 Created`:
```json
{
  "message": "Registrasi berhasil.",
  "user": {
    "id": 5,
    "name": "Dina Pratama",
    "email": "dina@example.com",
    "role": "user"
  },
  "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

### `POST /api/auth/login`
Request JSON:
```json
{
  "email": "creator@flipplay.test",
  "password": "password123"
}
```
Response `200 OK`:
```json
{
  "message": "Login berhasil.",
  "user": {
    "id": 2,
    "name": "Dzaki",
    "email": "creator@flipplay.test",
    "role": "creator"
  },
  "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```
Response `401 Unauthorized`:
```json
{
  "message": "Email atau password salah."
}
```

### `GET /api/auth/me`
Header: `Authorization: Bearer <token>`

Response `200 OK`:
```json
{
  "user": {
    "id": 2,
    "name": "Dzaki",
    "email": "creator@flipplay.test",
    "role": "creator"
  }
}
```

### `POST /api/auth/logout`
Header: `Authorization: Bearer <token>`

Response `200 OK`:
```json
{
  "message": "Logout berhasil."
}
```

---

## Detail Konten FlipPlay

### `GET /api/contents`
Query parameter opsional:
- `page` (default: `1`)
- `per_page` (default: `8`, maks: `50`)
- `search` (pencarian di judul, deskripsi, atau kategori)
- `category` (`Video Pendek`, `Podcast`, `Tutorial`, `Musik`, `Dokumenter`, `Gaming`)

Response `200 OK` (dibungkus Laravel API Resource):
```json
{
  "data": [
    {
      "id": 1,
      "title": "Menjelajah Malang Selatan dalam 24 Jam",
      "description": "Perjalanan singkat menyusuri pantai tersembunyi...",
      "category": "Dokumenter",
      "media_type": "video",
      "duration": "14:22",
      "file_path": "covers/seed-malang-selatan.png",
      "file_url": "http://localhost:8000/storage/covers/seed-malang-selatan.png",
      "views_count": 12450,
      "creator": {
        "id": 2,
        "name": "Dzaki",
        "email": "creator@flipplay.test"
      },
      "user_id": 2,
      "created_at": "2026-12-23T06:00:00+00:00",
      "updated_at": "2026-12-23T06:00:00+00:00"
    }
  ],
  "links": { "first": "...", "last": "...", "prev": null, "next": "..." },
  "meta": {
    "current_page": 1,
    "last_page": 2,
    "per_page": 8,
    "total": 10
  }
}
```

### `POST /api/contents` (Creator / Admin)
Body: `multipart/form-data`
- `title` (required, string, min 3, max 150)
- `description` (required, string, min 10, max 2000)
- `category` (required, enum kategori)
- `media_type` (nullable, `video` | `audio` | `series`)
- `duration` (nullable, string, max 20)
- `cover_file` (required, image: `jpg,jpeg,png,webp`, max 2048 KB)

Response `201 Created`:
```json
{
  "message": "Konten FlipPlay berhasil ditambahkan.",
  "data": { ... }
}
```

### `PATCH /api/contents/{id}` (Creator / Admin, pemilik konten)
Untuk upload file menggunakan `FormData`, kirim sebagai **`POST /api/contents/{id}`** dengan menyertakan field `_method=PATCH` (method spoofing Laravel).
- Semua field bersifat opsional untuk update parsial (`sometimes|required` bila dikirim).
- `cover_file` bersifat opsional; jika dikosongkan, gambar lama tetap dipertahankan.

### `DELETE /api/contents/{id}` (Creator / Admin, pemilik konten)
Response `200 OK`:
```json
{
  "message": "Konten FlipPlay berhasil dihapus."
}
```

---

## Kode Error Umum

| HTTP Status | Kondisi | Contoh `message` |
| --- | --- | --- |
| `401` | Token tidak dikirim, kedaluwarsa, atau sudah logout | `Sesi tidak valid atau telah berakhir. Silakan login kembali.` |
| `403` | Role `user` mengakses Creator Studio atau mengedit konten milik creator lain | `Akses ditolak. Fitur ini hanya tersedia untuk role: creator, admin.` |
| `404` | Konten dengan ID tertentu tidak ditemukan | `Data atau endpoint tidak ditemukan.` |
| `422` | Data form gagal validasi | `errors: { "title": ["Judul konten wajib diisi."], ... }` |