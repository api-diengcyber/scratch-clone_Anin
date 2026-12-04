/* Modul Finance (frontend): Ringkasan Finance, Transaksi Siswa, dan Pembayaran.
   Sumber data: /api/admin/finance/summary, /transactions, dan /expenses.
   Bila server tidak bisa dihubungi, halaman memakai data contoh finance-data.js
   dan menampilkan penanda "Data contoh" (verifikasi/pengeluaran hanya lokal). */
(function () {
  'use strict';
  const D = window.DCFinanceData || null;

  const $ = (s, r = document) => r.querySelector(s);
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rp = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
  const toast = (m, t) => { if (typeof showToast === 'function') showToast(m, t); };
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const shift = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const shiftIso = (s, n) => { const x = new Date(s + 'T00:00:00'); x.setDate(x.getDate() + n); return iso(x); };
  const wibDate = (v) => {
    try { return new Date(v).toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' }); }
    catch (_) { return iso(today()); }
  };
  const fmt = (s) => new Date(s + 'T00:00:00').toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  const GRADE = { SD: 'SD', SMP: 'SMP', SMK: 'SMA / SMK' };
  const ST = {
    paid: ['Lunas', 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'],
    pending: ['Menunggu', 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'],
    failed: ['Gagal', 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300'],
    refunded: ['Dikembalikan', 'bg-slate-100 text-slate-600 dark:bg-slate-700/50 dark:text-slate-300']
  };
  // BD = gaya badge yang dipakai tabel Pembayaran/Invoice (memisahkan pending manual vs gateway).
  const BD = {
    paid: ['Lunas', 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30', 'bg-emerald-500'],
    verif: ['Menunggu Verifikasi', 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/30', 'bg-amber-500'],
    gateway: ['Menunggu Gateway', 'bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe] dark:bg-[#3b82f6]/10 dark:text-[#93c5fd] dark:border-[#3b82f6]/30', 'bg-[#3b82f6]'],
    failed: ['Gagal', 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/30', 'bg-rose-500'],
    refunded: ['Dikembalikan', 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-700/50 dark:text-slate-300 dark:border-slate-600', 'bg-slate-400']
  };
  // Menerima status (string) maupun objek transaksi.
  const badge = (x) => {
    const s = typeof x === 'string' ? x : x.status;
    const k = s === 'pending' ? (MANUAL.includes(typeof x === 'string' ? '' : x.metode) ? 'verif' : 'gateway') : s;
    const d = BD[k] || BD.refunded;
    return '<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold whitespace-nowrap ' + d[1] + '"><span class="w-1.5 h-1.5 rounded-full ' + d[2] + '"></span>' + d[0] + '</span>';
  };
  const CARD = 'rounded-2xl border border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-900';
  const BTN = 'px-3.5 py-2 rounded-xl text-sm font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-jade-50 dark:hover:bg-slate-800';
  const AB = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-jade-400';
  const AB_VIEW = AB + ' border-jade-200 dark:border-jade-500/40 text-jade-700 dark:text-jade-300 hover:bg-jade-50 dark:hover:bg-jade-500/10';
  const AB_OK = AB + ' border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700';
  const AB_NO = AB + ' border-rose-200 dark:border-rose-500/40 text-rose-600 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/10';
  const btnDetail = (id) => '<button type="button" data-fin-detail="' + esc(id) + '" class="' + AB_VIEW + '"><i class="fa-solid fa-eye"></i>Detail</button>';
  const IB = 'inline-flex items-center justify-center w-9 h-9 rounded-xl border text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-jade-400';
  const ib = (attr, id, icon, cls, label) => '<button type="button" ' + attr + '="' + esc(id) + '" title="' + label + '" aria-label="' + label + ' ' + esc(id) + '" class="' + IB + ' ' + cls + '"><i class="fa-solid ' + icon + '"></i></button>';
  const IBTN = 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800';
  const btnOk = (id) => ib('data-fin-verify', id, 'fa-check', 'bg-emerald-50 border-emerald-100 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:border-emerald-500/30', 'Verifikasi');
  const btnNo = (id) => ib('data-fin-reject', id, 'fa-xmark', 'bg-rose-50 border-rose-100 text-rose-500 hover:bg-rose-100 dark:bg-rose-500/10 dark:border-rose-500/30', 'Tolak');
  const actions = (x) => '<div class="flex items-center justify-end gap-1.5">' + ib('data-fin-detail', x.id, 'fa-eye', IBTN, 'Lihat detail') + (x.status === 'pending' && MANUAL.includes(x.metode) ? btnOk(x.id) + btnNo(x.id) : '') + '</div>';
  const FIELD = 'px-3 py-2 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200';
  const iconBtn = (attr, id, icon, title) => '<button type="button" data-fin-' + attr + '="' + esc(id) + '" title="' + title + '" aria-label="' + title + '" class="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"><i class="fa-solid ' + icon + '"></i></button>';

  // ---------- data ----------
  let siswa = [], trx = [], exp = [], demoMode = false, demoReason = '', ready = null, activeView = '';
  let byId = new Map();
  const OV_KEY = 'dc-finance-status', MANUAL = ['Transfer Bank', 'Tunai'];
  let OV = (function () { try { return JSON.parse(localStorage.getItem(OV_KEY)) || {}; } catch (_) { return {}; } })();
  const saveOv = () => { try { localStorage.setItem(OV_KEY, JSON.stringify(OV)); } catch (_) {} };
  const api = (p, o) => window.DCAdminApi.request(p, o);
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
  // Log lokal untuk tampilan aktivitas. Mutasi lewat API sudah dicatat server,
  // jadi ini hanya salinan UI dan tidak menulis ke admin_audit.
  const audit = (module, action, entityType, entityId, summary, before, after) => {
    try {
      const A = window.DCFinanceAudit;
      if (A && typeof A.log === 'function') A.log({ module, action, entityType, entityId, summary, before, after });
    } catch (_) {}
  };

  async function loadUsers() {
    let list = [];
    try { const r = await api('/api/admin/users?limit=100'); list = r.users || r.items || r.data || []; } catch (_) {}
    return list.filter((u) => u.status !== 'deleted').map((u) => ({
      id: u.id,
      nama: u.full_name || u.username || 'Siswa #' + u.id,
      username: u.username || '',
      email: u.email || '',
      grades: (u.allowedGrades || []).map(String)
    }));
  }

  function mapTrx(x) {
    const s = byId.get(String(x.studentId)) || {};
    return {
      rid: x.id,
      id: x.code || ('TRX-' + x.id),
      tanggal: x.paidOn || (x.createdAt ? wibDate(x.createdAt) : iso(today())),
      // Tanggal pencatatan/invoice: tetap memakai waktu transaksi dibuat, bukan tanggal bayar.
      dibuat: x.createdAt ? wibDate(x.createdAt) : iso(today()),
      siswa: {
        id: x.studentId,
        nama: x.studentName || s.nama || ('Siswa #' + x.studentId),
        username: x.studentUsername || s.username || '',
        email: s.email || ''
      },
      jenjang: x.grade || '',
      jalur: x.learningPathName || x.learningPathId || '',
      path: x.learningPathId || '',
      harga: Number(x.price || 0),
      diskon: Number(x.discount || 0),
      total: Number(x.total || 0),
      metode: x.method || '',
      status: x.status || 'pending',
      catatan: x.note || '',
      promo: x.promo || ''
    };
  }

  function mapExp(x) {
    return {
      rid: x.id,
      id: x.code || ('EXP-' + x.id),
      kategori: x.kategori || '',
      nominal: Number(x.nominal || 0),
      tanggal: x.tanggal || '',
      catatan: x.catatan || ''
    };
  }

  async function fetchAll(pathname, params = {}) {
    const out = [];
    for (let page = 1; page <= 50; page++) {
      const qs = new URLSearchParams({ ...params, page: String(page), limit: '100' });
      const r = await api(pathname + '?' + qs.toString());
      const items = r.items || [];
      out.push(...items);
      if (!items.length || page >= (r.pages || 1)) break;
    }
    return out;
  }

  function resolveDemo() {
    if (!D) { siswa = []; trx = []; exp = []; return; }
    siswa = (D.siswaContoh || []).slice();
    const t = today();
    trx = (D.transaksi || []).map((x) => {
      const jenjang = x.path.split('|')[0];
      const pool = siswa.filter((s) => s.grades.includes(jenjang));
      const s = (pool.length ? pool : siswa)[x.pick % (pool.length || siswa.length)];
      const o = OV[x.id];
      const dibuat = iso(shift(t, -x.daysAgo));
      return {
        ...x, rid: x.id, status: o ? o.status : x.status, catatan: o ? o.note : '',
        tanggal: dibuat, dibuat, jenjang, jalur: x.path.split('|')[1] || '',
        siswa: s, total: Math.max(0, x.harga - x.diskon)
      };
    });
    exp = (D.pengeluaran || []).filter((e) => e.kategori !== 'Gaji & Honor').map((e) => ({ ...e, rid: e.id, tanggal: iso(shift(t, -e.daysAgo)) }));
    oth = [];
    refreshCo();
  }

  // Data transaksi siswa tetap dari API Student Finance. Ringkasan operasional
  // mengambil pengeluaran terealisasi dan pemasukan lain dari Company Finance.
  let oth = [];
  let companySourceActive = false;
  function normalizeCompanyRow(x, prefix) {
    const date = x.tanggal || x.date || x.paidOn || x.createdAt || '';
    return {
      ...x,
      rid: x.rid != null ? x.rid : x.id,
      id: x.code || x.id || (prefix + '-' + Math.random().toString(36).slice(2, 8)),
      kategori: x.kategori || x.category || x.jenis || 'Lainnya',
      nominal: Number(x.nominal != null ? x.nominal : (x.amount != null ? x.amount : (x.total || 0))),
      tanggal: /^\d{4}-\d{2}-\d{2}$/.test(String(date)) ? String(date) : (date ? wibDate(date) : iso(today())),
      catatan: x.catatan || x.note || x.description || ''
    };
  }
  function refreshCo() {
    const c = window.DCCompany;
    if (c && typeof c.realizedExpenses === 'function' && typeof c.otherIncome === 'function') {
      exp = (c.realizedExpenses() || []).map((x) => normalizeCompanyRow(x, 'COMP-EXP'));
      oth = (c.otherIncome() || []).map((x) => normalizeCompanyRow(x, 'COMP-IN'));
      companySourceActive = true;
      return true;
    }
    companySourceActive = false;
    oth = [];
    if (demoMode && D) {
      exp = (D.pengeluaran || []).filter((e) => e.kategori !== 'Gaji & Honor').map((e) => ({ ...e, rid: e.id, tanggal: iso(shift(today(), -e.daysAgo)) }));
    }
    return false;
  }

  async function loadData() {
    // Pemasukan/pengeluaran perusahaan dan payroll dimuat modul masing-masing.
    // Tunggu sebentar supaya ringkasan memakai angka server, bukan data contoh.
    try {
      const waits = [];
      if (window.DCCompany && typeof window.DCCompany.ready === 'function') waits.push(window.DCCompany.ready());
      if (window.DCPayroll && typeof window.DCPayroll.ready === 'function') waits.push(window.DCPayroll.ready());
      waits.push(pkReady, pmReady);
      if (waits.length) await Promise.all(waits);
    } catch (_) {}
    if (!window.DCAdminApi) {
      demoMode = true;
      demoReason = 'Klien API Admin tidak termuat.';
      resolveDemo();
      return;
    }
    try {
      const [users, txRows, expRows] = await Promise.all([
        loadUsers(),
        fetchAll('/api/admin/finance/transactions'),
        fetchAll('/api/admin/finance/expenses')
      ]);
      siswa = users;
      byId = new Map(siswa.map((s) => [String(s.id), s]));
      trx = txRows.map(mapTrx);
      exp = expRows.map(mapExp);
      demoMode = false;
      demoReason = '';
      refreshCo();
    } catch (err) {
      demoMode = true;
      demoReason = 'Data keuangan server tidak bisa dimuat (' + (err.message || 'tidak diketahui') + ').';
      resolveDemo();
    }
  }

  async function reloadExpenses() {
    if (demoMode) return;
    exp = (await fetchAll('/api/admin/finance/expenses')).map(mapExp);
    // Jika Company Finance aktif, sumber pengeluaran laporan tetap data realisasi Company.
    if (companySourceActive) refreshCo();
  }

  function init() {
    if (!ready) ready = loadData();
    return ready;
  }

  // ---------- util ----------
  // CSV: pemisah titik koma (Excel/Sheets berlokal Indonesia memakai ";" sebagai pemisah daftar).
  // Sel teks yang diawali = + - @ (atau tab/CR) dinetralkan dengan tanda kutip tunggal agar tidak
  // dijalankan sebagai rumus. Angka asli dan string angka murni dibiarkan supaya nominal tetap angka.
  const CSV_SEP = ';';
  const CSV_NUM = /^[-+]?\d+(?:[.,]\d+)?$/;
  function csvCell(v) {
    let s = v == null ? '' : String(v);
    if (typeof v !== 'number' && !CSV_NUM.test(s) && /^(?:[=+\-@\t\r\n]|\s+[=+\-@])/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function csv(rows, cols) {
    const line = (cells) => cells.join(CSV_SEP);
    return '\ufeff' + [line(cols.map((c) => csvCell(c[0])))].concat(rows.map((r) => line(cols.map((c) => csvCell(c[1](r)))))).join('\r\n');
  }
  // Identitas admin dari sesi login dashboard (/api/admin/me, diisi admin.js ke window.DCAdminMe).
  // Tanpa nilai cadangan: bila sesi belum terbaca, hasilnya kosong dan pemanggil harus menolak aksinya.
  function actor() {
    const m = window.DCAdminMe || {}, u = m.user || m;
    const nama = u.full_name || u.fullName || u.name || u.username || (u.email ? String(u.email).split('@')[0] : '');
    return { id: u.id != null ? String(u.id) : '', nama: String(nama || '').trim() };
  }
  function download(name, text) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const TRX_COLS = [['ID Transaksi', (r) => r.id], ['Tanggal', (r) => r.tanggal], ['Nama Siswa', (r) => r.siswa.nama], ['Jenjang', (r) => GRADE[r.jenjang]], ['Learning Path', (r) => r.jalur],
    ['Harga Awal', (r) => r.harga], ['Diskon', (r) => r.diskon], ['Total Pembayaran', (r) => r.total], ['Metode', (r) => r.metode], ['Status', (r) => ST[r.status][0]]];
  const banner = () => demoMode
    ? '<div class="rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200"><i class="fa-solid fa-flask mr-2"></i><b>Data contoh.</b> ' + esc(demoReason || 'Server finance belum bisa dihubungi.') + ' Angka di halaman ini bukan data keuangan sebenarnya, dan perubahan hanya tersimpan di browser ini. <button type="button" data-fin="reload" class="font-semibold underline ml-1">Coba lagi</button></div>'
    : '';
  const head = (title, sub, extra) => '<div class="flex flex-wrap items-end justify-between gap-3"><div><h1 class="text-xl font-extrabold text-slate-900 dark:text-white">' + title + '</h1><p class="text-sm text-slate-500 dark:text-slate-400">' + sub + '</p></div>' + (extra || '') + '</div>';

  // ================= RINGKASAN FINANCE =================
  const P = { key: 'month', from: '', to: '' };
  const PERIODS = [['today', 'Hari ini'], ['week', 'Minggu ini'], ['month', 'Bulan ini'], ['year', 'Tahun ini'], ['custom', 'Pilih tanggal']];

  function range() {
    const t = today();
    if (P.key === 'today') return [iso(t), iso(t)];
    if (P.key === 'week') return [iso(shift(t, -((t.getDay() + 6) % 7))), iso(t)];
    if (P.key === 'month') return [iso(new Date(t.getFullYear(), t.getMonth(), 1)), iso(t)];
    if (P.key === 'year') return [iso(new Date(t.getFullYear(), 0, 1)), iso(t)];
    return [P.from, P.to];
  }
  const within = (d, r) => d >= r[0] && d <= r[1];

  function chartBuckets(r, masuk, keluar) {
    const a = new Date(r[0] + 'T00:00:00'), b = new Date(r[1] + 'T00:00:00');
    const daily = (b - a) / 864e5 <= 45, B = [], idx = {};
    for (let d = new Date(a); d <= b; d = daily ? shift(d, 1) : new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
      const k = iso(d).slice(0, daily ? 10 : 7);
      if (idx[k] === undefined) { idx[k] = B.length; B.push({ k, label: daily ? d.getDate() + '/' + (d.getMonth() + 1) : d.toLocaleDateString('id-ID', { month: 'short' }), in: 0, out: 0 }); }
    }
    const key = (s) => s.slice(0, daily ? 10 : 7);
    masuk.forEach((v, d) => { const i = idx[key(d)]; if (i !== undefined) B[i].in += v; });
    keluar.forEach((v, d) => { const i = idx[key(d)]; if (i !== undefined) B[i].out += v; });
    const max = Math.max(1, ...B.map((x) => Math.max(x.in, x.out))), W = 640, H = 220, pad = 28, bw = (W - pad * 2) / B.length;
    const step = Math.ceil(B.length / 12);
    const bars = B.map((x, i) => {
      const h1 = (x.in / max) * (H - 50), h2 = (x.out / max) * (H - 50), bx = pad + i * bw, w = Math.max(2, bw * 0.34);
      return '<rect x="' + (bx + bw * 0.12) + '" y="' + (H - 24 - h1) + '" width="' + w + '" height="' + h1 + '" rx="2" fill="#10b981"><title>' + x.label + ' · masuk ' + rp(x.in) + '</title></rect>' +
        '<rect x="' + (bx + bw * 0.12 + w + 1) + '" y="' + (H - 24 - h2) + '" width="' + w + '" height="' + h2 + '" rx="2" fill="#fb7185"><title>' + x.label + ' · keluar ' + rp(x.out) + '</title></rect>' +
        (i % step === 0 ? '<text x="' + (bx + bw / 2) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="10" fill="#94a3b8">' + x.label + '</text>' : '');
    }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="w-full h-auto" role="img" aria-label="Grafik pemasukan dan pengeluaran">' +
      '<text x="' + pad + '" y="12" font-size="10" fill="#94a3b8">Maks. ' + rp(max) + '</text><line x1="' + pad + '" y1="' + (H - 24) + '" x2="' + (W - pad) + '" y2="' + (H - 24) + '" stroke="#e2e8f0"/>' + bars + '</svg>';
  }

  // Bentuk data sama dengan respons /api/admin/finance/summary, dipakai saat
  // server belum bisa dihubungi atau saat ringkasan server gagal dimuat.
  function localSummary(r) {
    const T = trx.filter((x) => within(x.tanggal, r));
    const E = exp.filter((x) => within(x.tanggal, r));
    const paid = T.filter((x) => x.status === 'paid'), pend = T.filter((x) => x.status === 'pending');
    const O = (oth || []).filter((x) => within(x.tanggal, r));
    const pemasukan = sum(paid, (x) => Number(x.total) || 0) + sum(O, (x) => Number(x.nominal) || 0);
    const pengeluaran = sum(E, (x) => Number(x.nominal) || 0);
    const kat = {}, masuk = {}, keluar = {};
    E.forEach((x) => {
      kat[x.kategori] = (kat[x.kategori] || 0) + x.nominal;
      keluar[x.tanggal] = (keluar[x.tanggal] || 0) + x.nominal;
    });
    paid.forEach((x) => { masuk[x.tanggal] = (masuk[x.tanggal] || 0) + (Number(x.total) || 0); });
    O.forEach((x) => { masuk[x.tanggal] = (masuk[x.tanggal] || 0) + (Number(x.nominal) || 0); });
    const harian = [];
    for (let d = r[0]; d <= r[1]; d = shiftIso(d, 1)) harian.push({ tanggal: d, masuk: masuk[d] || 0, keluar: keluar[d] || 0 });
    const count = (s) => T.filter((x) => x.status === s).length;
    return {
      from: r[0], to: r[1], pemasukan, pengeluaran, laba: pemasukan - pengeluaran,
      diskon: sum(paid, (x) => x.diskon),
      transaksi: {
        total: T.length, paid: count('paid'), pending: count('pending'),
        failed: count('failed'), refunded: count('refunded'),
        pemasukan, menunggu: sum(pend, (x) => x.total)
      },
      menunggu: { total: sum(pend, (x) => x.total), count: pend.length },
      perJenjang: ['SD', 'SMP', 'SMK'].map((grade) => ({
        grade,
        total: sum(paid.filter((x) => x.jenjang === grade), (x) => x.total),
        count: paid.filter((x) => x.jenjang === grade).length
      })),
      pengeluaranKategori: Object.entries(kat).sort((a, b) => b[1] - a[1]).map(([kategori, total]) => ({
        kategori, total, count: E.filter((x) => x.kategori === kategori).length
      })),
      harian
    };
  }

  async function summaryFor(r) {
    if (!demoMode) {
      try {
        return await api('/api/admin/finance/summary?from=' + encodeURIComponent(r[0]) + '&to=' + encodeURIComponent(r[1]));
      } catch (err) {
        toast('Ringkasan server gagal dimuat: ' + err.message, 'error');
      }
    }
    return localSummary(r);
  }

  async function drawOverview() {
    const v = $('#view-finance'), r = range();
    if (!v) return;
    const bad = P.key === 'custom' && (!r[0] || !r[1] || r[0] > r[1]);
    const T = bad ? [] : trx.filter((x) => within(x.tanggal, r));
    const E = bad ? [] : exp.filter((x) => within(x.tanggal, r));
    const O = bad ? [] : oth.filter((x) => within(x.tanggal, r));
    const paid = T.filter((x) => x.status === 'paid');
    const pend = T.filter((x) => x.status === 'pending');
    const studentIncome = sum(paid, (x) => Number(x.total) || 0);
    const otherIncome = sum(O, (x) => Number(x.nominal) || 0);
    const inc = studentIncome + otherIncome;
    const out = sum(E, (x) => Number(x.nominal) || 0);
    const laba = inc - out;
    const trxSum = {
      total: T.length,
      paid: paid.length,
      pending: pend.length,
      failed: T.filter((x) => x.status === 'failed').length,
      refunded: T.filter((x) => x.status === 'refunded').length
    };
    const byJ = allGradeKeys().map((grade) => ({
      grade,
      total: sum(paid.filter((x) => x.jenjang === grade), (x) => Number(x.total) || 0)
    }));
    const bestSellers = allGradeKeys().map((grade) => {
      const counts = new Map();
      paid.filter((x) => x.jenjang === grade && x.jalur).forEach((x) => {
        const cur = counts.get(x.jalur) || { jalur: x.jalur, count: 0, total: 0 };
        cur.count += 1;
        cur.total += Number(x.total) || 0;
        counts.set(x.jalur, cur);
      });
      const top = Array.from(counts.values()).sort((a, b) => b.count - a.count || b.total - a.total)[0] || null;
      return { grade, top };
    });
    const categoryTotals = {};
    E.forEach((x) => {
      const k = x.kategori || 'Lainnya';
      categoryTotals[k] = (categoryTotals[k] || 0) + (Number(x.nominal) || 0);
    });
    const byK = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
    const masuk = new Map(), keluar = new Map();
    const addDaily = (target, date, amount) => {
      if (!date || !Number.isFinite(Number(amount))) return;
      target.set(date, (target.get(date) || 0) + Number(amount));
    };
    paid.forEach((x) => addDaily(masuk, x.tanggal, x.total));
    O.forEach((x) => addDaily(masuk, x.tanggal, x.nominal));
    E.forEach((x) => addDaily(keluar, x.tanggal, x.nominal));
    const recent = T.slice().sort((a, b) => b.tanggal.localeCompare(a.tanggal) || String(b.id).localeCompare(String(a.id))).slice(0, 8);
    const listExp = E.slice().sort((a, b) => b.tanggal.localeCompare(a.tanggal) || String(b.rid).localeCompare(String(a.rid)));
    const card = (label, val, tone, icon) => '<div class="' + CARD + ' p-4"><div class="flex items-center justify-between"><span class="text-sm text-slate-500 dark:text-slate-400">' + label + '</span><i class="fa-solid ' + icon + ' ' + tone + '"></i></div><div class="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">' + val + '</div></div>';
    const dist = (rows, total, color) => rows.map((q) => '<div class="mb-2"><div class="flex justify-between text-sm"><span class="text-slate-600 dark:text-slate-300">' + esc(q[0]) + '</span><span class="font-semibold text-slate-800 dark:text-slate-100">' + rp(q[1]) + '</span></div><div class="h-2 rounded-full bg-slate-100 dark:bg-slate-800 mt-1"><div class="h-2 rounded-full" style="width:' + (total ? Math.round(q[1] / total * 100) : 0) + '%;background:' + color + '"></div></div></div>').join('') || '<p class="text-sm text-slate-400">Belum ada data pada periode ini.</p>';

    v.innerHTML = head('Ringkasan Finance', 'Pemasukan = pembayaran siswa Lunas ditambah pemasukan lain dari Company Finance. Pengeluaran = pengeluaran Company Finance yang sudah Dibayar. Laba bersih = pemasukan dikurangi pengeluaran.',
      '<button type="button" data-fin="export-overview" class="' + BTN + '"><i class="fa-solid fa-file-arrow-down mr-1.5"></i>Export laporan</button>') + banner() +
      '<div class="flex flex-wrap items-center gap-2" role="group" aria-label="Periode">' + PERIODS.map((p) => '<button type="button" data-fin-period="' + p[0] + '" aria-pressed="' + (P.key === p[0]) + '" class="px-3.5 py-2 rounded-xl text-sm font-semibold ' + (P.key === p[0] ? 'bg-jade-600 text-white' : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-jade-50 dark:hover:bg-slate-800') + '">' + p[1] + '</button>').join('') +
      (P.key === 'custom' ? '<input type="date" data-fin-date="from" value="' + esc(P.from) + '" class="' + FIELD + '" aria-label="Dari tanggal"><span class="text-slate-400">–</span><input type="date" data-fin-date="to" value="' + esc(P.to) + '" class="' + FIELD + '" aria-label="Sampai tanggal">' : '') + '</div>' +
      (bad ? '<p class="text-sm text-rose-600">Isi kedua tanggal, dan pastikan tanggal akhir tidak lebih awal dari tanggal awal.</p>' : '') +
      '<div class="grid grid-cols-2 xl:grid-cols-4 gap-3">' + card('Total pemasukan', rp(inc), 'text-emerald-500', 'fa-arrow-trend-up') + card('Total pengeluaran', rp(out), 'text-rose-500', 'fa-arrow-trend-down') +
      card('Laba bersih', (laba < 0 ? '−' : '') + rp(Math.abs(laba)), laba < 0 ? 'text-rose-500' : 'text-jade-600', 'fa-scale-balanced') + card('Pembayaran menunggu', rp(sum(pend, (x) => x.total)) + ' <span class="text-sm font-semibold text-slate-400">(' + pend.length + ')</span>', 'text-amber-500', 'fa-hourglass-half') + '</div>' +
      '<div class="grid lg:grid-cols-3 gap-3"><div class="' + CARD + ' p-4 lg:col-span-2"><div class="flex items-center justify-between mb-2"><h2 class="font-bold text-slate-800 dark:text-white">Pemasukan dan pengeluaran</h2><span class="text-xs text-slate-500"><span class="inline-block w-2.5 h-2.5 rounded-sm bg-emerald-500 mr-1"></span>Masuk <span class="inline-block w-2.5 h-2.5 rounded-sm bg-rose-400 ml-3 mr-1"></span>Keluar</span></div>' + (bad ? '' : chartBuckets(r, masuk, keluar)) + '</div>' +
      '<div class="' + CARD + ' p-4"><h2 class="font-bold text-slate-800 dark:text-white mb-3">Sumber pemasukan per jenjang</h2>' + dist(byJ.map((q) => [gradeLabel(q.grade), q.total]).concat([['Pemasukan lain', otherIncome]]), inc, '#10b981') + '</div></div>' +
      '<div class="' + CARD + ' p-4"><div class="flex flex-wrap items-center justify-between gap-2 mb-3"><div><h2 class="font-bold text-slate-800 dark:text-white"><i class="fa-solid fa-trophy text-amber-500 mr-1.5"></i>Paket Best Seller per Jenjang</h2><p class="text-xs text-slate-500 dark:text-slate-400">Paket paling banyak dibeli (transaksi Lunas) pada periode terpilih — acuan untuk menandai Paket Populer.</p></div><a href="#" data-view="finance-paket" class="text-sm font-semibold text-jade-600 hover:underline">Kelola Paket &amp; Harga →</a></div>' +
      '<div class="grid grid-cols-1 md:grid-cols-3 gap-3">' + bestSellers.map(({ grade, top }) => '<div class="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 flex flex-col justify-between gap-2">' +
      '<div class="flex items-center justify-between gap-2"><span class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">' + esc(gradeLabel(grade)) + '</span>' + (top ? '<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">Best Seller</span>' : '') + '</div>' +
      (top ? '<div><div class="text-base font-extrabold text-slate-900 dark:text-white">' + esc(top.jalur) + '</div><div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">' + top.count + ' transaksi lunas • ' + rp(top.total) + '</div></div>' : '<div class="text-xs text-slate-400 py-1">Belum ada transaksi lunas pada periode ini.</div>') +
      '</div>').join('') + '</div></div>' +
      '<div class="grid md:grid-cols-2 gap-3"><div class="' + CARD + ' p-4"><h2 class="font-bold text-slate-800 dark:text-white mb-3">Student Finance</h2><dl class="grid grid-cols-2 gap-y-2 text-sm"><dt class="text-slate-500">Transaksi</dt><dd class="font-semibold text-right">' + trxSum.total + '</dd><dt class="text-slate-500">Lunas</dt><dd class="font-semibold text-right">' + trxSum.paid + '</dd><dt class="text-slate-500">Menunggu</dt><dd class="font-semibold text-right">' + trxSum.pending + '</dd><dt class="text-slate-500">Gagal / dikembalikan</dt><dd class="font-semibold text-right">' + (trxSum.failed + trxSum.refunded) + '</dd><dt class="text-slate-500">Total diskon (lunas)</dt><dd class="font-semibold text-right">' + rp(sum(paid, (x) => x.diskon)) + '</dd></dl></div>' +
      '<div class="' + CARD + ' p-4"><h2 class="font-bold text-slate-800 dark:text-white mb-3">Company Finance: pengeluaran per kategori</h2>' + dist(byK, out, '#fb7185') + '</div></div>' +
      '<div class="' + CARD + ' p-4"><div class="flex items-center justify-between mb-3"><h2 class="font-bold text-slate-800 dark:text-white">Transaksi terbaru</h2><a href="#" data-view="finance-siswa" class="text-sm font-semibold text-jade-600">Lihat semua</a></div><div class="overflow-x-auto"><table class="w-full text-sm min-w-[640px]"><thead><tr class="text-left text-slate-500"><th class="py-2 pr-3 font-semibold">ID</th><th class="pr-3 font-semibold">Tanggal</th><th class="pr-3 font-semibold">Nama</th><th class="pr-3 font-semibold">Keterangan</th><th class="pr-3 font-semibold">Kategori</th><th class="pr-3 font-semibold text-right">Nominal</th><th class="font-semibold">Status</th></tr></thead><tbody>' +
      (recent.map((x) => '<tr class="border-t border-slate-100 dark:border-slate-800"><td class="py-2 pr-3 font-mono text-xs">' + esc(x.id) + '</td><td class="pr-3 whitespace-nowrap">' + fmt(x.tanggal) + '</td><td class="pr-3">' + esc(x.siswa.nama) + '</td><td class="pr-3">' + esc(x.jalur) + '</td><td class="pr-3">Student Finance</td><td class="pr-3 text-right whitespace-nowrap">' + rp(x.total) + '</td><td>' + badge(x.status) + '</td></tr>').join('') || '<tr><td colspan="7" class="py-6 text-center text-slate-400">Belum ada transaksi pada periode ini.</td></tr>') + '</tbody></table></div></div>' +
      '<div class="' + CARD + ' p-4"><div class="flex flex-wrap items-center justify-between gap-2 mb-3"><div><h2 class="font-bold text-slate-800 dark:text-white">Pengeluaran operasional</h2><p class="text-xs text-slate-500 dark:text-slate-400">Pengeluaran yang sudah dibayar dari Company Finance.</p></div><a href="#" data-view="finance-pengeluaran" class="' + BTN + '"><i class="fa-solid fa-arrow-up-right-from-square mr-1.5"></i>Kelola pengeluaran</a></div><div class="overflow-x-auto"><table class="w-full text-sm min-w-[680px]"><thead><tr class="text-left text-slate-500"><th class="py-2 pr-3 font-semibold">ID</th><th class="pr-3 font-semibold">Tanggal</th><th class="pr-3 font-semibold">Kategori</th><th class="pr-3 font-semibold">Catatan</th><th class="pr-3 font-semibold text-right">Nominal</th><th class="font-semibold">Aksi</th></tr></thead><tbody>' +
      (listExp.map((x) => '<tr class="border-t border-slate-100 dark:border-slate-800"><td class="py-2.5 pr-3 font-mono text-xs">' + esc(x.id) + '</td><td class="pr-3 whitespace-nowrap">' + fmt(x.tanggal) + '</td><td class="pr-3">' + esc(x.kategori) + '</td><td class="pr-3 text-slate-500 dark:text-slate-400">' + esc(x.catatan || '–') + '</td><td class="pr-3 text-right whitespace-nowrap font-semibold">' + rp(x.nominal) + '</td><td><span class="text-xs text-slate-400">Dikelola di Company Finance</span></td></tr>').join('') || '<tr><td colspan="6" class="py-6 text-center text-slate-400">Belum ada pengeluaran dibayar pada periode ini.</td></tr>') + '</tbody></table></div></div>';
    v._rows = T;
  }

  // ================= TRANSAKSI SISWA =================
  const S = { q: '', status: '', jenjang: '', path: '', from: '', to: '', sort: 'tanggal', dir: -1, page: 1, size: 10 };
  const COLS = [['id', 'ID Transaksi'], ['tanggal', 'Tanggal'], ['nama', 'Nama Siswa'], ['jenjang', 'Jenjang'], ['jalur', 'Learning Path'], ['total', 'Total'], ['metode', 'Metode'], ['status', 'Status']];
  const val = (x, k) => (k === 'nama' ? x.siswa.nama : x[k]);

  function pathOptions() {
    const m = new Map();
    trx.forEach((x) => { if (x.path) m.set(x.path, (x.jenjang ? GRADE[x.jenjang] : '') + ' · ' + (x.jalur || x.path)); });
    return Array.from(m.entries()).sort((a, b) => a[1].localeCompare(b[1], 'id'));
  }

  function filtered() {
    const q = S.q.trim().toLowerCase();
    const rows = trx.filter((x) => (!q || (x.id + ' ' + x.siswa.nama + ' ' + x.jalur).toLowerCase().includes(q)) && (!S.status || x.status === S.status) && (!S.jenjang || x.jenjang === S.jenjang) && (!S.path || x.path === S.path) && (!S.from || x.tanggal >= S.from) && (!S.to || x.tanggal <= S.to));
    return rows.sort((a, b) => { const x = val(a, S.sort), y = val(b, S.sort); return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'id')) * S.dir || String(a.id).localeCompare(String(b.id)); });
  }

  function drawTable() {
    const rows = filtered(), pages = Math.max(1, Math.ceil(rows.length / S.size));
    S.page = Math.min(S.page, pages);
    const slice = rows.slice((S.page - 1) * S.size, S.page * S.size);
    $('#finTable').innerHTML = '<thead><tr class="text-left text-slate-500">' + COLS.map((c) => '<th class="py-2 pr-3 font-semibold whitespace-nowrap" aria-sort="' + (S.sort === c[0] ? (S.dir > 0 ? 'ascending' : 'descending') : 'none') + '"><button type="button" data-fin-sort="' + c[0] + '" class="font-semibold hover:text-jade-600">' + c[1] + (S.sort === c[0] ? (S.dir > 0 ? ' ↑' : ' ↓') : '') + '</button></th>').join('') + '<th class="py-2 font-semibold">Aksi</th></tr></thead><tbody>' +
      (slice.map((x) => '<tr class="border-t border-slate-100 dark:border-slate-800"><td class="py-2.5 pr-3 font-mono text-xs">' + esc(x.id) + '</td><td class="pr-3 whitespace-nowrap">' + fmt(x.tanggal) + '</td><td class="pr-3">' + esc(x.siswa.nama) + '</td><td class="pr-3">' + GRADE[x.jenjang] + '</td><td class="pr-3">' + esc(x.jalur) + '</td><td class="pr-3 whitespace-nowrap font-semibold">' + rp(x.total) + '</td><td class="pr-3 whitespace-nowrap">' + esc(x.metode) + '</td><td class="pr-3">' + badge(x.status) + '</td><td>' + btnDetail(x.id) + '</td></tr>').join('') ||
        '<tr><td colspan="9" class="py-10 text-center text-slate-400">Tidak ada transaksi yang cocok. <button type="button" data-fin="reset" class="text-jade-600 font-semibold">Reset filter</button></td></tr>') + '</tbody>';
    $('#finPager').innerHTML = '<span class="text-sm text-slate-500">' + rows.length + ' transaksi · halaman ' + S.page + ' dari ' + pages + '</span><span class="flex flex-wrap items-center gap-2"><button type="button" data-fin-page="-1" class="' + BTN + '" ' + (S.page <= 1 ? 'disabled style="opacity:.4"' : '') + '>Sebelumnya</button><label class="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">Hal <input type="number" min="1" max="' + pages + '" value="' + S.page + '" data-fin-jump="tx" data-fin-max="' + pages + '" aria-label="Loncat ke halaman" class="w-12 h-8 text-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono text-xs font-bold focus:outline-none focus:ring-1 focus:ring-jade-500"> <span class="font-mono">/ ' + pages + '</span></label><button type="button" data-fin-page="1" class="' + BTN + '" ' + (S.page >= pages ? 'disabled style="opacity:.4"' : '') + '>Berikutnya</button></span>';
  }

  function drawSiswa() {
    const opt = (v, l, cur) => '<option value="' + esc(v) + '"' + (cur === v ? ' selected' : '') + '>' + esc(l) + '</option>';
    $('#view-finance-siswa').innerHTML = head('Transaksi Siswa', 'Pembelian Learning Path oleh siswa. Data diambil dari catatan keuangan di server.', '<button type="button" data-fin="export-trx" class="' + BTN + '"><i class="fa-solid fa-file-arrow-down mr-1.5"></i>Export CSV</button>') + banner() +
      '<div class="' + CARD + ' p-4 space-y-3"><div class="grid sm:grid-cols-2 lg:grid-cols-6 gap-2">' +
      '<input type="search" data-fin-f="q" value="' + esc(S.q) + '" placeholder="Cari ID, nama, atau jalur" aria-label="Cari transaksi" class="' + FIELD + ' lg:col-span-2">' +
      '<select data-fin-f="status" aria-label="Status" class="' + FIELD + '">' + opt('', 'Semua status', S.status) + Object.keys(ST).map((k) => opt(k, ST[k][0], S.status)).join('') + '</select>' +
      '<select data-fin-f="jenjang" aria-label="Jenjang" class="' + FIELD + '">' + opt('', 'Semua jenjang', S.jenjang) + Object.keys(GRADE).map((k) => opt(k, GRADE[k], S.jenjang)).join('') + '</select>' +
      '<select data-fin-f="path" aria-label="Learning Path" class="' + FIELD + ' lg:col-span-2">' + opt('', 'Semua Learning Path', S.path) + pathOptions().map(([k, l]) => opt(k, l, S.path)).join('') + '</select>' +
      '</div><div class="flex flex-wrap items-center gap-2 text-sm text-slate-500"><span>Tanggal</span><input type="date" data-fin-f="from" value="' + esc(S.from) + '" aria-label="Dari tanggal" class="' + FIELD + '"><span>–</span><input type="date" data-fin-f="to" value="' + esc(S.to) + '" aria-label="Sampai tanggal" class="' + FIELD + '"><button type="button" data-fin="reset" class="text-jade-600 font-semibold ml-1">Reset filter</button></div></div>' +
      '<div class="' + CARD + ' p-4"><div class="overflow-x-auto"><table id="finTable" class="w-full text-sm min-w-[860px]"></table></div><div id="finPager" class="flex flex-wrap items-center justify-between gap-2 mt-3"></div></div>';
    drawTable();
  }

  function openDetail(id) {
    const x = trx.find((t) => t.id === id); if (!x) return;
    let m = $('#finModal');
    if (!m) { m = document.createElement('div'); m.id = 'finModal'; document.body.appendChild(m); }
    const row = (k, v) => '<div class="flex justify-between gap-4 py-2 border-t border-slate-100 dark:border-slate-800 text-sm"><span class="text-slate-500">' + k + '</span><span class="font-semibold text-right text-slate-800 dark:text-slate-100">' + v + '</span></div>';
    m.className = 'fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50';
    m.innerHTML = '<div role="dialog" aria-modal="true" aria-label="Detail transaksi" class="' + CARD + ' w-full max-w-md max-h-[90vh] overflow-y-auto p-5"><div class="flex items-start justify-between mb-3"><div><div class="font-mono text-xs text-slate-500">' + esc(x.id) + '</div><h2 class="text-lg font-extrabold text-slate-900 dark:text-white">Detail transaksi</h2></div><button type="button" data-fin="close" aria-label="Tutup" class="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><i class="fa-solid fa-xmark"></i></button></div>' +
      row('Nama siswa', esc(x.siswa.nama)) + row('Username', esc(x.siswa.username || '–')) + row('Email', esc(x.siswa.email || '–')) + row('Jenjang', GRADE[x.jenjang]) + row('Learning Path', esc(x.jalur)) + row('Tanggal', fmt(x.tanggal)) + row('Harga awal', rp(x.harga)) + row('Diskon', x.diskon ? '− ' + rp(x.diskon) : '–') + row('Total pembayaran', rp(x.total)) + row('Metode', esc(x.metode)) + row('Status', badge(x)) + (x.promo ? row('Kode promo', esc(x.promo)) : '') + (x.catatan ? row('Catatan', esc(x.catatan)) : '') +
      '<p class="mt-3 text-xs text-slate-400">' + (demoMode ? 'Data contoh; perubahan status hanya tersimpan di browser ini.' : 'Status pembayaran diubah lewat menu Pembayaran.') + '</p></div>';
    const c = $('[data-fin="close"]', m); if (c) c.focus();
  }
  const closeDetail = () => { const m = $('#finModal'); if (m) { m.className = 'hidden'; m.innerHTML = ''; } };

  // ================= PENGELUARAN =================
  const closeExpense = () => { const m = $('#finExpModal'); if (m) { m.className = 'hidden'; m.innerHTML = ''; } };

  function openExpense(id) {
    const cur = id ? exp.find((x) => String(x.rid) === String(id)) : null;
    let m = $('#finExpModal');
    if (!m) { m = document.createElement('div'); m.id = 'finExpModal'; document.body.appendChild(m); }
    const field = (name, label, value, type = 'text', extra = '') => '<label class="block"><span class="text-xs font-semibold text-slate-500 dark:text-slate-400">' + label + '</span><input name="' + name + '" type="' + type + '" value="' + esc(value == null ? '' : value) + '" ' + extra + ' class="' + FIELD + ' w-full mt-1"></label>';
    m.className = 'fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50';
    m.innerHTML = '<div role="dialog" aria-modal="true" aria-label="Pengeluaran" class="' + CARD + ' w-full max-w-md max-h-[90vh] overflow-y-auto p-5"><div class="flex items-start justify-between mb-3"><div><div class="font-mono text-xs text-slate-500">' + esc(cur ? cur.id : 'Pengeluaran baru') + '</div><h2 class="text-lg font-extrabold text-slate-900 dark:text-white">' + (cur ? 'Ubah pengeluaran' : 'Tambah pengeluaran') + '</h2></div><button type="button" data-fin="close-exp" aria-label="Tutup" class="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><i class="fa-solid fa-xmark"></i></button></div>' +
      '<form data-fin-expform data-id="' + esc(cur ? String(cur.rid) : '') + '" class="space-y-3">' +
      field('kategori', 'Kategori', cur ? cur.kategori : '', 'text', 'placeholder="mis. Gaji & Honor" required') +
      field('nominal', 'Nominal (Rp)', cur ? cur.nominal : '', 'number', 'min="1" step="1" required') +
      field('tanggal', 'Tanggal', cur ? cur.tanggal : iso(today()), 'date', 'required') +
      field('catatan', 'Catatan (opsional)', cur ? cur.catatan : '', 'text', 'maxlength="500"') +
      '<div class="flex justify-end gap-2 pt-2"><button type="button" data-fin="close-exp" class="' + BTN + '">Batal</button><button type="submit" class="px-3.5 py-2 rounded-xl text-sm font-semibold bg-jade-600 text-white hover:bg-jade-700">' + (cur ? 'Simpan' : 'Tambah') + '</button></div></form></div>';
    const first = $('[name="kategori"]', m); if (first) first.focus();
  }

  async function saveExpense(form) {
    const body = {
      kategori: (form.kategori.value || '').trim(),
      nominal: Number(form.nominal.value),
      tanggal: form.tanggal.value || iso(today()),
      catatan: (form.catatan.value || '').trim()
    };
    if (!body.kategori) return toast('Kategori wajib diisi.', 'error');
    if (!Number.isInteger(body.nominal) || body.nominal < 1) return toast('Nominal harus angka bulat lebih dari 0.', 'error');
    const id = form.dataset.id;
    const before = id ? exp.find((e) => String(e.rid) === String(id)) : null;
    try {
      if (demoMode) {
        if (id) { const x = exp.find((e) => String(e.rid) === String(id)); if (x) Object.assign(x, body); }
        else exp.push({ rid: 'local-' + Date.now(), id: 'EXP-' + (9000 + exp.length), dibuatOleh: actor().nama, ...body });
      } else if (id) {
        await api('/api/admin/finance/expenses/' + encodeURIComponent(id), { method: 'PATCH', body });
        await reloadExpenses();
      } else {
        await api('/api/admin/finance/expenses', { method: 'POST', body });
        await reloadExpenses();
      }
      audit('pengeluaran', id ? 'update' : 'create', 'Pengeluaran', before ? before.id : 'baru',
        (id ? 'Ubah pengeluaran ' : 'Tambah pengeluaran ') + (before ? before.id : ''), before, body);
      closeExpense();
      await drawOverview();
      toast(id ? 'Pengeluaran diperbarui.' : 'Pengeluaran ditambahkan.');
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  async function deleteExpense(id) {
    const x = exp.find((e) => String(e.rid) === String(id)); if (!x) return;
    if (!(await window.dcConfirm({ title: 'Hapus pengeluaran?', message: 'Catatan pengeluaran ini akan hilang dari laporan.', detail: fmt(x.tanggal) + ' · ' + x.kategori + ' · ' + rp(x.nominal), confirmText: 'Hapus', tone: 'danger' }))) return;
    try {
      if (demoMode) exp = exp.filter((e) => String(e.rid) !== String(id));
      else { await api('/api/admin/finance/expenses/' + encodeURIComponent(id), { method: 'DELETE' }); await reloadExpenses(); }
      audit('pengeluaran', 'delete', 'Pengeluaran', x.id, 'Hapus pengeluaran ' + x.id, x, null);
      await drawOverview();
      toast('Pengeluaran dihapus.');
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  // ================= PEMBAYARAN (verifikasi manual) =================
  const B = { q: '', status: 'pending', page: 1, size: 15 };
  function drawBayar() {
    const sumTotal = (a) => a.reduce((n, x) => n + x.total, 0);
    const pm = trx.filter((x) => x.status === 'pending' && MANUAL.includes(x.metode)), pg = trx.filter((x) => x.status === 'pending' && !MANUAL.includes(x.metode));
    const processed = demoMode ? Object.keys(OV).length : trx.filter((x) => x.status !== 'pending').length;
    const card = (l, v, sub2) => '<div class="' + CARD + ' p-4"><div class="text-sm text-slate-500 dark:text-slate-400">' + l + '</div><div class="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">' + v + '</div><div class="text-xs text-slate-400 mt-0.5">' + sub2 + '</div></div>';
    const opt = (v, l) => '<option value="' + v + '"' + (B.status === v ? ' selected' : '') + '>' + l + '</option>';
    $('#view-finance-bayar').innerHTML = head('Pembayaran', 'Verifikasi pembayaran manual (transfer bank dan tunai). Pembayaran lewat gateway menunggu konfirmasi otomatis dari penyedia.',
      demoMode ? '<button type="button" data-fin="reset-demo" class="' + BTN + '">Reset status contoh</button>' : '') + banner() +
      '<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">' + card('Menunggu verifikasi admin', pm.length, rp(sumTotal(pm))) + card('Menunggu gateway', pg.length, 'Konfirmasi otomatis dari penyedia') + card('Sudah diproses', processed, 'Lunas, gagal, atau dikembalikan') + '</div>' +
      '<div class="' + CARD + ' p-4 space-y-3"><div class="grid sm:grid-cols-3 gap-2"><input type="search" data-fin-b="q" value="' + esc(B.q) + '" placeholder="Cari ID, nama, atau jalur" aria-label="Cari pembayaran" class="' + FIELD + ' sm:col-span-2"><select data-fin-b="status" aria-label="Status" class="' + FIELD + '">' + opt('pending', 'Menunggu') + opt('', 'Semua status') + opt('paid', 'Lunas') + opt('failed', 'Gagal') + opt('refunded', 'Dikembalikan') + '</select></div>' +
      '<div class="overflow-x-auto"><table id="finPay" class="w-full text-sm min-w-[960px]"></table></div><div id="finPayPager" class="flex flex-wrap items-center justify-between gap-2"></div></div>';
    drawPay();
  }
  function drawPay() {
    const q = B.q.trim().toLowerCase();
    const rows = trx.filter((x) => (!B.status || x.status === B.status) && (!q || (x.id + ' ' + x.siswa.nama + ' ' + x.jalur).toLowerCase().includes(q))).sort((a, b) => b.tanggal.localeCompare(a.tanggal) || String(b.id).localeCompare(String(a.id)));
    const pages = Math.max(1, Math.ceil(rows.length / B.size)); B.page = Math.min(B.page, pages);
    $('#finPay').innerHTML = '<thead><tr class="text-left text-slate-500"><th class="py-2 pr-3 font-semibold">ID</th><th class="pr-3 font-semibold">Tanggal</th><th class="pr-3 font-semibold">Nama Siswa</th><th class="pr-3 font-semibold">Learning Path</th><th class="pr-3 font-semibold">Total</th><th class="pr-3 font-semibold">Metode</th><th class="pr-3 font-semibold">Status</th><th class="font-semibold text-right">Aksi</th></tr></thead><tbody>' +
      (rows.slice((B.page - 1) * B.size, B.page * B.size).map((x) => '<tr class="border-t border-slate-100 dark:border-slate-800"><td class="py-2.5 pr-3 font-mono text-xs">' + esc(x.id) + '</td><td class="pr-3 whitespace-nowrap">' + fmt(x.tanggal) + '</td><td class="pr-3">' + esc(x.siswa.nama) + '</td><td class="pr-3">' + esc(x.jalur) + '</td><td class="pr-3 whitespace-nowrap font-semibold">' + rp(x.total) + '</td><td class="pr-3 whitespace-nowrap">' + esc(x.metode) + '</td><td class="pr-3">' + badge(x) + '</td><td>' + actions(x) + '</td></tr>').join('') || '<tr><td colspan="8" class="py-10 text-center text-slate-400">Tidak ada pembayaran pada filter ini.</td></tr>') + '</tbody>';
    $('#finPayPager').innerHTML = '<span class="text-sm text-slate-500">' + rows.length + ' pembayaran · halaman ' + B.page + ' dari ' + pages + '</span><span class="flex flex-wrap items-center gap-2"><button type="button" data-fin-bpage="-1" class="' + BTN + '" ' + (B.page <= 1 ? 'disabled style="opacity:.4"' : '') + '>Sebelumnya</button><label class="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">Hal <input type="number" min="1" max="' + pages + '" value="' + B.page + '" data-fin-jump="pay" data-fin-max="' + pages + '" aria-label="Loncat ke halaman" class="w-12 h-8 text-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono text-xs font-bold focus:outline-none focus:ring-1 focus:ring-jade-500"> <span class="font-mono">/ ' + pages + '</span></label><button type="button" data-fin-bpage="1" class="' + BTN + '" ' + (B.page >= pages ? 'disabled style="opacity:.4"' : '') + '>Berikutnya</button></span>';
  }
  async function decide(id, ok) {
    const x = trx.find((t) => t.id === id); if (!x || x.status !== 'pending' || !MANUAL.includes(x.metode)) return;
    const info = x.id + ' · ' + x.siswa.nama + ' · ' + rp(x.total);
    let note = 'Diverifikasi admin';
    if (ok) { if (!(await window.dcConfirm({ title: 'Verifikasi pembayaran?', message: info, detail: 'Status berubah menjadi Lunas dan masuk ke pemasukan.', confirmText: 'Ya, verifikasi', cancelText: 'Batal', tone: 'success' }))) return; }
    else { const r = await window.dcPrompt({ title: 'Tolak pembayaran', message: info, placeholder: 'Alasan penolakan, mis. bukti transfer tidak sesuai', confirmText: 'Tolak pembayaran' }); if (r === null) return; if (!String(r).trim()) return toast('Alasan penolakan wajib diisi.', 'error'); note = 'Ditolak: ' + String(r).trim(); }
    try {
      if (demoMode) {
        OV[id] = { status: ok ? 'paid' : 'failed', note, at: iso(today()) };
        saveOv(); resolveDemo();
      } else {
        const res = await api('/api/admin/finance/transactions/' + encodeURIComponent(x.rid), { method: 'PATCH', body: ok ? { status: 'paid' } : { status: 'failed', note } });
        Object.assign(x, mapTrx(res.item));
      }
      audit('siswa', 'update', 'Transaksi', x.id, (ok ? 'Verifikasi ' : 'Tolak ') + x.id, null, { status: ok ? 'paid' : 'failed', note });
      drawBayar();
      if ($('#finInv')) drawInv();
      toast(ok ? 'Pembayaran ' + id + ' diverifikasi.' : 'Pembayaran ' + id + ' ditolak.');
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  // ================= INVOICE & TAGIHAN =================
  // Satu invoice per transaksi. Statusnya diturunkan dari status transaksi, jadi selalu
  // sinkron dengan menu Pembayaran. Jatuh tempo 7 hari setelah tanggal transaksi.
  const DUE_DAYS = 7, I = { q: '', status: '', page: 1, size: 10 };
  const INV = { open: ['Belum Dibayar', 'verif'], overdue: ['Jatuh Tempo', 'failed'], paid: ['Lunas', 'paid'], void: ['Dibatalkan', 'refunded'], refunded: ['Dikembalikan', 'refunded'] };
  const invBadge = (k) => { const d = BD[INV[k][1]]; return '<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold whitespace-nowrap ' + d[1] + '"><span class="w-1.5 h-1.5 rounded-full ' + d[2] + '"></span>' + INV[k][0] + '</span>'; };
  function invoices() {
    const t = iso(today());
    return trx.map((x) => {
      const terbit = x.dibuat || x.tanggal;
      const due = shiftIso(terbit, DUE_DAYS);
      const k = x.status === 'paid' ? 'paid' : x.status === 'pending' ? (due < t ? 'overdue' : 'open') : x.status === 'failed' ? 'void' : 'refunded';
      return { no: 'INV-' + String(x.id).replace(/^TRX-/, ''), trx: x, terbit, due, k, sisa: k === 'open' || k === 'overdue' ? x.total : 0 };
    });
  }
  const invActions = (v) => '<div class="flex items-center justify-end gap-1.5">' + ib('data-fin-inv', v.trx.id, 'fa-eye', IBTN, 'Lihat invoice') + ib('data-fin-print', v.trx.id, 'fa-print', IBTN, 'Cetak invoice') + '</div>';
  const invFiltered = () => { const q = I.q.trim().toLowerCase(); return invoices().filter((v) => (!I.status || v.k === I.status) && (!q || (v.no + ' ' + v.trx.siswa.nama + ' ' + v.trx.jalur).toLowerCase().includes(q))).sort((a, b) => b.terbit.localeCompare(a.terbit) || b.no.localeCompare(a.no)); };

  function drawInvoice() {
    const all = invoices(), sum2 = (a, f) => a.reduce((n, v) => n + f(v), 0), od = all.filter((v) => v.k === 'overdue'), op = all.filter((v) => v.k === 'open');
    const card = (l, v, sub2) => '<div class="' + CARD + ' p-4"><div class="text-sm text-slate-500 dark:text-slate-400">' + l + '</div><div class="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">' + v + '</div><div class="text-xs text-slate-400 mt-0.5">' + sub2 + '</div></div>';
    const opt = (v, l) => '<option value="' + v + '"' + (I.status === v ? ' selected' : '') + '>' + l + '</option>';
    $('#view-finance-invoice').innerHTML = head('Invoice & Tagihan', 'Satu invoice untuk setiap transaksi siswa. Jatuh tempo ' + DUE_DAYS + ' hari setelah tanggal terbit.', '<button type="button" data-fin="export-inv" class="' + BTN + '"><i class="fa-solid fa-file-arrow-down mr-1.5"></i>Export CSV</button>') + banner() +
      '<div class="grid grid-cols-2 xl:grid-cols-4 gap-3">' + card('Sisa tagihan terbuka', rp(sum2(all, (v) => v.sisa)), (op.length + od.length) + ' invoice belum lunas') + card('Jatuh tempo', od.length, rp(sum2(od, (v) => v.sisa))) + card('Belum dibayar', op.length, 'Masih dalam masa tagihan') + card('Lunas', all.filter((v) => v.k === 'paid').length, 'Dari ' + all.length + ' invoice') + '</div>' +
      '<div class="' + CARD + ' p-4 space-y-3"><div class="grid sm:grid-cols-3 gap-2"><input type="search" data-fin-i="q" value="' + esc(I.q) + '" placeholder="Cari no. invoice, nama, atau jalur" aria-label="Cari invoice" class="' + FIELD + ' sm:col-span-2"><select data-fin-i="status" aria-label="Status invoice" class="' + FIELD + '">' + opt('', 'Semua status') + opt('open', 'Belum Dibayar') + opt('overdue', 'Jatuh Tempo') + opt('paid', 'Lunas') + opt('void', 'Dibatalkan') + opt('refunded', 'Dikembalikan') + '</select></div>' +
      '<div class="overflow-x-auto"><table id="finInv" class="w-full text-sm min-w-[1000px]"></table></div><div id="finInvPager" class="flex flex-wrap items-center justify-between gap-2"></div></div>';
    drawInv();
  }
  function drawInv() {
    const rows = invFiltered(), pages = Math.max(1, Math.ceil(rows.length / I.size)); I.page = Math.min(I.page, pages);
    $('#finInv').innerHTML = '<thead><tr class="text-slate-500">' + ['No. Invoice', 'Nama Siswa', 'Learning Path', 'Terbit', 'Jatuh Tempo', 'Total', 'Sisa Tagihan', 'Status', 'Aksi'].map((h) => '<th class="py-2 font-semibold whitespace-nowrap">' + h + '</th>').join('') + '</tr></thead><tbody>' +
      (rows.slice((I.page - 1) * I.size, I.page * I.size).map((v) => '<tr class="border-t border-slate-100 dark:border-slate-800"><td class="py-2.5 font-mono text-xs">' + esc(v.no) + '</td><td>' + esc(v.trx.siswa.nama) + '</td><td>' + esc(v.trx.jalur) + '</td><td class="whitespace-nowrap">' + fmt(v.terbit) + '</td><td class="whitespace-nowrap' + (v.k === 'overdue' ? ' text-rose-600 font-semibold' : '') + '">' + fmt(v.due) + '</td><td class="whitespace-nowrap font-semibold">' + rp(v.trx.total) + '</td><td class="whitespace-nowrap">' + (v.sisa ? rp(v.sisa) : '–') + '</td><td>' + invBadge(v.k) + '</td><td>' + invActions(v) + '</td></tr>').join('') || '<tr><td colspan="9" class="py-10 text-center text-slate-400">Tidak ada invoice pada filter ini.</td></tr>') + '</tbody>';
    $('#finInvPager').innerHTML = '<span class="text-sm text-slate-500">' + rows.length + ' invoice · halaman ' + I.page + ' dari ' + pages + '</span><span class="flex flex-wrap items-center gap-2"><button type="button" data-fin-ipage="-1" class="' + BTN + '" ' + (I.page <= 1 ? 'disabled style="opacity:.4"' : '') + '>Sebelumnya</button><label class="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">Hal <input type="number" min="1" max="' + pages + '" value="' + I.page + '" data-fin-jump="inv" data-fin-max="' + pages + '" aria-label="Loncat ke halaman" class="w-12 h-8 text-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono text-xs font-bold focus:outline-none focus:ring-1 focus:ring-jade-500"> <span class="font-mono">/ ' + pages + '</span></label><button type="button" data-fin-ipage="1" class="' + BTN + '" ' + (I.page >= pages ? 'disabled style="opacity:.4"' : '') + '>Berikutnya</button></span>';
  }
  const invOf = (id) => invoices().find((v) => v.trx.id === id);
  function openInvoice(id) {
    const v = invOf(id); if (!v) return; const x = v.trx;
    let m = $('#finModal'); if (!m) { m = document.createElement('div'); m.id = 'finModal'; document.body.appendChild(m); }
    const row = (k, val, b) => '<div class="flex justify-between gap-4 py-2 border-t border-slate-100 dark:border-slate-800 text-sm"><span class="text-slate-500">' + k + '</span><span class="text-right ' + (b ? 'font-extrabold text-slate-900 dark:text-white' : 'font-semibold text-slate-800 dark:text-slate-100') + '">' + val + '</span></div>';
    m.className = 'fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50';
    m.innerHTML = '<div role="dialog" aria-modal="true" aria-label="Invoice" class="' + CARD + ' w-full max-w-md max-h-[90vh] overflow-y-auto p-5"><div class="flex items-start justify-between mb-3"><div><div class="font-mono text-xs text-slate-500">' + esc(v.no) + '</div><h2 class="text-lg font-extrabold text-slate-900 dark:text-white">Invoice</h2></div><button type="button" data-fin="close" aria-label="Tutup" class="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><i class="fa-solid fa-xmark"></i></button></div>' +
      row('Ditagihkan kepada', esc(x.siswa.nama)) + row('Email', esc(x.siswa.email || '–')) + row('Jenjang', GRADE[x.jenjang]) + row('Learning Path', esc(x.jalur)) + row('Tanggal terbit', fmt(v.terbit)) + row('Jatuh tempo', fmt(v.due)) + row('Harga program', rp(x.harga)) + row('Diskon', x.diskon ? '− ' + rp(x.diskon) : '–') + row('Total tagihan', rp(x.total), true) + row('Sisa tagihan', v.sisa ? rp(v.sisa) : 'Rp 0', true) + row('Status', invBadge(v.k)) + row('Ref. transaksi', esc(x.id)) +
      '<div class="flex items-center justify-between mt-4"><p class="text-xs text-slate-400">' + (demoMode ? 'Data contoh.' : 'Dokumen ini mengikuti data transaksi di server.') + '</p><button type="button" data-fin-print="' + esc(x.id) + '" class="' + BTN + '"><i class="fa-solid fa-print mr-1.5"></i>Cetak</button></div></div>';
    const c = $('[data-fin="close"]', m); if (c) c.focus();
  }
  function printInvoice(id) {
    const v = invOf(id); if (!v) return; const x = v.trx;
    const w = window.open('', '_blank'); if (!w) return toast('Pop-up diblokir browser. Izinkan pop-up untuk mencetak.', 'error');
    const r = (k, val) => '<tr><td style="padding:6px 0;color:#64748b">' + k + '</td><td style="padding:6px 0;text-align:right;font-weight:600">' + val + '</td></tr>';
    w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>' + esc(v.no) + '</title></head><body style="font-family:Arial,sans-serif;max-width:560px;margin:32px auto;color:#0f172a"><h1 style="margin:0">Invoice</h1><p style="margin:4px 0 20px;color:#64748b">' + esc(v.no) + ' · Ref. ' + esc(x.id) + '</p><table style="width:100%;border-collapse:collapse;font-size:14px">' +
      r('Ditagihkan kepada', esc(x.siswa.nama)) + r('Jenjang', GRADE[x.jenjang]) + r('Learning Path', esc(x.jalur)) + r('Tanggal terbit', fmt(v.terbit)) + r('Jatuh tempo', fmt(v.due)) + r('Harga program', rp(x.harga)) + r('Diskon', x.diskon ? '− ' + rp(x.diskon) : '–') +
      '<tr><td style="padding:10px 0;border-top:2px solid #0f172a;font-weight:700">Total tagihan</td><td style="padding:10px 0;border-top:2px solid #0f172a;text-align:right;font-weight:700">' + rp(x.total) + '</td></tr>' + r('Sisa tagihan', rp(v.sisa)) + r('Status', INV[v.k][0]) +
      '</table><p style="margin-top:24px;font-size:12px;color:#94a3b8">' + (demoMode ? 'Dokumen contoh, bukan bukti pembayaran resmi.' : 'Dicetak dari portal Admin Ruang KKA.') + '</p></body></html>');
    w.document.close(); w.focus(); w.print();
  }

  // ================= PAKET & HARGA PROGRAM =================
  // Learning Path berasal dari kurikulum (kunci "Jenjang|Nama jalur"); halaman ini hanya mengatur
  // harga & status. Transaksi lama menyimpan harga saat dibeli, jadi mengubah harga tidak
  // mengubah riwayat.
  const PK_KEY = 'dc-finance-paket', PK_META_KEY = 'dc-finance-paket-meta', P2 = { q: '', jenjang: '' };
  let PK = (function () { try { return JSON.parse(localStorage.getItem(PK_KEY)) || {}; } catch (_) { return {}; } })();
  let PK_META = (function () { try { return JSON.parse(localStorage.getItem(PK_META_KEY)) || {}; } catch (_) { return {}; } })();
  const savePk = () => { try { localStorage.setItem(PK_KEY, JSON.stringify(PK)); } catch (_) {} };
  const savePkMeta = () => { try { localStorage.setItem(PK_META_KEY, JSON.stringify(PK_META)); } catch (_) {} };
  const PK_DEF = (D && D.paket) || {};
  const CUR_DATA = { tahap: [], jalur: [] };
  const gradeLabel = (g) => GRADE[g] || g || 'Lainnya';

  // Harga/status dari server menimpa cache lokal. Bila API gagal, cache lokal
  // (atau harga kurikulum) tetap dipakai seperti sebelumnya.
  let pkServer = false;
  async function refreshCurriculumRef() {
    if (window.DCAdminApi) {
      try {
        const res = await api('/api/admin/curriculum');
        const c = res?.curriculum || res || {};
        CUR_DATA.tahap = Array.isArray(c.tahap) ? c.tahap : [];
        CUR_DATA.jalur = Array.isArray(c.jalur) ? c.jalur : [];
      } catch (_) {}
    }
    try {
      const baseGrade = { SD: 'SD', SMP: 'SMP', SMK: 'SMA / SMK' };
      Object.keys(GRADE).forEach((k) => delete GRADE[k]);
      Object.assign(GRADE, baseGrade);
      const customJn = JSON.parse(localStorage.getItem('dc_kurikulum_jenjang_v1') || '{}');
      Object.entries(customJn).forEach(([k, v]) => {
        if (!k || !v) return;
        if (v._deleted) delete GRADE[k];
        else if (v.label) GRADE[k] = v.label;
      });
      const customCur = JSON.parse(localStorage.getItem('dc_kurikulum_custom_items_v1') || '{}');
      if (Array.isArray(customCur.tahap)) {
        customCur.tahap.forEach((ct) => {
          if (ct && !CUR_DATA.tahap.some((t) => t.jenjang === ct.jenjang && Number(t.no) === Number(ct.no))) CUR_DATA.tahap.push(ct);
        });
      }
      if (Array.isArray(customCur.jalur)) {
        customCur.jalur.forEach((cj) => {
          if (cj && !CUR_DATA.jalur.some((j) => j.id === cj.id)) CUR_DATA.jalur.push(cj);
        });
      }
    } catch (_) {}
  }
  async function refreshPaket() {
    if (!window.DCAdminApi) return false;
    try {
      const [r] = await Promise.all([
        api('/api/admin/finance/packages'),
        refreshCurriculumRef()
      ]);
      const map = {};
      (r.items || []).forEach((x) => {
        map[x.key] = { id: x.id, harga: Number(x.harga || 0), aktif: x.aktif !== false,
          at: x.updatedAt ? String(x.updatedAt).slice(0, 10) : '' };
      });
      PK = map; pkServer = true; savePk();
      return true;
    } catch (_) {
      pkServer = false;
      return false;
    }
  }
  const pkReady = refreshPaket();
  const pkBadge = (on) => { const d = BD[on ? 'paid' : 'refunded']; return '<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold whitespace-nowrap ' + d[1] + '"><span class="w-1.5 h-1.5 rounded-full ' + d[2] + '"></span>' + (on ? 'Aktif' : 'Nonaktif') + '</span>'; };
  const trxCount = (key) => trx.filter((x) => x.jalur === key.split('|')[1] && (!x.jenjang || !key.split('|')[0] || x.jenjang === key.split('|')[0])).length;
  function allPaketKeys() {
    const set = new Set(Object.keys(PK_DEF));
    Object.keys(PK).forEach((k) => set.add(k));
    Object.keys(PK_META).forEach((k) => set.add(k));
    return Array.from(set);
  }
  function allGradeKeys() {
    const set = new Set(Object.keys(GRADE));
    allPaketKeys().forEach((k) => { const g = k.split('|')[0]; if (g) set.add(g); });
    return Array.from(set);
  }
  function paketList() {
    return allPaketKeys().map((key) => {
      const o = PK[key] || {}, meta = PK_META[key] || {}, def = PK_DEF[key] != null ? PK_DEF[key] : (o.harga || 0);
      return {
        key,
        jenjang: key.split('|')[0],
        jalur: key.split('|')[1] || key,
        def,
        isCustom: PK_DEF[key] == null,
        harga: o.harga != null ? o.harga : def,
        aktif: o.aktif !== false,
        at: o.at || '',
        n: trxCount(key),
        meta
      };
    });
  }
  // ================= PENGATURAN DISKON DURASI =================
  const BILLING_KEY = 'dc-finance-billing-cycles';
  const BILLING_DEF = { 1: 0, 3: 10, 6: 20, 12: 25 };
  function getBillingCycles() {
    try {
      const saved = JSON.parse(localStorage.getItem(BILLING_KEY) || '{}');
      return {
        1: saved[1] != null ? Math.max(0, Math.min(80, Number(saved[1]) || 0)) : BILLING_DEF[1],
        3: saved[3] != null ? Math.max(0, Math.min(80, Number(saved[3]) || 0)) : BILLING_DEF[3],
        6: saved[6] != null ? Math.max(0, Math.min(80, Number(saved[6]) || 0)) : BILLING_DEF[6],
        12: saved[12] != null ? Math.max(0, Math.min(80, Number(saved[12]) || 0)) : BILLING_DEF[12]
      };
    } catch (_) {
      return { ...BILLING_DEF };
    }
  }
  function saveBillingCycles(next) {
    try { localStorage.setItem(BILLING_KEY, JSON.stringify(next)); } catch (_) {}
  }

  function drawPaket() {
    const all = paketList(), on = all.filter((x) => x.aktif);
    const bc = getBillingCycles();
    const card = (l, v, sub2) => '<div class="' + CARD + ' p-4"><div class="text-sm text-slate-500 dark:text-slate-400">' + l + '</div><div class="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">' + v + '</div><div class="text-xs text-slate-400 mt-0.5">' + sub2 + '</div></div>';
    const avg = on.length ? on.reduce((n, x) => n + x.harga, 0) / on.length : 0;
    const opt = (v, l) => '<option value="' + v + '"' + (P2.jenjang === v ? ' selected' : '') + '>' + esc(l) + '</option>';
    $('#view-finance-paket').innerHTML = head('Paket & Harga Program', 'Harga tiap paket belajar sesuai Landing Page. Tambah paket baru langsung dari data Kelola Tahap & Modul Kurikulum.', '<button type="button" data-fin-paket-add="1" class="px-3.5 py-2 rounded-xl text-sm font-semibold bg-jade-600 text-white hover:bg-jade-700 whitespace-nowrap"><i class="fa-solid fa-plus mr-1.5"></i>Tambah Paket</button>') + banner() +
      '<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">' + card('Paket aktif', on.length, 'Dari ' + all.length + ' paket program') + card('Paket nonaktif', all.length - on.length, 'Tidak ditawarkan ke siswa') + card('Rata-rata harga (aktif)', rp(avg), 'Harga setelah diatur di sini') + '</div>' +
      '<div class="' + CARD + ' p-4 space-y-3"><div class="flex flex-wrap items-center justify-between gap-2"><div><h2 class="text-sm font-bold text-slate-900 dark:text-white"><i class="fa-solid fa-percent text-jade-600 mr-1.5"></i>Diskon Durasi Langganan (Landing Page &amp; Checkout)</h2><p class="text-xs text-slate-500 dark:text-slate-400">Atur persentase hemat otomatis berdasarkan durasi langganan yang dipilih siswa.</p></div><div class="flex items-center gap-2"><button type="button" data-fin-billing-reset="1" class="' + BTN + ' text-xs">Default</button><button type="button" data-fin-billing-save="1" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-jade-600 text-white hover:bg-jade-700">Simpan Diskon</button></div></div>' +
      '<div class="grid grid-cols-2 sm:grid-cols-4 gap-3">' +
      [[1, '1 Bulan'], [3, '3 Bulan'], [6, '6 Bulan'], [12, '1 Tahun (12 Bln)']].map(([m, lbl]) =>
        '<div class="rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 bg-slate-50/70 dark:bg-slate-800/40"><label for="finBc' + m + '" class="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">' + lbl + '</label><div class="flex items-center gap-1.5"><input id="finBc' + m + '" type="number" min="0" max="80" value="' + bc[m] + '" class="' + FIELD + ' w-full"><span class="text-xs font-bold text-slate-500">%</span></div></div>'
      ).join('') + '</div></div>' +
      '<div class="' + CARD + ' p-4 space-y-3"><div class="grid sm:grid-cols-3 gap-2"><input type="search" data-fin-p="q" value="' + esc(P2.q) + '" placeholder="Cari nama paket atau jenjang" aria-label="Cari paket" class="' + FIELD + ' sm:col-span-2"><select data-fin-p="jenjang" aria-label="Jenjang" class="' + FIELD + '">' + opt('', 'Semua jenjang') + allGradeKeys().map((k) => opt(k, gradeLabel(k))).join('') + '</select></div>' +
      '<div class="overflow-x-auto"><table id="finPaket" class="w-full text-sm min-w-[860px]"><thead><tr class="text-slate-500">' + ['Jenjang', 'Nama Paket', 'Harga', 'Status', 'Transaksi', 'Terakhir Diubah', 'Aksi'].map((h) => '<th class="py-2 font-semibold whitespace-nowrap">' + h + '</th>').join('') + '</tr></thead><tbody id="finPaketBody"></tbody></table></div></div>';
    drawPkBody();
  }
  // Hanya body tabel yang digambar ulang saat filter berubah agar fokus kotak cari tidak hilang.
  function drawPkBody() {
    const q = P2.q.trim().toLowerCase();
    const rows = paketList().filter((x) => (!P2.jenjang || x.jenjang === P2.jenjang) && (!q || x.jalur.toLowerCase().includes(q) || gradeLabel(x.jenjang).toLowerCase().includes(q)));
    const b = $('#finPaketBody'); if (!b) return;
    b.innerHTML = rows.map((x) => '<tr class="border-t border-slate-100 dark:border-slate-800"><td class="py-2.5"><span class="font-semibold">' + esc(gradeLabel(x.jenjang)) + '</span></td><td><div class="font-medium">' + esc(x.jalur) + (x.meta?.popular ? ' <span class="ml-1 px-1.5 py-0.5 text-[10px] rounded bg-amber-100 text-amber-700 font-bold">Populer</span>' : '') + '</div>' + (x.meta?.desc ? '<div class="text-xs text-slate-400 line-clamp-1 max-w-xs">' + esc(x.meta.desc) + '</div>' : '') + '</td><td class="font-semibold whitespace-nowrap">' + rp(x.harga) + (!x.isCustom && x.harga !== x.def ? '<div class="text-xs font-normal text-slate-400">Awal ' + rp(x.def) + '</div>' : '') + '</td><td>' + pkBadge(x.aktif) + '</td><td>' + x.n + '</td><td class="whitespace-nowrap">' + (x.at ? fmt(x.at) : '–') + '</td><td><div class="flex items-center justify-end gap-1.5">' +
      ib('data-fin-paket-edit', x.key, 'fa-pen', IBTN, 'Ubah harga, deskripsi, dan status') + ib('data-fin-paket-toggle', x.key, 'fa-power-off', x.aktif ? 'border-rose-100 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-rose-500 hover:bg-rose-100' : 'border-emerald-100 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 hover:bg-emerald-100', x.aktif ? 'Nonaktifkan paket' : 'Aktifkan paket') +
      (x.isCustom ? ib('data-fin-paket-del', x.key, 'fa-trash', 'border-rose-100 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-rose-500 hover:bg-rose-100', 'Hapus paket tambahan') : '') + '</div></td></tr>').join('') || '<tr><td colspan="7" class="py-10 text-center text-slate-400">Tidak ada paket yang cocok.</td></tr>';
  }
  function openPaket(key) {
    const x = paketList().find((p) => p.key === key); if (!x) return;
    let m = $('#finModal'); if (!m) { m = document.createElement('div'); m.id = 'finModal'; document.body.appendChild(m); }
    m.className = 'fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50';
    const feats = Array.isArray(x.meta?.features) ? x.meta.features.join('\n') : '';
    m.innerHTML = '<div role="dialog" aria-modal="true" aria-label="Ubah paket" class="' + CARD + ' w-full max-w-lg max-h-[90vh] overflow-y-auto p-5"><div class="flex items-start justify-between mb-4"><div><div class="text-xs text-slate-500">' + esc(gradeLabel(x.jenjang)) + '</div><h2 class="text-lg font-extrabold text-slate-900 dark:text-white">' + esc(x.jalur) + '</h2></div><button type="button" data-fin="close" aria-label="Tutup" class="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><i class="fa-solid fa-xmark"></i></button></div>' +
      '<label class="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1" for="finPaketHarga">Harga per Bulan (Rp)</label><input id="finPaketHarga" type="text" inputmode="numeric" autocomplete="off" value="' + x.harga + '" class="' + FIELD + ' w-full">' +
      (!x.isCustom ? '<div class="flex items-center justify-between mt-1 text-xs text-slate-400"><span>Harga awal ' + rp(x.def) + '</span><button type="button" data-fin-paket-default="' + x.def + '" class="text-jade-600 font-semibold">Kembalikan harga awal</button></div>' : '') +
      '<div class="grid sm:grid-cols-2 gap-3 mt-4"><div><label class="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1" for="finPaketStatus">Status</label><select id="finPaketStatus" class="' + FIELD + ' w-full"><option value="1"' + (x.aktif ? ' selected' : '') + '>Aktif</option><option value="0"' + (x.aktif ? '' : ' selected') + '>Nonaktif</option></select></div>' +
      '<div class="flex items-end pb-2"><label class="inline-flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer"><input id="finPaketPopuler" type="checkbox"' + (x.meta?.popular ? ' checked' : '') + ' class="rounded border-slate-300 text-jade-600">Tandai Populer</label></div></div>' +
      '<label class="block text-sm font-semibold text-slate-700 dark:text-slate-200 mt-4 mb-1" for="finPaketDesc">Deskripsi Singkat (Landing Page)</label><input id="finPaketDesc" type="text" value="' + esc(x.meta?.desc || '') + '" placeholder="Opsional: ringkasan materi paket" class="' + FIELD + ' w-full">' +
      '<label class="block text-sm font-semibold text-slate-700 dark:text-slate-200 mt-3 mb-1" for="finPaketFeatures">Poin Fitur / Materi <span class="text-xs font-normal text-slate-400">(1 baris = 1 poin)</span></label><textarea id="finPaketFeatures" rows="3" placeholder="Opsional: daftar modul atau keunggulan paket" class="' + FIELD + ' w-full">' + esc(feats) + '</textarea>' +
      '<p id="finPaketErr" class="mt-3 text-sm text-rose-600" role="alert"></p><p class="mt-1 text-xs text-slate-400">Harga baru berlaku untuk transaksi berikutnya &amp; otomatis tersinkron ke Landing Page.</p>' +
      '<div class="flex justify-end gap-2 mt-4"><button type="button" data-fin="close" class="' + BTN + '">Batal</button><button type="button" data-fin-paket-save="' + esc(key) + '" class="px-3.5 py-2 rounded-xl text-sm font-semibold bg-jade-600 text-white hover:bg-jade-700">Simpan</button></div></div>';
    const i = $('#finPaketHarga', m); if (i && i.focus) i.focus();
  }
  async function openAddPaket() {
    await refreshCurriculumRef();
    let m = $('#finModal'); if (!m) { m = document.createElement('div'); m.id = 'finModal'; document.body.appendChild(m); }
    m.className = 'fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50';
    const tahapOpts = CUR_DATA.tahap.map((t) => `<option value="tahap|${esc(t.jenjang)}|${t.no}">${esc(gradeLabel(t.jenjang))} · Tahap ${t.no}: ${esc(t.nama)}</option>`).join('');
    const jalurOpts = CUR_DATA.jalur.map((j) => `<option value="jalur|${esc(j.id)}">${esc(gradeLabel(j.jenjang))} · ${esc(j.nama)}</option>`).join('');
    const gradeOpts = allGradeKeys().map((g) => `<option value="${esc(g)}">${esc(gradeLabel(g))}</option>`).join('');
    m.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Tambah paket baru" class="${CARD} w-full max-w-xl max-h-[90vh] overflow-y-auto p-5 space-y-3">
      <div class="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <div class="text-xs font-semibold text-jade-600">Sinkron Kurikulum &amp; Landing Page</div>
          <h2 class="text-lg font-extrabold text-slate-900 dark:text-white">Tambah Paket &amp; Harga Baru</h2>
        </div>
        <button type="button" data-fin="close" aria-label="Tutup" class="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div>
        <label class="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1" for="finPaketSource">Ambil Data dari Kelola Tahap / Modul Kurikulum</label>
        <select id="finPaketSource" class="${FIELD} w-full">
          <option value="">-- Pilih Tahap / Modul Kurikulum (atau isi manual) --</option>
          ${tahapOpts ? `<optgroup label="Dari Kelola Tahap">${tahapOpts}</optgroup>` : ''}
          ${jalurOpts ? `<optgroup label="Dari Modul &amp; Kurikulum">${jalurOpts}</optgroup>` : ''}
          <option value="custom">Buat Paket / Jenjang Baru (Manual)</option>
        </select>
      </div>
      <div class="grid sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1" for="finAddJenjangSel">Jenjang</label>
          <select id="finAddJenjangSel" class="${FIELD} w-full">
            ${gradeOpts}
            <option value="__NEW__">+ Tambah Jenjang Baru (mis. Intermediate)</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1" for="finAddNama">Nama Paket <span class="text-rose-500">*</span></label>
          <input id="finAddNama" type="text" placeholder="Contoh: Intermediate Fullstack" class="${FIELD} w-full">
        </div>
      </div>
      <div id="finAddNewGradeWrap" class="hidden p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
        <div class="text-xs font-bold text-slate-700 dark:text-slate-200">Pengaturan Kartu Jenjang Baru di Landing Page</div>
        <div class="grid sm:grid-cols-3 gap-2">
          <input id="finAddGradeCode" type="text" placeholder="Kode (mis. INTERMEDIATE)" class="${FIELD} text-xs uppercase">
          <input id="finAddGradeTitle" type="text" placeholder="Judul (mis. Jenjang Intermediate)" class="${FIELD} text-xs sm:col-span-2">
        </div>
        <div class="grid sm:grid-cols-3 gap-2">
          <input id="finAddGradeIcon" type="text" value="🚀" placeholder="Emoji" class="${FIELD} text-xs text-center">
          <input id="finAddGradeAge" type="text" placeholder="Usia (mis. Usia 13 – 17 Tahun)" class="${FIELD} text-xs sm:col-span-2">
        </div>
        <input id="finAddGradeDesc" type="text" placeholder="Deskripsi singkat kartu jenjang di Landing Page" class="${FIELD} text-xs w-full">
      </div>
      <div class="grid sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1" for="finAddHarga">Harga per Bulan (Rp) <span class="text-rose-500">*</span></label>
          <input id="finAddHarga" type="text" inputmode="numeric" placeholder="Contoh: 550000" class="${FIELD} w-full">
        </div>
        <div>
          <label class="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1" for="finAddAge">Target Usia</label>
          <input id="finAddAge" type="text" placeholder="Contoh: Usia 12 – 15 Tahun" class="${FIELD} w-full">
        </div>
      </div>
      <div>
        <label class="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1" for="finAddDesc">Deskripsi Paket</label>
        <input id="finAddDesc" type="text" placeholder="Otomatis terisi saat memilih Tahap/Modul kurikulum" class="${FIELD} w-full">
      </div>
      <div>
        <label class="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1" for="finAddFeatures">Poin Fitur / Materi <span class="text-xs font-normal text-slate-400">(1 baris = 1 poin)</span></label>
        <textarea id="finAddFeatures" rows="3" placeholder="Otomatis terisi dari daftar modul/materi kurikulum..." class="${FIELD} w-full"></textarea>
      </div>
      <label class="inline-flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
        <input id="finAddPopuler" type="checkbox" class="rounded border-slate-300 text-jade-600"> Tandai sebagai Paket Populer
      </label>
      <p id="finAddPaketErr" class="text-sm text-rose-600" role="alert"></p>
      <div class="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <button type="button" data-fin="close" class="${BTN}">Batal</button>
        <button type="button" data-fin-paket-save-new="1" class="px-4 py-2 rounded-xl text-sm font-semibold bg-jade-600 text-white hover:bg-jade-700">Simpan Paket</button>
      </div>
    </div>`;

    const selSrc = $('#finPaketSource', m);
    const selGrade = $('#finAddJenjangSel', m);
    const newGradeWrap = $('#finAddNewGradeWrap', m);
    const ageDefault = { SD: 'Usia 6 – 12 Tahun', SMP: 'Usia 12 – 15 Tahun', SMK: 'Usia 15 – 18+ Tahun' };

    selGrade.addEventListener('change', () => {
      newGradeWrap.classList.toggle('hidden', selGrade.value !== '__NEW__');
      if (ageDefault[selGrade.value] && !$('#finAddAge').value) $('#finAddAge').value = ageDefault[selGrade.value];
    });

    selSrc.addEventListener('change', () => {
      const val = selSrc.value;
      if (!val || val === 'custom') return;
      const parts = val.split('|');
      if (parts[0] === 'tahap') {
        const [, jn, noStr] = parts;
        const no = Number(noStr);
        const t = CUR_DATA.tahap.find((x) => x.jenjang === jn && Number(x.no) === no);
        const mods = CUR_DATA.jalur.filter((j) => j.jenjang === jn && Number(j.tahap) === no);
        if (Array.from(selGrade.options).some((o) => o.value === jn)) {
          selGrade.value = jn;
          newGradeWrap.classList.add('hidden');
        }
        $('#finAddNama').value = t ? t.nama : `Tahap ${no}`;
        $('#finAddAge').value = ageDefault[jn] || '';
        $('#finAddDesc').value = (t && t.meta) ? t.meta : `Program belajar ${gradeLabel(jn)} Tahap ${no}${mods.length ? ` (${mods.length} modul)` : ''}.`;
        const featList = mods.map((mod) => `Modul ${mod.nama}${mod.durasi ? ` (${mod.durasi})` : ''}`);
        if (t && t.lencana) featList.push(`Lencana Kelulusan: ${t.lencana}`);
        $('#finAddFeatures').value = featList.join('\n');
      } else if (parts[0] === 'jalur') {
        const j = CUR_DATA.jalur.find((x) => x.id === parts[1]);
        if (!j) return;
        if (Array.from(selGrade.options).some((o) => o.value === j.jenjang)) {
          selGrade.value = j.jenjang;
          newGradeWrap.classList.add('hidden');
        }
        $('#finAddNama').value = j.nama;
        $('#finAddAge').value = ageDefault[j.jenjang] || '';
        $('#finAddDesc').value = j.ringkas || `Jalur belajar ${j.nama}.`;
        const feats = (Array.isArray(j.materi) ? j.materi : []).slice(0, 5).map((mt) => mt.judul || mt.title).filter(Boolean);
        if (j.proyek) feats.push(`Project Akhir: ${j.proyek}`);
        if (j.lencana) feats.push(`Lencana: ${j.lencana}`);
        $('#finAddFeatures').value = feats.join('\n');
      }
    });
  }
  async function saveNewPaket() {
    const err = $('#finAddPaketErr');
    const fail = (t) => { err.textContent = t; };
    const selGrade = $('#finAddJenjangSel').value;
    let jenjang = selGrade;
    let gradeMeta = null;
    if (selGrade === '__NEW__') {
      const code = String($('#finAddGradeCode').value || '').trim().toUpperCase().replace(/[^A-Z0-9_]+/g, '');
      if (!code) return fail('Kode jenjang baru wajib diisi (mis. INTERMEDIATE).');
      jenjang = code;
      gradeMeta = {
        gradeTitle: String($('#finAddGradeTitle').value || '').trim() || `Jenjang ${code}`,
        gradeIcon: String($('#finAddGradeIcon').value || '').trim() || '🚀',
        gradeAge: String($('#finAddGradeAge').value || '').trim() || String($('#finAddAge').value || '').trim() || 'Semua Usia',
        gradeDesc: String($('#finAddGradeDesc').value || '').trim() || String($('#finAddDesc').value || '').trim()
      };
    }
    const nama = String($('#finAddNama').value || '').trim();
    if (!nama) return fail('Nama paket wajib diisi.');
    const rawHarga = String($('#finAddHarga').value || '').trim();
    if (!rawHarga || /[^\d.\s]/.test(rawHarga)) return fail('Harga wajib diisi dengan angka yang valid.');
    const harga = parseInt(rawHarga.replace(/[.\s]/g, ''), 10);
    if (!Number.isFinite(harga) || harga < 10000 || harga > 50000000) return fail('Harga harus antara Rp 10.000 – Rp 50.000.000.');
    const key = `${jenjang}|${nama}`;
    const features = String($('#finAddFeatures').value || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const meta = {
      desc: String($('#finAddDesc').value || '').trim(),
      features,
      age: String($('#finAddAge').value || '').trim(),
      popular: Boolean($('#finAddPopuler')?.checked),
      ...(gradeMeta || {})
    };
    if (pkServer) {
      try {
        const r = await api('/api/admin/finance/packages', { method: 'POST', body: { key, harga, aktif: true } });
        PK[key] = { id: r.item.id, harga: Number(r.item.harga), aktif: true, at: iso(today()) };
      } catch (e) {
        return fail('Gagal menyimpan ke server: ' + e.message);
      }
    } else {
      PK[key] = { harga, aktif: true, at: iso(today()) };
    }
    PK_META[key] = meta;
    savePk(); savePkMeta();
    closeDetail(); drawPaket();
    audit('paket', 'create', 'Paket', key, 'Tambah paket baru ' + key, null, { harga, aktif: true });
    toast('Paket baru ditambahkan dan siap tampil di Landing Page.');
  }
  async function deleteCustomPaket(key) {
    if (PK_DEF[key] != null) return;
    if (!(await window.dcConfirm({ title: 'Hapus paket tambahan?', message: key.replace('|', ' · '), detail: 'Paket akan dihapus dari daftar.', confirmText: 'Ya, hapus', cancelText: 'Batal', tone: 'danger' }))) return;
    const o = PK[key] || {};
    if (pkServer && o.id) {
      try { await api('/api/admin/finance/packages/' + encodeURIComponent(o.id), { method: 'DELETE' }); }
      catch (e) { return toast('Gagal menghapus di server: ' + e.message, 'error'); }
    }
    delete PK[key];
    delete PK_META[key];
    savePk(); savePkMeta();
    drawPaket();
    toast('Paket tambahan dihapus.');
  }
  async function savePaket(key) {
    const el = $('#finPaketHarga'), err = $('#finPaketErr'), raw = String(el.value == null ? '' : el.value).trim();
    const fail = (t) => { err.textContent = t; };
    if (!raw) return fail('Harga wajib diisi.');
    if (/[^\d.\s]/.test(raw)) return fail('Harga hanya boleh berisi angka.');
    const n = parseInt(raw.replace(/[.\s]/g, ''), 10);
    if (!Number.isFinite(n) || n < 10000) return fail('Harga minimal Rp 10.000.');
    if (n > 50000000) return fail('Harga maksimal Rp 50.000.000.');
    const aktif = $('#finPaketStatus').value === '1', def = PK_DEF[key];
    const nextMeta = Object.assign({}, PK_META[key] || {}, {
      desc: String($('#finPaketDesc')?.value || '').trim(),
      features: String($('#finPaketFeatures')?.value || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
      popular: Boolean($('#finPaketPopuler')?.checked)
    });
    if (nextMeta.desc || nextMeta.features.length || nextMeta.popular) PK_META[key] = nextMeta;
    savePkMeta();
    if (pkServer) {
      try {
        if (def != null && n === def && aktif) {
          const o = PK[key] || {};
          if (o.id) await api('/api/admin/finance/packages/' + encodeURIComponent(o.id), { method: 'DELETE' });
          delete PK[key];
        } else {
          const r = await api('/api/admin/finance/packages', { method: 'POST', body: { key, harga: n, aktif } });
          PK[key] = { id: r.item.id, harga: Number(r.item.harga), aktif: r.item.aktif !== false, at: iso(today()) };
        }
        savePk(); closeDetail(); drawPaket();
        audit('paket', 'update', 'Paket', key, 'Ubah paket ' + key, null, { harga: n, aktif });
        toast('Paket diperbarui.');
        return;
      } catch (e) {
        return fail('Gagal menyimpan ke server: ' + e.message);
      }
    }
    if (def != null && n === def && aktif) delete PK[key]; else PK[key] = { harga: n, aktif, at: iso(today()) };
    savePk(); closeDetail(); drawPaket();
    audit('paket', 'update', 'Paket', key, 'Ubah paket ' + key, null, { harga: n, aktif });
    toast('Paket diperbarui.');
  }
  async function togglePaket(key) {
    const x = paketList().find((p) => p.key === key); if (!x) return;
    if (x.aktif && !(await window.dcConfirm({ title: 'Nonaktifkan paket?', message: GRADE[x.jenjang] + ' · ' + x.jalur, detail: 'Paket tidak ditawarkan lagi ke siswa. Transaksi lama tetap aman.', confirmText: 'Ya, nonaktifkan', cancelText: 'Batal', tone: 'warning' }))) return;
    const o = PK[key] || {}, aktif = !x.aktif;
    if (pkServer) {
      try {
        if (aktif && x.harga === PK_DEF[key]) {
          if (o.id) await api('/api/admin/finance/packages/' + encodeURIComponent(o.id), { method: 'DELETE' });
          delete PK[key];
        } else {
          const r = await api('/api/admin/finance/packages', { method: 'POST', body: { key, harga: x.harga, aktif } });
          PK[key] = { id: r.item.id, harga: Number(r.item.harga), aktif: r.item.aktif !== false, at: iso(today()) };
        }
        savePk(); drawPaket();
        audit('paket', 'update', 'Paket', key, (aktif ? 'Aktifkan paket ' : 'Nonaktifkan paket ') + key, null, { aktif });
        toast(aktif ? 'Paket diaktifkan.' : 'Paket dinonaktifkan.');
        return;
      } catch (e) {
        toast('Gagal memperbarui di server: ' + e.message, 'error');
        return;
      }
    }
    if (aktif && (o.harga == null || o.harga === PK_DEF[key])) delete PK[key]; else PK[key] = { harga: x.harga, aktif, at: iso(today()) };
    savePk(); drawPaket();
    audit('paket', 'update', 'Paket', key, (aktif ? 'Aktifkan paket ' : 'Nonaktifkan paket ') + key, null, { aktif });
    toast(aktif ? 'Paket diaktifkan.' : 'Paket dinonaktifkan.');
  }


  // ================= DISKON & PROMO =================
  const PM_KEY = 'dc-finance-promo', PM_META_KEY = 'dc-finance-promo-meta', AUTO_DISC_KEY = 'dc-finance-auto-discounts', PMF = { q: '', status: '' };
  let PM_META = (function () { try { return JSON.parse(localStorage.getItem(PM_META_KEY)) || {}; } catch (_) { return {}; } })();
  const savePmMeta = () => { try { localStorage.setItem(PM_META_KEY, JSON.stringify(PM_META)); } catch (_) {} };
  let AD = (function () { try { return JSON.parse(localStorage.getItem(AUTO_DISC_KEY)) || []; } catch (_) { return []; } })();
  const saveAd = () => { try { localStorage.setItem(AUTO_DISC_KEY, JSON.stringify(AD)); } catch (_) {} };
  const seedPromo = () => D.promo.map((x) => ({ kode: x.kode, nama: x.nama, tipe: x.tipe, nilai: x.nilai, jenjang: x.jenjang, mulai: iso(shift(today(), x.mulaiOff)), selesai: iso(shift(today(), x.selesaiOff)), kuota: x.kuota, aktif: true }));
  let PM = (function () { try { return JSON.parse(localStorage.getItem(PM_KEY)); } catch (_) { return null; } })() || seedPromo();
  const savePm = () => { try { localStorage.setItem(PM_KEY, JSON.stringify(PM)); } catch (_) {} };
  const mapPromo = (x) => ({
    id: x.id, kode: x.kode, nama: x.nama, tipe: x.tipe, nilai: Number(x.nilai || 0),
    jenjang: x.jenjang || '', mulai: x.mulai || '', selesai: x.selesai || '',
    kuota: x.kuota == null ? null : Number(x.kuota), aktif: !!x.aktif
  });
  let pmServer = false;
  async function refreshPromo() {
    const r = await api('/api/admin/finance/promos?limit=100');
    PM = (r.items || []).map(mapPromo);
    pmServer = true; savePm();
  }
  const pmReady = (async () => {
    if (!window.DCAdminApi) return;
    try { await refreshPromo(); } catch (_) { pmServer = false; }
  })();
  // pemakaian = transaksi yang masih berlaku (lunas atau menunggu) dengan kode promo tersebut
  const pmUsed = (k) => trx.filter((x) => x.promo === k && (x.status === 'paid' || x.status === 'pending')).length;
  const PMS = { on: ['Aktif', 'paid'], off: ['Nonaktif', 'refunded'], expired: ['Kedaluwarsa', 'failed'], soon: ['Belum Mulai', 'gateway'], full: ['Kuota Habis', 'verif'] };
  function pmStatus(p) { const t = iso(today()); if (!p.aktif) return 'off'; if (t < p.mulai) return 'soon'; if (t > p.selesai) return 'expired'; if (p.kuota != null && pmUsed(p.kode) >= p.kuota) return 'full'; return 'on'; }
  const pmBadge = (k) => { const d = BD[PMS[k][1]]; return '<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold whitespace-nowrap ' + d[1] + '"><span class="w-1.5 h-1.5 rounded-full ' + d[2] + '"></span>' + PMS[k][0] + '</span>'; };
  const pmDisc = (p) => p.tipe === 'persen' ? p.nilai + '%' : rp(p.nilai);

  function drawPromo() {
    const allPromo = PM.map((p) => ({ ...p, _kind: 'promo', st: pmStatus(p), used: pmUsed(p.kode) }));
    const allDisc = AD.map((d) => ({ ...d, _kind: 'diskon', kode: d.id, st: pmStatus({ ...d, kuota: null }), used: 0 }));
    const all = [...allDisc, ...allPromo], q = PMF.q.trim().toLowerCase();
    const rows = all.filter((p) => (!PMF.status || p.st === PMF.status) && (!q || ((p._kind === 'promo' ? p.kode : 'diskon otomatis') + ' ' + p.nama).toLowerCase().includes(q)));
    const card = (l, v, sub2) => '<div class="' + CARD + ' p-4"><div class="text-sm text-slate-500 dark:text-slate-400">' + l + '</div><div class="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">' + v + '</div><div class="text-xs text-slate-400 mt-0.5">' + sub2 + '</div></div>';
    const opt = (v, l) => '<option value="' + v + '"' + (PMF.status === v ? ' selected' : '') + '>' + l + '</option>';
    $('#view-finance-promo').innerHTML = head('Diskon & Promo', 'Promo memakai kode kupon (tampil di pengumuman atas Landing Page). Diskon Otomatis tanpa kode tampil di card paket & langsung memotong harga saat checkout.',
      '<div class="flex flex-wrap gap-2">' + (pmServer ? '' : '<button type="button" data-fin="reset-promo" class="' + BTN + '">Reset data contoh</button>') + '<button type="button" data-fin-promo-add="diskon" class="px-3.5 py-2 rounded-xl text-sm font-semibold bg-sky-600 text-white hover:bg-sky-700"><i class="fa-solid fa-percent mr-1.5"></i>Tambah Diskon</button><button type="button" data-fin-promo-add="promo" class="px-3.5 py-2 rounded-xl text-sm font-semibold bg-jade-600 text-white hover:bg-jade-700"><i class="fa-solid fa-ticket mr-1.5"></i>Tambah Promo</button></div>') + banner() +
      '<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">' + card('Penawaran aktif', all.filter((p) => p.st === 'on').length, allDisc.filter((d) => d.st === 'on').length + ' diskon otomatis · ' + allPromo.filter((p) => p.st === 'on').length + ' promo kode') + card('Total pemakaian promo', allPromo.reduce((n, p) => n + p.used, 0), 'Transaksi lunas atau menunggu') + card('Perlu perhatian', all.filter((p) => p.st === 'expired' || p.st === 'full').length, 'Kedaluwarsa atau kuota habis') + '</div>' +
      '<div class="' + CARD + ' p-4 space-y-3"><div class="grid sm:grid-cols-3 gap-2"><input type="search" data-fin-pm="q" value="' + esc(PMF.q) + '" placeholder="Cari kode atau nama promo/diskon" aria-label="Cari promo" class="' + FIELD + ' sm:col-span-2"><select data-fin-pm="status" aria-label="Status promo" class="' + FIELD + '">' + opt('', 'Semua status') + Object.keys(PMS).map((k) => opt(k, PMS[k][0])).join('') + '</select></div>' +
      '<div class="overflow-x-auto"><table id="finPromo" class="w-full text-sm min-w-[1000px]"><thead><tr class="text-slate-500">' + ['Jenis / Kode', 'Nama Penawaran', 'Potongan', 'Berlaku', 'Periode', 'Pemakaian', 'Status', 'Aksi'].map((h) => '<th class="py-2 font-semibold whitespace-nowrap">' + h + '</th>').join('') + '</tr></thead><tbody>' +
      (rows.map((p) => {
        const isDisc = p._kind === 'diskon';
        const pMeta = isDisc ? p : (PM_META[p.kode] || {});
        const targetLabel = (p.jenjang ? gradeLabel(p.jenjang) : 'Semua jenjang') + (pMeta.tahapLabel ? '<div class="text-[11px] text-slate-400">' + esc(pMeta.tahapLabel) + '</div>' : '');
        const kodeCell = isDisc
          ? '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 text-xs font-bold">Diskon Otomatis</span><div class="text-[10px] text-slate-400 mt-0.5">Tanpa kode</div>'
          : '<span class="font-mono text-xs font-semibold">' + esc(p.kode) + '</span><div class="text-[10px] text-slate-400">Kode Promo</div>';
        const editAttr = isDisc ? 'data-fin-disc-edit' : 'data-fin-promo-edit';
        const togAttr = isDisc ? 'data-fin-disc-toggle' : 'data-fin-promo-toggle';
        const delAttr = isDisc ? 'data-fin-disc-del' : 'data-fin-promo-del';
        return '<tr class="border-t border-slate-100 dark:border-slate-800"><td class="py-2.5">' + kodeCell + '</td><td>' + esc(p.nama) + '</td><td class="font-semibold whitespace-nowrap">' + pmDisc(p) + '</td><td>' + targetLabel + '</td><td class="whitespace-nowrap">' + fmt(p.mulai) + ' – ' + fmt(p.selesai) + '</td><td class="whitespace-nowrap">' + (isDisc ? '<span class="text-xs text-slate-400">Otomatis</span>' : (p.used + ' / ' + (p.kuota == null ? '∞' : p.kuota))) + '</td><td>' + pmBadge(p.st) + '</td><td><div class="flex items-center justify-end gap-1.5">' +
        ib(editAttr, p.kode, 'fa-pen', IBTN, 'Ubah') + ib(togAttr, p.kode, 'fa-power-off', p.aktif ? 'border-amber-100 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 text-amber-600 hover:bg-amber-100' : 'border-emerald-100 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 hover:bg-emerald-100', p.aktif ? 'Nonaktifkan' : 'Aktifkan') + ib(delAttr, p.kode, 'fa-trash', 'border-rose-100 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-rose-500 hover:bg-rose-100', 'Hapus') + '</div></td></tr>';
      }).join('') || '<tr><td colspan="8" class="py-10 text-center text-slate-400">Tidak ada diskon atau promo yang cocok.</td></tr>') + '</tbody></table></div></div>';
  }
  async function openPromo(kode, forcedKind) {
    const isDiscEdit = forcedKind === 'diskon' && kode;
    const e = isDiscEdit ? AD.find((d) => d.id === kode) : (kode ? PM.find((p) => p.kode === kode) : null);
    if (kode && !e) return;
    await refreshCurriculumRef();
    const kind = e ? (isDiscEdit ? 'diskon' : 'promo') : (forcedKind === 'diskon' ? 'diskon' : 'promo');
    const p = e || { kode: '', nama: '', tipe: 'persen', nilai: '', jenjang: '', mulai: iso(today()), selesai: iso(shift(today(), 30)), kuota: null, aktif: true };
    const pMeta = isDiscEdit ? p : (PM_META[p.kode] || {});
    let m = $('#finModal'); if (!m) { m = document.createElement('div'); m.id = 'finModal'; document.body.appendChild(m); }
    const lab = (id, t) => '<label class="block text-sm font-semibold text-slate-700 dark:text-slate-200 mt-3 mb-1" for="' + id + '">' + t + '</label>';
    const o = (v, l, cur) => '<option value="' + esc(v) + '"' + (String(cur) === String(v) ? ' selected' : '') + '>' + esc(l) + '</option>';
    const buildTahapOpts = (jn, curTahap) => {
      const list = (CUR_DATA.tahap || []).filter((t) => !jn || t.jenjang === jn).sort((a, b) => (a.jenjang > b.jenjang ? 1 : -1) || Number(a.no) - Number(b.no));
      return '<option value="">Semua tahap</option>' + list.map((t) => {
        const val = `${t.jenjang}|${t.no}`;
        const lbl = `${t.jenjang} · Tahap ${t.no}: ${t.judul}`;
        return `<option value="${esc(val)}" data-label="${esc(`Tahap ${t.no}: ${t.judul}`)}"${curTahap === val ? ' selected' : ''}>${esc(lbl)}</option>`;
      }).join('');
    };
    const curTahapVal = pMeta.tahapKey || '';
    const titleTxt = e ? (kind === 'diskon' ? 'Ubah Diskon Otomatis' : 'Ubah Promo') : (kind === 'diskon' ? 'Tambah Diskon Otomatis (Tanpa Kode)' : 'Tambah Promo (Pakai Kode)');
    m.className = 'fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50';
    m.innerHTML = '<div role="dialog" aria-modal="true" aria-label="' + titleTxt + '" class="' + CARD + ' w-full max-w-lg max-h-[90vh] overflow-y-auto p-5"><div class="flex items-start justify-between mb-1"><h2 class="text-lg font-extrabold text-slate-900 dark:text-white">' + titleTxt + '</h2><button type="button" data-fin="close" aria-label="Tutup" class="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><i class="fa-solid fa-xmark"></i></button></div>' +
      (e ? '<input type="hidden" id="finPmJenis" value="' + kind + '">' : lab('finPmJenis', 'Jenis Penawaran') + '<select id="finPmJenis" class="' + FIELD + ' w-full">' + o('promo', 'Promo (Pakai Kode Kupon — tampil di Pengumuman Atas)', kind) + o('diskon', 'Diskon Otomatis (Tanpa Kode — tampil di Card Paket & langsung potong)', kind) + '</select>') +
      '<div id="finPmKodeWrap"' + (kind === 'diskon' ? ' class="hidden"' : '') + '>' + lab('finPmKode', 'Kode promo') + '<input id="finPmKode" type="text" maxlength="20" autocomplete="off" value="' + esc(p.kode || '') + '"' + (e ? ' readonly' : '') + ' class="' + FIELD + ' w-full uppercase"></div>' +
      lab('finPmNama', kind === 'diskon' ? 'Nama diskon (tampil di card paket & checkout)' : 'Nama promo') + '<input id="finPmNama" type="text" maxlength="60" value="' + esc(p.nama) + '" class="' + FIELD + ' w-full">' +
      '<div class="grid grid-cols-2 gap-3"><div>' + lab('finPmTipe', 'Jenis potongan') + '<select id="finPmTipe" class="' + FIELD + ' w-full">' + o('persen', 'Persen (%)', p.tipe) + o('nominal', 'Nominal (Rp)', p.tipe) + '</select></div><div>' + lab('finPmNilai', 'Nilai potongan') + '<input id="finPmNilai" type="text" inputmode="numeric" autocomplete="off" value="' + esc(p.nilai) + '" class="' + FIELD + ' w-full"></div></div>' +
      '<div class="grid grid-cols-2 gap-3"><div>' + lab('finPmJenjang', 'Berlaku untuk Jenjang') + '<select id="finPmJenjang" class="' + FIELD + ' w-full">' + o('', 'Semua jenjang', p.jenjang) + allGradeKeys().map((k) => o(k, gradeLabel(k), p.jenjang)).join('') + '</select></div><div>' + lab('finPmTahap', 'Tahap (Opsional)') + '<select id="finPmTahap" class="' + FIELD + ' w-full">' + buildTahapOpts(p.jenjang, curTahapVal) + '</select></div></div>' +
      '<div class="grid grid-cols-2 gap-3"><div>' + lab('finPmMulai', 'Mulai') + '<input id="finPmMulai" type="date" value="' + esc(p.mulai) + '" class="' + FIELD + ' w-full"></div><div>' + lab('finPmSelesai', 'Berakhir') + '<input id="finPmSelesai" type="date" value="' + esc(p.selesai) + '" class="' + FIELD + ' w-full"></div></div>' +
      '<div class="grid grid-cols-2 gap-3"><div id="finPmKuotaWrap"' + (kind === 'diskon' ? ' class="hidden"' : '') + '>' + lab('finPmKuota', 'Kuota (kosong = tanpa batas)') + '<input id="finPmKuota" type="text" inputmode="numeric" autocomplete="off" value="' + (p.kuota == null ? '' : p.kuota) + '" class="' + FIELD + ' w-full"></div><div>' + lab('finPmAktif', 'Status') + '<select id="finPmAktif" class="' + FIELD + ' w-full">' + o('1', 'Aktif', p.aktif ? '1' : '0') + o('0', 'Nonaktif', p.aktif ? '1' : '0') + '</select></div></div>' +
      '<p id="finPmErr" class="mt-3 text-sm text-rose-600" role="alert"></p><div class="flex justify-end gap-2 mt-3"><button type="button" data-fin="close" class="' + BTN + '">Batal</button><button type="button" data-fin-promo-save="' + (e ? 'edit' : 'add') + '" data-kode="' + esc(e ? (isDiscEdit ? e.id : p.kode) : '') + '" class="px-3.5 py-2 rounded-xl text-sm font-semibold bg-jade-600 text-white hover:bg-jade-700">Simpan</button></div></div>';
    const jenisSel = $('#finPmJenis', m), kodeWrap = $('#finPmKodeWrap', m), kuotaWrap = $('#finPmKuotaWrap', m);
    if (jenisSel && jenisSel.tagName === 'SELECT') {
      jenisSel.addEventListener('change', () => {
        const dMode = jenisSel.value === 'diskon';
        if (kodeWrap) kodeWrap.classList.toggle('hidden', dMode);
        if (kuotaWrap) kuotaWrap.classList.toggle('hidden', dMode);
      });
    }
    const jnSel = $('#finPmJenjang', m), thSel = $('#finPmTahap', m);
    if (jnSel && thSel) {
      jnSel.addEventListener('change', () => {
        thSel.innerHTML = buildTahapOpts(jnSel.value, '');
      });
    }
    const f = $(kind === 'diskon' || e ? '#finPmNama' : '#finPmKode', m); if (f && f.focus) f.focus();
  }
  async function savePromo(mode, old) {
    const g = (id) => String(($('#' + id) || {}).value == null ? '' : $('#' + id).value).trim(), err = $('#finPmErr'), fail = (t) => { err.textContent = t; };
    const jenis = g('finPmJenis') || 'promo';
    const nama = g('finPmNama'), tipe = g('finPmTipe'), nr = g('finPmNilai').replace(/\./g, ''), jenjang = g('finPmJenjang'), mulai = g('finPmMulai'), selesai = g('finPmSelesai'), kr = g('finPmKuota'), aktif = g('finPmAktif') !== '0';
    if (!nama) return fail('Nama penawaran wajib diisi.');
    if (nama.length > 60) return fail('Nama maksimal 60 karakter.');
    if (!/^\d+$/.test(nr)) return fail('Nilai potongan harus berupa angka.');
    const nilai = parseInt(nr, 10);
    if (tipe === 'persen' && (nilai < 1 || nilai > 100)) return fail('Potongan persen harus antara 1 dan 100.');
    if (tipe === 'nominal' && (nilai < 1000 || nilai > 5000000)) return fail('Potongan nominal harus antara Rp 1.000 dan Rp 5.000.000.');
    if (!mulai || !selesai) return fail('Tanggal mulai dan berakhir wajib diisi.');
    if (selesai < mulai) return fail('Tanggal berakhir tidak boleh sebelum tanggal mulai.');
    const thSel = $('#finPmTahap');
    const tahapKey = thSel ? String(thSel.value || '').trim() : '';
    const tahapOpt = thSel && thSel.selectedIndex >= 0 ? thSel.options[thSel.selectedIndex] : null;
    const tahapLabel = tahapKey && tahapOpt ? (tahapOpt.getAttribute('data-label') || tahapOpt.textContent) : '';

    if (jenis === 'diskon') {
      const id = mode === 'edit' && old ? old : ('DISC-' + Date.now());
      const discRec = { id, jenis: 'diskon', nama, tipe, nilai, jenjang, tahapKey, tahapLabel, mulai, selesai, aktif };
      if (mode === 'edit') AD = AD.map((d) => (d.id === id ? discRec : d));
      else AD.unshift(discRec);
      saveAd(); closeDetail(); drawPromo();
      toast(mode === 'edit' ? 'Diskon otomatis diperbarui.' : 'Diskon otomatis ditambahkan & tampil di card paket.');
      return;
    }

    const kode = (mode === 'edit' ? old : g('finPmKode')).toUpperCase();
    if (!/^[A-Z0-9]{3,20}$/.test(kode)) return fail('Kode promo 3–20 karakter, hanya huruf dan angka.');
    if (mode === 'add' && PM.some((p) => p.kode === kode)) return fail('Kode promo sudah dipakai.');
    let kuota = null;
    if (kr) {
      if (!/^\d+$/.test(kr) || +kr < 1) return fail('Kuota harus bilangan bulat minimal 1, atau kosongkan untuk tanpa batas.');
      kuota = +kr; if (mode === 'edit' && kuota < pmUsed(kode)) return fail('Kuota tidak boleh lebih kecil dari pemakaian saat ini (' + pmUsed(kode) + ').');
    }
    const rec = { kode, nama, tipe, nilai, jenjang, mulai, selesai, kuota, aktif };
    if (tahapKey) PM_META[kode] = { tahapKey, tahapLabel };
    else delete PM_META[kode];
    savePmMeta();
    if (pmServer) {
      try {
        let item;
        if (mode === 'add') {
          const r = await api('/api/admin/finance/promos', { method: 'POST', body: rec });
          item = mapPromo(r.item); PM.push(item);
        } else {
          const cur = PM.find((p) => p.kode === old);
          if (!cur || !cur.id) throw new Error('Promo tidak ditemukan.');
          const r = await api('/api/admin/finance/promos/' + encodeURIComponent(cur.id), { method: 'PATCH', body: rec });
          item = mapPromo(r.item);
          PM = PM.map((p) => (p.kode === old ? item : p));
        }
        savePm(); closeDetail(); drawPromo();
        audit('promo', mode === 'add' ? 'create' : 'update', 'Promo', kode,
          (mode === 'add' ? 'Tambah promo ' : 'Ubah promo ') + kode, null, item);
        toast(mode === 'add' ? 'Promo ' + kode + ' ditambahkan.' : 'Promo ' + kode + ' diperbarui.');
        return;
      } catch (e) {
        return fail('Gagal menyimpan ke server: ' + e.message);
      }
    }
    if (mode === 'add') PM.push(rec); else PM = PM.map((p) => (p.kode === old ? rec : p));
    savePm(); closeDetail(); drawPromo();
    audit('promo', mode === 'add' ? 'create' : 'update', 'Promo', kode,
      (mode === 'add' ? 'Tambah promo ' : 'Ubah promo ') + kode, null, rec);
    toast(mode === 'add' ? 'Promo ' + kode + ' ditambahkan.' : 'Promo ' + kode + ' diperbarui.');
  }
  async function togglePromo(kode) {
    const p = PM.find((x) => x.kode === kode); if (!p) return;
    if (p.aktif && !(await window.dcConfirm({ title: 'Nonaktifkan promo?', message: p.kode + ' · ' + p.nama, detail: 'Kode tidak bisa dipakai lagi. Transaksi yang sudah memakainya tidak berubah.', confirmText: 'Ya, nonaktifkan', cancelText: 'Batal', tone: 'warning' }))) return;
    if (pmServer && p.id) {
      try {
        const r = await api('/api/admin/finance/promos/' + encodeURIComponent(p.id), { method: 'PATCH', body: { aktif: !p.aktif } });
        const item = mapPromo(r.item);
        PM = PM.map((x) => (x.kode === kode ? item : x));
        savePm(); drawPromo();
        audit('promo', 'update', 'Promo', kode, (item.aktif ? 'Aktifkan promo ' : 'Nonaktifkan promo ') + kode, null, item);
        toast(item.aktif ? 'Promo diaktifkan.' : 'Promo dinonaktifkan.');
        return;
      } catch (err) {
        toast('Gagal memperbarui di server: ' + err.message, 'error');
        return;
      }
    }
    p.aktif = !p.aktif; savePm(); drawPromo();
    audit('promo', 'update', 'Promo', kode, (p.aktif ? 'Aktifkan promo ' : 'Nonaktifkan promo ') + kode, null, p);
    toast(p.aktif ? 'Promo diaktifkan.' : 'Promo dinonaktifkan.');
  }
  async function deletePromo(kode) {
    const p = PM.find((x) => x.kode === kode); if (!p) return;
    const u = pmUsed(kode);
    if (u > 0) return toast('Promo ' + kode + ' sudah dipakai ' + u + ' transaksi, jadi tidak bisa dihapus. Nonaktifkan saja.', 'error');
    if (!(await window.dcConfirm({ title: 'Hapus promo?', message: p.kode + ' · ' + p.nama, detail: 'Promo yang dihapus tidak bisa dikembalikan.', confirmText: 'Ya, hapus', cancelText: 'Batal', tone: 'danger' }))) return;
    if (pmServer && p.id) {
      try { await api('/api/admin/finance/promos/' + encodeURIComponent(p.id), { method: 'DELETE' }); }
      catch (err) { toast('Gagal menghapus di server: ' + err.message, 'error'); return; }
    }
    PM = PM.filter((x) => x.kode !== kode); savePm(); drawPromo();
    audit('promo', 'delete', 'Promo', kode, 'Hapus promo ' + kode, p, null);
    toast('Promo ' + kode + ' dihapus.');
  }

  // ================= MENU DROPDOWN SIDEBAR =================
  const st = document.createElement('style');
  st.textContent = '#view-finance th,#view-finance-siswa th,#view-finance-bayar th,#view-finance th button,#view-finance-siswa th button,#view-finance-bayar th button{font-size:.7rem;text-transform:uppercase;letter-spacing:.04em}.fin-chev{transition:transform .2s}[aria-expanded="true"] .fin-chev{transform:rotate(180deg)}body.sb-collapsed [data-fin-toggle]{display:none}body.sb-collapsed .fin-sub{display:block!important;padding-left:0}'
    + '#finTable th,#finTable td,#finPay th,#finPay td,#finInv th,#finInv td,#finPaket th,#finPaket td,#finPromo th,#finPromo td{text-align:center;padding-left:.75rem;padding-right:.75rem}#finTable .justify-end,#finPay .justify-end,#finInv .justify-end,#finPaket .justify-end,#finPromo .justify-end{justify-content:center}';
  document.head.appendChild(st);
  const grpKey = (g) => 'dc-fin-open:' + g.querySelector('.fin-sub').id;
  function setOpen(g, open, persist) {
    g.querySelector('.fin-sub').classList.toggle('hidden', !open); g.querySelector('[data-fin-toggle]').setAttribute('aria-expanded', String(open));
    if (persist) { try { localStorage.setItem(grpKey(g), open ? '1' : '0'); } catch (_) {} }
  }
  function syncGroup(view) {
    document.querySelectorAll('[data-fin-group]').forEach((g) => {
      const child = !!g.querySelector('.fin-sub [data-view="' + view + '"]');
      if (child) setOpen(g, true, false);
      const b = g.querySelector('[data-fin-toggle]'); b.classList.toggle('text-sky-700', child); b.classList.toggle('font-semibold', child);
    });
  }
  document.querySelectorAll('[data-fin-group]').forEach((g) => { try { setOpen(g, localStorage.getItem(grpKey(g)) === '1' || (g.querySelector('.fin-sub').id === 'finSubStudent' && localStorage.getItem('dc-fin-open') === '1'), false); } catch (_) {} });

  window.DCFinanceKit = { $, esc, rp, toast, today, shift, iso, fmt, GRADE, head, banner, CARD, BTN, FIELD, IBTN, ib, BD, csv, download, actor, closeDetail, openDetail, init, trxList: () => trx };

  function redraw() {
    if (activeView === 'finance-siswa') return drawSiswa();
    if (activeView === 'finance-bayar') return drawBayar();
    if (activeView === 'finance-invoice') return drawInvoice();
    if (activeView === 'finance-paket') return drawPaket();
    return drawOverview();
  }

  function handleFinJump(el) {
    const maxP = Math.max(1, parseInt(el.dataset.finMax, 10) || 1);
    const target = Math.min(Math.max(1, parseInt(el.value, 10) || 1), maxP);
    const kind = el.dataset.finJump;
    if (kind === 'tx') { S.page = target; return drawTable(); }
    if (kind === 'pay') { B.page = target; return drawPay(); }
    if (kind === 'inv') { I.page = target; return drawInv(); }
  }
  document.addEventListener('change', (e) => {
    const jp = e.target && e.target.closest('[data-fin-jump]');
    if (jp) handleFinJump(jp);
  });
  document.addEventListener('keydown', (e) => {
    const jp = e.target && e.target.closest('[data-fin-jump]');
    if (jp && e.key === 'Enter') { e.preventDefault(); handleFinJump(jp); }
  });

  // ================= EVENT =================
  document.addEventListener('click', async (e) => {
    const t = e.target;
    const tg = t.closest('[data-fin-toggle]'); if (tg) return setOpen(tg.closest('[data-fin-group]'), tg.getAttribute('aria-expanded') !== 'true', true);
    const vf = t.closest('[data-fin-verify]'); if (vf) return decide(vf.dataset.finVerify, true);
    const rj = t.closest('[data-fin-reject]'); if (rj) return decide(rj.dataset.finReject, false);
    const ee = t.closest('[data-fin-expense-edit]'); if (ee) return openExpense(ee.dataset.finExpenseEdit);
    const ed = t.closest('[data-fin-expense-del]'); if (ed) return deleteExpense(ed.dataset.finExpenseDel);
    const en = t.closest('[data-fin-expense="new"]'); if (en) return openExpense('');
    const bp = t.closest('[data-fin-bpage]'); if (bp) { B.page += Number(bp.dataset.finBpage); return drawPay(); }
    const dAdd = t.closest('[data-fin-promo-add]'); if (dAdd) return openPromo('', dAdd.dataset.finPromoAdd || 'promo');
    const de = t.closest('[data-fin-disc-edit]'); if (de) return openPromo(de.dataset.finDiscEdit, 'diskon');
    const dtg = t.closest('[data-fin-disc-toggle]'); if (dtg) {
      const id = dtg.dataset.finDiscToggle;
      AD = AD.map((d) => (d.id === id ? { ...d, aktif: !d.aktif } : d));
      saveAd(); drawPromo(); toast('Status diskon otomatis diperbarui.'); return;
    }
    const ddel = t.closest('[data-fin-disc-del]'); if (ddel) {
      const id = ddel.dataset.finDiscDel;
      const cur = AD.find((d) => d.id === id);
      if (cur && await window.dcConfirm({ title: 'Hapus diskon otomatis?', message: cur.nama, detail: 'Diskon akan dihapus dari card paket & checkout.', confirmText: 'Ya, hapus', cancelText: 'Batal', tone: 'danger' })) {
        AD = AD.filter((d) => d.id !== id); saveAd(); drawPromo(); toast('Diskon otomatis dihapus.');
      }
      return;
    }
    const pm1 = t.closest('[data-fin-promo-edit]'); if (pm1) return openPromo(pm1.dataset.finPromoEdit);
    const pm2 = t.closest('[data-fin-promo-toggle]'); if (pm2) return togglePromo(pm2.dataset.finPromoToggle);
    const pm3 = t.closest('[data-fin-promo-del]'); if (pm3) return deletePromo(pm3.dataset.finPromoDel);
    const pm4 = t.closest('[data-fin-promo-save]'); if (pm4) return savePromo(pm4.dataset.finPromoSave, pm4.dataset.kode);
    const pk1 = t.closest('[data-fin-paket-edit]'); if (pk1) return openPaket(pk1.dataset.finPaketEdit);
    const pk2 = t.closest('[data-fin-paket-toggle]'); if (pk2) return togglePaket(pk2.dataset.finPaketToggle);
    const pk3 = t.closest('[data-fin-paket-save]'); if (pk3) return savePaket(pk3.dataset.finPaketSave);
    const pk4 = t.closest('[data-fin-paket-default]'); if (pk4) { $('#finPaketHarga').value = pk4.dataset.finPaketDefault; return; }
    const pk5 = t.closest('[data-fin-paket-add]'); if (pk5) return openAddPaket();
    const pk6 = t.closest('[data-fin-paket-save-new]'); if (pk6) return saveNewPaket();
    const pk7 = t.closest('[data-fin-paket-del]'); if (pk7) return deleteCustomPaket(pk7.dataset.finPaketDel);
    if (t.closest('[data-fin-billing-save]')) {
      const next = {
        1: Math.max(0, Math.min(80, Number($('#finBc1')?.value) || 0)),
        3: Math.max(0, Math.min(80, Number($('#finBc3')?.value) || 0)),
        6: Math.max(0, Math.min(80, Number($('#finBc6')?.value) || 0)),
        12: Math.max(0, Math.min(80, Number($('#finBc12')?.value) || 0))
      };
      saveBillingCycles(next);
      toast('Diskon durasi langganan disimpan & tersinkron ke Landing Page.');
      return;
    }
    if (t.closest('[data-fin-billing-reset]')) {
      saveBillingCycles({ ...BILLING_DEF });
      drawPaket();
      toast('Diskon durasi dikembalikan ke default.');
      return;
    }
    const iv = t.closest('[data-fin-inv]'); if (iv) return openInvoice(iv.dataset.finInv);
    const pr = t.closest('[data-fin-print]'); if (pr) return printInvoice(pr.dataset.finPrint);
    const ip = t.closest('[data-fin-ipage]'); if (ip) { I.page += Number(ip.dataset.finIpage); return drawInv(); }
    const pe = t.closest('[data-fin-period]');
    if (pe) { P.key = pe.dataset.finPeriod; return drawOverview(); }
    const so = t.closest('[data-fin-sort]');
    if (so) { const k = so.dataset.finSort; S.dir = S.sort === k ? -S.dir : 1; S.sort = k; return drawTable(); }
    const pg = t.closest('[data-fin-page]'); if (pg) { S.page += Number(pg.dataset.finPage); return drawTable(); }
    const dt = t.closest('[data-fin-detail]'); if (dt) return openDetail(dt.dataset.finDetail);
    const a = t.closest('[data-fin]'); const act = a ? a.dataset.fin : (t.id === 'finModal' ? 'close' : '');
    if (act === 'close') return closeDetail();
    if (act === 'close-exp' || t.id === 'finExpModal') return closeExpense();
    if (act === 'reload') {
      ready = null;
      toast('Memuat data keuangan...');
      const jobs = [];
      if (window.DCCompany && typeof window.DCCompany.refresh === 'function') jobs.push(window.DCCompany.refresh());
      if (window.DCPayroll && typeof window.DCPayroll.refresh === 'function') jobs.push(window.DCPayroll.refresh());
      jobs.push(refreshPaket(), refreshPromo());
      await Promise.allSettled(jobs);
      await init(); refreshCo(); return redraw();
    }
    if (act === 'reset-promo') {
      if (pmServer) {
        try { await refreshPromo(); drawPromo(); toast('Data promo dimuat ulang dari server.'); }
        catch (err) { toast('Gagal memuat promo: ' + err.message, 'error'); }
        return;
      }
      if (await window.dcConfirm({ title: 'Reset data promo contoh?', message: 'Semua perubahan promo dikembalikan ke data contoh awal.', confirmText: 'Ya, reset', cancelText: 'Batal', tone: 'warning' })) { PM = seedPromo(); savePm(); drawPromo(); toast('Data promo direset.'); }
      return;
    }
    if (act === 'reset-demo') { if (await window.dcConfirm({ title: 'Reset status contoh?', message: 'Semua hasil verifikasi dan penolakan dikembalikan ke data contoh awal.', confirmText: 'Ya, reset', cancelText: 'Batal', tone: 'warning' })) { OV = {}; saveOv(); resolveDemo(); refreshCo(); drawBayar(); toast('Status contoh direset.'); } return; }
    if (act === 'reset') { Object.assign(S, { q: '', status: '', jenjang: '', path: '', from: '', to: '', page: 1 }); return drawSiswa(); }
    if (act === 'export-trx') { const r = filtered(); if (!r.length) return toast('Tidak ada data untuk diexport.', 'error'); download('transaksi-siswa-' + iso(today()) + '.csv', csv(r, TRX_COLS)); return toast('Export CSV: ' + r.length + ' transaksi' + (demoMode ? ' (data contoh)' : '') + '.'); }
    if (act === 'export-overview') { const r = $('#view-finance')._rows || []; if (!r.length) return toast('Tidak ada transaksi pada periode ini.', 'error'); download('ringkasan-finance-' + iso(today()) + '.csv', csv(r, TRX_COLS)); toast('Export CSV: ' + r.length + ' transaksi' + (demoMode ? ' (data contoh)' : '') + '.'); }
    if (act === 'export-inv') { const r = invFiltered(); if (!r.length) return toast('Tidak ada data untuk diexport.', 'error'); download('invoice-' + iso(today()) + '.csv', csv(r, [['No. Invoice', (v) => v.no], ['Ref. Transaksi', (v) => v.trx.id], ['Nama Siswa', (v) => v.trx.siswa.nama], ['Learning Path', (v) => v.trx.jalur], ['Terbit', (v) => v.terbit], ['Jatuh Tempo', (v) => v.due], ['Total', (v) => v.trx.total], ['Sisa Tagihan', (v) => v.sisa], ['Status', (v) => INV[v.k][0]]])); return toast('Export CSV: ' + r.length + ' invoice' + (demoMode ? ' (data contoh)' : '') + '.'); }
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('[data-fin-expform]');
    if (!f) return;
    e.preventDefault();
    saveExpense(f);
  });
  document.addEventListener('input', (e) => {
    const f = e.target.closest('[data-fin-f="q"]'); if (f) { S.q = f.value; S.page = 1; drawTable(); }
    const b = e.target.closest('[data-fin-b="q"]'); if (b) { B.q = b.value; B.page = 1; drawPay(); }
    const iq = e.target.closest('[data-fin-i="q"]'); if (iq) { I.q = iq.value; I.page = 1; drawInv(); }
    const pq = e.target.closest('[data-fin-p="q"]'); if (pq) { P2.q = pq.value; drawPkBody(); }
    const mq = e.target.closest('[data-fin-pm="q"]'); if (mq) { PMF.q = mq.value; drawPromo(); }
  });
  document.addEventListener('change', (e) => {
    const f = e.target.closest('[data-fin-f]'); if (f && f.dataset.finF !== 'q') { S[f.dataset.finF] = f.value; S.page = 1; drawTable(); }
    const bs = e.target.closest('[data-fin-b="status"]'); if (bs) { B.status = bs.value; B.page = 1; drawPay(); }
    const is = e.target.closest('[data-fin-i="status"]'); if (is) { I.status = is.value; I.page = 1; drawInv(); }
    const pj = e.target.closest('[data-fin-p="jenjang"]'); if (pj) { P2.jenjang = pj.value; drawPkBody(); }
    const ms = e.target.closest('[data-fin-pm="status"]'); if (ms) { PMF.status = ms.value; drawPromo(); }
    const d = e.target.closest('[data-fin-date]'); if (d) { P[d.dataset.finDate] = d.value; drawOverview(); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeDetail(); closeExpense(); } });
  window.addEventListener('dc:view', (e) => {
    activeView = e.detail;
    syncGroup(e.detail);
    if (e.detail === 'finance') init().then(() => { refreshCo(); drawOverview(); });
    else if (e.detail === 'finance-siswa') init().then(drawSiswa);
    else if (e.detail === 'finance-bayar') init().then(drawBayar);
    else if (e.detail === 'finance-invoice') init().then(drawInvoice);
    else if (e.detail === 'finance-paket') init().then(drawPaket);
    else if (e.detail === 'finance-promo') init().then(drawPromo);
  });
})();
