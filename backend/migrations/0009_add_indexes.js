"use strict";

module.exports.up = (db) => {
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_mentoring_attendance_student_jadwal
      ON mentoring_attendance(student_user_id, jadwal_id);
  `);
};

module.exports.down = (db) => {
  db.exec(`
    DROP INDEX IF EXISTS idx_mentoring_attendance_student_jadwal;
  `);
};