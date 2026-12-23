"use strict";

// Indeks tambahan untuk mempercepat query daftar siswa instruktur, ujian, dan filter user.
module.exports.up = (db) => {
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_instruktur_task_sub_student_status
      ON instruktur_task_submissions(student_user_id, status);
    CREATE INDEX IF NOT EXISTS idx_instruktur_exam_results_exam
      ON instruktur_exam_results(exam_id, id);
    CREATE INDEX IF NOT EXISTS idx_tasks_grade_module_project
      ON tasks(grade, module_id, is_project);
    CREATE INDEX IF NOT EXISTS idx_users_role_status
      ON users(role, status);
  `);
};

module.exports.down = (db) => {
  db.exec(`
    DROP INDEX IF EXISTS idx_instruktur_task_sub_student_status;
    DROP INDEX IF EXISTS idx_instruktur_exam_results_exam;
    DROP INDEX IF EXISTS idx_tasks_grade_module_project;
    DROP INDEX IF EXISTS idx_users_role_status;
  `);
};
