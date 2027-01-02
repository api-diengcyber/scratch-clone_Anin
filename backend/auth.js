const crypto = require("crypto");
const db = require("./database");

// Firebase dimuat hanya saat endpoint Firebase dipakai. Tanpa ini, server
// menunggu inisialisasi Firebase/Firestore di setiap boot (lambat di hosting).
let firebaseAuthCache;

function getFirebaseAuth() {
    if (firebaseAuthCache !== undefined) return firebaseAuthCache;
    try {
        firebaseAuthCache = require("./firebase-admin").firebaseAuth || null;
    } catch (e) {
        console.warn("[WARN] Firebase Admin gagal dimuat:", e.message);
        firebaseAuthCache = null;
    }
    return firebaseAuthCache;
}

// Tiket login berlaku 30 hari.
const SESSION_DAYS = 30;

// ============================================================
// PASSWORD
// ============================================================

function hashPassword(password, salt) {
    const useSalt = salt || crypto.randomBytes(16).toString("hex");
    const hash = crypto.scryptSync(password, useSalt, 64).toString("hex");
    return { salt: useSalt, hash };
}

function verifyPassword(password, salt, expectedHash) {
    const { hash } = hashPassword(password, salt);
    const a = Buffer.from(hash, "hex");
    const b = Buffer.from(expectedHash, "hex");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// ============================================================
// FIREBASE
// ============================================================

// Verifikasi Firebase ID Token.
// Format email yang didukung: <username>@diengcyber.local
async function verifyFirebaseToken(idToken) {
    if (typeof idToken !== "string" || !idToken.trim()) {
        throw new Error("Firebase ID token tidak tersedia.");
    }

    const firebaseAuth = getFirebaseAuth();
    if (!firebaseAuth) throw new Error("Login Firebase belum dikonfigurasi di server.");
    const decoded = await firebaseAuth.verifyIdToken(idToken);

    const email = String(decoded.email || "").trim().toLowerCase();
    if (!email) throw new Error("Akun Firebase tidak memiliki email.");

    const suffix = "@diengcyber.local";
    if (!email.endsWith(suffix)) {
        throw new Error("Format email Firebase tidak dikenali. Gunakan domain @diengcyber.local");
    }

    const username = email.slice(0, -suffix.length);
    if (!username) throw new Error("Username Firebase tidak valid.");

    return { uid: decoded.uid, email, username };
}

// ============================================================
// SESSION
// ============================================================

function sha256(text) {
    return crypto.createHash("sha256").update(text).digest("hex");
}

// `last_seen_at` ditulis SQLite sebagai "YYYY-MM-DD HH:MM:SS" (UTC, tanpa Z).
// new Date() di Node membacanya sebagai waktu lokal, jadi tambahkan T + Z.
function parseSqliteUtc(value) {
    if (!value) return null;
    const text = String(value).trim();
    if (!text) return null;
    if (/[zZ]$|[+-]\d{2}:?\d{2}$/.test(text)) return new Date(text);
    return new Date(text.replace(" ", "T") + "Z");
}

// Batas sesi aktif per akun. Sesi terlama dibuang otomatis supaya tabel tidak
// tumbuh tanpa batas dan perangkat yang hilang tidak menumpuk.
function maxSessionsPerUser() {
    const raw = Number.parseInt(process.env.MAX_SESSIONS_PER_USER, 10);
    return Number.isSafeInteger(raw) && raw >= 0 ? Math.min(raw, 200) : 20;
}

// Idle timeout opsional (default mati agar tidak mengeluarkan pengguna yang
// sudah terbiasa dengan masa sesi absolut dari pengaturan instansi).
function idleTimeoutHours() {
    const raw = Number(process.env.SESSION_IDLE_HOURS);
    return Number.isFinite(raw) && raw > 0 ? Math.min(raw, 24 * 365) : 0;
}

function createSession(userId, { sessionHours, userAgent, ip } = {}) {
    const token = crypto.randomBytes(32).toString("hex");
    const hours = Number(sessionHours);
    const ttlMs = (Number.isFinite(hours) && hours > 0 ? Math.min(hours, 168) * 60 * 60 * 1000 : SESSION_DAYS * 24 * 60 * 60 * 1000);
    const expiresAt = new Date(Date.now() + ttlMs).toISOString();

    const user = db.prepare("SELECT id FROM users WHERE id = ?").get(userId);
    if (!user) throw new Error("User tidak ditemukan saat membuat sesi.");

    const ua = userAgent === undefined || userAgent === null ? null : String(userAgent).slice(0, 400);
    const clientIp = ip === undefined || ip === null ? null : String(ip).slice(0, 80);
    const tokenHash = sha256(token);

    const insert = db.transaction(() => {
        db.prepare(`
            INSERT INTO sessions (token_hash, user_id, expires_at, user_agent, ip, last_seen_at)
            VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        `).run(tokenHash, userId, expiresAt, ua, clientIp);

        const max = maxSessionsPerUser();
        if (max > 0) {
            const rows = db.prepare(`
                SELECT token_hash FROM sessions
                WHERE user_id = ?
                ORDER BY COALESCE(last_seen_at, created_at) DESC, created_at DESC, rowid DESC
            `).all(userId);
            const extra = rows.slice(max);
            if (extra.length) {
                const placeholders = extra.map(() => "?").join(", ");
                db.prepare(`DELETE FROM sessions WHERE token_hash IN (${placeholders})`)
                    .run(...extra.map((row) => row.token_hash));
            }
        }
    });
    insert();

    return token;
}

// Kunci publik sesi untuk ditampilkan/dicabut dari UI. Ini hanya 16 karakter
// pertama hash token, bukan token dan bukan hash penuh.
function sessionKey(token) {
    return token ? sha256(token).slice(0, 16) : null;
}

function listSessions(userId, currentToken) {
    const currentHash = currentToken ? sha256(currentToken) : null;
    return db.prepare(`
        SELECT token_hash, created_at, expires_at, user_agent, ip, last_seen_at
        FROM sessions
        WHERE user_id = ?
        ORDER BY COALESCE(last_seen_at, created_at) DESC, created_at DESC
    `).all(userId).map((row) => ({
        key: row.token_hash.slice(0, 16),
        current: currentHash ? row.token_hash === currentHash : false,
        createdAt: row.created_at || null,
        lastSeenAt: row.last_seen_at || null,
        expiresAt: row.expires_at || null,
        userAgent: row.user_agent || null,
        ip: row.ip || null
    }));
}

// Mencabut satu sesi berdasarkan kunci publik. Mengembalikan token_hash agar
// pemanggil bisa mencegah pencabutan sesi yang sedang dipakai.
function revokeSession(userId, key) {
    const value = String(key || "").trim().toLowerCase();
    if (!/^[a-f0-9]{16}$/.test(value)) return null;
    const row = db.prepare(`
        SELECT token_hash FROM sessions
        WHERE user_id = ? AND substr(token_hash, 1, 16) = ?
    `).get(userId, value);
    if (!row) return null;
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(row.token_hash);
    return row.token_hash;
}

function readToken(req) {
    const header = req.headers.authorization || "";
    const match = /^Bearer\s+(.+)$/i.exec(header);
    return match ? match[1].trim() : null;
}

function deleteSession(token) {
    return db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(sha256(token)).changes;
}

// Validasi token sesi tanpa middleware: dipakai untuk gating halaman statis
// (cookie) sebelum HTML/halaman dikirim ke browser. Mengembalikan null bila
// token tidak ada, kedaluwarsa, atau akun tidak aktif.
function getSessionUser(token) {
    if (!token) return null;
    const tokenHash = sha256(token);
    const session = db.prepare(`
        SELECT s.user_id, s.expires_at, u.username, u.role, u.status,
               u.account_type, u.trial_track_id
        FROM sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.token_hash = ?
    `).get(tokenHash);
    if (!session) return null;
    if (!session.expires_at || new Date(session.expires_at) < new Date()) return null;
    if (session.status !== "active") return null;
    return {
        userId: session.user_id,
        username: session.username,
        role: session.role || "student",
        status: session.status,
        accountType: session.account_type || null,
        trialTrackId: session.trial_track_id || null
    };
}

// Cabut semua sesi user, kecuali token yang sedang dipakai (kalau ada).
// Dipakai setelah ganti password supaya sesi lama di perangkat lain ikut mati.
function deleteOtherSessions(userId, keepToken) {
    if (keepToken) {
        return db.prepare("DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?")
            .run(userId, sha256(keepToken)).changes;
    }
    return db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId).changes;
}

function deleteAllSessions(userId) {
    return db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId).changes;
}

// ============================================================
// ERROR HELPER (consistent with server.js)
// ============================================================

function authError(res, status, message, code) {
    return res.status(status).json({ ok: false, code, message });
}

// ============================================================
// MIDDLEWARE
// ============================================================

// Endpoint yang tetap boleh dipakai saat akun wajib mengganti password.
// Tanpa pengecualian ini, pengguna tidak bisa keluar atau mengganti password.
const PASSWORD_CHANGE_EXEMPT = new Set([
    "/api/auth/me",
    "/api/auth/logout",
    "/api/auth/change-password"
]);

// "Satpam": wajib membawa session token dari backend.
const lastSeenTouch = new Map(); // token_hash -> waktu update terakhir (ms)
const LAST_SEEN_INTERVAL_MS = 10 * 60 * 1000;

function touchSession(tokenHash) {
    const now = Date.now();
    const previous = lastSeenTouch.get(tokenHash);
    if (previous && now - previous < LAST_SEEN_INTERVAL_MS) return;
    lastSeenTouch.set(tokenHash, now);
    try {
        db.prepare("UPDATE sessions SET last_seen_at = CURRENT_TIMESTAMP WHERE token_hash = ?").run(tokenHash);
    } catch (_) {
        // Metadata sesi bersifat pelengkap; jangan gagalkan request karenanya.
    }
}

function requireAuth(req, res, next) {
    const token = readToken(req);
    if (!token) return authError(res, 401, "Belum login", "UNAUTHORIZED");

    const tokenHash = sha256(token);
    const session = db.prepare(`
        SELECT s.user_id, s.expires_at, s.created_at, s.last_seen_at,
               u.username, u.role, u.status, u.must_change_password,
               u.branch_id, u.is_branch_admin
        FROM sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.token_hash = ?
    `).get(tokenHash);

    if (!session || new Date(session.expires_at) < new Date()) {
        return authError(res, 401, "Sesi habis, silakan login lagi", "SESSION_EXPIRED");
    }

    const idleHours = idleTimeoutHours();
    if (idleHours > 0) {
        const lastActivity = parseSqliteUtc(session.last_seen_at || session.created_at);
        if (lastActivity && Date.now() - lastActivity.getTime() > idleHours * 60 * 60 * 1000) {
            db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
            return authError(res, 401, "Sesi berakhir karena tidak ada aktivitas", "SESSION_IDLE_TIMEOUT");
        }
    }

    if (session.status === "suspended") {
        return authError(res, 403, "Akun sedang ditangguhkan", "ACCOUNT_SUSPENDED");
    }
    if (session.status !== "active") {
        return authError(res, 403, "Akun tidak aktif", "ACCOUNT_INACTIVE");
    }

    const role = session.role || "student";
    if (!["student", "admin", "instruktur"].includes(role)) {
        return authError(res, 403, "Role akun tidak didukung. Gunakan student, admin, atau instruktur.", "ROLE_NOT_SUPPORTED");
    }
    req.userId = session.user_id;
    req.user = session.username;
    req.role = role;
    req.status = session.status;
    req.branchId = session.branch_id ? Number(session.branch_id) : null;
    req.isBranchAdmin = Boolean(session.is_branch_admin);
    req.mustChangePassword = Boolean(session.must_change_password);
    req.token = token;

    // Akun baru (buatan admin / CLI) wajib mengganti password dulu.
    // Pengecualian hanya untuk melihat identitas, logout, dan ganti password.
    if (req.mustChangePassword && !PASSWORD_CHANGE_EXEMPT.has(req.path)) {
        return authError(res, 403, "Wajib mengganti password sebelum melanjutkan.", "PASSWORD_CHANGE_REQUIRED");
    }

    touchSession(tokenHash);
    next();
}

function requireAdmin(req, res, next) {
    if (req.role !== "admin") {
        return authError(res, 403, "Akses admin diperlukan", "ADMIN_REQUIRED");
    }
    next();
}

function requireBranchAdmin(req, res, next) {
    if (req.role === "admin") return next();
    if (req.isBranchAdmin && req.branchId) return next();
    return authError(res, 403, "Hanya admin cabang atau admin pusat yang boleh mengakses.", "BRANCH_ADMIN_ONLY");
}

// Satpam untuk fitur admin: admin (semua) atau instruktur (dibatasi
// permission per fitur lewat matriks admin_role_permissions).
function requireStaff(req, res, next) {
    if (req.role !== "admin" && req.role !== "instruktur") {
        return authError(res, 403, "Akses admin diperlukan", "ADMIN_REQUIRED");
    }
    next();
}

// Satpam pembeda: apakah pengguna memiliki permission tertentu.
// Admin selalu punya semua; instruktur memakai matriks dari admin_role_permissions.
function requirePermission(permission) {
    const permsModule = require("./permissions");
    return (req, res, next) => {
        const allowed = req.role === "admin" || permsModule.permissionsForRole(db, req.role).includes(permission);
        if (!allowed) {
            return authError(res, 403, "Permission tidak cukup: " + permission, "PERMISSION_DENIED");
        }
        next();
    };
}

// Reserved untuk fase berikutnya. Schema role saat ini hanya student/admin;
// akses developer plugin memakai allowlist PLUGIN_DEVELOPER_USER_IDS.
function requireSuperadmin(req, res, next) {
    if (req.role !== "superadmin") {
        return authError(res, 403, "Akses superadmin diperlukan", "SUPERADMIN_REQUIRED");
    }
    next();
}

// "Satpam kedua": tiket Budi hanya boleh membuka data Budi.
function requireSameUser(req, res, next) {
    // Route lama masih menerima username agar frontend lama tetap kompatibel,
    // tetapi otorisasi tetap membandingkan users.id, bukan teks username.
    let requestedId = null;
    if (req.params.userId !== undefined) {
        const value = String(req.params.userId).trim();
        if (/^\d+$/.test(value)) requestedId = Number(value);
    } else {
        const requestedUsername = String(req.params.username || "").trim();
        if (requestedUsername) {
            const target = db.prepare("SELECT id FROM users WHERE username = ? COLLATE NOCASE").get(requestedUsername);
            requestedId = target ? Number(target.id) : null;
        }
    }
    if (!requestedId || requestedId !== Number(req.userId)) {
        return authError(res, 403, "Tidak boleh mengakses data user lain", "FORBIDDEN");
    }
    next();
}

// ============================================================
// BATAS PERCOBAAN LOGIN (in-memory)
// ============================================================

const failedLogins = new Map();
const MAX_FAILS = 10;
const WINDOW_MS = 15 * 60 * 1000; // 15 menit

function isBlocked(key) {
    const entry = failedLogins.get(key);
    if (!entry) return false;
    if (Date.now() - entry.first > WINDOW_MS) {
        failedLogins.delete(key);
        return false;
    }
    return entry.count >= MAX_FAILS;
}

function recordFail(key) {
    const entry = failedLogins.get(key);
    if (!entry || Date.now() - entry.first > WINDOW_MS) {
        failedLogins.set(key, { count: 1, first: Date.now() });
    } else {
        entry.count += 1;
    }
}

function clearFails(key) {
    failedLogins.delete(key);
}

// Pangkas entri rate-limit yang sudah lewat jendelanya (tiap 5 menit).
setInterval(() => {
    const now = Date.now();
    for (const [k, e] of failedLogins) {
        if (now - e.first > WINDOW_MS) failedLogins.delete(k);
    }
    for (const [hash, touchedAt] of lastSeenTouch) {
        if (now - touchedAt > LAST_SEEN_INTERVAL_MS * 6) lastSeenTouch.delete(hash);
    }
}, 5 * 60 * 1000).unref();

// ============================================================
// EXPORT
// ============================================================

module.exports = {
    hashPassword,
    verifyPassword,
    verifyFirebaseToken,
    createSession,
    deleteSession,
    getSessionUser,
    deleteOtherSessions,
    deleteAllSessions,
    sessionKey,
    listSessions,
    revokeSession,
    requireAuth,
    requireAdmin,
    requireBranchAdmin,
    requireStaff,
    requirePermission,
    requireSuperadmin,
    requireSameUser,
    isBlocked,
    recordFail,
    clearFails,
    authError
};