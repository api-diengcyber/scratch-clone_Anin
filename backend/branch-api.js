"use strict";

const auth = require("./auth");

function cleanText(value, max = 200) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, max);
}

function normalizeEmail(value) {
  return cleanText(value, 160).toLowerCase();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function normalizeUsername(value) {
  return cleanText(value, 32).toLowerCase().replace(/[^a-z0-9_]/g, "");
}

function userSummaryDto(row) {
  return {
    id: Number(row.id),
    username: row.username,
    email: row.email || "",
    fullName: row.full_name || "",
    role: row.role,
    status: row.status,
    branchId: row.branch_id ? Number(row.branch_id) : null,
    isBranchAdmin: Boolean(row.is_branch_admin),
    createdAt: row.created_at || null
  };
}

function branchDto(row, { includeEmail = false } = {}) {
  const dto = {
    id: Number(row.id),
    namaCabang: row.nama_cabang,
    penanggungJawab: row.penanggung_jawab,
    alamat: row.alamat,
    kecamatan: row.kecamatan,
    kota: row.kota,
    provinsi: row.provinsi,
    noWa: row.no_wa,
    foto: row.foto || "",
    tampilBeranda: Boolean(row.tampil_beranda),
    status: row.status,
    createdAt: row.created_at || null
  };
  if (includeEmail) dto.email = row.email;
  return dto;
}

function registerBranchApi(app, deps) {
  const { db, sendApiSuccess, sendApiError, rateLimitMiddleware, requireAdmin, audit } = deps;
  const writeLimit = rateLimitMiddleware ? rateLimitMiddleware(10) : (req, res, next) => next();

  // Publik: daftar cabang disetujui (tanpa email)
  app.get("/api/branches", (req, res) => {
    const tampilBeranda = req.query && (req.query.tampil_beranda === "1" || req.query.tampil_beranda === "true");

    const where = ["status = 'approved'"];
    if (tampilBeranda) {
      where.push("tampil_beranda = 1");
    }

    const rows = db.prepare(`
      SELECT * FROM cabang_kka
      WHERE ${where.join(" AND ")}
      ORDER BY id DESC
    `).all();

    return sendApiSuccess(res, {
      items: rows.map((r) => branchDto(r, { includeEmail: false })),
      total: rows.length
    });
  });

  // Publik: pendaftaran cabang baru
  app.post("/api/branches", writeLimit, (req, res) => {
    const body = req.body || {};
    const namaCabang = cleanText(body.namaCabang, 160);
    const penanggungJawab = cleanText(body.penanggungJawab, 120);
    const alamat = cleanText(body.alamat, 300);
    const kecamatan = cleanText(body.kecamatan, 100);
    const kota = cleanText(body.kota, 100);
    const provinsi = cleanText(body.provinsi, 100);
    const noWa = cleanText(body.noWa, 30);
    const email = cleanText(body.email, 160).toLowerCase();
    const rawFoto = typeof body.foto === "string" ? body.foto.trim() : "";
    let foto = "";
    if (rawFoto) {
      const isDataImg = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(rawFoto);
      const isSafeUrl = /^(\/|https?:\/\/)/i.test(rawFoto) && !/[\r\n]/.test(rawFoto);
      if (!isDataImg && !isSafeUrl) {
        return sendApiError(res, 400, "Format foto harus JPG/PNG/WEBP atau URL yang valid.", "VALIDATION_ERROR");
      }
      if (rawFoto.length > 3_000_000) {
        return sendApiError(res, 400, "Ukuran foto terlalu besar (maksimal ~2 MB).", "VALIDATION_ERROR");
      }
      foto = rawFoto;
    }
    const setujuPernyataan = body.setujuPernyataan === true || body.setujuPernyataan === 1 || body.setujuPernyataan === "true";

    if (!namaCabang || !penanggungJawab || !alamat || !kecamatan || !kota || !provinsi || !noWa || !email) {
      return sendApiError(res, 400, "Semua field wajib cabang harus diisi.", "VALIDATION_ERROR");
    }
    if (!isValidEmail(email)) {
      return sendApiError(res, 400, "Format email tidak valid.", "VALIDATION_ERROR");
    }
    if (!setujuPernyataan) {
      return sendApiError(res, 400, "Persetujuan pernyataan wajib dicentang.", "VALIDATION_ERROR");
    }

    const info = db.prepare(`
      INSERT INTO cabang_kka
        (nama_cabang, penanggung_jawab, alamat, kecamatan, kota, provinsi, no_wa, email, foto, setuju_pernyataan, tampil_beranda, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 'pending')
    `).run(namaCabang, penanggungJawab, alamat, kecamatan, kota, provinsi, noWa, email, foto);

    const row = db.prepare("SELECT * FROM cabang_kka WHERE id = ?").get(Number(info.lastInsertRowid));
    return sendApiSuccess(res, {
      data: branchDto(row, { includeEmail: true })
    }, "Pengajuan cabang berhasil dikirim.", 201);
  });

  // Admin: daftar semua cabang
  app.get("/api/admin/branches", requireAdmin, (req, res) => {
    const statusFilter = cleanText(req.query && req.query.status, 20);
    const where = statusFilter ? "WHERE status = ?" : "";
    const params = statusFilter ? [statusFilter] : [];
    const rows = db.prepare(`SELECT * FROM cabang_kka ${where} ORDER BY id DESC`).all(...params);
    return sendApiSuccess(res, {
      items: rows.map((r) => branchDto(r, { includeEmail: true })),
      total: rows.length
    });
  });

  // Admin: ubah status cabang (approved / rejected) + opsional tampilBeranda
  app.patch("/api/admin/branches/:id/status", requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return sendApiError(res, 400, "ID cabang tidak valid.", "VALIDATION_ERROR");
    }
    const body = req.body || {};
    const status = cleanText(body.status, 20);
    if (!["approved", "rejected"].includes(status)) {
      return sendApiError(res, 400, "status harus 'approved' atau 'rejected'.", "VALIDATION_ERROR");
    }

    const current = db.prepare("SELECT * FROM cabang_kka WHERE id = ?").get(id);
    if (!current) return sendApiError(res, 404, "Cabang tidak ditemukan.", "NOT_FOUND");

    const tampilBeranda = status === "approved"
      ? (body.tampilBeranda !== undefined ? (body.tampilBeranda ? 1 : 0) : current.tampil_beranda)
      : 0;

    db.prepare(`
      UPDATE cabang_kka
      SET status = ?, tampil_beranda = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(status, tampilBeranda, id);

    if (audit) audit(req, "branch.status", "cabang_kka", id, { status, tampilBeranda: Boolean(tampilBeranda) });
    const updated = db.prepare("SELECT * FROM cabang_kka WHERE id = ?").get(id);
    return sendApiSuccess(res, { data: branchDto(updated, { includeEmail: true }) });
  });

  // Admin Pusat: buat akun pengelola cabang (admin cabang)
  app.post("/api/admin/branches/:id/admins", requireAdmin, (req, res) => {
    const branchId = Number(req.params.id);
    if (!Number.isSafeInteger(branchId) || branchId <= 0) {
      return sendApiError(res, 400, "ID cabang tidak valid.", "VALIDATION_ERROR");
    }
    const branch = db.prepare("SELECT * FROM cabang_kka WHERE id = ?").get(branchId);
    if (!branch) return sendApiError(res, 404, "Cabang tidak ditemukan.", "NOT_FOUND");

    const body = req.body || {};
    const username = normalizeUsername(body.username);
    const email = normalizeEmail(body.email);
    const fullName = cleanText(body.fullName, 120);
    const phone = cleanText(body.phone, 30);
    const password = body.password;

    if (!username || username.length < 3) {
      return sendApiError(res, 400, "Username minimal 3 karakter (huruf/angka/underscore).", "VALIDATION_ERROR");
    }
    if (!email || !isValidEmail(email)) {
      return sendApiError(res, 400, "Email valid wajib diisi.", "VALIDATION_ERROR");
    }
    if (typeof password !== "string" || password.length < 6) {
      return sendApiError(res, 400, "Password minimal 6 karakter.", "VALIDATION_ERROR");
    }
    if (db.prepare("SELECT 1 FROM users WHERE username = ?").get(username)) {
      return sendApiError(res, 409, "Username sudah digunakan.", "USERNAME_EXISTS");
    }
    if (db.prepare("SELECT 1 FROM users WHERE email = ? COLLATE NOCASE AND email <> ''").get(email)) {
      return sendApiError(res, 409, "Email sudah terdaftar.", "EMAIL_EXISTS");
    }

    const { salt, hash } = auth.hashPassword(password);
    const info = db.prepare(`
      INSERT INTO users
        (username, email, password_hash, password_salt, full_name, phone, role, status, branch_id, is_branch_admin)
      VALUES (?, ?, ?, ?, ?, ?, 'instruktur', 'active', ?, 1)
    `).run(username, email, hash, salt, fullName || username, phone, branchId);

    const created = db.prepare("SELECT * FROM users WHERE id = ?").get(Number(info.lastInsertRowid));
    if (audit) audit(req, "branch_admin.create", "user", created.id, { branchId, username });
    return sendApiSuccess(res, {
      data: Object.assign(userSummaryDto(created), {
        branchId,
        branchName: branch.nama_cabang
      })
    }, "Akun admin cabang berhasil dibuat.", 201);
  });

  // ============================================================
  // PORTAL ADMIN CABANG: /api/branch-admin/*
  // Admin cabang hanya mengakses data milik cabangnya sendiri.
  // Admin pusat dapat menentukan cabang lewat query ?branchId=.
  // ============================================================

  function resolveBranchId(req, res) {
    if (req.role === "admin") {
      const requested = Number(req.query && req.query.branchId);
      if (!Number.isSafeInteger(requested) || requested <= 0) {
        sendApiError(res, 400, "Parameter branchId wajib diisi untuk admin pusat.", "BRANCH_REQUIRED");
        return null;
      }
      const branch = db.prepare("SELECT id FROM cabang_kka WHERE id = ?").get(requested);
      if (!branch) {
        sendApiError(res, 404, "Cabang tidak ditemukan.", "NOT_FOUND");
        return null;
      }
      return requested;
    }
    if (!req.branchId) {
      sendApiError(res, 403, "Akun tidak terikat ke cabang mana pun.", "BRANCH_REQUIRED");
      return null;
    }
    return Number(req.branchId);
  }

  const branchAdminGuard = [auth.requireAuth, auth.requireBranchAdmin];

  app.get("/api/branch-admin/me", branchAdminGuard, (req, res) => {
    const branchId = resolveBranchId(req, res);
    if (!branchId) return;
    const branch = db.prepare("SELECT * FROM cabang_kka WHERE id = ?").get(branchId);
    if (!branch) return sendApiError(res, 404, "Cabang tidak ditemukan.", "NOT_FOUND");

    const counts = db.prepare(`
      SELECT
        COALESCE(SUM(CASE WHEN role = 'student' AND status <> 'deleted' THEN 1 ELSE 0 END), 0) AS students,
        COALESCE(SUM(CASE WHEN role = 'instruktur' AND status <> 'deleted' THEN 1 ELSE 0 END), 0) AS instructors
      FROM users WHERE branch_id = ?
    `).get(branchId);

    return sendApiSuccess(res, {
      data: Object.assign(branchDto(branch, { includeEmail: true }), {
        studentCount: Number(counts.students || 0),
        instructorCount: Number(counts.instructors || 0)
      })
    });
  });

  // Daftar siswa cabang
  app.get("/api/branch-admin/students", branchAdminGuard, (req, res) => {
    const branchId = resolveBranchId(req, res);
    if (!branchId) return;
    const rows = db.prepare(`
      SELECT * FROM users
      WHERE branch_id = ? AND role = 'student' AND status <> 'deleted'
      ORDER BY id DESC
    `).all(branchId);

    const completedMap = new Map();
    if (rows.length) {
      const ids = rows.map((r) => Number(r.id));
      const placeholders = ids.map(() => "?").join(",");
      const counts = db.prepare(`
        SELECT user_id, COUNT(*) AS n
        FROM progress
        WHERE completed = 1 AND user_id IN (${placeholders})
        GROUP BY user_id
      `).all(...ids);
      for (const c of counts) completedMap.set(Number(c.user_id), Number(c.n || 0));
    }

    const items = rows.map((r) =>
      Object.assign(userSummaryDto(r), { tasksCompleted: completedMap.get(Number(r.id)) || 0 })
    );
    return sendApiSuccess(res, { items, total: items.length });
  });

  // Tambah siswa baru atau tautkan siswa lama ke cabang
  app.post("/api/branch-admin/students", branchAdminGuard, writeLimit, (req, res) => {
    const branchId = resolveBranchId(req, res);
    if (!branchId) return;
    const body = req.body || {};

    if (body.userId !== undefined) {
      const userId = Number(body.userId);
      if (!Number.isSafeInteger(userId) || userId <= 0) {
        return sendApiError(res, 400, "ID user tidak valid.", "VALIDATION_ERROR");
      }
      const user = db.prepare("SELECT * FROM users WHERE id = ? AND role = 'student' AND status <> 'deleted'").get(userId);
      if (!user) return sendApiError(res, 404, "Siswa tidak ditemukan.", "NOT_FOUND");
      if (user.branch_id && Number(user.branch_id) !== branchId) {
        return sendApiError(res, 409, "Siswa sudah terikat ke cabang lain.", "ALREADY_IN_BRANCH");
      }
      db.prepare("UPDATE users SET branch_id = ? WHERE id = ?").run(branchId, userId);
      const updated = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
      if (audit) audit(req, "branch_student.link", "user", userId, { branchId });
      return sendApiSuccess(res, { data: userSummaryDto(updated) }, "Siswa berhasil ditautkan ke cabang.");
    }

    const username = normalizeUsername(body.username);
    const email = normalizeEmail(body.email);
    const fullName = cleanText(body.fullName, 120);
    const password = body.password;

    if (!username || username.length < 3) {
      return sendApiError(res, 400, "Username minimal 3 karakter (huruf/angka/underscore).", "VALIDATION_ERROR");
    }
    if (email && !isValidEmail(email)) {
      return sendApiError(res, 400, "Format email tidak valid.", "VALIDATION_ERROR");
    }
    if (typeof password !== "string" || password.length < 6) {
      return sendApiError(res, 400, "Password minimal 6 karakter.", "VALIDATION_ERROR");
    }
    if (db.prepare("SELECT 1 FROM users WHERE username = ?").get(username)) {
      return sendApiError(res, 409, "Username sudah digunakan.", "USERNAME_EXISTS");
    }
    if (email && db.prepare("SELECT 1 FROM users WHERE email = ? COLLATE NOCASE AND email <> ''").get(email)) {
      return sendApiError(res, 409, "Email sudah terdaftar.", "EMAIL_EXISTS");
    }

    const { salt, hash } = auth.hashPassword(password);
    const info = db.prepare(`
      INSERT INTO users
        (username, email, password_hash, password_salt, full_name, role, status, branch_id, is_branch_admin)
      VALUES (?, ?, ?, ?, ?, 'student', 'active', ?, 0)
    `).run(username, email || null, hash, salt, fullName || username, branchId);

    const created = db.prepare("SELECT * FROM users WHERE id = ?").get(Number(info.lastInsertRowid));
    if (audit) audit(req, "branch_student.create", "user", created.id, { branchId, username });
    return sendApiSuccess(res, { data: userSummaryDto(created) }, "Siswa cabang berhasil ditambahkan.", 201);
  });

  // Daftar instruktur cabang
  app.get("/api/branch-admin/instructors", branchAdminGuard, (req, res) => {
    const branchId = resolveBranchId(req, res);
    if (!branchId) return;
    const rows = db.prepare(`
      SELECT * FROM users
      WHERE branch_id = ? AND role = 'instruktur' AND status <> 'deleted'
      ORDER BY id DESC
    `).all(branchId);
    const items = rows.map(userSummaryDto);
    return sendApiSuccess(res, { items, total: items.length });
  });

  // Tambah instruktur baru atau tautkan instruktur lama ke cabang
  app.post("/api/branch-admin/instructors", branchAdminGuard, writeLimit, (req, res) => {
    const branchId = resolveBranchId(req, res);
    if (!branchId) return;
    const body = req.body || {};

    if (body.userId !== undefined) {
      const userId = Number(body.userId);
      if (!Number.isSafeInteger(userId) || userId <= 0) {
        return sendApiError(res, 400, "ID user tidak valid.", "VALIDATION_ERROR");
      }
      const user = db.prepare("SELECT * FROM users WHERE id = ? AND role = 'instruktur' AND status <> 'deleted'").get(userId);
      if (!user) return sendApiError(res, 404, "Instruktur tidak ditemukan.", "NOT_FOUND");
      if (user.branch_id && Number(user.branch_id) !== branchId) {
        return sendApiError(res, 409, "Instruktur sudah terikat ke cabang lain.", "ALREADY_IN_BRANCH");
      }
      db.prepare("UPDATE users SET branch_id = ? WHERE id = ?").run(branchId, userId);
      const updated = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
      if (audit) audit(req, "branch_instructor.link", "user", userId, { branchId });
      return sendApiSuccess(res, { data: userSummaryDto(updated) }, "Instruktur berhasil ditautkan ke cabang.");
    }

    const username = normalizeUsername(body.username);
    const email = normalizeEmail(body.email);
    const fullName = cleanText(body.fullName, 120);
    const password = body.password;

    if (!username || username.length < 3) {
      return sendApiError(res, 400, "Username minimal 3 karakter (huruf/angka/underscore).", "VALIDATION_ERROR");
    }
    if (email && !isValidEmail(email)) {
      return sendApiError(res, 400, "Format email tidak valid.", "VALIDATION_ERROR");
    }
    if (typeof password !== "string" || password.length < 6) {
      return sendApiError(res, 400, "Password minimal 6 karakter.", "VALIDATION_ERROR");
    }
    if (db.prepare("SELECT 1 FROM users WHERE username = ?").get(username)) {
      return sendApiError(res, 409, "Username sudah digunakan.", "USERNAME_EXISTS");
    }
    if (email && db.prepare("SELECT 1 FROM users WHERE email = ? COLLATE NOCASE AND email <> ''").get(email)) {
      return sendApiError(res, 409, "Email sudah terdaftar.", "EMAIL_EXISTS");
    }

    const { salt, hash } = auth.hashPassword(password);
    const info = db.prepare(`
      INSERT INTO users
        (username, email, password_hash, password_salt, full_name, role, status, branch_id, is_branch_admin)
      VALUES (?, ?, ?, ?, ?, 'instruktur', 'active', ?, ?)
    `).run(username, email || null, hash, salt, fullName || username, branchId, body.isBranchAdmin ? 1 : 0);

    const created = db.prepare("SELECT * FROM users WHERE id = ?").get(Number(info.lastInsertRowid));
    if (audit) audit(req, "branch_instructor.create", "user", created.id, { branchId, username });
    return sendApiSuccess(res, { data: userSummaryDto(created) }, "Instruktur cabang berhasil ditambahkan.", 201);
  });

  // Daftar sertifikat siswa cabang
  app.get("/api/branch-admin/certificates", branchAdminGuard, (req, res) => {
    const branchId = resolveBranchId(req, res);
    if (!branchId) return;
    const rows = db.prepare(`
      SELECT g.*, u.username, u.branch_id AS current_branch_id
      FROM student_graduations g
      JOIN users u ON u.id = g.student_user_id
      WHERE (u.branch_id = ? OR g.branch_id = ?)
      ORDER BY g.id DESC
    `).all(branchId, branchId);
    const items = rows.map((g) => ({
      id: Number(g.id),
      studentUserId: Number(g.student_user_id),
      studentName: g.student_name_snapshot || g.username || "Siswa",
      username: g.username,
      grade: g.grade,
      learningPathKey: g.learning_path_key,
      learningPathName: g.learning_path_name,
      certificateNumber: g.certificate_number,
      finalScore: Number(g.final_score || 0),
      graduatedAt: g.graduated_at || null,
      branchId: g.branch_id ? Number(g.branch_id) : null,
      branchName: g.branch_name || ""
    }));
    return sendApiSuccess(res, { items, total: items.length });
  });
}

module.exports = {
  registerBranchApi
};
