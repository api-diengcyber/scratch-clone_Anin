"use strict";

function cleanText(value, max = 200) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, max);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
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
}

module.exports = {
  registerBranchApi
};
