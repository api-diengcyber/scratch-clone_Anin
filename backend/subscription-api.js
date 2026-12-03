"use strict";

// ------------------------------------------------------------
// API LANGGANAN & PEMBAYARAN MANUAL
//
// Endpoint siswa (butuh login role student):
//   GET  /api/subscription                  status + invoice terakhir
//   GET  /api/subscription/packages         daftar paket aktif
//   POST /api/subscription/checkout         buat invoice (idempoten per paket)
//   GET  /api/subscription/payments/:id     status satu invoice
//   POST /api/subscription/payments/:id/cancel
//
// Endpoint admin:
//   GET/PUT/DELETE /api/admin/subscription/packages
//   GET  /api/admin/subscription/payments
//   GET  /api/admin/subscription/payments/:id
//   POST /api/admin/subscription/payments/:id/confirm
//   POST /api/admin/subscription/payments/:id/reject
//
// Konfirmasi admin (atau hook Finance) langsung mengaktifkan/memperpanjang
// langganan. Gateway nanti cukup memanggil alur konfirmasi yang sama.
// ------------------------------------------------------------

const service = require("./subscription-service");

function registerSubscriptionApi(app, deps) {
  const { db, auth, sendApiError, sendApiSuccess, rateLimitMiddleware } = deps;

  function dataResponse(res, fn) {
    try {
      return fn();
    } catch (error) {
      if (error && error.code === "SUBSCRIPTION_INVALID") {
        return sendApiError(res, 400, error.message, "VALIDATION_ERROR",
          error.field ? { field: error.field } : undefined);
      }
      if (error && error.code === "SUBSCRIPTION_CONFLICT") {
        return sendApiError(res, 409, error.message, "CONFLICT");
      }
      if (error && error.code === "SUBSCRIPTION_NOT_FOUND") {
        return sendApiError(res, 404, error.message, "NOT_FOUND");
      }
      throw error;
    }
  }

  function requireStudent(req, res, next) {
    if (req.role !== "student") {
      return sendApiError(res, 403, "Akses murid diperlukan.", "STUDENT_REQUIRED");
    }
    next();
  }

  function actor(req) {
    return { actorId: req.userId, actorUsername: req.user, ip: req.ip || null };
  }

  const adminGuard = [auth.requireAuth, auth.requireAdmin];
  const studentGuard = [auth.requireAuth, requireStudent];
  const checkoutLimit = typeof rateLimitMiddleware === "function"
    ? rateLimitMiddleware(20)
    : (req, res, next) => next();
  const uploadLimit = typeof rateLimitMiddleware === "function"
    ? rateLimitMiddleware(20)
    : (req, res, next) => next();

  // ----------------------------------------------------------
  // Siswa
  // ----------------------------------------------------------

  const publicLimit = typeof rateLimitMiddleware === "function"
    ? rateLimitMiddleware(30)
    : (_req, _res, next) => next();

  // Endpoint publik daftar paket harga untuk sinkronisasi Landing Page
  app.get("/api/packages", publicLimit, (req, res) => dataResponse(res, () => {
    const gradeFilter = req.query.grade ? String(req.query.grade).trim().toUpperCase() : "";
    const map = new Map();

    const subRows = db.prepare(`
      SELECT * FROM subscription_packages
      WHERE months = 1
      ORDER BY (grade = '') ASC, grade ASC, path_name COLLATE NOCASE ASC
    `).all();
    for (const r of subRows) {
      const key = String(r.path_key || "");
      const grade = String(r.grade || "").toUpperCase();
      if (gradeFilter && grade && grade !== gradeFilter) continue;
      map.set(key, {
        id: Number(r.id),
        key,
        grade,
        pathName: r.path_name || "",
        name: r.path_name || "",
        months: 1,
        price: Number(r.price || 0),
        harga: Number(r.price || 0),
        active: Number(r.aktif) === 1,
        aktif: Number(r.aktif) === 1
      });
    }

    const finRows = db.prepare(`
      SELECT * FROM finance_packages
      ORDER BY path_key COLLATE NOCASE ASC
    `).all();
    for (const r of finRows) {
      const key = String(r.path_key || "");
      const [rawGrade, rawPath] = key.split("|");
      const grade = String(rawGrade || "").trim().toUpperCase();
      const pathName = String(rawPath || "").trim();
      if (gradeFilter && grade && grade !== gradeFilter) continue;
      map.set(key, {
        id: Number(r.id),
        key,
        grade,
        pathName,
        name: pathName,
        months: 1,
        price: Number(r.harga || 0),
        harga: Number(r.harga || 0),
        active: Number(r.aktif) === 1,
        aktif: Number(r.aktif) === 1
      });
    }

    const items = Array.from(map.values());
    return sendApiSuccess(res, { items, total: items.length });
  }));

  // Endpoint publik daftar promo aktif untuk Landing Page & Checkout
  app.get("/api/subscription/promos", publicLimit, (req, res) => dataResponse(res, () => {
    const todayWib = new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const rows = db.prepare(`
      SELECT id, kode, nama, tipe, nilai, jenjang, mulai, selesai, kuota, aktif
      FROM finance_promos
      WHERE aktif = 1
        AND (mulai IS NULL OR mulai = '' OR mulai <= ?)
        AND (selesai IS NULL OR selesai = '' OR selesai >= ?)
      ORDER BY id DESC
    `).all(todayWib, todayWib);
    const items = rows.map((r) => ({
      id: Number(r.id),
      kode: r.kode,
      nama: r.nama || "",
      tipe: r.tipe === "nominal" ? "nominal" : "persen",
      nilai: Number(r.nilai || 0),
      jenjang: r.jenjang || "",
      mulai: r.mulai || "",
      selesai: r.selesai || "",
      kuota: r.kuota === null || r.kuota === undefined ? null : Number(r.kuota),
      aktif: true
    }));
    return sendApiSuccess(res, { items, total: items.length });
  }));

  // Endpoint publik verifikasi status invoice tanpa token (untuk UI checkout/WhatsApp)
  app.get("/api/subscription/invoices/public/:code", publicLimit, (req, res) => dataResponse(res, () => {
    const item = service.getPublicInvoiceStatus(db, req.params.code);
    if (!item) return sendApiError(res, 404, "Invoice tidak ditemukan.", "NOT_FOUND");
    return sendApiSuccess(res, { item });
  }));

  // Endpoint validasi promo code secara realtime untuk checkout frontend
  app.get("/api/subscription/promos/validate", ...studentGuard, (req, res) => dataResponse(res, () => {
    const code = req.query.code || "";
    const basePrice = Number(req.query.price) || 0;
    const grade = req.query.grade || "";

    const promoRes = service.evaluatePromoCode(db, code, basePrice, grade);
    if (!promoRes.valid) {
      return sendApiError(res, 400, promoRes.message || "Kode promo tidak valid.", "INVALID_PROMO");
    }

    return sendApiSuccess(res, {
      code: promoRes.code,
      name: promoRes.name,
      tipe: promoRes.tipe,
      nilai: promoRes.nilai,
      discount: promoRes.discount,
      finalPrice: promoRes.finalPrice
    }, "Kode promo valid.");
  }));

  app.get("/api/subscription", ...studentGuard, (req, res) => dataResponse(res, () => {
    return sendApiSuccess(res, service.getStudentOverview(db, req.userId, { env: process.env }));
  }));

  app.get("/api/subscription/packages", ...studentGuard, (req, res) => dataResponse(res, () => {
    const result = service.listPackages(db, {
      activeOnly: true,
      grade: req.query.grade
    });
    return sendApiSuccess(res, result);
  }));

  app.post("/api/subscription/checkout", ...studentGuard, checkoutLimit, (req, res) => dataResponse(res, () => {
    const result = service.createCheckout(db, req.userId, req.body || {}, {
      env: process.env,
      ip: req.ip || null
    });
    return sendApiSuccess(res, {
      item: result.item,
      instructions: result.instructions,
      reused: result.reused
    }, result.reused ? "Invoice yang masih berlaku dipakai kembali." : "Invoice langganan dibuat.", result.reused ? 200 : 201);
  }));

  app.get("/api/subscription/payments/:id", ...studentGuard, (req, res) => dataResponse(res, () => {
    const item = service.getStudentPayment(db, req.params.id, req.userId);
    if (!item) return sendApiError(res, 404, "Pembayaran tidak ditemukan.", "NOT_FOUND");
    return sendApiSuccess(res, { item });
  }));

  app.post("/api/subscription/payments/:id/cancel", ...studentGuard, (req, res) => dataResponse(res, () => {
    const body = req.body || {};
    const result = service.cancelPayment(db, req.params.id, req.userId, {
      actorUsername: req.user,
      ip: req.ip || null,
      reason: body.reason
    });
    if (!result.found) return sendApiError(res, 404, "Pembayaran tidak ditemukan.", "NOT_FOUND");
    return sendApiSuccess(res, { item: result.item }, "Pembayaran dibatalkan.");
  }));

  // Bukti transfer diunggah sebagai data URL base64 (PNG/JPEG/WEBP/PDF,
  // maks. 600 KB). Hanya untuk invoice milik siswa dan status pending.
  app.post("/api/subscription/payments/:id/proof", ...studentGuard, uploadLimit, (req, res) => dataResponse(res, () => {
    const result = service.attachProof(db, req.params.id, req.userId, req.body || {}, {
      actorUsername: req.user,
      ip: req.ip || null
    });
    if (!result.found) return sendApiError(res, 404, "Pembayaran tidak ditemukan.", "NOT_FOUND");
    return sendApiSuccess(res, { item: result.item }, "Bukti transfer diunggah.");
  }));

  // ----------------------------------------------------------
  // Admin: paket harga
  // ----------------------------------------------------------

  app.get("/api/admin/subscription/packages", ...adminGuard, (req, res) => dataResponse(res, () => {
    const result = service.listPackages(db, {
      activeOnly: false,
      grade: req.query.grade
    });
    return sendApiSuccess(res, result);
  }));

  app.put("/api/admin/subscription/packages", ...adminGuard, (req, res) => dataResponse(res, () => {
    const result = service.upsertPackage(db, req.body || {}, actor(req));
    return sendApiSuccess(res, { item: result.item },
      result.created ? "Paket langganan dibuat." : "Paket langganan diperbarui.",
      result.created ? 201 : 200);
  }));

  app.delete("/api/admin/subscription/packages/:id", ...adminGuard, (req, res) => dataResponse(res, () => {
    const result = service.deletePackage(db, req.params.id, actor(req));
    if (!result) return sendApiError(res, 404, "Paket langganan tidak ditemukan.", "NOT_FOUND");
    return sendApiSuccess(res, { id: result.id }, "Paket langganan dihapus.");
  }));

  // ----------------------------------------------------------
  // Admin: invoice & konfirmasi pembayaran manual
  // ----------------------------------------------------------

  app.get("/api/admin/subscription/payments", ...adminGuard, (req, res) => dataResponse(res, () => {
    return sendApiSuccess(res, service.listPayments(db, req.query));
  }));

  // Catat pembayaran yang diterima langsung (tunai/transfer di kantor).
  // Invoice langsung lunas dan langganan aktif tanpa menunggu checkout siswa.
  app.post("/api/admin/subscription/payments", ...adminGuard, (req, res) => dataResponse(res, () => {
    const body = req.body || {};
    const result = service.createManualPayment(db, body, {
      ...actor(req),
      paidOn: body.paidAt
    });
    return sendApiSuccess(res, {
      item: result.item,
      subscription: result.subscription,
      activation: result.activation
    }, "Pembayaran manual dicatat dan langganan diperbarui.", 201);
  }));

  app.get("/api/admin/subscription/payments/:id", ...adminGuard, (req, res) => dataResponse(res, () => {
    const item = service.getAdminPayment(db, req.params.id);
    if (!item) return sendApiError(res, 404, "Pembayaran tidak ditemukan.", "NOT_FOUND");
    return sendApiSuccess(res, { item });
  }));

  app.post("/api/admin/subscription/payments/:id/confirm", ...adminGuard, (req, res) => dataResponse(res, () => {
    const body = req.body || {};
    const result = service.confirmPayment(db, req.params.id, {
      ...actor(req),
      paidOn: body.paidAt,
      note: body.note,
      admin: true
    });
    if (!result.found) return sendApiError(res, 404, "Pembayaran tidak ditemukan.", "NOT_FOUND");
    return sendApiSuccess(res, {
      item: result.item,
      subscription: result.subscription,
      activation: result.activation || null,
      alreadyPaid: !!result.alreadyPaid
    }, result.alreadyPaid ? "Pembayaran ini sudah lunas." : "Pembayaran dikonfirmasi dan langganan diperbarui.");
  }));

  app.post("/api/admin/subscription/payments/:id/reject", ...adminGuard, (req, res) => dataResponse(res, () => {
    const body = req.body || {};
    const result = service.rejectPayment(db, req.params.id, {
      ...actor(req),
      reason: body.reason
    });
    if (!result.found) return sendApiError(res, 404, "Pembayaran tidak ditemukan.", "NOT_FOUND");
    return sendApiSuccess(res, { item: result.item }, "Pembayaran ditolak.");
  }));

  // Endpoint refund / pembatalan pembayaran berbayar oleh admin
  app.post("/api/admin/subscription/payments/:id/refund", ...adminGuard, (req, res) => dataResponse(res, () => {
    const body = req.body || {};
    const result = service.refundPayment(db, req.params.id, {
      ...actor(req),
      reason: body.reason
    });
    return sendApiSuccess(res, result, "Pembayaran langganan berhasil dibatalkan / di-refund.");
  }));

  // Endpoint ringkasan analitik langganan untuk admin
  app.get("/api/admin/subscription/stats", ...adminGuard, (req, res) => dataResponse(res, () => {
    const stats = service.getSubscriptionStats(db);
    return sendApiSuccess(res, { stats });
  }));

  // Export data langganan ke CSV
  app.get("/api/admin/subscription/export", ...adminGuard, (req, res) => {
    try {
      const rows = db.prepare(`
        SELECT p.code, COALESCE(u.full_name, u.username) AS student_name, u.email,
               p.grade, p.path_name, p.months, p.price, p.discount, p.total,
               p.promo_code, p.method, p.status, p.paid_on, p.created_at
        FROM subscription_payments p
        LEFT JOIN users u ON u.id = p.student_user_id
        ORDER BY p.id DESC
      `).all();

      const header = ["Invoice", "Nama Siswa", "Email", "Jenjang", "Paket Kurikulum", "Durasi (Bulan)", "Harga Asli", "Diskon", "Total Bayar", "Promo Code", "Metode", "Status", "Tanggal Lunas", "Dibuat Pada"];
      const escapeCsv = (str) => `"${String(str ?? "").replace(/"/g, '""')}"`;

      const csvLines = [
        header.join(","),
        ...rows.map(r => [
          escapeCsv(r.code),
          escapeCsv(r.student_name),
          escapeCsv(r.email),
          escapeCsv(r.grade),
          escapeCsv(r.path_name),
          r.months,
          r.price,
          r.discount,
          r.total,
          escapeCsv(r.promo_code),
          escapeCsv(r.method),
          escapeCsv(r.status),
          escapeCsv(r.paid_on),
          escapeCsv(r.created_at)
        ].join(","))
      ];

      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="data-langganan-ruangkka.csv"');
      return res.status(200).send("\uFEFF" + csvLines.join("\r\n"));
    } catch (err) {
      console.error("[SUBSCRIPTION] Gagal export CSV:", err);
      return sendApiError(res, 500, "Gagal mengekspor data langganan.", "INTERNAL_ERROR");
    }
  });

  // ------------------------------------------------------------
  // WEBHOOK GATEWAY PEMBAYARAN (Midtrans, Xendit, Tripay, Simulator)
  // ------------------------------------------------------------
  app.post("/api/subscription/payments/webhook", publicLimit, (req, res) => dataResponse(res, () => {
    const body = req.body || {};

    // 1. Ekstrak kode invoice / order_id
    const orderId = body.order_id || body.external_id || body.merchant_ref || body.code;
    if (!orderId) {
      return sendApiError(res, 400, "Kode order / invoice tidak ditemukan di payload webhook.", "INVALID_PAYLOAD");
    }

    // 2. Cari data pembayaran berdasarkan kode SUB-...
    const payment = db.prepare("SELECT * FROM subscription_payments WHERE code = ?").get(orderId);
    if (!payment) {
      return sendApiError(res, 404, `Invoice ${orderId} tidak ditemukan.`, "NOT_FOUND");
    }

    // 3. Tentukan status transaksi dari provider
    const statusRaw = String(body.transaction_status || body.status || "").toLowerCase();
    const isPaid = [
      "settlement", "capture", "paid", "completed", "success"
    ].includes(statusRaw) && (!body.fraud_status || body.fraud_status === "accept");

    const isFailed = [
      "deny", "cancel", "expire", "failed"
    ].includes(statusRaw);

    if (isPaid) {
      const result = service.confirmPayment(db, payment.id, {
        actorId: null,
        actorUsername: `webhook:${body.provider || "gateway"}`,
        ip: req.ip || null,
        source: "gateway.webhook"
      });
      return sendApiSuccess(res, {
        orderId,
        status: "paid",
        result
      }, "Webhook berhasil diproses: pembayaran lunas.");
    }

    if (isFailed) {
      db.prepare("UPDATE subscription_payments SET status = 'failed', updated_at = CURRENT_TIMESTAMP WHERE id = ? AND status = 'pending'").run(payment.id);
      return sendApiSuccess(res, {
        orderId,
        status: "failed"
      }, "Webhook diproses: transaksi ditolak atau kedaluwarsa.");
    }

    return sendApiSuccess(res, {
      orderId,
      status: "pending_or_ignored",
      receivedStatus: statusRaw
    }, "Webhook diterima.");
  }));

  // Simulator pelunasan / sandbox trigger pembayaran (Dev / Non-Production / Admin only)
  app.post("/api/subscription/payments/:code/simulate-pay", (req, res) => dataResponse(res, () => {
    const isProduction = process.env.NODE_ENV === "production";
    if (isProduction && (!req.headers.authorization || req.role !== "admin")) {
      return sendApiError(res, 403, "Simulator hanya tersedia di environment non-production atau staff admin.", "FORBIDDEN");
    }

    const code = req.params.code;
    const payment = db.prepare("SELECT * FROM subscription_payments WHERE code = ?").get(code);
    if (!payment) {
      return sendApiError(res, 404, `Invoice ${code} tidak ditemukan.`, "NOT_FOUND");
    }

    const body = req.body || {};
    const simulateStatus = String(body.status || "paid").toLowerCase();

    if (simulateStatus === "paid") {
      const result = service.confirmPayment(db, payment.id, {
        actorId: null,
        actorUsername: "simulator:sandbox",
        ip: req.ip || null,
        source: "sandbox.simulator"
      });
      return sendApiSuccess(res, {
        code,
        status: "paid",
        result
      }, `Simulasi berhasil: Invoice ${code} kini lunas dan aktif.`);
    }

    if (simulateStatus === "failed") {
      db.prepare("UPDATE subscription_payments SET status = 'failed', updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(payment.id);
      return sendApiSuccess(res, {
        code,
        status: "failed"
      }, `Simulasi berhasil: Invoice ${code} ditandai gagal.`);
    }

    return sendApiError(res, 400, "Status simulasi tidak valid (pilih 'paid' atau 'failed').", "VALIDATION_ERROR");
  }));
}

module.exports = { registerSubscriptionApi };
