const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");

// DB_PATH dipakai di production (volume persistent) dan testing otomatis.
const dbPath = process.env.DB_PATH || path.join(__dirname, "database.sqlite");

if (dbPath !== ":memory:") {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
}
if (process.env.NODE_ENV === "production" && !process.env.DB_PATH) {
    console.warn("[WARN] DB_PATH belum diset di production. Database berada di folder aplikasi dan bisa hilang saat redeploy.");
}

const db = new Database(dbPath);

db.pragma("foreign_keys = ON");
// Performa & ketahanan saat ada beberapa request bersamaan.
db.pragma("busy_timeout = 5000");
db.pragma("temp_store = MEMORY");
db.pragma("cache_size = -16000"); // ~16 MB cache halaman

// WAL: pembaca tidak memblokir penulis (dan sebaliknya), penting karena
// dashboard/laporan membaca sambil endpoint lain menulis. `synchronous=NORMAL`
// aman dipakai bersama WAL dan jauh lebih cepat daripada FULL.
// Database :memory: (dipakai sebagian tes) tidak mendukung WAL.
if (dbPath !== ":memory:") {
    try {
        const mode = String(db.pragma("journal_mode = WAL", { simple: true }) || "").toLowerCase();
        db.pragma("synchronous = NORMAL");
        if (mode !== "wal") {
            console.warn(`[WARN] journal_mode bukan WAL (${mode || "tidak diketahui"}). Filesystem mungkin tidak mendukung WAL.`);
        }
    } catch (error) {
        console.warn("[WARN] Gagal mengaktifkan WAL:", error.message);
    }
}

// ============================================================
// USERS — FINAL SCHEMA
// ============================================================
//
// IDENTITY DECISION:
// - `id` (INTEGER PRIMARY KEY) = internal DB primary key
// - `firebase_uid` (TEXT UNIQUE) = stable link to Firebase Auth (nullable for legacy)
// - `email` (TEXT UNIQUE) = user's email attribute (nullable for legacy)
// - `username` (TEXT UNIQUE) = legacy display name, kept for compatibility
// - `password_hash`, `password_salt` = for legacy username/password auth
//
// All new users via Firebase get firebase_uid + email + username (from email prefix).
// Legacy users have username + password_hash only.
// All nullable to support gradual migration.
//
// KEPUTUSAN IDENTITAS FINAL (M2):
// - users.id = identitas kanonis untuk semua relasi.
// - firebase_uid = tautan stabil ke Firebase Auth untuk akun Firebase.
// - email = atribut unik (case-insensitive), bukan kunci relasi.
// - username = nama login/display; boleh diubah admin tanpa memutus relasi.
// - Tabel anak (sessions/progress/points/attempts/user_items) memakai user_id.
//   Database lama dimigrasikan otomatis oleh migrateIdentityToUserId() di bawah.

db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT,
        firebase_uid TEXT,
        password_hash TEXT,
        password_salt TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

// Migrasi kolom lama (aman dijalankan berulang)
const existingUserColumns = db
    .prepare("PRAGMA table_info(users)")
    .all()
    .map((column) => column.name);

if (!existingUserColumns.includes("email")) {
    db.exec("ALTER TABLE users ADD COLUMN email TEXT");
}
if (!existingUserColumns.includes("firebase_uid")) {
    db.exec("ALTER TABLE users ADD COLUMN firebase_uid TEXT");
}
if (!existingUserColumns.includes("password_hash")) {
    db.exec("ALTER TABLE users ADD COLUMN password_hash TEXT");
}
if (!existingUserColumns.includes("password_salt")) {
    db.exec("ALTER TABLE users ADD COLUMN password_salt TEXT");
}
if (!existingUserColumns.includes("allowed_grades")) {
    db.exec("ALTER TABLE users ADD COLUMN allowed_grades TEXT");
}
if (!existingUserColumns.includes("full_name")) {
    db.exec("ALTER TABLE users ADD COLUMN full_name TEXT");
}
if (!existingUserColumns.includes("bio")) {
    db.exec("ALTER TABLE users ADD COLUMN bio TEXT");
}
if (!existingUserColumns.includes("phone")) {
    db.exec("ALTER TABLE users ADD COLUMN phone TEXT");
}
if (!existingUserColumns.includes("avatar_url")) {
    db.exec("ALTER TABLE users ADD COLUMN avatar_url TEXT");
}
if (!existingUserColumns.includes("equipped_frame")) {
    db.exec("ALTER TABLE users ADD COLUMN equipped_frame TEXT");
}
if (!existingUserColumns.includes("equipped_title")) {
    db.exec("ALTER TABLE users ADD COLUMN equipped_title TEXT");
}
if (!existingUserColumns.includes("role")) {
    db.exec("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin', 'instruktur', 'ortu'))");
}
if (!existingUserColumns.includes("status")) {
    db.exec("ALTER TABLE users ADD COLUMN status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'deleted'))");
}
if (!existingUserColumns.includes("must_change_password")) {
    db.exec("ALTER TABLE users ADD COLUMN must_change_password INTEGER NOT NULL DEFAULT 0 CHECK (must_change_password IN (0, 1))");
}
if (!existingUserColumns.includes("last_login_at")) {
    db.exec("ALTER TABLE users ADD COLUMN last_login_at DATETIME");
}

// ============================================================
// MIGRASI NILAI ROLE
// ============================================================
// SQLite tidak bisa mengubah CHECK lewat ALTER TABLE, jadi tabel users
// dibangun ulang dengan definisi role yang baru. `id` dipertahankan sehingga
// relasi tabel anak (sessions, progress, points, dst.) tetap utuh.
(function migrateUserRoles() {
    const table = db.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'users'").get();
    if (!table || !table.sql || table.sql.includes("'instruktur'")) return;

    db.pragma("foreign_keys = OFF");
    try {
        db.transaction(() => {
            db.exec(`
                CREATE TABLE users_role_migration (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    username TEXT UNIQUE NOT NULL,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    password_hash TEXT,
                    password_salt TEXT,
                    email TEXT,
                    firebase_uid TEXT,
                    allowed_grades TEXT,
                    full_name TEXT,
                    bio TEXT,
                    phone TEXT,
                    avatar_url TEXT,
                    equipped_frame TEXT,
                    equipped_title TEXT,
                    role TEXT NOT NULL DEFAULT 'student'
                        CHECK (role IN ('student', 'admin', 'instruktur', 'ortu')),
                    status TEXT NOT NULL DEFAULT 'active'
                        CHECK (status IN ('active', 'suspended', 'deleted')),
                    must_change_password INTEGER NOT NULL DEFAULT 0
                        CHECK (must_change_password IN (0, 1)),
                    last_login_at DATETIME
                )
            `);
            db.exec(`
                INSERT INTO users_role_migration
                    (id, username, created_at, password_hash, password_salt, email, firebase_uid,
                     allowed_grades, full_name, bio, phone, avatar_url, equipped_frame, equipped_title,
                     role, status, must_change_password, last_login_at)
                SELECT id, username, created_at, password_hash, password_salt, email, firebase_uid,
                     allowed_grades, full_name, bio, phone, avatar_url, equipped_frame, equipped_title,
                     role, status, must_change_password, last_login_at
                FROM users
            `);
            db.exec("DROP TABLE users");
            db.exec("ALTER TABLE users_role_migration RENAME TO users");
            db.exec(`
                CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_unique
                    ON users(email COLLATE NOCASE)
                    WHERE email IS NOT NULL AND email <> '';
                CREATE UNIQUE INDEX IF NOT EXISTS idx_users_firebase_uid_unique
                    ON users(firebase_uid)
                    WHERE firebase_uid IS NOT NULL AND firebase_uid <> '';
            `);
        })();
    } finally {
        db.pragma("foreign_keys = ON");
    }

    const broken = db.prepare("PRAGMA foreign_key_check").all();
    if (broken.length) throw new Error("Migrasi role users meninggalkan relasi yang rusak.");
    console.log("[MIGRASI] Role users diperluas: student, admin, instruktur, ortu.");
})();

// ============================================================
// TANGGAL MULAI BERLANGGANAN & DURASI
// ============================================================
// Format 'YYYY-MM-DD' (tanggal saja, tanpa jam). Dipakai untuk menentukan kapan
// email laporan bulanan ke wali jatuh tempo (bulan ke-1, ke-2, ... setelah mulai).
// `subscription_months` adalah jumlah laporan bulanan yang dijanjikan. NULL
// berarti belum diatur; pemanggil memperlakukannya sebagai 1 bulan agar data
// lama (yang hanya punya tanggal mulai) tetap berperilaku seperti sebelumnya.
// PENTING: kolom ini sengaja ditambahkan SETELAH migrateUserRoles(). Rebuild
// tabel users di atas menyalin kolom dengan daftar eksplisit, jadi kolom yang
// ditambahkan sebelum rebuild akan hilang diam-diam pada database lama.
// Kalau kelak ada rebuild tabel users lagi, kolom ini harus ikut disalin.
if (!db.prepare("PRAGMA table_info(users)").all().some((c) => c.name === "subscription_started_at")) {
    db.exec(`ALTER TABLE users ADD COLUMN subscription_started_at TEXT
        CHECK (subscription_started_at IS NULL
               OR subscription_started_at GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]')`);
}
if (!db.prepare("PRAGMA table_info(users)").all().some((c) => c.name === "subscription_months")) {
    db.exec(`ALTER TABLE users ADD COLUMN subscription_months INTEGER
        CHECK (subscription_months IS NULL
               OR (subscription_months BETWEEN 1 AND 36))`);
}

// ============================================================
// ADMIN AUDIT
// ============================================================
// actor_user_id sengaja tidak memakai FK: audit harus tetap ada walaupun
// akun admin-nya kelak dihapus. actor_username disimpan sebagai snapshot.
db.exec(`
    CREATE TABLE IF NOT EXISTS admin_audit (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        actor_user_id INTEGER,
        actor_username TEXT NOT NULL,
        action TEXT NOT NULL,
        target_type TEXT,
        target_id TEXT,
        details TEXT,
        ip TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);
db.exec(`CREATE INDEX IF NOT EXISTS idx_admin_audit_created ON admin_audit(created_at DESC);`);
db.exec(`CREATE INDEX IF NOT EXISTS idx_admin_audit_actor ON admin_audit(actor_user_id, created_at DESC);`);

// Dokumen kurikulum admin (tahap, jalur, materi). Disimpan sebagai satu
// dokumen berversi agar perubahan dari UI Admin bersifat atomik dan tidak
// kehilangan update saat dua admin mengedit bersamaan.
db.exec(`
    CREATE TABLE IF NOT EXISTS curriculum_documents (
        id TEXT PRIMARY KEY,
        version INTEGER NOT NULL DEFAULT 0,
        payload_json TEXT NOT NULL,
        updated_by INTEGER,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(updated_by) REFERENCES users(id)
    );
`);

// ============================================================
// Fitur Code Lab & Blockly sudah dihapus. Tabel lamanya dibuang supaya
// database yang sudah berjalan ikut bersih.
// ============================================================
db.exec("DROP TABLE IF EXISTS code_lab_challenges");

// ============================================================
// NOTIFIKASI ADMIN
// ============================================================
// Notifikasi disimpan per admin supaya status baca/hapus tidak saling
// mengganggu antar akun admin. `dedupe_key` mencegah notifikasi yang sama
// masuk berulang untuk admin yang sama.
db.exec(`
    CREATE TABLE IF NOT EXISTS admin_notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        kind TEXT NOT NULL,
        title TEXT NOT NULL,
        body TEXT NOT NULL DEFAULT '',
        view TEXT NOT NULL DEFAULT 'dashboard',
        icon TEXT NOT NULL DEFAULT 'fa-solid fa-bell',
        tone TEXT NOT NULL DEFAULT 'sky',
        dedupe_key TEXT,
        read_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id)
    );
    CREATE INDEX IF NOT EXISTS idx_admin_notifications_user
        ON admin_notifications(user_id, id DESC);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_admin_notifications_dedupe
        ON admin_notifications(user_id, dedupe_key)
        WHERE dedupe_key IS NOT NULL AND dedupe_key <> '';
`);

// Notifikasi siswa. Terpisah dari admin_notifications karena penerima,
// tampilan, dan alur bacanya berbeda. Dibuat saat tugas dinilai/diminta revisi.
db.exec(`
    CREATE TABLE IF NOT EXISTS student_notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        kind TEXT NOT NULL,
        title TEXT NOT NULL,
        body TEXT NOT NULL DEFAULT '',
        view TEXT NOT NULL DEFAULT 'tugas',
        icon TEXT NOT NULL DEFAULT 'fa-solid fa-bell',
        tone TEXT NOT NULL DEFAULT 'sky',
        dedupe_key TEXT,
        read_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_student_notifications_user
        ON student_notifications(user_id, id DESC);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_student_notifications_dedupe
        ON student_notifications(user_id, dedupe_key)
        WHERE dedupe_key IS NOT NULL AND dedupe_key <> '';
`);

// ============================================================
// BADGE, TUGAS, PENGUMPULAN, PENGATURAN INSTANSI
// ============================================================
// Badge dan tugas di sini adalah fitur Admin (penghargaan & penugasan),
// terpisah dari tabel `tasks` yang menyimpan langkah materi kurikulum.
// Semua data disimpan di SQLite supaya tidak hilang saat browser dibersihkan.
db.exec(`
    CREATE TABLE IF NOT EXISTS admin_badges (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        icon TEXT NOT NULL DEFAULT 'fa-star',
        color TEXT NOT NULL DEFAULT 'sky' CHECK (color IN ('sky', 'indigo', 'emerald', 'amber', 'rose')),
        rule TEXT NOT NULL DEFAULT 'manual' CHECK (rule IN ('manual', 'tasks', 'points')),
        threshold INTEGER NOT NULL DEFAULT 0 CHECK (threshold >= 0),
        active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_admin_badges_name
        ON admin_badges(name COLLATE NOCASE);
`);

db.exec(`
    CREATE TABLE IF NOT EXISTS admin_tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        grade TEXT NOT NULL CHECK (grade IN ('SD', 'SMP', 'SMK')),
        type TEXT NOT NULL CHECK (type IN ('kode', 'proyek', 'kuis')),
        points INTEGER NOT NULL DEFAULT 0 CHECK (points >= 0 AND points <= 1000),
        due TEXT,
        status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'terbit', 'ditutup')),
        badge_id INTEGER,
        created_by INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(badge_id) REFERENCES admin_badges(id) ON DELETE SET NULL,
        FOREIGN KEY(created_by) REFERENCES users(id)
    );
    CREATE INDEX IF NOT EXISTS idx_admin_tasks_status_grade
        ON admin_tasks(status, grade, id DESC);
`);

db.exec(`
    CREATE TABLE IF NOT EXISTS admin_task_submissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        task_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        answer TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'dikumpulkan' CHECK (status IN ('dikumpulkan', 'revisi', 'dinilai')),
        score INTEGER CHECK (score IS NULL OR (score >= 0 AND score <= 100)),
        feedback TEXT NOT NULL DEFAULT '',
        submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        graded_at DATETIME,
        UNIQUE(task_id, user_id),
        FOREIGN KEY(task_id) REFERENCES admin_tasks(id) ON DELETE CASCADE,
        FOREIGN KEY(user_id) REFERENCES users(id)
    );
    CREATE INDEX IF NOT EXISTS idx_admin_task_submissions_task
        ON admin_task_submissions(task_id, status);
    CREATE INDEX IF NOT EXISTS idx_admin_task_submissions_user
        ON admin_task_submissions(user_id);
`);

db.exec(`
    CREATE TABLE IF NOT EXISTS admin_settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        payload_json TEXT NOT NULL DEFAULT '{}',
        updated_by INTEGER,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(updated_by) REFERENCES users(id)
    );
`);

// Hak akses per peran (permission matrix): fitur mana yang bisa dipakai
// tiap peran. Disimpan agar perubahan dari Admin UI bersifat server-side.
db.exec(`
    CREATE TABLE IF NOT EXISTS admin_role_permissions (
        role TEXT PRIMARY KEY CHECK (role IN ('admin', 'instruktur', 'siswa')),
        permissions TEXT NOT NULL DEFAULT '[]',
        updated_by INTEGER,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(updated_by) REFERENCES users(id)
    );
`);

// Database lama masih mengizinkan role 'ortu'. Role itu tidak dipakai lagi,
// jadi tabel matriks dibangun ulang tanpa 'ortu' agar schema ikut bersih.
(function migrateRolePermissionsWithoutParent() {
    const table = db.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'admin_role_permissions'").get();
    if (!table || !table.sql || !table.sql.includes("'ortu'")) return;

    db.pragma("foreign_keys = OFF");
    try {
        db.transaction(() => {
            db.exec(`
                CREATE TABLE admin_role_permissions_new (
                    role TEXT PRIMARY KEY CHECK (role IN ('admin', 'instruktur', 'siswa')),
                    permissions TEXT NOT NULL DEFAULT '[]',
                    updated_by INTEGER,
                    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY(updated_by) REFERENCES users(id)
                );
            `);
            db.exec(`
                INSERT INTO admin_role_permissions_new (role, permissions, updated_by, updated_at)
                SELECT role, permissions, updated_by, updated_at
                FROM admin_role_permissions
                WHERE role <> 'ortu'
            `);
            db.exec("DROP TABLE admin_role_permissions");
            db.exec("ALTER TABLE admin_role_permissions_new RENAME TO admin_role_permissions");
        })();
    } finally {
        db.pragma("foreign_keys = ON");
    }
    console.log("[MIGRASI] Role 'ortu' dihapus dari matriks hak akses.");
})();

// Wali siswa dipakai untuk pengiriman laporan. Wali BUKAN akun login:
// mereka hanya menerima tautan laporan lewat email.
db.exec(`
    CREATE TABLE IF NOT EXISTS student_guardians (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_user_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        relation TEXT NOT NULL DEFAULT 'wali'
            CHECK (relation IN ('ayah', 'ibu', 'wali', 'lainnya')),
        created_by INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(student_user_id, email),
        FOREIGN KEY(student_user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(created_by) REFERENCES users(id)
    );
    CREATE INDEX IF NOT EXISTS idx_student_guardians_student
        ON student_guardians(student_user_id);
    CREATE INDEX IF NOT EXISTS idx_student_guardians_email
        ON student_guardians(email COLLATE NOCASE);
`);

// Jadwal mentoring Zoom yang tampil di halaman "Jadwal Saya" murid.
// Tanggal dan jam disimpan sebagai teks lokal WIB (bukan UTC) supaya
// perbandingan di frontend dan query bulan tetap sederhana. `grades`
// berisi JSON array jenjang (SD/SMP/SMK); array kosong berarti semua jenjang.
db.exec(`
    CREATE TABLE IF NOT EXISTS mentoring_schedules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        judul TEXT NOT NULL CHECK (length(trim(judul)) BETWEEN 1 AND 120),
        jenis TEXT NOT NULL DEFAULT 'Live Mentoring',
        level TEXT,
        mentor TEXT,
        keterangan TEXT,
        tanggal TEXT NOT NULL CHECK (tanggal GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
        mulai TEXT NOT NULL CHECK (mulai GLOB '[0-9][0-9]:[0-9][0-9]'),
        selesai TEXT NOT NULL CHECK (selesai GLOB '[0-9][0-9]:[0-9][0-9]'),
        zoom_url TEXT,
        meeting_id TEXT,
        passcode TEXT,
        grades TEXT NOT NULL DEFAULT '[]',
        created_by INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE SET NULL
    );
    CREATE INDEX IF NOT EXISTS idx_mentoring_schedules_month
        ON mentoring_schedules(tanggal, mulai);
`);

// Tautan jadwal ke Learning Path/task (form jadwal portal instruktur) dan
// `grade` tunggal untuk tampilan agenda. `grades` tetap dipertahankan untuk
// filter jenjang yang sudah ada.
for (const [column, definition] of [
    ["learning_path_id", "TEXT NOT NULL DEFAULT ''"],
    ["learning_path_name", "TEXT NOT NULL DEFAULT ''"],
    ["task_id", "TEXT NOT NULL DEFAULT ''"],
    ["task_name", "TEXT NOT NULL DEFAULT ''"],
    ["target_scope", "TEXT NOT NULL DEFAULT 'grade'"]
]) {
    if (!tableColumns("mentoring_schedules").includes(column)) {
        db.exec(`ALTER TABLE mentoring_schedules ADD COLUMN ${column} ${definition}`);
    }
}

// Kehadiran murid pada sesi mentoring Zoom. Satu baris = satu murid hadir di
// satu jadwal, sehingga persentase dihitung dari jumlah jadwal yang sudah
// selesai dibanding jumlah baris hadir. `checked_in_at` disimpan sebagai ISO
// UTC agar aman dikirim ke browser; tanggal absen mengikuti jadwal (WIB).
db.exec(`
    CREATE TABLE IF NOT EXISTS mentoring_attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_user_id INTEGER NOT NULL,
        jadwal_id INTEGER NOT NULL,
        checked_in_at TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(student_user_id, jadwal_id),
        FOREIGN KEY(student_user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(jadwal_id) REFERENCES mentoring_schedules(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_mentoring_attendance_jadwal
        ON mentoring_attendance(jadwal_id, student_user_id);
    CREATE INDEX IF NOT EXISTS idx_mentoring_attendance_student
        ON mentoring_attendance(student_user_id, checked_in_at);
`);

// Pembagian murid ke instruktur. Satu murid hanya boleh punya satu instruktur
// (PRIMARY KEY student_user_id), sedangkan `grade`/`tahap` NULL berarti murid
// binaan yang belum ditempatkan di tahap mana pun. `instructor_stages` menyimpan
// tahap yang diampu walau belum ada muridnya, supaya pilihan tahap tidak hilang
// setelah disimpan.
db.exec(`
    CREATE TABLE IF NOT EXISTS instructor_stages (
        instructor_user_id INTEGER NOT NULL,
        grade TEXT NOT NULL CHECK (grade IN ('SD', 'SMP', 'SMK')),
        tahap INTEGER NOT NULL CHECK (tahap BETWEEN 1 AND 99),
        PRIMARY KEY (instructor_user_id, grade, tahap),
        FOREIGN KEY(instructor_user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_instructor_stages_instructor
        ON instructor_stages(instructor_user_id, grade, tahap);

    CREATE TABLE IF NOT EXISTS instructor_students (
        student_user_id INTEGER PRIMARY KEY,
        instructor_user_id INTEGER NOT NULL,
        grade TEXT CHECK (grade IS NULL OR grade IN ('SD', 'SMP', 'SMK')),
        tahap INTEGER CHECK (tahap IS NULL OR tahap BETWEEN 1 AND 99),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(student_user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(instructor_user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_instructor_students_instructor
        ON instructor_students(instructor_user_id, grade, tahap);
`);

// Hari streak belajar. Satu baris per murid per tanggal WIB; klaim berulang
// pada hari yang sama tidak menambah baris. Tanggal disimpan sebagai teks
// YYYY-MM-DD supaya perhitungan beruntun sederhana dan tidak terpengaruh zona
// waktu perangkat.
db.exec(`
    CREATE TABLE IF NOT EXISTS study_streak_days (
        user_id INTEGER NOT NULL,
        day TEXT NOT NULL CHECK (day GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY(user_id, day),
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_study_streak_days_day
        ON study_streak_days(day);
`);

// Tugas tambahan & ujian kelulusan buatan instruktur (portal /instruktur).
// Berbeda dari tabel `tasks` yang terikat modul kurikulum, baris di sini
// berdiri sendiri dan hanya terikat ke akun instruktur pembuatnya.
// `owner_user_id` NULL berarti pembuatnya sudah dihapus; admin tetap bisa
// melihat dan merapikannya.
db.exec(`
    CREATE TABLE IF NOT EXISTS instruktur_tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        owner_user_id INTEGER,
        title TEXT NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 200),
        description TEXT NOT NULL DEFAULT '',
        grade TEXT NOT NULL CHECK (grade IN ('SD', 'SMP', 'SMK')),
        type TEXT NOT NULL DEFAULT 'kode' CHECK (type IN ('kode', 'blok', 'kuis', 'proyek')),
        points INTEGER NOT NULL DEFAULT 0 CHECK (points BETWEEN 0 AND 1000),
        due TEXT,
        status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'terbit', 'ditutup')),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(owner_user_id) REFERENCES users(id) ON DELETE SET NULL
    );
    CREATE INDEX IF NOT EXISTS idx_instruktur_tasks_owner
        ON instruktur_tasks(owner_user_id, id);
    CREATE INDEX IF NOT EXISTS idx_instruktur_tasks_publik
        ON instruktur_tasks(status, grade, due);

    CREATE TABLE IF NOT EXISTS instruktur_exams (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        owner_user_id INTEGER,
        title TEXT NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 200),
        description TEXT NOT NULL DEFAULT '',
        grade TEXT NOT NULL CHECK (grade IN ('SD', 'SMP', 'SMK')),
        format TEXT NOT NULL DEFAULT 'proyek' CHECK (format IN ('proyek', 'tes')),
        kkm INTEGER NOT NULL DEFAULT 75 CHECK (kkm BETWEEN 0 AND 100),
        durasi INTEGER NOT NULL DEFAULT 0 CHECK (durasi BETWEEN 0 AND 600),
        buka TEXT,
        tutup TEXT,
        status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'terbit', 'ditutup')),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(owner_user_id) REFERENCES users(id) ON DELETE SET NULL
    );
    CREATE INDEX IF NOT EXISTS idx_instruktur_exams_owner
        ON instruktur_exams(owner_user_id, id);
    CREATE INDEX IF NOT EXISTS idx_instruktur_exams_publik
        ON instruktur_exams(status, grade, buka, tutup);

    CREATE TABLE IF NOT EXISTS instruktur_exam_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        exam_id INTEGER NOT NULL,
        student_name TEXT NOT NULL CHECK (length(trim(student_name)) BETWEEN 1 AND 100),
        score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(exam_id) REFERENCES instruktur_exams(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_instruktur_exam_results_exam
        ON instruktur_exam_results(exam_id, id);
`);

// Jawaban murid untuk tugas tambahan. Satu baris per murid per tugas
// (UNIQUE task_id + student_user_id); mengirim ulang sebelum dinilai
// memperbarui baris yang sama. Setelah status 'dinilai', murid tidak boleh
// mengubah jawaban lagi.
db.exec(`
    CREATE TABLE IF NOT EXISTS instruktur_task_submissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        task_id INTEGER NOT NULL,
        student_user_id INTEGER NOT NULL,
        text TEXT NOT NULL DEFAULT '',
        link TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'dikumpulkan' CHECK (status IN ('dikumpulkan', 'dinilai')),
        nilai INTEGER CHECK (nilai IS NULL OR nilai BETWEEN 0 AND 100),
        feedback TEXT NOT NULL DEFAULT '',
        submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        graded_at DATETIME,
        graded_by INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(task_id, student_user_id),
        FOREIGN KEY(task_id) REFERENCES instruktur_tasks(id) ON DELETE CASCADE,
        FOREIGN KEY(student_user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(graded_by) REFERENCES users(id) ON DELETE SET NULL
    );
    CREATE INDEX IF NOT EXISTS idx_instruktur_task_submissions_task
        ON instruktur_task_submissions(task_id, status);
`);

// Pengumpulan projek akhir / ujian kelulusan format "proyek". Satu baris per
// murid per ujian; `attempt` bertambah setiap kali murid mengumpulkan ulang
// setelah status "revisi". Rubrik, nilai, dan komentar penilaian terakhir
// dipertahankan saat murid mengumpulkan ulang (status kembali "menunggu")
// supaya instruktur bisa melihat nilai sebelumnya.
db.exec(`
    CREATE TABLE IF NOT EXISTS instruktur_exam_submissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        exam_id INTEGER NOT NULL,
        student_user_id INTEGER NOT NULL,
        text TEXT NOT NULL DEFAULT '',
        link TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'menunggu' CHECK (status IN ('menunggu', 'revisi', 'lulus')),
        attempt INTEGER NOT NULL DEFAULT 1 CHECK (attempt BETWEEN 1 AND 99),
        rubrik TEXT NOT NULL DEFAULT '{}',
        nilai INTEGER CHECK (nilai IS NULL OR nilai BETWEEN 0 AND 100),
        feedback TEXT NOT NULL DEFAULT '',
        submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        graded_at DATETIME,
        graded_by INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(exam_id, student_user_id),
        FOREIGN KEY(exam_id) REFERENCES instruktur_exams(id) ON DELETE CASCADE,
        FOREIGN KEY(student_user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(graded_by) REFERENCES users(id) ON DELETE SET NULL
    );
    CREATE INDEX IF NOT EXISTS idx_instruktur_exam_submissions_exam
        ON instruktur_exam_submissions(exam_id, status);
`);

// Profil instruktur di portal /instruktur. Nilai yang belum pernah disimpan
// tidak dikarang di sini; endpoint GET mengisinya dari data akun (nama, email,
// telepon, bio) lalu frontend memakai default tampilannya sendiri.
db.exec(`
    CREATE TABLE IF NOT EXISTS instruktur_profile (
        user_id INTEGER PRIMARY KEY,
        nama TEXT NOT NULL DEFAULT '',
        peran TEXT NOT NULL DEFAULT '',
        email TEXT NOT NULL DEFAULT '',
        whatsapp TEXT NOT NULL DEFAULT '',
        bio TEXT NOT NULL DEFAULT '',
        track TEXT NOT NULL DEFAULT '[]',
        linkedin TEXT NOT NULL DEFAULT '',
        github TEXT NOT NULL DEFAULT '',
        portofolio TEXT NOT NULL DEFAULT '',
        zoom_link TEXT NOT NULL DEFAULT '',
        zoom_passcode TEXT NOT NULL DEFAULT '',
        zona_waktu TEXT NOT NULL DEFAULT 'WIB' CHECK (zona_waktu IN ('WIB', 'WITA', 'WIT')),
        pengingat INTEGER NOT NULL DEFAULT 15 CHECK (pengingat BETWEEN 0 AND 1440),
        terima_tugas INTEGER NOT NULL DEFAULT 1 CHECK (terima_tugas IN (0, 1)),
        notif_wa INTEGER NOT NULL DEFAULT 1 CHECK (notif_wa IN (0, 1)),
        foto_url TEXT NOT NULL DEFAULT '',
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );
`);

// Ketersediaan mengajar rutin per hari (1 = Senin ... 7 = Minggu) beserta
// preferensi jenjang, batas sesi, dan catatan untuk koordinator.
db.exec(`
    CREATE TABLE IF NOT EXISTS instruktur_availability (
        user_id INTEGER NOT NULL,
        hari INTEGER NOT NULL CHECK (hari BETWEEN 1 AND 7),
        aktif INTEGER NOT NULL DEFAULT 0 CHECK (aktif IN (0, 1)),
        mulai TEXT NOT NULL DEFAULT '15:00' CHECK (mulai GLOB '[0-2][0-9]:[0-5][0-9]'),
        selesai TEXT NOT NULL DEFAULT '18:00' CHECK (selesai GLOB '[0-2][0-9]:[0-5][0-9]'),
        PRIMARY KEY(user_id, hari),
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS instruktur_availability_settings (
        user_id INTEGER PRIMARY KEY,
        jenjang TEXT NOT NULL DEFAULT '["SD","SMP","SMK"]',
        max_sesi INTEGER NOT NULL DEFAULT 3 CHECK (max_sesi BETWEEN 1 AND 7),
        catatan TEXT NOT NULL DEFAULT '',
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );
`);

// Kolom tambahan untuk kontrak frontend terbaru. Ditambahkan lewat ALTER agar
// database lama tidak perlu dibangun ulang.
for (const [column, definition] of [
    ["learning_path_id", "TEXT NOT NULL DEFAULT ''"],
    ["learning_path_name", "TEXT NOT NULL DEFAULT ''"],
    ["task_id", "TEXT NOT NULL DEFAULT ''"],
    ["task_name", "TEXT NOT NULL DEFAULT ''"],
    ["target_scope", "TEXT NOT NULL DEFAULT 'grade'"],
    ["due_time", "TEXT NOT NULL DEFAULT '23:59'"]
]) {
    if (!tableColumns("instruktur_tasks").includes(column)) {
        db.exec(`ALTER TABLE instruktur_tasks ADD COLUMN ${column} ${definition}`);
    }
}
for (const [column, definition] of [
    ["learning_path_id", "TEXT NOT NULL DEFAULT ''"],
    ["learning_path_name", "TEXT NOT NULL DEFAULT ''"],
    ["kriteria", "TEXT NOT NULL DEFAULT '[]'"],
    ["coin_reward", "INTEGER NOT NULL DEFAULT 0"]
]) {
    if (!tableColumns("instruktur_exams").includes(column)) {
        db.exec(`ALTER TABLE instruktur_exams ADD COLUMN ${column} ${definition}`);
    }
}

// Tautan laporan disimpan sebagai hash token. Token asli hanya dikembalikan
// sekali saat admin membuat tautan, sehingga bocornya database tidak langsung
// membocorkan akses laporan siswa.
db.exec(`
    CREATE TABLE IF NOT EXISTS report_links (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        token_hash TEXT NOT NULL UNIQUE,
        student_user_id INTEGER NOT NULL,
        guardian_id INTEGER,
        created_by INTEGER,
        expires_at DATETIME NOT NULL,
        revoked_at DATETIME,
        last_accessed_at DATETIME,
        access_count INTEGER NOT NULL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(student_user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(guardian_id) REFERENCES student_guardians(id) ON DELETE SET NULL,
        FOREIGN KEY(created_by) REFERENCES users(id)
    );
    CREATE INDEX IF NOT EXISTS idx_report_links_student
        ON report_links(student_user_id, id DESC);
    CREATE INDEX IF NOT EXISTS idx_report_links_expires
        ON report_links(expires_at);
`);

// Catatan pengiriman email laporan ke wali. Satu baris = satu email ke satu
// penerima. Indeks unik (siswa + email + jenis + periode) menjadi pengaman
// supaya penjadwal yang jalan dua kali atau server yang restart tidak mengirim
// email dobel. Email penerima disimpan sebagai salinan (snapshot) karena baris
// wali bisa dibuat ulang atau dihapus. Token mentah TIDAK disimpan di sini;
// hanya referensi ke report_links (yang menyimpan hash).
//   kind   : 'month1'..'month36' (laporan bulan ke-N sejak mulai berlangganan)
//   period : kosong (setiap bulan dibedakan lewat `kind`)
//   status : pending -> sent | failed | skipped ('sent' bersifat final)
db.exec(`
    CREATE TABLE IF NOT EXISTS report_deliveries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_user_id INTEGER NOT NULL,
        guardian_id INTEGER,
        recipient_email TEXT NOT NULL,
        recipient_name TEXT,
        kind TEXT NOT NULL,
        period TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pending'
            CHECK (status IN ('pending', 'sent', 'failed', 'skipped')),
        attempts INTEGER NOT NULL DEFAULT 0,
        last_error TEXT,
        report_link_id INTEGER,
        due_date TEXT,
        sent_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(student_user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(guardian_id) REFERENCES student_guardians(id) ON DELETE SET NULL,
        FOREIGN KEY(report_link_id) REFERENCES report_links(id) ON DELETE SET NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_report_deliveries_once
        ON report_deliveries(student_user_id, recipient_email COLLATE NOCASE, kind, period);
    CREATE INDEX IF NOT EXISTS idx_report_deliveries_status
        ON report_deliveries(status, due_date);
    CREATE INDEX IF NOT EXISTS idx_report_deliveries_student
        ON report_deliveries(student_user_id, id DESC);
`);

// Catatan mentor disimpan di backend agar dapat dibaca siswa dan wali melalui
// laporan. Satu catatan aktif per siswa; perubahan terakhir menimpa isi lama.
db.exec(`
    CREATE TABLE IF NOT EXISTS student_mentor_notes (
        student_user_id INTEGER PRIMARY KEY,
        note TEXT NOT NULL CHECK (length(trim(note)) BETWEEN 1 AND 400),
        author_user_id INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(student_user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(author_user_id) REFERENCES users(id) ON DELETE SET NULL
    );
    CREATE INDEX IF NOT EXISTS idx_student_mentor_notes_author
        ON student_mentor_notes(author_user_id);
`);

// ============================================================
// KEUANGAN (FINANCE)
//
// Sumber data menu Finance di portal admin: transaksi pembelian learning path
// oleh siswa dan pengeluaran operasional. Semua nominal berupa integer rupiah.
// `code` adalah kode tampilan yang stabil (TRX-1001, EXP-501) dan dibuat dari
// id setelah insert. Tanggal laporan memakai `paid_on`/`spent_on` (YYYY-MM-DD
// WIB), bukan timestamp UTC, supaya pengelompokan harian tetap benar.
// ============================================================
db.exec(`
    CREATE TABLE IF NOT EXISTS finance_transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL DEFAULT '',
        student_user_id INTEGER,
        learning_path_key TEXT NOT NULL DEFAULT '',
        learning_path_name TEXT NOT NULL DEFAULT '',
        grade TEXT NOT NULL DEFAULT '',
        price INTEGER NOT NULL DEFAULT 0 CHECK (price >= 0),
        discount INTEGER NOT NULL DEFAULT 0 CHECK (discount >= 0),
        total INTEGER NOT NULL DEFAULT 0 CHECK (total >= 0),
        method TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pending'
            CHECK (status IN ('paid', 'pending', 'failed', 'refunded')),
        note TEXT NOT NULL DEFAULT '',
        paid_at DATETIME,
        paid_on TEXT NOT NULL DEFAULT '',
        verified_by INTEGER,
        verified_at DATETIME,
        created_by INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(student_user_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY(verified_by) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE SET NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_finance_transactions_code
        ON finance_transactions(code) WHERE code <> '';
    CREATE INDEX IF NOT EXISTS idx_finance_transactions_status
        ON finance_transactions(status, paid_on);
    CREATE INDEX IF NOT EXISTS idx_finance_transactions_student
        ON finance_transactions(student_user_id, id DESC);

    CREATE TABLE IF NOT EXISTS finance_expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL DEFAULT '',
        kategori TEXT NOT NULL DEFAULT '',
        nominal INTEGER NOT NULL CHECK (nominal > 0),
        spent_on TEXT NOT NULL,
        catatan TEXT NOT NULL DEFAULT '',
        created_by INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE SET NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_finance_expenses_code
        ON finance_expenses(code) WHERE code <> '';
    CREATE INDEX IF NOT EXISTS idx_finance_expenses_date
        ON finance_expenses(spent_on, id DESC);

    -- Pemasukan perusahaan di luar pembayaran siswa (donasi, sponsor, dsb).
    -- Dipisah dari finance_transactions supaya tidak dihitung ganda dengan
    -- pembayaran siswa yang masuk otomatis saat transaksi berstatus Lunas.
    CREATE TABLE IF NOT EXISTS finance_incomes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL DEFAULT '',
        kategori TEXT NOT NULL DEFAULT '',
        keterangan TEXT NOT NULL DEFAULT '',
        nominal INTEGER NOT NULL CHECK (nominal > 0),
        received_on TEXT NOT NULL,
        bukti TEXT NOT NULL DEFAULT '',
        created_by INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE SET NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_finance_incomes_code
        ON finance_incomes(code) WHERE code <> '';
    CREATE INDEX IF NOT EXISTS idx_finance_incomes_date
        ON finance_incomes(received_on, id DESC);

    -- Gaji & honor per penerima per periode. Kolom total = pokok + tunjangan
    -- + bonus - potongan (disimpan agar laporan tidak menghitung ulang).
    -- Penerima instruktur merujuk users.id; staf lain memakai nama bebas.
    CREATE TABLE IF NOT EXISTS finance_payroll (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL DEFAULT '',
        ref_user_id INTEGER,
        nama TEXT NOT NULL DEFAULT '',
        tipe TEXT NOT NULL DEFAULT 'Staf'
            CHECK (tipe IN ('Instruktur', 'Staf')),
        periode TEXT NOT NULL,
        pokok INTEGER NOT NULL DEFAULT 0 CHECK (pokok >= 0),
        tunjangan INTEGER NOT NULL DEFAULT 0 CHECK (tunjangan >= 0),
        bonus INTEGER NOT NULL DEFAULT 0 CHECK (bonus >= 0),
        potongan INTEGER NOT NULL DEFAULT 0 CHECK (potongan >= 0),
        total INTEGER NOT NULL DEFAULT 0 CHECK (total >= 0),
        status TEXT NOT NULL DEFAULT 'draft'
            CHECK (status IN ('draft', 'paid')),
        paid_on TEXT NOT NULL DEFAULT '',
        metode TEXT NOT NULL DEFAULT '',
        created_by INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(ref_user_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE SET NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_finance_payroll_code
        ON finance_payroll(code) WHERE code <> '';
    CREATE UNIQUE INDEX IF NOT EXISTS idx_finance_payroll_member
        ON finance_payroll(periode, ref_user_id) WHERE ref_user_id IS NOT NULL;
    CREATE UNIQUE INDEX IF NOT EXISTS idx_finance_payroll_staff
        ON finance_payroll(periode, nama COLLATE NOCASE) WHERE tipe = 'Staf';
    CREATE INDEX IF NOT EXISTS idx_finance_payroll_period
        ON finance_payroll(periode, id DESC);
    CREATE INDEX IF NOT EXISTS idx_finance_payroll_paid
        ON finance_payroll(status, paid_on);

    -- Anggaran operasional per kategori per bulan.
    CREATE TABLE IF NOT EXISTS finance_budgets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        periode TEXT NOT NULL,
        kategori TEXT NOT NULL DEFAULT '',
        jumlah INTEGER NOT NULL CHECK (jumlah > 0),
        created_by INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE SET NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_finance_budgets_unique
        ON finance_budgets(periode, kategori);
    CREATE INDEX IF NOT EXISTS idx_finance_budgets_period
        ON finance_budgets(periode, kategori);

    -- Kode promo/diskon Learning Path. Pemakaian dihitung dari
    -- finance_transactions.promo_code, bukan disimpan sebagai counter, supaya
    -- tidak bisa melenceng saat transaksi diubah atau dihapus.
    CREATE TABLE IF NOT EXISTS finance_promos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        kode TEXT NOT NULL COLLATE NOCASE UNIQUE,
        nama TEXT NOT NULL DEFAULT '',
        tipe TEXT NOT NULL DEFAULT 'persen'
            CHECK (tipe IN ('persen', 'nominal')),
        nilai INTEGER NOT NULL CHECK (nilai > 0),
        jenjang TEXT NOT NULL DEFAULT ''
            CHECK (jenjang IN ('', 'SD', 'SMP', 'SMK')),
        mulai TEXT NOT NULL,
        selesai TEXT NOT NULL,
        kuota INTEGER CHECK (kuota IS NULL OR kuota > 0),
        aktif INTEGER NOT NULL DEFAULT 1 CHECK (aktif IN (0, 1)),
        created_by INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE SET NULL
    );
    CREATE INDEX IF NOT EXISTS idx_finance_promos_period
        ON finance_promos(mulai, selesai);

    -- Harga dan status tawaran per Learning Path. Hanya jalur yang diubah dari
    -- harga kurikulum yang punya baris di sini; kunci memakai format
    -- "Jenjang|Nama jalur" seperti finance_transactions.learning_path_key.
    CREATE TABLE IF NOT EXISTS finance_packages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        path_key TEXT NOT NULL UNIQUE,
        harga INTEGER NOT NULL CHECK (harga >= 0),
        aktif INTEGER NOT NULL DEFAULT 1 CHECK (aktif IN (0, 1)),
        updated_by INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(updated_by) REFERENCES users(id) ON DELETE SET NULL
    );
`);

// ============================================================
// LANGGANAN & PEMBAYARAN
// ============================================================
// Alur manual (tanpa gateway): siswa membuat invoice, transfer, lalu admin
// mengonfirmasi. Konfirmasi langsung mengaktifkan/memperpanjang langganan dan
// mengantrekan email laporan bulanan. Gateway nanti cukup memanggil konfirmasi
// yang sama dari webhook, jadi kontrak API untuk frontend tidak berubah.
db.exec(`
    -- Daftar harga yang bisa dipilih siswa. Satu baris = satu kombinasi
    -- jalur + durasi. path_key berformat "SD|Game Development" (atau
    -- "|Semua jalur" untuk paket yang berlaku di semua jenjang).
    CREATE TABLE IF NOT EXISTS subscription_packages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        path_key TEXT NOT NULL,
        path_name TEXT NOT NULL DEFAULT '',
        grade TEXT NOT NULL DEFAULT ''
            CHECK (grade IN ('', 'SD', 'SMP', 'SMK')),
        months INTEGER NOT NULL CHECK (months BETWEEN 1 AND 36),
        price INTEGER NOT NULL CHECK (price > 0),
        aktif INTEGER NOT NULL DEFAULT 1 CHECK (aktif IN (0, 1)),
        created_by INTEGER,
        updated_by INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(path_key, months),
        FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY(updated_by) REFERENCES users(id) ON DELETE SET NULL
    );
    CREATE INDEX IF NOT EXISTS idx_subscription_packages_aktif
        ON subscription_packages(aktif, grade, path_name, months);

    -- Invoice langganan. Harga disalin dari paket saat checkout supaya riwayat
    -- tidak berubah kalau admin mengubah harga paket di kemudian hari.
    -- finance_transaction_id menautkan invoice ke pemasukan di modul Finance;
    -- saat transaksi itu ditandai lunas, langganan ikut aktif otomatis.
    CREATE TABLE IF NOT EXISTS subscription_payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL DEFAULT '',
        student_user_id INTEGER NOT NULL,
        package_id INTEGER,
        path_key TEXT NOT NULL DEFAULT '',
        path_name TEXT NOT NULL DEFAULT '',
        grade TEXT NOT NULL DEFAULT '',
        months INTEGER NOT NULL CHECK (months BETWEEN 1 AND 36),
        price INTEGER NOT NULL CHECK (price >= 0),
        discount INTEGER NOT NULL DEFAULT 0 CHECK (discount >= 0),
        total INTEGER NOT NULL CHECK (total >= 0),
        method TEXT NOT NULL DEFAULT 'Transfer Bank',
        status TEXT NOT NULL DEFAULT 'pending'
            CHECK (status IN ('pending', 'paid', 'failed', 'cancelled', 'expired', 'refunded')),
        note TEXT NOT NULL DEFAULT '',
        paid_on TEXT NOT NULL DEFAULT '',
        paid_at DATETIME,
        confirmed_by INTEGER,
        finance_transaction_id INTEGER,
        expires_on TEXT NOT NULL DEFAULT '',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(student_user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(package_id) REFERENCES subscription_packages(id) ON DELETE SET NULL,
        FOREIGN KEY(confirmed_by) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY(finance_transaction_id) REFERENCES finance_transactions(id) ON DELETE SET NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_subscription_payments_code
        ON subscription_payments(code) WHERE code <> '';
    CREATE INDEX IF NOT EXISTS idx_subscription_payments_student
        ON subscription_payments(student_user_id, id DESC);
    CREATE INDEX IF NOT EXISTS idx_subscription_payments_status
        ON subscription_payments(status, id DESC);
    CREATE INDEX IF NOT EXISTS idx_subscription_payments_finance
        ON subscription_payments(finance_transaction_id);
`);

// Migrasi untuk database lama: bukti transfer diunggah siswa setelah checkout
// manual. File disimpan sebagai base64 di kolom proof_data (maks. 600 KB) agar
// tidak perlu storage tambahan; kolom mime/nama/ukuran dipakai untuk menampilkan
// tanpa harus membaca seluruh isi file.
(function migrateSubscriptionPaymentProof() {
    const cols = db.prepare("PRAGMA table_info(subscription_payments)").all().map((c) => c.name);
    if (!cols.includes("proof_data")) {
        db.exec("ALTER TABLE subscription_payments ADD COLUMN proof_data TEXT NOT NULL DEFAULT ''");
        console.log("[MIGRASI] Kolom subscription_payments.proof_data ditambahkan.");
    }
    if (!cols.includes("proof_mime")) {
        db.exec("ALTER TABLE subscription_payments ADD COLUMN proof_mime TEXT NOT NULL DEFAULT ''");
    }
    if (!cols.includes("proof_name")) {
        db.exec("ALTER TABLE subscription_payments ADD COLUMN proof_name TEXT NOT NULL DEFAULT ''");
    }
    if (!cols.includes("proof_size")) {
        db.exec("ALTER TABLE subscription_payments ADD COLUMN proof_size INTEGER NOT NULL DEFAULT 0");
    }
    if (!cols.includes("proof_at")) {
        db.exec("ALTER TABLE subscription_payments ADD COLUMN proof_at DATETIME");
    }
    if (!cols.includes("proof_path")) {
        db.exec("ALTER TABLE subscription_payments ADD COLUMN proof_path TEXT NOT NULL DEFAULT ''");
    }
})();

// Migrasi untuk database lama: finance_expenses semula hanya mencatat
// pengeluaran yang sudah dibayar. Kolom status/bukti ditambahkan agar alur
// pengajuan (submitted -> approved -> paid/rejected) bisa disimpan. Baris lama
// otomatis berstatus 'paid' supaya laporan tidak berubah.
(function migrateFinanceExpenseStatus() {
    const cols = db.prepare("PRAGMA table_info(finance_expenses)").all().map((c) => c.name);
    if (!cols.includes("status")) {
        db.exec(`ALTER TABLE finance_expenses ADD COLUMN status TEXT NOT NULL DEFAULT 'paid'
            CHECK (status IN ('submitted', 'approved', 'paid', 'rejected'))`);
        console.log("[MIGRASI] Kolom finance_expenses.status ditambahkan.");
    }
    if (!cols.includes("bukti")) {
        db.exec("ALTER TABLE finance_expenses ADD COLUMN bukti TEXT NOT NULL DEFAULT ''");
        console.log("[MIGRASI] Kolom finance_expenses.bukti ditambahkan.");
    }
    // Keterangan singkat dipisah dari catatan supaya alasan penolakan tidak
    // menimpa deskripsi pengeluaran. Baris lama dibiarkan kosong.
    if (!cols.includes("keterangan")) {
        db.exec("ALTER TABLE finance_expenses ADD COLUMN keterangan TEXT NOT NULL DEFAULT ''");
        console.log("[MIGRASI] Kolom finance_expenses.keterangan ditambahkan.");
    }
})();

// Kode promo pada transaksi dipakai untuk menghitung pemakaian promo.
// Baris lama tidak punya kode promo, jadi dibiarkan kosong.
(function migrateFinanceTransactionPromo() {
    const cols = db.prepare("PRAGMA table_info(finance_transactions)").all().map((c) => c.name);
    if (!cols.includes("promo_code")) {
        db.exec("ALTER TABLE finance_transactions ADD COLUMN promo_code TEXT NOT NULL DEFAULT ''");
        console.log("[MIGRASI] Kolom finance_transactions.promo_code ditambahkan.");
    }
})();

// Bersihkan tabel parent_students lama. Jika masih berisi data, tabel sengaja
// dibiarkan agar tidak ada data yang hilang; kode baru tidak memakainya lagi.
(function cleanupLegacyParentStudents() {
    const table = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'parent_students'").get();
    if (!table) return;
    const total = Number(db.prepare("SELECT COUNT(*) AS total FROM parent_students").get().total || 0);
    if (total === 0) {
        db.exec("DROP TABLE parent_students");
        console.log("[MIGRASI] Tabel parent_students dihapus (tidak dipakai lagi).");
    } else {
        console.warn(`[MIGRASI] parent_students masih berisi ${total} baris; tabel dibiarkan tetapi tidak dipakai lagi.`);
    }
})();

// ============================================================
// PLUGIN REGISTRY (M4) — tidak menyajikan file karantina ke publik
// ============================================================
db.exec(`
    CREATE TABLE IF NOT EXISTS plugin_categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS plugins (
        plugin_id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category_id TEXT NOT NULL,
        category_name TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'quarantine'
            CHECK (status IN ('quarantine', 'published', 'disabled')),
        created_by INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS plugin_versions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        upload_id TEXT NOT NULL UNIQUE,
        plugin_id TEXT NOT NULL,
        version TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'uploaded'
            CHECK (status IN ('uploaded','validating','rejected','needs_review','approved','published','disabled','rolled_back')),
        zip_sha256 TEXT NOT NULL,
        manifest_json TEXT NOT NULL,
        scan_report_json TEXT NOT NULL DEFAULT '{}',
        quarantine_path TEXT NOT NULL,
        live_path TEXT,
        uploaded_by INTEGER NOT NULL,
        reviewed_by INTEGER,
        reviewed_at DATETIME,
        published_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(plugin_id, version),
        FOREIGN KEY(plugin_id) REFERENCES plugins(plugin_id)
    );
    CREATE INDEX IF NOT EXISTS idx_plugin_versions_status ON plugin_versions(status, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_plugin_versions_plugin ON plugin_versions(plugin_id, created_at DESC);
`);


// Unique indexes (hanya untuk non-null, non-empty)
db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_unique
    ON users(email COLLATE NOCASE)
    WHERE email IS NOT NULL AND email <> ''
`);
db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_firebase_uid_unique
    ON users(firebase_uid)
    WHERE firebase_uid IS NOT NULL AND firebase_uid <> ''
`);

// ============================================================
// ITEM TOKO (Koin Belajar) — bingkai avatar & gelar
// ============================================================
// Harga disimpan saat pembelian (snapshot), sehingga perubahan harga
// di katalog tidak mengubah saldo yang sudah pernah dibelanjakan.
db.exec(`
    CREATE TABLE IF NOT EXISTS user_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL,
        item_id TEXT NOT NULL,
        jenis TEXT NOT NULL CHECK (jenis IN ('bingkai', 'gelar')),
        harga INTEGER NOT NULL CHECK (harga >= 0),
        purchased_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(username, item_id),
        FOREIGN KEY(username) REFERENCES users(username)
    )
`);

// Katalog hadiah toko yang bisa diubah admin (menu Lencana & Hadiah).
// Baris awal diisi dari `shop-catalog.js` saat server start (INSERT OR IGNORE),
// lalu `/api/shop` membaca tabel ini agar perubahan admin langsung dipakai
// server. Harga pembelian lama tetap tersimpan di `user_items.harga`.
db.exec(`
    CREATE TABLE IF NOT EXISTS shop_rewards (
        id TEXT PRIMARY KEY,
        jenis TEXT NOT NULL CHECK (jenis IN ('bingkai', 'gelar')),
        emoji TEXT NOT NULL DEFAULT '',
        nama TEXT NOT NULL,
        harga INTEGER NOT NULL DEFAULT 0 CHECK (harga >= 0),
        frame_class TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        orn TEXT NOT NULL DEFAULT '[]',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_shop_rewards_jenis
        ON shop_rewards(jenis, harga, nama);
`);


// ============================================================
// SESSIONS (tiket login — simpan HASH token)
// ============================================================

db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
        token_hash TEXT PRIMARY KEY,
        username TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        expires_at DATETIME NOT NULL,
        FOREIGN KEY(username) REFERENCES users(username)
    )
`);

// ============================================================
// PROGRESS
// ============================================================

db.exec(`
    CREATE TABLE IF NOT EXISTS progress (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL,
        task_id TEXT NOT NULL,
        completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
        completed_at DATETIME,
        UNIQUE(username, task_id),
        FOREIGN KEY(username) REFERENCES users(username),
        FOREIGN KEY(task_id) REFERENCES tasks(task_id)
    )
`);

// ============================================================
// POINTS
// ============================================================

// Schema final dengan constraint
const pointsSchemaRow = db.prepare(`
    SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'points'
`).get();

const pointsSchema = String(pointsSchemaRow?.sql || "").replace(/\s+/g, " ").toLowerCase();
const hasPointsConstraints = /check\s*\(\s*total\s*>=\s*0/i.test(pointsSchema) && /typeof\s*\(\s*total\s*\)\s*=\s*'integer'/i.test(pointsSchema);

if (!pointsSchemaRow) {
    db.exec(`
        CREATE TABLE points (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            total INTEGER NOT NULL DEFAULT 0
                CHECK (total >= 0 AND typeof(total) = 'integer'),
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(username) REFERENCES users(username)
        )
    `);
} else if (!hasPointsConstraints) {
    const invalidPoints = db.prepare(`
        SELECT username, total FROM points WHERE total < 0 OR typeof(total) <> 'integer'
    `).all();

    if (invalidPoints.length > 0) {
        throw new Error("Migrasi points dibatalkan: ditemukan total yang tidak valid.");
    }

    const migrationTableExists = db.prepare(`
        SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'points_migration_new'
    `).get();

    if (migrationTableExists) {
        throw new Error("Tabel points_migration_new sudah ada. Periksa database sebelum melanjutkan.");
    }

    const migratePoints = db.transaction(() => {
        db.exec(`
            CREATE TABLE points_migration_new (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                total INTEGER NOT NULL DEFAULT 0
                    CHECK (total >= 0 AND typeof(total) = 'integer'),
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(username) REFERENCES users(username)
            )
        `);
        db.exec(`
            INSERT INTO points_migration_new (id, username, total, updated_at)
            SELECT id, username, total, updated_at FROM points
        `);
        db.exec("DROP TABLE points");
        db.exec("ALTER TABLE points_migration_new RENAME TO points");
    });
    migratePoints();
    console.log("Migrasi constraint points berhasil.");
}

// ============================================================
// MATERIALS
// ============================================================

const CREATE_MATERIALS_TABLE = `
    CREATE TABLE materials (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        grade TEXT NOT NULL,
        module_id TEXT NOT NULL,
        lesson_index INTEGER NOT NULL DEFAULT 0,
        path TEXT NOT NULL,
        judul TEXT NOT NULL DEFAULT '',
        keterangan TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'terbit',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(grade, module_id, lesson_index),
        FOREIGN KEY (grade, module_id) REFERENCES modules(grade, module_id)
    )
`;

const materialsTableExists = db.prepare(`
    SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'materials'
`).get();

if (!materialsTableExists) {
    db.exec(CREATE_MATERIALS_TABLE);
} else {
    const columns = db.prepare("PRAGMA table_info(materials)").all().map((c) => c.name);
    if (!columns.includes("lesson_index")) {
        const legacyColumn = columns.includes("module_id") ? "module_id" : columns.includes("task_id") ? "task_id" : null;
        if (!legacyColumn) throw new Error("Migrasi materials dibatalkan: kolom ID modul tidak ditemukan.");

        const oldRows = db.prepare(`
            SELECT id, grade, ${legacyColumn} AS legacy_key, path, created_at
            FROM materials ORDER BY id ASC
        `).all();

        const migrateMaterials = db.transaction(() => {
            db.exec("ALTER TABLE materials RENAME TO materials_legacy");
            db.exec(CREATE_MATERIALS_TABLE);
            const insert = db.prepare(`
                INSERT OR IGNORE INTO materials (id, grade, module_id, lesson_index, path, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
            `);
            for (const row of oldRows) {
                const match = /^(.*):(\d+)$/.exec(row.legacy_key);
                insert.run(row.id, row.grade, match ? match[1] : row.legacy_key, match ? Number(match[2]) : 0, row.path, row.created_at);
            }
            db.exec("DROP TABLE materials_legacy");
        });
        migrateMaterials();
        console.log("Migrasi schema materials berhasil.");
    } else if (columns.includes("task_id") && !columns.includes("module_id")) {
        db.exec("ALTER TABLE materials RENAME COLUMN task_id TO module_id");
        console.log("Kolom materials.task_id diganti menjadi module_id.");
    } else if (!columns.includes("module_id")) {
        throw new Error("Tabel materials tidak memiliki kolom module_id yang valid.");
    }
}

// Kolom tambahan untuk sinkronisasi materi Admin <-> portal murid.
// status: 'terbit' = tampil untuk murid, 'draft' = disembunyikan.
const materialColumns = db.prepare("PRAGMA table_info(materials)").all().map((c) => c.name);
if (!materialColumns.includes("judul")) {
    db.exec("ALTER TABLE materials ADD COLUMN judul TEXT NOT NULL DEFAULT ''");
    console.log("Migrasi kolom materials.judul berhasil.");
}
if (!materialColumns.includes("keterangan")) {
    db.exec("ALTER TABLE materials ADD COLUMN keterangan TEXT NOT NULL DEFAULT ''");
    console.log("Migrasi kolom materials.keterangan berhasil.");
}
if (!materialColumns.includes("status")) {
    db.exec("ALTER TABLE materials ADD COLUMN status TEXT NOT NULL DEFAULT 'terbit'");
    console.log("Migrasi kolom materials.status berhasil.");
}
if (!materialColumns.includes("updated_at")) {
    // ALTER TABLE tidak mengizinkan DEFAULT CURRENT_TIMESTAMP (non-constant),
    // jadi kolom ditambahkan lalu diisi dari created_at.
    db.exec("ALTER TABLE materials ADD COLUMN updated_at DATETIME");
    db.exec("UPDATE materials SET updated_at = COALESCE(created_at, CURRENT_TIMESTAMP) WHERE updated_at IS NULL");
    console.log("Migrasi kolom materials.updated_at berhasil.");
}

// ============================================================
// TASKS
// ============================================================

db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        grade TEXT NOT NULL,
        module_id TEXT NOT NULL,
        task_id TEXT NOT NULL,
        task_index INTEGER NOT NULL,
        title TEXT NOT NULL,
        steps TEXT NOT NULL DEFAULT '[]',
        is_project INTEGER NOT NULL DEFAULT 0,
        requires_submission INTEGER NOT NULL DEFAULT 0,
        points INTEGER NOT NULL DEFAULT 10,
        editor_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(grade, task_id),
        FOREIGN KEY (grade, module_id) REFERENCES modules(grade, module_id)
    )
`);

// ============================================================
// MODULES
// ============================================================

db.exec(`
    CREATE TABLE IF NOT EXISTS modules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        grade TEXT NOT NULL,
        module_id TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(grade, module_id)
    )
`);

// Daftarkan modul dari data tasks dan materials yang sudah ada
db.exec(`
    INSERT OR IGNORE INTO modules (grade, module_id)
    SELECT grade, module_id FROM tasks
    UNION
    SELECT grade, module_id FROM materials
`);

// ============================================================
// MIGRASI PROGRESS — FK ke TASKS (sudah ada di atas)
// ============================================================
// Pastikan task_id unik secara global sebelum dijadikan FK
const duplicateTaskId = db.prepare(`
    SELECT task_id, COUNT(*) AS total FROM tasks GROUP BY task_id HAVING COUNT(*) > 1 LIMIT 1
`).get();

if (duplicateTaskId) {
    throw new Error(`Migrasi progress dibatalkan: task_id "${duplicateTaskId.task_id}" duplikat.`);
}

db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS idx_tasks_task_id_unique ON tasks(task_id)`);

const progressForeignKeys = db.prepare("PRAGMA foreign_key_list(progress)").all();
const hasTaskForeignKey = progressForeignKeys.some(fk => fk.table === "tasks" && fk.from === "task_id" && fk.to === "task_id");

if (!hasTaskForeignKey) {
    const orphanProgress = db.prepare(`
        SELECT p.username, p.task_id FROM progress p
        LEFT JOIN tasks t ON t.task_id = p.task_id WHERE t.task_id IS NULL
    `).all();

    if (orphanProgress.length > 0) {
        throw new Error("Migrasi progress dibatalkan: ada progress yang tidak cocok dengan task.");
    }

    const migrateProgress = db.transaction(() => {
        db.exec(`
            CREATE TABLE progress_new (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL,
                task_id TEXT NOT NULL,
                completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
                completed_at DATETIME,
                UNIQUE(username, task_id),
                FOREIGN KEY(username) REFERENCES users(username),
                FOREIGN KEY(task_id) REFERENCES tasks(task_id)
            )
        `);
        db.exec(`
            INSERT INTO progress_new (id, username, task_id, completed, completed_at)
            SELECT id, username, task_id, completed, completed_at FROM progress
        `);
        db.exec("DROP TABLE progress");
        db.exec("ALTER TABLE progress_new RENAME TO progress");
    });
    migrateProgress();
    console.log("Migrasi foreign key progress -> tasks berhasil.");
}

// ============================================================
// MIGRASI FOREIGN KEY: TASKS & MATERIALS -> MODULES
// ============================================================

function hasModuleForeignKey(table) {
    const foreignKeys = db.prepare(`PRAGMA foreign_key_list(${table})`).all();
    const hasGrade = foreignKeys.some(fk => fk.table === "modules" && fk.from === "grade" && fk.to === "grade");
    const hasModuleId = foreignKeys.some(fk => fk.table === "modules" && fk.from === "module_id" && fk.to === "module_id");
    return hasGrade && hasModuleId;
}

const tasksHaveModuleFK = hasModuleForeignKey("tasks");
const materialsHaveModuleFK = hasModuleForeignKey("materials");

if (!tasksHaveModuleFK || !materialsHaveModuleFK) {
    const orphanTasks = db.prepare(`
        SELECT t.grade, t.module_id FROM tasks t
        LEFT JOIN modules m ON m.grade = t.grade AND m.module_id = t.module_id
        WHERE m.module_id IS NULL
    `).all();

    const orphanMaterials = db.prepare(`
        SELECT a.grade, a.module_id FROM materials a
        LEFT JOIN modules m ON m.grade = a.grade AND m.module_id = a.module_id
        WHERE m.module_id IS NULL
    `).all();

    if (orphanTasks.length || orphanMaterials.length) {
        throw new Error("Migrasi dibatalkan: ada task atau materi tanpa modul.");
    }

    const duplicateTaskIds = db.prepare(`
        SELECT task_id, COUNT(*) AS total FROM tasks GROUP BY task_id HAVING COUNT(*) > 1
    `).all();

    if (duplicateTaskIds.length) {
        throw new Error("Migrasi dibatalkan: ditemukan task_id duplikat.");
    }

    db.pragma("foreign_keys = OFF");
    try {
        const migrateModuleRelations = db.transaction(() => {
            db.exec(`
                CREATE TABLE tasks_new (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    grade TEXT NOT NULL, module_id TEXT NOT NULL, task_id TEXT NOT NULL,
                    task_index INTEGER NOT NULL, title TEXT NOT NULL, steps TEXT NOT NULL DEFAULT '[]',
                    is_project INTEGER NOT NULL DEFAULT 0, requires_submission INTEGER NOT NULL DEFAULT 0,
                    points INTEGER NOT NULL DEFAULT 10,
                    editor_url TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE(grade, task_id),
                    FOREIGN KEY (grade, module_id) REFERENCES modules(grade, module_id)
                );
                CREATE TABLE materials_new (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    grade TEXT NOT NULL, module_id TEXT NOT NULL, lesson_index INTEGER NOT NULL DEFAULT 0,
                    path TEXT NOT NULL, judul TEXT NOT NULL DEFAULT '', keterangan TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'terbit',
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE(grade, module_id, lesson_index),
                    FOREIGN KEY (grade, module_id) REFERENCES modules(grade, module_id)
                );
            `);
            db.exec(`
                INSERT INTO tasks_new (id, grade, module_id, task_id, task_index, title, steps, is_project, requires_submission, points, editor_url, created_at)
                SELECT id, grade, module_id, task_id, task_index, title, steps, is_project, requires_submission, points, editor_url, created_at FROM tasks;
                INSERT INTO materials_new (id, grade, module_id, lesson_index, path, judul, keterangan, status, created_at, updated_at)
                SELECT id, grade, module_id, lesson_index, path, judul, keterangan, status, created_at, updated_at FROM materials;
                DROP TABLE materials; DROP TABLE tasks;
                ALTER TABLE tasks_new RENAME TO tasks;
                ALTER TABLE materials_new RENAME TO materials;
            `);
            db.exec(`CREATE UNIQUE INDEX idx_tasks_task_id_unique ON tasks(task_id)`);
            const violations = db.pragma("foreign_key_check");
            if (violations.length) throw new Error("Foreign key check gagal: " + JSON.stringify(violations));
        });
        migrateModuleRelations();
        console.log("Migrasi foreign key tasks/materials -> modules berhasil.");
    } finally {
        db.pragma("foreign_keys = ON");
    }
}

// Nilai koin per task (fase 2). Default ikut jenis; seed menyegarkan dari kurikulum.
const taskCols = db.prepare("PRAGMA table_info(tasks)").all().map((c) => c.name);
if (!taskCols.includes("points")) {
    db.exec("ALTER TABLE tasks ADD COLUMN points INTEGER NOT NULL DEFAULT 10");
    db.prepare("UPDATE tasks SET points = 50 WHERE is_project = 1").run();
    console.log("Migrasi kolom tasks.points berhasil.");
}

db.exec(`
    CREATE INDEX IF NOT EXISTS idx_tasks_grade_module ON tasks(grade, module_id);
    CREATE INDEX IF NOT EXISTS idx_materials_grade_module ON materials(grade, module_id);
    CREATE INDEX IF NOT EXISTS idx_materials_status ON materials(status);
`);

// Percobaan gagal per task (sumber bonus percobaan pertama, semua task).
db.exec(`
    CREATE TABLE IF NOT EXISTS attempts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL,
        task_id TEXT NOT NULL,
        fails INTEGER NOT NULL DEFAULT 0 CHECK (fails >= 0),
        time_spent INTEGER NOT NULL DEFAULT 0 CHECK (time_spent >= 0),
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(username, task_id),
        FOREIGN KEY(username) REFERENCES users(username),
        FOREIGN KEY(task_id) REFERENCES tasks(task_id)
    )
`);


// Migrasi kolom attempts.time_spent (aman dijalankan berulang)
const attemptCols = db.prepare("PRAGMA table_info(attempts)").all().map((c) => c.name);
if (!attemptCols.includes("time_spent")) {
    db.exec("ALTER TABLE attempts ADD COLUMN time_spent INTEGER NOT NULL DEFAULT 0 CHECK (time_spent >= 0)");
    console.log("Migrasi kolom attempts.time_spent berhasil.");
}

// Flag bonus per progres (bonus hanya sekali seumur task).
const progressCols = db.prepare("PRAGMA table_info(progress)").all().map((c) => c.name);
if (!progressCols.includes("bonus_awarded")) {
    db.exec("ALTER TABLE progress ADD COLUMN bonus_awarded INTEGER NOT NULL DEFAULT 0 CHECK (bonus_awarded IN (0, 1))");
    console.log("Migrasi kolom progress.bonus_awarded berhasil.");
}

// ============================================================
// MIGRASI IDENTITAS: username -> users.id
// ============================================================
// Semua tabel anak memakai user_id sebagai FK. Username tetap unik untuk
// login/display, tetapi boleh berubah tanpa menyentuh progress/points/items.
function tableExists(table) {
    return Boolean(db.prepare(`
        SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?
    `).get(table));
}

function tableColumns(table) {
    if (!tableExists(table)) return [];
    return db.prepare(`PRAGMA table_info(${table})`).all().map((column) => column.name);
}

function migrateIdentityToUserId() {
    const tables = ["sessions", "progress", "points", "attempts", "user_items"];
    const legacyTables = tables.filter((table) => {
        const columns = tableColumns(table);
        return columns.includes("username");
    });

    // Database baru/ sudah termigrasi: tidak ada kolom username di tabel anak.
    if (legacyTables.length === 0) return false;

    for (const table of legacyTables) {
        const columns = tableColumns(table);
        if (!columns.includes("user_id")) {
            db.exec(`ALTER TABLE ${table} ADD COLUMN user_id INTEGER`);
        }
        db.exec(`
            UPDATE ${table}
            SET user_id = (SELECT id FROM users WHERE users.username = ${table}.username)
            WHERE user_id IS NULL
        `);
    }

    // Sesi tanpa user valid tidak bisa dipakai lagi; hapus daripada menggagalkan boot.
    const orphanSessions = db.prepare("SELECT COUNT(*) AS total FROM sessions WHERE user_id IS NULL").get().total;
    if (orphanSessions) {
        db.prepare("DELETE FROM sessions WHERE user_id IS NULL").run();
        console.log(`Migrasi identitas: ${orphanSessions} sesi lama tanpa user dihapus.`);
    }

    for (const table of ["progress", "points", "attempts", "user_items"]) {
        const orphan = db.prepare(`SELECT COUNT(*) AS total FROM ${table} WHERE user_id IS NULL`).get().total;
        if (orphan) {
            throw new Error(`Migrasi identitas dibatalkan: ${orphan} baris ${table} tidak punya user yang cocok.`);
        }
    }

    db.pragma("foreign_keys = OFF");
    try {
        const migrate = db.transaction(() => {
            if (legacyTables.includes("sessions")) {
                db.exec(`
                    CREATE TABLE sessions_new (
                        token_hash TEXT PRIMARY KEY,
                        user_id INTEGER NOT NULL,
                        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                        expires_at DATETIME NOT NULL,
                        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
                    )
                `);
                db.exec(`
                    INSERT INTO sessions_new (token_hash, user_id, created_at, expires_at)
                    SELECT token_hash, user_id, created_at, expires_at FROM sessions
                `);
                db.exec("DROP TABLE sessions");
                db.exec("ALTER TABLE sessions_new RENAME TO sessions");
            }

            if (legacyTables.includes("progress")) {
                db.exec(`
                    CREATE TABLE progress_new (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        user_id INTEGER NOT NULL,
                        task_id TEXT NOT NULL,
                        completed INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
                        completed_at DATETIME,
                        bonus_awarded INTEGER NOT NULL DEFAULT 0 CHECK (bonus_awarded IN (0, 1)),
                        UNIQUE(user_id, task_id),
                        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
                        FOREIGN KEY(task_id) REFERENCES tasks(task_id)
                    )
                `);
                db.exec(`
                    INSERT INTO progress_new (id, user_id, task_id, completed, completed_at, bonus_awarded)
                    SELECT id, user_id, task_id, completed, completed_at, bonus_awarded FROM progress
                `);
                db.exec("DROP TABLE progress");
                db.exec("ALTER TABLE progress_new RENAME TO progress");
            }

            if (legacyTables.includes("points")) {
                db.exec(`
                    CREATE TABLE points_new (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        user_id INTEGER UNIQUE NOT NULL,
                        total INTEGER NOT NULL DEFAULT 0
                            CHECK (total >= 0 AND typeof(total) = 'integer'),
                        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
                    )
                `);
                db.exec(`
                    INSERT INTO points_new (id, user_id, total, updated_at)
                    SELECT id, user_id, total, updated_at FROM points
                `);
                db.exec("DROP TABLE points");
                db.exec("ALTER TABLE points_new RENAME TO points");
            }

            if (legacyTables.includes("attempts")) {
                db.exec(`
                    CREATE TABLE attempts_new (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        user_id INTEGER NOT NULL,
                        task_id TEXT NOT NULL,
                        fails INTEGER NOT NULL DEFAULT 0 CHECK (fails >= 0),
                        time_spent INTEGER NOT NULL DEFAULT 0 CHECK (time_spent >= 0),
                        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                        UNIQUE(user_id, task_id),
                        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
                        FOREIGN KEY(task_id) REFERENCES tasks(task_id)
                    )
                `);
                db.exec(`
                    INSERT INTO attempts_new (id, user_id, task_id, fails, time_spent, updated_at)
                    SELECT id, user_id, task_id, fails, time_spent, updated_at FROM attempts
                `);
                db.exec("DROP TABLE attempts");
                db.exec("ALTER TABLE attempts_new RENAME TO attempts");
            }

            if (legacyTables.includes("user_items")) {
                db.exec(`
                    CREATE TABLE user_items_new (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        user_id INTEGER NOT NULL,
                        item_id TEXT NOT NULL,
                        jenis TEXT NOT NULL CHECK (jenis IN ('bingkai', 'gelar')),
                        harga INTEGER NOT NULL CHECK (harga >= 0),
                        purchased_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                        UNIQUE(user_id, item_id),
                        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
                    )
                `);
                db.exec(`
                    INSERT INTO user_items_new (id, user_id, item_id, jenis, harga, purchased_at)
                    SELECT id, user_id, item_id, jenis, harga, purchased_at FROM user_items
                `);
                db.exec("DROP TABLE user_items");
                db.exec("ALTER TABLE user_items_new RENAME TO user_items");
            }
        });
        migrate();

        const violations = db.pragma("foreign_key_check");
        if (violations.length) {
            throw new Error("Migrasi identitas gagal foreign key check: " + JSON.stringify(violations));
        }
    } finally {
        db.pragma("foreign_keys = ON");
    }

    console.log("Migrasi identitas user -> users.id berhasil.");
    return true;
}

migrateIdentityToUserId();

// Bonus koin manual (mis. hadiah lulus projek akhir tanpa task projek di tabel
// tasks). Nilai disimpan terpisah dan selalu ikut dijumlahkan oleh
// recalculatePoints, sehingga tidak hilang saat progres siswa berubah.
if (tableExists("points") && !tableColumns("points").includes("coin_bonus")) {
    db.exec(`ALTER TABLE points ADD COLUMN coin_bonus INTEGER NOT NULL DEFAULT 0`);
}

// Catatan pemberian koin per ujian agar penilaian ulang tidak menggandakan hadiah.
db.exec(`
    CREATE TABLE IF NOT EXISTS exam_coin_awards (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        exam_id INTEGER NOT NULL,
        amount INTEGER NOT NULL DEFAULT 0 CHECK (amount >= 0),
        awarded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, exam_id),
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(exam_id) REFERENCES instruktur_exams(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_exam_coin_awards_user ON exam_coin_awards(user_id, exam_id);
`);

// Metadata sesi untuk halaman "Riwayat Sesi Login Aktif" di portal instruktur.
// Ditempatkan setelah migrasi identitas supaya database lama yang tabel
// sessions-nya dibangun ulang tetap mendapat kolom ini.
for (const [column, definition] of [
    ["user_agent", "TEXT"],
    ["ip", "TEXT"],
    ["last_seen_at", "DATETIME"]
]) {
    if (!tableColumns("sessions").includes(column)) {
        db.exec(`ALTER TABLE sessions ADD COLUMN ${column} ${definition}`);
    }
}
db.exec("UPDATE sessions SET last_seen_at = created_at WHERE last_seen_at IS NULL");

db.exec(`
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);
    CREATE INDEX IF NOT EXISTS idx_progress_user ON progress(user_id);
    CREATE INDEX IF NOT EXISTS idx_progress_task ON progress(task_id);
    CREATE INDEX IF NOT EXISTS idx_attempts_user ON attempts(user_id);
    CREATE INDEX IF NOT EXISTS idx_attempts_user_updated ON attempts(user_id, updated_at DESC);
    CREATE INDEX IF NOT EXISTS idx_user_items_user ON user_items(user_id);
`);

// Migrasi berversi untuk perubahan skema berikutnya. Bootstrap di atas tetap
// dipertahankan untuk database baru; runner ini mencatat baseline dan
// menerapkan file migrations/*.js yang belum pernah jalan.
try {
    require("./migrations").runMigrations(db, { logger: console });
} catch (error) {
    console.error("[MIGRASI] Gagal menjalankan migrasi:", error.message);
    throw error;
}

console.log("Database berhasil terhubung.");
console.log("Lokasi database:", dbPath);

module.exports = db;