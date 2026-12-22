"use strict";

const learning = require("./learning-service");

function registerLearningApi(app, deps) {
  const { db, auth, sendApiError, sendApiSuccess } = deps;

  function requireStudent(req, res, next) {
    if (req.role !== "student") {
      return sendApiError(res, 403, "Endpoint ini khusus akun siswa.", "STUDENT_REQUIRED");
    }
    next();
  }

  app.get("/api/learning/analytics", auth.requireAuth, requireStudent, (req, res) => {
    try {
      const analytics = learning.buildLearningAnalytics(db, req.userId);
      if (!analytics) return sendApiError(res, 404, "Data siswa tidak ditemukan.", "STUDENT_NOT_FOUND");
      return sendApiSuccess(res, { analytics });
    } catch (error) {
      console.error("Gagal membuat learning analytics:", error);
      return sendApiError(res, 500, "Gagal mengambil analisis belajar.", "INTERNAL_ERROR");
    }
  });

  app.get("/api/achievements", auth.requireAuth, requireStudent, (req, res) => {
    try {
      const analytics = learning.buildLearningAnalytics(db, req.userId);
      if (!analytics) return sendApiError(res, 404, "Data siswa tidak ditemukan.", "STUDENT_NOT_FOUND");
      const achievements = analytics.achievements;
      return sendApiSuccess(res, {
        achievements,
        total: achievements.length,
        earned: achievements.filter((item) => item.earned).length
      });
    } catch (error) {
      console.error("Gagal mengambil achievement:", error);
      return sendApiError(res, 500, "Gagal mengambil achievement.", "INTERNAL_ERROR");
    }
  });

  app.get("/api/mentor-note", auth.requireAuth, requireStudent, (req, res) => {
    try {
      return sendApiSuccess(res, { item: learning.getMentorNote(db, req.userId) });
    } catch (error) {
      console.error("Gagal mengambil pesan mentor:", error);
      return sendApiError(res, 500, "Gagal mengambil pesan mentor.", "INTERNAL_ERROR");
    }
  });

  // Halaman "Laporan Saya" memakai endpoint ini untuk menyimpan pesan dari
  // mentor ke siswa yang sedang login. Aturan validasi sama dengan endpoint
  // admin: teks wajib, maksimal 400 karakter, string kosong menghapus pesan.
  app.put("/api/mentor-note", auth.requireAuth, requireStudent, (req, res) => {
    const raw = req.body && req.body.note;
    if (typeof raw !== "string") {
      return sendApiError(res, 400, "note wajib berupa teks.", "VALIDATION_ERROR");
    }
    const note = raw.replace(/\r\n?/g, "\n").trim();
    const length = Array.from(note).length;
    if (length > 400) {
      return sendApiError(res, 400, "Pesan mentor maksimal 400 karakter.", "VALIDATION_ERROR", { maxLength: 400 });
    }

    try {
      if (!note) {
        db.prepare("DELETE FROM student_mentor_notes WHERE student_user_id = ?").run(req.userId);
        return sendApiSuccess(res, { item: null }, "Pesan mentor dihapus.");
      }
      db.prepare(`
        INSERT INTO student_mentor_notes (student_user_id, note, author_user_id)
        VALUES (?, ?, ?)
        ON CONFLICT(student_user_id) DO UPDATE SET
          note = excluded.note,
          author_user_id = excluded.author_user_id,
          updated_at = CURRENT_TIMESTAMP
      `).run(req.userId, note, req.userId);
      return sendApiSuccess(res, { item: learning.getMentorNote(db, req.userId) }, "Pesan mentor tersimpan.");
    } catch (error) {
      console.error("Gagal menyimpan pesan mentor:", error);
      return sendApiError(res, 500, "Gagal menyimpan pesan mentor.", "INTERNAL_ERROR");
    }
  });
}

module.exports = { registerLearningApi };
