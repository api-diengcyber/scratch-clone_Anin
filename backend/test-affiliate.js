"use strict";

const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");

process.env.NODE_ENV = "test";
process.env.PORT = "3201";
process.env.SESSION_SECRET = "test-secret-affiliate-2026";
const TMPDB = path.join(require("os").tmpdir(), `dcc-test-affiliate-${Date.now()}.sqlite`);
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
  const r = await fetch(`http://127.0.0.1:3201${urlPath}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await r.text();
  let d = {};
  try { d = JSON.parse(text); } catch (_) { d = text; }
  return { r, d };
}

async function main() {
  const db = require("./database");
  const auth = require("./auth");
  const child = spawn("node", ["server.js"], {
    cwd: __dirname,
    env: { ...process.env, DB_PATH: TMPDB, PORT: "3201" },
    stdio: "ignore"
  });

  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch("http://127.0.0.1:3201/api/health");
      if (res.ok) break;
    } catch (_) {}
    await new Promise((r) => setTimeout(r, 200));
  }

  const adminHash = auth.hashPassword("AdminAff123!");
  const adminId = Number(db.prepare(`
    INSERT INTO users (username, email, password_hash, password_salt, role, status)
    VALUES ('admin_aff', 'admin_aff@diengcyber.com', ?, ?, 'admin', 'active')
  `).run(adminHash.hash, adminHash.salt).lastInsertRowid);
  const adminToken = auth.createSession(adminId);

  const pkgId = Number(db.prepare(`
    INSERT INTO subscription_packages (path_key, path_name, grade, months, price, aktif)
    VALUES ('SD|Scratch Dasar', 'Scratch Dasar', 'SD', 1, 150000, 1)
  `).run().lastInsertRowid);

  let affToken = null;
  let affCode = "MITRA2026";
  let student1Id = null;
  let student2Id = null;

  await t("affiliate: daftar affiliator baru berhasil", async () => {
    const res = await api("POST", "/api/affiliate/register", {
      body: {
        email: "mitra1@example.com",
        password: "Password123!",
        fullName: "Kak Mitra",
        phone: "08123456789",
        referralCode: affCode,
        bankName: "Bank Mandiri",
        bankAccount: "1850006575671",
        bankHolder: "Kak Mitra"
      }
    });
    eq(res.r.status, 201, "status");
    ok(res.d.token, "token");
    eq(res.d.affiliate.referralCode, affCode, "referralCode");
    affToken = res.d.token;
  });

  await t("affiliate: validasi kode referral publik", async () => {
    const res = await api("GET", `/api/affiliate/validate/${affCode}`);
    eq(res.r.status, 200, "status");
    eq(res.d.valid, true, "valid");
  });

  await t("affiliate: siswa yang sudah terdaftar tidak bisa daftar sebagai affiliator", async () => {
    const reg = await api("POST", "/api/auth/register", {
      body: { email: "siswa1_aff@example.com", password: "Password123!", referralCode: affCode }
    });
    eq(reg.r.status, 201, "register siswa1");
    student1Id = reg.d.id;

    const dup = await api("POST", "/api/affiliate/register", {
      body: { email: "siswa1_aff@example.com", password: "Password123!" }
    });
    eq(dup.r.status, 403, "status 403");
    eq(dup.d.code, "STUDENT_CANNOT_BE_AFFILIATE", "code");
  });

  await t("affiliate: tracker mencatat siswa1 berstatus registered sebelum bayar", async () => {
    const res = await api("GET", "/api/affiliate/referrals", { token: affToken });
    eq(res.r.status, 200, "status");
    eq(res.d.total, 1, "total referrals");
    eq(res.d.items[0].status, "registered", "status registered");
    eq(res.d.summary.availableBalance, 0, "saldo masih 0");
    eq(res.d.summary.canWithdraw, false, "belum bisa cair");
  });

  await t("affiliate: siswa1 bayar -> komisi 50k masuk, tapi belum bisa cair (baru 1 orang)", async () => {
    const student1Token = auth.createSession(student1Id);
    const chk = await api("POST", "/api/subscription/checkout", {
      token: student1Token,
      body: { packageId: pkgId, method: "Transfer Bank" }
    });
    eq(chk.r.status, 201, "checkout");
    const payId = chk.d.item.id;

    const conf = await api("POST", `/api/admin/subscription/payments/${payId}/confirm`, { token: adminToken });
    eq(conf.r.status, 200, "confirm");

    const me = await api("GET", "/api/affiliate/me", { token: affToken });
    eq(me.d.summary.totalConverted, 1, "totalConverted = 1");
    eq(me.d.summary.availableBalance, 50000, "saldo = 50000");
    eq(me.d.summary.canWithdraw, false, "canWithdraw masih false");

    const wd = await api("POST", "/api/affiliate/withdrawals", { token: affToken, body: { amount: 50000 } });
    eq(wd.r.status, 400, "ditolak sebelum 2 orang");
    eq(wd.d.code, "MIN_CONVERTED_NOT_MET", "code");
  });

  await t("affiliate: siswa2 daftar & bayar -> saldo 100k, bisa cair, admin approve/paid", async () => {
    const reg2 = await api("POST", "/api/auth/register", {
      body: { email: "siswa2_aff@example.com", password: "Password123!", referralCode: affCode }
    });
    eq(reg2.r.status, 201, "register siswa2");
    student2Id = reg2.d.id;

    const student2Token = auth.createSession(student2Id);
    const chk2 = await api("POST", "/api/subscription/checkout", {
      token: student2Token,
      body: { packageId: pkgId, method: "Transfer Bank" }
    });
    eq(chk2.r.status, 201, "checkout2");
    const conf2 = await api("POST", `/api/admin/subscription/payments/${chk2.d.item.id}/confirm`, { token: adminToken });
    eq(conf2.r.status, 200, "confirm2");

    const me = await api("GET", "/api/affiliate/me", { token: affToken });
    eq(me.d.summary.totalConverted, 2, "totalConverted = 2");
    eq(me.d.summary.availableBalance, 100000, "saldo = 100000");
    eq(me.d.summary.canWithdraw, true, "canWithdraw = true");

    const wd = await api("POST", "/api/affiliate/withdrawals", { token: affToken, body: { amount: 100000 } });
    eq(wd.r.status, 201, "ajukan pencairan");
    const wdId = wd.d.withdrawal.id;
    eq(wd.d.summary.availableBalance, 0, "saldo tersedia jadi 0 setelah pengajuan");

    const paid = await api("PATCH", `/api/admin/affiliate-withdrawals/${wdId}`, {
      token: adminToken,
      body: { status: "paid", note: "Sudah ditransfer ke Mandiri" }
    });
    eq(paid.r.status, 200, "admin tandai paid");
    eq(paid.d.item.status, "paid", "status paid");
  });

  await t("affiliate: admin hapus affiliator menghapus sesi, referral, pencairan, dan akun", async () => {
    const delRes = await api("DELETE", "/api/admin/affiliates/1", { token: adminToken });
    eq(delRes.r.status, 200, "hapus affiliator 200");
    eq(delRes.d.deleted, true, "flag deleted");

    const me = await api("GET", "/api/affiliate/me", { token: affToken });
    eq(me.r.status, 401, "token sesi affiliator tidak berlaku lagi");

    const list = await api("GET", "/api/admin/affiliates", { token: adminToken });
    eq(list.r.status, 200, "list admin 200");
    eq(list.d.items.length, 0, "affiliator sudah terhapus dari daftar");

    const delAgain = await api("DELETE", "/api/admin/affiliates/1", { token: adminToken });
    eq(delAgain.r.status, 404, "hapus ulang -> 404");
  });

  child.kill();
  for (const suffix of ["", "-shm", "-wal"]) {
    try { fs.unlinkSync(TMPDB + suffix); } catch (_) {}
  }

  const passed = results.filter((x) => x[0] === "PASS").length;
  console.log(`\n${passed}/${results.length} lolos`);
  if (passed !== results.length) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
