"use strict";

const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");

process.env.NODE_ENV = "test";
process.env.PORT = "3202";
process.env.SESSION_SECRET = "test-secret-branch-2026";
const TMPDB = path.join(require("os").tmpdir(), `dcc-test-branch-${Date.now()}.sqlite`);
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
  const r = await fetch(`http://127.0.0.1:3202${urlPath}`, {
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
    env: { ...process.env, DB_PATH: TMPDB, PORT: "3202" },
    stdio: "ignore"
  });

  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch("http://127.0.0.1:3202/api/health");
      if (res.ok) break;
    } catch (_) {}
    await new Promise((r) => setTimeout(r, 200));
  }

  const adminHash = auth.hashPassword("AdminBr123!");
  const adminId = Number(db.prepare(`
    INSERT INTO users (username, email, password_hash, password_salt, role, status)
    VALUES ('admin_br', 'admin_br@diengcyber.com', ?, ?, 'admin', 'active')
  `).run(adminHash.hash, adminHash.salt).lastInsertRowid);
  const adminToken = auth.createSession(adminId);

  let branchId = null;
  let affCode = null;

  await t("branch: publik mendaftar cabang baru -> 201 pending", async () => {
    const res = await api("POST", "/api/branches", {
      body: {
        namaCabang: "Ruang KKA Purwokerto",
        penanggungJawab: "Budi",
        alamat: "Jl. Sudirman No 10",
        kecamatan: "Purwokerto Timur",
        kota: "Kab. Banyumas",
        provinsi: "Jawa Tengah",
        noWa: "081234567890",
        email: "pwt@ruangkka.com",
        setujuPernyataan: true
      }
    });
    eq(res.r.status, 201, "status");
    eq(res.d.data.status, "pending", "status pending");
    branchId = res.d.data.id;
  });

  await t("branch: publik tidak melihat cabang pending", async () => {
    const res = await api("GET", "/api/branches?status=approved&tampil_beranda=1");
    eq(res.r.status, 200, "status");
    eq(res.d.total, 0, "total 0");
  });

  await t("branch: admin approve + tampilBeranda -> muncul di publik tanpa email", async () => {
    const patch = await api("PATCH", `/api/admin/branches/${branchId}/status`, {
      token: adminToken,
      body: { status: "approved", tampilBeranda: true }
    });
    eq(patch.r.status, 200, "patch status");
    eq(patch.d.data.status, "approved", "approved");

    const pub = await api("GET", "/api/branches?status=approved&tampil_beranda=1");
    eq(pub.r.status, 200, "pub status");
    eq(pub.d.total, 1, "total 1");
    eq(pub.d.items[0].email, undefined, "email tidak boleh bocor di publik");
  });

  await t("affiliates: /api/affiliates/register pending -> login ditolak 403", async () => {
    const reg = await api("POST", "/api/affiliates/register", {
      body: {
        nama: "Rina Wijaya",
        kategori: "Umum",
        noWa: "081398765432",
        email: "rina_sync@example.com",
        password: "Password123!",
        rekening: "BCA 1234567890"
      }
    });
    eq(reg.r.status, 201, "register 201");
    eq(reg.d.data.status, "pending", "pending");
    affCode = reg.d.data.kode;

    const login = await api("POST", "/api/affiliates/login", {
      body: { email: "rina_sync@example.com", password: "Password123!" }
    });
    eq(login.r.status, 403, "login pending ditolak 403");
    eq(login.d.code, "AFFILIATE_PENDING", "code");
  });

  let affToken = null;
  await t("affiliates: admin approve -> login berhasil, update profil, track click, siswa disamarkan", async () => {
    const list = await api("GET", "/api/admin/affiliates", { token: adminToken });
    eq(list.r.status, 200, "admin list");
    const target = list.d.items.find((x) => x.email === "rina_sync@example.com");
    ok(target, "affiliator ada");

    const approve = await api("PATCH", `/api/admin/affiliates/${target.id}`, {
      token: adminToken,
      body: { approvalStatus: "approved" }
    });
    eq(approve.r.status, 200, "approve");
    eq(approve.d.item.approvalStatus, "approved", "approved");

    const login = await api("POST", "/api/affiliates/login", {
      body: { email: "rina_sync@example.com", password: "Password123!" }
    });
    eq(login.r.status, 200, "login ok");
    affToken = login.d.token;
    ok(affToken, "token");

    const upd = await api("PUT", "/api/affiliates/me", {
      token: affToken,
      body: { nama: "Rina Wijaya", noWa: "081398765432", kota: "Wonosobo", rekening: "BCA 1234567890" }
    });
    eq(upd.r.status, 200, "update profil");
    eq(upd.d.data.profileCompleted, true, "profil lengkap");

    const click = await api("POST", "/api/affiliates/track-click", { body: { code: affCode } });
    eq(click.r.status, 200, "track click");

    const student = await api("POST", "/api/auth/register", {
      body: { email: "siswa_ref_sync@example.com", password: "Password123!", fullName: "Andi Pratama", referralCode: affCode }
    });
    eq(student.r.status, 201, "register siswa");

    const me = await api("GET", "/api/affiliates/me", { token: affToken });
    eq(me.r.status, 200, "me");
    eq(me.d.totalKlik, 1, "totalKlik");
    eq(me.d.siswaBawaan.length, 1, "siswaBawaan");
    ok(me.d.siswaBawaan[0].nama.includes("*"), "nama disamarkan");
    eq(me.d.siswaBawaan[0].nama, "A*** P***", "format samaran");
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
