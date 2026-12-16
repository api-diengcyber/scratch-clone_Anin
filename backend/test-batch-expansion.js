"use strict";

// ------------------------------------------------------------
// TEST BATCH ENTERPRISE EXPANSION
//
// 1. Filter dan konversi akun trial di Admin (/api/admin/users)
// 2. Export CSV Transaksi Finance & Subscription
// 3. Rate-limiter endpoint publik (Certificates & Invoices)
// 4. Filter materi per track (?track=)
// 5. Manajemen penghapusan notifikasi siswa
// ------------------------------------------------------------

const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

process.env.NODE_ENV = "test";
process.env.PORT = "3199";
process.env.SESSION_SECRET = "test-secret-expansion-2026";
const TMPDB = path.join(require("os").tmpdir(), `dcc-test-expansion-${Date.now()}.sqlite`);
process.env.DB_PATH = TMPDB;

const results = [];
function t(name, fn) {
  return fn()
    .then(() => results.push(["PASS", name]))
    .catch((err) => {
      results.push(["FAIL", `${name}: ${err.message}`]);
      console.error(`FAIL: ${name}`, err);
    });
}
function eq(actual, expected, msg) {
  if (actual !== expected) throw new Error(`${msg}: dapat ${JSON.stringify(actual)}, mau ${JSON.stringify(expected)}`);
}
function ok(val, msg) {
  if (!val) throw new Error(`${msg}: bernilai falsy`);
}

async function api(method, urlPath, { token, body } = {}) {
  const headers = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";
  const r = await fetch(`http://127.0.0.1:3199${urlPath}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await r.text();
  let d = {};
  try { d = JSON.parse(text); } catch (_) { d = text; }
  return { r, d, text };
}

async function main() {
  const db = require("./database");
  const child = spawn("node", ["server.js"], {
    cwd: __dirname,
    env: { ...process.env, DB_PATH: TMPDB, PORT: "3199" },
    stdio: "ignore"
  });

  // Tunggu server up
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch("http://127.0.0.1:3199/api/health");
      if (res.ok) break;
    } catch (_) {}
    await new Promise((r) => setTimeout(r, 200));
  }

  // Siapkan akun admin
  const auth = require("./auth");
  const adminSaltHash = auth.hashPassword("AdminPass123!");
  const adminId = db.prepare(`
    INSERT INTO users (username, email, password_hash, password_salt, role, status)
    VALUES ('admin_exp', 'admin_exp@diengcyber.com', ?, ?, 'admin', 'active')
  `).run(adminSaltHash.hash, adminSaltHash.salt).lastInsertRowid;
  const adminToken = auth.createSession(adminId);

  // Siapkan siswa trial
  const studentSaltHash = auth.hashPassword("TrialStudent123!");
  const trialId = db.prepare(`
    INSERT INTO users (username, email, password_hash, password_salt, role, status, account_type, trial_track_id, trial_course)
    VALUES ('siswa_trial', 'siswa_trial@diengcyber.com', ?, ?, 'student', 'active', 'trial', 'sd_basic', 'SD Basic')
  `).run(studentSaltHash.hash, studentSaltHash.salt).lastInsertRowid;
  const trialToken = auth.createSession(trialId);

  await t("admin: filter users ?accountType=trial mengembalikan siswa trial", async () => {
    const res = await api("GET", "/api/admin/users?accountType=trial", { token: adminToken });
    eq(res.r.status, 200, "status");
    ok(res.d.users.some(u => u.id === Number(trialId)), "siswa trial ditemukan");
    const found = res.d.users.find(u => u.id === Number(trialId));
    eq(found.accountType, "trial", "accountType terverifikasi");
    eq(found.trialTrackId, "sd_basic", "trialTrackId terverifikasi");
  });

  await t("admin: convert-to-paid meng-upgrade akun trial menjadi paid_subscription", async () => {
    const res = await api("POST", `/api/admin/users/${trialId}/convert-to-paid`, {
      token: adminToken,
      body: { months: 3 }
    });
    eq(res.r.status, 200, "status convert");
    eq(res.d.accountType, "paid_subscription", "accountType berubah");
    const checkUser = db.prepare("SELECT account_type, subscription_months FROM users WHERE id = ?").get(trialId);
    eq(checkUser.account_type, "paid_subscription", "db account_type paid");
    eq(checkUser.subscription_months, 3, "db months 3");
  });

  await t("finance & subscription: export CSV mengembalikan konten berkas valid", async () => {
    const resFin = await api("GET", "/api/admin/finance/export", { token: adminToken });
    eq(resFin.r.status, 200, "finance export 200");
    ok(resFin.r.headers.get("content-type").includes("text/csv"), "content type csv finance");
    ok(resFin.text.includes("Kode Transaksi"), "header csv finance ada");

    const resSub = await api("GET", "/api/admin/subscription/export", { token: adminToken });
    eq(resSub.r.status, 200, "subscription export 200");
    ok(resSub.r.headers.get("content-type").includes("text/csv"), "content type csv subscription");
    ok(resSub.text.includes("Invoice"), "header csv subscription ada");
  });

  await t("materials: filter ?track=sd_basic hanya mengembalikan modul p1-p5", async () => {
    db.prepare("INSERT OR IGNORE INTO modules (grade, module_id) VALUES ('SD', 'p1')").run();
    db.prepare("INSERT OR IGNORE INTO modules (grade, module_id) VALUES ('SD', 'g1')").run();
    db.prepare("INSERT OR REPLACE INTO materials (grade, module_id, lesson_index, path, judul, status) VALUES ('SD', 'p1', 0, '/m/p1.html', 'P1', 'terbit')").run();
    db.prepare("INSERT OR REPLACE INTO materials (grade, module_id, lesson_index, path, judul, status) VALUES ('SD', 'g1', 0, '/m/g1.html', 'G1', 'terbit')").run();

    const res = await api("GET", "/api/materials?grade=SD&track=sd_basic", { token: adminToken });
    eq(res.r.status, 200, "status materials");
    ok(Array.isArray(res.d.materials), "array materials");
    for (const m of res.d.materials) {
      ok(["p1", "p2", "p3", "p4", "p5"].includes(m.module_id), `modul ${m.module_id} sah untuk sd_basic`);
    }
  });

  await t("notifications: siswa dapat menghapus dan membersihkan notifikasi terbaca", async () => {
    const notifService = require("./student-notifications");
    notifService.notifyStudent(db, trialId, {
      kind: "test.notif",
      title: "Notifikasi Uji 1",
      body: "Isi Uji"
    });
    notifService.notifyStudent(db, trialId, {
      kind: "test.notif",
      title: "Notifikasi Uji 2",
      body: "Isi Uji"
    });

    let listRes = await api("GET", "/api/notifications", { token: trialToken });
    eq(listRes.r.status, 200, "status notif");
    const notifs = listRes.d.notifications;
    ok(notifs.length >= 2, "dua notif ada");

    // Hapus satu notif
    const delRes = await api("DELETE", `/api/notifications/${notifs[0].id}`, { token: trialToken });
    eq(delRes.r.status, 200, "hapus notif 200");

    // Tandai semua dibaca lalu clear-read
    await api("POST", "/api/notifications/read-all", { token: trialToken });
    const clearRes = await api("DELETE", "/api/notifications/clear-read", { token: trialToken });
    eq(clearRes.r.status, 200, "clear read 200");
  });

  await t("payment-settings: admin dapat membaca dan menyimpan konfigurasi pembayaran", async () => {
    const getRes = await api("GET", "/api/admin/finance/payment-settings", { token: adminToken });
    eq(getRes.r.status, 200, "get settings status");
    eq(getRes.d.settings.bankName, "Bank BCA", "default bankName");

    const putRes = await api("PUT", "/api/admin/finance/payment-settings", {
      token: adminToken,
      body: {
        bankName: "Bank Mandiri",
        bankAccount: "13700-112233-4",
        gatewayProvider: "midtrans",
        gatewayEnvironment: "production"
      }
    });
    eq(putRes.r.status, 200, "put settings status");
    eq(putRes.d.settings.bankName, "Bank Mandiri", "updated bankName");

    const pubRes = await api("GET", "/api/payment/methods");
    eq(pubRes.r.status, 200, "public methods status");
    eq(pubRes.d.methods.bank.name, "Bank Mandiri", "public bank name cocok");
    eq(pubRes.d.methods.gateway.provider, "midtrans", "public gateway cocok");
  });

  await t("webhook: simulasi callback payment gateway menyelesaikan invoice & aktivasi langganan", async () => {
    // Siapkan paket langganan di database
    const pkgInfo = db.prepare(`
      INSERT INTO subscription_packages (grade, path_key, path_name, months, price, aktif)
      VALUES ('SD', 'sd_basic', 'SD Basic', 1, 150000, 1)
    `).run();
    const pkgId = Number(pkgInfo.lastInsertRowid);

    // Siapkan invoice pending untuk siswa trial
    const checkoutRes = await api("POST", "/api/subscription/checkout", {
      token: trialToken,
      body: {
        packageId: pkgId,
        method: "QRIS"
      }
    });
    eq(checkoutRes.r.status, 201, "checkout status 201");
    const orderCode = checkoutRes.d.item.code;

    // Panggil webhook simulator dengan payload settlement
    const webhookRes = await api("POST", "/api/subscription/payments/webhook", {
      body: {
        order_id: orderCode,
        transaction_status: "settlement",
        fraud_status: "accept",
        provider: "midtrans"
      }
    });
    eq(webhookRes.r.status, 200, "webhook status 200");
    eq(webhookRes.d.status, "paid", "webhook status paid");

    // Periksa status invoice setelah webhook
    const checkInvoice = db.prepare("SELECT status FROM subscription_payments WHERE code = ?").get(orderCode);
    eq(checkInvoice.status, "paid", "invoice database lunas");
  });

  await t("gallery: siswa dapat mempublikasikan karya Scratch, melihat daftar, detail, dan like", async () => {
    // 1. Siswa upload/publish karya ke galeri
    const pubRes = await api("POST", "/api/gallery/projects", {
      token: trialToken,
      body: {
        title: "Kucing Menari di Pantai",
        category: "Animations",
        description: "Animasi kucing menari di pantai Dieng",
        instructions: "Klik bendera hijau untuk mulai",
        projectData: { targets: [{ name: "Stage" }, { name: "Sprite1" }] }
      }
    });
    eq(pubRes.r.status, 200, "publish project 200");
    const projId = pubRes.d.id;
    ok(projId > 0, "id proyek valid");

    // 2. Publik list galeri
    const listRes = await api("GET", "/api/gallery/projects?category=Animations");
    eq(listRes.r.status, 200, "gallery list 200");
    ok(listRes.d.items.some(p => p.id === projId), "proyek ada di list");

    // 3. Detail proyek
    const detailRes = await api("GET", `/api/gallery/projects/${projId}`);
    eq(detailRes.r.status, 200, "detail project 200");
    eq(detailRes.d.item.title, "Kucing Menari di Pantai", "judul cocok");
    eq(detailRes.d.item.views_count, 1, "view bertambah 1");

    // 4. Like proyek
    const likeRes = await api("POST", `/api/gallery/projects/${projId}/like`, { token: trialToken });
    eq(likeRes.r.status, 200, "like status 200");
    eq(likeRes.d.liked, true, "status liked true");
    eq(likeRes.d.likesCount, 1, "jumlah like 1");
  });

  await t("qris-dynamic: checkout dengan metode QRIS menghasilkan string EMVCo dan URL barcode dinamis", async () => {
    // Siapkan paket jenjang SD
    const pkgRow = db.prepare("SELECT id FROM subscription_packages WHERE grade = 'SD' AND path_key = 'sd_basic'").get();
    const qrisCheckout = await api("POST", "/api/subscription/checkout", {
      token: trialToken,
      body: {
        packageId: pkgRow.id,
        method: "QRIS"
      }
    });
    eq(qrisCheckout.r.status, 201, "checkout qris status 201");
    const inst = qrisCheckout.d.instructions;
    eq(inst.method, "QRIS", "metode instruksi QRIS");
    ok(inst.qrisPayload && inst.qrisPayload.length > 20, "payload QRIS dinamis terbentuk");
    ok(inst.qrImageUrl && inst.qrImageUrl.includes("api.qrserver.com"), "URL gambar barcode QRIS tersedia");
    ok(inst.paymentUrl && inst.paymentUrl.includes("simulator"), "URL pembayaran simulator gateway tersedia");
  });

  await t("qris-admin: setting pembayaran QRIS via Admin dan verifikasi", async () => {
    // 1. Simpan konfigurasi QRIS dari Admin (placeholder merchant)
    const putRes = await api("PUT", "/api/admin/finance/payment-settings", {
      token: adminToken,
      body: {
        settings: {
          qrisActive: true,
          qrisMode: "gateway",
          qrisMerchantName: "RUANG KKA TEST",
          qrisNmid: "ID9999999999999"
        }
      }
    });
    eq(putRes.r.status, 200, "simpan setting QRIS admin 200");

    // 2. Verifikasi endpoint publik metode pembayaran
    const methodsRes = await api("GET", "/api/payment/methods");
    eq(methodsRes.r.status, 200, "GET payment methods 200");
    ok(methodsRes.d.methods.qris.active, "QRIS aktif di metode pembayaran publik");
    ok(methodsRes.d.methods.qris.merchantName === "RUANG KKA TEST", "Nama merchant terupdate");
    ok(methodsRes.d.methods.qris.nmid === "ID9999999999999", "Nmid terupdate");

    // 3. Checkout dengan method QRIS dan verifikasi payload
    const pkgRow = db.prepare("SELECT id FROM subscription_packages WHERE grade = 'SD' AND path_key = 'sd_basic'").get();
    // Buat siswa baru untuk checkout (agar invoice tidak digunakan ulang dari test sebelumnya)
    const newStudentSaltHash = auth.hashPassword("QRISAdminStudent123!");
    const newStudentId = db.prepare(`
      INSERT INTO users (username, email, password_hash, password_salt, role, status, full_name)
      VALUES ('qr_admin_stud', 'qr_admin_stud@diengcyber.com', ?, ?, 'student', 'active', 'QRISTester')
    `).run(newStudentSaltHash.hash, newStudentSaltHash.salt).lastInsertRowid;
    const newStudentToken = auth.createSession(newStudentId);
    const checkout = await api("POST", "/api/subscription/checkout", {
      token: newStudentToken,
      body: { packageId: pkgRow.id, method: "QRIS" }
    });
    eq([200, 201].includes(checkout.r.status), true, "checkout qris status 200/201");
    const payload = checkout.d.instructions.qrisPayload;
    ok(payload && payload.length > 20, "payload QRIS terbentuk");
    // Verifikasi payload memiliki tag 63 + nilai CRC-16 4 karakter hex
    eq(payload.slice(-8, -4), "6304", "payload memuat tag CRC-16 6304");
    ok(/^[0-9A-F]{4}$/.test(payload.slice(-4)), "nilai CRC-16 4 digit hex");
  });

  await t("gallery-moderation: admin dapat melihat list, mengubah status moderasi, dan menghapus proyek", async () => {
    // 1. List admin dengan stats
    const listRes = await api("GET", "/api/admin/gallery/projects", { token: adminToken });
    eq(listRes.r.status, 200, "admin list 200");
    ok(listRes.d.items.length > 0, "proyek ada di list admin");
    ok(listRes.d.stats && listRes.d.stats.total > 0, "stats galeri terhitung");
    const targetProj = listRes.d.items[0];

    // 2. Moderasi status -> featured
    const featRes = await api("PATCH", `/api/admin/gallery/projects/${targetProj.id}/status`, {
      token: adminToken,
      body: { status: "featured" }
    });
    eq(featRes.r.status, 200, "status update 200");
    eq(featRes.d.status, "featured", "status featured");

    // 3. Moderasi status -> hidden
    const hideRes = await api("PATCH", `/api/admin/gallery/projects/${targetProj.id}/status`, {
      token: adminToken,
      body: { status: "hidden" }
    });
    eq(hideRes.r.status, 200, "status update 200");
    eq(hideRes.d.status, "hidden", "status hidden");

    // Pastikan tidak tampil di galeri publik
    const pubList = await api("GET", "/api/gallery/projects");
    ok(!pubList.d.items.some(p => p.id === targetProj.id), "proyek hidden tidak muncul di publik");

    // 4. Admin hapus proyek
    const delRes = await api("DELETE", `/api/admin/gallery/projects/${targetProj.id}`, { token: adminToken });
    eq(delRes.r.status, 200, "delete status 200");
    const checkDeleted = db.prepare("SELECT 1 FROM gallery_projects WHERE id = ?").get(targetProj.id);
    ok(!checkDeleted, "proyek terhapus dari database");
  });

  await t("payment-simulation: simulator sandbox dapat melunasi invoice dan memancarkan status", async () => {
    // Siapkan siswa baru agar memiliki invoice tersendiri
    const simStudentSaltHash = auth.hashPassword("SimStudent123!");
    const simStudentId = db.prepare(`
      INSERT INTO users (username, email, password_hash, password_salt, role, status)
      VALUES ('siswa_sim', 'siswa_sim@diengcyber.com', ?, ?, 'student', 'active')
    `).run(simStudentSaltHash.hash, simStudentSaltHash.salt).lastInsertRowid;
    const simStudentToken = auth.createSession(simStudentId);

    const pkgRow = db.prepare("SELECT id FROM subscription_packages WHERE grade = 'SD' AND path_key = 'sd_basic'").get();
    const simCheckout = await api("POST", "/api/subscription/checkout", {
      token: simStudentToken,
      body: { packageId: pkgRow.id, method: "QRIS" }
    });
    eq(simCheckout.r.status, 201, "checkout simulasi 201");
    const simCode = simCheckout.d.item.code;

    // Trigger simulator sandbox
    const simRes = await api("POST", `/api/subscription/payments/${simCode}/simulate-pay`, {
      body: { status: "paid" }
    });
    eq(simRes.r.status, 200, "simulate status 200");
    eq(simRes.d.status, "paid", "simulated status paid");

    const checkPaid = db.prepare("SELECT status FROM subscription_payments WHERE code = ?").get(simCode);
    eq(checkPaid.status, "paid", "invoice database lunas via simulator");
  });

  await t("curriculum-dynamic: GET /api/curriculum publik, status/headerStyle/sdSlide materi, tasks+goals, dan progres koin task dinamis", async () => {
    // 1. Awal kosong sebelum disimpan
    const emptyPub = await api("GET", "/api/curriculum", { token: adminToken });
    eq(emptyPub.r.status, 200, "GET /api/curriculum awal 200");
    eq(emptyPub.d.exists, false, "exists false");
    eq(emptyPub.d.version, 0, "version 0");

    // 2. Tolak headerStyle berbahaya
    const badStyleRes = await api("PUT", "/api/admin/curriculum", {
      token: adminToken,
      body: {
        version: 0,
        tahap: [{ jenjang: "SD", no: 1, nama: "Basic", ikon: "fa-solid fa-seedling", warna: "#f59e0b" }],
        jalur: [{
          id: "sd-animasi",
          jenjang: "SD",
          tahap: 1,
          nama: "Animasi Sederhana",
          materi: [{
            id: "m-xss",
            judul: "Materi XSS",
            headerStyle: "background:url(javascript:alert(1))",
            html: "<p>Halo</p>"
          }]
        }]
      }
    });
    eq(badStyleRes.r.status, 400, "headerStyle tidak aman ditolak 400");

    // 3. Simpan kurikulum lengkap (status, headerStyle, sdSlide, tasks + declarative goals)
    const putRes = await api("PUT", "/api/admin/curriculum", {
      token: adminToken,
      body: {
        version: 0,
        tahap: [{ jenjang: "SD", no: 1, nama: "Basic", ikon: "fa-solid fa-seedling", warna: "#f59e0b" }],
        jalur: [{
          id: "sd-animasi",
          jenjang: "SD",
          tahap: 1,
          nama: "Animasi Sederhana",
          materi: [
            {
              id: "m-terbit",
              judul: "Materi Terbit",
              status: "terbit",
              headerStyle: "background: linear-gradient(135deg, #059669, #10b981);",
              sdSlide: { title: "Slide 1", emoji: "🎬", desc: "Belajar animasi", materi: ["Langkah 1"], hint: ["Klik bendera"], sukses: ["Karakter jalan"] },
              html: "<p>Terbit</p>"
            },
            {
              id: "m-draft",
              judul: "Materi Draft",
              status: "draft",
              headerStyle: "",
              html: "<p>Draft</p>"
            }
          ],
          tasks: [
            {
              id: "sd-animasi-t99-dyn",
              title: "Misi Gerak Dinamis",
              label: "Berkreasi",
              desc: "Gerakkan karakter 10 langkah dalam loop.",
              poin: 25,
              hint: "Pakai blok forever dan move_steps.",
              type: "interactive",
              goals: [
                { rule: "flag", text: "Pakai blok when flag clicked" },
                { text: "Minimal 3 blok", minBlocks: 3 },
                { text: "Gunakan perulangan berisi gerak", requireLoop: true, insideLoopBlocks: ["move_steps"] }
              ]
            }
          ]
        }]
      }
    });
    eq(putRes.r.status, 200, "PUT /api/admin/curriculum 200");
    eq(putRes.d.version, 1, "version naik menjadi 1");
    const savedJalur = putRes.d.curriculum.jalur[0];
    eq(savedJalur.materi[0].status, "terbit", "status materi terbit dipertahankan");
    eq(savedJalur.materi[1].status, "draft", "status materi draft dipertahankan");
    eq(savedJalur.materi[0].headerStyle, "background: linear-gradient(135deg, #059669, #10b981);", "headerStyle dipertahankan");
    eq(savedJalur.materi[0].sdSlide.emoji, "🎬", "sdSlide dipertahankan");
    eq(savedJalur.tasks.length, 1, "tasks tersimpan");
    eq(savedJalur.tasks[0].goals.length, 3, "goals deklaratif tersimpan");

    // 4. GET /api/curriculum publik menyaring draft dan mengembalikan tasks + goals
    const pubRes = await api("GET", "/api/curriculum", { token: adminToken });
    eq(pubRes.r.status, 200, "GET /api/curriculum 200");
    eq(pubRes.d.exists, true, "exists true");
    eq(pubRes.d.version, 1, "version 1");
    const pubJalur = pubRes.d.curriculum.jalur[0];
    eq(pubJalur.materi.length, 1, "materi draft tersaring dari endpoint publik");
    eq(pubJalur.materi[0].id, "m-terbit", "hanya materi terbit yang muncul");
    eq(pubJalur.tasks[0].id, "sd-animasi-t99-dyn", "task dinamis tampil di endpoint publik");
    eq(pubJalur.tasks[0].goals[2].requireLoop, true, "goal requireLoop utuh");

    // 5. Siswa menyelesaikan task dinamis & menerima koin sesuai poin task (25 + bonus 5 = 30)
    const dynSaltHash = auth.hashPassword("DynStudent123!");
    const dynUserId = db.prepare(`
      INSERT INTO users (username, email, password_hash, password_salt, role, status, allowed_grades)
      VALUES ('siswa_dyn', 'siswa_dyn@diengcyber.com', ?, ?, 'student', 'active', '["SD"]')
    `).run(dynSaltHash.hash, dynSaltHash.salt).lastInsertRowid;
    const dynToken = auth.createSession(dynUserId);

    const progRes = await api("POST", "/api/progress/siswa_dyn", {
      token: dynToken,
      body: { taskId: "sd-animasi-t99-dyn", completed: true }
    });
    eq(progRes.r.status, 200, "POST progress task dinamis 200");
    eq(progRes.d.points, 30, "poin siswa 25 + bonus 5 = 30");
    eq(progRes.d.earned.base, 25, "base points sesuai kurikulum dinamis");
  });

  await t("curriculum: header Cache-Control & ETag", async () => {
    // 1. GET dengan sesi (cookie): kurikulum kini di balik login, jadi cache
    //    harus "private" (bukan public) agar tak tersaji ke pengunjung lain.
    const get1 = await fetch(`http://127.0.0.1:3199/api/curriculum`, { headers: { Cookie: "dcc_session=" + adminToken } });
    const headers1 = get1.headers;
    eq(get1.status, 200, "status");
    eq(headers1.get("Cache-Control"), "private, max-age=300, must-revalidate", "Cache-Control");
    ok(headers1.get("ETag"), "ETag ada (Express otomatis)");
  });

  await t("tanya-mentor: siswa kirim pertanyaan, mentor ter-scope jenjang-tahap membalas, siswa selesai", async () => {
    // Buat 2 siswa (SD tahap 1 & SMP tahap 2) dan 1 instruktur khusus SD tahap 1
    const pass = auth.hashPassword("MentorTest123!");
    const siswaSdId = Number(db.prepare(`
      INSERT INTO users (username, email, password_hash, password_salt, role, status, full_name, allowed_grades)
      VALUES ('tm_sd', 'tm_sd@diengcyber.com', ?, ?, 'student', 'active', 'Budi SD', '["SD"]')
    `).run(pass.hash, pass.salt).lastInsertRowid);
    const siswaSmpId = Number(db.prepare(`
      INSERT INTO users (username, email, password_hash, password_salt, role, status, full_name, allowed_grades)
      VALUES ('tm_smp', 'tm_smp@diengcyber.com', ?, ?, 'student', 'active', 'Sari SMP', '["SMP"]')
    `).run(pass.hash, pass.salt).lastInsertRowid);
    const mentorSdId = Number(db.prepare(`
      INSERT INTO users (username, email, password_hash, password_salt, role, status, full_name, allowed_grades)
      VALUES ('tm_mentor_sd', 'tm_mentor_sd@diengcyber.com', ?, ?, 'instruktur', 'active', 'Kak Mentor SD', '["SD"]')
    `).run(pass.hash, pass.salt).lastInsertRowid);
    db.prepare("INSERT INTO instructor_stages (instructor_user_id, grade, tahap) VALUES (?, ?, ?)").run(mentorSdId, "SD", 1);

    const siswaSdToken = auth.createSession(siswaSdId);
    const siswaSmpToken = auth.createSession(siswaSmpId);
    const mentorSdToken = auth.createSession(mentorSdId);

    // 1. Siswa SD membuat pertanyaan di SD Tahap 1
    const createSd = await api("POST", "/api/pertanyaan", {
      token: siswaSdToken,
      body: {
        judul: "Kenapa sprite tidak bergerak?",
        isi: "Sudah klik bendera hijau tapi diam saja.",
        grade: "SD",
        tahapNo: 1,
        learningPathName: "Animasi Sederhana",
        lampiran: [{ nama: "Link Proyek", url: "https://ruangkka.id/scratch/12" }]
      }
    });
    eq(createSd.r.status, 201, "POST /api/pertanyaan SD 201");
    const qSdId = createSd.d.item.id;
    eq(createSd.d.item.status, "belum", "status awal belum");
    eq(createSd.d.item.tahapNo, 1, "tahapNo 1");

    // 2. Siswa SMP membuat pertanyaan di SMP Tahap 2
    const createSmp = await api("POST", "/api/pertanyaan", {
      token: siswaSmpToken,
      body: { judul: "Error loop Python", isi: "SyntaxError di baris 4", grade: "SMP", tahapNo: 2 }
    });
    eq(createSmp.r.status, 201, "POST /api/pertanyaan SMP 201");
    const qSmpId = createSmp.d.item.id;

    // 3. Siswa SD hanya melihat pertanyaannya sendiri
    const listSd = await api("GET", "/api/pertanyaan", { token: siswaSdToken });
    eq(listSd.r.status, 200, "GET /api/pertanyaan 200");
    ok(listSd.d.items.some((x) => x.id === qSdId), "siswa SD melihat pertanyaannya");
    ok(!listSd.d.items.some((x) => x.id === qSmpId), "siswa SD tidak melihat pertanyaan siswa SMP");

    // 4. Mentor SD Tahap 1 hanya melihat pertanyaan SD Tahap 1
    const mentorList = await api("GET", "/api/instruktur/pertanyaan", { token: mentorSdToken });
    eq(mentorList.r.status, 200, "GET /api/instruktur/pertanyaan 200");
    ok(mentorList.d.items.some((x) => x.id === qSdId), "mentor melihat pertanyaan SD Tahap 1");
    ok(!mentorList.d.items.some((x) => x.id === qSmpId), "mentor tidak melihat pertanyaan SMP Tahap 2");

    // 5. Mentor SD ditolak jika mencoba membalas pertanyaan SMP Tahap 2
    const forbiddenReply = await api("PATCH", `/api/instruktur/pertanyaan/${qSmpId}`, {
      token: mentorSdToken,
      body: { status: "dijawab", balasan: [{ by: "instruktur", teks: "Coba cek titik dua.", at: new Date().toISOString() }] }
    });
    eq(forbiddenReply.r.status, 403, "mentor di luar scope ditolak 403");

    // 6. Mentor SD membalas pertanyaan SD Tahap 1
    const mentorReply = await api("PATCH", `/api/instruktur/pertanyaan/${qSdId}`, {
      token: mentorSdToken,
      body: {
        status: "dijawab",
        balasan: [{ by: "instruktur", teks: "Pastikan ada blok move 10 steps di dalam forever.", at: new Date().toISOString() }]
      }
    });
    eq(mentorReply.r.status, 200, "PATCH /api/instruktur/pertanyaan 200");
    eq(mentorReply.d.item.status, "dijawab", "status menjadi dijawab");
    eq(mentorReply.d.item.balasan.length, 1, "balasan tersimpan");

    // 7. Siswa SD menandai pertanyaan selesai
    const markDone = await api("PATCH", `/api/pertanyaan/${qSdId}`, {
      token: siswaSdToken,
      body: { status: "selesai" }
    });
    eq(markDone.r.status, 200, "PATCH /api/pertanyaan selesai 200");
    eq(markDone.d.item.status, "selesai", "status menjadi selesai");
  });

  await t("public-packages-and-promos: GET /api/packages & GET /api/subscription/promos tanpa login", async () => {
    const todayWib = new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
    // Tambahkan override paket dari finance_packages & 1 promo aktif + 1 promo nonaktif
    db.prepare(`
      INSERT INTO finance_packages (path_key, harga, aktif)
      VALUES ('SD|Semua jalur', 199000, 1)
      ON CONFLICT(path_key) DO UPDATE SET harga = excluded.harga, aktif = excluded.aktif
    `).run();
    db.prepare(`
      INSERT INTO finance_promos (kode, nama, tipe, nilai, jenjang, mulai, selesai, aktif)
      VALUES
        ('PUBAKTIF10', 'Promo Publik 10%', 'persen', 10, 'SD', ?, ?, 1),
        ('PUBNONAKTIF', 'Promo Nonaktif', 'persen', 50, '', ?, ?, 0)
    `).run(todayWib, todayWib, todayWib, todayWib);

    const pkgRes = await api("GET", "/api/packages");
    eq(pkgRes.r.status, 200, "GET /api/packages 200");
    const sdPkg = pkgRes.d.items.find((x) => x.key === "SD|Semua jalur");
    ok(sdPkg, "paket SD|Semua jalur muncul di GET /api/packages");
    eq(sdPkg.harga, 199000, "harga sinkron dengan finance_packages");

    const promoRes = await api("GET", "/api/subscription/promos");
    eq(promoRes.r.status, 200, "GET /api/subscription/promos 200");
    ok(promoRes.d.items.some((x) => x.kode === "PUBAKTIF10"), "promo aktif muncul");
    ok(!promoRes.d.items.some((x) => x.kode === "PUBNONAKTIF"), "promo nonaktif tidak bocor");
  });

  const passed = results.filter((r) => r[0] === "PASS").length;
  for (const [status, name] of results) console.log(`${status}  ${name}`);
  console.log(`\n${passed}/${results.length} lolos`);
  child.kill();
  db.close();
  try { fs.unlinkSync(TMPDB); } catch {}
  if (passed !== results.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
