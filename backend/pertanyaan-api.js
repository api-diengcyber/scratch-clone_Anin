"use strict";

// Endpoint Tanya Mentor untuk Siswa (/api/pertanyaan) dan Instruktur (/api/instruktur/pertanyaan)
const VALID_GRADES = new Set(["SD", "SMP", "SMK"]);
const VALID_STATUSES = new Set(["belum", "dijawab", "selesai"]);

function parseJsonArray(raw) {
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function toIso(value) {
  if (!value) return new Date().toISOString();
  const s = String(value);
  if (s.includes("T")) return s;
  return s.replace(" ", "T") + "Z";
}

function normalizeGrade(value, fallback = "SD") {
  const g = String(value || "").trim().toUpperCase();
  if (VALID_GRADES.has(g)) return g;
  return VALID_GRADES.has(fallback) ? fallback : "SD";
}

function normalizeTahapNo(tahapNo, tahap) {
  const direct = Number(tahapNo);
  if (Number.isSafeInteger(direct) && direct >= 1 && direct <= 99) return direct;
  const m = String(tahap || "").match(/\d+/);
  const parsed = m ? Number(m[0]) : 1;
  if (Number.isSafeInteger(parsed) && parsed >= 1 && parsed <= 99) return parsed;
  return 1;
}

function sanitizeLampiran(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const raw of list.slice(0, 5)) {
    if (!raw || typeof raw !== "object") continue;
    const url = String(raw.url || "").trim().slice(0, 500);
    if (!url) continue;
    const nama = String(raw.nama || "Lampiran").trim().slice(0, 120) || "Lampiran";
    out.push({ nama, url });
  }
  return out;
}

function sanitizeBalasan(list, defaultBy = "siswa") {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const raw of list.slice(0, 100)) {
    if (!raw || typeof raw !== "object") continue;
    const teks = String(raw.teks || "").trim().slice(0, 2000);
    if (!teks) continue;
    const by = raw.by === "instruktur" ? "instruktur" : (raw.by === "siswa" ? "siswa" : defaultBy);
    const at = raw.at ? String(raw.at).slice(0, 40) : new Date().toISOString();
    out.push({ by, teks, at });
  }
  return out;
}

function formatQuestionRow(row) {
  if (!row) return null;
  const tahapNo = Number(row.tahap_no) || 1;
  return {
    id: Number(row.id),
    studentUserId: Number(row.student_user_id),
    siswaNama: row.siswa_nama || "",
    owner: row.siswa_nama || "",
    judul: row.judul || "",
    isi: row.isi || "",
    grade: row.grade || "SD",
    tahap: row.tahap || ("Tahap " + tahapNo),
    tahapNo,
    learningPathName: row.learning_path_name || "",
    taskName: row.task_name || "",
    lampiran: parseJsonArray(row.lampiran_json),
    status: VALID_STATUSES.has(row.status) ? row.status : "belum",
    balasan: parseJsonArray(row.balasan_json),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at)
  };
}

function getInstructorScope(db, userId, role) {
  if (role === "admin") return { restricted: false, stages: [], grades: [] };
  const stages = db.prepare("SELECT grade, tahap FROM instructor_stages WHERE instructor_user_id = ?").all(userId)
    .map((r) => ({ grade: String(r.grade).toUpperCase(), tahap: Number(r.tahap) || 0 }));
  const userRow = db.prepare("SELECT allowed_grades FROM users WHERE id = ?").get(userId);
  const grades = parseJsonArray(userRow && userRow.allowed_grades).map((g) => String(g).toUpperCase()).filter((g) => VALID_GRADES.has(g));
  const restricted = stages.length > 0 || grades.length > 0;
  return { restricted, stages, grades };
}

function scopeAllows(scope, grade, tahapNo) {
  if (!scope.restricted) return true;
  const g = String(grade || "").trim().toUpperCase();
  if (!g) return false;
  const t = Number(tahapNo) || 0;
  if (scope.stages.length > 0) {
    if (t > 0) return scope.stages.some((s) => s.grade === g && (s.tahap === 0 || s.tahap === t));
    return scope.stages.some((s) => s.grade === g);
  }
  return scope.grades.includes(g);
}

function registerPertanyaanApi(app, deps) {
  const { db, auth, sendApiError, sendApiSuccess } = deps;

  // ----------------------------------------------------------
  // Siswa: GET / POST / PATCH /api/pertanyaan
  // ----------------------------------------------------------
  app.get("/api/pertanyaan", auth.requireAuth, (req, res) => {
    const rows = db.prepare(`
      SELECT * FROM mentor_questions
      WHERE student_user_id = ?
      ORDER BY updated_at DESC, id DESC
    `).all(req.userId);
    return sendApiSuccess(res, { items: rows.map(formatQuestionRow) });
  });

  app.post("/api/pertanyaan", auth.requireAuth, (req, res) => {
    const body = req.body || {};
    const judul = String(body.judul || "").trim();
    const isi = String(body.isi || "").trim();
    if (!judul || !isi) {
      return sendApiError(res, 400, "Judul dan detail pertanyaan wajib diisi.", "VALIDATION_ERROR");
    }
    if (judul.length > 200) {
      return sendApiError(res, 400, "Judul maksimal 200 karakter.", "VALIDATION_ERROR");
    }
    if (isi.length > 3000) {
      return sendApiError(res, 400, "Detail pertanyaan maksimal 3000 karakter.", "VALIDATION_ERROR");
    }

    const userRow = db.prepare("SELECT username, full_name, allowed_grades FROM users WHERE id = ?").get(req.userId);
    if (!userRow) return sendApiError(res, 404, "Akun tidak ditemukan.", "NOT_FOUND");
    const userGrades = parseJsonArray(userRow.allowed_grades).map((g) => String(g).toUpperCase());
    const grade = normalizeGrade(body.grade, userGrades[0] || "SD");
    const tahapNo = normalizeTahapNo(body.tahapNo, body.tahap);
    const tahap = "Tahap " + tahapNo;
    const learningPathName = String(body.learningPathName || "").trim().slice(0, 120);
    const taskName = String(body.taskName || "").trim().slice(0, 120);
    const lampiran = sanitizeLampiran(body.lampiran);
    const siswaNama = String(userRow.full_name || "").trim() || userRow.username;

    const info = db.prepare(`
      INSERT INTO mentor_questions (
        student_user_id, siswa_nama, judul, isi, grade, tahap, tahap_no,
        learning_path_name, task_name, lampiran_json, status, balasan_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'belum', '[]')
    `).run(
      req.userId,
      siswaNama,
      judul,
      isi,
      grade,
      tahap,
      tahapNo,
      learningPathName,
      taskName,
      JSON.stringify(lampiran)
    );

    const created = db.prepare("SELECT * FROM mentor_questions WHERE id = ?").get(Number(info.lastInsertRowid));
    return sendApiSuccess(res, { item: formatQuestionRow(created) }, "OK", 201);
  });

  app.patch("/api/pertanyaan/:id", auth.requireAuth, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
      return sendApiError(res, 400, "ID pertanyaan tidak valid.", "VALIDATION_ERROR");
    }
    const existing = db.prepare("SELECT * FROM mentor_questions WHERE id = ?").get(id);
    if (!existing) return sendApiError(res, 404, "Pertanyaan tidak ditemukan.", "NOT_FOUND");
    if (Number(existing.student_user_id) !== Number(req.userId)) {
      return sendApiError(res, 403, "Anda tidak berhak mengubah pertanyaan ini.", "FORBIDDEN");
    }

    const body = req.body || {};
    let nextStatus = existing.status;
    if (body.status !== undefined) {
      const st = String(body.status).trim();
      if (!["belum", "selesai"].includes(st)) {
        return sendApiError(res, 400, "Status tidak valid untuk siswa.", "VALIDATION_ERROR");
      }
      nextStatus = st;
    }

    let nextBalasan = parseJsonArray(existing.balasan_json);
    if (Array.isArray(body.balasan)) {
      nextBalasan = sanitizeBalasan(body.balasan, "siswa");
    } else if (typeof body.teks === "string" && body.teks.trim()) {
      nextBalasan.push({
        by: "siswa",
        teks: body.teks.trim().slice(0, 2000),
        at: new Date().toISOString()
      });
    }

    db.prepare(`
      UPDATE mentor_questions
      SET status = ?, balasan_json = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(nextStatus, JSON.stringify(nextBalasan), id);

    const updated = db.prepare("SELECT * FROM mentor_questions WHERE id = ?").get(id);
    return sendApiSuccess(res, { item: formatQuestionRow(updated) });
  });

  // ----------------------------------------------------------
  // Instruktur & Admin: GET / PATCH /api/instruktur/pertanyaan
  // ----------------------------------------------------------
  const staffGuard = [auth.requireAuth, auth.requireStaff];

  app.get("/api/instruktur/pertanyaan", staffGuard, (req, res) => {
    const scope = getInstructorScope(db, req.userId, req.role);
    const rows = db.prepare(`
      SELECT * FROM mentor_questions
      ORDER BY updated_at DESC, id DESC
    `).all();
    const items = rows
      .filter((r) => scopeAllows(scope, r.grade, r.tahap_no))
      .map(formatQuestionRow);
    return sendApiSuccess(res, { items });
  });

  app.patch("/api/instruktur/pertanyaan/:id", staffGuard, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
      return sendApiError(res, 400, "ID pertanyaan tidak valid.", "VALIDATION_ERROR");
    }
    const existing = db.prepare("SELECT * FROM mentor_questions WHERE id = ?").get(id);
    if (!existing) return sendApiError(res, 404, "Pertanyaan tidak ditemukan.", "NOT_FOUND");

    const scope = getInstructorScope(db, req.userId, req.role);
    if (!scopeAllows(scope, existing.grade, existing.tahap_no)) {
      return sendApiError(res, 403, "Pertanyaan ini berada di luar jenjang/tahap binaan Anda.", "FORBIDDEN");
    }

    const body = req.body || {};
    let nextStatus = existing.status;
    if (body.status !== undefined) {
      const st = String(body.status).trim();
      if (!VALID_STATUSES.has(st)) {
        return sendApiError(res, 400, "Status pertanyaan tidak valid.", "VALIDATION_ERROR");
      }
      nextStatus = st;
    }

    let nextBalasan = parseJsonArray(existing.balasan_json);
    let answeredBy = existing.answered_by_user_id;
    if (Array.isArray(body.balasan)) {
      nextBalasan = sanitizeBalasan(body.balasan, "instruktur");
      if (nextBalasan.some((b) => b.by === "instruktur")) answeredBy = req.userId;
    } else if (typeof body.teks === "string" && body.teks.trim()) {
      nextBalasan.push({
        by: "instruktur",
        teks: body.teks.trim().slice(0, 2000),
        at: new Date().toISOString()
      });
      if (body.status === undefined) nextStatus = "dijawab";
      answeredBy = req.userId;
    }

    db.prepare(`
      UPDATE mentor_questions
      SET status = ?, balasan_json = ?, answered_by_user_id = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(nextStatus, JSON.stringify(nextBalasan), answeredBy, id);

    const updated = db.prepare("SELECT * FROM mentor_questions WHERE id = ?").get(id);
    return sendApiSuccess(res, { item: formatQuestionRow(updated) });
  });
}

module.exports = { registerPertanyaanApi };
