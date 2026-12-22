"use strict";

// Migrasi untuk alur laporan email orangtua dan Bank Tugas instruktur:
// - users.parent_email: email orangtua yang diisi siswa di halaman profil.
//   Data lama di-backfill dari wali pertama (student_guardians) agar tidak hilang.
// - report_links.purpose: pemisah tautan otomatis (detail siswa) dari tautan manual.
// - instruktur_bank_tugas: template tugas instruktur yang tersimpan di server.
module.exports.up = (db) => {
  const userColumns = db.prepare("PRAGMA table_info(users)").all().map((c) => c.name);
  if (!userColumns.includes("parent_email")) {
    db.exec("ALTER TABLE users ADD COLUMN parent_email TEXT");
  }

  db.exec(`
    UPDATE users
    SET parent_email = (
      SELECT g.email FROM student_guardians g
      WHERE g.student_user_id = users.id
      ORDER BY g.id ASC LIMIT 1
    )
    WHERE role = 'student'
      AND (parent_email IS NULL OR trim(parent_email) = '')
      AND EXISTS (SELECT 1 FROM student_guardians g WHERE g.student_user_id = users.id);
  `);

  const linkColumns = db.prepare("PRAGMA table_info(report_links)").all().map((c) => c.name);
  if (!linkColumns.includes("purpose")) {
    db.exec("ALTER TABLE report_links ADD COLUMN purpose TEXT NOT NULL DEFAULT 'manual'");
  }
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_report_links_purpose
      ON report_links(student_user_id, created_by, purpose, revoked_at);
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS instruktur_bank_tugas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_user_id INTEGER,
      title TEXT NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 200),
      category TEXT NOT NULL DEFAULT '',
      difficulty TEXT NOT NULL DEFAULT 'sedang' CHECK (difficulty IN ('mudah', 'sedang', 'sulit')),
      grade TEXT NOT NULL DEFAULT '' CHECK (grade IN ('', 'SD', 'SMP', 'SMK')),
      type TEXT NOT NULL DEFAULT 'kode' CHECK (type IN ('kode', 'blok', 'kuis', 'proyek')),
      points INTEGER NOT NULL DEFAULT 0 CHECK (points BETWEEN 0 AND 1000),
      description TEXT NOT NULL DEFAULT '',
      instructions TEXT NOT NULL DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(owner_user_id) REFERENCES users(id) ON DELETE SET NULL
    );
    CREATE INDEX IF NOT EXISTS idx_instruktur_bank_tugas_owner
      ON instruktur_bank_tugas(owner_user_id, id);
  `);
};

module.exports.down = (db) => {
  db.exec("DROP TABLE IF EXISTS instruktur_bank_tugas");
  db.exec("DROP INDEX IF EXISTS idx_report_links_purpose");
};
