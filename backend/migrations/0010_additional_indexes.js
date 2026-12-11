"use strict";

module.exports.up = (db) => {
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_instructor_students_instructor_student
      ON instructor_students(instructor_user_id, student_user_id);
    CREATE INDEX IF NOT EXISTS idx_progress_user_completed
      ON progress(user_id, completed);
  `);
};

module.exports.down = (db) => {
  db.exec(`
    DROP INDEX IF EXISTS idx_instructor_students_instructor_student;
    DROP INDEX IF EXISTS idx_progress_user_completed;
  `);
};