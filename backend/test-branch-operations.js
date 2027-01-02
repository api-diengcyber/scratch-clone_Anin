"use strict";

const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");

process.env.NODE_ENV = "test";
process.env.PORT = "3203";
process.env.SESSION_SECRET = "test-secret-branch-ops-2027";
const TMPDB = path.join(require("os").tmpdir(), `dcc-test-branch-ops-${Date.now()}.sqlite`);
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
  const r = await fetch(`http://127.0.0.1:3203${urlPath}`, {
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
  const graduationService = require("./graduation-service");
  const child = spawn("node", ["server.js"], {
    cwd: __dirname,
    env: { ...process.env, DB_PATH: TMPDB, PORT: "3203" },
    stdio: "ignore"
  });

  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch("http://127.0.0.1:3203/api/health");
      if (res.ok) break;
    } catch (_) {}
    await new Promise((r) => setTimeout(r, 200));
  }

  const adminHash = auth.hashPassword("AdminOps123!");
  const adminId = Number(db.prepare(`
    INSERT INTO users (username, email, password_hash, password_salt, role, status)
    VALUES ('admin_ops', 'admin_ops@diengcyber.com', ?, ?, 'admin', 'active')
  `).run(adminHash.hash, adminHash.salt).lastInsertRowid);
  const adminToken = auth.createSession(adminId);

  const branchA = Number(db.prepare(`
    INSERT INTO cabang_kka (nama_cabang, penanggung_jawab, alamat, kecamatan, kota, provinsi, no_wa, email, status)
    VALUES ('Cabang Purwokerto', 'Budi', 'Jl. Sudirman', 'Purwokerto Timur', 'Banyumas', 'Jawa Tengah', '0811111111', 'pwt@kka.id', 'approved')
  `).run().lastInsertRowid);

  const branchB = Number(db.prepare(`
    INSERT INTO cabang_kka (nama_cabang, penanggung_jawab, alamat, kecamatan, kota, provinsi, no_wa, email, status)
    VALUES ('Cabang Semarang', 'Sari', 'Jl. Pemuda', 'Semarang Tengah', 'Semarang', 'Jawa Tengah', '0822222222', 'smg@kka.id', 'approved')
  `).run().lastInsertRowid);

  let tokenAdminA = null;
  let tokenAdminB = null;
  let studentAId = null;
  let instructorAId = null;

  await t("branch-ops: admin pusat membuat akun admin cabang A & B", async () => {
    const resA = await api("POST", `/api/admin/branches/${branchA}/admins`, {
      token: adminToken,
      body: {
        username: "admin_pwt",
        email: "admin_pwt@kka.id",
        fullName: "Admin Purwokerto",
        password: "Password123!"
      }
    });
    eq(resA.r.status, 201, "create branch admin A");
    eq(resA.d.data.branchId, branchA, "branchId A");
    eq(resA.d.data.isBranchAdmin, true, "isBranchAdmin A");
    tokenAdminA = auth.createSession(resA.d.data.id);

    const resB = await api("POST", `/api/admin/branches/${branchB}/admins`, {
      token: adminToken,
      body: {
        username: "admin_smg",
        email: "admin_smg@kka.id",
        fullName: "Admin Semarang",
        password: "Password123!"
      }
    });
    eq(resB.r.status, 201, "create branch admin B");
    tokenAdminB = auth.createSession(resB.d.data.id);
  });

  await t("branch-ops: admin cabang A mengelola siswa & instruktur, terisolasi dari cabang B", async () => {
    const meA = await api("GET", "/api/branch-admin/me", { token: tokenAdminA });
    eq(meA.r.status, 200, "me A");
    eq(meA.d.data.namaCabang, "Cabang Purwokerto", "namaCabang A");

    const stuRes = await api("POST", "/api/branch-admin/students", {
      token: tokenAdminA,
      body: {
        username: "siswa_pwt_1",
        email: "siswa_pwt_1@kka.id",
        fullName: "Andi Purwokerto",
        password: "Password123!"
      }
    });
    eq(stuRes.r.status, 201, "create student A");
    studentAId = stuRes.d.data.id;
    eq(stuRes.d.data.branchId, branchA, "student branchId");

    const insRes = await api("POST", "/api/branch-admin/instructors", {
      token: tokenAdminA,
      body: {
        username: "ins_pwt_1",
        email: "ins_pwt_1@kka.id",
        fullName: "Instruktur Purwokerto",
        password: "Password123!"
      }
    });
    eq(insRes.r.status, 201, "create instructor A");
    instructorAId = insRes.d.data.id;

    // Siswa tidak boleh akses /api/branch-admin/*
    const stuToken = auth.createSession(studentAId);
    const forbidden = await api("GET", "/api/branch-admin/students", { token: stuToken });
    eq(forbidden.r.status, 403, "student ditolak 403");

    // Admin Cabang B tidak melihat siswa/instruktur Cabang A
    const listB = await api("GET", "/api/branch-admin/students", { token: tokenAdminB });
    eq(listB.r.status, 200, "list B");
    eq(listB.d.total, 0, "cabang B kosong");

    const listA = await api("GET", "/api/branch-admin/students", { token: tokenAdminA });
    eq(listA.d.total, 1, "cabang A ada 1 siswa");
  });

  await t("branch-ops: sertifikat siswa cabang mencatat branch_id & branch_name", async () => {
    const grad = graduationService.recordGraduation(db, {
      studentUserId: studentAId,
      grade: "SD",
      learningPathKey: "SD|Scratch Dasar",
      learningPathName: "Scratch Dasar",
      finalScore: 95
    });
    ok(grad, "graduation recorded");
    eq(Number(grad.branch_id), branchA, "grad branch_id");
    eq(grad.branch_name, "Cabang Purwokerto", "grad branch_name");

    const certsA = await api("GET", "/api/branch-admin/certificates", { token: tokenAdminA });
    eq(certsA.r.status, 200, "certs A");
    eq(certsA.d.total, 1, "1 sertifikat di cabang A");
    eq(certsA.d.items[0].branchName, "Cabang Purwokerto", "branchName di sertifikat");

    const certsB = await api("GET", "/api/branch-admin/certificates", { token: tokenAdminB });
    eq(certsB.d.total, 0, "0 sertifikat di cabang B");
  });

  await t("branch-ops: instruktur cabang hanya melihat siswa di cabangnya", async () => {
    const stuBHash = auth.hashPassword("Password123!");
    const studentBId = Number(db.prepare(`
      INSERT INTO users (username, email, password_hash, password_salt, full_name, role, status, branch_id)
      VALUES ('siswa_smg_1', 'siswa_smg_1@kka.id', ?, ?, 'Budi Semarang', 'student', 'active', ?)
    `).run(stuBHash.hash, stuBHash.salt, branchB).lastInsertRowid);

    db.prepare("INSERT INTO instructor_students (student_user_id, instructor_user_id, grade, tahap) VALUES (?, ?, 'SD', 1)").run(studentAId, instructorAId);
    db.prepare("INSERT INTO instructor_students (student_user_id, instructor_user_id, grade, tahap) VALUES (?, ?, 'SD', 1)").run(studentBId, instructorAId);

    const insToken = auth.createSession(instructorAId);
    const res = await api("GET", "/api/instruktur/siswa", { token: insToken });
    eq(res.r.status, 200, "instruktur siswa 200");
    eq(res.d.items.length, 1, "hanya 1 siswa dari cabang A");
    eq(Number(res.d.items[0].id), studentAId, "siswa adalah siswa cabang A");

    const detailCross = await api("GET", `/api/instruktur/siswa/${studentBId}`, { token: insToken });
    eq(detailCross.r.status, 404, "detail siswa cabang lain ditolak 404");

    const detailOwn = await api("GET", `/api/instruktur/siswa/${studentAId}`, { token: insToken });
    eq(detailOwn.r.status, 200, "detail siswa cabang sendiri 200");

    const reportCross = await api("POST", `/api/instruktur/siswa/${studentBId}/send-report-email`, {
      token: insToken,
      body: {}
    });
    eq(reportCross.r.status, 404, "kirim rapor siswa cabang lain ditolak 404");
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
