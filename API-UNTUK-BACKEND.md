# Dokumentasi API Backend: Cabang & Afiliasi Ruang KKA

Dokumen ini menjadi kontrak antara frontend (`api-afiliasi.js`) dan backend.

---

## A. Fitur Cabang

### 1. Daftar Cabang Disetujui (Publik / Beranda)
- **Endpoint:** `GET /api/branches?status=approved&tampil_beranda=1`
- **Tabel `cabang_kka`:** wajib memiliki kolom `status` (`pending` | `approved` | `rejected`) dan `tampil_beranda` (`boolean`, default `false`).
- **Catatan:** Data publik di beranda tidak boleh menyertakan `email` cabang.
- **Response `200 OK`:**
```json
{
  "items": [
    {
      "id": "cbg-1",
      "namaCabang": "Ruang KKA Wonosobo Pusat",
      "penanggungJawab": "Budi Santoso",
      "alamat": "Jl. Dieng Km 3, Kalianget",
      "kecamatan": "Wonosobo",
      "kota": "Kab. Wonosobo",
      "provinsi": "Jawa Tengah",
      "noWa": "081234567890",
      "email": "wonosobo@ruangkka.com",
      "status": "approved"
    }
  ]
}
```

### 2. Pendaftaran Cabang Baru (Publik)
- **Endpoint:** `POST /api/branches`
- **Request Body:**
```json
{
  "namaCabang": "string (wajib)",
  "penanggungJawab": "string (wajib)",
  "alamat": "string (wajib)",
  "kecamatan": "string (wajib)",
  "kota": "string (wajib)",
  "provinsi": "string (wajib)",
  "noWa": "string (wajib)",
  "email": "string (wajib, format email)",
  "foto": "file/url gambar (jpg/png, maks 2 MB)",
  "setujuPernyataan": true
}
```
- **Response `201 Created`:** `{ "ok": true, "data": { "id": "...", "status": "pending" } }`

### 3. Kelola Cabang (Admin Only)
- **Endpoint:** `GET /api/admin/branches` (butuh session/token admin)
- **Endpoint:** `PATCH /api/admin/branches/:id/status`
  - **Body:** `{ "status": "approved" | "rejected" }`

---

## B. Fitur Afiliasi (Akun Terpisah dari Akun Siswa)

### 1. Pendaftaran Afiliator (Terbuka untuk Umum)
- **Endpoint:** `POST /api/affiliates/register`
- **Catatan:** Akun afiliator **terpisah** dari akun siswa (`users`), tidak memerlukan akun siswa.
- **Request Body:**
```json
{
  "nama": "string (wajib)",
  "kategori": "Umum | Siswa | Magang | Digital Marketing",
  "noWa": "string (wajib)",
  "email": "string (wajib, unik di tabel affiliates)",
  "password": "string (wajib, min 6 karakter, di-hash bcrypt)",
  "rekening": "string (wajib, info bank / e-wallet)"
}
```
- **Response `201 Created`:** `{ "ok": true, "data": { "id": "...", "kode": "RINA42", "kategori": "Umum" } }`

### 2. Login & Dashboard Afiliator
- **Endpoint:** `POST /api/affiliates/login` (`{ "email", "password" }`)
  - **Aturan:** Hanya akun dengan `status === "approved"` yang boleh masuk ke dashboard. Akun `pending` / `rejected` ditolak dengan `403 Forbidden`.
- **Endpoint:** `GET /api/affiliates/me` (butuh token afiliator & status `approved`)
- **Response `200 OK`:**
```json
{
  "id": "aff-1",
  "kode": "DIENG50",
  "nama": "Rina Wijaya",
  "kategori": "Umum",
  "rekening": "BCA 1234567890",
  "siswaBawaan": [
    {
      "id": "s-1",
      "nama": "Andi Pratama",
      "tanggalDaftar": "2026-12-05",
      "statusBayar": "paid",
      "komisiStatus": "pending",
      "komisiNominal": 50000
    }
  ]
}
```

### 3. Kelola Afiliator & Komisi (Admin Only)
- **Endpoint:** `GET /api/admin/affiliates`
- **Endpoint:** `POST /api/admin/affiliates/:affiliateId/students/:studentId/pay`
  - **Response `200 OK`:** `{ "ok": true, "komisiStatus": "paid" }`

---

## C. Aturan Wajib Dicek di Server
1. **Otorisasi & Role:** Endpoint `/api/auth/login` mengembalikan `role` (`siswa` | `admin` | `instruktur` | `afiliator`) dan `status`. Setiap halaman dan API wajib memverifikasi role dan token/session di server. All `/api/admin/*` wajib role `admin`.
2. **Status & Rekening Dicek di Server:** Server wajib memvalidasi `status` (`pending` / `approved` / `rejected` + `rejectReason`) saat login/akses dashboard, serta memastikan data rekening/e-wallet sudah dilengkapi sebelum pencairan komisi.
2. **Komisi Rp50.000 Sekali Per Siswa:** Komisi hanya dihitung **1 kali** per siswa baru yang mendaftar menggunakan kode afiliasi dan **sudah melakukan pembayaran** (`statusBayar === "paid"`).
3. **Anti Self-Referral:** Siswa tidak boleh mendaftar menggunakan kode afiliasi miliknya sendiri (cek kecocokan email / no WA antara pendaftar siswa dan pemilik kode afiliasi).
4. **Privasi Nama Siswa:** Pada `GET /api/affiliates/me`, nama siswa yang dikembalikan server wajib sudah disamarkan (contoh: `A*** P***`) dan tanpa data kontak siswa.
5. **Perubahan Rekening & Email Afiliator:** Perubahan data rekening wajib diverifikasi ulang di server. Jika afiliator mengubah email, server wajib memeriksa password saat ini, menolak email yang sudah terdaftar, dan memverifikasi email baru sebelum dipakai login.
4. **Kategori Afiliator:** Field `kategori` (`Umum`, `Siswa`, `Magang`, `Digital Marketing`) hanya untuk pendataan; besaran komisi tetap sama (Rp50.000/siswa).
