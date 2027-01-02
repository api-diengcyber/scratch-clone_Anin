"use strict";

// Migrasi operasional Cabang (multi-cabang di atas LMS pusat):
// - users.branch_id: mengikat siswa / instruktur / admin cabang ke cabang tertentu (NULL = pusat/mandiri)
// - users.is_branch_admin: penanda pengelola cabang
// - student_graduations.branch_id & branch_name: snapshot cabang penyelenggara pada sertifikat
module.exports.up = (db) => {
  const userCols = db.prepare("PRAGMA table_info(users)").all().map((c) => c.name);
  if (!userCols.includes("branch_id")) {
    db.exec("ALTER TABLE users ADD COLUMN branch_id INTEGER REFERENCES cabang_kka(id) ON DELETE SET NULL");
  }
  if (!userCols.includes("is_branch_admin")) {
    db.exec("ALTER TABLE users ADD COLUMN is_branch_admin INTEGER NOT NULL DEFAULT 0");
  }
  db.exec("CREATE INDEX IF NOT EXISTS idx_users_branch_role ON users(branch_id, role, status)");

  const gradCols = db.prepare("PRAGMA table_info(student_graduations)").all().map((c) => c.name);
  if (!gradCols.includes("branch_id")) {
    db.exec("ALTER TABLE student_graduations ADD COLUMN branch_id INTEGER");
  }
  if (!gradCols.includes("branch_name")) {
    db.exec("ALTER TABLE student_graduations ADD COLUMN branch_name TEXT NOT NULL DEFAULT ''");
  }
  db.exec("CREATE INDEX IF NOT EXISTS idx_student_graduations_branch ON student_graduations(branch_id)");
};

module.exports.down = (db) => {
  db.exec("DROP INDEX IF EXISTS idx_student_graduations_branch");
  db.exec("DROP INDEX IF EXISTS idx_users_branch_role");
};
