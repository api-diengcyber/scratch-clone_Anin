# Ruang KKA — Platform Pembelajaran Coding & Kreativitas Digital

**Ruang KKA** (Dieng Cyber Coding) adalah platform pembelajaran coding terpadu untuk jenjang **SD, SMP, dan SMA/SMK** yang menggabungkan materi interaktif, studio pemrograman langsung di browser (*Scratch-like Block Editor*, *Text/Python/Web Editor*, dan *3D Editor*), manajemen kelas & kehadiran, pelaporan wali murid, manajemen keuangan & langganan (QRIS Dinamis & Gateway), serta galeri karya komunitas.

---

## Fitur Utama

### 1. Landing Page & Galeri Komunitas Publik
- Halaman utama (`index.html`) dengan pengenalan program belajar per jenjang (**SD**, **SMP**, **SMA/SMK**) dan alur pendaftaran.
- **Galeri Karya Scratch Komunitas** (`galeri-scratch.html` / `users/galeri-scratch.html`): katalog proyek siswa dengan filter kategori (*Animations, Art, Games, Music, Stories, Tutorials*), jenjang, pencarian, pemutar proyek, serta fitur *like/apreciation*.

### 2. Portal Siswa (`users/`)
- **Kurikulum Berjenjang**:
  - **SD**: *Basic* & *Explore* berbasis pemrograman visual blok (Scratch Studio).
  - **SMP**: *Python Start*, *AI & Creative Tech*, dan *Game Dev 3D Lanjutan*.
  - **SMA/SMK**: *Python Lanjutan & Algoritma*, *Web Development Advanced*, dan *Data & AI Terapan*.
- **Interactive Coding Studio (`users/tools/`)**:
  - **Scratch Studio (`users/tools/Scratch/`)**: editor blok visual, *paint/vector editor*, pustaka sprite & suara, ekstensi (termasuk *Face Sensing* & ekstensi Scratch 3.0), serta mode *Free Lab* untuk tamu.
  - **Text Editor (`users/tools/TextEditor/`)**: editor kode & runner untuk materi Python dan Web.
  - **3D Editor (`users/tools/Editor3D/`)**: lingkungan pembuatan objek & game 3D.
- **Progres, Poin & Gamifikasi**: pelacakan materi selesai, tugas, lencana (*badge*), toko reward, dan AI Tutor.
- **Langganan & Checkout (`users/checkout.html`)**: pemilihan paket belajar, kode promo, pembayaran via transfer bank maupun **QRIS Dinamis**, unggah bukti transfer, serta pembaruan status lunas realtime (SSE).

### 3. Portal Orang Tua / Wali (`users/orangtua/` & `users/laporan/`)
- Tautan laporan belajar publik berbasis token (tanpa perlu login wali) untuk memantau progres materi, kehadiran mentoring, dan rekap tugas anak.
- Pengiriman email laporan bulanan otomatis terjadwal.

### 4. Portal Instruktur (`Instruktur/`)
- Pengelolaan jadwal sesi mentoring, presensi siswa, penilaian tugas, serta peninjauan kurikulum.

### 5. Dashboard Admin & Keuangan (`Admin/`)
- **Manajemen Kurikulum & Materi**: CRUD tahap, jalur belajar, materi terbit/draft, dan ekspor/impor kurikulum.
- **Manajemen Siswa, Instruktur & Akses**: pengelolaan akun, lencana, plugin runtime, dan audit log.
- **Moderasi Galeri**: kurasi karya siswa (`published`, `featured`, `hidden`, `draft`) dan penghapusan konten.
- **Modul Keuangan (*Finance*)**: pencatatan transaksi siswa, pengeluaran, pemasukan lain, payroll, anggaran, paket langganan, promo, ekspor CSV, serta pengaturan metode pembayaran & gateway (`/admin/finance-setting`).

### 6. Backend API & Realtime Server (`backend/`)
- REST API berbasis Express 5 + SQLite (`better-sqlite3` WAL mode) dengan migrasi skema otomatis (`0001`–`0007`).
- Realtime **Server-Sent Events (SSE)** untuk notifikasi dan status pelunasan pembayaran (`payment.settled`).
- Webhook gateway pembayaran & simulator sandbox untuk pengujian lokal.
- Dukungan otentikasi database & opsional Firebase Auth, AI Tutor (`openai` SDK), serta sistem backup SQLite terverifikasi.

---

## Struktur Direktori

```text
.
├── index.html              # Halaman landing utama
├── galeri-scratch.html     # Halaman galeri proyek Scratch publik
├── assets/                 # Aset statis halaman utama
├── users/                  # Portal siswa, orang tua, checkout, materi & coding tools
│   ├── SD/                 # Materi & alur belajar SD
│   ├── SMP/                # Materi & alur belajar SMP
│   ├── SMK/                # Materi & alur belajar SMA/SMK
│   ├── tools/              # Scratch, TextEditor, dan Editor3D
│   ├── shared/             # Komponen, guard, dan utilitas JS bersama
│   └── ...                 # Dashboard, jadwal, laporan, poin, profil, tugas
├── Admin/                  # SPA Dashboard Admin & Finance
├── Instruktur/             # SPA Portal Instruktur
├── backend/                # Server Express, SQLite, API, migrasi, backup & test suites
│   ├── server.js           # Entry point server & static SPA routing
│   ├── migrations/         # Skema & migrasi database SQLite
│   ├── deploy/             # Konfigurasi Nginx, systemd, dan PM2
│   ├── API.md              # Spesifikasi endpoint REST API & SSE
│   ├── DEPLOY.md           # Panduan deployment production
│   └── README.md           # Dokumentasi teknis khusus backend
├── docs/                   # Dokumentasi tambahan proyek
└── examples/               # Contoh proyek/konfigurasi
```

---

## Teknologi yang Digunakan

- **Frontend**: HTML5, Vanilla JavaScript (Modular ES/IIFE), Tailwind CSS, Canvas/SVG, Server-Sent Events (`EventSource`).
- **Backend**: Node.js (`>=22`), Express 5, SQLite (`better-sqlite3`), Pino Logger, CORS, Compression.
- **Integrasi**: Midtrans / Xendit / Tripay / Manual QRIS (EMVCo), Resend / SMTP Mailer, Firebase Admin (opsional), OpenAI-compatible AI Tutor.

---

## Menjalankan Secara Lokal

### Prasyarat
- **Node.js** versi `22.23.4+` / `24.22.1+` / `26.12.1+`
- **npm**

### Langkah Setup
1. Masuk ke folder `backend` dan pasang dependensi:
   ```bash
   cd backend
   npm install
   ```
2. Salin konfigurasi environment:
   ```bash
   cp .env.example .env
   ```
   *(Untuk pengembangan lokal, nilai default sudah cukup agar server berjalan menggunakan SQLite lokal.)*
3. Jalankan server backend (sekaligus menyajikan seluruh frontend):
   ```bash
   npm start
   ```
4. *(Opsional)* Buat akun admin pertama atau isi data awal (*seed*):
   ```bash
   npm run create-admin
   npm run seed
   ```

### Akses Halaman Lokal
Setelah server berjalan di `http://localhost:3000`:
- **Landing Page**: `http://localhost:3000/`
- **Portal Siswa**: `http://localhost:3000/users/`
- **Galeri Scratch**: `http://localhost:3000/galeri-scratch.html`
- **Portal Instruktur**: `http://localhost:3000/instruktur/`
- **Dashboard Admin**: `http://localhost:3000/admin/`
- **Health Check API**: `http://localhost:3000/api/health`

---

## Pengujian Otomatis

Seluruh fitur backend diuji menggunakan 28 test suite terintegrasi (API, Auth, Finance, Subscription, Gateway/QRIS, SSE, Galeri, SPA Routing, Migrasi, Backup, dan Mailer):

```bash
cd backend
node run-tests.js
```

Untuk smoke test terhadap server yang sedang aktif:
```bash
cd backend
EXPECT_PROD=0 BASE_URL=http://localhost:3000 npm run smoke
```

---

## Dokumentasi Lengkap

- **[Backend Overview](backend/README.md)** — Arsitektur modul dan skrip utilitas backend.
- **[Spesifikasi API](backend/API.md)** — Daftar lengkap endpoint REST API, kontrak payload, dan event SSE.
- **[Panduan Deployment](backend/DEPLOY.md)** — Setup server production, Nginx/Cloudflare, PM2/systemd, backup otomatis, dan troubleshooting.
