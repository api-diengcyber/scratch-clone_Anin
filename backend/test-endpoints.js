// backend/test-endpoints.js — langkah 3: testing endpoint utama (mode dummy, tanpa Firebase).
// Membuat DB temp, seed 1 modul+task, spawn server di port temp, lalu uji endpoint.
// Jalankan: node backend/test-endpoints.js
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");

const BACKEND = __dirname;
const PORT = 3101;
const TMPDB = path.join(os.tmpdir(), `dcc-test-${process.pid}.sqlite`);
try { fs.unlinkSync(TMPDB); } catch (e) {}

process.env.DB_PATH = TMPDB;
process.env.PORT = String(PORT);
process.env.NODE_ENV = "test";

// Seed minimal langsung via better-sqlite3 (schema dibuat otomatis oleh database.js)
const db = require("./database");
db.prepare("INSERT OR IGNORE INTO modules (grade, module_id) VALUES (?, ?)").run("SMP", "testmod");
db.prepare(`INSERT OR IGNORE INTO tasks (grade, module_id, task_id, task_index, title, steps, is_project, requires_submission, points, editor_url)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run("SMP", "testmod", "testmod:0", 0, "Task Uji", JSON.stringify(["langkah 1"]), 0, 0, 10, null);
db.prepare(`INSERT OR IGNORE INTO tasks (grade, module_id, task_id, task_index, title, steps, is_project, requires_submission, points, editor_url)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run("SMP", "testmod", "testmod:project", 1, "Project Uji", JSON.stringify(["buat"]), 1, 0, 50, null);
db.prepare("INSERT OR IGNORE INTO materials (grade, module_id, lesson_index, path) VALUES (?, ?, ?, ?)").run("SMP", "testmod", 0, "/SMP/materi/uji.html");

// User + sesi untuk menguji gate konten (kurikulum & materi). Dibuat sebelum
// server di-spawn agar tidak rebutan lock dengan proses server.
const auth = require("./auth");
function addGateUser(username, role, accountType, trialTrackId) {
  const info = db.prepare(`INSERT INTO users (username, email, role, account_type, trial_track_id, status, must_change_password)
    VALUES (?, ?, ?, ?, ?, 'active', 0)`).run(username, `${username}@example.com`, role, accountType, trialTrackId);
  return Number(info.lastInsertRowid);
}
const gateAdminToken = auth.createSession(addGateUser("gate-admin", "admin", null, null));
const gateFreeToken = auth.createSession(addGateUser("gate-free", "student", "free", null));
const gateTrialToken = auth.createSession(addGateUser("gate-trial", "student", "trial", "smp_ai"));
const cookie = (tok) => ({ Cookie: `dcc_session=${tok}` });

const child = spawn("node", ["server.js"], { cwd: BACKEND, env: { ...process.env, DB_PATH: TMPDB, PORT: String(PORT), NODE_ENV: "test" } });
let out = "";
child.stdout.on("data", (d) => { out += d; });
child.stderr.on("data", (d) => { out += d; });

function waitReady() {
  return new Promise((resolve, reject) => {
    const t0 = Date.now();
    const iv = setInterval(() => {
      if (out.includes("Server siap digunakan") || out.includes("Server siap digunakan.")) { clearInterval(iv); resolve(); }
      else if (Date.now() - t0 > 90000) { clearInterval(iv); reject(new Error("Server tidak siap. Output:\n" + out)); }
    }, 200);
  });
}

const results = [];
async function t(name, fn) {
  try { await fn(); results.push(["PASS", name]); }
  catch (e) { results.push(["FAIL", name + " — " + e.message]); }
}
function eq(a, b, msg) { if (a !== b) throw new Error(`${msg}: dapat ${JSON.stringify(a)}, harap ${JSON.stringify(b)}`); }
async function j(res) { const txt = await res.text(); try { return JSON.parse(txt); } catch (e) { throw new Error(`bukan JSON (HTTP ${res.status}): ${txt.slice(0, 120)}`); } }
const B = `http://localhost:${PORT}`;

(async () => {
  await waitReady();

  await t("health 200 envelope", async () => {
    const r = await fetch(`${B}/api/health`); const d = await j(r);
    eq(r.status, 200, "status"); eq(d.ok, true, "ok");
  });
  await t("modules tanpa sesi -> 401", async () => {
    const r = await fetch(`${B}/api/modules/SMP`); eq(r.status, 401, "status");
  });
  await t("modules uppercase", async () => {
    const r = await fetch(`${B}/api/modules/SMP`, { headers: cookie(gateFreeToken) }); const d = await j(r);
    eq(r.status, 200, "status"); eq(Array.isArray(d.modules), true, "modules array");
  });
  await t("modules lowercase dinormalisasi", async () => {
    const r = await fetch(`${B}/api/modules/smp`, { headers: cookie(gateFreeToken) }); eq(r.status, 200, "status");
  });
  await t("modules grade ngawur -> 400", async () => {
    const r = await fetch(`${B}/api/modules/XXX`, { headers: cookie(gateFreeToken) }); const d = await j(r);
    eq(r.status, 400, "status"); eq(d.ok, false, "ok"); eq(d.code, "VALIDATION_ERROR", "code");
  });
  await t("tasks tanpa sesi -> 401", async () => {
    let r = await fetch(`${B}/api/tasks/SMP/testmod`); eq(r.status, 401, "by module");
    r = await fetch(`${B}/api/tasks`); eq(r.status, 401, "all tasks");
  });
  await t("tasks by module shape", async () => {
    const r = await fetch(`${B}/api/tasks/SMP/testmod`, { headers: cookie(gateFreeToken) }); const d = await j(r);
    eq(r.status, 200, "status"); eq(d.tasks.length, 2, "jumlah"); eq(d.tasks[0].task_id, "testmod:0", "task_id"); eq(d.tasks[1].points, 50, "points project");
  });
  await t("materials by module shape", async () => {
    const r = await fetch(`${B}/api/materials/SMP/testmod`, { headers: cookie(gateFreeToken) }); const d = await j(r);
    eq(r.status, 200, "status"); eq(d.materials[0].path, "/SMP/materi/uji.html", "path");
  });
  await t("progress tanpa token -> 401 envelope", async () => {
    const r = await fetch(`${B}/api/progress/budi`); const d = await j(r);
    eq(r.status, 401, "status"); eq(d.ok, false, "ok");
  });
  await t("ai tanpa token -> 401", async () => {
    const r = await fetch(`${B}/api/ai/tutor`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: "halo" }) });
    eq(r.status, 401, "status");
  });
  await t("login kosong -> 400 (bukan 500 HTML)", async () => {
    const r = await fetch(`${B}/api/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
    const d = await j(r); eq(r.status, 400, "status"); eq(d.code, "VALIDATION_ERROR", "code");
  });
  await t("login password non-string -> 400 (regresi TypeError)", async () => {
    const r = await fetch(`${B}/api/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "budi", password: 123 }) });
    const d = await j(r); eq(r.status, 400, "status"); eq(d.code, "VALIDATION_ERROR", "code");
  });
  await t("register kosong -> 400", async () => {
    const r = await fetch(`${B}/api/auth/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "u1" }) });
    eq(r.status, 400, "status");
  });
  await t("route ngawur -> 404 envelope", async () => {
    const r = await fetch(`${B}/api/tidak-ada`); const d = await j(r);
    eq(r.status, 404, "status"); eq(d.code, "NOT_FOUND", "code");
  });
  await t("dev progress GET (mode dummy)", async () => {
    const r = await fetch(`${B}/api/dev/progress`); const d = await j(r);
    eq(r.status, 200, "status"); eq(d.username, "dev", "user");
  });
  await t("dev progress POST valid", async () => {
    const r = await fetch(`${B}/api/dev/progress`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ taskId: "testmod:0", completed: true }) });
    const d = await j(r); eq(r.status, 200, "status"); eq(d.completed, true, "completed");
  });
  await t("dev progress task ngawur -> 404", async () => {
    const r = await fetch(`${B}/api/dev/progress`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ taskId: "ngawur:0", completed: true }) });
    const d = await j(r); eq(r.status, 404, "status"); eq(d.code, "NOT_FOUND", "code");
  });
  await t("dev progress completed non-boolean -> 400", async () => {
    const r = await fetch(`${B}/api/dev/progress`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ taskId: "testmod:0", completed: "ya" }) });
    eq(r.status, 400, "status");
  });
  await t("dev points POST negatif -> 400", async () => {
    const r = await fetch(`${B}/api/dev/points`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ total: -5 }) });
    eq(r.status, 400, "status");
  });
  await t("dev points roundtrip", async () => {
    let r = await fetch(`${B}/api/dev/points`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ total: 42 }) });
    eq(r.status, 200, "post");
    r = await fetch(`${B}/api/dev/points`); const d = await j(r);
    eq(d.total, 42, "total");
  });
  await t("ai tanpa smpTask -> 403 (bukan 500)", async () => {
    // register user dummy untuk token
    let r = await fetch(`${B}/api/auth/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "aitest", password: "abcd1234" }) });
    let d = await j(r);
    const hdr = { Authorization: "Bearer " + d.token, "Content-Type": "application/json" };
    r = await fetch(`${B}/api/ai/tutor`, { method: "POST", headers: hdr, body: JSON.stringify({ message: "halo" }) });
    d = await j(r); eq(r.status, 403, "status"); eq(d.code, "TUTOR_NOT_ALLOWED", "code");
  });
  await t("ai modul non-AI (py1) -> 403", async () => {
    let r = await fetch(`${B}/api/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "aitest", password: "abcd1234" }) });
    let d = await j(r);
    const hdr = { Authorization: "Bearer " + d.token, "Content-Type": "application/json" };
    r = await fetch(`${B}/api/ai/tutor`, { method: "POST", headers: hdr, body: JSON.stringify({ message: "halo", smpTask: { nodeId: "py1", taskIndex: 0, judul: "x", langkah: ["a"] } }) });
    d = await j(r); eq(r.status, 403, "status"); eq(d.code, "TUTOR_NOT_ALLOWED", "code");
  });
  await t("ai modul ai1 lolos gate (gagal di key/mock, bukan 403)", async () => {
    let r = await fetch(`${B}/api/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "aitest", password: "abcd1234" }) });
    let d = await j(r);
    const hdr = { Authorization: "Bearer " + d.token, "Content-Type": "application/json" };
    r = await fetch(`${B}/api/ai/tutor`, { method: "POST", headers: hdr, body: JSON.stringify({ message: "halo", smpTask: { nodeId: "ai1", taskIndex: 0, judul: "x", langkah: ["a"] } }) });
    if (r.status === 403) throw new Error("ai1 ikut ditolak");
  });
  await t("complete mengkredit koin (10+5)", async () => {
    let r = await fetch(`${B}/api/auth/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "pointer", password: "abcd1234" }) });
    let d = await j(r);
    const hdr = { Authorization: "Bearer " + d.token, "Content-Type": "application/json" };
    r = await fetch(`${B}/api/progress/pointer`, { method: "POST", headers: hdr, body: JSON.stringify({ taskId: "testmod:0", completed: true }) });
    d = await j(r); eq(d.points, 15, "kredit 10+5"); eq(d.earned.base, 10, "base"); eq(d.earned.bonus, 5, "bonus");
    r = await fetch(`${B}/api/points/pointer`, { headers: hdr }); d = await j(r);
    eq(d.total, 15, "total 10+5");
  });
  await t("complete ganda tidak dobel", async () => {
    let r = await fetch(`${B}/api/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "pointer", password: "abcd1234" }) });
    let d = await j(r);
    const hdr = { Authorization: "Bearer " + d.token, "Content-Type": "application/json" };
    r = await fetch(`${B}/api/progress/pointer`, { method: "POST", headers: hdr, body: JSON.stringify({ taskId: "testmod:0", completed: true }) });
    d = await j(r); eq(d.points, 15, "tetap");
  });
  await t("project mengkredit 55 + uncheck mendebit", async () => {
    let r = await fetch(`${B}/api/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "pointer", password: "abcd1234" }) });
    let d = await j(r);
    const hdr = { Authorization: "Bearer " + d.token, "Content-Type": "application/json" };
    r = await fetch(`${B}/api/progress/pointer`, { method: "POST", headers: hdr, body: JSON.stringify({ taskId: "testmod:project", completed: true }) });
    d = await j(r); eq(d.points, 70, "15+55");
    r = await fetch(`${B}/api/progress/pointer`, { method: "POST", headers: hdr, body: JSON.stringify({ taskId: "testmod:0", completed: false }) });
    d = await j(r); eq(d.points, 55, "debit 15");
  });
  await t("POST points mentah -> 410", async () => {
    let r = await fetch(`${B}/api/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "pointer", password: "abcd1234" }) });
    let d = await j(r);
    const hdr = { Authorization: "Bearer " + d.token, "Content-Type": "application/json" };
    r = await fetch(`${B}/api/points/pointer`, { method: "POST", headers: hdr, body: JSON.stringify({ total: 999999 }) });
    d = await j(r); eq(r.status, 410, "status"); eq(d.code, "GONE", "code");
    r = await fetch(`${B}/api/points/pointer`, { headers: hdr }); d = await j(r);
    eq(d.total, 55, "total tak berubah");
  });
  await t("gagal dulu -> tanpa bonus", async () => {
    let r = await fetch(`${B}/api/auth/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "bonustest", password: "abcd1234" }) });
    let d = await j(r);
    const hdr = { Authorization: "Bearer " + d.token, "Content-Type": "application/json" };
    r = await fetch(`${B}/api/attempts/bonustest`, { method: "POST", headers: hdr, body: JSON.stringify({ taskId: "testmod:0" }) });
    d = await j(r); eq(d.fails, 1, "fails");
    r = await fetch(`${B}/api/progress/bonustest`, { method: "POST", headers: hdr, body: JSON.stringify({ taskId: "testmod:0", completed: true }) });
    d = await j(r); eq(d.points, 10, "tanpa bonus"); eq(d.earned.bonus, 0, "bonus 0");
  });
  await t("bonus hanya sekali (uncheck lalu ulangi)", async () => {
    let r = await fetch(`${B}/api/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "bonustest", password: "abcd1234" }) });
    let d = await j(r);
    const hdr = { Authorization: "Bearer " + d.token, "Content-Type": "application/json" };
    r = await fetch(`${B}/api/progress/bonustest`, { method: "POST", headers: hdr, body: JSON.stringify({ taskId: "testmod:project", completed: true }) });
    d = await j(r); eq(d.points, 65, "10+55"); eq(d.earned.bonus, 5, "bonus project");
    r = await fetch(`${B}/api/progress/bonustest`, { method: "POST", headers: hdr, body: JSON.stringify({ taskId: "testmod:project", completed: false }) });
    d = await j(r); eq(d.points, 10, "debit 55"); eq(d.earned.bonus, -5, "debit bonus");
    r = await fetch(`${B}/api/progress/bonustest`, { method: "POST", headers: hdr, body: JSON.stringify({ taskId: "testmod:project", completed: true }) });
    d = await j(r); eq(d.points, 65, "bonus kembali saat re-complete"); eq(d.earned.bonus, 0, "earned bonus 0 (bonus tak digandakan)");
  });
  await t("attempts task ngawur -> 404", async () => {
    let r = await fetch(`${B}/api/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "bonustest", password: "abcd1234" }) });
    let d = await j(r);
    const hdr = { Authorization: "Bearer " + d.token, "Content-Type": "application/json" };
    r = await fetch(`${B}/api/attempts/bonustest`, { method: "POST", headers: hdr, body: JSON.stringify({ taskId: "ngawur:0" }) });
    eq(r.status, 404, "status");
  });
  await t("dev attempts roundtrip", async () => {
    let r = await fetch(`${B}/api/dev/attempts`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ taskId: "testmod:0" }) });
    let d = await j(r); eq(d.fails, 1, "fails");
  });
  await t("filter progress ?grade=", async () => {
    let r = await fetch(`${B}/api/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "pointer", password: "abcd1234" }) });
    let d = await j(r);
    const hdr = { Authorization: "Bearer " + d.token };
    r = await fetch(`${B}/api/progress/pointer?grade=SMP`, { headers: hdr }); d = await j(r);
    eq(d.progress.length, 2, "2 baris SMP");
    r = await fetch(`${B}/api/progress/pointer?grade=SD`, { headers: hdr }); d = await j(r);
    eq(d.progress.length, 0, "0 baris SD");
    r = await fetch(`${B}/api/progress/pointer?grade=XXX`, { headers: hdr });
    eq(r.status, 400, "grade ngawur 400");
  });
  await t("register sukses -> 201", async () => {
    const r = await fetch(`${B}/api/auth/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: "tester1", password: "abcd1234" }) });
    const d = await j(r); eq(r.status, 201, "status"); eq(d.ok, true, "ok");
    var token = d.token; var user = d.username;
    // auth-me + per-user progress/points + 403 + logout
    let m = await fetch(`${B}/api/auth/me`, { headers: { Authorization: "Bearer " + token } });
    eq(m.status, 200, "me");
    let p = await fetch(`${B}/api/progress/${user}`, { method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: JSON.stringify({ taskId: "testmod:0", completed: true }) });
    eq(p.status, 200, "save progress");
    let g = await fetch(`${B}/api/progress/${user}`, { headers: { Authorization: "Bearer " + token } });
    let gd = await j(g); eq(gd.progress.length, 1, "progress rows");
    let f = await fetch(`${B}/api/progress/oranglain`, { headers: { Authorization: "Bearer " + token } });
    eq(f.status, 403, "same-user 403");
    let bad = await fetch(`${B}/api/progress/${user}`, { method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: JSON.stringify({ taskId: "ngawur:0", completed: true }) });
    eq(bad.status, 404, "task 404");
    let pt = await fetch(`${B}/api/points/${user}`, { method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: JSON.stringify({ total: 10.9 }) });
    eq(pt.status, 410, "points manual 410");
    let lo = await fetch(`${B}/api/auth/logout`, { method: "POST", headers: { Authorization: "Bearer " + token } });
    eq(lo.status, 200, "logout");
    let m2 = await fetch(`${B}/api/auth/me`, { headers: { Authorization: "Bearer " + token } });
    eq(m2.status, 401, "me pasca-logout");
  });
  await t("health database connected", async () => {
    const r = await fetch(`${B}/api/health`); const d = await j(r);
    eq(r.status, 200, "status"); eq(d.database, "connected", "database connected");
  });
  await t("POST attempts with timeSpent", async () => {
    const hdr = { Authorization: "Bearer dummytoken", "Content-Type": "application/json" };
    const r = await fetch(`${B}/api/dev/attempts`, { method: "POST", headers: hdr, body: JSON.stringify({ taskId: "testmod:project", timeSpent: 120 }) });
    const d = await j(r); eq(r.status, 200, "status"); eq(d.fails, 1, "fails"); eq(d.timeSpent, 120, "timeSpent");
  });
  await t("POST attempts timeSpent accumulated", async () => {
    const hdr = { Authorization: "Bearer dummytoken", "Content-Type": "application/json" };
    const r = await fetch(`${B}/api/dev/attempts`, { method: "POST", headers: hdr, body: JSON.stringify({ taskId: "testmod:project", timeSpent: 60 }) });
    const d = await j(r); eq(r.status, 200, "status"); eq(d.fails, 2, "fails incremented"); eq(d.timeSpent, 180, "timeSpent accumulated");
  });
  await t("security headers present", async () => {
    const r = await fetch(`${B}/api/health`);
    eq(r.headers.get("x-content-type-options"), "nosniff", "nosniff header");
    eq(r.headers.get("x-frame-options"), "DENY", "DENY header");
    const csp = r.headers.get("content-security-policy") || "";
    for (const token of [
      "cdn.jsdelivr.net",            // Pyodide, php-wasm, ikon emoji
      "cdnjs.cloudflare.com",        // Font Awesome, MDB, three.js
      "fonts.googleapis.com",        // CSS Google Fonts
      "fonts.gstatic.com",           // file Google Fonts
      "'wasm-unsafe-eval'",          // kompilasi WebAssembly
      "worker-src 'self' blob:",     // Web Worker Pyodide/php-wasm
    ]) eq(csp.includes(token), true, `CSP memuat ${token}`);
  });
  await t("static: /backend/.env tidak tersaji -> 404", async () => {
    const r = await fetch(`${B}/backend/.env`);
    eq(r.status, 404, "status");
  });
  await t("static: file sqlite tidak tersaji -> 404", async () => {
    const r = await fetch(`${B}/backend/database.sqlite`);
    eq(r.status, 404, "status");
  });
  await t("static: /.git tidak tersaji -> 404", async () => {
    const r = await fetch(`${B}/.git/config`);
    eq(r.status, 404, "status");
  });
  await t("static: /users/package.json tidak tersaji (bypass ditutup) -> 404", async () => {
    const r = await fetch(`${B}/users/package.json`);
    eq(r.status, 404, "status");
  });
  await t("static: /users/node_modules tidak tersaji (bypass ditutup) -> 404", async () => {
    const r = await fetch(`${B}/users/node_modules/.package-lock.json`);
    eq(r.status, 404, "status");
  });
  await t("static: aset sah /shared masih tersaji -> 200", async () => {
    const r = await fetch(`${B}/shared/js/auth-guard.js`);
    eq(r.status, 200, "status");
  });
  await t("static: /scripts tidak tersaji -> 404", async () => {
    const r = await fetch(`${B}/scripts/build-scratch.js`);
    eq(r.status, 404, "status");
  });
  await t("static: dokumen .md tidak tersaji -> 404", async () => {
    const r = await fetch(`${B}/ANALISIS_INTEGRASI.md`);
    eq(r.status, 404, "status");
  });
  await t("static: backup .zip tidak tersaji -> 404", async () => {
    const r = await fetch(`${B}/jadwal/backup-instruktur-sesi.zip`);
    eq(r.status, 404, "status");
  });
  await t("static: aset .json sah (starter tool) tetap tersaji -> 200", async () => {
    const r = await fetch(`${B}/tools/Scratch/starters/animate-an-adventure-game/starter.json`);
    eq(r.status, 200, "status");
  });

  // ---------------- gate konten pembelajaran ----------------
  await t("konten: /kurikulum tanpa sesi -> 401", async () => {
    const r = await fetch(`${B}/kurikulum/data/jalur-data-smp.js`);
    eq(r.status, 401, "status");
  });
  await t("konten: /kurikulum dengan sesi siswa -> 200", async () => {
    const r = await fetch(`${B}/kurikulum/data/jalur-data-smp.js`, { headers: cookie(gateFreeToken) });
    eq(r.status, 200, "status");
  });
  await t("konten: materi tanpa sesi -> 401", async () => {
    const r = await fetch(`${B}/SMP/materi/3D/d1-t1.html`);
    eq(r.status, 401, "status");
  });
  await t("konten: materi dengan sesi siswa free -> 200", async () => {
    const r = await fetch(`${B}/SMP/materi/3D/d1-t1.html`, { headers: cookie(gateFreeToken) });
    eq(r.status, 200, "status");
  });
  await t("konten: navigasi materi tanpa sesi -> redirect", async () => {
    const r = await fetch(`${B}/SMP/materi/3D/d1-t1.html`, { redirect: "manual", headers: { Accept: "text/html" } });
    eq(r.status, 302, "status");
  });
  await t("konten: trial smp_ai ke materi AI (sesuai jalur) -> 200", async () => {
    const r = await fetch(`${B}/SMP/materi/AI/ai1-t1.html`, { headers: cookie(gateTrialToken) });
    eq(r.status, 200, "status");
  });
  await t("konten: trial smp_ai ke materi 3D (di luar jalur) -> 403", async () => {
    const r = await fetch(`${B}/SMP/materi/3D/d1-t1.html`, { headers: cookie(gateTrialToken) });
    eq(r.status, 403, "status");
  });
  await t("konten: trial smp_ai ke materi SMK (beda jenjang) -> 403", async () => {
    const r = await fetch(`${B}/SMK/materi/Data/da1-t1.html`, { headers: cookie(gateTrialToken) });
    eq(r.status, 403, "status");
  });
  await t("konten: admin bebas akses materi trial manapun -> 200", async () => {
    const r = await fetch(`${B}/SMP/materi/3D/d1-t1.html`, { headers: cookie(gateAdminToken) });
    eq(r.status, 200, "status");
  });

  // ---------------- regresi bypass path (mount /users + encoding) ----------------
  await t("konten: bypass /users/kurikulum tanpa sesi -> 401", async () => {
    const r = await fetch(`${B}/users/kurikulum/data/jalur-data-smp.js`);
    eq(r.status, 401, "status");
  });
  await t("konten: bypass /users/SMP/materi tanpa sesi -> 401", async () => {
    const r = await fetch(`${B}/users/SMP/materi/3D/d1-t1.html`);
    eq(r.status, 401, "status");
  });
  await t("konten: bypass ter-encode /users/%6burikulum -> 401", async () => {
    const r = await fetch(`${B}/users/%6burikulum/data/jalur-data-smp.js`);
    eq(r.status, 401, "status");
  });
  await t("konten: bypass slash ganda /users//kurikulum -> 401", async () => {
    const r = await fetch(`${B}/users//kurikulum/data/jalur-data-smp.js`);
    eq(r.status, 401, "status");
  });
  await t("konten: /users/kurikulum dengan sesi siswa free -> 200", async () => {
    const r = await fetch(`${B}/users/kurikulum/data/jalur-data-smp.js`, { headers: cookie(gateFreeToken) });
    eq(r.status, 200, "status");
  });
  await t("konten: trial smp_ai via /users/SMP/materi 3D -> 403", async () => {
    const r = await fetch(`${B}/users/SMP/materi/3D/d1-t1.html`, { headers: cookie(gateTrialToken) });
    eq(r.status, 403, "status");
  });
  await t("konten: /users/checkout.html (halaman sah) tetap tersaji -> 200", async () => {
    const r = await fetch(`${B}/users/checkout.html`);
    eq(r.status, 200, "status");
  });
  await t("portal: /dashboard.html tanpa sesi -> redirect", async () => {
    const r = await fetch(`${B}/dashboard.html`, { redirect: "manual", headers: { Accept: "text/html" } });
    eq(r.status, 302, "status");
  });
  await t("portal: /users/jadwal/jadwal.html tanpa sesi -> 401", async () => {
    const r = await fetch(`${B}/users/jadwal/jadwal.html`);
    eq(r.status, 401, "status");
  });
  await t("portal: /orangtua/laporan.html tanpa sesi -> 401", async () => {
    const r = await fetch(`${B}/orangtua/laporan.html`);
    eq(r.status, 401, "status");
  });
  await t("portal: /dashboard.html dengan sesi -> 200", async () => {
    const r = await fetch(`${B}/dashboard.html`, { headers: cookie(gateFreeToken) });
    eq(r.status, 200, "status");
  });
  await t("blocklist: bypass ter-encode node_modules -> 404", async () => {
    const r = await fetch(`${B}/users/%6eode_modules/.package-lock.json`);
    eq(r.status, 404, "status");
  });
  await t("blocklist: bypass slash ganda package.json -> 404", async () => {
    const r = await fetch(`${B}/users//package.json`);
    eq(r.status, 404, "status");
  });
  await t("blocklist: bypass ter-encode root %6eode_modules -> 404", async () => {
    const r = await fetch(`${B}/%6eode_modules/.package-lock.json`);
    eq(r.status, 404, "status");
  });
  await t("blocklist: dotfiles (.gitignore, .gitattributes) -> 404", async () => {
    let r = await fetch(`${B}/users/.gitignore`); eq(r.status, 404, "users/.gitignore");
    r = await fetch(`${B}/admin/.gitattributes`); eq(r.status, 404, "admin/.gitattributes");
  });

  // ---------------- gate API konten (cookie) ----------------
  await t("api: /api/curriculum tanpa sesi -> 401", async () => {
    const r = await fetch(`${B}/api/curriculum`);
    eq(r.status, 401, "status");
  });
  await t("api: /api/curriculum dengan sesi -> 200", async () => {
    const r = await fetch(`${B}/api/curriculum`, { headers: cookie(gateFreeToken) });
    eq(r.status, 200, "status");
  });
  await t("api: /api/materials tanpa sesi -> 401", async () => {
    const r = await fetch(`${B}/api/materials`);
    eq(r.status, 401, "status");
  });
  await t("api: /api/materials dengan sesi free memuat testmod", async () => {
    const r = await fetch(`${B}/api/materials?grade=SMP`, { headers: cookie(gateFreeToken) });
    const d = await j(r);
    eq(r.status, 200, "status");
    eq(d.materials.some((m) => m.module_id === "testmod"), true, "testmod tampil untuk akun free");
  });
  await t("api: trial smp_ai ke modul non-AI -> 403", async () => {
    const r = await fetch(`${B}/api/materials/SMP/testmod`, { headers: cookie(gateTrialToken) });
    eq(r.status, 403, "status");
  });
  await t("api: trial smp_ai daftar materi menyaring modul non-AI", async () => {
    const r = await fetch(`${B}/api/materials?grade=SMP`, { headers: cookie(gateTrialToken) });
    const d = await j(r);
    eq(r.status, 200, "status");
    eq(d.materials.some((m) => m.module_id === "testmod"), false, "testmod tersaring untuk trial smp_ai");
  });

  const fails = results.filter((r) => r[0] === "FAIL");
  console.log("");
  for (const [st, nm] of results) console.log(`${st === "PASS" ? "PASS" : "FAIL"}  ${nm}`);
  console.log(`\n${results.length - fails.length}/${results.length} lolos`);
  child.kill(); db.close();
  try { fs.unlinkSync(TMPDB); } catch (e) {}
  try { fs.unlinkSync(TMPDB + "-shm"); } catch (e) {}
  try { fs.unlinkSync(TMPDB + "-wal"); } catch (e) {}
  process.exit(fails.length ? 1 : 0);
})().catch((e) => { console.error("FATAL:", e.message); try { child.kill(); } catch (x) {} process.exit(2); });
