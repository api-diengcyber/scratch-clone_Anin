"use strict";

const crypto = require("crypto");
const auth = require("./auth");

const COMMISSION_PER_STUDENT = 50000;
const MIN_CONVERTED_TO_WITHDRAW = 2;
const MIN_WITHDRAW_AMOUNT = COMMISSION_PER_STUDENT * MIN_CONVERTED_TO_WITHDRAW; // 100000
const AFFILIATE_SESSION_DAYS = 30;

function sha256(text) {
  return crypto.createHash("sha256").update(String(text)).digest("hex");
}

function cleanText(value, max = 160) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, max);
}

function normalizeEmail(value) {
  return cleanText(value, 160).toLowerCase();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function normalizeReferralCode(value) {
  return cleanText(value, 32).toUpperCase().replace(/[^A-Z0-9_-]/g, "");
}

function generateReferralCode(db, seed = "KKA") {
  const base = String(seed || "KKA").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6) || "KKA";
  for (let i = 0; i < 20; i++) {
    const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
    const code = `${base}-${suffix}`;
    const exists = db.prepare("SELECT 1 FROM affiliates WHERE referral_code = ?").get(code);
    if (!exists) return code;
  }
  return `KKA-${Date.now().toString(36).toUpperCase()}`;
}

function createAffiliateSession(db, affiliateId) {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + AFFILIATE_SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString();
  db.prepare(`
    INSERT INTO affiliate_sessions (token_hash, affiliate_id, expires_at)
    VALUES (?, ?, ?)
  `).run(sha256(token), affiliateId, expiresAt);
  return token;
}

function getAffiliateSummary(db, affiliateId) {
  const stats = db.prepare(`
    SELECT
      COUNT(*) AS total_registered,
      COALESCE(SUM(CASE WHEN status = 'converted' THEN 1 ELSE 0 END), 0) AS total_converted,
      COALESCE(SUM(CASE WHEN status = 'converted' THEN commission_amount ELSE 0 END), 0) AS total_commission
    FROM referrals
    WHERE affiliate_id = ?
  `).get(affiliateId);

  const wd = db.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN status IN ('pending', 'approved', 'paid') THEN amount ELSE 0 END), 0) AS total_reserved,
      COALESCE(SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END), 0) AS total_paid
    FROM affiliate_withdrawals
    WHERE affiliate_id = ?
  `).get(affiliateId);

  const totalRegistered = Number(stats ? stats.total_registered : 0);
  const totalConverted = Number(stats ? stats.total_converted : 0);
  const totalCommission = Number(stats ? stats.total_commission : 0);
  const totalReserved = Number(wd ? wd.total_reserved : 0);
  const totalPaid = Number(wd ? wd.total_paid : 0);
  const availableBalance = Math.max(0, totalCommission - totalReserved);
  const canWithdraw = totalConverted >= MIN_CONVERTED_TO_WITHDRAW && availableBalance >= MIN_WITHDRAW_AMOUNT;

  return {
    totalRegistered,
    totalConverted,
    totalCommission,
    totalWithdrawn: totalPaid,
    pendingWithdrawal: Math.max(0, totalReserved - totalPaid),
    availableBalance,
    canWithdraw,
    commissionPerStudent: COMMISSION_PER_STUDENT,
    minConvertedToWithdraw: MIN_CONVERTED_TO_WITHDRAW,
    minWithdrawAmount: MIN_WITHDRAW_AMOUNT
  };
}

function listAffiliateStudents(db, affiliateId, { mask = false } = {}) {
  const rows = db.prepare(`
    SELECT r.student_user_id, r.status, r.commission_status, r.commission_amount, r.created_at,
           r.converted_at, r.commission_paid_at,
           u.full_name AS student_name, u.username AS student_username
    FROM referrals r
    JOIN users u ON u.id = r.student_user_id
    WHERE r.affiliate_id = ?
    ORDER BY r.id DESC
  `).all(affiliateId);

  return rows.map((r) => {
    const converted = r.status === "converted";
    const rawName = r.student_name || r.student_username || "Siswa";
    return {
      id: Number(r.student_user_id),
      nama: mask ? maskStudentName(rawName) : rawName,
      tanggalDaftar: String(r.created_at || "").slice(0, 10),
      statusBayar: converted ? "paid" : "unpaid",
      komisiStatus: converted
        ? (r.commission_status === "paid" ? "paid" : "pending")
        : "unpaid",
      komisiNominal: Number(r.commission_amount || COMMISSION_PER_STUDENT),
      convertedAt: r.converted_at || null,
      komisiDibayarPada: r.commission_paid_at || null
    };
  });
}

function affiliateDto(row) {
  return {
    id: Number(row.id),
    username: row.username,
    email: row.email,
    fullName: row.full_name || "",
    nama: row.full_name || "",
    phone: row.phone || "",
    noWa: row.phone || "",
    kategori: row.kategori || "Umum",
    kota: row.kota || "",
    rekening: row.rekening || "",
    referralCode: row.referral_code,
    kode: row.referral_code,
    bankName: row.bank_name || "",
    bankAccount: row.bank_account || "",
    bankHolder: row.bank_holder || "",
    status: row.status,
    approvalStatus: row.approval_status || "approved",
    rejectReason: row.reject_reason || "",
    profileCompleted: Boolean(row.profile_completed),
    totalKlik: Number(row.total_klik || 0),
    createdAt: row.created_at || null
  };
}

function maskStudentName(name) {
  return String(name || "Siswa")
    .trim()
    .split(/\s+/)
    .map((w) => (w ? w[0] + "***" : ""))
    .join(" ");
}

// Catat referral saat siswa baru mendaftar (opsional jika referralCode diisi).
// Tidak melempar error agar registrasi siswa tetap berjalan meski kode salah.
function recordReferralForStudent(db, studentUserId, rawCode) {
  const code = normalizeReferralCode(rawCode);
  if (!code || !studentUserId) return { recorded: false, reason: "EMPTY" };

  const affiliate = db.prepare(`
    SELECT id, referral_code, status FROM affiliates WHERE referral_code = ?
  `).get(code);
  if (!affiliate || affiliate.status !== "active") {
    return { recorded: false, reason: "INVALID_CODE" };
  }

  const student = db.prepare("SELECT id, role FROM users WHERE id = ?").get(studentUserId);
  if (!student || (student.role && student.role !== "student")) {
    return { recorded: false, reason: "NOT_STUDENT" };
  }

  const existing = db.prepare("SELECT id FROM referrals WHERE student_user_id = ?").get(studentUserId);
  if (existing) return { recorded: false, reason: "ALREADY_REFERRED" };

  const info = db.prepare(`
    INSERT INTO referrals (affiliate_id, student_user_id, referral_code, status, commission_amount)
    VALUES (?, ?, ?, 'registered', ?)
  `).run(affiliate.id, studentUserId, affiliate.referral_code, COMMISSION_PER_STUDENT);

  return {
    recorded: true,
    referralId: Number(info.lastInsertRowid),
    affiliateId: Number(affiliate.id),
    referralCode: affiliate.referral_code
  };
}

// Konversi referral menjadi 'converted' saat pembayaran pertama siswa lunas (paid).
function convertReferralOnPayment(db, studentUserId, paymentId) {
  if (!studentUserId) return { converted: false };
  const row = db.prepare(`
    SELECT id, affiliate_id, status, commission_amount
    FROM referrals
    WHERE student_user_id = ?
  `).get(studentUserId);
  if (!row || row.status !== "registered") return { converted: false };

  const info = db.prepare(`
    UPDATE referrals
    SET status = 'converted',
        subscription_payment_id = COALESCE(subscription_payment_id, ?),
        converted_at = CURRENT_TIMESTAMP
    WHERE id = ? AND status = 'registered'
  `).run(paymentId || null, row.id);

  return {
    converted: info.changes > 0,
    referralId: Number(row.id),
    affiliateId: Number(row.affiliate_id),
    commissionAmount: Number(row.commission_amount)
  };
}

function registerAffiliateApi(app, deps) {
  const { db, sendApiSuccess, sendApiError, rateLimitMiddleware, audit, requireAdmin } = deps;
  const authLimit = rateLimitMiddleware ? rateLimitMiddleware(10) : (req, res, next) => next();

  function requireAffiliate(req, res, next) {
    const header = req.headers.authorization || "";
    const match = /^Bearer\s+(.+)$/i.exec(header);
    const token = match ? match[1].trim() : null;
    if (!token) return sendApiError(res, 401, "Token affiliator wajib diisi.", "AFFILIATE_UNAUTHORIZED");

    const session = db.prepare(`
      SELECT s.affiliate_id, s.expires_at, a.*
      FROM affiliate_sessions s
      JOIN affiliates a ON a.id = s.affiliate_id
      WHERE s.token_hash = ?
    `).get(sha256(token));

    if (!session || !session.expires_at || new Date(session.expires_at) < new Date()) {
      return sendApiError(res, 401, "Sesi affiliator tidak valid atau kedaluwarsa.", "AFFILIATE_UNAUTHORIZED");
    }
    if (session.status !== "active") {
      return sendApiError(res, 403, "Akun affiliator sedang dinonaktifkan.", "AFFILIATE_SUSPENDED");
    }
    req.affiliate = session;
    req.affiliateId = Number(session.affiliate_id);
    req.affiliateToken = token;
    next();
  }

  // Cek validitas kode referral (publik, dipakai di form daftar siswa)
  app.get("/api/affiliate/validate/:code", (req, res) => {
    const code = normalizeReferralCode(req.params.code);
    if (!code) return sendApiError(res, 400, "Kode referral tidak valid.", "VALIDATION_ERROR");
    const row = db.prepare(`
      SELECT referral_code, full_name, status FROM affiliates WHERE referral_code = ?
    `).get(code);
    if (!row || row.status !== "active") {
      return sendApiError(res, 404, "Kode referral tidak ditemukan atau tidak aktif.", "NOT_FOUND");
    }
    return sendApiSuccess(res, {
      valid: true,
      referralCode: row.referral_code,
      affiliateName: row.full_name || "Mitra Affiliator"
    });
  });

  // Daftar akun affiliator baru
  app.post("/api/affiliate/register", authLimit, (req, res) => {
    const body = req.body || {};
    const email = normalizeEmail(body.email);
    const fullName = cleanText(body.fullName, 100);
    const phone = cleanText(body.phone, 30);
    const password = body.password;
    let username = cleanText(body.username, 32).toLowerCase().replace(/[^a-z0-9_]/g, "");

    if (!email || !isValidEmail(email)) {
      return sendApiError(res, 400, "Email valid wajib diisi.", "VALIDATION_ERROR");
    }
    if (typeof password !== "string" || password.length < 8) {
      return sendApiError(res, 400, "Password minimal 8 karakter.", "VALIDATION_ERROR");
    }

    // Aturan bisnis: user yang sudah menjadi siswa tidak bisa mendaftar sebagai affiliator
    const existingStudent = db.prepare(`
      SELECT id, role, status FROM users WHERE email = ? COLLATE NOCASE AND status <> 'deleted'
    `).get(email);
    if (existingStudent && (existingStudent.role || "student") === "student") {
      return sendApiError(res, 403, "Akun yang sudah terdaftar sebagai siswa tidak dapat menjadi affiliator.", "STUDENT_CANNOT_BE_AFFILIATE");
    }

    const dupEmail = db.prepare("SELECT 1 FROM affiliates WHERE email = ? COLLATE NOCASE").get(email);
    if (dupEmail) return sendApiError(res, 409, "Email affiliator sudah terdaftar.", "EMAIL_EXISTS");

    if (!username) {
      const base = email.split("@")[0].replace(/[^a-z0-9]/g, "").slice(0, 20) || "aff";
      username = base;
      let n = 1;
      while (db.prepare("SELECT 1 FROM affiliates WHERE username = ?").get(username)) {
        username = `${base}${n++}`;
      }
    } else if (db.prepare("SELECT 1 FROM affiliates WHERE username = ?").get(username)) {
      return sendApiError(res, 409, "Username affiliator sudah digunakan.", "USERNAME_EXISTS");
    }

    let referralCode = normalizeReferralCode(body.referralCode);
    if (referralCode) {
      if (referralCode.length < 4) {
        return sendApiError(res, 400, "Kode referral minimal 4 karakter.", "VALIDATION_ERROR");
      }
      if (db.prepare("SELECT 1 FROM affiliates WHERE referral_code = ?").get(referralCode)) {
        return sendApiError(res, 409, "Kode referral sudah digunakan.", "REFERRAL_CODE_EXISTS");
      }
    } else {
      referralCode = generateReferralCode(db, username);
    }

    const bankName = cleanText(body.bankName, 80);
    const bankAccount = cleanText(body.bankAccount, 60);
    const bankHolder = cleanText(body.bankHolder, 100);
    const { salt, hash } = auth.hashPassword(password);

    const info = db.prepare(`
      INSERT INTO affiliates (username, email, password_hash, password_salt, full_name, phone, referral_code, bank_name, bank_account, bank_holder)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(username, email, hash, salt, fullName, phone, referralCode, bankName, bankAccount, bankHolder);

    const affiliateId = Number(info.lastInsertRowid);
    const token = createAffiliateSession(db, affiliateId);
    const row = db.prepare("SELECT * FROM affiliates WHERE id = ?").get(affiliateId);

    return sendApiSuccess(res, {
      token,
      affiliate: affiliateDto(row),
      summary: getAffiliateSummary(db, affiliateId)
    }, "Pendaftaran affiliator berhasil.", 201);
  });

  // Login affiliator
  app.post("/api/affiliate/login", authLimit, (req, res) => {
    const body = req.body || {};
    const identifier = cleanText(body.email || body.username, 160);
    const password = body.password;
    if (!identifier || typeof password !== "string") {
      return sendApiError(res, 400, "Email/username dan password wajib diisi.", "VALIDATION_ERROR");
    }

    const row = db.prepare(`
      SELECT * FROM affiliates
      WHERE email = ? COLLATE NOCASE OR username = ? COLLATE NOCASE
    `).get(identifier, identifier);

    if (!row || !auth.verifyPassword(password, row.password_salt, row.password_hash)) {
      return sendApiError(res, 401, "Email/username atau password salah.", "INVALID_CREDENTIALS");
    }
    if (row.status !== "active") {
      return sendApiError(res, 403, "Akun affiliator sedang dinonaktifkan.", "AFFILIATE_SUSPENDED");
    }

    const token = createAffiliateSession(db, row.id);
    return sendApiSuccess(res, {
      token,
      affiliate: affiliateDto(row),
      summary: getAffiliateSummary(db, row.id)
    }, "Login affiliator berhasil.");
  });

  app.post("/api/affiliate/logout", requireAffiliate, (req, res) => {
    db.prepare("DELETE FROM affiliate_sessions WHERE token_hash = ?").run(sha256(req.affiliateToken));
    return sendApiSuccess(res, {}, "Logout affiliator berhasil.");
  });

  // Profil & ringkasan tracker affiliator
  app.get("/api/affiliate/me", requireAffiliate, (req, res) => {
    return sendApiSuccess(res, {
      affiliate: affiliateDto(req.affiliate),
      summary: getAffiliateSummary(db, req.affiliateId)
    });
  });

  app.put("/api/affiliate/bank", requireAffiliate, (req, res) => {
    const body = req.body || {};
    const bankName = cleanText(body.bankName, 80);
    const bankAccount = cleanText(body.bankAccount, 60);
    const bankHolder = cleanText(body.bankHolder, 100);
    if (!bankName || !bankAccount || !bankHolder) {
      return sendApiError(res, 400, "bankName, bankAccount, dan bankHolder wajib diisi.", "VALIDATION_ERROR");
    }
    db.prepare(`
      UPDATE affiliates
      SET bank_name = ?, bank_account = ?, bank_holder = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(bankName, bankAccount, bankHolder, req.affiliateId);
    const row = db.prepare("SELECT * FROM affiliates WHERE id = ?").get(req.affiliateId);
    return sendApiSuccess(res, { affiliate: affiliateDto(row) }, "Rekening pencairan diperbarui.");
  });

  // Tracker daftar siswa yang menggunakan kode referral
  app.get("/api/affiliate/referrals", requireAffiliate, (req, res) => {
    const rows = db.prepare(`
      SELECT r.id, r.referral_code, r.status, r.commission_status, r.commission_amount,
             r.converted_at, r.created_at,
             u.username AS student_username, u.full_name AS student_name, u.account_type AS student_account_type
      FROM referrals r
      JOIN users u ON u.id = r.student_user_id
      WHERE r.affiliate_id = ?
      ORDER BY r.id DESC
    `).all(req.affiliateId);

    const items = rows.map((r) => ({
      id: Number(r.id),
      referralCode: r.referral_code,
      status: r.status,
      commissionStatus: r.status === "converted"
        ? (r.commission_status === "paid" ? "paid" : "pending")
        : "unpaid",
      commissionAmount: Number(r.commission_amount),
      studentUsername: r.student_username,
      studentName: r.student_name || r.student_username,
      studentAccountType: r.student_account_type || "free",
      convertedAt: r.converted_at || null,
      createdAt: r.created_at || null
    }));

    return sendApiSuccess(res, {
      items,
      total: items.length,
      summary: getAffiliateSummary(db, req.affiliateId)
    });
  });

  // Riwayat & pengajuan pencairan komisi
  app.get("/api/affiliate/withdrawals", requireAffiliate, (req, res) => {
    const rows = db.prepare(`
      SELECT * FROM affiliate_withdrawals
      WHERE affiliate_id = ?
      ORDER BY id DESC
    `).all(req.affiliateId);
    return sendApiSuccess(res, {
      items: rows.map((w) => ({
        id: Number(w.id),
        amount: Number(w.amount),
        bankName: w.bank_name,
        bankAccount: w.bank_account,
        bankHolder: w.bank_holder,
        status: w.status,
        note: w.note || "",
        processedAt: w.processed_at || null,
        createdAt: w.created_at || null
      }))
    });
  });

  app.post("/api/affiliate/withdrawals", requireAffiliate, (req, res) => {
    const body = req.body || {};
    const summary = getAffiliateSummary(db, req.affiliateId);
    if (summary.totalConverted < MIN_CONVERTED_TO_WITHDRAW) {
      return sendApiError(
        res,
        400,
        `Minimal ${MIN_CONVERTED_TO_WITHDRAW} siswa berhasil berlangganan sebelum dapat mencairkan komisi.`,
        "MIN_CONVERTED_NOT_MET"
      );
    }

    const amount = Number(body.amount !== undefined ? body.amount : summary.availableBalance);
    if (!Number.isSafeInteger(amount) || amount < MIN_WITHDRAW_AMOUNT) {
      return sendApiError(
        res,
        400,
        `Minimal pencairan adalah Rp ${MIN_WITHDRAW_AMOUNT.toLocaleString("id-ID")}.`,
        "MIN_WITHDRAW_NOT_MET"
      );
    }
    if (amount > summary.availableBalance) {
      return sendApiError(res, 400, "Saldo komisi tidak mencukupi.", "INSUFFICIENT_BALANCE");
    }

    const bankName = cleanText(body.bankName || req.affiliate.bank_name, 80);
    const bankAccount = cleanText(body.bankAccount || req.affiliate.bank_account, 60);
    const bankHolder = cleanText(body.bankHolder || req.affiliate.bank_holder, 100);
    if (!bankName || !bankAccount || !bankHolder) {
      return sendApiError(res, 400, "Lengkapi data rekening bank terlebih dahulu.", "BANK_REQUIRED");
    }

    const info = db.prepare(`
      INSERT INTO affiliate_withdrawals (affiliate_id, amount, bank_name, bank_account, bank_holder, status)
      VALUES (?, ?, ?, ?, ?, 'pending')
    `).run(req.affiliateId, amount, bankName, bankAccount, bankHolder);

    const row = db.prepare("SELECT * FROM affiliate_withdrawals WHERE id = ?").get(Number(info.lastInsertRowid));
    return sendApiSuccess(res, {
      withdrawal: {
        id: Number(row.id),
        amount: Number(row.amount),
        bankName: row.bank_name,
        bankAccount: row.bank_account,
        bankHolder: row.bank_holder,
        status: row.status,
        createdAt: row.created_at || null
      },
      summary: getAffiliateSummary(db, req.affiliateId)
    }, "Pengajuan pencairan komisi berhasil dibuat.", 201);
  });

  // ============================================================
  // ADMIN ENDPOINTS
  // ============================================================

  app.get("/api/admin/affiliates", requireAdmin, (req, res) => {
    const rows = db.prepare("SELECT * FROM affiliates ORDER BY id DESC").all();
    const items = rows.map((r) => ({
      ...affiliateDto(r),
      siswaBawaan: listAffiliateStudents(db, r.id),
      summary: getAffiliateSummary(db, r.id)
    }));
    return sendApiSuccess(res, { items, total: items.length });
  });

  app.patch("/api/admin/affiliates/:id", requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) return sendApiError(res, 400, "ID tidak valid.", "VALIDATION_ERROR");
    const body = req.body || {};
    const status = body.status !== undefined ? cleanText(body.status, 20) : undefined;
    const approvalStatus = body.approvalStatus !== undefined ? cleanText(body.approvalStatus, 20) : undefined;
    const rejectReason = body.rejectReason !== undefined ? cleanText(body.rejectReason, 300) : undefined;

    if (status !== undefined && !["active", "suspended"].includes(status)) {
      return sendApiError(res, 400, "status harus 'active' atau 'suspended'.", "VALIDATION_ERROR");
    }
    if (approvalStatus !== undefined && !["pending", "approved", "rejected"].includes(approvalStatus)) {
      return sendApiError(res, 400, "approvalStatus harus 'pending', 'approved', atau 'rejected'.", "VALIDATION_ERROR");
    }
    if (status === undefined && approvalStatus === undefined) {
      return sendApiError(res, 400, "status atau approvalStatus wajib diisi.", "VALIDATION_ERROR");
    }

    const current = db.prepare("SELECT * FROM affiliates WHERE id = ?").get(id);
    if (!current) return sendApiError(res, 404, "Affiliator tidak ditemukan.", "NOT_FOUND");

    const nextStatus = status !== undefined ? status : current.status;
    const nextApproval = approvalStatus !== undefined ? approvalStatus : (current.approval_status || "approved");
    const nextReason = nextApproval === "rejected"
      ? (rejectReason !== undefined ? rejectReason : (current.reject_reason || "Ditolak oleh admin."))
      : "";

    db.prepare(`
      UPDATE affiliates
      SET status = ?, approval_status = ?, reject_reason = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(nextStatus, nextApproval, nextReason, id);

    if (audit) audit(req, "affiliate.status", "affiliate", id, { status: nextStatus, approvalStatus: nextApproval });
    const row = db.prepare("SELECT * FROM affiliates WHERE id = ?").get(id);
    return sendApiSuccess(res, { item: affiliateDto(row) });
  });

  app.delete("/api/admin/affiliates/:id", requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return sendApiError(res, 400, "ID tidak valid.", "VALIDATION_ERROR");
    }
    const current = db.prepare("SELECT * FROM affiliates WHERE id = ?").get(id);
    if (!current) return sendApiError(res, 404, "Affiliator tidak ditemukan.", "NOT_FOUND");

    const removeAffiliate = db.transaction(() => {
      db.prepare("DELETE FROM affiliate_sessions WHERE affiliate_id = ?").run(id);
      db.prepare("DELETE FROM affiliate_withdrawals WHERE affiliate_id = ?").run(id);
      db.prepare("DELETE FROM referrals WHERE affiliate_id = ?").run(id);
      db.prepare("DELETE FROM affiliates WHERE id = ?").run(id);
    });
    removeAffiliate();

    if (audit) audit(req, "affiliate.delete", "affiliate", id, { email: current.email, referralCode: current.referral_code });
    return sendApiSuccess(res, { deleted: true, id });
  });

  app.get("/api/admin/affiliate-withdrawals", requireAdmin, (req, res) => {
    const statusFilter = cleanText(req.query && req.query.status, 20);
    const where = statusFilter ? "WHERE w.status = ?" : "";
    const params = statusFilter ? [statusFilter] : [];
    const rows = db.prepare(`
      SELECT w.*, a.username AS affiliate_username, a.full_name AS affiliate_name, a.email AS affiliate_email
      FROM affiliate_withdrawals w
      JOIN affiliates a ON a.id = w.affiliate_id
      ${where}
      ORDER BY w.id DESC
    `).all(...params);
    return sendApiSuccess(res, {
      items: rows.map((w) => ({
        id: Number(w.id),
        affiliateId: Number(w.affiliate_id),
        affiliateUsername: w.affiliate_username,
        affiliateName: w.affiliate_name || w.affiliate_username,
        affiliateEmail: w.affiliate_email,
        amount: Number(w.amount),
        bankName: w.bank_name,
        bankAccount: w.bank_account,
        bankHolder: w.bank_holder,
        status: w.status,
        note: w.note || "",
        processedAt: w.processed_at || null,
        createdAt: w.created_at || null
      }))
    });
  });

  app.patch("/api/admin/affiliate-withdrawals/:id", requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) return sendApiError(res, 400, "ID tidak valid.", "VALIDATION_ERROR");
    const status = cleanText(req.body && req.body.status, 20);
    const note = cleanText(req.body && req.body.note, 300);
    if (!["approved", "paid", "rejected"].includes(status)) {
      return sendApiError(res, 400, "status harus 'approved', 'paid', atau 'rejected'.", "VALIDATION_ERROR");
    }

    const current = db.prepare("SELECT * FROM affiliate_withdrawals WHERE id = ?").get(id);
    if (!current) return sendApiError(res, 404, "Pengajuan pencairan tidak ditemukan.", "NOT_FOUND");
    if (["paid", "rejected"].includes(current.status)) {
      return sendApiError(res, 409, `Pengajuan berstatus '${current.status}' tidak dapat diubah lagi.`, "CONFLICT");
    }

    db.prepare(`
      UPDATE affiliate_withdrawals
      SET status = ?, note = ?, processed_by = ?, processed_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(status, note, req.userId || null, id);

    if (audit) audit(req, "affiliate_withdrawal.update", "affiliate_withdrawal", id, { status, note });
    const updated = db.prepare("SELECT * FROM affiliate_withdrawals WHERE id = ?").get(id);
    return sendApiSuccess(res, {
      item: {
        id: Number(updated.id),
        status: updated.status,
        note: updated.note || "",
        processedAt: updated.processed_at || null
      }
    });
  });

  // ============================================================
  // KONTRAK FRONTEND (API-UNTUK-BACKEND.md): /api/affiliates/*
  // ============================================================

  app.post("/api/affiliates/register", authLimit, (req, res) => {
    const body = req.body || {};
    const nama = cleanText(body.nama || body.fullName, 100);
    const kategori = cleanText(body.kategori, 60) || "Umum";
    const noWa = cleanText(body.noWa || body.phone, 30);
    const email = normalizeEmail(body.email);
    const password = body.password;
    const rekening = cleanText(body.rekening, 160);

    if (!nama || !noWa || !email || !isValidEmail(email)) {
      return sendApiError(res, 400, "nama, noWa, dan email valid wajib diisi.", "VALIDATION_ERROR");
    }
    if (typeof password !== "string" || password.length < 6) {
      return sendApiError(res, 400, "Password minimal 6 karakter.", "VALIDATION_ERROR");
    }

    const existingStudent = db.prepare(`
      SELECT id, role, status FROM users WHERE email = ? COLLATE NOCASE AND status <> 'deleted'
    `).get(email);
    if (existingStudent && (existingStudent.role || "student") === "student") {
      return sendApiError(res, 403, "Akun yang sudah terdaftar sebagai siswa tidak dapat menjadi affiliator.", "STUDENT_CANNOT_BE_AFFILIATE");
    }

    if (db.prepare("SELECT 1 FROM affiliates WHERE email = ? COLLATE NOCASE").get(email)) {
      return sendApiError(res, 409, "Email affiliator sudah terdaftar.", "EMAIL_EXISTS");
    }

    const base = email.split("@")[0].replace(/[^a-z0-9]/g, "").slice(0, 20) || "aff";
    let username = base;
    let n = 1;
    while (db.prepare("SELECT 1 FROM affiliates WHERE username = ?").get(username)) {
      username = `${base}${n++}`;
    }

    const kode = generateReferralCode(db, nama || username);
    const { salt, hash } = auth.hashPassword(password);

    const info = db.prepare(`
      INSERT INTO affiliates
        (username, email, password_hash, password_salt, full_name, phone, kategori, rekening, referral_code, approval_status, profile_completed)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
    `).run(username, email, hash, salt, nama, noWa, kategori, rekening, kode, rekening ? 1 : 0);

    const id = Number(info.lastInsertRowid);
    return sendApiSuccess(res, {
      data: { id, kode, kategori, status: "pending" }
    }, "Pendaftaran afiliator berhasil, menunggu persetujuan admin.", 201);
  });

  app.post("/api/affiliates/login", authLimit, (req, res) => {
    const body = req.body || {};
    const email = normalizeEmail(body.email || body.username);
    const password = body.password;
    if (!email || typeof password !== "string") {
      return sendApiError(res, 400, "Email dan password wajib diisi.", "VALIDATION_ERROR");
    }

    const row = db.prepare("SELECT * FROM affiliates WHERE email = ? COLLATE NOCASE").get(email);
    if (!row || !auth.verifyPassword(password, row.password_salt, row.password_hash)) {
      return sendApiError(res, 401, "Email atau password salah.", "INVALID_CREDENTIALS");
    }
    const approval = row.approval_status || "approved";
    if (approval === "pending") {
      return sendApiError(res, 403, "Akunmu masih ditinjau admin.", "AFFILIATE_PENDING");
    }
    if (approval === "rejected") {
      return sendApiError(res, 403, "Pendaftaran ditolak: " + (row.reject_reason || "Tidak memenuhi syarat."), "AFFILIATE_REJECTED");
    }
    if (row.status !== "active") {
      return sendApiError(res, 403, "Akun afiliator Anda sedang ditangguhkan.", "AFFILIATE_SUSPENDED");
    }

    const token = createAffiliateSession(db, row.id);
    return sendApiSuccess(res, {
      token,
      data: affiliateDto(row)
    }, "Login afiliator berhasil.");
  });

  app.get("/api/affiliates/me", requireAffiliate, (req, res) => {
    if ((req.affiliate.approval_status || "approved") !== "approved") {
      return sendApiError(res, 403, "Akun belum disetujui admin.", "AFFILIATE_NOT_APPROVED");
    }
    return sendApiSuccess(res, {
      ...affiliateDto(req.affiliate),
      siswaBawaan: listAffiliateStudents(db, req.affiliateId, { mask: true }),
      summary: getAffiliateSummary(db, req.affiliateId)
    });
  });

  app.put("/api/affiliates/me", requireAffiliate, (req, res) => {
    const body = req.body || {};
    const nama = body.nama !== undefined ? cleanText(body.nama, 100) : req.affiliate.full_name;
    const noWa = body.noWa !== undefined ? cleanText(body.noWa, 30) : req.affiliate.phone;
    const kota = body.kota !== undefined ? cleanText(body.kota, 100) : (req.affiliate.kota || "");
    const rekening = body.rekening !== undefined ? cleanText(body.rekening, 160) : (req.affiliate.rekening || "");
    const bankName = body.bankName !== undefined ? cleanText(body.bankName, 80) : (req.affiliate.bank_name || "");
    const bankAccount = body.bankAccount !== undefined ? cleanText(body.bankAccount, 60) : (req.affiliate.bank_account || "");
    const bankHolder = body.bankHolder !== undefined ? cleanText(body.bankHolder, 100) : (req.affiliate.bank_holder || "");
    const profileCompleted = (rekening || (bankName && bankAccount)) ? 1 : (req.affiliate.profile_completed ? 1 : 0);

    db.prepare(`
      UPDATE affiliates
      SET full_name = ?, phone = ?, kota = ?, rekening = ?,
          bank_name = ?, bank_account = ?, bank_holder = ?,
          profile_completed = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(nama, noWa, kota, rekening, bankName, bankAccount, bankHolder, profileCompleted, req.affiliateId);

    const row = db.prepare("SELECT * FROM affiliates WHERE id = ?").get(req.affiliateId);
    return sendApiSuccess(res, { data: affiliateDto(row) }, "Profil afiliator diperbarui.");
  });

  app.post("/api/affiliates/track-click", (req, res) => {
    const code = normalizeReferralCode(req.body && req.body.code);
    if (!code) return sendApiError(res, 400, "Kode referral wajib diisi.", "VALIDATION_ERROR");
    const info = db.prepare(`
      UPDATE affiliates SET total_klik = COALESCE(total_klik, 0) + 1
      WHERE referral_code = ? AND status = 'active'
    `).run(code);
    if (!info.changes) return sendApiError(res, 404, "Kode referral tidak ditemukan.", "NOT_FOUND");
    return sendApiSuccess(res, { tracked: true });
  });

  app.post("/api/admin/affiliates/:affiliateId/students/:studentId/pay", requireAdmin, (req, res) => {
    const affiliateId = Number(req.params.affiliateId);
    const studentId = Number(req.params.studentId);
    if (!Number.isSafeInteger(affiliateId) || !Number.isSafeInteger(studentId)) {
      return sendApiError(res, 400, "ID tidak valid.", "VALIDATION_ERROR");
    }
    const ref = db.prepare(`
      SELECT * FROM referrals WHERE affiliate_id = ? AND student_user_id = ?
    `).get(affiliateId, studentId);
    if (!ref) return sendApiError(res, 404, "Data referral siswa tidak ditemukan.", "NOT_FOUND");
    if (ref.status !== "converted") {
      return sendApiError(res, 400, "Siswa belum menyelesaikan pembayaran langganan.", "NOT_CONVERTED");
    }
    if (ref.commission_status === "paid") {
      return sendApiError(res, 409, "Komisi siswa ini sudah ditandai dibayar.", "ALREADY_PAID");
    }

    const aff = db.prepare("SELECT * FROM affiliates WHERE id = ?").get(affiliateId);
    const bankName = aff && aff.bank_name ? aff.bank_name : "Manual";
    const bankAccount = aff && aff.bank_account ? aff.bank_account : (aff && aff.rekening ? aff.rekening : "-");
    const bankHolder = aff && aff.bank_holder ? aff.bank_holder : (aff ? aff.full_name : "-");
    const amount = Number(ref.commission_amount || COMMISSION_PER_STUDENT);

    const payCommission = db.transaction(() => {
      db.prepare(`
        INSERT INTO affiliate_withdrawals (affiliate_id, amount, bank_name, bank_account, bank_holder, status, note, processed_by, processed_at)
        VALUES (?, ?, ?, ?, ?, 'paid', ?, ?, CURRENT_TIMESTAMP)
      `).run(affiliateId, amount, bankName, bankAccount, bankHolder, `Komisi siswa #${studentId}`, req.userId || null);
      db.prepare(`
        UPDATE referrals
        SET commission_status = 'paid', commission_paid_at = CURRENT_TIMESTAMP
        WHERE id = ? AND commission_status <> 'paid'
      `).run(ref.id);
    });
    payCommission();

    if (audit) audit(req, "affiliate_commission.pay", "referral", ref.id, { affiliateId, studentId, amount });
    return sendApiSuccess(res, { komisiStatus: "paid" });
  });
}

module.exports = {
  COMMISSION_PER_STUDENT,
  MIN_CONVERTED_TO_WITHDRAW,
  MIN_WITHDRAW_AMOUNT,
  recordReferralForStudent,
  convertReferralOnPayment,
  registerAffiliateApi
};
