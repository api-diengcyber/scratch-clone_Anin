# API Dieng Cyber Coding

Semua alamat diawali `http://localhost:3000`.
Kecuali endpoint publik (`/api/auth/login`, `/api/auth/register`, `/api/auth/firebase-*`, `/api/health`, `/api/plugins`, `/api/plugins/:id`), permintaan wajib membawa header:

    Authorization: Bearer <token>

Envelope sukses: `{ ok: true, message, ...data }`.
Envelope error: `{ ok: false, code, message, details? }`.

## Auth

| Method | Alamat | Isi (body) | Hasil |
|---|---|---|---|
| POST | `/api/auth/register` | `{ email, password }` atau `{ username, password }` | `{ id, token, username, email, role, accountStatus }` |
| POST | `/api/auth/login` | `{ email, password }` atau `{ username, password }` | `{ id, token, username, email, status, role, accountStatus }` |
| POST | `/api/auth/firebase-login` | `{ idToken }` | `{ id, token, username, email, role, accountStatus }` |
| POST | `/api/auth/firebase-register` | `{ idToken }` | `{ id, token, username, email, role, accountStatus }` |
| GET  | `/api/auth/me` | - | `{ id, username, email, fullName, role, status, mustChangePassword, lastLoginAt, hasPassword }` |
| POST | `/api/auth/change-password` | `{ currentPassword?, newPassword }` | `{ id, username }` |
| POST | `/api/auth/logout` | - | `{ message }` |
| GET  | `/api/auth/sessions` | - | `{ sessions: [{ key, current, createdAt, lastSeenAt, expiresAt, userAgent, ip }] }` |
| POST | `/api/auth/sessions/revoke-others` | - | `{ revoked }` |
| DELETE | `/api/auth/sessions/:key` | - | `{ key }` (sesi lain dicabut) |
| POST | `/api/auth/logout-all` | - | `{ revoked }` (semua sesi dicabut) |

Catatan auth:

- Login menerima **email atau username**. Email tidak peka huruf besar/kecil, dan disimpan dalam bentuk lowercase.
- Register dengan `email` akan otomatis membuat `username` dari bagian sebelum `@` (contoh `budi.santoso@mail.com` → `budisantoso`). Jika bentrok, diberi akhiran angka.
- `status` pada login hanya menandai cara login: `claimed` (akun legacy yang baru mengklaim password) atau `login` (login biasa).
- Akun Firebase (punya `email`/`firebase_uid` tetapi belum punya password) **tidak bisa diklaim lewat login biasa**. Pemilik harus login lewat Firebase dulu, lalu memanggil `POST /api/auth/change-password` untuk mengatur password DB.
- `POST /api/auth/change-password` mewajibkan `currentPassword` bila akun sudah punya password. Sesi di perangkat lain otomatis dicabut; sesi yang sedang dipakai tetap aktif.
- `GET /api/auth/sessions` menampilkan perangkat yang sedang login. `key` hanya 16 karakter pertama hash token — **bukan token** — jadi aman ditampilkan di UI. Tepat satu baris memiliki `current: true`.
- `DELETE /api/auth/sessions/:key` mencabut sesi lain. Sesi yang sedang dipakai tidak bisa dicabut dari sini (`409 CANNOT_REVOKE_CURRENT`); gunakan `POST /api/auth/logout`. `POST /api/auth/logout-all` mencabut semua sesi termasuk yang sedang dipakai.
- Profil (`PUT /api/profile`) juga menerima `email`; email yang sudah dipakai akun lain ditolak `409 EMAIL_EXISTS`.
- Masa sesi login (`sessionHours`) dan password minimum (`minPassword`) diambil dari pengaturan instansi yang disimpan lewat `PUT /api/admin/settings`; default backend: sesi 12 jam, password minimal 8 karakter. Login/register/firebase-register membuat sesi dengan TTL sesuai pengaturan; `POST /api/auth/change-password` memakai batas password minimum yang sama.
- `MAX_SESSIONS_PER_USER` (default 20, `0` = tanpa batas) membatasi sesi aktif per akun; sesi terlama otomatis dibuang saat login baru. `SESSION_IDLE_HOURS` (default `0` = nonaktif) mengakhiri sesi yang tidak aktif selama N jam dengan `401 SESSION_IDLE_TIMEOUT`.
- Respons endpoint `/api/auth/*` selalu `Cache-Control: no-store` agar token tidak tersimpan di cache browser/proxy.

Kode error auth: `400` input salah, `401` kredensial salah/belum login/sesi habis, `403` akun suspended/deleted atau membuka data user lain, `409` email/username sudah terdaftar, `429` terlalu banyak percobaan.

## Identitas, role, dan status

- Identitas kanonis adalah `users.id`. Tabel `sessions`, `progress`, `points`, `attempts`, dan `user_items` memakai `user_id` dengan FK ke `users(id)`.
- `username` adalah nama login/display yang **boleh diubah admin**. Rename tidak memindahkan progress, poin, attempt, item, atau sesi karena semuanya memakai `user_id`.
- Role DB saat ini: `student`, `admin`, dan `instruktur`. Orang tua/wali **bukan** akun login; laporan mereka diakses lewat tautan bertoken. Akun admin dibuat lewat CLI, bukan lewat UI admin:
  `cd backend && npm run create-admin`.
- Akun yang **sudah ada** bisa dipromosikan tanpa membuat akun baru dan tanpa mengubah password:
  `cd backend && npm run promote-admin -- admin@diengcyber.local`. Idempoten; menulis audit `admin.promoted.cli`.
  Status akun tidak diubah otomatis, jadi pastikan `status = active`.
- Status akun: `active`, `suspended`, `deleted`. Akun suspended/deleted ditolak saat login dan saat memakai token lama.
- Menghapus akun di Admin bersifat **soft delete** (`status = 'deleted'`), sehingga histori poin, progres, dan audit tetap utuh. Email akun terhapus dilepas otomatis (`email = NULL`) saat email itu dipakai lagi oleh akun baru — lewat register publik, profil, pembuatan/pengubahan murid, pembuatan/pengubahan staf, atau CLI admin. Sebelum dipakai lagi, email tetap menempel di baris lama; dua akun aktif tetap tidak boleh memakai email yang sama (`409 EMAIL_EXISTS`).
- Endpoint lama `/api/progress/:username`, `/api/points/:username`, dan `/api/attempts/:username` masih menerima username untuk kompatibilitas frontend. Otorisasi tetap membandingkan `users.id`; setelah rename, frontend harus memakai username baru (ambil ulang `/api/auth/me`).
- Akses upload/review/publish plugin memakai allowlist admin developer: `PLUGIN_DEVELOPER_USER_IDS` (daftar `users.id` dipisah koma). Role `superadmin` belum diaktifkan di schema; allowlist ini adalah mekanisme developer untuk MVP.

## Data murid

| Method | Alamat | Isi (body) | Hasil |
|---|---|---|---|
| GET  | `/api/progress/:username` | - | `{ progress: [{ task_id, completed, completed_at, bonus_awarded }] }` |
| GET  | `/api/progress/:username?grade=SMP&module=py1` | - | sama, difilter via JOIN tasks |
| POST | `/api/progress/:username` | `{ taskId, completed }` | `{ username, taskId, completed, points, earned, reconciledDifference }` |
| GET  | `/api/points/:username` | - | `{ username, total, earned, spent, balance }` |
| POST | `/api/points/:username` | - | `410 GONE` — total dihitung server dari task selesai |
| POST | `/api/attempts/:username` | `{ taskId, timeSpent? }` | `{ username, taskId, fails, timeSpent }` |
| GET  | `/api/attempts/:username` | - | `{ username, attempts: [{ task_id, fails, time_spent, updated_at }] }` |
| POST | `/api/dev/attempts` | `{ taskId, timeSpent? }` | `{ username: "dev", taskId, fails, timeSpent }` |

Menyelesaikan task (`POST /api/progress` → `completed: true`) otomatis mengkredit `tasks.points` (default task 10 / project 50, bisa per-task dari kurikulum); un-check mendebit kembali. Idempoten.

Bonus percobaan pertama (semua task): selesai tanpa gagal tercatat (`POST /api/attempts/:username` `{ taskId }` per cek misi yang gagal) + belum pernah dapat bonus → tambah `FIRST_TRY_BONUS` (default 5, via env). Bonus hanya sekali seumur (user, task); un-check mendebit basis + bonus.

Setiap perubahan progress menghitung ulang `points.total` dari seluruh task yang masih selesai dan bonus yang memang pernah diperoleh. Dengan demikian, selisih lama di tabel points tidak terus terbawa ke request berikutnya. Gunakan `npm run backfill:points` untuk audit/perbaikan data lama secara manual setelah backup.

`taskId` harus berupa string maksimal 128 karakter. `timeSpent` (detik) opsional, bilangan bulat 0–86400 per request, lalu dijumlahkan ke total waktu aktif per task.

### Jadwal mentoring

| Method | Alamat | Isi (body) | Hasil |
|---|---|---|---|
| GET | `/api/jadwal?bulan=YYYY-MM` | - | `{ jadwal: [{ id, judul, jenis, level, mentor, keterangan, tanggal, mulai, selesai, zoomUrl, meetingId, passcode, grades }], bulan }` |
| GET | `/api/admin/jadwal?bulan=YYYY-MM&limit=200` | - | `{ items, total, bulan }`; tanpa `bulan` memuat jadwal terbaru |
| POST | `/api/admin/jadwal` | `{ judul, tanggal, mulai, selesai, grades?, jenis?, level?, mentor?, keterangan?, zoomUrl?, meetingId?, passcode? }` | `{ item }`; `201` |
| PATCH | `/api/admin/jadwal/:id` | field yang ingin diubah | `{ item }` |
| DELETE | `/api/admin/jadwal/:id` | - | `{ id }` |

- `tanggal` wajib `YYYY-MM-DD` yang sah (tahun 2000-2100), `mulai`/`selesai` wajib `HH:MM`, dan `selesai` harus lebih lambat dari `mulai`. Waktu disimpan sebagai waktu lokal WIB, bukan UTC.
- `grades` berisi `SD`/`SMP`/`SMK`; array kosong berarti jadwal berlaku untuk semua jenjang. Murid dengan `allowed_grades` kosong juga melihat semua jadwal.
- `zoomUrl` opsional, tetapi bila diisi wajib URL `https` tanpa kredensial. `judul` maksimal 120 karakter, `jenis` 60, `level`/`mentor` 80, `keterangan` 500, `zoomUrl` 500.
- Endpoint murid hanya mengembalikan jadwal pada bulan yang diminta dan menyaring berdasarkan jenjang murid. Respons tidak memuat kolom internal seperti `created_by`.
- Endpoint admin memakai permission `kurikulum.kelola`. Semua perubahan dicatat di `admin_audit` (`jadwal.create`, `jadwal.update`, `jadwal.delete`).

### Streak harian & kehadiran mentoring

| Method | Alamat | Izin | Hasil |
|---|---|---|---|
| GET | `/api/streak` | login | `{ current, longest, today, days }` |
| POST | `/api/streak/checkin` | login | bentuk sama dengan GET; idempoten per hari WIB |
| GET | `/api/attendance?bulan=YYYY-MM` | login | `{ bulan, items: [{ jadwalId, checkedInAt }], total }` |
| POST | `/api/attendance` | murid | `{ item: { jadwalId, checkedInAt } }`; `201` |
| GET | `/api/attendance/report?bulan=YYYY-MM` | murid | rekap murid yang sedang login |
| GET | `/api/admin/users/:id/attendance?bulan=YYYY-MM` | `siswa.kelola` | rekap satu murid |
| GET | `/api/instruktur/attendance?bulan=&q=&page=&limit=&urut=` | `kurikulum.kelola` | rekap semua murid aktif |
| GET | `/api/instruktur/sesi?dari=YYYY-MM-DD&sampai=YYYY-MM-DD` | `kurikulum.kelola` | `{ total, sesi: [{ id, judul, tanggal, mulai, selesai, mentor, ruang, status, total, pct, hadir, tidakHadir }] }` |
| GET | `/api/instruktur/sesi/ringkasan?bulan=YYYY-MM` | `kurikulum.kelola` | `{ bulan, rataRata, rataRataBulanLalu, perhatian: [{ siswaId, nama, hadir, total, pct }] }` |

- "Hari ini" selalu WIB (`Asia/Jakarta`), bukan jam perangkat atau zona waktu server. `days` berisi tanggal `YYYY-MM-DD` WIB, urut naik, maksimal 60 hari terakhir. `current` dihitung mundur dari hari ini (atau kemarin bila hari ini belum diklaim), `longest` adalah rangkaian terpanjang. `POST /api/streak/checkin` berulang pada hari yang sama tidak menambah baris.
- Absen hanya untuk role `student` (`403 STUDENT_ONLY`). Satu murid hanya bisa absen sekali per jadwal (`409 ALREADY_CHECKED_IN`); indeks unik `(student_user_id, jadwal_id)` menjaga request yang datang bersamaan.
- Jendela absen ditentukan server: dibuka 15 menit sebelum `mulai` dan ditutup saat `selesai` (WIB). Terlalu awal → `403 ATTENDANCE_NOT_OPEN` (`details.opensAt`), sudah lewat → `403 ATTENDANCE_CLOSED` (`details.closedAt`).
- Jadwal yang tidak terlihat oleh jenjang murid (`allowed_grades` vs `grades`) dibalas `404 NOT_FOUND` agar keberadaannya tidak bocor. `jadwalId` yang tidak ada juga `404`.
- `checkedInAt` disimpan dan dikembalikan sebagai ISO UTC; `tanggal`/`mulai`/`selesai` tetap waktu dinding WIB.
- Rekap hanya menghitung sesi yang jam selesainya sudah lewat; sesi berjalan atau belum mulai tidak masuk pembagi. `pct = bulat(hadir * 100 / total)` dan bernilai `null` bila belum ada sesi.
- Bentuk rekap murid: `{ bulan, siswa: { id, username, nama }, ringkasan, keseluruhan, perBulan, sesi }`. `ringkasan` untuk bulan yang diminta, `keseluruhan` untuk 12 bulan terakhir, `perBulan` berisi 12 baris `{ bulan, hadir, total, pct }`, dan `sesi` berisi `{ jadwalId, judul, tanggal, mulai, selesai, hadir, checkedInAt }`.
- Bentuk rekap staf: `{ bulan, q, urut, page, limit, total, pages, ringkasan, perBulan, sesi, items }`. Tiap `items[]` memuat `{ id, username, nama, fullName, hadir, total, pct, keseluruhan, sesi }`; `sesi[]` tingkat atas memuat `siswaHadir`/`siswaTidakHadir`. `q` mencari nama/username (maks. 100 karakter), `urut` = `rendah` (default, kehadiran terendah dulu) atau `nama`, `limit` default 10 (maks. 100), `page` mulai dari 1.
- `GET /api/admin/users` ikut memuat `attendance: { hadir, total, pct }` dan `attendancePct` per murid (12 bulan terakhir, hanya sesi selesai) supaya kolom Kehadiran dapat diisi tanpa request tambahan.
- `GET /api/instruktur/sesi` mengembalikan sesi dalam rentang tanggal (default 3 hari sebelum sampai 3 hari setelah hari ini, maksimal 63 hari). `hadir[]` = `{ siswaId, nama, checkedInAt }`, `tidakHadir[]` = `{ siswaId, nama, whatsapp? }` dan hanya berisi murid yang belum absen pada sesi yang sudah dimulai. `status` = `next`/`live`/`done`, `total`/`pct` dihitung dari murid yang eligible untuk jenjang sesi. Instruktur yang sudah punya murid binaan hanya melihat muridnya; instruktur tanpa penugasan dan admin melihat semua murid aktif.
- `GET /api/instruktur/sesi/ringkasan` hanya menghitung sesi yang sudah selesai pada bulan itu. `rataRata` adalah rata-rata persentase tiap sesi (0-100, satu desimal), `rataRataBulanLalu` memakai bulan sebelumnya, dan `perhatian[]` berisi murid dengan kehadiran di bawah 60% pada bulan tersebut.
- Tabel: `mentoring_attendance` (satu baris per murid per jadwal), `study_streak_days` (satu baris per murid per tanggal WIB), serta `instructor_stages`/`instructor_students` untuk penugasan instruktur.
- Endpoint tulis dibatasi 60 permintaan/menit per akun (`429 RATE_LIMITED`).
- Rekap tersedia untuk semua peran lewat backend: siswa `GET /api/attendance/report`, instruktur `GET /api/instruktur/attendance`, admin `GET /api/admin/users/:id/attendance` (satu murid) dan `GET /api/admin/users` (persen kehadiran per murid). Wali memakai `GET /api/reports/:token/attendance` (lihat "Laporan Wali (publik)"). Modul `DCRekap` di Admin, Instruktur, dan halaman murid sudah memuat data dari endpoint tersebut; data contoh hanya aktif bila `window.DC_REKAP_DEMO = true` disetel manual sebelum file dimuat.

### Materi per task (portal murid)

| Method | Alamat | Hasil |
|---|---|---|
| GET | `/api/materials?grade=SD\|SMP\|SMK` | `{ materials }`; hanya status `terbit` dan `path` terisi |
| GET | `/api/materials/:grade/:moduleId` | `{ materials }` satu modul; hanya status `terbit` dan `path` terisi |
| GET | `/api/admin/materials?grade=&moduleId=&status=` | `{ items, total }`; semua status. Izin `kurikulum.kelola` |
| POST | `/api/admin/materials` | `{ item }`; `201` |
| PATCH | `/api/admin/materials/:id` | `{ item }` |
| DELETE | `/api/admin/materials/:id` | `{ id }` |

- Satu baris `materials` = satu materi untuk satu task: `grade` + `moduleId` + `lessonIndex` (0-based) → `path` (tautan) + `judul` + `keterangan`.
- `GET /api/materials*` **wajib sesi** (Bearer atau cookie). Akun trial hanya menerima materi pada jalur belajarnya; modul di luar jalur → `403 TRIAL_LOCKED`.
- Body POST/PATCH: `grade`, `moduleId`, `lessonIndex`, `path`, `judul`, `keterangan`, `status`. Saat POST, `lessonIndex` default `0` dan `path` boleh kosong. `keterangan` maksimal 500 karakter.
- Alias kompatibilitas untuk UI Admin: request boleh memakai `title` (untuk `judul`), `order` (untuk `lessonIndex`), `description` (untuk `keterangan`), dan `link` (untuk `path`). Respons admin juga memuat alias `title`, `order`, `description` di samping nama kanonik.
- `path` bila diisi wajib alamat internal yang diawali `/` (bukan `//`), tanpa segmen `..`, maksimal 500 karakter. `moduleId` 1-64 karakter (`A-Z`, `a-z`, `0-9`, `-`, `_`). `lessonIndex` bilangan bulat 0-999. `judul` maksimal 200 karakter. `status` = `terbit`/`draft`; endpoint publik menyembunyikan `draft` dan baris tanpa `path`.
- Tabel `materials` adalah sumber data yang sama untuk Admin dan portal murid SD/SMP/SMK. `npm run seed` mengisi baris yang belum ada dari data kurikulum statis (`users/kurikulum/data`) secara idempotent; edit Admin tidak ditimpa (`INSERT OR IGNORE`, judul hanya diisi bila kosong).
- Semua perubahan Admin dicatat di `admin_audit` (`materi.create`, `materi.update`, `materi.delete`).
- Endpoint kurikulum WYSIWYG (`/api/admin/curriculum`) tetap terpisah: ia menyimpan dokumen `tahap` + `jalur` + `materi` untuk penulisan konten, sedangkan tautan materi per task yang dibaca portal murid ada di tabel `materials`.

### Portal instruktur

Sumber data portal `/instruktur` (tugas tambahan, ujian kelulusan, jadwal Zoom). Sebelumnya portal ini berjalan dalam "Mode contoh" karena seluruh endpoint di bawah belum ada.

| Method | Alamat | Izin | Hasil |
|---|---|---|---|
| GET | `/api/instruktur/me` | login | `{ role, name, username, grades, assignments }` |
| GET | `/api/instruktur/pertanyaan` | login staf | `{ items }`; daftar pertanyaan siswa yang masuk scope jenjang/tahap binaan instruktur (admin melihat semua) |
| PATCH | `/api/instruktur/pertanyaan/:id` | login staf | `{ item }`; `{ status?, balasan?, teks? }`; membalas atau mengubah status pertanyaan siswa (`403` jika di luar scope) |
| GET | `/api/pertanyaan` | login | `{ items }`; daftar pertanyaan Tanya Mentor milik siswa yang login |
| POST | `/api/pertanyaan` | login | `{ item }` 201; `{ judul, isi, grade?, tahapNo?, learningPathName?, taskName?, lampiran? }` |
| PATCH | `/api/pertanyaan/:id` | login | `{ item }`; `{ status?: "belum"\|"selesai", balasan?, teks? }`; hanya pemilik pertanyaan |
| GET | `/api/instruktur/tugas?grade=&limit=` | `tugas.kelola` | `{ items, total }` |
| POST | `/api/instruktur/tugas` | `tugas.kelola` | `{ item }`; `201` |
| PATCH | `/api/instruktur/tugas/:id` | `tugas.kelola` | `{ item }` |
| DELETE | `/api/instruktur/tugas/:id` | `tugas.kelola` | `{ id }` |
| GET | `/api/instruktur/ujian?grade=&limit=` | `tugas.nilai` | `{ items, total }`; tiap item memuat `hasil` |
| POST | `/api/instruktur/ujian` | `tugas.nilai` | `{ item }`; `201` |
| PATCH | `/api/instruktur/ujian/:id` | `tugas.nilai` | `{ item }` |
| DELETE | `/api/instruktur/ujian/:id` | `tugas.nilai` | `{ id }`; nilai peserta ikut terhapus |
| GET | `/api/instruktur/jadwal?bulan=&limit=` | `kurikulum.kelola` | `{ items, total, bulan }` |
| GET | `/api/instruktur/attendance?bulan=&q=&page=&limit=&urut=` | `kurikulum.kelola` | rekap kehadiran semua murid aktif (lihat "Streak harian & kehadiran mentoring") |
| POST | `/api/instruktur/jadwal` | `kurikulum.kelola` | `{ item }`; `201` |
| PATCH | `/api/instruktur/jadwal/:id` | `kurikulum.kelola` | `{ item }` |
| DELETE | `/api/instruktur/jadwal/:id` | `kurikulum.kelola` | `{ id }` |
| GET | `/api/instruktur/tugas/:id/submissions` | `tugas.kelola` | `{ items, total }`; jawaban siswa untuk satu tugas |
| PATCH | `/api/instruktur/tugas/:id/submissions/:sid` | `tugas.kelola` | `{ item }`; `{ nilai 0-100, feedback? }` |
| GET | `/api/instruktur/ujian/:id/submissions` | `tugas.nilai` | `{ items, total, kkm, kriteria }`; hanya ujian format `proyek` |
| PATCH | `/api/instruktur/ujian/:id/submissions/:sid` | `tugas.nilai` | `{ item }`; `{ rubrik, feedback? }` |
| GET | `/api/instruktur/profil` | login staf | `{ item }` |
| PATCH | `/api/instruktur/profil` | login staf | `{ item }`; lihat catatan profil di bawah |
| POST | `/api/instruktur/profil/password` | login staf | `{ ok }`; `{ lama, baru }` |
| GET | `/api/instruktur/sesi-login` | login | `{ items: [{ id, perangkat, lokasi, terakhir, saatIni }] }` |
| POST | `/api/instruktur/sesi-login/:id/keluarkan` | login | `{ id }`; sesi milik akun sendiri saja |
| GET | `/api/instruktur/siswa` | login staf | `{ items }`; daftar siswa yang dipandu instruktur beserta progress, tugas, dan status kehadiran. Filter berdasarkan jenjang yang diampu. |
| GET | `/api/instruktur/siswa/:id` | login staf | `{ item: { id, nama, username, grade, tahap, progress, tasksDone, tasksTotal, pendingReview, pathName, pathKey, status, lastActive, avatarUrl }, tugas: [{ id, judul, submittedAt, status, nilai }], aktivitas: [{ teks, at }], kehadiran: { hadir, alpa, izin, total, persen, riwayat: [{ judul, tanggal, status }] } }`; detail lengkap satu murid beserta tugas, aktivitas belajar, dan kehadiran mentoring. |
| GET | `/api/instruktur/ketersediaan` | login staf | `{ items, jenjang, maxSesi, catatan }` |
| PUT | `/api/instruktur/ketersediaan` | login staf | `{ items, jenjang, maxSesi, catatan }` |
| GET | `/api/tugas-tambahan?grade=SD\|SMP\|SMK` | login | `{ items, total }`; hanya `status='terbit'`, tiap item membawa `submission` milik siswa |
| PUT | `/api/tugas-tambahan/:id/submission` | login siswa | `{ submission }`; `{ text, link }`, `201` saat baru |
| GET | `/api/ujian-kelulusan?grade=SD\|SMP\|SMK` | login | `{ items, total }`; hanya terbit dan dalam jendela `buka`–`tutup`, tiap item membawa `syarat` dan `submission` |
| PUT | `/api/ujian-kelulusan/:id/submission` | login siswa | `{ submission }`; `{ text, link }`, `201` saat baru |

- Cakupan data: instruktur hanya melihat dan mengubah baris miliknya (`owner_user_id`, atau `created_by` untuk jadwal). Admin melihat semua. Baris milik instruktur lain dibalas `404 NOT_FOUND` (bukan `403`) agar keberadaannya tidak bocor.
- Tugas: `title` (wajib, 200), `description` (1000), `grade` (`SD`/`SMP`/`SMK`), `type` (`kode`/`blok`/`kuis`/`proyek`), `points` (0-1000), `due` (`YYYY-MM-DD` atau kosong), `status` (`draft`/`terbit`/`ditutup`, default `draft`), serta `learningPathId`, `learningPathName`, `taskId`, `taskName` (opsional). `targetScope` dihitung server: `task` bila `taskId` diisi, `path` bila hanya `learningPathId`, selain itu `grade`. Daftar tugas membawa `submissionCount` dan `gradedCount` untuk kartu.
- Ujian: `title`, `description`, `grade`, `format` (`proyek`/`tes`), `kkm` (0-100), `durasi` menit (0-600), `buka`, `tutup`, `status`, `learningPathId`, `learningPathName`, `kriteria`, serta `hasil` berupa array `{ nama, nilai }`. `nilai` 0-100 dan `tutup` tidak boleh mendahului `buka`. Setiap PATCH dengan `hasil` **mengganti** seluruh daftar peserta, bukan menambah. Daftar ujian membawa `submissionCount`, `pendingCount`, dan `lulusCount`.
- Rubrik ujian: `kriteria` opsional berisi 1-8 butir `{ k, l, d, max }` dengan total `max` tepat 100. Bila kosong, server memakai rubrik bawaan `fungsi`, `kreativitas`, `kerapian`, `penjelasan` (masing-masing 25). Nilai projek adalah jumlah seluruh butir dan status ditentukan server: `lulus` bila `nilai >= kkm`, selain itu `revisi`.
- Jawaban tugas: satu baris per murid per tugas. Murid boleh mengirim ulang selama belum dinilai; setelah `status='dinilai'` server membalas `409 SUBMISSION_GRADED`. Nilai 0-100 dan `feedback` maksimal 500 karakter.
- Pengumpulan projek: satu baris per murid per ujian dengan `attempt`. Setelah dinilai `revisi`, pengumpulan ulang menaikkan `attempt` dan mengembalikan status ke `menunggu` sambil mempertahankan `rubrik`, `nilai`, dan `feedback` terakhir; setelah `lulus` pengumpulan ulang ditolak `409 ALREADY_PASSED`. Hanya ujian `format='proyek'` yang bisa dikumpulkan.
- Syarat ujian: bila `learningPathId` diisi, server menghitung `{ selesai, total, terpenuhi, nama }` dari `tasks.module_id` + `progress` murid, mengecualikan task projek. Bila modul belum ada di tabel `tasks`, `syarat` bernilai `null` dan ujian tidak dikunci. Pengumpulan saat syarat belum terpenuhi dibalas `409 EXAM_LOCKED`.
- Jadwal memakai tabel `mentoring_schedules` yang sama dengan halaman "Jadwal Saya" murid, sehingga jadwal yang dibuat instruktur langsung tampil di `/api/jadwal` sesuai jenjang. `mentor` diisi otomatis dari `full_name` akun bila kosong. Jadwal juga menerima `learningPathId`, `learningPathName`, `taskId`, `taskName`, dan `targetScope`; DTO mengembalikan `grade` (jenjang tunggal) di samping `grades`.
- Profil: `GET` mengisi nilai awal dari akun (`full_name`, `email`, `phone`, `bio`) lalu menimpa dengan baris `instruktur_profile`. `PATCH` menerima `nama` (wajib), `peran`, `email`, `whatsapp`, `bio` (240), `track` (maks 12), `linkedin`, `github`, `portofolio`, `zoomLink` (http/https), `zoomPasscode`, `zonaWaktu` (`WIB`/`WITA`/`WIT`), `pengingat` (5/10/15/30/60 menit), `terimaTugas`, `notifWa`, dan `fotoUrl` (URL http(s) atau data URL PNG/JPEG/WebP hingga ~3 MB). `statistik` dihitung server (`sesiZoom`, `kelasAktif`, `rating`).
- Ganti password instruktur memakai `POST /api/instruktur/profil/password` dengan minimal 8 karakter, huruf besar, huruf kecil, dan angka; sesi lain dicabut tetapi sesi yang sedang dipakai tetap hidup.
- Sesi login: `GET` menandai sesi yang sedang dipakai (`saatIni: true`, `terakhir: "Aktif sekarang"`) dan menampilkan sesi lain yang belum kedaluwarsa. `POST .../keluarkan` hanya bisa mengeluarkan sesi akun sendiri dan menolak sesi yang sedang dipakai (`400`).
- Ketersediaan: satu baris per instruktur per hari (`1` = Senin ... `7` = Minggu) berisi `aktif`, `mulai`, `selesai`; preferensi `jenjang`, `maxSesi` (1-7), dan `catatan` (200) disimpan terpisah. `PUT` mengganti seluruh daftar hari.
- Pantau siswa (`GET /api/instruktur/siswa` dan `/api/instruktur/siswa/:id`) hanya mengembalikan murid yang terdaftar di `instructor_students` milik instruktur (admin melihat semua bila tanpa penugasan). `progress` dihitung dari `tasksDone/tasksTotal` pada jenjang murid; `status` = `aktif` (≤7 hari), `perlu_perhatian` (≤14 hari), atau `tidak_aktif`. `kehadiran` hanya menghitung jadwal yang sudah lewat dan relevan dengan jenjang murid; `izin` belum dilacak di skema sehingga selalu `0`, `alpa` = jadwal lewat tanpa baris `mentoring_attendance`. Detail murid di luar binaan dibalas `404 NOT_FOUND`.
- Endpoint murid tidak pernah mengirim `hasil` (nama dan nilai peserta adalah data pribadi). Murid dengan `allowed_grades` hanya menerima konten jenjang yang diizinkan; `PUT` jawaban untuk tugas/ujian jenjang lain dibalas `404`.
- Semua perubahan dicatat di `admin_audit` dengan aksi `instruktur_tugas.*`, `instruktur_ujian.*`, `instruktur_jadwal.*`, `instruktur_profil.*`, `instruktur_sesi.*`, dan `instruktur_ketersediaan.*`.
- Endpoint tulis dibatasi 60 permintaan per menit per akun (`429 RATE_LIMITED`).
- Tabel: `instruktur_tasks`, `instruktur_exams`, `instruktur_exam_results`, `instruktur_task_submissions`, `instruktur_exam_submissions`, `instruktur_profile`, `instruktur_availability`, `instruktur_availability_settings` (dibuat otomatis saat server start).

### Learning analytics, achievement, dan pesan mentor

| Method | Alamat | Hasil |
|---|---|---|
| GET | `/api/learning/analytics` | `{ analytics }` untuk siswa yang sedang login |
| GET | `/api/achievements` | `{ achievements, total, earned }` untuk siswa yang sedang login |
| GET | `/api/mentor-note` | `{ item }` pesan mentor milik siswa yang sedang login |
| PUT | `/api/mentor-note` | `{ note }` (maks. 400 karakter, string kosong menghapus) untuk siswa yang sedang login |
| GET | `/api/admin/users/:id/learning/analytics` | `{ analytics }`; admin/instruktur dengan permission `siswa.kelola` |
| GET | `/api/admin/users/:id/achievements` | `{ achievements, total, earned }`; admin/instruktur dengan permission `siswa.kelola` |
| GET | `/api/admin/users/:id/mentor-note` | `{ item }`; admin/instruktur dengan permission `siswa.kelola` |
| PUT | `/api/admin/users/:id/mentor-note` | `{ note }`; admin/instruktur dengan permission `siswa.kelola` |

`analytics.summary` menyimpan total task, task selesai, completion rate, modul selesai, jumlah achievement, total kegagalan yang tercatat, waktu yang tercatat saat endpoint attempt dipanggil, serta poin earned/spent/balance. Nilai `timeSpentSeconds` **bukan** total waktu aktif belajar; hanya durasi yang dikirim bersama pencatatan attempt. `analytics.modules` menyimpan ringkasan per grade dan module, termasuk rincian task, status capstone, dan achievement. `estimatedAttempts` hanya estimasi (`failedAttempts + 1` untuk task yang selesai), bukan jumlah run yang dicatat oleh editor. Metadata `analytics.tracking` menjelaskan sumber hitungan tersebut.

Achievement kurikulum dihitung dari database: semua task pada modul harus selesai dan minimal satu task pada modul itu harus ditandai `is_project` atau `requires_submission`, serta seluruh task capstone harus selesai. API bersifat derived/read-only; tidak ada status achievement yang bisa diubah langsung oleh klien.

Pesan mentor maksimal 400 karakter. Hanya admin/instruktur yang lolos permission `siswa.kelola` yang dapat menulis atau menghapus pesan (`PUT` dengan `note: ""` menghapus). Siswa hanya dapat membaca pesannya sendiri. Pesan ikut dimasukkan ke response laporan wali. Belum ada relasi penugasan mentor-ke-siswa di skema saat ini; akses instruktur mengikuti permission `siswa.kelola` yang berlaku.

### Notifikasi siswa

| Method | Alamat | Isi (body) | Hasil |
|---|---|---|---|
| GET | `/api/notifications/stream` | - | **SSE Stream**: `event: connected` dan `event: notification` real-time tanpa polling (wajib Bearer Token) |
| GET | `/api/notifications?limit=20` | - | `{ notifications, unreadCount }`; hanya notifikasi milik siswa yang login |
| POST | `/api/notifications/:id/read` | - | `{ id, read: true, unreadCount }` |
| POST | `/api/notifications/read-all` | - | `{ updated, unreadCount: 0 }` |

Notifikasi siswa disimpan di tabel `student_notifications` (terpisah dari `admin_notifications`). Notifikasi dibuat otomatis saat pengumpulan tugas berubah menjadi `dinilai` (nilai baru/berubah) atau `revisi` (feedback baru/berubah). Menyimpan ulang nilai yang sama tidak membuat notifikasi ganda karena memakai `dedupe_key`. Item berisi `{ id, kind, title, body, view, icon, tone, read, readAt, createdAt }`; `kind` saat ini `task.graded` dan `task.revision`. Notifikasi hanya dibuat bila pengaturan admin "Hasil review & nilai" (`notifGraded`, default menyala) tidak dimatikan. Nilai, audit, dan notifikasi disimpan dalam satu transaksi (kalau notifikasi gagal dibuat, nilai ikut batal), dan nilai yang kembali ke angka lama (90 → 80 → 90) tetap diberitahukan. Endpoint hanya untuk role `student` (`403 STUDENT_REQUIRED` untuk akun lain) dan siswa tidak bisa membaca/menandai notifikasi siswa lain.

## Profil & preferensi

| Method | Alamat | Isi (body) | Hasil |
|---|---|---|---|
| GET | `/api/profile` | - | `{ profile: { username, email, fullName, bio, avatarUrl, equippedFrame, equippedTitle, ..., subscription } }`; `subscription` hanya untuk role `student` (null untuk admin/instruktur) |
| PUT | `/api/profile` | `{ fullName?, email?, bio?, avatarUrl? }` | `{ profile: { ... } }`; `subscription` ikut dikembalikan untuk siswa |
| GET | `/api/user/allowed-grades` | - | `{ grades: ["SD","SMP","SMK"] }` |
| PUT | `/api/user/allowed-grades` | `{ grades: ["SD","SMP"] }` | `{ grades }` |

## Koin Belajar & Toko Hadiah

Istilah UI: **Koin Belajar** = saldo yang bisa dibelanjakan (dashboard kanan atas).

```
saldo = max(0, total koin - harga item yang sudah dibeli)
```

`points.total` **tidak berkurang** saat berbelanja — total tetap dipakai untuk level. Harga item disimpan sebagai snapshot saat pembelian, jadi perubahan harga katalog tidak mengubah saldo lama.

| Method | Alamat | Isi (body) | Hasil |
|---|---|---|---|
| GET | `/api/shop/items` | - | `{ items: [{ id, jenis, nama, harga, ... }] }` |
| GET | `/api/shop` | - | `{ items, owned, equipped: { bingkai, gelar }, earned, spent, balance }` |
| POST | `/api/shop/buy` | `{ itemId }` | `{ owned, equipped, earned, spent, balance }` |
| POST | `/api/shop/equip` | `{ itemId }` | `{ equipped }` |
| POST | `/api/shop/unequip` | `{ jenis: "bingkai"\|"gelar" }` | `{ equipped }` |

Aturan:

- `buy` langsung memasang item yang dibeli (sama seperti `LP.beli` di frontend).
- Item yang sudah dimiliki → `409 ALREADY_OWNED`.
- Saldo kurang → `400 INSUFFICIENT_COINS`.
- Item tidak dikenal → `404 ITEM_NOT_FOUND`.
- Memasang item yang belum dimiliki → `400 NOT_OWNED`.
- Beli tidak bisa dibatalkan/refund. Jika task di-uncheck setelah belanja, saldo mentok di `0` (tidak minus).

**Sinkronisasi katalog:** `backend/shop-catalog.js` adalah salinan server-side dari `LP.HADIAH` di `kurikulum/core/jalur-belajar.js`. Id, jenis, dan harga harus sama persis. Kalau frontend menambah/mengubah item, backend wajib ikut diperbarui.

## Admin API

Semua endpoint di bawah wajib role `admin` atau `instruktur` (dibatasi permission per fitur lewat matriks `admin_role_permissions`; `admin` selalu punya semua). Endpoint plugin juga wajib `users.id` admin ada di `PLUGIN_DEVELOPER_USER_IDS`.

| Method | Alamat | Isi (body) | Hasil |
|---|---|---|---|
| GET | `/api/admin/me` | - | `{ id, username, fullName, email, phone, role, status, mustChangePassword, createdAt, permissions }` |
| PATCH | `/api/admin/me` | `{ fullName?, email?, phone? }` | `{ ...identitas }`; email unik (409 `EMAIL_EXISTS`), telepon 8–20 digit/`+`/spasi/strip |
| POST | `/api/admin/me/password` | `{ currentPassword, newPassword }` | `{ id }`; password minimal mengikuti pengaturan instansi, sesi lain dicabut |
| GET | `/api/admin/roles` | - | `{ roles: { admin, instruktur, siswa } }`; permission array tiap peran |
| PUT | `/api/admin/roles` | `{ roles: { admin?, instruktur?, siswa? } }` | `{ roles }`; permission wajib dikenal; admin selalu semua; hanya admin yang boleh menulis |
| GET | `/api/admin/audit?action=&actor=&targetType=&targetId=&page=&limit=` | - | `{ entries, page, limit, total, pages }`; `details` sudah di-parse |
| GET | `/api/admin/stats` | - | `{ students, content, plugins, activity, grades, curriculum }` |
| GET | `/api/admin/activity?limit=5` | - | `{ entries: [{ completed_at, task_id, user_id, username, full_name, title, points }] }`; submisi selesai terbaru (limit maks. 100) |
| GET | `/api/curriculum` | - | `{ exists, version, updatedAt, curriculum: { tahap, jalur } }`; **wajib sesi** (Bearer atau cookie) — dulu publik; materi berstatus `draft` disaring; cache `private` |
| GET | `/api/admin/curriculum` | - | `{ exists, curriculum: { tahap, jalur }, version, updatedAt }` |
| PUT | `/api/admin/curriculum` | `{ version, tahap, jalur }` | `{ exists, curriculum, version, updatedAt }`; mendukung `status` (`terbit`/`draft`), `headerStyle`, `sdSlide` pada materi serta `tasks` + `goals` deklaratif pada jalur (otomatis di-upsert ke tabel `tasks` agar valid di `POST /api/progress/:username`); `version` untuk optimistic concurrency |
| GET | `/api/admin/notifications?limit=20` | - | `{ notifications, unreadCount }`; notifikasi milik admin yang login |
| POST | `/api/admin/notifications/:id/read` | - | `{ id, read, unreadCount }` |
| POST | `/api/admin/notifications/read-all` | - | `{ updated, unreadCount: 0 }` |
| DELETE | `/api/admin/notifications` | - | `{ deleted, unreadCount: 0 }` |
| DELETE | `/api/admin/notifications/:id` | - | `{ id, deleted, unreadCount }` |
| GET | `/api/admin/badges` | - | `{ items, total }`; `rule` = `manual`, `tasks`, atau `points` |
| POST | `/api/admin/badges` | `{ name, description?, icon?, color?, rule?, threshold?, active? }` | `{ item }`; nama unik (409 `BADGE_NAME_EXISTS`) |
| PATCH | `/api/admin/badges/:id` | field yang diubah | `{ item }` |
| DELETE | `/api/admin/badges/:id` | - | `{ id }`; badge otomatis dilepas dari tugas |
| GET | `/api/admin/lencana` | - | `{ items, total }`; lencana jalur belajar sama dengan yang dilihat siswa (dibaca dari `users/kurikulum/data`), tiap item punya `key`, `grade`, `jalur`, `emoji`, `label`, `totalTasks`, `awarded`. Izin `badge.kelola` |
| GET | `/api/admin/lencana/:key/students` | - | `{ item, students, total }`; siswa yang menyelesaikan SEMUA task jalur itu (dasar sertifikat), tiap siswa punya `userId`, `username`, `fullName`, `completedAt`, `certificateNo`. `404` bila `key` tidak dikenal |
| GET | `/api/admin/curriculum-tasks?grade=SD\|SMP\|SMK` | - | `{ items, total }`; tugas kurikulum yang dilihat siswa (tabel `tasks`), hanya baca, dengan `completed` = jumlah siswa yang menyelesaikan. Izin `tugas.kelola` |
| GET | `/api/admin/tasks?search=&grade=&status=` | - | `{ items, total }`; tiap item memuat `submitted` dan `pending` |
| POST | `/api/admin/tasks` | `{ title, description?, grade, type, points?, due, status?, badgeId? }` | `{ item }` |
| PATCH | `/api/admin/tasks/:id` | field yang diubah | `{ item }` |
| DELETE | `/api/admin/tasks/:id` | - | `{ id }`; pengumpulan ikut terhapus |
| GET | `/api/admin/tasks/:id/submissions` | - | `{ items, total }`; berisi `student_id`, `student_name`, `status`, `answer`, `score`, `feedback` |
| PATCH | `/api/admin/submissions/:id` | `{ status, score?, feedback? }` | `{ item }`; `status` = `revisi` atau `dinilai` |
| GET | `/api/admin/settings` | - | `{ settings, updatedAt }` |
| PUT | `/api/admin/settings` | `{ settings }` | `{ settings }` |
| GET | `/api/admin/users?search=&status=&grade=&page=&limit=` | - | `{ users, page, limit, total, pages, stats }`; hanya role `student`; `grade` = `SD`, `SMP`, atau `SMK`; tiap user memuat `attendance: { hadir, total, pct }` dan `attendancePct` |
| GET | `/api/admin/users/:id` | - | `{ user, points, progress, progressRows, items, sessions, activeSessions }` |
| POST | `/api/admin/users` | `{ username?, email?, fullName?, password?, allowedGrades? }` | `{ id, username, email, allowedGrades, temporaryPassword? }` |
| PATCH | `/api/admin/users/:id` | `{ username?, email?, fullName?, bio?, avatarUrl?, allowedGrades? }` | `{ user }` |
| POST | `/api/admin/users/:id/reset-password` | `{ password? }` | `{ id, temporaryPassword? }`; semua sesi dicabut |
| POST | `/api/admin/users/:id/suspend` | `{}` atau `{ status: "active" }` | `{ id, status }` |
| POST | `/api/admin/users/:id/revoke-sessions` | - | `{ revoked }` |
| DELETE | `/api/admin/users/:id` | - | soft delete `{ id, status: "deleted" }` |
| GET | `/api/admin/instructors?limit=500` | - | `{ items, total }`; `{ id, username, name, email, role, grades, active, assignments, studentIds }`; `assignments[]` = `{ grade, tahap, studentIds[] }`; `studentIds` adalah gabungan semua murid binaan; `role` = `admin`, `instruktur`, atau `siswa`; hanya akun non-deleted |
| POST | `/api/admin/instructors` | `{ name, email, role, grades, password?, active, assignments?, studentIds? }` | `{ item, temporaryPassword? }` | 201; `must_change_password = 1`; `password` default dibuat otomatis; penugasan tahap/murid hanya untuk `role: "instruktur"` |
| PATCH | `/api/admin/instructors/:id` | `{ name?, email?, role?, grades?, active?, assignments?, studentIds? }` | `{ item }` | boleh diubah kecuali akun sendiri; admin tidak bisa diubah oleh instruktur. `assignments` ada → daftar tahap diganti; hanya `studentIds` → keanggotaan berubah tanpa menghapus penempatan tahap |
| DELETE | `/api/admin/instructors/:id` | - | soft delete `{ id, status: "deleted" }`; sesi dan penugasan dicabut |
| GET | `/api/admin/users/:id/guardians` | - | `{ items, total }`; daftar wali `{ id, name, email, relation, createdAt, updatedAt }` |
| PUT | `/api/admin/users/:id/guardians` | `{ guardians: [{ name, email, relation? }] }` | `{ items, total, queued: { created, revived, total, months } }`; **replace** seluruh wali (dicocokkan lewat email: wali yang dipertahankan tetap memakai `id` dan tautannya, wali yang dihilangkan dihapus dan tautannya otomatis dicabut), maks. 5; `relation` = `ayah`/`ibu`/`wali`/`lainnya` (default `wali`); email unik per siswa. Wali baru otomatis diantrekan untuk semua bulan langganan yang tersisa bila siswa sudah punya tanggal berlangganan |
| GET | `/api/admin/users/:id/report-links` | - | `{ items, total }`; daftar tautan `{ id, guardianId, guardianName, guardianEmail, status, expiresAt, revokedAt, lastAccessedAt, accessCount, createdAt }`; `status` = `active`/`expired`/`revoked` |
| POST | `/api/admin/users/:id/report-links` | `{ guardianId?, expiresInDays? }` | `{ item: { id, studentId, guardianId, url, pageUrl, expiresAt, createdAt } }`; `url` = alamat API (JSON), `pageUrl` = alamat halaman wali yang dikirim ke email; token asli hanya muncul sekali (di `url` dan `pageUrl`) |
| DELETE | `/api/admin/users/:id/report-links/:linkId` | - | `{ id, revoked: true }`; tautan langsung tidak bisa diakses lagi |
| PUT | `/api/admin/users/:id/subscription` | `{ startedAt: "YYYY-MM-DD" \| null, months?: 1-36 }` | `{ item: { userId, subscriptionStartedAt, subscriptionMonths, subscriptionEndsAt, firstReportDueDate, lastReportDueDate }, deliveries: { rescheduled, skipped }, queued: { created, revived, total, months } }`; `null` menghapus tanggal dan durasi; field `startedAt` wajib ada. `months` = jumlah laporan bulanan (default 1 bila belum pernah diatur; bila `months` tidak dikirim, durasi lama dipertahankan). Email semua wali untuk bulan 1..`months` ikut diantrekan; memperpendek durasi membatalkan bulan di luar durasi |
| GET | `/api/admin/users/:id/report-deliveries` | query `status?`, `page?`, `limit?` (maks. 100) | `{ items, total, page, limit, pages, subscription }`; catatan pengiriman email laporan siswa itu; tiap item memuat `kind` (`month1`..`month36`) dan `month` |
| GET | `/api/admin/report-deliveries` | query `status?`, `page?`, `limit?` | `{ items, total, page, limit, pages }`; semua siswa, berguna untuk memantau yang `failed` |
| POST | `/api/admin/report-deliveries/run` | `{ today?, studentId?, limit? }` | `{ summary: { today, provider, processed, sent, failed, skipped, errors } }`; menjalankan pengiriman yang jatuh tempo sekarang. `today` (`YYYY-MM-DD`) hanya boleh hari ini atau sebelumnya (`400` bila lebih maju, supaya jadwal tidak bisa dipercepat); `studentId` membatasi ke satu siswa; `limit` maks. 200. Mengikuti kebijakan percobaan ulang yang sama dengan penjadwal |
| POST | `/api/admin/report-deliveries/:id/retry` | - | `{ item }`; mengembalikan baris `pending`/`failed`/`skipped` menjadi `pending`, mereset `attempts`, membersihkan error, dan memajukan `dueDate` ke hari ini. Baris `sent` ditolak `409 DELIVERY_ALREADY_SENT` |
| POST | `/api/admin/report-deliveries/:id/preview` | - | `{ item, email: { subject, text, html }, preview: true }`; pratinjau isi email memakai token placeholder, tidak membuat tautan asli dan tidak mengubah status |
| GET | `/api/admin/finance/summary?from=&to=` | - | `{ from, to, pemasukan, pemasukanLain, pengeluaran, payroll: { count, total }, laba, labaOperasional, diskon, transaksi: { total, paid, pending, failed, refunded, pemasukan, menunggu }, menunggu: { total, count }, perJenjang, pengeluaranKategori, pengeluaranStatus, harian }`; rentang default bulan berjalan (WIB), maksimal 401 hari; `pengeluaran` dan `harian[].keluar` hanya menghitung pengeluaran berstatus `paid` |
| GET | `/api/admin/finance/transactions?q=&status=&grade=&learningPathId=&from=&to=&sort=&dir=&page=&limit=` | - | `{ items, total, page, pages, limit, ringkasan }`; `sort` = `tanggal`/`total`/`nama`/`status`/`code`; `dir` = `asc`/`desc` |
| POST | `/api/admin/finance/transactions` | `{ studentId, learningPathId, learningPathName?, grade?, price, discount?, method, status?, note?, promo?, paidAt? }` | `{ item }` 201; `total` dihitung server (`price - discount`); kode tampilan `TRX-1001` (1000 + id); `promo` opsional, harus kode promo yang terdaftar |
| PATCH | `/api/admin/finance/transactions/:id` | field yang diubah | `{ item }`; `paidAt` + `status: "paid"` mengisi tanggal lunas; status selain `paid` mengosongkan tanggal/verifikasi; `promo: ""` melepas promo |
| DELETE | `/api/admin/finance/transactions/:id` | - | `{ id }` |
| GET | `/api/admin/finance/expenses?from=&to=&kategori=&status=&q=&page=&limit=` | - | `{ items, total, page, pages, limit, ringkasan: { total, dibayar } }`; `ringkasan.total` = nominal hasil filter, `dibayar` = nominal berstatus `paid` (tanpa filter status) |
| POST | `/api/admin/finance/expenses` | `{ kategori, nominal, tanggal?, keterangan?, catatan?, status?, bukti? }` | `{ item }` 201; `tanggal` default hari ini (WIB); `status` default `paid`; kode tampilan `EXP-501` (500 + id); `keterangan` = ringkasan singkat, `catatan` = detail/alasan terpisah |
| PATCH | `/api/admin/finance/expenses/:id` | field yang diubah | `{ item }`; `status` = `submitted`/`approved`/`paid`/`rejected`, `bukti` maks. 200 karakter, `keterangan` maks. 200 karakter |
| DELETE | `/api/admin/finance/expenses/:id` | - | `{ id }` |
| GET | `/api/admin/finance/income?from=&to=&kategori=&q=&page=&limit=` | - | `{ items, total, page, pages, limit, ringkasan }`; pemasukan perusahaan di luar pembayaran siswa |
| POST | `/api/admin/finance/income` | `{ kategori, nominal, keterangan?, tanggal?, bukti? }` | `{ item }` 201; kode tampilan `INC-${300 + id}` |
| PATCH | `/api/admin/finance/income/:id` | field yang diubah | `{ item }` |
| DELETE | `/api/admin/finance/income/:id` | - | `{ id }` |
| GET | `/api/admin/finance/payroll?periode=&status=&q=&page=&limit=` | - | `{ items, total, page, pages, limit, ringkasan: { total, draft: { count, total }, paid: { count, total } } }`; urut periode terbaru lalu nama |
| POST | `/api/admin/finance/payroll` | `{ refUserId?, nama?, tipe?, periode, pokok, tunjangan?, bonus?, potongan? }` | `{ item }` 201; `periode` wajib `YYYY-MM` dan tidak boleh masa depan; `refUserId` (instruktur) mengisi nama dari akun; tanpa `refUserId` wajib `nama` (tipe `Staf`); `total` = pokok + tunjangan + bonus − potongan |
| PATCH | `/api/admin/finance/payroll/:id` | field yang diubah | `{ item }`; hanya payroll `draft` (yang sudah dibayar → `409 PAYROLL_LOCKED`) |
| POST | `/api/admin/finance/payroll/:id/pay` | `{ tanggal?, metode? }` | `{ item }`; `tanggal` default hari ini, tidak boleh sebelum awal periode atau di masa depan; status menjadi `paid` dan data terkunci |
| DELETE | `/api/admin/finance/payroll/:id` | - | `{ id }`; hanya payroll `draft` |
| GET | `/api/admin/finance/budgets?periode=` | - | `{ items, total, ringkasan: { total } }`; tanpa `periode` mengembalikan semua bulan |
| POST | `/api/admin/finance/budgets` | `{ periode, kategori, jumlah }` | `{ item }` 201; unik per periode + kategori (`409 CONFLICT`) |
| PATCH | `/api/admin/finance/budgets/:id` | `{ jumlah }` | `{ item }`; periode/kategori bersifat tetap |
| DELETE | `/api/admin/finance/budgets/:id` | - | `{ id }` |
| GET | `/api/admin/finance/company?periode=YYYY-MM` | - | `{ periode, from, to, pemasukanSiswa, pemasukanLain: { count, total }, pemasukan, pengeluaran: { submitted, approved, paid, rejected }, payroll: { periode, draft, paid, dibayarBulanIni }, anggaran: { total, realisasi, komitmen, sisa, rows } }`; `rows[]` = `{ id, kategori, anggaran, realisasi, komitmen, sisa, pct, status }` dengan `status` = `ok`/`warn`/`over`/`none` |
| GET | `/api/admin/finance/promos?q=&aktif=&page=&limit=` | - | `{ items, total, page, pages, limit }`; item `{ id, kode, nama, tipe, nilai, jenjang, mulai, selesai, kuota, aktif, dipakai }`; `dipakai` dihitung dari transaksi `paid`/`pending` |
| POST | `/api/admin/finance/promos` | `{ kode, nama, tipe, nilai, jenjang?, mulai, selesai, kuota?, aktif? }` | `{ item }` 201; `kode` 3-20 huruf/angka (otomatis huruf besar), duplikat → `409 CONFLICT`; `tipe` = `persen` (≤ 100) / `nominal` (≤ 5.000.000); `kuota` kosong = tanpa batas |
| PATCH | `/api/admin/finance/promos/:id` | field yang diubah | `{ item }`; `kode` tetap; `kuota` tidak boleh lebih kecil dari `dipakai` |
| DELETE | `/api/admin/finance/promos/:id` | - | `{ id }`; promo yang sudah dipakai → `409 PROMO_DIPAKAI` (nonaktifkan saja) |
| GET | `/api/admin/finance/packages?q=` | - | `{ items, total }`; item `{ id, key, harga, aktif, updatedAt }`; hanya jalur yang harganya diubah dari harga kurikulum |
| POST | `/api/admin/finance/packages` | `{ key, harga, aktif? }` | `{ item }` 201/200; **upsert** per `key` berformat `Jenjang|Nama jalur` |
| DELETE | `/api/admin/finance/packages/:id` | - | `{ id }`; menghapus override sehingga jalur kembali ke harga kurikulum |
| GET | `/api/admin/finance/audit?q=&module=&action=&actor=&from=&to=&page=&limit=` | - | `{ items, entries, total, page, pages, limit }`; entri berbentuk `DCFinanceAudit` (`action`, `module`, `entityType`, `entityId`, `summary`, `_src: "server"`); `module` = `siswa`/`pengeluaran`/`pemasukan`/`payroll`/`anggaran`/`promo`/`paket` |

Perilaku penting:

- Semua endpoint admin (termasuk `/api/admin/roles` dan `/api/admin/instructors`) diblokir instruktur kecuali memiliki permission dari matriks `admin_role_permissions`; `admin` selalu punya semua. Penolakan memakai kode `PERMISSION_DENIED`. Mutasi berat (`PUT /roles`) hanya boleh admin.
- Peran yang didukung: `student`, `admin`, dan `instruktur`. Role lama `ortu` tidak lagi dibuat dan ditolak saat login (`ROLE_NOT_SUPPORTED`); sisa baris `ortu` di database perlu dimigrasikan manual.
- Akun dengan role `instruktur` login memakai `/api/auth/*` normal, tetapi akses ke panel Admin masih dibatasi UI (hanya akun admin yang masuk ke `/admin/`). Permission server tetap ditegakkan per endpoint.
- Penugasan instruktur disimpan di `instructor_stages` (tahap yang diampu, termasuk yang belum berisi murid) dan `instructor_students` (satu murid hanya boleh punya satu instruktur). Murid yang dipindah ke instruktur lain otomatis dilepas dari pemilik lama. `studentIds` tanpa `assignments` mempertahankan penempatan tahap yang sudah ada; mengirim `assignments` mengganti seluruh daftar tahap. Murid dan tahap hanya valid untuk akun `instruktur`, dan semua ID murid divalidasi harus akun `student` yang tidak terhapus.

- Admin tidak bisa membuat/mengubah akun admin lewat API; akun admin hanya lewat CLI.
- Admin hanya melihat dan mengelola user role `student`.
- Filter `grade` pada daftar siswa menyertakan murid dengan `allowed_grades` kosong karena kosong berarti semua jenjang.
- `GET /api/admin/users` mengembalikan `stats.tasks_total` agar UI dapat menghitung persentase progres terhadap total task.
- `GET /api/admin/stats` menghitung `grades` dari penempatan jenjang eksplisit; satu murid dengan beberapa jenjang dapat terhitung di lebih dari satu jenjang.
- `POST /api/admin/users` selalu membuat role `student` dan `must_change_password = 1`.
- `username` boleh dihilangkan. Server akan membuat username unik dari bagian sebelum `@` pada email (atau `fullName`), sehingga form Admin cukup mengirim `email`, `fullName`, dan `allowedGrades`.
- Reset password dan suspend mencabut semua sesi murid. Soft delete mencabut sesi dan menolak login.
- Rename username aman untuk data murid karena relasi memakai `user_id`.
- `PUT /api/admin/curriculum` menyimpan seluruh dokumen `tahap` + `jalur` + `materi` secara atomik. Kirim `version` yang didapat dari GET; jika sudah berubah, server membalas `409 CURRICULUM_VERSION_CONFLICT` dengan `details.currentVersion`.
- HTML materi ditolak bila mengandung `<script>`, `<iframe>`, `<object>`, `<embed>`, event handler inline, `javascript:`, `vbscript:`, `srcdoc`, atau `data:text/html`.
- Endpoint kurikulum WYSIWYG masih khusus Admin. Tautan materi per task yang dibaca portal murid disimpan di tabel `materials` dan disajikan oleh endpoint publik `/api/materials` (lihat bagian "Materi per task").
- Soal kode wajib `grade: "SMP"` atau `"SMK"` dan `language`: `HTML/CSS`, `Python`, atau `JavaScript`. `Python`/`JavaScript` wajib punya 1-100 `tests` berisi `{ i, o }`; `HTML/CSS` wajib punya `criteria`.
- Notifikasi admin disimpan di tabel `admin_notifications` per akun admin, sehingga status baca/hapus admin1 tidak memengaruhi admin2. Notifikasi dibuat untuk `student.create`, `progress.complete`, `curriculum.update`, `plugin.upload`, dan `plugin.publish`; `dedupe_key` mencegah duplikasi.
- **Badge & Tugas Admin** disimpan di tabel `admin_badges`, `admin_tasks`, dan `admin_task_submissions` (bukan localStorage). Tabel `admin_tasks` terpisah dari `tasks` kurikulum.
- Lencana jalur belajar tidak disimpan di database: katalognya dibaca dari file data jalur siswa (`jalur-data*.js`) lewat `lencana-catalog.js`, dan siswa berhak bila semua task jalurnya (termasuk Project Akhir / Capstone) tercatat selesai di tabel `progress`. Nomor sertifikat dibuat deterministik (`DCC/<tahun>/<jenjang>/<jalur>/<id siswa>`), jadi tidak ada tabel sertifikat.
- Tugas Kurikulum (`tasks`) dan Tugas Admin (`admin_tasks`) adalah dua daftar terpisah. Impor tugas lewat file (CSV/JSON) dilakukan di halaman admin dan memakai `POST /api/admin/tasks` per tugas (maks. 50 tugas per file).
- Badge: `name` wajib (maks. 40, unik tanpa beda kapital), `rule` = `manual`/`tasks`/`points`, `threshold` ≥ 1 untuk rule non-manual, `color` = `sky`/`indigo`/`emerald`/`amber`/`rose`.
- Tugas admin: `grade` = `SD`/`SMP`/`SMK`, `type` = `kode`/`proyek`/`kuis`, `status` = `draft`/`terbit`/`ditutup`, `points` 0-1000, `due` wajib format `YYYY-MM-DD`, `badgeId` harus ada bila diisi.
- Pengumpulan: `status` = `dikumpulkan`/`revisi`/`dinilai`. `dinilai` wajib `score` 0-100; `revisi` wajib `feedback`. Aksi penilaian tercatat sebagai `admin_task.grade`.
- `GET /api/admin/settings` mengembalikan `{}` bila belum pernah disimpan. `logo` disimpan sebagai data URL gambar (maks. ±900.000 karakter) atau URL http(s).
- Endpoint `/api/admin/roles` dan `/api/admin/instructors` tersedia. Hak akses disimpan di tabel `admin_role_permissions` (peran → daftar permission); `PUT /api/admin/roles` hanya boleh admin dan melakukan validasi permission yang dikenal.
- Wali siswa untuk laporan publik disimpan di tabel `student_guardians` (`student_user_id`, `name`, `email`, `relation`, `created_by`). Wali bukan akun login dan tidak punya password/sesi. Satu siswa maksimal 5 wali; email unik per siswa.
- Tautan laporan publik disimpan di tabel `report_links` (`token_hash`, `student_user_id`, `guardian_id`, `expires_at`, `revoked_at`, `access_count`). Token asli hanya dikembalikan sekali saat pembuatan; database menyimpan SHA-256. Default berlaku 30 hari, maksimal 365 hari, dan bisa dicabut kapan saja.
- Orang tua tidak lagi punya akun login; kontak wali disimpan di `student_guardians` dan laporan dibagikan lewat tautan publik `report_links`.
- Tanggal mulai berlangganan disimpan di `users.subscription_started_at` (`YYYY-MM-DD`, tanpa jam; kosong = belum berlangganan). Tanggal harus sah (mis. `2026-02-30` ditolak) dengan tahun 2000-2100. Durasi langganan disimpan di `users.subscription_months` (1-36, `NULL` = belum diatur dan diperlakukan seperti 1 bulan). `GET /api/admin/users/:id` dan daftar user memuat `subscriptionStartedAt`, `subscriptionMonths`, dan `subscriptionEndsAt`; detail juga memuat `firstReportDueDate` dan `lastReportDueDate`.
- Email laporan bulanan jatuh tempo **N bulan kalender setelah** tanggal mulai, untuk N = 1..`subscriptionMonths`. Bila tanggalnya tidak ada di bulan tujuan, dipotong ke hari terakhir bulan itu (31 Jan → 28/29 Feb). `subscriptionEndsAt` adalah hari terakhir masa langganan (tanggal mulai + durasi − 1 hari).
- Catatan pengiriman disimpan di tabel `report_deliveries`, satu baris per email per penerima per bulan. `kind` = `month1`..`month36`; indeks unik (siswa + email penerima tanpa beda huruf besar/kecil + `kind` + `period`) mencegah email ganda walaupun penjadwal berjalan dua kali atau server restart. Email penerima disimpan sebagai salinan; token mentah tidak pernah disimpan (hanya `report_link_id`).
- `status`: `pending` → `sent` | `failed` | `skipped`. `sent` bersifat final (tidak bisa dibatalkan atau dikirim ulang). `failed` boleh dicoba lagi (`attempts` bertambah, alasan di `lastError`, maks. 500 karakter). `skipped` boleh dihidupkan lagi oleh antrean bila tanggal atau wali diisi kembali.
- Mengubah tanggal/durasi berlangganan menggeser `dueDate` pengiriman `pending` sesuai bulannya dan membatalkan bulan yang melewati durasi; menghapus tanggal membatalkan yang `pending`/`failed` (`skipped`). Yang sudah `sent` tidak disentuh. Menghapus wali membatalkan email yang belum terkirim ke wali itu, sejalan dengan tautannya yang dicabut.
- Pengiriman email otomatis ke wali dijalankan penjadwal (`report-scheduler.js`) lewat `mailer.js`; cara mengaktifkan dan kebijakannya ada di bagian [Pengiriman email laporan](#pengiriman-email-laporan).
- Semua aksi admin dicatat di tabel `admin_audit` (`actor_user_id`, `actor_username`, `action`, `target_type`, `target_id`, `details`, `ip`); perubahan wali memakai `guardian.update`, pembuatan tautan `report_link.create`, pencabutan `report_link.revoke`, dan perubahan tanggal/durasi berlangganan `subscription.update` (berisi `from`, `to`, `fromMonths`, `toMonths`, `rescheduled`, `skipped`).
- **Finance khusus admin.** `/api/admin/finance/*` memakai `auth.requireAdmin`, bukan permission matriks, sehingga akun `instruktur` ditolak `403 ADMIN_REQUIRED` walaupun punya permission lain. Tidak ada permission baru yang ditambahkan ke `admin_role_permissions`.
- Nominal finance berupa integer rupiah (0 – 1.000.000.000); `nominal` pengeluaran dan pemasukan wajib > 0. Diskon tidak boleh melebihi harga, dan `total` selalu dihitung ulang server (`price - discount`), termasuk saat PATCH.
- `status` transaksi: `paid`/`pending`/`failed`/`refunded`. Saat status menjadi `paid`, server mengisi `paid_at` (UTC), `paid_on` (tanggal WIB), `verified_by`, dan `verified_at`; `paidAt` pada body mengatur tanggal WIB-nya. Status selain `paid` mengosongkan kolom verifikasi tersebut.
- `status` pengeluaran: `submitted` → `approved` → `paid`, atau `rejected`. Baris lama otomatis bermigrasi menjadi `paid` agar laporan tidak berubah. Hanya `paid` yang dihitung sebagai kas keluar di `finance/summary` dan `finance/company`; `approved` tampil sebagai komitmen anggaran.
- Pemasukan perusahaan (donasi, sponsor, penjualan merchandise, hibah) disimpan terpisah di `finance_incomes` supaya tidak dihitung ganda dengan pembayaran siswa yang masuk otomatis saat transaksi lunas.
- Payroll memakai `periode` `YYYY-MM` (tidak boleh masa depan) dan unik per penerima per periode: instruktur berdasarkan `ref_user_id`, staf lain berdasarkan nama tanpa beda kapital. Hanya payroll `paid` yang dihitung sebagai pengeluaran; payroll `draft` tampil sebagai rencana. Payroll yang sudah dibayar terkunci (`409 PAYROLL_LOCKED`) dan tanggal pembayarannya tidak boleh sebelum awal periode atau di masa depan.
- Anggaran operasional disimpan per `periode` + `kategori` (unik) di `finance_budgets`. `GET /api/admin/finance/company` menggabungkan pemasukan siswa, pemasukan lain, realisasi pengeluaran `paid`, komitmen `approved`, dan payroll yang dibayar pada bulan itu; status baris `ok` (< 80%), `warn` (80-100%), `over` (> 100%), atau `none` (belum dianggarkan).
- Tanggal laporan memakai `paid_on` (transaksi/payroll), `received_on` (pemasukan lain), dan `spent_on` (pengeluaran) berformat `YYYY-MM-DD` WIB. Transaksi yang belum lunas memakai tanggal pencatatan yang dikonversi ke WIB agar tetap muncul di filter/urut.
- Kode tampilan stabil dibuat setelah insert: `TRX-${1000 + id}`, `EXP-${500 + id}`, `INC-${300 + id}`, dan `PAY-${100 + id}`. Kode tidak berubah saat data diubah.
- Audit finance memakai `finance_transaction.*`, `finance_expense.*`, `finance_income.*`, `finance_payroll.create`/`update`/`pay`/`delete`, `finance_budget.create`/`update`/`delete`, `finance_promo.create`/`update`/`delete`, dan `finance_package.create`/`update`/`delete` dengan `target_type = 'finance'`. `GET /api/admin/finance/audit` membacanya kembali dan memetakannya ke bentuk entri `DCFinanceAudit` agar UI bisa menampilkan log lokal dan server dengan tampilan yang sama.
- Promo memakai kode unik tanpa beda huruf besar/kecil; pemakaian dihitung dari `finance_transactions.promo_code` berstatus `paid`/`pending`, bukan counter, sehingga tidak melenceng saat transaksi diubah atau dihapus. Hapus promo yang sudah dipakai ditolak (`409 PROMO_DIPAKAI`).
- Harga paket (`finance_packages`) hanya menyimpan jalur yang berbeda dari harga kurikulum; `POST` bersifat upsert per `path_key` sehingga UI tidak perlu tahu id baris. Tanpa baris, harga mengikuti kurikulum.
- Detail validasi finance dikembalikan sebagai `400 VALIDATION_ERROR` dengan `details.field` (mis. `price`, `discount`, `studentId`, `tanggal`, `nominal`, `periode`, `potongan`). Rentang `from`/`to` yang terbalik atau lebih dari 401 hari juga ditolak.
- Rate limit admin: 60 request/menit per admin per path.

## Langganan & Pembayaran

Alur manual (belum ada gateway): siswa memilih paket → checkout membuat invoice + transaksi Finance `pending` → siswa transfer → admin mengonfirmasi → langganan aktif dan email laporan bulanan diantrekan. Konfirmasi admin dan pelunasan transaksi Finance memakai fungsi yang sama, sehingga gateway nanti cukup memanggil konfirmasi itu dari webhook tanpa mengubah kontrak API frontend.

Paket harga disimpan per `path_key` (`Jenjang|Nama jalur`, atau `|Semua jalur` untuk semua jenjang) × `months` (1–36). Harga disalin ke invoice saat checkout agar riwayat tidak berubah saat paket diubah.

### Endpoint siswa

| Method | Alamat | Isi (body) | Hasil |
|---|---|---|---|
| GET | `/api/subscription` | - | `{ subscription, pendingPayment, instructions, payments }`; `subscription` = `{ startedAt, months, endsAt, active, daysLeft, firstReportDueDate, lastReportDueDate }`; `instructions` = instruksi transfer untuk invoice `pending` (null bila tidak ada) |
| GET | `/api/packages?grade=` | - | `{ items, total }`; publik (tanpa token), menggabungkan paket `subscription_packages` (`months = 1`) dan override `finance_packages` untuk sinkronisasi Landing Page |
| GET | `/api/subscription/promos` | - | `{ items, total }`; publik (tanpa token), daftar promo aktif yang berlaku hari ini (WIB) |
| GET | `/api/subscription/packages?grade=` | - | `{ items, total }`; hanya paket aktif, item `{ id, key, pathName, grade, months, price, active, createdAt, updatedAt }`; `grade` menyertakan paket `\|Semua jalur` |
| POST | `/api/subscription/checkout` | `{ packageId }` atau `{ key, months }` | `{ item, instructions, reused }`; `201` invoice baru, `200` bila invoice pending untuk paket yang sama masih berlaku; `instructions` = `{ provider, method, code, total, expiresOn, bankName, accountNumber, accountHolder, note, paymentUrl, redirectUrl }` |
| GET | `/api/subscription/payments/:id` | - | `{ item }`; hanya invoice milik siswa itu (`404` bila bukan) |
| POST | `/api/subscription/payments/:id/proof` | `{ image, name? }` | `{ item }`; `image` = data URL base64 PNG/JPEG/WEBP/PDF maks. 600 KB; hanya invoice `pending` milik siswa; `409` bila status lain |
| POST | `/api/subscription/payments/:id/cancel` | `{ reason? }` | `{ item }`; hanya status `pending` |
| GET | `/api/payment/methods` | - | `{ methods: { bank, qris, gateway } }`; publik (tanpa token), tidak menyertakan secret key |
| POST | `/api/subscription/payments/webhook` | `{ order_id \| external_id \| merchant_ref \| code, transaction_status \| status, provider?, fraud_status? }` | `{ orderId, status, result? }`; webhook callback gateway; status lunas (`settlement`/`capture`/`paid`/`completed`/`success`) memicu konfirmasi otomatis & event SSE `payment.settled`; status gagal (`deny`/`cancel`/`expire`/`failed`) menandai `failed` |
| POST | `/api/subscription/payments/:code/simulate-pay` | `{ status?: "paid" \| "failed" }` | `{ code, status, result? }`; simulator sandbox pelunasan/gagal instan; di `NODE_ENV=production` dibatasi khusus `admin` (`403 FORBIDDEN` untuk non-admin) |

### Endpoint admin

| Method | Alamat | Isi (body) | Hasil |
|---|---|---|---|
| GET | `/api/admin/finance/payment-settings` | - | `{ settings }`; konfigurasi metode bank, QRIS (statis/dinamis), dan kredensial gateway yang tersimpan di DB (`admin_settings`) |
| PUT | `/api/admin/finance/payment-settings` | `{ bankActive?, bankName?, bankAccount?, bankHolder?, bankNote?, qrisActive?, qrisMode?, qrisMerchantName?, qrisNmid?, qrisPayload?, qrisImageUrl?, gatewayProvider?, gatewayEnvironment?, gatewayServerKey?, gatewayClientKey?, gatewayMerchantId?, gatewayWebhookSecret?, autoConfirmPaid? }` | `{ settings }`; menyimpan konfigurasi pembayaran (menerima payload langsung atau terbungkus `{ settings }`) |
| GET | `/api/admin/subscription/packages?grade=` | - | `{ items, total }`; termasuk paket nonaktif |
| PUT | `/api/admin/subscription/packages` | `{ key, months, price, aktif? }` | `{ item }` 201/200; **upsert** per `key` + `months` |
| DELETE | `/api/admin/subscription/packages/:id` | - | `{ id }`; invoice lama menyimpan salinan nama/harga, jadi riwayat tetap utuh |
| GET | `/api/admin/subscription/payments?status=&studentId=&q=&page=&limit=` | - | `{ items, total, page, limit, pages }`; item memuat `studentId`, `studentName`, `studentUsername`, `financeTransactionId`, `confirmedBy`, `hasProof`, `proof: { name, mime, size, uploadedAt }`; `q` mencari kode invoice, nama, atau username siswa |
| GET | `/api/admin/subscription/payments/:id` | - | `{ item }`; invoice kedaluwarsa ditandai `expired` saat dibaca; bila ada bukti, `proofDataUrl` berisi data URL lengkap |
| POST | `/api/admin/subscription/payments` | `{ studentId, packageId \| key+months, method?, paidAt?, note? }` | `{ item, subscription, activation }` 201; mencatat pembayaran tunai/transfer yang diterima langsung, invoice langsung `paid`, transaksi Finance ikut lunas, langganan aktif |
| POST | `/api/admin/subscription/payments/:id/confirm` | `{ paidAt?, note? }` | `{ item, subscription, activation, alreadyPaid }`; `paidAt` (`YYYY-MM-DD`) default hari ini; invoice yang sudah `paid` mengembalikan `alreadyPaid: true` tanpa menambah durasi |
| POST | `/api/admin/subscription/payments/:id/reject` | `{ reason? }` | `{ item }`; status menjadi `failed`, transaksi Finance tertaut ikut `failed` |

Perilaku penting:

- **Endpoint admin langganan khusus `admin`.** Semua `/api/admin/subscription/*` memakai `auth.requireAdmin` (bukan matriks permission), sehingga akun `instruktur` ditolak `403 ADMIN_REQUIRED` seperti modul Finance.
- Status invoice: `pending` → `paid` | `failed` | `cancelled` | `expired` | `refunded`. Hanya `pending` yang bisa dibatalkan siswa; admin boleh mengonfirmasi/menolak `pending`, `expired`, atau `failed`. Invoice `paid` bersifat final.
- Invoice kedaluwarsa setelah `SUBSCRIPTION_INVOICE_DAYS` hari (default 3, maks. 30) dan otomatis menjadi `expired` saat dibaca; transaksi Finance tertaut menjadi `failed`. Checkout ulang membuat invoice baru.
- Checkout membuat baris `finance_transactions` `pending` dengan catatan `Langganan <N> bulan (<kode>)`. Menandai transaksi itu `paid` lewat `PATCH /api/admin/finance/transactions/:id` juga mengaktifkan langganan (hook `activateForFinanceTransaction`), jadi UI Finance dan endpoint langganan konsisten.
- Konfirmasi saat langganan masih aktif **menambah** durasi (`subscription_months` bertambah, tanggal mulai tetap). Konfirmasi setelah habis atau saat belum pernah berlangganan memulai siklus baru pada hari pembayaran; baris `report_deliveries` siklus lama diberi `period = "cycle:<tanggal mulai lama>"` agar tidak bentrok dengan siklus baru.
- Total durasi dibatasi 36 bulan; checkout yang akan melewati batas ditolak `400 VALIDATION_ERROR` dengan `details.field = "packageId"`.
- Konfirmasi mengantrekan email laporan bulan 1..durasi total untuk semua wali (idempoten, tidak menggandakan email). Aktivasi tidak memindai ulang seluruh antrean karena tanggal mulai tidak berubah saat perpanjangan.
- Instruksi transfer dibaca dari `SUBSCRIPTION_BANK_NAME`, `SUBSCRIPTION_BANK_ACCOUNT`, `SUBSCRIPTION_BANK_HOLDER`, dan `SUBSCRIPTION_PAYMENT_NOTE`. Bila bank kosong, `note` meminta siswa menghubungi admin dan `paymentUrl` bernilai `null` (nanti diisi gateway).
- Audit: `subscription_package.create`/`update`/`delete`, `subscription_payment.create`/`manual`/`proof`/`confirm`/`reject`/`cancel`, dan `subscription.activate` dengan `target_type` `subscription_package`, `subscription_payment`, atau `user`.
- Rate limit checkout: 20 request/menit per siswa per path; unggah bukti transfer juga 20 request/menit per siswa.
- Bukti transfer disimpan sebagai base64 di `subscription_payments` (maks. 600 KB; PNG/JPEG/WEBP/PDF). Tipe file diperiksa dari magic bytes, bukan hanya label MIME. Daftar invoice hanya membawa metadata `proof`; isi file (`proofDataUrl`) hanya dikirim di detail admin agar respons daftar tetap ringan.
- Notifikasi otomatis: siswa menerima `subscription.invoice` (checkout), `subscription.active` (konfirmasi/pembayaran manual), `subscription.rejected`, `subscription.expired`, dan `subscription.expiring`; admin menerima `subscription.checkout` dan `subscription.proof`. Semua memakai `dedupeKey` berbasis id invoice (atau tanggal berakhir untuk pengingat) supaya tidak berulang. Notifikasi bersifat pelengkap dan tidak pernah menggagalkan pembayaran.
- Invoice kedaluwarsa diperiksa saat endpoint dibaca dan lewat sapuan tiap jam di server (`expirePending`), sehingga status tetap benar walau tidak ada akses. Invoice yang sudah `expired`/`failed` masih bisa dikonfirmasi admin bila uangnya benar-benar diterima.
- Sapuan yang sama mengirim pengingat `subscription.expiring` sekali per siklus bila langganan berakhir dalam `SUBSCRIPTION_REMINDER_DAYS` hari (default 7, maks. 30). `dedupeKey` memakai tanggal berakhir, jadi pengingat tidak berulang setiap jam tetapi muncul lagi pada siklus berikutnya.
- `GET /api/profile` dan `PUT /api/profile` menyertakan `subscription` untuk siswa agar frontend bisa menampilkan status tanpa panggilan tambahan.
- Gateway dipilih lewat pengaturan DB (`admin_settings.payment_settings`) dengan fallback ke env `SUBSCRIPTION_GATEWAY` (default `manual`). `payment-gateway.js` mendukung QRIS dinamis berbasis kalkulasi EMVCo (mengembalikan `qrisPayload` & `qrisBarcodeUrl` pada `instructions` checkout, termasuk kalkulasi checksum CRC-16 standar EMVCo) serta integrasi provider (`midtrans`, `xendit`, `tripay`, `manual`). Konfigurasi merchant (NMID, merchant name) dapat disimpan melalui `PUT /api/admin/finance/payment-settings` dan akan muncul di endpoint `/api/payment/methods` serta otomatis digunakan saat generate QRIS dinamis.
- Pelunasan invoice (baik lewat admin `confirm`, hook Finance, webhook gateway, maupun simulator sandbox) memancarkan event SSE realtime `payment.settled` ke sesi browser siswa dengan payload `{ code, paymentId, status, pathName, endsAt, months }`.

## Galeri Karya Scratch Komunitas

Modul `gallery-api.js` menyediakan katalog karya Scratch siswa yang dapat dilihat publik, diberi apresiasi (`like`), dan dimoderasi oleh admin.

### Endpoint publik & siswa

| Method | Alamat | Isi (body) | Hasil |
|---|---|---|---|
| GET | `/api/gallery/projects?category=&grade=&search=&page=&limit=` | - | `{ items, page, limit, total, totalPages }`; hanya proyek berstatus `published`; `category` = `All` \| `Animations` \| `Art` \| `Games` \| `Music` \| `Stories` \| `Tutorials` |
| GET | `/api/gallery/projects/:id` | - | `{ item }`; termasuk `project_data_json`; otomatis menambah `views_count` |
| POST | `/api/gallery/projects` | `{ title, category?, description?, instructions?, projectData \| projectDataJson?, thumbnailUrl? }` | `{ id, title, category, authorName }`; wajib login (`requireAuth`); `grade` diambil dari profil siswa |
| POST | `/api/gallery/projects/:id/like` | - | `{ id, liked, likesCount }`; wajib login (`requireAuth`); toggle like/unlike per user (`gallery_project_likes`) |

### Endpoint moderasi admin

Semua endpoint `/api/admin/gallery/*` memerlukan `requireAuth` + `requireAdmin`.

| Method | Alamat | Isi (body) | Hasil |
|---|---|---|---|
| GET | `/api/admin/gallery/projects?status=&search=&page=&limit=` | - | `{ items, page, limit, total, totalPages, stats }`; memuat semua status (`published`, `hidden`, `featured`, `draft`) beserta ringkasan statistik |
| PATCH | `/api/admin/gallery/projects/:id/status` | `{ status }` | `{ id, status }`; status valid: `published`, `hidden`, `featured`, `draft`; dicatat di `admin_audit` (`gallery.moderate`) |
| DELETE | `/api/admin/gallery/projects/:id` | - | `{ id }`; menghapus proyek permanen dan mencatat `gallery.delete` di `admin_audit` |

## Laporan Wali (publik)

Wali tidak punya akun. Admin membuat tautan laporan per siswa lalu mengirim URL-nya ke email wali; selain itu, email berisi tautan dikirim otomatis satu bulan setelah siswa mulai berlangganan (lihat [Pengiriman email laporan](#pengiriman-email-laporan)). Siapa pun yang memegang tautan dapat membaca laporan sampai tautan kedaluwarsa atau dicabut.

| Method | Alamat | Hasil |
|---|---|---|
| GET | `/api/reports/:token` | `{ child, progress, attempts, report, link }`; tanpa login |
| GET | `/api/reports/:token/jadwal?bulan=YYYY-MM` | `{ bulan, jadwal: [...] }`; jadwal mentoring anak, disaring menurut jenjang yang diizinkan |
| GET | `/api/reports/:token/attendance?bulan=YYYY-MM` | `{ bulan, siswa: { nama }, ringkasan, keseluruhan, perBulan, sesi }`; rekap kehadiran anak |

Isi respons ini adalah **whitelist**: apa pun yang tidak tercantum di bawah tidak pernah dikirim, karena siapa pun yang memegang tautan bisa membacanya. Tidak ada username, ID, atau email siswa; tidak ada data lencana (`achievements`, `analytics`, `summary.achievementsEarned`); dan ID internal penulis pesan mentor tidak ikut. Daftar kunci dikunci oleh test, jadi menambah field adalah keputusan sadar.

Data mentah untuk halaman wali (halaman menghitung tampilannya di browser dengan mesin yang sama seperti "Laporan Saya"):

```json
{
  "child": { "fullName": "Nama Siswa" },
  "progress": [{ "task_id": "py1:0", "completed": true }],
  "attempts": [{ "task_id": "py1:1", "fails": 1, "time_spent": 120 }]
}
```

- `child.fullName` bisa `null` (siswa tanpa nama lengkap). Tampilkan nama netral, jangan username.
- `progress` hanya berisi tugas yang sudah selesai; `attempts` berisi percobaan gagal dan waktu per tugas. Maksimal 5000 baris per daftar.

Bentuk `report` (ringkasan yang sudah dihitung server):

```json
{
  "generatedAt": "2026-11-03T08:00:00.000Z",
  "institution": { "name": "Dieng Cyber Coding", "year": null, "semester": null, "kkm": null },
  "student": { "name": "Nama Siswa", "grades": ["SMP"] },
  "summary": {
    "points": 120,
    "totalTasks": 40,
    "completedTasks": 25,
    "completionRate": 62.5,
    "gradedSubmissions": 3,
    "averageScore": 85.3,
    "completedModules": 4,
    "failedAttempts": 8,
    "timeSpentSeconds": 7200
  },
  "grades": [{ "grade": "SMP", "totalTasks": 40, "completedTasks": 25, "completionRate": 62.5 }],
  "completedTasks": [{ "taskId": "py1:0", "title": "Judul", "grade": "SMP", "points": 10, "completedAt": "..." }],
  "submissions": [{ "id": 1, "taskId": 2, "title": "Tugas", "grade": "SMP", "status": "dinilai", "score": 90, "feedback": "...", "submittedAt": "...", "gradedAt": "..." }],
  "mentorNote": { "text": "Pertahankan semangat belajarmu!", "authorName": "Kak Mentor", "updatedAt": "..." }
}
```

`link` berisi `{ expiresAt, guardianName }`. `student.name` dan `mentorNote` bisa `null`.

### Halaman wali

Admin mengirim `pageUrl` (bukan `url`) ke email wali: `https://domain/orangtua/laporan.html#<token>`. Token ditaruh setelah `#` supaya tidak dikirim browser ke server, tidak masuk log, dan tidak ikut header Referer. Kontrak untuk frontend:

1. Baca token dari `location.hash` (tanpa `#`).
2. Panggil `GET /api/reports/<token>` tanpa header `Authorization`.
3. Token salah/kedaluwarsa/dicabut → `404 REPORT_NOT_FOUND`; terlalu sering → `429 RATE_LIMITED` (cek `Retry-After`).
4. Jangan menyimpan token di `localStorage`. Wali tidak punya akun maupun sesi.
5. Halaman jadwal dan absen memakai token yang sama dari `location.hash`, lalu memanggil `GET /api/reports/<token>/jadwal` dan `GET /api/reports/<token>/attendance`; keduanya menerima `?bulan=YYYY-MM` dan tidak menaikkan `access_count`.

Perubahan dari versi sebelumnya (tidak kompatibel bagi pemakai lama): `report.analytics`, `report.achievements`, dan `report.summary.achievementsEarned` dihapus; `report.student.name` bernilai `null` untuk siswa tanpa nama lengkap (dulu memakai username); `report.mentorNote` tidak lagi memuat `authorId` dan `createdAt`.

Perilaku penting:

- Token salah, kedaluwarsa, atau dicabut → `404 REPORT_NOT_FOUND` (tidak membedakan ketiganya).
- Response memakai `Cache-Control: no-store`, `Referrer-Policy: no-referrer`, dan `X-Robots-Tag: noindex, nofollow`; endpoint dibatasi 60 request/menit per IP. Semua token dihitung dalam satu bucket per IP, jadi mengganti token di tiap request tidak menghindari batas. Melewati batas → `429 RATE_LIMITED` dengan header `Retry-After`.
- Hanya `GET /api/reports/:token` yang menambah `access_count` dan `last_accessed_at`. Endpoint pelengkap `.../jadwal` dan `.../attendance` memvalidasi token yang sama tetapi **tidak** menaikkan hitungan, karena halaman wali dapat berpindah bulan berkali-kali.
- `bulan` pada jadwal/absen berformat `YYYY-MM` dan default bulan berjalan (WIB). Format salah → `400 VALIDATION_ERROR` dengan `details.field = "bulan"`.
- `jadwal` memakai bentuk yang sama dengan jadwal siswa; jadwal dengan `grades` kosong dianggap berlaku untuk semua jenjang. Sesi absen hanya memuat sesi yang sudah selesai, dan `siswa` sengaja hanya berisi `{ nama }` tanpa username atau ID internal (`nama` bisa `null`).
- Menghapus wali (menghilangkannya dari `PUT .../guardians`) otomatis mencabut tautan milik wali tersebut. Mengedit wali lain tidak memengaruhi tautan wali yang dipertahankan. Daftar wali diurutkan menurut `id` (wali lama dulu, lalu yang baru).
- Tautan hanya bisa dibuat/dicabut admin/instruktur dengan permission `siswa.kelola`.

### Pengiriman email laporan

Satu bulan setelah `subscriptionStartedAt`, tiap wali siswa menerima email laporan pertama; email berikutnya dikirim pada tanggal ulang bulan ke-2, ke-3, dan seterusnya sampai `subscriptionMonths` habis. Setiap email berisi ringkasan dan tautan halaman wali (`pageUrl`). Barisnya masuk antrean (`report_deliveries`) saat admin mengisi tanggal/durasi berlangganan atau menyimpan daftar wali; penjadwal lalu memproses baris yang `dueDate`-nya sudah tiba.

**Mengaktifkan.** Penjadwal mati secara default. Atur di `.env`:

| Variabel | Arti |
|---|---|
| `REPORT_EMAIL_ENABLED` | `true` untuk menjalankan penjadwal |
| `REPORT_EMAIL_PROVIDER` (atau `EMAIL_PROVIDER`) | `mock`, `resend`, atau `smtp`. **Wajib dipilih** bila penjadwal aktif; tidak ada default |
| `APP_PUBLIC_ORIGIN` | Origin publik aplikasi, dipakai membentuk tautan di email. Wajib |
| `REPORT_EMAIL_FROM` / `REPORT_EMAIL_REPLY_TO` | Pengirim dan alamat balasan |
| `RESEND_API_KEY` | Wajib untuk `resend` (HTTP API, tanpa dependensi tambahan) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | Untuk `smtp`; jalankan `npm install nodemailer` lebih dulu |
| `REPORT_EMAIL_INTERVAL_MINUTES` | Jeda antar putaran (default 60) |
| `REPORT_EMAIL_BATCH_SIZE` | Maksimum baris per putaran (default 25, maks. 200) |
| `REPORT_EMAIL_MAX_ATTEMPTS` | Maksimum percobaan per email (default 5, maks. 20) |
| `REPORT_EMAIL_RETRY_MINUTES` | Jeda minimum sebelum email yang gagal dicoba lagi (default 60) |
| `REPORT_LINK_EXPIRY_DAYS` | Umur tautan di email (default 30, maks. 365) |

Kalau konfigurasinya belum lengkap (provider belum dipilih, `RESEND_API_KEY`/`SMTP_HOST` kosong, `APP_PUBLIC_ORIGIN` kosong, atau `mock` di production), penjadwal **tidak dijalankan** dan alasannya dicatat di log saat server start.

**Mode dry-run (`mock`).** Tidak ada email yang dikirim; isi email (penerima, subjek, teks, termasuk tautan laporan yang asli) dicetak ke log, lalu baris ditandai `sent`. Karena `sent` bersifat final, jangan menjalankan `mock` pada database produksi: email itu tidak akan pernah dikirim ulang. `mock` ditolak bila `NODE_ENV=production`.

**Kebijakan percobaan ulang.**
- Baris `pending` selalu didahulukan; baris `failed` hanya mengisi sisa kuota batch, sehingga penyedia email yang down tidak menyumbat pengiriman baru.
- Baris `failed` dicoba lagi paling cepat `REPORT_EMAIL_RETRY_MINUTES` setelah gagal, dan berhenti otomatis setelah `REPORT_EMAIL_MAX_ATTEMPTS` percobaan. Setelah itu statusnya tetap `failed` (terlihat di `GET /api/admin/report-deliveries?status=failed`) sampai admin memanggil `POST .../:id/retry`, yang mereset `attempts`.
- Tiap percobaan membuat tautan baru; tautan yang gagal terkirim langsung dicabut.
- Siswa yang sudah dihapus, wali yang sudah dihapus, atau email wali yang berubah sejak diantrekan membuat baris `skipped`.

**Batasan yang perlu diketahui.**
- Pengiriman bersifat *at-least-once*: bila server mati tepat setelah email terkirim tetapi sebelum barisnya ditandai `sent`, email itu bisa terkirim sekali lagi pada putaran berikutnya.
- "Hari ini" dihitung dari zona waktu server. Bila server memakai UTC, atur `TZ=Asia/Jakarta` di environment supaya tanggal jatuh tempo mengikuti WIB.
- Penjadwal berjalan di dalam proses server (satu instance). Menjalankan beberapa instance dengan database yang sama belum didukung.

## Plugin API (M4–M5)

Manifest ZIP wajib berada di root dengan bentuk minimal:

```json
{
  "id": "sample-game",
  "name": "Sample Game",
  "version": "1.0.0",
  "sdk": 1,
  "entry": "index.html",
  "category": { "id": "learning-games", "name": "Learning Games" },
  "grades": ["SMP"],
  "permissions": ["progress:complete"],
  "network": { "allow": [] }
}
```

| Method | Alamat | Isi (body) | Hasil |
|---|---|---|---|
| POST | `/api/admin/plugins/upload` | raw ZIP, `Content-Type: application/zip` | `{ uploadId, pluginId, version, status: "needs_review", sha256, report }` |
| GET | `/api/admin/plugins` | - | `{ plugins: [{ id, plugin_id, version, status, scanReport, ... }] }` |
| POST | `/api/admin/plugins/:versionId/approve` | - | `{ id, status: "approved" }` |
| POST | `/api/admin/plugins/:versionId/reject` | `{ reason? }` | `{ id, status: "rejected" }` |
| POST | `/api/admin/plugins/:versionId/publish` | - | `{ id, status: "published", url }` |
| POST | `/api/admin/plugins/:versionId/preview-ticket` | - | `{ url, expiresInSeconds: 300 }` |
| POST | `/api/admin/plugins/:versionId/disable` | - | `{ id, status: "disabled" }` |
| POST | `/api/admin/plugins/:versionId/rollback` | - | `{ id, status: "published", version, url }` |
| GET | `/api/plugins` | - | `{ plugins: [{ id, name, version, entry, grades, network, origin, url }] }` |
| GET | `/api/plugins/:id` | - | `{ plugin: { ... } }` |

Aturan plugin:

- ZIP divalidasi: path traversal, symlink, ZIP bomb, ekstensi, checksum, ukuran, manifest, dan scan statis dasar.
- Upload masuk **quarantine**; file tidak disajikan publik sampai `approve` + `publish`.
- `publish` menyalin ke direktori live yang immutable per versi.
- `rollback` hanya untuk versi yang pernah dipublish (`published`/`disabled`/`rolled_back`) dan file live-nya masih ada. Versi published lain untuk plugin yang sama menjadi `rolled_back`, sehingga hanya satu versi aktif.
- Preview memakai ticket HMAC berumur 5 menit dan **tidak** membawa token sesi API.
- Runtime plugin harus berada di origin terpisah dan dijalankan dengan `npm run start:plugins`.
- `network.allow` default `[]`; domain harus eksplisit dan ditinjau manual. CSP runtime memakai daftar itu untuk `connect-src`.
- Iframe memakai sandbox dan host SDK menolak plugin yang berada di origin yang sama dengan aplikasi utama.

## Environment plugin

| Variabel | Fungsi |
|---|---|
| `PLUGIN_DIR` | Folder data plugin (`quarantine/` dan `live/`). Default dev: `backend/plugin-data`, production: `/data/plugins`. |
| `PLUGIN_PORT` | Port runtime plugin (default `3001`). |
| `PLUGIN_PUBLIC_ORIGIN` | Origin publik runtime plugin, mis. `https://plugins.example.com`. |
| `APP_PUBLIC_ORIGIN` | Origin aplikasi utama untuk `frame-ancestors` runtime plugin. Wajib di production. |
| `PLUGIN_PREVIEW_SECRET` | Secret HMAC preview, minimal 32 karakter. |
| `PLUGIN_DEVELOPER_USER_IDS` | Daftar `users.id` admin yang boleh upload/review/publish, dipisah koma. |

## Lain-lain

| Method | Alamat | Hasil |
|---|---|---|
| GET | `/api/health` | `{ status: "ok" }` |

## Cabang & Afiliasi

| Method | Alamat | Isi (body) | Hasil |
|---|---|---|---|
| GET | `/api/branches` | Query: `status=approved`, `tampil_beranda=1` | `{ items, total }` (publik, tanpa `email`) |
| POST | `/api/branches` | `{ namaCabang, penanggungJawab, alamat, kecamatan, kota, provinsi, noWa, email, foto?, setujuPernyataan }` | `{ data }` (`201`, status `pending`) |
| GET | `/api/admin/branches` | Query: `status?` | `{ items, total }` (admin) |
| PATCH | `/api/admin/branches/:id/status` | `{ status: "approved" \| "rejected", tampilBeranda? }` | `{ data }` (admin) |
| POST | `/api/admin/branches/:id/admins` | `{ username, email, fullName?, phone?, password }` | `{ data }` (`201`, buat akun admin cabang) |
| GET | `/api/branch-admin/me` | Query: `branchId?` (untuk admin pusat) | Info cabang & jumlah siswa/instruktur |
| GET/POST | `/api/branch-admin/students` | `{ username, email?, fullName?, password }` atau `{ userId }` | Daftar / tambah / tautkan siswa cabang |
| GET/POST | `/api/branch-admin/instructors` | `{ username, email?, fullName?, password, isBranchAdmin? }` atau `{ userId }` | Daftar / tambah / tautkan instruktur cabang |
| GET | `/api/branch-admin/certificates` | - | Daftar sertifikat kelulusan siswa cabang |
| POST | `/api/affiliates/register` | `{ nama, kategori?, noWa, email, password, rekening? }` | `{ data: { id, kode, kategori, status: "pending" } }` |
| POST | `/api/affiliates/login` | `{ email, password }` | `{ token, data }` (`403` jika belum `approved`) |
| GET | `/api/affiliates/me` | - | Profil affiliator, `siswaBawaan` (nama disamarkan), `summary` |
| PUT | `/api/affiliates/me` | `{ nama?, noWa?, kota?, rekening?, bankName?, bankAccount?, bankHolder? }` | `{ data }` |
| POST | `/api/affiliates/track-click` | `{ code }` | `{ tracked: true }` |
| GET | `/api/affiliate/validate/:code` | - | `{ valid: true, referralCode, affiliateName }` |
| GET | `/api/affiliate/referrals` | - | `{ items, total, summary }` |
| GET/POST | `/api/affiliate/withdrawals` | `{ amount?, bankName?, bankAccount?, bankHolder? }` | Riwayat / pengajuan pencairan (min. 2 siswa converted / Rp100.000) |
| GET/PATCH/DELETE | `/api/admin/affiliates`, `/api/admin/affiliates/:id` | `{ status?, approvalStatus?, rejectReason? }` | Kelola affiliator (admin) |
| GET/PATCH | `/api/admin/affiliate-withdrawals`, `/api/admin/affiliate-withdrawals/:id` | `{ status: "approved" \| "paid" \| "rejected", note? }` | Kelola pencairan (admin) |
| POST | `/api/admin/affiliates/:affiliateId/students/:studentId/pay` | - | `{ komisiStatus: "paid" }` (admin) |
