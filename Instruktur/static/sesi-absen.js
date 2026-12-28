// ============================================================
// ABSEN PER SESI (portal Instruktur, menu "Rekap Absen")
//
// Tampilan:
//   Daftar Sesi        strip 7 hari + kartu statistik + kartu sesi yang bisa dibuka
//                      (siapa yang hadir / tidak hadir, cari siswa, follow-up lewat email)
//   Visual Time Track  jalur waktu 7 hari: tiap sesi satu balok, warnanya mengikuti persentase hadir
//   Rekap Bulanan      rekap per siswa per bulan yang sudah ada (DCRekap.instruktur)
//
// SUMBER DATA (hanya MEMBACA; server yang menghitung hadir/tidak hadir):
//   GET /api/instruktur/sesi?dari=YYYY-MM-DD&sampai=YYYY-MM-DD
//     -> { ok, total: <jumlah siswa>, sesi: [{ id, judul, tanggal, mulai, selesai, mentor, ruang,
//                                              status, total, pct,
//                                              hadir: [{ siswaId, nama, checkedInAt }],
//                                              tidakHadir: [{ siswaId, nama, whatsapp? }] }] }
//   GET /api/instruktur/sesi/ringkasan?bulan=YYYY-MM
//     -> { ok, rataRata, rataRataBulanLalu, perhatian: [{ siswaId, nama, hadir, total, pct }] }
// Follow-up siswa yang belum absen dikirim langsung ke alamat email akun siswa terkait
// (mailto: dengan subjek & pesan terstruktur, serta BCC untuk pengingat massal).
//
// MODE CONTOH hanya aktif bila window.DC_REKAP_DEMO = true (sama seperti rekap-absen.js):
// siswa, sesi, dan kehadiran diambil dari data percobaan DCRekap (50 siswa contoh), ditambah satu
// sesi yang sedang live hari ini dan dua sesi mendatang.
// ============================================================
(function (root) {
  'use strict';
  if (root.DCSesi) return;

  const WIB = 7 * 36e5, TARGET = 70, GOOD = 80, LOW = 60;
  const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const BLN3 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n, d) => Number(n).toLocaleString('id-ID', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  const todayWib = () => new Date(Date.now() + WIB).toISOString().slice(0, 10);
  const parts = (ymd) => ymd.split('-').map(Number);
  const shift = (ymd, n) => { const [y, m, d] = parts(ymd); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
  const dow = (ymd) => { const [y, m, d] = parts(ymd); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
  const epoch = (ymd, hm) => { const [y, m, d] = parts(ymd), [h, mi] = hm.split(':').map(Number); return Date.UTC(y, m - 1, d, h, mi) - WIB; };
  const hmOf = (ms) => new Date(ms + WIB).toISOString().slice(11, 16);
  const ymdOf = (ms) => new Date(ms + WIB).toISOString().slice(0, 10);
  const minutes = (hm) => { const t = hm.split(':'); return +t[0] * 60 + +t[1]; };
  const addMonth = (ym, n) => new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5) - 1 + n, 1)).toISOString().slice(0, 7);
  const fmtDate = (ymd) => { const [y, m, d] = parts(ymd); return HARI[dow(ymd)] + ', ' + d + ' ' + BLN3[m - 1] + ' ' + y; };
  const initials = (n) => { const w = String(n).trim().split(/\s+/); return ((w[0] || '?')[0] + (w.length > 1 ? w[1][0] : '')).toUpperCase(); };
  const hash = (str) => { let h = 7; str = String(str); for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h; };
  const level = (p) => (p == null ? 'na' : p > GOOD ? 'good' : p >= LOW ? 'mid' : 'low');
  const demoOn = () => false;
  const weekOfMonth = (ymd) => { const [y, m, d] = parts(ymd); const first = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; return Math.ceil((d + first) / 7); };
  const waLink = (text) => 'https://wa.me/?text=' + encodeURIComponent(text);

  // Helper resolusi email akun siswa dan pembuatan mailto link
  const getStudentEmail = (n) => {
    if (!n) return 'siswa@diengcyber.com';
    const key = String(n).trim().toLowerCase();
    if (S.emailMap && S.emailMap[key]) return S.emailMap[key];
    const un = key.replace(/\s+/g, '_');
    if (S.emailMap && S.emailMap[un]) return S.emailMap[un];
    const clean = key.replace(/[^a-z0-9]/g, '');
    return clean ? clean + '@gmail.com' : 'siswa@diengcyber.com';
  };

  const emailLink = (toEmail, subject, body) => {
    return 'mailto:' + encodeURIComponent(toEmail || '') +
      '?subject=' + encodeURIComponent(subject || '') +
      '&body=' + encodeURIComponent(body || '');
  };

  const bccEmailLink = (bccEmails, subject, body) => {
    const bcc = (Array.isArray(bccEmails) ? bccEmails : [bccEmails]).filter(Boolean).join(',');
    return 'mailto:?bcc=' + encodeURIComponent(bcc) +
      '&subject=' + encodeURIComponent(subject || '') +
      '&body=' + encodeURIComponent(body || '');
  };


  let cache = null;
  function data() {
    const day = todayWib();
    if (cache && cache.day === day) return cache;
    const R = root.DCRekap;
    if (!R || !R._roster || !R._record) return null;
    const names = R._roster();
    const recs = names.map((n) => R._record(n, false));
    const att = {};
    const sessions = recs[0].map((s, i) => {
      const set = new Set();
      names.forEach((n, k) => { if (recs[k][i].hadir) set.add(n); });
      att[s.id] = set;
      return { id: s.id, judul: s.judul, tanggal: s.tanggal, mulai: s.mulai, selesai: s.selesai, s0: epoch(s.tanggal, s.mulai), s1: epoch(s.tanggal, s.selesai) };
    });
    const now = Date.now();
    // satu sesi yang sedang live sekarang, dan dua sesi mendatang
    const live0 = now - 30 * 6e4;
    sessions.push({ id: 'x-live', judul: 'Kelas Zoom: Game Pertamaku', tanggal: ymdOf(live0), mulai: hmOf(live0), selesai: hmOf(live0 + 90 * 6e4), s0: live0, s1: live0 + 90 * 6e4 });
    att['x-live'] = new Set(names.filter((n) => hash(n + 'live') % 100 < 82));
    [[1, '15:00', '16:30', 'Kelas Zoom: Percabangan'], [2, '10:00', '11:00', 'Tanya Jawab Coding']].forEach((x, i) => {
      const t = shift(day, x[0]);
      sessions.push({ id: 'x-next' + i, judul: x[3], tanggal: t, mulai: x[1], selesai: x[2], s0: epoch(t, x[1]), s1: epoch(t, x[2]) });
      att['x-next' + i] = new Set();
    });
    sessions.sort((a, b) => a.s0 - b.s0);
    sessions.forEach((s, i) => { s.mentor = 'Kak Mentor'; s.room = 'Zoom Room #0' + ((i % 3) + 1); s.att = att[s.id]; });
    cache = { day, names, sessions };
    return cache;
  }
  const statusOf = (s, now) => { now = now || Date.now(); return now < s.s0 ? 'next' : now <= s.s1 ? 'live' : 'done'; };
  const pctOf = (d, s) => {
    if (statusOf(s) === 'next') return null;
    if (s.pct != null) return Number(s.pct);
    return d.names.length ? Math.round(s.att.size * 100 / d.names.length) : null;
  };
  const totalOf = (d, s) => (s.total != null ? s.total : d.names.length);
  const absentOf = (d, s) => (s.absentNames || d.names.filter((n) => !s.att.has(n)));

  function monthStats(d, ym) {
    if (d.summary) {
      const done = d.sessions.filter((s) => s.tanggal.slice(0, 7) === ym && statusOf(s) === 'done');
      return {
        done: done.length,
        avg: d.summary.rataRata,
        low: (d.summary.perhatian || []).map((x) => ({ nama: x.nama, hadir: Number(x.hadir || 0), total: Number(x.total || 0), pct: x.pct }))
      };
    }
    const done = d.sessions.filter((s) => s.tanggal.slice(0, 7) === ym && statusOf(s) === 'done');
    const avg = done.length ? done.reduce((a, s) => a + s.att.size * 100 / d.names.length, 0) / done.length : null;
    const students = d.names.map((n) => {
      const h = done.filter((s) => s.att.has(n)).length;
      return { nama: n, hadir: h, total: done.length, pct: done.length ? Math.round(h * 100 / done.length) : null };
    });
    return { done: done.length, avg, low: students.filter((x) => x.pct != null && x.pct < LOW).sort((a, b) => a.pct - b.pct) };
  }

  // ---------- akses server ----------
  function api(path) {
    if (root.DCAdminApi && root.DCAdminApi.request) return root.DCAdminApi.request(path);
    let t = ''; try { t = root.localStorage.getItem('authToken') || ''; } catch (_) {}
    return fetch(path, { headers: t ? { Authorization: 'Bearer ' + t } : {}, cache: 'no-store' }).then((res) =>
      res.json().catch(() => null).then((body) => {
        if (!res.ok || !body || body.ok === false) {
          const err = new Error((body && body.message) || ('HTTP ' + res.status));
          err.status = res.status; err.code = body && body.code;
          throw err;
        }
        return body;
      }));
  }
  function errText(err) {
    if (err && (err.status === 401 || err.status === 403)) return 'Akun ini tidak punya akses ke data sesi instruktur.';
    if (err && err.status === 429) return 'Terlalu banyak permintaan. Tunggu sebentar, lalu muat ulang.';
    return 'Data sesi belum bisa dimuat dari server. Periksa koneksi internet lalu coba lagi.';
  }
  function monthFirst(ym) { return ym + '-01'; }
  function monthLast(ym) { return new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5), 0)).toISOString().slice(0, 10); }
  // Sama dengan bawaan server (durasi 120 menit) bila jam selesai tidak diisi.
  function plusMin(hm, n) {
    const [h, m] = String(hm || '00:00').split(':').map(Number);
    const t = h * 60 + m + n;
    return String(Math.floor(t / 60) % 24).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  }
  function toSession(s) {
    const hadir = (s.hadir || []).map((x) => ({ id: x.siswaId, nama: x.nama, at: x.checkedInAt }));
    const absent = (s.tidakHadir || []).map((x) => ({ id: x.siswaId, nama: x.nama }));
    const idByName = {};
    hadir.concat(absent).forEach((x) => { if (x.nama && x.id != null) idByName[x.nama] = x.id; });
    const selesai = s.selesai || plusMin(s.mulai, 120);
    const hadirNames = hadir.map((x) => x.nama);
    const absentNames = absent.map((x) => x.nama);
    const total = Number(s.total || (hadirNames.length + absentNames.length) || 0);
    return {
      id: String(s.id),
      judul: s.judul,
      tanggal: s.tanggal,
      mulai: s.mulai,
      selesai: selesai,
      mentor: s.mentor || '',
      ruang: s.ruang || 'Zoom',
      s0: epoch(s.tanggal, s.mulai),
      s1: epoch(s.tanggal, selesai),
      status: s.status,
      total,
      pct: s.pct,
      idByName,
      hadirNames,
      absentNames,
      att: new Set(hadirNames)
    };
  }
  // Satu permintaan untuk pekan yang tampil, satu untuk seluruh bulan terpilih (statistik),
  // dan satu ringkasan bulanan. Rentang digabung agar tetap di bawah batas 63 hari server.
  function loadModel() {
    const days = windowDays(), ym = S.sel.slice(0, 7);
    const dari = [days[0], monthFirst(ym)].sort()[0];
    const sampai = [days[6], monthLast(ym)].sort().slice(-1)[0];
    return Promise.all([
      api('/api/instruktur/sesi?dari=' + encodeURIComponent(dari) + '&sampai=' + encodeURIComponent(sampai)),
      api('/api/instruktur/sesi/ringkasan?bulan=' + encodeURIComponent(ym))
    ]).then(([list, summary]) => {
      const sessions = (list.sesi || []).map(toSession).sort((a, b) => a.s0 - b.s0);
      const names = [];
      const seen = new Set();
      sessions.forEach((s) => (s.hadirNames || []).concat(s.absentNames || []).forEach((n) => {
        if (n && !seen.has(n)) { seen.add(n); names.push(n); }
      }));
      names.sort((a, b) => a.localeCompare(b, 'id'));
      return { names, sessions, summary };
    });
  }
  const model = () => (demoOn() ? data() : S.model);

  // ---------- state ----------
  const S = { host: null, tab: 'daftar', start: null, sel: null, filter: 'all', open: new Set(), q: {}, modal: false, init: false, model: null, loading: false, loaded: '', failed: '', err: '', picked: false, emailMap: {}, emailMapLoaded: false };

  function fetchStudentEmails() {
    if (S.emailMapLoaded) return Promise.resolve(S.emailMap);
    S.emailMapLoaded = true;
    return api('/api/admin/users?limit=100').then((res) => {
      const list = (res && res.users) || (res && res.items) || [];
      list.forEach((u) => {
        if (!u) return;
        const em = u.email || '';
        if (em) {
          if (u.full_name) S.emailMap[String(u.full_name).trim().toLowerCase()] = em;
          if (u.username) S.emailMap[String(u.username).trim().toLowerCase()] = em;
        }
      });
      return S.emailMap;
    }).catch(() => {
      return api('/api/instruktur/siswa').then((res) => {
        const list = (res && res.items) || [];
        list.forEach((u) => {
          if (!u) return;
          const em = u.email || '';
          if (em) {
            if (u.nama) S.emailMap[String(u.nama).trim().toLowerCase()] = em;
            if (u.username) S.emailMap[String(u.username).trim().toLowerCase()] = em;
          }
        });
        return S.emailMap;
      }).catch(() => S.emailMap);
    });
  }

  const resetWeek = () => { S.sel = todayWib(); S.start = shift(S.sel, -4); };
  const windowDays = () => Array.from({ length: 7 }, (_, i) => shift(S.start, i));
  const sessionsIn = (d, days) => d.sessions.filter((s) => days.includes(s.tanggal));

  // ---------- css ----------
  let cssDone = false;
  function injectCss() {
    if (cssDone) return; cssDone = true;
    const st = document.createElement('style'); st.id = 'dc-sesi-css';
    st.textContent = `
.sa,.sa-zroot{--acc:#0049E8;--acc2:#0042CC;--acc-soft:#F4F6FB;--tx:#121B37;--mut:#62687C;--bd:#DADCE5;--bg:#fff;--soft:#F3F5F9;--good:#0052FF;--good-bg:#E8EDF8;--mid:#d97706;--mid-bg:#fff4d6;--low:#e11d48;--low-bg:#ffe9ed;--live:#0048E4;--live-bg:#D0DCF7;color:var(--tx);font-family:inherit}
.sa{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
.sa>*{min-width:0}
html.dark .sa,html.dark .sa-zroot{--acc:#6B9BFF;--acc2:#3B82F6;--acc-soft:rgba(32, 103, 255,.14);--tx:#E7EAF3;--mut:#8A90A3;--bd:#172246;--bg:#0B1021;--soft:#0F162D;--good:#6B9BFF;--good-bg:rgba(61, 123, 255,.13);--mid:#fbbf24;--mid-bg:rgba(251,191,36,.14);--low:#fb7185;--low-bg:rgba(251,113,133,.14);--live:#2268FF;--live-bg:rgba(34, 104, 255,.16)}
.sa *,.sa-zroot *{box-sizing:border-box}.sa button,.sa input,.sa-zroot button,.sa-zroot input,.sa-zroot select{font:inherit}.sa [hidden]{display:none!important}
.sa-card{background:var(--bg);border:1px solid var(--bd);border-radius:20px;padding:16px;box-shadow:0 4px 18px rgba(16, 29, 70,.06)}
.sa-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px;margin-bottom:14px}
.sa-seg{display:inline-flex;gap:2px;padding:4px;background:var(--soft);border-radius:14px;max-width:100%;overflow-x:auto}
.sa-seg button{border:0;background:transparent;color:var(--mut);font-weight:700;font-size:13px;padding:8px 14px;border-radius:11px;cursor:pointer;display:inline-flex;align-items:center;gap:7px;white-space:nowrap}
.sa-seg button.on{background:var(--bg);color:var(--acc);box-shadow:0 1px 4px rgba(16, 29, 70,.12)}
.sa-legend{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12px;color:var(--mut)}.sa-legend span{display:inline-flex;align-items:center;gap:6px}
.sa-legend i{width:8px;height:8px;border-radius:50%}.sa-legend .g{background:var(--good)}.sa-legend .m{background:#f59e0b}.sa-legend .r{background:var(--low)}.sa-legend .b{background:var(--live)}
.sa-navr{margin-left:auto;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.sa-month{display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border:1px solid var(--bd);border-radius:12px;font-size:13px;font-weight:800}.sa-month i{color:var(--acc)}
.sa-month em{font-style:normal;font-weight:700;font-size:11px;padding:3px 9px;border-radius:8px;background:var(--acc-soft);color:var(--acc)}
.sa-pager{display:inline-flex;align-items:center;border:1px solid var(--bd);border-radius:12px;overflow:hidden}
.sa-pager button{border:0;background:transparent;color:var(--tx);cursor:pointer;height:34px;min-width:34px;padding:0 10px;font-weight:700;font-size:12px}.sa-pager button:hover{background:var(--soft)}
.sa-week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px}
.sa-day{border:1px solid var(--bd);background:var(--bg);color:var(--mut);border-radius:14px;padding:12px 4px 10px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0}
.sa-day small{font-size:11px;font-weight:700;letter-spacing:.04em}.sa-day b{font-size:19px;color:var(--tx);line-height:1.1}
.sa-day.has{background:var(--soft)}.sa-day.has b{color:var(--tx)}
.sa-day.today:not(.sel) small{color:var(--acc)}.sa-day.today:not(.sel) b{color:var(--acc)}
.sa-day.sel{background:linear-gradient(135deg,var(--acc),var(--acc2));border-color:transparent;color:#E6EBF7;box-shadow:0 8px 18px rgba(0, 73, 232,.32)}.sa-day.sel b{color:#fff}
.sa-dots{display:flex;align-items:center;justify-content:center;gap:3px;min-height:12px;font-size:10px;font-weight:700}
.sa-dots i{width:6px;height:6px;border-radius:50%;background:var(--bd)}.sa-dots i.good{background:#0052FF}.sa-dots i.mid{background:#f59e0b}.sa-dots i.low{background:#f43f5e}.sa-dots i.live{background:#0048E4}.sa-dots i.next{background:#BDC1CE}
.sa-day.sel .sa-dots i{box-shadow:0 0 0 1.5px rgba(255,255,255,.7)}
.sa-day:focus-visible,.sa-seg button:focus-visible,.sa-pager button:focus-visible,.sa-chev:focus-visible,.sa-f button:focus-visible,.sa-tool:focus-visible,.sa-cp:focus-visible,.sa-wa:focus-visible,.sa-blk:focus-visible,.sa-link:focus-visible,.sa-q:focus-visible{outline:3px solid #0049E8;outline-offset:2px}
.sa-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.sa-stat{background:var(--bg);border:1px solid var(--bd);border-radius:18px;padding:16px 18px;display:flex;flex-direction:column;gap:10px}
.sa-stat-t{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}
.sa-lbl{font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
.sa-big{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-top:4px;font-size:30px;font-weight:800;line-height:1.1}.sa-big small{font-size:12px;font-weight:600;color:var(--mut)}
.sa-delta{font-size:11px;font-weight:700;padding:3px 8px;border-radius:8px;background:var(--good-bg);color:var(--good)}.sa-delta.down{background:var(--low-bg);color:var(--low)}
.sa-sico{flex:none;width:42px;height:42px;border-radius:13px;display:flex;align-items:center;justify-content:center;font-size:17px;background:var(--acc-soft);color:var(--acc)}
.sa-sfoot{display:flex;justify-content:space-between;gap:10px;align-items:center;margin-top:auto;padding-top:10px;border-top:1px solid var(--bd);font-size:12px;color:var(--mut)}
.sa-ok{color:var(--good);font-weight:700}.sa-warn{color:var(--mid);font-weight:700}.sa-sfoot b{color:var(--tx)}
.sa-stat.alert{background:var(--low-bg);border-color:rgba(225,29,72,.25)}.sa-stat.alert .sa-lbl{color:var(--low)}.sa-stat.alert .sa-sico{background:rgba(225,29,72,.14);color:var(--low)}.sa-stat.alert .sa-big{color:var(--low)}
.sa-link{border:0;background:transparent;color:var(--low);font-weight:800;font-size:12px;text-decoration:underline;cursor:pointer;padding:2px}
.sa-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}
.sa-f{display:inline-flex;gap:2px;padding:4px;background:var(--soft);border-radius:12px}.sa-f button{border:0;background:transparent;color:var(--mut);font-weight:700;font-size:12px;padding:7px 12px;border-radius:9px;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.sa-f button.on{background:var(--bg);color:var(--tx);box-shadow:0 1px 3px rgba(16, 29, 70,.12)}.sa-f i{width:6px;height:6px;border-radius:50%;background:#0052FF}
.sa-tools{display:inline-flex;gap:8px}.sa-tool{border:1px solid var(--bd);background:var(--bg);color:var(--mut);font-weight:700;font-size:12px;padding:7px 12px;border-radius:10px;cursor:pointer;display:inline-flex;align-items:center;gap:6px}.sa-tool:hover{background:var(--soft)}
.sa-list{display:grid;gap:12px}
.sa-sess{background:var(--bg);border:1px solid var(--bd);border-radius:20px;overflow:hidden;box-shadow:0 2px 10px rgba(16, 29, 70,.04)}.sa-sess.open{border-color:rgba(0, 73, 232,.35);box-shadow:0 8px 24px rgba(16, 29, 70,.09)}
.sa-sh{display:flex;align-items:center;gap:14px;padding:16px 18px;cursor:pointer;flex-wrap:wrap}
.sa-ico{flex:none;width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,var(--acc),var(--acc2));color:#fff;display:flex;align-items:center;justify-content:center;font-size:17px}
.sa-info{flex:1;min-width:220px}.sa-info h3{margin:0;font-size:15px;font-weight:800;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.sa-meta{margin:6px 0 0;display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:var(--mut)}.sa-meta span{display:inline-flex;align-items:center;gap:6px}.sa-meta i{color:var(--acc);opacity:.75;font-size:11px}.sa-meta .room{color:var(--live);font-weight:600}.sa-meta .room i{color:var(--live)}
.sa-pill{font-size:11px;font-weight:700;padding:3px 9px;border-radius:99px;display:inline-flex;align-items:center;gap:5px}
.sa-pill.done{background:var(--good-bg);color:var(--good)}.sa-pill.live{background:var(--live-bg);color:var(--live)}.sa-pill.next{background:var(--soft);color:var(--mut)}
.sa-pill.live:before{content:'';width:6px;height:6px;border-radius:50%;background:var(--live);animation:sa-pulse 1.4s ease-in-out infinite}
@keyframes sa-pulse{50%{opacity:.25}}@media(prefers-reduced-motion:reduce){.sa-pill.live:before{animation:none}}
.sa-att{min-width:190px;margin-left:auto}.sa-attn{font-size:12px;color:var(--mut);display:flex;align-items:center;gap:8px;justify-content:flex-end;white-space:nowrap}.sa-attn b{color:var(--tx);font-size:13px}
.sa-pct{font-weight:800;font-size:11px;padding:2px 8px;border-radius:7px}.sa-pct.good{background:var(--good-bg);color:var(--good)}.sa-pct.mid{background:var(--mid-bg);color:var(--mid)}.sa-pct.low{background:var(--low-bg);color:var(--low)}
.sa-prog{display:flex;height:7px;border-radius:99px;overflow:hidden;background:var(--bd);margin-top:8px}.sa-prog .y{background:#0052FF}.sa-prog .n{background:#fb7185}.sa-prog.live .y{background:#0048E4}
.sa-na{font-size:12px;color:var(--mut)}
.sa-chev{flex:none;width:34px;height:34px;border:0;border-radius:50%;background:var(--soft);color:var(--mut);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:transform .15s}.sa-sess.open .sa-chev{transform:rotate(180deg)}
.sa-sb{padding:0 18px 18px;border-top:1px solid var(--bd);margin-top:0}
.sa-bt{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;padding:14px 0}
.sa-q{flex:1;min-width:200px;max-width:340px;padding:9px 12px 9px 34px;border:1px solid var(--bd);border-radius:11px;background:var(--bg) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' fill='none' stroke='%239aa3c4' stroke-width='2' viewBox='0 0 24 24'%3E%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='m20 20-3.5-3.5'/%3E%3C/svg%3E") no-repeat 11px center;color:var(--tx);font-size:13px}
.sa-btr{display:inline-flex;gap:8px;align-items:center}
.sa-wa{display:inline-flex;align-items:center;gap:7px;padding:8px 13px;border-radius:11px;border:1px solid rgba(225,29,72,.3);background:var(--low-bg);color:var(--low);font-weight:700;font-size:12px;text-decoration:none;white-space:nowrap}.sa-wa:hover{filter:brightness(.97)}
.sa-wa.ok{border-color:rgba(0, 79, 250,.3);background:var(--good-bg);color:var(--good);cursor:default}
.sa-cp{width:36px;height:34px;border:1px solid var(--bd);background:var(--bg);color:var(--mut);border-radius:10px;cursor:pointer}
.sa-cols{display:grid;grid-template-columns:1fr 1.25fr;gap:14px}
.sa-col{border-radius:16px;padding:14px;border:1px solid}.sa-col.no{background:var(--low-bg);border-color:rgba(225,29,72,.22)}.sa-col.yes{background:var(--good-bg);border-color:rgba(0, 79, 250,.25)}
.sa-ch{display:flex;justify-content:space-between;align-items:center;gap:8px;padding-bottom:10px;margin-bottom:10px;border-bottom:1px solid rgba(120,130,170,.2);font-size:13px;font-weight:800}
.sa-ch span{display:inline-flex;align-items:center;gap:8px}.sa-ch i{width:30px;height:30px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;font-size:13px}
.sa-col.no .sa-ch{color:var(--low)}.sa-col.no .sa-ch i{background:rgba(225,29,72,.14)}.sa-col.yes .sa-ch{color:var(--good)}.sa-col.yes .sa-ch i{background:rgba(0, 79, 250,.16)}
.sa-ch small{font-size:11px;font-weight:600;color:var(--mut)}
.sa-rows{display:grid;gap:8px;max-height:330px;overflow-y:auto;padding-right:4px}.sa-col.yes .sa-rows{grid-template-columns:repeat(2,minmax(0,1fr))}
.sa-row{display:flex;align-items:center;gap:9px;padding:8px 10px;background:var(--bg);border:1px solid var(--bd);border-radius:12px;font-size:13px;min-width:0}
.sa-av{flex:none;width:30px;height:30px;border-radius:9px;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center}.no .sa-av{background:var(--low-bg);color:var(--low)}.yes .sa-av{background:var(--good-bg);color:var(--good)}
.sa-nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}.sa-ck{color:var(--good);font-size:11px}
.sa-fu{flex:none;display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:700;padding:4px 9px;border-radius:9px;border:1px solid rgba(225,29,72,.3);background:var(--low-bg);color:var(--low);text-decoration:none}
.sa-mkbtn{flex:none;display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;padding:4px 9px;border-radius:9px;cursor:pointer;border:1px solid rgba(0, 79, 250,.35);background:var(--good-bg);color:var(--good)}
.sa-mkbtn.undo{border-color:var(--bd);background:var(--soft);color:var(--mut)}
.sa-zbtn{display:inline-flex;align-items:center;gap:7px;padding:8px 14px;border-radius:11px;border:0;background:var(--acc);color:#fff;font-size:12.5px;font-weight:700;cursor:pointer;box-shadow:0 4px 12px rgba(0, 72, 228,.22);transition:opacity .15s}
.sa-zbtn:hover{opacity:.92}
.sa-zbtn-sm{padding:6px 11px;font-size:12px;border-radius:9px;border:1px solid var(--bd);background:var(--soft);color:var(--tx);font-weight:700;cursor:pointer}
.sa-zsel,.sa-zinp{width:100%;padding:8px 11px;border-radius:10px;border:1px solid var(--bd);background:var(--soft);color:var(--tx);font-size:13px;outline:none}
.sa-zrow{display:flex;flex-direction:column;gap:8px;padding:10px 12px;border:1px solid var(--bd);border-radius:12px;background:var(--bg)}
.sa-zrow-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.sa-zradios{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;font-weight:600}
.sa-zrad{display:inline-flex;align-items:center;gap:5px;cursor:pointer;padding:4px 9px;border-radius:8px;border:1px solid var(--bd);background:var(--soft);color:var(--tx)}
.sa-zrad.on-h{border-color:rgba(0, 79, 250,.45);background:var(--good-bg);color:var(--good)}
.sa-zrad.on-t{border-color:rgba(225,29,72,.35);background:var(--low-bg);color:var(--low)}
.sa-zrad.on-k{border-color:rgba(217,119,6,.4);background:var(--mid-bg);color:var(--mid)}
.sa-zbadge{font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px;background:#fef3c7;color:#92400e}
.sa-empty{padding:22px 10px;text-align:center;font-size:13px;color:var(--mut)}
.sa-note{margin:0;font-size:12px;color:#a86a00}
.sa-track{overflow-x:auto}.sa-tr{min-width:680px}
.sa-axis,.sa-trow{display:grid;grid-template-columns:70px 1fr;align-items:center}
.sa-axis{margin-bottom:6px;font-size:11px;color:var(--mut)}.sa-axis div{position:relative;height:16px}.sa-axis span{position:absolute;transform:translateX(-50%)}
.sa-trow{padding:5px 0;border-top:1px dashed var(--bd)}.sa-trow>b{font-size:12px;font-weight:800}.sa-trow>b small{display:block;font-size:10px;color:var(--mut);font-weight:700}.sa-trow.sel>b{color:var(--acc)}
.sa-lane{position:relative;height:46px;border-radius:10px;background:repeating-linear-gradient(90deg,transparent 0,transparent calc(var(--hw) - 1px),var(--bd) calc(var(--hw) - 1px),var(--bd) var(--hw))}
.sa-blk{position:absolute;top:4px;bottom:4px;border:0;border-radius:10px;padding:0 9px;display:flex;flex-direction:column;justify-content:center;gap:1px;color:#fff;font-size:11px;font-weight:700;text-align:left;cursor:pointer;overflow:hidden;white-space:nowrap}
.sa-blk b{font-weight:800}.sa-blk small{font-size:10px;font-weight:600;opacity:.92}
.sa-blk.good{background:#0052FF}.sa-blk.mid{background:#f59e0b}.sa-blk.low{background:#f43f5e}.sa-blk.live{background:#0048E4}.sa-blk.next{background:var(--soft);color:var(--mut);border:1.5px dashed var(--bd)}
.sa-modalbg{position:fixed;inset:0;z-index:80;background:rgba(15,20,45,.55);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:16px}
.sa-modal{background:var(--bg);color:var(--tx);border:1px solid var(--bd);border-radius:20px;width:100%;max-width:520px;max-height:88vh;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,.35)}
.sa-mh{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:18px 20px 10px}.sa-mh h3{margin:0;font-size:16px;font-weight:800}.sa-mh p{margin:4px 0 0;font-size:12px;color:var(--mut)}
.sa-mx{flex:none;width:34px;height:34px;border:0;border-radius:50%;background:var(--soft);color:var(--mut);cursor:pointer}.sa-mx:focus-visible{outline:3px solid #0049E8;outline-offset:2px}
.sa-mb{padding:6px 20px 20px;overflow-y:auto;display:grid;gap:8px}
.sa-mrow{display:flex;align-items:center;gap:10px;padding:9px 11px;border:1px solid var(--bd);border-radius:12px;font-size:13px}.sa-mrow .sa-nm{font-weight:700}.sa-mrow small{display:block;font-size:11px;color:var(--mut);font-weight:500}
.sa-live{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
@media(max-width:900px){.sa-stats{grid-template-columns:1fr}.sa-cols{grid-template-columns:1fr}.sa-att{margin-left:0;width:100%}.sa-attn{justify-content:flex-start}.sa-navr{margin-left:0}}
@media(max-width:560px){.sa-seg{display:flex;width:100%}.sa-seg button{flex:1;justify-content:center;padding:8px 6px;font-size:12px}.sa-seg button i{display:none}.sa-week{gap:5px}.sa-day{padding:9px 2px 8px}.sa-day b{font-size:16px}.sa-col.yes .sa-rows{grid-template-columns:1fr}.sa-q{max-width:none}}`;
    document.head.appendChild(st);
  }

  // ---------- potongan tampilan ----------
  function pill(st) { return st === 'live' ? '<span class="sa-pill live">Sedang Live</span>' : st === 'done' ? '<span class="sa-pill done"><i class="fa-solid fa-check"></i>Selesai</span>' : '<span class="sa-pill next">Terjadwal</span>'; }

  function headerHtml(d, days) {
    const seg = [['daftar', 'fa-list-check', 'Daftar Sesi'], ['track', 'fa-diagram-project', 'Visual Time Track'], ['rekap', 'fa-chart-column', 'Rekap Bulanan']]
      .map((t) => `<button type="button" role="tab" data-sa-tab="${t[0]}" aria-selected="${S.tab === t[0]}" class="${S.tab === t[0] ? 'on' : ''}"><i class="fa-solid ${t[1]}" aria-hidden="true"></i>${t[2]}</button>`).join('');
    const zoomBtn = `<button type="button" class="sa-zbtn" data-sa-zoom="open"><i class="fa-solid fa-clipboard-check" aria-hidden="true"></i>Absen Zoom</button>`;
    if (S.tab === 'rekap') return `<section class="sa-card"><div class="sa-toolbar" style="margin:0"><div class="sa-seg" role="tablist" aria-label="Tampilan absen">${seg}</div><div class="sa-navr">${zoomBtn}</div></div></section>`;
    const [y, m] = parts(S.sel), strip = days.map((day) => {
      const list = d ? d.sessions.filter((s) => s.tanggal === day) : [];
      const dots = list.slice(0, 3).map((s) => { const st = statusOf(s); return `<i class="${st === 'done' ? level(pctOf(d, s)) : st}"></i>`; }).join('');
      const cl = 'sa-day' + (list.length ? ' has' : '') + (day === S.sel ? ' sel' : '') + (day === todayWib() ? ' today' : '');
      return `<button type="button" class="${cl}" data-sa-day="${day}" aria-pressed="${day === S.sel}" aria-label="${esc(fmtDate(day))}, ${list.length} sesi"><small>${HARI[dow(day)].toUpperCase()}</small><b>${parts(day)[2]}</b><span class="sa-dots">${dots}${list.length ? '<span>(' + list.length + ')</span>' : ''}</span></button>`;
    }).join('');
    return `<section class="sa-card"><div class="sa-toolbar"><div class="sa-seg" role="tablist" aria-label="Tampilan absen">${seg}</div>
      <div class="sa-legend"><span><i class="g"></i>Presensi Baik (&gt;80%)</span><span><i class="m"></i>Cukup</span><span><i class="r"></i>Kurang (&lt;60%)</span><span><i class="b"></i>Sesi Live</span></div>
      <div class="sa-navr">${zoomBtn}<span class="sa-month"><i class="fa-regular fa-calendar-check" aria-hidden="true"></i>${BLN[m - 1]} ${y}<em>Minggu ke-${weekOfMonth(S.sel)}</em></span>
        <div class="sa-pager"><button type="button" data-sa-wk="-1" aria-label="Minggu sebelumnya"><i class="fa-solid fa-chevron-left"></i></button><button type="button" data-sa-today>Hari Ini</button><button type="button" data-sa-wk="1" aria-label="Minggu berikutnya"><i class="fa-solid fa-chevron-right"></i></button></div></div></div>
      <div class="sa-week">${strip}</div></section>`;
  }

  function statsHtml(d, inWin) {
    const ym = S.sel.slice(0, 7), cur = monthStats(d, ym);
    const prevAvg = d.summary ? d.summary.rataRataBulanLalu : monthStats(d, addMonth(ym, -1)).avg;
    const inMonth = d.sessions.filter((s) => s.tanggal.slice(0, 7) === ym);
    const live = inMonth.filter((s) => statusOf(s) === 'live').length;
    const delta = cur.avg != null && prevAvg != null ? cur.avg - prevAvg : null;
    const above = cur.avg != null && cur.avg >= TARGET;
    return `<div class="sa-stats">
      <div class="sa-stat"><div class="sa-stat-t"><div><div class="sa-lbl">Rata-rata kehadiran sesi</div><div class="sa-big">${cur.avg == null ? '–' : num(cur.avg, 1) + '%'}${delta == null ? '' : `<span class="sa-delta${delta < 0 ? ' down' : ''}"><i class="fa-solid ${delta < 0 ? 'fa-arrow-trend-down' : 'fa-arrow-trend-up'}"></i> ${delta < 0 ? '' : '+'}${num(delta, 1)}%</span>`}</div></div><div class="sa-sico"><i class="fa-solid fa-chart-pie" aria-hidden="true"></i></div></div>
        <div class="sa-sfoot"><span>Target kehadiran minimal: ${TARGET}%</span>${cur.avg == null ? '' : above ? '<span class="sa-ok"><i class="fa-solid fa-circle-check"></i> Di Atas Target</span>' : '<span class="sa-warn"><i class="fa-solid fa-triangle-exclamation"></i> Di Bawah Target</span>'}</div></div>
      <div class="sa-stat"><div class="sa-stat-t"><div><div class="sa-lbl">Total sesi bulan ini</div><div class="sa-big">${inMonth.length} Sesi<small>(${inWin.length} aktif ditampilkan)</small></div></div><div class="sa-sico"><i class="fa-solid fa-video" aria-hidden="true"></i></div></div>
        <div class="sa-sfoot"><span>Telah Selesai: <b>${cur.done}</b></span><span class="${live ? 'sa-warn' : ''}">${live} Berlangsung</span></div></div>
      <div class="sa-stat alert"><div class="sa-stat-t"><div><div class="sa-lbl">&#9679; Siswa perlu perhatian</div><div class="sa-big">${cur.low.length}<small style="color:var(--low)">siswa sering absen (&lt; ${LOW}%)</small></div></div><div class="sa-sico"><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i></div></div>
        <div class="sa-sfoot"><span>Prioritas follow-up mentor</span><button type="button" class="sa-link" data-sa-modal="open">Lihat daftar <i class="fa-solid fa-arrow-right-long"></i></button></div></div></div>`;
  }

  function listsHtml(d, s) {
    const q = (S.q[s.id] || '').trim().toLowerCase(), st = statusOf(s);
    const no = absentOf(d, s).filter((n) => !q || n.toLowerCase().includes(q));
    const yes = (s.hadirNames || d.names.filter((n) => s.att.has(n))).filter((n) => !q || n.toLowerCase().includes(q));
    const fu = (n) => {
      const email = getStudentEmail(n);
      const subject = `Presensi Sesi Mentoring: ${s.judul} (${fmtDate(s.tanggal)})`;
      const body = `Halo ${n},\n\nKakak instruktur melihat kamu belum hadir di sesi mentoring "${s.judul}" pada hari ${fmtDate(s.tanggal)}, pukul ${s.mulai} WIB.\n\nApakah ada kendala teknis atau pertanyaan materi yang perlu dibantu? Silakan balas email ini agar kami bisa bantu kamu mengejar materi sesi ini.\n\nTetap semangat belajar!\nTim Instruktur Dieng Cyber`;
      return { link: emailLink(email, subject, body), email };
    };
    return `<div class="sa-col no"><div class="sa-ch"><span><i class="fa-solid fa-user-xmark" aria-hidden="true"></i>${st === 'live' ? 'Belum Hadir' : 'Tidak Hadir'} (${no.length})</span><small>Perlu Penanganan</small></div>
        <div class="sa-rows">${no.length ? no.map((n) => {
          const item = fu(n);
          return `<div class="sa-row"><span class="sa-av">${esc(initials(n))}</span><span class="sa-nm" title="${esc(n)} (${esc(item.email)})">${esc(n)}</span><button type="button" class="sa-mkbtn" data-sa-mark="${esc(s.id)}" data-name="${esc(n)}" data-present="1" title="Centang hadir"><i class="fa-solid fa-check"></i>Hadir</button><a class="sa-fu" href="${esc(item.link)}" aria-label="Kirim email follow-up ke ${esc(n)} (${esc(item.email)})"><i class="fa-solid fa-envelope"></i>Follow-up</a></div>`;
        }).join('') : '<div class="sa-empty">Tidak ada.</div>'}</div></div>
      <div class="sa-col yes"><div class="sa-ch"><span><i class="fa-solid fa-user-check" aria-hidden="true"></i>Hadir (${yes.length})</span><small>Terverifikasi Zoom</small></div>
        <div class="sa-rows">${yes.length ? yes.map((n) => `<div class="sa-row"><span class="sa-av">${esc(initials(n))}</span><span class="sa-nm" title="${esc(n)}">${esc(n)}</span><button type="button" class="sa-mkbtn undo" data-sa-mark="${esc(s.id)}" data-name="${esc(n)}" data-present="0" title="Batalkan hadir"><i class="fa-solid fa-xmark"></i></button></div>`).join('') : '<div class="sa-empty">Tidak ada.</div>'}</div></div>`;
  }

  function bodyHtml(d, s) {
    const st = statusOf(s);
    if (st === 'next') return `<div class="sa-empty">Sesi belum dimulai. Kehadiran siswa dicatat oleh Instruktur saat kelas berlangsung.</div>`;
    const absentList = absentOf(d, s);
    const absent = absentList.length;
    const bccEmails = absentList.map((n) => getStudentEmail(n));
    const emailSubject = st === 'live'
      ? `[Penting] Sesi Mentoring Sedang Berlangsung: ${s.judul}`
      : `Pengingat Presensi Sesi Mentoring: ${s.judul}`;
    const emailMsg = st === 'live'
      ? `Halo teman-teman siswa,\n\nSesi mentoring "${s.judul}" sedang berlangsung saat ini di ruang ${s.room}.\nBagi yang belum bergabung, yuk segera masuk ke ruang mentoring ya!\n\nSampai jumpa di kelas,\nInstruktur Dieng Cyber`
      : `Halo teman-teman siswa,\n\nPengingat untuk sesi mentoring "${s.judul}" pada hari ${fmtDate(s.tanggal)}, pukul ${s.mulai} WIB.\nBagi siswa yang belum hadir atau berhalangan, silakan hubungi mentor atau balas email ini untuk menjadwalkan pembahasan materi susulan.\n\nTerima kasih dan tetap semangat!\nInstruktur Dieng Cyber`;
    const mailLink = bccEmailLink(bccEmails, emailSubject, emailMsg);

    return `<div class="sa-bt"><input type="search" class="sa-q" data-sa-q="${esc(s.id)}" value="${esc(S.q[s.id] || '')}" placeholder="Cari siswa di sesi ini..." aria-label="Cari siswa di sesi ${esc(s.judul)}" autocomplete="off">
        <div class="sa-btr">${absent ? `<a class="sa-wa" href="${esc(mailLink)}" aria-label="Kirim email pengingat ke ${absent} siswa yang belum hadir"><i class="fa-solid fa-envelope"></i>Email ${absent} Siswa Absen</a><button type="button" class="sa-cp" data-sa-copy="${esc(s.id)}" title="Salin daftar siswa yang absen" aria-label="Salin daftar siswa yang absen"><i class="fa-regular fa-copy"></i></button>` : '<span class="sa-wa ok"><i class="fa-solid fa-circle-check"></i>Semua siswa hadir</span>'}</div></div>
      <div class="sa-cols" data-sa-lists="${esc(s.id)}">${listsHtml(d, s)}</div>`;
  }

  function cardHtml(d, s) {
    const st = statusOf(s), open = S.open.has(s.id), total = totalOf(d, s), h = s.att.size, p = pctOf(d, s);
    const att = st === 'next' ? '<span class="sa-na">Belum dimulai</span>'
      : `<div class="sa-attn">${st === 'live' ? 'Hadir sejauh ini:' : 'Kehadiran:'} <b>${h}</b> / ${total} Siswa <span class="sa-pct ${level(p)}">${p == null ? '–' : p + '%'}</span></div><div class="sa-prog${st === 'live' ? ' live' : ''}" role="img" aria-label="${h} dari ${total} siswa hadir"><i class="y" style="width:${total ? h * 100 / total : 0}%"></i><i class="n" style="width:${total ? (total - h) * 100 / total : 0}%"></i></div>`;
    return `<article class="sa-sess${open ? ' open' : ''}" data-sid="${esc(s.id)}">
      <div class="sa-sh" data-sa-t="${esc(s.id)}"><div class="sa-ico" aria-hidden="true"><i class="fa-solid fa-chalkboard-user"></i></div>
        <div class="sa-info"><h3>${esc(s.judul)} ${pill(st)}</h3><p class="sa-meta"><span><i class="fa-solid fa-user-tie"></i>${esc(s.mentor)}</span><span><i class="fa-regular fa-calendar"></i>${esc(fmtDate(s.tanggal))}</span><span><i class="fa-regular fa-clock"></i>${s.mulai} - ${s.selesai} WIB</span><span class="room"><i class="fa-solid fa-video"></i>${esc(s.room)}</span></p></div>
        <div class="sa-att">${att}</div>
        <button type="button" class="sa-chev" data-sa-t="${esc(s.id)}" aria-expanded="${open}" aria-label="${open ? 'Tutup' : 'Buka'} detail ${esc(s.judul)}"><i class="fa-solid fa-chevron-down"></i></button></div>
      <div class="sa-sb"${open ? '' : ' hidden'} data-sa-body="${esc(s.id)}" ${open ? 'data-f="1"' : ''}>${open ? bodyHtml(d, s) : ''}</div></article>`;
  }

  function daftarHtml(d, inWin) {
    const counts = { all: inWin.length, done: inWin.filter((s) => statusOf(s) === 'done').length, live: inWin.filter((s) => statusOf(s) === 'live').length };
    const list = inWin.filter((s) => S.filter === 'all' || statusOf(s) === S.filter);
    const f = (k, label, dot) => `<button type="button" data-sa-f="${k}" class="${S.filter === k ? 'on' : ''}" aria-pressed="${S.filter === k}">${dot ? '<i></i>' : ''}${label} (${counts[k]})</button>`;
    return statsHtml(d, inWin) + `<div class="sa-bar"><div class="sa-f" role="group" aria-label="Filter sesi">${f('all', 'Semua Sesi')}${f('done', 'Selesai')}${f('live', 'Sedang Live', true)}</div>
      <div class="sa-tools"><button type="button" class="sa-tool" data-sa-all="open"><i class="fa-solid fa-angles-down"></i>Buka Semua</button><button type="button" class="sa-tool" data-sa-all="close"><i class="fa-solid fa-angles-up"></i>Tutup Semua</button></div></div>
      <div class="sa-list">${list.length ? list.map((s) => cardHtml(d, s)).join('') : '<div class="sa-card sa-empty">Tidak ada sesi pada pekan ini dengan filter tersebut.</div>'}</div>`;
  }

  function trackHtml(d, days, inWin) {
    let lo = 8, hi = 18;
    inWin.forEach((s) => { lo = Math.min(lo, Math.floor(minutes(hmOf(s.s0)) / 60)); hi = Math.max(hi, Math.ceil(minutes(hmOf(s.s1)) / 60)); });
    const span = (hi - lo) * 60, hw = 100 / (hi - lo);
    const ticks = Array.from({ length: hi - lo + 1 }, (_, i) => `<span style="left:${i * hw}%">${('0' + (lo + i)).slice(-2)}:00</span>`).join('');
    const rows = days.map((day) => {
      const blks = d.sessions.filter((s) => s.tanggal === day).map((s) => {
        const st = statusOf(s), p = pctOf(d, s), a = minutes(hmOf(s.s0)), b = minutes(hmOf(s.s1));
        const left = Math.max(0, (a - lo * 60) / span * 100), width = Math.max(4, Math.min(100 - left, (b - a) / span * 100));
        const c = st === 'done' ? (p == null ? 'mid' : level(p)) : st;
        return `<button type="button" class="sa-blk ${c}" style="left:${left}%;width:${width}%" data-sa-go="${esc(s.id)}" title="${esc(s.judul)} · ${s.mulai}-${s.selesai} WIB"><b>${s.mulai} ${esc(s.judul)}</b><small>${st === 'next' ? 'Terjadwal' : s.att.size + '/' + totalOf(d, s) + ' hadir (' + (p == null ? '–' : p + '%') + ')'}</small></button>`;
      }).join('');
      return `<div class="sa-trow${day === S.sel ? ' sel' : ''}"><b>${HARI[dow(day)].toUpperCase()} ${parts(day)[2]}<small>${BLN3[parts(day)[1] - 1]}</small></b><div class="sa-lane" style="--hw:${hw}%">${blks}</div></div>`;
    }).join('');
    return `<section class="sa-card sa-track"><div class="sa-tr"><div class="sa-axis"><span></span><div>${ticks}</div></div>${rows}</div>${inWin.length ? '' : '<div class="sa-empty">Tidak ada sesi pada pekan ini.</div>'}</section>`;
  }

  function modalHtml(d) {
    const ym = S.sel.slice(0, 7), cur = monthStats(d, ym);
    const rows = cur.low.map((x) => {
      const email = getStudentEmail(x.nama);
      const subject = `Evaluasi Kehadiran Mentoring Dieng Cyber - ${x.nama}`;
      const body = `Halo ${x.nama},\n\nKakak instruktur melihat tingkat kehadiranmu di sesi mentoring bulan ${BLN[parts(S.sel)[1] - 1]} ${parts(S.sel)[0]} tercatat ${x.pct}% (hadir ${x.hadir} dari ${x.total} sesi).\n\nApakah ada kendala waktu atau kendala pembelajaran yang dihadapi? Silakan balas email ini ya, agar kita bisa mencari solusinya bersama.\n\nTetap semangat belajar!\nInstruktur Dieng Cyber`;
      const mailLink = emailLink(email, subject, body);
      return `<div class="sa-mrow"><span class="sa-av" style="background:var(--low-bg);color:var(--low)">${esc(initials(x.nama))}</span><span class="sa-nm" title="${esc(x.nama)} (${esc(email)})"><span>${esc(x.nama)}</span><small>Hadir ${x.hadir} dari ${x.total} sesi bulan ini</small></span><span class="sa-pct low">${x.pct}%</span><a class="sa-fu" href="${esc(mailLink)}" aria-label="Kirim email follow-up ke ${esc(x.nama)} (${esc(email)})"><i class="fa-solid fa-envelope"></i>Follow-up</a></div>`;
    }).join('');
    return `<div class="sa-modalbg" data-sa-modal="bg"><div class="sa-modal" role="dialog" aria-modal="true" aria-labelledby="saMt"><div class="sa-mh"><div><h3 id="saMt">Siswa perlu perhatian</h3><p>Kehadiran di bawah ${LOW}% pada sesi selesai bulan ${BLN[parts(S.sel)[1] - 1]} ${parts(S.sel)[0]}.</p></div><button type="button" class="sa-mx" data-sa-modal="close" aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="sa-mb">${rows || '<div class="sa-empty">Tidak ada siswa di bawah batas. 🎉</div>'}</div></div></div>`;
  }

  // ---------- render ----------
  function ensure() {
    if (demoOn()) return;
    const key = S.sel.slice(0, 7) + '|' + S.start;
    fetchStudentEmails();
    if (S.loaded === key || S.failed === key || S.loading) return;
    S.loading = true; S.err = '';
    S.model = null;
    loadModel().then((m) => {
      S.model = m; S.loaded = key; S.loading = false;
      if (!S.picked) {
        S.picked = true;
        const inWin = sessionsIn(m, windowDays());
        const pick = inWin.find((s) => statusOf(s) === 'live') || inWin.filter((s) => statusOf(s) === 'done').pop() || null;
        if (pick) S.open.add(pick.id);
      }
      render();
    }).catch((err) => {
      S.loading = false; S.failed = key; S.err = errText(err);
      render();
    });
  }

  function render(afterFocus) {
    const host = S.host; if (!host) return;
    injectCss();
    ensure();
    const d = model();
    let html = '<div class="sa" data-tab="' + S.tab + '">';
    if (S.tab === 'rekap') {
      html += headerHtml(d, []) + '<div data-sa-rekap></div>';
    } else if (!d) {
      const msg = demoOn() ? 'Modul rekap belum termuat.' : (S.err || 'Memuat sesi…');
      html += headerHtml(null, windowDays()) + `<div class="sa-card sa-empty">${esc(msg)}${!demoOn() && S.err ? ' <button type="button" class="sa-link" data-sa-reload>Muat ulang</button>' : ''}</div>`;
    } else {
      const days = windowDays(), inWin = sessionsIn(d, days);
      html += headerHtml(d, days) + (S.tab === 'track' ? trackHtml(d, days, inWin) : daftarHtml(d, inWin));
      
      if (S.modal) html += modalHtml(d);
    }
    html += '<div class="sa-live" role="status" aria-live="polite"></div></div>';
    host.innerHTML = html;
    if (S.tab === 'rekap' && root.DCRekap) root.DCRekap.instruktur(host.querySelector('[data-sa-rekap]'));
    if (S.modal) { const x = host.querySelector('.sa-mx'); if (x) x.focus(); }
    if (afterFocus) afterFocus();
  }

  function say(msg) { const el = S.host && S.host.querySelector('.sa-live'); if (el) el.textContent = msg; }
  function find(id) { const d = model(); return d && d.sessions.find((s) => s.id === id); }
  function cardEl(id) { return S.host && Array.from(S.host.querySelectorAll('.sa-sess')).find((a) => a.dataset.sid === id); }

  function setOpen(id, open) {
    const art = cardEl(id), d = model(), s = find(id); if (!art || !d || !s) return;
    open ? S.open.add(id) : S.open.delete(id);
    art.classList.toggle('open', open);
    const body = art.querySelector('.sa-sb'), chev = art.querySelector('.sa-chev');
    body.hidden = !open; chev.setAttribute('aria-expanded', String(open));
    if (open && !body.dataset.f) { body.innerHTML = bodyHtml(d, s); body.dataset.f = '1'; }
  }

  function copyAbsent(id, btn) {
    const d = model(), s = find(id); if (!d || !s) return;
    const text = 'Siswa tidak hadir - ' + s.judul + ' (' + fmtDate(s.tanggal) + ')\n' + absentOf(d, s).map((n, i) => (i + 1) + '. ' + n).join('\n');
    const ok = () => { say('Daftar siswa yang absen disalin.'); const ic = btn.querySelector('i'); ic.className = 'fa-solid fa-check'; setTimeout(() => { ic.className = 'fa-regular fa-copy'; }, 1600); };
    const fallback = () => { const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (e) { say('Tidak bisa menyalin otomatis.'); } t.remove(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
  }

  function toggleMark(id, name, present) {
    const d = model(), s = find(id); if (!d || !s) return;
    if (present) s.att.add(name);
    else s.att.delete(name);
    const baseNames = (s.hadirNames || s.absentNames) ? (s.hadirNames || []).concat(s.absentNames || []) : (d.names || []);
    const all = Array.from(new Set(baseNames));
    if (s.hadirNames || s.absentNames) {
      s.hadirNames = all.filter((n) => s.att.has(n));
      s.absentNames = all.filter((n) => !s.att.has(n));
    }
    const hadirList = all.filter((n) => s.att.has(n));
    if (s.total) s.pct = Math.round((hadirList.length * 100) / s.total);
    if (!demoOn()) {
      const presentStudentIds = hadirList.map((n) => s.idByName && s.idByName[n]).filter((v) => v != null);
      let t = ''; try { t = root.localStorage.getItem('authToken') || ''; } catch (_) {}
      fetch('/api/instruktur/attendance/' + encodeURIComponent(s.id), {
        method: 'PUT',
        headers: Object.assign({ 'Content-Type': 'application/json' }, t ? { Authorization: 'Bearer ' + t } : {}),
        body: JSON.stringify({ presentStudentIds })
      }).catch(() => {});
    }
    say(name + (present ? ' ditandai hadir.' : ' dibatalkan kehadirannya.'));
    render();
  }

  async function openZoomAbsen() {
    const d = model();
    const today = todayWib();
    let sessions = (d && d.sessions ? d.sessions : []).slice();
    if (!sessions.length) {
      try {
        const jr = await api('/api/instruktur/jadwal?limit=50');
        const items = (jr && (jr.items || (jr.data && jr.data.items))) || [];
        sessions = items.map((x) => ({
          id: String(x.id),
          judul: x.judul || x.title || 'Sesi Mentoring',
          tanggal: x.tanggal || today,
          mulai: x.mulai || '',
          selesai: x.selesai || '',
          mentor: x.mentor || '',
          hadirNames: [],
          absentNames: [],
          idByName: {}
        }));
      } catch (_) {}
    }

    let rosterStudents = [];
    try {
      const res = await api('/api/instruktur/siswa');
      const items = (res && (res.items || (res.data && res.data.items))) || [];
      rosterStudents = items.map((u) => ({
        id: u.student_user_id != null ? u.student_user_id : u.id,
        nama: u.full_name || u.nama || u.username || ('Siswa #' + (u.student_user_id || u.id)),
        sub: u.grade ? (u.grade + (u.tahap ? ' · Tahap ' + u.tahap : '')) : ''
      })).filter((u) => u.nama);
    } catch (_) {}

    let mentorName = '';
    try {
      const side = document.getElementById('sideName');
      mentorName = (side && side.textContent && side.textContent.trim()) || localStorage.getItem('username') || 'Instruktur';
    } catch (_) { mentorName = 'Instruktur'; }

    let bg = document.getElementById('saZoomModal');
    if (bg) bg.remove();
    bg = document.createElement('div');
    bg.id = 'saZoomModal';
    bg.className = 'sa-modalbg sa-zroot';
    bg.innerHTML = `<div class="sa-modal" style="max-width:740px" role="dialog" aria-modal="true" aria-labelledby="saZmTitle">
      <div class="sa-mh" style="border-bottom:1px solid var(--bd);padding-bottom:14px">
        <div>
          <h3 id="saZmTitle" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <i class="fa-solid fa-clipboard-check" style="color:var(--acc)"></i>Tambah Data Absensi Mentoring
          </h3>
          <p>Isi data mentoring lalu pilih status kehadiran tiap siswa.</p>
        </div>
        <button type="button" class="sa-mx" data-zm-close aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div class="sa-mb" style="gap:12px;padding-top:14px">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div>
            <label style="display:block;font-size:11px;font-weight:700;margin-bottom:4px;color:var(--mut)" for="zmMentor">Nama Mentor</label>
            <input id="zmMentor" type="text" class="sa-zinp" value="${esc(mentorName)}" placeholder="Nama Instruktur">
          </div>
          <div>
            <label style="display:block;font-size:11px;font-weight:700;margin-bottom:4px;color:var(--mut)" for="zmDate">Tanggal Mentoring</label>
            <input id="zmDate" type="date" class="sa-zinp" value="${esc((sessions[0] && sessions[0].tanggal) || today)}">
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div>
            <label style="display:block;font-size:11px;font-weight:700;margin-bottom:4px;color:var(--mut)" for="zmSess">Sesi Jadwal</label>
            <select id="zmSess" class="sa-zsel">
              ${sessions.length
                ? sessions.map((s, i) => `<option value="${esc(String(s.id))}" ${i === 0 ? 'selected' : ''}>${esc(s.tanggal)} · ${esc(s.mulai)} — ${esc(s.judul)}</option>`).join('')
                : '<option value="">-- Belum ada jadwal sesi --</option>'}
            </select>
          </div>
          <div>
            <label style="display:block;font-size:11px;font-weight:700;margin-bottom:4px;color:var(--mut)" for="zmMateri">Materi</label>
            <input id="zmMateri" type="text" class="sa-zinp" value="${esc((sessions[0] && sessions[0].judul) || '')}" placeholder="Contoh: Pengenalan Logika & Loop">
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:4px">
          <div style="font-size:12px;font-weight:800">Peserta Hadir (Presensi Ulang)</div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            <input id="zmSearch" type="search" class="sa-zinp" style="width:180px;padding:6px 10px;font-size:12px" placeholder="Cari siswa..." autocomplete="off">
            <button type="button" class="sa-zbtn-sm" data-zm-all="hadir">Semua Hadir</button>
            <button type="button" class="sa-zbtn-sm" data-zm-all="tanpa_ket">Reset</button>
          </div>
        </div>

        <div id="zmCount" style="font-size:12px;font-weight:700;padding:8px 12px;border-radius:10px;background:var(--soft);border:1px solid var(--bd)"></div>

        <div id="zmList" style="display:grid;gap:8px;max-height:260px;overflow-y:auto;padding-right:2px"></div>
        <div id="zmMsg" hidden style="font-size:12px;font-weight:600;padding:8px 12px;border-radius:10px;background:var(--low-bg);color:var(--low)"></div>

        <div style="display:flex;align-items:center;justify-content:flex-end;gap:8px;padding-top:10px;border-top:1px solid var(--bd);flex-wrap:wrap">
          <button type="button" class="sa-zbtn-sm" data-zm-close>Tutup</button>
          <button type="button" class="sa-zbtn" id="zmSave"><i class="fa-solid fa-floppy-disk"></i>Simpan Absensi</button>
        </div>
      </div>
    </div>`;
    document.body.appendChild(bg);

    const mentorInp = bg.querySelector('#zmMentor');
    const dateInp = bg.querySelector('#zmDate');
    const materiInp = bg.querySelector('#zmMateri');
    const sel = bg.querySelector('#zmSess');
    const search = bg.querySelector('#zmSearch');
    const listEl = bg.querySelector('#zmList');
    const countEl = bg.querySelector('#zmCount');
    const msgEl = bg.querySelector('#zmMsg');

    function currentSess() {
      return sessions.find((s) => String(s.id) === sel.value) || null;
    }
    function studentsForSess(s) {
      const sessNames = s ? Array.from(new Set((s.hadirNames || []).concat(s.absentNames || []))) : [];
      const base = sessNames.length
        ? sessNames.map((n) => ({ id: s.idByName && s.idByName[n], nama: n, sub: '' }))
        : rosterStudents;
      const q = search.value.trim().toLowerCase();
      return q ? base.filter((u) => u.nama.toLowerCase().includes(q)) : base;
    }

    let statusMap = {};
    function loadForSess(s) {
      statusMap = {};
      const hadirSet = new Set(s ? (s.att ? Array.from(s.att) : (s.hadirNames || [])) : []);
      dateInp.value = (s && s.tanggal) || today;
      materiInp.value = (s && s.judul) || '';
      studentsForSess(s).forEach((u) => {
        statusMap[u.nama] = { status: hadirSet.has(u.nama) ? 'hadir' : 'tanpa_ket', ket: '' };
      });
    }
    function getStatus(nama) {
      return statusMap[nama] || { status: 'tanpa_ket', ket: '' };
    }
    function updateCount() {
      const all = studentsForSess(currentSess());
      let h = 0, t = 0, k = 0;
      all.forEach((u) => {
        const st = getStatus(u.nama).status;
        if (st === 'hadir') h++;
        else if (st === 'dengan_ket') k++;
        else t++;
      });
      countEl.innerHTML = `<span style="color:var(--good)">${h} Hadir</span> · <span style="color:var(--low)">${t} Tidak Hadir (Tanpa Ket.)</span> · <span style="color:var(--mid)">${k} Tidak Hadir (Dengan Ket.)</span>`;
    }
    function renderList() {
      const rows = studentsForSess(currentSess());
      listEl.innerHTML = rows.length ? rows.map((u, idx) => {
        const rec = getStatus(u.nama);
        const st = rec.status;
        const rName = 'zm_st_' + idx;
        return `<div class="sa-zrow" data-zm-row="${esc(u.nama)}">
          <div class="sa-zrow-top">
            <div style="display:flex;align-items:center;gap:9px;min-width:0;flex:1">
              <span class="sa-av" style="background:var(--acc-soft);color:var(--acc)">${esc(initials(u.nama))}</span>
              <div style="min-width:0">
                <div style="font-weight:700;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(u.nama)}</div>
                ${u.sub ? `<div style="font-size:11px;color:var(--mut)">${esc(u.sub)}</div>` : ''}
              </div>
            </div>
            <div class="sa-zradios">
              <label class="sa-zrad ${st === 'hadir' ? 'on-h' : ''}"><input type="radio" name="${rName}" value="hadir" data-zm-st="${esc(u.nama)}" ${st === 'hadir' ? 'checked' : ''} style="accent-color:var(--good)">Hadir</label>
              <label class="sa-zrad ${st === 'tanpa_ket' ? 'on-t' : ''}"><input type="radio" name="${rName}" value="tanpa_ket" data-zm-st="${esc(u.nama)}" ${st === 'tanpa_ket' ? 'checked' : ''} style="accent-color:var(--low)">Tidak Hadir (Tanpa Ket.)</label>
              <label class="sa-zrad ${st === 'dengan_ket' ? 'on-k' : ''}"><input type="radio" name="${rName}" value="dengan_ket" data-zm-st="${esc(u.nama)}" ${st === 'dengan_ket' ? 'checked' : ''} style="accent-color:var(--mid)">Tidak Hadir (Dengan Ket.)</label>
            </div>
          </div>
          ${st === 'dengan_ket' ? `<input type="text" class="sa-zinp" style="padding:6px 10px;font-size:12px" data-zm-ket="${esc(u.nama)}" value="${esc(rec.ket || '')}" placeholder="Tulis keterangan (misal: Izin acara keluarga / Sakit)...">` : ''}
        </div>`;
      }).join('') : '<div class="sa-empty">Belum ada siswa binaan yang ditugaskan.</div>';
      updateCount();
    }

    loadForSess(currentSess());
    renderList();

    sel.addEventListener('change', () => { loadForSess(currentSess()); renderList(); });
    search.addEventListener('input', () => renderList());
    listEl.addEventListener('change', (e) => {
      const rd = e.target.closest('[data-zm-st]');
      if (!rd) return;
      const nama = rd.dataset.zmSt;
      const prev = getStatus(nama);
      statusMap[nama] = { status: rd.value, ket: rd.value === 'dengan_ket' ? prev.ket : '' };
      renderList();
    });
    listEl.addEventListener('input', (e) => {
      const inp = e.target.closest('[data-zm-ket]');
      if (!inp) return;
      const nama = inp.dataset.zmKet;
      const prev = getStatus(nama);
      statusMap[nama] = { status: prev.status, ket: inp.value };
    });
    bg.addEventListener('click', async (e) => {
      if (e.target === bg || e.target.closest('[data-zm-close]')) { bg.remove(); return; }
      const allBtn = e.target.closest('[data-zm-all]');
      if (allBtn) {
        const v = allBtn.dataset.zmAll;
        studentsForSess(currentSess()).forEach((u) => { statusMap[u.nama] = { status: v, ket: '' }; });
        renderList();
        return;
      }
      if (e.target.closest('#zmSave')) {
        const s = currentSess();
        const rows = studentsForSess(s);
        const records = rows.map((u) => {
          const rec = getStatus(u.nama);
          return { studentId: u.id, nama: u.nama, status: rec.status, ket: rec.ket || '' };
        });
        const hadirList = records.filter((r) => r.status === 'hadir').map((r) => r.nama);
        const idMap = Object.assign({}, (s && s.idByName) || {});
        rosterStudents.forEach((u) => { if (u.id != null) idMap[u.nama] = u.id; });
        const presentStudentIds = hadirList.map((n) => idMap[n]).filter((v) => v != null);

        const saveBtn = bg.querySelector('#zmSave');
        saveBtn.disabled = true;
        msgEl.hidden = true;
        try {
          let t = ''; try { t = root.localStorage.getItem('authToken') || ''; } catch (_) {}
          const url = s ? ('/api/instruktur/attendance/' + encodeURIComponent(s.id)) : '/api/instruktur/attendance';
          const res = await fetch(url, {
            method: s ? 'PUT' : 'POST',
            headers: Object.assign({ 'Content-Type': 'application/json' }, t ? { Authorization: 'Bearer ' + t } : {}),
            body: JSON.stringify({ presentStudentIds, mentor: mentorInp.value.trim(), tanggal: dateInp.value, materi: materiInp.value.trim(), records })
          });
          if (!res.ok) {
            const errBody = await res.json().catch(() => null);
            throw new Error((errBody && errBody.message) || ('Endpoint backend belum tersedia (HTTP ' + res.status + ')'));
          }
          bg.remove();
          S.loaded = '';
          say(`Absensi disimpan ke server (${hadirList.length} hadir dari ${records.length} siswa).`);
          render();
        } catch (err) {
          saveBtn.disabled = false;
          msgEl.textContent = (err && err.message) || 'Gagal menyimpan absensi ke server.';
          msgEl.hidden = false;
        }
      }
    });
  }

  function bind(host) {
    if (host.__sa) return; host.__sa = true;
    host.addEventListener('click', (e) => {
      const t = e.target, g = (sel) => t.closest(sel);
      let b;
      if ((b = g('[data-sa-zoom]'))) return openZoomAbsen();
      if ((b = g('[data-sa-mark]'))) return toggleMark(b.dataset.saMark, b.dataset.name, b.dataset.present === '1');
      if ((b = g('[data-sa-tab]'))) { S.tab = b.dataset.saTab; S.modal = false; return render(); }
      if (g('[data-sa-reload]')) { S.loaded = ''; S.failed = ''; S.model = null; S.err = ''; return render(); }
      if ((b = g('[data-sa-wk]'))) { const n = +b.dataset.saWk * 7; S.start = shift(S.start, n); S.sel = shift(S.sel, n); return render(); }
      if (g('[data-sa-today]')) { resetWeek(); return render(); }
      if ((b = g('[data-sa-day]'))) {
        S.sel = b.dataset.saDay; const d = model(), first = d && d.sessions.find((s) => s.tanggal === S.sel);
        if (first && S.tab === 'daftar') { S.filter = 'all'; S.open.add(first.id); }
        return render(() => { const a = first && S.tab === 'daftar' && cardEl(first.id); if (a) a.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
      }
      if ((b = g('[data-sa-f]'))) { S.filter = b.dataset.saF; return render(); }
      if ((b = g('[data-sa-all]'))) {
        const d = model(); if (!d) return;
        const open = b.dataset.saAll === 'open';
        host.querySelectorAll('.sa-sess').forEach((a) => setOpen(a.dataset.sid, open));
        return;
      }
      if ((b = g('[data-sa-copy]'))) return copyAbsent(b.dataset.saCopy, b);
      if ((b = g('[data-sa-go]'))) { const id = b.dataset.saGo; S.tab = 'daftar'; S.filter = 'all'; S.open.add(id); return render(() => { const a = cardEl(id); if (a) a.scrollIntoView({ block: 'start' }); }); }
      if ((b = g('[data-sa-modal]'))) {
        const k = b.dataset.saModal;
        if (k === 'open') { S.modal = true; return render(); }
        if (k === 'close' || (k === 'bg' && t === b)) { S.modal = false; return render(() => { const l = host.querySelector('[data-sa-modal="open"]'); if (l) l.focus(); }); }
        return;
      }
      if ((b = g('[data-sa-t]'))) {
        if (t.closest('a,input,.sa-bt,.sa-cols')) return;
        const id = b.dataset.saT; return setOpen(id, !S.open.has(id));
      }
    });
    host.addEventListener('input', (e) => {
      const el = e.target; if (!el.matches || !el.matches('[data-sa-q]')) return;
      const id = el.dataset.saQ, d = model(), s = find(id); if (!d || !s) return;
      S.q[id] = el.value;
      const box = Array.from(host.querySelectorAll('[data-sa-lists]')).find((x) => x.dataset.saLists === id);
      if (box) box.innerHTML = listsHtml(d, s);
    });
    host.addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.modal) { S.modal = false; render(() => { const l = host.querySelector('[data-sa-modal="open"]'); if (l) l.focus(); }); } });
  }

  function mount(host) {
    if (typeof host === 'string') host = document.querySelector(host);
    if (!host) return;
    S.host = host; bind(host);
    if (!S.init) {
      S.init = true; resetWeek();
      const d = model();
      if (d) {
        const inWin = sessionsIn(d, windowDays());
        const pick = inWin.find((s) => statusOf(s) === 'live') || inWin.filter((s) => statusOf(s) === 'done').pop();
        if (pick) S.open.add(pick.id);
      }
    }
    render();
  }

  root.DCSesi = { mount: mount, _state: S };
})(window);
