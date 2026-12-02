# Ruang KKA — Backend

Backend API, otentikasi, manajemen pembelajaran, keuangan, langganan & pembayaran, galeri karya Scratch, serta server SPA untuk platform **Ruang KKA** (Dieng Cyber Coding).

## Teknologi Utama

- **Runtime**: Node.js (`^22.23.4 || ^24.22.1 || >=26.12.1`)
- **Framework**: Express 5 (`express`, `cors`, `compression`)
- **Database**: SQLite via `better-sqlite3` (WAL mode + migrasi otomatis)
- **Realtime**: Server-Sent Events (`sse-hub.js`)
- **Logging**: `pino` / `pino-pretty`
- **Integrasi Opsional**: `firebase-admin` (Firebase Auth), `openai` (AI Tutor), Mailer (Resend / SMTP)

## Setup Lokal

1. Masuk ke direktori backend dan pasang dependensi:
   ```bash
   cd backend
   npm install
   ```
2. Salin contoh environment dan sesuaikan bila perlu:
   ```bash
   cp .env.example .env
   ```
3. Jalankan server:
   ```bash
   npm start
   ```
   Server berjalan secara default di `http://localhost:3000`.
4. (Opsional) Buat akun admin pertama dan isi data awal:
   ```bash
   npm run create-admin
   npm run seed
   ```

## Struktur Modul Utama

- `server.js` — Entry point server Express, static file serving (SPA Admin/Instruktur/Users), rate limiter, dan registrasi seluruh router.
- `database.js` & `migrations/` — Koneksi SQLite dan migrasi skema berurutan (`0001`–`0007`).
- `auth.js` — Manajemen sesi token, otentikasi, dan guard role (`student`, `instruktur`, `admin`).
- `admin-api.js` & `admin-views.js` — Endpoint pengelolaan kurikulum, siswa, plugin, dan daftar route SPA Admin.
- `finance-api.js` — Manajemen transaksi, pengeluaran, payroll, ekspor CSV, dan konfigurasi metode pembayaran (`payment-settings`).
- `subscription-api.js`, `subscription-service.js`, `payment-gateway.js` — Alur langganan siswa, QRIS dinamis (EMVCo), webhook gateway, simulator sandbox, dan broadcast SSE `payment.settled`.
- `gallery-api.js` — API galeri karya Scratch komunitas (publikasi, view, like/unlike, serta moderasi admin).
- `sse-hub.js` — Hub realtime Server-Sent Events untuk notifikasi dan status pembayaran.
- `backup.js` & `db-maintenance.js` — Utilitas backup SQLite dengan verifikasi integritas otomatis.

## Pengujian

Menjalankan seluruh **28 test suite** terintegrasi:

```bash
cd backend
node run-tests.js
```

Atau jalankan smoke test terhadap server yang sedang berjalan:

```bash
EXPECT_PROD=0 BASE_URL=http://localhost:3000 npm run smoke
```

## Dokumentasi Terkait

- [`API.md`](./API.md) — Spesifikasi lengkap seluruh endpoint REST API, kontrak payload, dan event SSE.
- [`DEPLOY.md`](./DEPLOY.md) — Panduan deployment production, konfigurasi Nginx/PM2/systemd, backup, dan troubleshooting.
