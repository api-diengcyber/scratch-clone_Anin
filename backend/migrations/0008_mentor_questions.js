"use strict";

// Migrasi untuk membuat tabel Tanya Mentor (pertanyaan siswa & balasan instruktur)
module.exports.up = (db) => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS mentor_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_user_id INTEGER NOT NULL,
      siswa_nama TEXT NOT NULL DEFAULT '',
      judul TEXT NOT NULL,
      isi TEXT NOT NULL,
      grade TEXT NOT NULL DEFAULT 'SD',
      tahap TEXT NOT NULL DEFAULT 'Tahap 1',
      tahap_no INTEGER NOT NULL DEFAULT 1,
      learning_path_name TEXT NOT NULL DEFAULT '',
      task_name TEXT NOT NULL DEFAULT '',
      lampiran_json TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'belum',
      balasan_json TEXT NOT NULL DEFAULT '[]',
      answered_by_user_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(student_user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(answered_by_user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_mentor_questions_student
      ON mentor_questions(student_user_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_mentor_questions_scope
      ON mentor_questions(status, grade, tahap_no);
  `);
};
