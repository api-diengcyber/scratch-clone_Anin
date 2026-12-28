/* Modul & Kurikulum: CRUD Jalur Belajar + Materi, tampilan kartu bergaya baru.
   Data disimpan di backend lewat /api/admin/curriculum. Seed awal hanya dipakai
   saat server belum punya dokumen kurikulum. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // `teks` di antara backtick tampil sebagai <code>
  const fmt = (v) => esc(v).replace(/`([^`]+)`/g, '<code class="mc-code">$1</code>');
  const hex = (w) => (/^#[0-9a-f]{6}$/i.test(w) ? w : '#3d8bf5');
  const slugify = (v) => v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'jalur';

  // ---------- KONSTANTA TAMPILAN ----------
  const BUILTIN_JENJANG = ['SD', 'SMP', 'SMK'];
  const CUSTOM_JENJANG_KEY = 'dc_kurikulum_jenjang_v1';
  const CUSTOM_CUR_ITEMS_KEY = 'dc_kurikulum_custom_items_v1';
  const JENJANG = {
    SD:  { urut: 1, label: 'SD (Blockly & Scratch)', dot: '#f59e0b' },
    SMP: { urut: 2, label: 'SMP (Python & Web)', dot: '#0ea5e9' },
    SMK: { urut: 3, label: 'SMA / SMK (Fullstack)', dot: '#6366f1' },
  };
  const DELETED_BUILTIN_JENJANG = new Set();
  (function loadCustomJenjangs() {
    try {
      const saved = JSON.parse(localStorage.getItem(CUSTOM_JENJANG_KEY) || '{}');
      Object.entries(saved).forEach(([k, v]) => {
        if (!k || !v) return;
        if (v._deleted) {
          DELETED_BUILTIN_JENJANG.add(k);
          delete JENJANG[k];
        } else if (v.label) {
          JENJANG[k] = {
            urut: Number(v.urut) || (JENJANG[k]?.urut || 10),
            label: String(v.label),
            dot: String(v.dot || JENJANG[k]?.dot || '#0052FF'),
            custom: !BUILTIN_JENJANG.includes(k)
          };
        }
      });
    } catch (_) {}
  })();
  function saveCustomJenjangs() {
    try {
      const out = {};
      Object.entries(JENJANG).forEach(([k, v]) => { out[k] = v; });
      DELETED_BUILTIN_JENJANG.forEach((k) => { out[k] = { _deleted: true }; });
      localStorage.setItem(CUSTOM_JENJANG_KEY, JSON.stringify(out));
    } catch (_) {}
  }
  function loadCustomCurItems() {
    try { return JSON.parse(localStorage.getItem(CUSTOM_CUR_ITEMS_KEY) || '{"tahap":[],"jalur":[]}'); }
    catch (_) { return { tahap: [], jalur: [] }; }
  }
  function saveCustomCurItems(tahapListData, jalurList) {
    try {
      const customTahap = (tahapListData || []).filter((t) => !BUILTIN_JENJANG.includes(t.jenjang));
      const customJalur = (jalurList || []).filter((j) => !BUILTIN_JENJANG.includes(j.jenjang));
      localStorage.setItem(CUSTOM_CUR_ITEMS_KEY, JSON.stringify({ tahap: customTahap, jalur: customJalur }));
    } catch (_) {}
  }
  function fillJenjangSelects() {
    const opts = Object.entries(JENJANG)
      .sort((a, b) => a[1].urut - b[1].urut)
      .map(([k, v]) => `<option value="${esc(k)}">${esc(v.label)}</option>`)
      .join('');
    ['#jalurForm select[name="jenjang"]', '#tahapForm select[name="jenjang"]'].forEach((sel) => {
      const el = $(sel);
      if (!el) return;
      const prev = el.value;
      el.innerHTML = opts;
      if (prev && JENJANG[prev]) el.value = prev;
    });
  }
  const TAHAP_PALET = ['#0ea5e9', '#0052FF', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#6366f1', '#ef4444', '#84cc16'];
  const TAHAP_WARNA = new Proxy({}, { get: (_, t) => TAHAP_PALET[(((Number(t) || 1) - 1) % TAHAP_PALET.length + TAHAP_PALET.length) % TAHAP_PALET.length] });
  // Judul & ikon tiap tahap (header grup: "SMP • TAHAP 1  Python Start")
  const TAHAP_INFO = {
    'SD|1': { nama: 'Basic', ikon: 'fa-solid fa-seedling', warna: '#f59e0b' },
    'SD|2': { nama: 'Explore', ikon: 'fa-solid fa-compass', warna: '#0ea5e9' },
    'SMP|1': { nama: 'Python Start', ikon: 'fa-brands fa-python', warna: '#2563eb' },
    'SMP|2': { nama: 'AI & Creative Tech', ikon: 'fa-solid fa-robot', warna: '#8f6bff' },
    'SMP|3': { nama: 'Game Dev 3D Lanjutan', ikon: 'fa-solid fa-cube', warna: '#f97316' },
    'SMK|1': { nama: 'Python Lanjutan & Algoritma', ikon: 'fa-brands fa-python', warna: '#0f9b8e', meta: 'Usia 15–18 tahun · 36 Pertemuan · 90 Menit/Sesi' },
    'SMK|2': { nama: 'Web Development Advanced', ikon: 'fa-brands fa-html5', warna: '#e11d48', meta: 'Usia 15–18 tahun · 36 Pertemuan · 90 Menit/Sesi' },
    'SMK|3': { nama: 'Data & AI Terapan', ikon: 'fa-solid fa-brain', warna: '#7c3aed', meta: 'Usia 15–18 tahun · 36 Pertemuan · 90 Menit/Sesi' },
  };
  const IKON_DEFAULT = 'fa-solid fa-cube';

  // ---------- LENCANA (disamakan dengan portal siswa: kurikulum/data/*.js) ----------
  // Di portal siswa: SD = satu lencana per jalur (hadiah Project Akhir), SMP & SMA/SMK = satu lencana per tahap/track.
  // Lencana didapat kalau SEMUA task selesai DAN Project Akhir / Capstone selesai (lihat laporan/laporan.html).
  const LENCANA_USER = {
    jalur: {
      'SD|Animasi Sederhana': '?? Lencana Animator', 'SD|Seni dari Komputer': '?? Lencana Seniman Digital',
      'SD|Memahat Tanah Liat': '?? Lencana Pemahat Cilik', 'SD|Mendesain Rumah': '?? Lencana Arsitek Cilik',
      'SD|Animasi ala Peppa Pig': '?? Lencana Sutradara Cilik', 'SD|Game Development': '?? Lencana Game Developer',
      'SD|3D & Roblox': '?? Lencana Pembangun 3D', 'SD|Website Development': '?? Lencana Web Developer',
    },
    tahap: {
      'SMP|Python Start': '?? Lencana Programmer Python', 'SMP|AI & Creative Tech': '?? Lencana Kreator AI',
      'SMP|Game Dev 3D Lanjutan': '?? Lencana Game Developer 3D',
      'SMK|Python Lanjutan & Algoritma': '?? Lencana Master Algoritma', 'SMK|Web Development Advanced': '?? Lencana Web Developer Pro',
      'SMK|Data & AI Terapan': '?? Lencana Data & AI Explorer',
    },
  };
  // Cadangan menurut nomor tahap (portal siswa): dipakai kalau nama tahap di server berbeda/belum diganti.
  const LENCANA_NO = {
    'SMP|1': '?? Lencana Programmer Python', 'SMP|2': '?? Lencana Kreator AI', 'SMP|3': '?? Lencana Game Developer 3D',
    'SMK|1': '?? Lencana Master Algoritma', 'SMK|2': '?? Lencana Web Developer Pro', 'SMK|3': '?? Lencana Data & AI Explorer',
  };
  // Isi lencana yang masih kosong dengan data portal siswa (hanya di memori, baru tersimpan bila admin menyimpan).
  function fillLencana(d) {
    (d.jalur || []).forEach((j) => { if (!String(j.lencana || '').trim() && j.jenjang === 'SD') j.lencana = LENCANA_USER.jalur['SD|' + j.nama] || ''; });
    (d.tahap || []).forEach((t) => { if (!String(t.lencana || '').trim()) t.lencana = LENCANA_USER.tahap[t.jenjang + '|' + t.nama] || LENCANA_NO[t.jenjang + '|' + Number(t.no)] || ''; });
    return d;
  }
  window.DCLencana = { fill: fillLencana, byNo: (jn, no) => LENCANA_NO[jn + '|' + Number(no)] || '' };

  // ---------- DATA LAYER ----------
  // mk(jenjang, tahap, nama, warna, ikon, ringkas, {tags, lab, durasi, siswa, capstone, proyek, lencana, meta, materi})
  const mk = (jenjang, tahap, nama, warna, ikon, ringkas = '', x = {}) => ({
    id: slugify(jenjang + ' ' + nama), jenjang, tahap, nama, warna, ikon, ringkas,
    tags: [], lab: 0, durasi: '', siswa: null, capstone: false,
    lencana: '', meta: '', proyek: '', materi: [], ...x,
  });
  const lab = (judul, tipe, durasi, tes = false) => ({ id: slugify(judul), judul, tipe, durasi, tes });

  const SEED = [
    // ===== SD =====
    mk('SD', 1, 'Animasi Sederhana', '#f59e0b', 'fa-solid fa-film'),
    mk('SD', 1, 'Seni dari Komputer', '#f59e0b', 'fa-solid fa-palette'),
    mk('SD', 1, 'Memahat Tanah Liat', '#f59e0b', 'fa-solid fa-hands'),
    mk('SD', 1, 'Mendesain Rumah', '#f59e0b', 'fa-solid fa-house'),
    mk('SD', 1, 'Animasi ala Peppa Pig', '#f59e0b', 'fa-solid fa-tv'),
    // 3 Learning Path di tahap 2: Game Development, 3D & Roblox, Website Development (masing-masing 6 modul di dalamnya)
    mk('SD', 2, 'Game Development', '#7c3aed', 'fa-solid fa-gamepad',
      'Jalur 2D Game Development: dari karakter berjalan, kontrol, skor, animasi, arcade sampai Final Project.',
      { lab: 6, proyek: 'Game 2D Lengkap', materi: [
        lab('Dasar Membuat Game', 'Block Editor · 5 Task + Project', '60 Mnt'),
        lab('Kontrol & Aksi Pemain', 'Block Editor · 5 Task + Project', '60 Mnt'),
        lab('Skor, Nyawa & Level', 'Block Editor · 5 Task + Project', '60 Mnt'),
        lab('Animasi & Efek Game', 'Block Editor · 5 Task + Project', '60 Mnt'),
        lab('Game Arcade Lengkap', 'Block Editor · 5 Task + Project', '60 Mnt'),
        lab('Final Project Game Dev', 'Ujian Final Project', '90 Mnt', true),
      ] }),
    mk('SD', 2, '3D & Roblox', '#c026d3', 'fa-solid fa-cube',
      'Jalur 3D: membangun benda, arsitektur, obby, arena, dan dunia interaktif sampai Final Project.',
      { lab: 6, proyek: 'Dunia 3D Utuh', materi: [
        lab('Dasar Dunia 3D', 'Editor 3D · 8 Task + Project', '60 Mnt'),
        lab('Arsitektur & Bangunan 3D', 'Editor 3D · 5 Task + Project', '60 Mnt'),
        lab('Fisika & Obby 3D', 'Editor 3D · 5 Task + Project', '60 Mnt'),
        lab('Arena & Lingkungan 3D', 'Editor 3D · 5 Task + Project', '60 Mnt'),
        lab('Dunia Interaktif 3D', 'Editor 3D · 5 Task + Project', '60 Mnt'),
        lab('Final Project 3D & Roblox', 'Ujian Final Project', '90 Mnt', true),
      ] }),
    mk('SD', 2, 'Website Development', '#437f08', 'fa-solid fa-globe',
      'Jalur Website Development: HTML, CSS, layout, komponen, portofolio mini sampai Final Project.',
      { lab: 6, proyek: 'Website Lengkap', materi: [
        lab('Dasar HTML & Halaman Web', 'Text Editor · 5 Task + Project', '60 Mnt'),
        lab('Styling dengan CSS', 'Text Editor · 5 Task + Project', '60 Mnt'),
        lab('Layout & Navigasi Web', 'Text Editor · 5 Task + Project', '60 Mnt'),
        lab('Komponen & Konten Web', 'Text Editor · 5 Task + Project', '60 Mnt'),
        lab('Website Portofolio Mini', 'Text Editor · 5 Task + Project', '60 Mnt'),
        lab('Final Project Website', 'Ujian Final Project', '90 Mnt', true),
      ] }),

    // ===== SMP · Tahap 1 — Python Start =====
    mk('SMP', 1, 'Dasar Python & Variabel', '#2563eb', 'fa-brands fa-python',
      'Sintaks `print()` pertama, manajemen variabel memori, tipe data primitif, dan interaktivitas `input()`.',
      { tags: ['Syntax', 'Variables', 'Data Types'], lab: 8, durasi: '3.5 Jam', siswa: 420,
        meta: '36 Pertemuan · 90 Menit/Sesi' }),
    mk('SMP', 1, 'Struktur Kontrol', '#2563eb', 'fa-solid fa-code-branch',
      'Logika percabangan kompleks `if/elif/else`, operator boolean, serta looping `for` dan `while`.',
      { tags: ['If-Else', 'Loops', 'Logic Flow'], lab: 8, durasi: '4.0 Jam', siswa: 388 }),
    mk('SMP', 1, 'Fungsi & Modul Math', '#2563eb', 'fa-solid fa-calculator',
      'Modularitas kode dengan keyword `def`, parameter passing, nilai return, serta modul math standar.',
      { tags: ['Functions', 'Return Value', 'Modul Math'], lab: 8, durasi: '3.8 Jam', siswa: 352 }),
    mk('SMP', 1, 'OOP: Kelas & Inheritance', '#2563eb', 'fa-solid fa-shapes',
      'Dasar pemrograman berorientasi objek: kelas, instansiasi object, konstruktor `__init__`, dan pewarisan sifat.',
      { tags: ['Class', 'Object', 'Inheritance'], lab: 8, durasi: '4.5 Jam', siswa: 290 }),
    mk('SMP', 1, 'Game 2D Python', '#2563eb', 'fa-solid fa-gamepad',
      'Membangun game arcade 2D dari awal: game loop, deteksi tabrakan (collision), sprite animasi, dan sound effect.',
      { tags: ['Game Loop', 'Pygame', 'Collision'], lab: 8, durasi: '5.0 Jam', siswa: 275, proyek: 'Game 2D buatan sendiri' }),
    mk('SMP', 1, 'Hackathon Finale', '#2563eb', 'fa-solid fa-trophy',
      'Proyek tim penutup Tahap 1: tantangan coding nyata secara kolaboratif dengan Git dan presentasi kode.',
      { tags: ['Teamwork', 'Portfolio', 'Review'], capstone: true, durasi: '6.0 Jam', siswa: 260, proyek: 'Karya tim' }),

    // ===== SMP · Tahap 2 — AI & Creative Tech (sama dengan portal siswa) =====
    mk('SMP', 2, 'Prompt Engineering', '#8f6bff', 'fa-solid fa-comments', 'Menulis prompt yang jelas dan terarah.'),
    mk('SMP', 2, 'Web HTML/CSS via AI', '#8f6bff', 'fa-brands fa-html5', 'Dasar HTML/CSS dan memeriksa kode AI.'),
    mk('SMP', 2, '14 Tools AI', '#8f6bff', 'fa-solid fa-toolbox', 'Audio, video, dan gambar dengan AI.'),
    mk('SMP', 2, 'Aset Gambar, Audio & Video', '#8f6bff', 'fa-solid fa-photo-film', 'Membuat paket aset kreatif.'),
    mk('SMP', 2, 'Game & Storytelling', '#8f6bff', 'fa-solid fa-book-open', 'Board game dan cerita bercabang.'),
    mk('SMP', 2, 'Portofolio Web', '#8f6bff', 'fa-solid fa-globe', 'Website portofolio online.', { capstone: true, proyek: 'Portofolio website online' }),

    // ===== SMP · Tahap 3 — Game Dev 3D Lanjutan =====
    mk('SMP', 3, 'World Building & Transformasi', '#f97316', 'fa-solid fa-earth-asia', 'Membangun dunia 3D dan memindah/memutar objek.'),
    mk('SMP', 3, 'Kontrol Karakter', '#f97316', 'fa-solid fa-person-running', 'Menggerakkan karakter dengan keyboard dan mouse.'),
    mk('SMP', 3, 'Fisika & Raycast', '#f97316', 'fa-solid fa-atom', 'Gravitasi, tabrakan, dan raycast.'),
    mk('SMP', 3, 'Game Loop, Audio & AI Musuh', '#f97316', 'fa-solid fa-volume-high', 'Alur game, suara, dan musuh yang bergerak sendiri.'),
    mk('SMP', 3, 'Optimasi Performa', '#f97316', 'fa-solid fa-gauge-high', 'Membuat game 3D tetap lancar.'),
    mk('SMP', 3, '3D Game Showcase', '#f97316', 'fa-solid fa-trophy', 'Pameran game 3D akhir tahap.', { capstone: true, proyek: 'Game 3D showcase' }),

    // ===== SMA/SMK (usia 15-18) · Tahap 1 — Python Lanjutan & Algoritma =====
    mk('SMK', 1, 'Struktur Data: List, Dict & Set', '#0f9b8e', 'fa-solid fa-box', 'List, tuple, dict, set, dan kapan memakainya.'),
    mk('SMK', 1, 'Algoritma Pencarian & Pengurutan', '#0f9b8e', 'fa-solid fa-magnifying-glass', 'Linear search, binary search, bubble sort.'),
    mk('SMK', 1, 'Fungsi Lanjut & Rekursi', '#0f9b8e', 'fa-solid fa-repeat', 'Parameter default, lambda, comprehension, rekursi.'),
    mk('SMK', 1, 'File, JSON & Penanganan Error', '#0f9b8e', 'fa-solid fa-floppy-disk', 'Membaca dan menulis file, JSON, try/except.'),
    mk('SMK', 1, 'OOP Lanjutan', '#0f9b8e', 'fa-solid fa-cubes', 'Enkapsulasi, polimorfisme, method khusus.'),
    mk('SMK', 1, 'Capstone: Aplikasi Python', '#0f9b8e', 'fa-solid fa-trophy', 'Aplikasi lengkap dari rencana sampai presentasi.', { capstone: true }),
    // ===== SMA/SMK · Tahap 2 — Web Development Advanced =====
    mk('SMK', 2, 'HTML Semantik & Layout CSS', '#e11d48', 'fa-solid fa-compass', 'Header, main, section, flexbox, grid.'),
    mk('SMK', 2, 'Responsif & Aksesibilitas', '#e11d48', 'fa-solid fa-mobile-screen-button', 'Media query, ukuran relatif, web untuk semua orang.'),
    mk('SMK', 2, 'JavaScript Dasar & DOM', '#e11d48', 'fa-solid fa-bolt', 'Variabel, fungsi, mengubah halaman lewat kode.'),
    mk('SMK', 2, 'JavaScript Interaktif & Data', '#e11d48', 'fa-solid fa-note-sticky', 'Event, array, localStorage, dan data JSON.'),
    mk('SMK', 2, 'Web App Mini & Kerapian Kode', '#e11d48', 'fa-solid fa-puzzle-piece', 'Menyatukan HTML, CSS, JS jadi aplikasi yang rapi.'),
    mk('SMK', 2, 'Capstone: Aplikasi Web', '#e11d48', 'fa-solid fa-rocket', 'Aplikasi web interaktif dari rancangan sampai demo.', { capstone: true }),
    // ===== SMA/SMK · Tahap 3 — Data & AI Terapan =====
    mk('SMK', 3, 'Berpikir dengan Data', '#7c3aed', 'fa-solid fa-magnifying-glass-chart', 'Mengumpulkan, merapikan, dan membaca data.'),
    mk('SMK', 3, 'Statistik Dasar dengan Python', '#7c3aed', 'fa-solid fa-chart-line', 'Rata-rata, median, modus, dan sebaran.'),
    mk('SMK', 3, 'Visualisasi & Bercerita dengan Data', '#7c3aed', 'fa-solid fa-chart-pie', 'Memilih grafik yang tepat dan menceritakannya.'),
    mk('SMK', 3, 'Konsep Machine Learning', '#7c3aed', 'fa-solid fa-robot', 'Klasifikasi, data latih, data uji, akurasi.'),
    mk('SMK', 3, 'AI Bertanggung Jawab', '#7c3aed', 'fa-solid fa-scale-balanced', 'Bias, privasi, hoaks, dan etika.'),
    mk('SMK', 3, 'Capstone: Proyek Data & AI', '#7c3aed', 'fa-solid fa-graduation-cap', 'Proyek dari pertanyaan sampai kesimpulan.', { capstone: true }),
  ];

  const seedTahap = () => fillLencana({ tahap: Object.entries(TAHAP_INFO).map(([k, v]) => {
    const [jenjang, no] = k.split('|');
    return { jenjang, no: Number(no), nama: v.nama, ikon: v.ikon || IKON_DEFAULT, warna: v.warna || TAHAP_WARNA[no], meta: v.meta || '', lencana: '' };
  }) }).tahap;
  const seedJalur = () => fillLencana({ jalur: structuredClone(SEED) }).jalur;

  const doc = { exists: false, version: 0, tahap: [], jalur: [], loaded: false };
  let loadPromise = null;
  let saveChain = Promise.resolve(true);

  const TASKS_CACHE_KEY = 'dc_kurikulum_tasks_v1';
  function loadTasksCache() {
    try { return JSON.parse(localStorage.getItem(TASKS_CACHE_KEY) || '{}') || {}; } catch (_) { return {}; }
  }
  function saveTasksCache(list) {
    try {
      const map = loadTasksCache();
      (list || []).forEach((j) => { if (Array.isArray(j.tasks)) map[j.id] = j.tasks; });
      localStorage.setItem(TASKS_CACHE_KEY, JSON.stringify(map));
    } catch (_) {}
  }

  function findUserNode(j) {
    if (!j) return null;
    const norm = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
    const ALIAS = { 'game 2d python': 'game 2d' };
    const rawName = norm(j.nama);
    const targetName = ALIAS[rawName] || rawName;
    if (j.jenjang === 'SD') {
      const jd = window.LP_DATA;
      if (!jd || !Array.isArray(jd.tahap)) return null;
      for (const th of jd.tahap) {
        for (const pb of (th.pembelajaran || [])) {
          if (norm(pb.judul) === targetName) return { kind: 'sd', data: pb, tahap: th, root: jd };
        }
      }
      return null;
    }
    const list = j.jenjang === 'SMP' ? window.LP_SMP : (j.jenjang === 'SMK' ? window.LP_SMAK : null);
    if (!Array.isArray(list)) return null;
    for (const st of list) {
      for (const nd of (st.nodes || [])) {
        if (norm(nd.title) === targetName) return { kind: 'node', data: nd, stage: st };
      }
    }
    return null;
  }

  function seedTasksFromUserData(j) {
    const found = findUserNode(j);
    if (!found) return [];
    if (found.kind === 'sd') {
      const pb = found.data;
      const jd = found.root;
      const th = found.tahap;
      const labels = Array.isArray(jd.LABEL) ? jd.LABEL : ['Kenalan', 'Mencoba', 'Berkreasi', 'Mengembangkan', 'Menggabungkan'];
      const pbs = (pb.jalur && th && Array.isArray(th.pembelajaran))
        ? [pb].concat(th.pembelajaran.filter((x) => x && x.induk === pb.id && !x.isFinal))
        : [pb];
      const list = [];
      pbs.forEach((sub) => {
        (sub.tasks || []).forEach((t, idx) => {
          const tid = `${sub.id}-t${idx + 1}`;
          const defaultGoals = BUILTIN_TASK_GOALS[tid]
            ? BUILTIN_TASK_GOALS[tid]
            : (Array.isArray(t.steps) && t.steps.length && (sub.id === 'r1' || sub.id === 'w1' || sub.induk === 'g2' || sub.induk === 'g3')
              ? t.steps.map((text) => ({ text }))
              : [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }]);
          list.push({
            id: tid,
            title: t.title || `Task ${idx + 1}`,
            label: sub.induk ? sub.judul : (t.label || labels[idx] || 'Berkreasi'),
            desc: t.desc || '',
            poin: Number(t.poin) || Number(jd.POIN_TASK) || 10,
            hint: t.hint || '',
            type: t.type || 'interactive',
            goals: Array.isArray(t.goals) ? t.goals : defaultGoals
          });
        });
      });
      return list;
    }
    const nd = found.data;
    return (nd.tasks || []).filter((t) => !(t.project || t.kumpul)).map((t, idx) => ({
      id: `${nd.id}-t${idx + 1}`,
      title: t.judul || `Task ${idx + 1}`,
      label: nd.level || 'Praktik',
      desc: Array.isArray(t.langkah) ? t.langkah.join(' · ') : (nd.deskripsi || ''),
      poin: 10,
      hint: nd.ringkasan || '',
      type: 'interactive',
      goals: Array.isArray(t.langkah) ? t.langkah.map((text) => ({ text })) : []
    }));
  }

  function seedMateriFromUserData(j) {
    const found = findUserNode(j);
    if (!found) return [];
    if (found.kind === 'sd') {
      const pb = found.data;
      const jd = found.root;
      const th = found.tahap;
      const labels = Array.isArray(jd.LABEL) ? jd.LABEL : ['Kenalan', 'Mencoba', 'Berkreasi', 'Mengembangkan', 'Menggabungkan'];
      const pbs = (pb.jalur && th && Array.isArray(th.pembelajaran))
        ? [pb].concat(th.pembelajaran.filter((x) => x && x.induk === pb.id && !x.isFinal))
        : [pb];
      const items = [];
      pbs.forEach((sub) => {
        (sub.tasks || []).forEach((t, idx) => {
          const arr = (v) => (v ? [].concat(v).filter(Boolean) : []);
          const topik = arr(t.materi);
          const hintArr = arr(t.hint).length ? arr(t.hint) : arr(t.steps);
          const suksesArr = arr(t.sukses);
          const listHtml = topik.length
            ? `<ul>${topik.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`
            : '';
          const linkHtml = t.halamanMateri
            ? `<p><a href="${esc(t.halamanMateri)}" target="_blank">Buka Halaman Materi</a></p>`
            : '';
          items.push({
            id: `${sub.id}-m${idx + 1}`,
            judul: t.title || `Materi ${idx + 1}`,
            tipe: t.halamanMateri ? 'Halaman Materi' : 'Video & Slide Interaktif',
            durasi: '15 Mnt',
            tes: false,
            status: 'terbit',
            badge: sub.induk ? sub.judul : (t.label || labels[idx] || 'Materi'),
            subjudul: t.desc || '',
            sourceUrl: t.halamanMateri || `/SD/materi/sd.html?task=${sub.id}-t${idx + 1}`,
            sdSlide: t.halamanMateri ? null : {
              title: t.title || `Materi ${idx + 1}`,
              emoji: sub.emoji || pb.emoji || '??',
              desc: t.desc || '',
              materi: topik,
              hint: hintArr,
              sukses: suksesArr
            },
            html: `<p>${esc(t.desc || '')}</p>${listHtml}${linkHtml}`
          });
        });
      });
      return items;
    }
    const nd = found.data;
    const teoriHtml = Array.isArray(nd.teori) && nd.teori.length
      ? `<ul>${nd.teori.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`
      : '';
    const materiTags = Array.isArray(nd.materi) && nd.materi.length
      ? `<p><b>Topik:</b> ${esc(nd.materi.join(', '))}</p>`
      : '';
    return (nd.tasks || []).filter((t) => !(t.project || t.kumpul)).map((t, idx) => {
      const steps = Array.isArray(t.langkah) ? t.langkah : [];
      const stepsHtml = steps.length ? `<ol>${steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` : '';
      return {
        id: `${nd.id}-m${idx + 1}`,
        judul: t.judul || `Materi ${idx + 1}`,
        tipe: nd.level || 'Praktik',
        durasi: nd.pertemuan ? `Pertemuan ${nd.pertemuan}` : '20 Mnt',
        tes: false,
        status: 'terbit',
        badge: nd.level || 'Materi',
        subjudul: nd.ringkasan || nd.deskripsi || '',
        sourceUrl: t.halamanMateri || '',
        html: `<p>${esc(nd.ringkasan || nd.deskripsi || '')}</p>${teoriHtml}${materiTags}${stepsHtml}`
      };
    });
  }

  function client() {
    if (!window.DCAdminApi) throw new Error('Klien API Admin belum dimuat.');
    return window.DCAdminApi;
  }
  function setDocument(data) {
    const curriculum = data.curriculum || data;
    doc.exists = Boolean(data.exists);
    doc.version = Number(data.version) || 0;
    doc.tahap = Array.isArray(curriculum.tahap) ? curriculum.tahap : [];
    const customItems = loadCustomCurItems();
    if (Array.isArray(customItems.tahap)) {
      customItems.tahap.forEach((ct) => {
        if (ct && !BUILTIN_JENJANG.includes(ct.jenjang) && !doc.tahap.some((t) => t.jenjang === ct.jenjang && Number(t.no) === Number(ct.no))) {
          doc.tahap.push(ct);
        }
      });
    }
    const cachedTasks = loadTasksCache();
    const rawJalur = Array.isArray(curriculum.jalur) ? curriculum.jalur : [];
    if (Array.isArray(customItems.jalur)) {
      customItems.jalur.forEach((cj) => {
        if (cj && !BUILTIN_JENJANG.includes(cj.jenjang) && !rawJalur.some((j) => j.id === cj.id)) {
          rawJalur.push(cj);
        }
      });
    }
    const isProjItem = (x) => !!(x && (x.type === 'project' || x.project || x.kumpul || /-m?-?project$/i.test(String(x.id || '')) || /^project\s*akhir$/i.test(String(x.tipe || x.label || x.badge || '').trim())));
    let needsSeedSave = false;
    doc.jalur = rawJalur.map((j) => {
      const hasServerTasks = Array.isArray(j.tasks) && j.tasks.length > 0;
      const hasCacheTasks = Array.isArray(cachedTasks[j.id]) && cachedTasks[j.id].length > 0;
      const isLegacyDummy = Array.isArray(j.materi) && j.materi.length === 4 && j.materi[0]?.judul === 'Pengenalan Lingkungan Coding';
      const allEmptyHtml = Array.isArray(j.materi) && j.materi.length > 0 && j.materi.every((m) => !String(m.html || '').trim());
      const hasServerMateri = Array.isArray(j.materi) && j.materi.length > 0 && !isLegacyDummy && !allEmptyHtml;
      const webSeed = (window.DCSmpWebSeed && window.DCSmpWebSeed[j.id]) || null;
      const isOldWebStub = webSeed && Array.isArray(j.materi) && j.materi.length > 0 && j.materi.every((m) => !String(m.html || '').includes('Konsep Dasar'));
      if (webSeed && ((!hasServerMateri && !hasServerTasks) || isOldWebStub)) {
        needsSeedSave = true;
        return {
          ...j,
          materi: webSeed.materi.map((m) => ({ ...m })).filter((m) => !isProjItem(m)),
          tasks: (hasServerTasks ? j.tasks : webSeed.tasks.map((t) => ({ ...t }))).filter((t) => !isProjItem(t))
        };
      }
      const seededMateri = seedMateriFromUserData(j);
      const seededTasks = seedTasksFromUserData(j);
      const isSd2Pkg = j.jenjang === 'SD' && Number(j.tahap) === 2 && seededTasks.length > 8;
      let materiList = hasServerMateri ? j.materi : seededMateri;
      if (isSd2Pkg && seededMateri.length > (materiList || []).length) {
        const haveM = new Set((materiList || []).filter((m) => m && m.html).map((m) => m.id));
        const baseM = (materiList || []).filter((m) => m && m.html);
        materiList = baseM.concat(seededMateri.filter((m) => !haveM.has(m.id)));
        needsSeedSave = true;
      }
      if (hasServerMateri && seededMateri.length) {
        const byId = new Map(seededMateri.map((sm) => [sm.id, sm]));
        materiList = (materiList || []).map((m) => {
          const sm = byId.get(m.id);
          if (sm && sm.sourceUrl && !m.sourceUrl && !String(m.html || '').includes('section-title')) {
            return { ...m, sourceUrl: sm.sourceUrl };
          }
          return m;
        });
      }
      let taskList = hasServerTasks ? j.tasks : (hasCacheTasks ? cachedTasks[j.id] : seededTasks);
      if (isSd2Pkg && seededTasks.length > (taskList || []).length) {
        const haveT = new Set((taskList || []).map((t) => t.id));
        taskList = (taskList || []).concat(seededTasks.filter((t) => !haveT.has(t.id)));
        needsSeedSave = true;
      }
      return {
        ...j,
        materi: (materiList || []).filter((m) => !isProjItem(m)),
        tasks: (taskList || []).filter((t) => !isProjItem(t))
      };
    });
    fillLencana(doc);
    doc.loaded = true;
    doc.needsSeedSave = needsSeedSave;
    if (doc.exists) {
      try {
        window.dispatchEvent(new CustomEvent('dc:curriculum-updated', {
          detail: { version: doc.version, paths: doc.jalur.length }
        }));
      } catch (_) {}
    }
    return doc;
  }
  async function loadDocument() {
    if (doc.loaded) return doc;
    if (loadPromise) return loadPromise;
    loadPromise = (async () => {
      try {
        const res = await client().curriculum();
        if (res.exists) return setDocument(res);
        // Server belum punya dokumen: unggah seed sekali agar semua admin
        // berikutnya melihat data yang sama.
        const saved = await client().saveCurriculum({
          version: Number(res.version) || 0,
          tahap: seedTahap(),
          jalur: seedJalur()
        });
        return setDocument(saved);
      } catch (err) {
        if (err.code === 'CURRICULUM_VERSION_CONFLICT') {
          try { return setDocument(await client().curriculum()); } catch (_) {}
        }
        console.error('Gagal memuat kurikulum:', err);
        if (typeof showToast === 'function') showToast(err.message || 'Gagal memuat kurikulum dari server.');
        // Tetap tampilkan seed agar halaman tidak kosong; simpan berikutnya
        // akan mencoba lagi dan melaporkan error bila server tetap gagal.
        return setDocument({ exists: false, version: 0, curriculum: { tahap: seedTahap(), jalur: seedJalur() } });
      } finally {
        loadPromise = null;
      }
    })();
    return loadPromise;
  }
  async function persistDocument(jalurList, tahapListData) {
    saveTasksCache(jalurList);
    saveCustomCurItems(tahapListData, jalurList);
    await loadDocument();
    const serverTahap = structuredClone((tahapListData || []).filter((t) => BUILTIN_JENJANG.includes(t.jenjang)));
    const serverJalur = structuredClone((jalurList || []).filter((j) => BUILTIN_JENJANG.includes(j.jenjang)));
    const run = saveChain.then(async () => {
      try {
        const res = await client().saveCurriculum({
          version: doc.version,
          tahap: serverTahap,
          jalur: serverJalur
        });
        setDocument(res);
        return true;
      } catch (err) {
        const message = err.code === 'CURRICULUM_VERSION_CONFLICT'
          ? 'Kurikulum sudah diubah admin lain. Muat ulang halaman sebelum menyimpan lagi.'
          : (err.message || 'Gagal menyimpan kurikulum.');
        if (typeof showToast === 'function') showToast(message);
        return false;
      }
    });
    saveChain = run.catch(() => false);
    return run;
  }

  const api = {
    async list() { await loadDocument(); return structuredClone(doc.jalur); },
    async listTahap() { await loadDocument(); return structuredClone(doc.tahap); },
    async saveAll(list) {
      await loadDocument();
      return persistDocument(list, doc.tahap);
    },
    async saveTahap(list) {
      await loadDocument();
      return persistDocument(doc.jalur, list);
    },
    async saveDocument(jalurList, tahapListData) {
      await loadDocument();
      return persistDocument(jalurList, tahapListData);
    },
  };

  // ---------- STATE ----------
  let jalur = [];
  let tahapList = [];
  let filter = 'all';
  let query = '';
  let sortBy = 'default';
  let onlyCapstone = false;
  let previewId = '';

  // Status materi: 'terbit' = tersedia di portal siswa, 'draft' = belum diunggah.
  // Materi lama tanpa field status dianggap sudah tersedia (perilaku sebelumnya).
  const isTerbit = (m) => (m.status || 'terbit') === 'terbit';
  const labCount = (j) => Math.max(j.lab || 0, (j.materi || []).length);
  const tahapOf = (j) => j.tahap || 1;
  const tahapKey = (t) => t.jenjang + '|' + t.no;
  const tahapInfo = (jenjang, no) => tahapList.find((t) => t.jenjang === jenjang && t.no === Number(no));
  const nextTahapNo = (jenjang) => Math.max(0, ...tahapList.filter((t) => t.jenjang === jenjang).map((t) => t.no), ...jalur.filter((j) => j.jenjang === jenjang).map(tahapOf)) + 1;

  // ---------- RENDER: STATISTIK, FILTER ----------
  const statPrev = {};
  function animateStats() {
    const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('#kurStats [data-count]').forEach((el) => {
      const key = el.dataset.key, to = Number(el.dataset.count) || 0;
      const from = statPrev[key] === undefined ? 0 : statPrev[key];
      statPrev[key] = to;
      if (calm || from === to) return;
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / 600);
        el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))).toLocaleString('id-ID');
        if (p < 1 && el.isConnected) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  function renderStats() {
    const totalLab = jalur.reduce((n, j) => n + labCount(j), 0);
    const totalSiswa = jalur.reduce((n, j) => n + (j.siswa || 0), 0);
    const capstone = jalur.filter((j) => j.capstone).length;
    const box = (m) => `
      <div data-metric="${m.key}" role="button" tabindex="0" aria-pressed="${m.active}" title="${m.hint}"
        class="group cursor-pointer select-none p-4 rounded-2xl bg-white dark:bg-slate-900 border shadow-card hover:shadow-card-hover hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 ${m.active ? 'border-sky-400 ring-2 ring-sky-500/20 dark:border-sky-500' : 'border-slate-200/90 dark:border-slate-800'} ${m.hover}">
        <div class="flex items-center justify-between mb-1">
          <span class="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider ${m.text} transition-colors">${m.label}</span>
          <div class="w-7 h-7 rounded-lg ${m.tone} flex items-center justify-center text-xs group-hover:scale-110 transition-transform"><i class="${m.icon}"></i></div>
        </div>
        <p class="text-2xl font-extrabold text-slate-900 dark:text-white ${m.text} transition-colors"><span data-key="${m.key}" data-count="${m.value}">${m.value.toLocaleString('id-ID')}</span> <span class="text-xs font-normal text-slate-400">${m.unit}</span></p>
        <div class="mt-1 flex items-center justify-between text-[11px] font-mono">
          <span class="text-slate-500 dark:text-slate-400">${m.note}</span>
          <span class="${m.active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} text-sky-600 dark:text-sky-400 font-bold transition-opacity">${m.active ? 'Aktif ?' : m.hint + ' ?'}</span>
        </div>
      </div>`;
    (document.getElementById('kurStats') || document.createElement('div')).innerHTML =
      box({ key: 'modul', label: 'Total Modul', icon: 'fa-solid fa-cube', tone: 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400', hover: 'hover:border-sky-300 dark:hover:border-sky-500/50', text: 'group-hover:text-sky-600 dark:group-hover:text-sky-400', value: jalur.length, unit: 'Modul', note: `${Object.keys(JENJANG).filter((k) => jalur.some((j) => j.jenjang === k)).length} jenjang`, hint: 'Reset filter', active: false }) +
      box({ key: 'lab', label: 'Total Materi', icon: 'fa-solid fa-code', tone: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400', hover: 'hover:border-indigo-300 dark:hover:border-indigo-500/50', text: 'group-hover:text-indigo-600 dark:group-hover:text-indigo-400', value: totalLab, unit: 'Materi', note: 'Materi & praktik', hint: 'Urutkan', active: sortBy === 'lab' }) +
      box({ key: 'siswa', label: 'Siswa Aktif', icon: 'fa-solid fa-users', tone: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400', hover: 'hover:border-blue-300 dark:hover:border-blue-500/50', text: 'group-hover:text-blue-600 dark:group-hover:text-blue-400', value: totalSiswa, unit: 'Siswa', note: 'Jumlah per modul', hint: 'Urutkan', active: sortBy === 'siswa' });
    $('#kurCount').textContent = `${jalur.length} Modul Aktif`;
    animateStats();
  }

  function renderFilter() {
    const on = 'dc-pill-tab is-active';
    const off = 'dc-pill-tab';
    const items = [['all', 'Semua Jenjang', '']].concat(Object.entries(JENJANG).map(([k, v]) => [k, v.label, v.dot]));
    $('#jalurFilter').innerHTML = items.map(([k, label, dot]) =>
      `<button data-filter="${k}" class="${k === filter ? on : off}">${dot ? `<span class="w-2 h-2 rounded-full" style="background:${k === filter ? '#fff' : dot}"></span>` : ''}${esc(label)}</button>`).join('');
  }

  // ---------- RENDER: KARTU ----------
  function card(j) {
    const c = hex(j.warna);
    const tint = `background:${c}1a;color:${c};border:1px solid ${c}33`;
    const tags = (j.tags || []).length
      ? `<div class="flex flex-wrap gap-1.5 pt-1">${j.tags.map((t) => `<span class="text-[10px] font-mono font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">${esc(t)}</span>`).join('')}</div>` : '';
    const n = labCount(j);
    const metrics = [
      j.capstone ? ['PROYEK', '1 Akhir', ''] : ['MATERI', n ? `${n} Lab` : '—', ''],
      ['DURASI', j.durasi || '—', ''],
      [j.capstone ? 'TIM' : 'SISWA', j.siswa ? `${j.siswa.toLocaleString('id-ID')} ${j.capstone ? 'Tim' : 'Aktif'}` : '—', `style="color:${c}"`],
    ];
    return `
    <div class="module-card group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-card hover:shadow-card-hover transition-all flex flex-col justify-between overflow-hidden" style="--c:${c}">
      <div class="p-5 space-y-3.5">
        <div class="flex items-start justify-between gap-2">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-11 h-11 shrink-0 rounded-xl flex items-center justify-center text-lg shadow-xs" style="${tint}"><i class="${esc(j.ikon || IKON_DEFAULT)}"></i></div>
            <div class="min-w-0">
              <span class="inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded-md" style="${tint}">${esc(j.jenjang)} • ${j.capstone ? 'Capstone' : 'Tahap ' + tahapOf(j)}</span>
              <h3 class="mc-title font-bold text-slate-900 dark:text-white text-base mt-0.5 leading-snug transition-colors">${esc(j.nama)}</h3>
            </div>
          </div>
          <span class="w-2.5 h-2.5 shrink-0 mt-1 rounded-full bg-blue-500 ring-4 ring-blue-50 dark:ring-blue-950/50" title="Aktif di portal siswa"></span>
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">${j.ringkas ? fmt(j.ringkas) : '<em>Belum ada ringkasan.</em>'}</p>
        ${tags}
        <div class="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-center">
          ${metrics.map(([l, v, st]) => `<div class="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50"><span class="text-[10px] text-slate-400 block font-mono">${l}</span><span class="text-xs font-bold ${st ? '' : 'text-slate-800 dark:text-slate-200'}" ${st}>${esc(v)}</span></div>`).join('')}
        </div>
      </div>
      <div class="px-5 py-3.5 bg-slate-50/60 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
        <button data-prev="${esc(j.id)}" class="text-xs font-semibold flex items-center gap-1.5 hover:opacity-80 transition" style="color:${c}">
          <i class="fa-solid fa-eye text-xs"></i><span>Silabus &amp; Materi</span>
        </button>
        <div class="flex items-center gap-1.5">
          <button data-edit="${esc(j.id)}" class="dc-btn dc-btn-sec dc-btn-sm">
            <i class="fa-solid fa-pen text-[11px]"></i><span>Edit</span>
          </button>
          <button data-del="${esc(j.id)}" class="dc-ib dc-ib-danger" title="Hapus modul" aria-label="Hapus ${esc(j.nama)}">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>
    </div>`;
  }

  function sectionHead(jenjang, tahap, rows) {
    const info = tahapInfo(jenjang, tahap);
    const c = (info && info.warna) || TAHAP_WARNA[tahap] || '#0ea5e9';
    const label = jenjang === 'SMK' ? 'SMA/SMK' : jenjang;
    const totalLab = rows.reduce((n, j) => n + labCount(j), 0);
    return `
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 dark:border-slate-800 pb-2.5">
        <div class="flex items-center gap-2.5">
          <span class="px-2.5 py-1 rounded-md font-mono text-[11px] font-bold uppercase tracking-wider" style="background:${c}1f;color:${c}">${esc(label)} • TAHAP ${tahap}</span>
          ${info ? `<h2 class="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono flex items-center gap-2"><i class="${esc(info.ikon || IKON_DEFAULT)}" style="color:${c}"></i>${esc(info.nama)}</h2>` : ''}
        </div>
        <span class="text-xs font-mono text-slate-500 dark:text-slate-400">${rows.length} Modul${totalLab ? ` • ${totalLab} Materi` : ''}${info && info.meta ? ` • ${esc(info.meta)}` : ''}</span>
      </div>`;
  }

  function render() {
    renderTahap();
    renderStats();
    renderFilter();
    const q = query.trim().toLowerCase();
    let rows = jalur.filter((j) => (filter === 'all' || j.jenjang === filter) &&
      (!onlyCapstone || j.capstone) &&
      (!q || [j.nama, j.ringkas, ...(j.tags || [])].join(' ').toLowerCase().includes(q)));

    // kelompokkan per jenjang + tahap (termasuk tahap kosong agar tahap baru langsung terlihat)
    const groups = new Map();
    const combined = rows.slice().sort((x, y) => (JENJANG[x.jenjang]?.urut || 9) - (JENJANG[y.jenjang]?.urut || 9) || tahapOf(x) - tahapOf(y));
    combined.forEach((j) => { const g = j.jenjang + '|' + tahapOf(j); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(j); });
    if (!q && !onlyCapstone) {
      tahapList
        .filter((t) => filter === 'all' || t.jenjang === filter)
        .sort((a, b) => (JENJANG[a.jenjang]?.urut || 9) - (JENJANG[b.jenjang]?.urut || 9) || a.no - b.no)
        .forEach((t) => { const g = t.jenjang + '|' + t.no; if (!groups.has(g)) groups.set(g, []); });
    }
    const orderedKeys = [...groups.keys()].sort((a, b) => {
      const [ja, ta] = a.split('|');
      const [jb, tb] = b.split('|');
      return (JENJANG[ja]?.urut || 9) - (JENJANG[jb]?.urut || 9) || Number(ta) - Number(tb);
    });

    let html = '';
    orderedKeys.forEach((g) => {
      const list = groups.get(g) || [];
      if (sortBy === 'lab') list.sort((a, b) => labCount(b) - labCount(a));
      if (sortBy === 'siswa') list.sort((a, b) => (b.siswa || 0) - (a.siswa || 0));
      const [jenjang, tahap] = g.split('|');
      const body = list.length
        ? `<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">${list.map(card).join('')}</div>`
        : `<div class="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-sm text-slate-500 dark:text-slate-400">Belum ada jalur di tahap ini. <button type="button" data-add-jalur-tahap="${esc(jenjang)}|${esc(tahap)}" class="ml-2 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">+ Tambah Jalur di Tahap ini</button></div>`;
      html += `<section class="space-y-4">${sectionHead(jenjang, Number(tahap), list)}${body}</section>`;
    });
    $('#jalurGrid').innerHTML = html || `<div class="text-center text-sm text-slate-500 py-12">${jalur.length ? 'Tidak ada modul yang cocok.' : 'Belum ada jalur belajar. Klik "Tambah Jalur" untuk membuat.'}</div>`;
    if (previewId && !$('#modalPreview').classList.contains('hidden')) renderPreview();
  }

  // ---------- PRATINJAU SILABUS & LAB ----------
  let prevTab = 'materi';
  function switchPrevTab(tab) {
    prevTab = tab === 'tasks' ? 'tasks' : 'materi';
    const isTask = prevTab === 'tasks';
    $('#prevList')?.classList.toggle('hidden', isTask);
    $('#prevTaskList')?.classList.toggle('hidden', !isTask);
    $('#btnPrevNewMateri')?.classList.toggle('hidden', isTask);
    $('#btnPrevNewTask')?.classList.toggle('hidden', !isTask);
    document.querySelectorAll('#prevTabs [data-prevtab]').forEach((b) => {
      const on = b.dataset.prevtab === prevTab;
      b.classList.toggle('border-blue-600', on);
      b.classList.toggle('text-blue-700', on);
      b.classList.toggle('dark:text-blue-400', on);
      b.classList.toggle('font-bold', on);
      b.classList.toggle('border-transparent', !on);
      b.classList.toggle('text-slate-500', !on);
    });
    renderPreview();
  }

  function renderPreview() {
    const j = jalur.find((x) => x.id === previewId);
    if (!j) return;
    const c = hex(j.warna);
    const badge = $('#prevBadge');
    badge.textContent = `${j.jenjang === 'SMK' ? 'SMA/SMK' : j.jenjang} • ${j.capstone ? 'Capstone' : 'Tahap ' + tahapOf(j)}`;
    badge.style.cssText = `background:${c}1f;color:${c}`;
    $('#prevTitle').textContent = j.nama;
    $('#prevSub').textContent = [j.lencana, j.meta, j.proyek && 'Proyek: ' + j.proyek].filter(Boolean).join(' • ') || 'Ruang KKA Runner Test Aktif';
    const list = j.materi || [];
    const tasks = j.tasks || [];
    if ($('#prevTaskCount')) $('#prevTaskCount').textContent = tasks.length;

    $('#prevList').innerHTML = list.length ? list.map((m, i) => `
      <div draggable="true" data-drag-type="materi" data-drag-jid="${esc(j.id)}" data-drag-idx="${i}" class="group p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between gap-3 cursor-grab active:cursor-grabbing transition-all select-none">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="text-slate-300 dark:text-slate-600 group-hover:text-slate-500 dark:group-hover:text-slate-400 shrink-0" title="Tarik atas/bawah untuk mengubah urutan"><i class="fa-solid fa-grip-vertical text-xs"></i></span>
          <span class="w-6 h-6 shrink-0 rounded-lg font-mono font-bold text-xs flex items-center justify-center" style="background:${c}1f;color:${c}">${i + 1}</span>
          <div class="min-w-0">
            <p class="font-bold text-slate-900 dark:text-white truncate">${esc(m.judul)}</p>
            <span class="text-[11px] text-slate-400 font-mono">${esc([m.tipe, m.durasi].filter(Boolean).join(' • '))}</span>
          </div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
          ${m.tes ? '<span class="text-[10px] font-mono px-2 py-0.5 rounded font-semibold text-amber-600 bg-amber-50 dark:bg-amber-950/40">Mini Test</span>' : ''}
          <span class="text-[10px] font-mono px-2 py-0.5 rounded font-semibold ${isTerbit(m) ? 'text-blue-600 bg-blue-50 dark:bg-blue-950/40' : 'text-slate-500 bg-slate-200/70 dark:text-slate-300 dark:bg-slate-700/60'}">${isTerbit(m) ? 'Tersedia' : 'Draft'}</span>
          <button data-vmat="${esc(j.id)}|${esc(m.id)}" class="dc-ib dc-ib-view" aria-label="Lihat materi ${esc(m.judul)} sebagai siswa" title="Pratinjau tampilan siswa"><i class="fa-solid fa-eye"></i></button>
          <button data-pubmat="${esc(j.id)}|${esc(m.id)}" class="${isTerbit(m) ? 'dc-ib dc-ib-mute' : 'dc-btn dc-btn-ok dc-btn-sm'}" aria-label="${isTerbit(m) ? 'Tarik ke draft' : 'Unggah'} ${esc(m.judul)}" title="${isTerbit(m) ? 'Tarik ke draft (sembunyikan dari siswa)' : 'Unggah agar tersedia untuk siswa'}">${isTerbit(m) ? '<i class="fa-solid fa-eye-slash"></i>' : '<i class="fa-solid fa-cloud-arrow-up mr-1"></i>Unggah'}</button>
          <button data-emat="${esc(j.id)}|${esc(m.id)}" class="dc-ib dc-ib-edit" aria-label="Edit materi ${esc(m.judul)}" title="Edit materi"><i class="fa-solid fa-pen"></i></button>
          <button data-delmat="${esc(j.id)}|${esc(m.id)}" class="dc-ib dc-ib-danger" title="Hapus materi" aria-label="Hapus materi ${esc(m.judul)}"><i class="fa-solid fa-trash-can"></i></button>
        </div>
      </div>`).join('')
      : '<div class="text-center text-slate-400 py-8">Belum ada materi di modul ini.<br>Klik “Tambah Materi” untuk menambahkan.</div>';

    const mode = detectModuleEditorMode(j);
    const modeLabel = mode === 'python' ? 'Task Python' : mode === '3d' ? 'Task 3D' : mode === 'web' ? 'Task Web / Kode' : 'Task Scratch';
    if ($('#prevTabTaskLabel')) $('#prevTabTaskLabel').textContent = modeLabel;

    if ($('#prevTaskList')) {
      $('#prevTaskList').innerHTML = tasks.length ? tasks.map((t, i) => {
        const rawG = Array.isArray(t.goals) ? t.goals : [];
        const effGoals = mode === 'scratch'
          ? ((rawG.length <= 1 && rawG[0]?.rule === 'flag' && BUILTIN_TASK_GOALS[t.id]) ? BUILTIN_TASK_GOALS[t.id] : rawG)
          : (rawG.length ? rawG : findBuiltinTaskSteps(j, t));
        return `
        <div draggable="true" data-drag-type="task" data-drag-jid="${esc(j.id)}" data-drag-idx="${i}" class="group p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between gap-3 cursor-grab active:cursor-grabbing transition-all select-none">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="text-slate-300 dark:text-slate-600 group-hover:text-slate-500 dark:group-hover:text-slate-400 shrink-0" title="Tarik atas/bawah untuk mengubah urutan"><i class="fa-solid fa-grip-vertical text-xs"></i></span>
            <span class="w-6 h-6 shrink-0 rounded-lg font-mono font-bold text-xs flex items-center justify-center bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">T${i + 1}</span>
            <div class="min-w-0">
              <p class="font-bold text-slate-900 dark:text-white truncate">${esc(t.title)}</p>
              <span class="text-[11px] text-slate-400 font-mono">${esc(t.label || 'Berkreasi')} • ? ${Number(t.poin) || 0} koin • ${effGoals.length} ${mode === 'scratch' ? 'syarat' : 'langkah'}</span>
            </div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button data-etask="${esc(j.id)}|${esc(t.id)}" class="dc-ib dc-ib-edit" title="Edit ${modeLabel}"><i class="fa-solid fa-pen"></i></button>
            <button data-deltask="${esc(j.id)}|${esc(t.id)}" class="dc-ib dc-ib-danger" title="Hapus ${modeLabel}"><i class="fa-solid fa-trash-can"></i></button>
          </div>
        </div>`;
      }).join('')
        : `<div class="text-center text-slate-400 py-8">Belum ada ${modeLabel} di modul ini.<br>Klik <b>+ Tambah Task</b> untuk menambahkan.</div>`;
    }

    const nTerbit = list.filter(isTerbit).length;
    $('#prevFoot').textContent = prevTab === 'tasks'
      ? `${tasks.length} ${modeLabel.toLowerCase()}`
      : `${list.length} materi · ${nTerbit} tersedia · ${list.length - nTerbit} draft${j.lab && j.lab > list.length ? ` (target ${j.lab} materi)` : ''}`;
  }

  function openPreview(id) {
    previewId = id;
    switchPrevTab('materi');
    $('#modalPreview').classList.remove('hidden');
  }

  // Drag & Drop urutan Materi dan Task Scratch menggunakan mouse
  (function initPreviewDragSort() {
    let dragInfo = null;
    const DROP_CLS = ['ring-2', 'ring-blue-500', 'bg-blue-50/70', 'dark:bg-blue-950/40'];

    ['#prevList', '#prevTaskList'].forEach((sel) => {
      const box = $(sel);
      if (!box) return;

      box.addEventListener('dragstart', (e) => {
        if (e.target.closest('button, a, input')) { e.preventDefault(); return; }
        const row = e.target.closest('[data-drag-idx]');
        if (!row) return;
        dragInfo = {
          type: row.dataset.dragType,
          jid: row.dataset.dragJid,
          from: parseInt(row.dataset.dragIdx, 10),
          el: row
        };
        row.classList.add('opacity-45');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', row.dataset.dragIdx);
        }
      });

      box.addEventListener('dragover', (e) => {
        if (!dragInfo) return;
        const targetRow = e.target.closest('[data-drag-idx]');
        if (!targetRow || targetRow.dataset.dragType !== dragInfo.type || targetRow.dataset.dragJid !== dragInfo.jid) return;
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
        box.querySelectorAll('[data-drag-idx]').forEach((r) => r.classList.remove(...DROP_CLS));
        if (targetRow !== dragInfo.el) targetRow.classList.add(...DROP_CLS);
      });

      box.addEventListener('dragleave', (e) => {
        const row = e.target.closest('[data-drag-idx]');
        if (row && !row.contains(e.relatedTarget)) row.classList.remove(...DROP_CLS);
      });

      box.addEventListener('drop', async (e) => {
        if (!dragInfo) return;
        e.preventDefault();
        const targetRow = e.target.closest('[data-drag-idx]');
        box.querySelectorAll('[data-drag-idx]').forEach((r) => r.classList.remove(...DROP_CLS));
        if (!targetRow || targetRow.dataset.dragType !== dragInfo.type || targetRow.dataset.dragJid !== dragInfo.jid) return;

        const to = parseInt(targetRow.dataset.dragIdx, 10);
        const from = dragInfo.from;
        if (isNaN(from) || isNaN(to) || from === to) return;

        const j = jalur.find((x) => x.id === dragInfo.jid);
        if (!j) return;
        const arr = dragInfo.type === 'task' ? (j.tasks || []) : (j.materi || []);
        if (from < 0 || from >= arr.length || to < 0 || to >= arr.length) return;

        const [moved] = arr.splice(from, 1);
        arr.splice(to, 0, moved);

        if (dragInfo.type === 'task') {
          saveTasksCache(jalur);
          await api.saveAll(jalur);
          renderPreview();
          showToast('Urutan Task Scratch diperbarui.');
        } else {
          if (!(await api.saveAll(jalur))) return;
          render();
          renderPreview();
          showToast('Urutan materi diperbarui.');
        }
      });

      box.addEventListener('dragend', () => {
        box.querySelectorAll('[data-drag-idx]').forEach((r) => r.classList.remove('opacity-45', ...DROP_CLS));
        dragInfo = null;
      });
    });
  })();


  // ---------- PEMILIH IKON (gambar, tanpa hafal kode) ----------
  const IKON_LIST = [
    ['fa-solid fa-cube', 'Kubus 3D', '3d kubus roblox blok'],
    ['fa-solid fa-gamepad', 'Game', 'game permainan main'],
    ['fa-solid fa-dice', 'Dadu', 'dadu acak game'],
    ['fa-solid fa-puzzle-piece', 'Puzzle', 'puzzle teka-teki kerapian'],
    ['fa-solid fa-chess', 'Catur', 'catur strategi'],
    ['fa-solid fa-ghost', 'Hantu', 'hantu musuh game'],
    ['fa-solid fa-code', 'Kode', 'kode coding program'],
    ['fa-solid fa-laptop-code', 'Laptop Kode', 'laptop komputer coding'],
    ['fa-solid fa-terminal', 'Terminal', 'terminal command baris perintah'],
    ['fa-solid fa-file-code', 'File Kode', 'file kode dokumen'],
    ['fa-solid fa-bug', 'Bug', 'bug error debug'],
    ['fa-solid fa-keyboard', 'Keyboard', 'keyboard ketik'],
    ['fa-brands fa-python', 'Python', 'python ular'],
    ['fa-brands fa-html5', 'HTML5', 'html web halaman'],
    ['fa-brands fa-css3-alt', 'CSS3', 'css desain gaya'],
    ['fa-brands fa-js', 'JavaScript', 'javascript js'],
    ['fa-brands fa-java', 'Java', 'java'],
    ['fa-brands fa-php', 'PHP', 'php'],
    ['fa-brands fa-react', 'React', 'react'],
    ['fa-brands fa-node-js', 'Node.js', 'node server'],
    ['fa-brands fa-github', 'GitHub', 'github git'],
    ['fa-brands fa-git-alt', 'Git', 'git versi'],
    ['fa-brands fa-android', 'Android', 'android aplikasi hp'],
    ['fa-solid fa-globe', 'Website', 'website web internet dunia'],
    ['fa-solid fa-earth-asia', 'Dunia', 'dunia bumi world'],
    ['fa-solid fa-mobile-screen-button', 'Ponsel', 'hp ponsel mobile responsif'],
    ['fa-solid fa-desktop', 'Komputer', 'komputer desktop layar'],
    ['fa-solid fa-server', 'Server', 'server backend'],
    ['fa-solid fa-cloud', 'Awan', 'awan cloud'],
    ['fa-solid fa-wifi', 'Internet', 'wifi internet jaringan'],
    ['fa-solid fa-database', 'Database', 'database data penyimpanan'],
    ['fa-solid fa-box', 'Kotak', 'kotak struktur data'],
    ['fa-solid fa-cubes', 'Tumpukan Kubus', 'kubus oop objek'],
    ['fa-solid fa-sitemap', 'Struktur', 'struktur bagan sitemap'],
    ['fa-solid fa-diagram-project', 'Diagram', 'diagram alur proyek'],
    ['fa-solid fa-layer-group', 'Lapisan', 'lapisan layer tahap'],
    ['fa-solid fa-stairs', 'Tangga', 'tangga tahap tingkat'],
    ['fa-solid fa-repeat', 'Ulangi', 'ulang loop rekursi'],
    ['fa-solid fa-bolt', 'Petir', 'petir cepat javascript'],
    ['fa-solid fa-gears', 'Roda Gigi', 'mesin pengaturan gear'],
    ['fa-solid fa-wrench', 'Kunci Inggris', 'perbaiki alat'],
    ['fa-solid fa-microchip', 'Chip', 'chip prosesor elektronik'],
    ['fa-solid fa-robot', 'Robot', 'robot ai mesin'],
    ['fa-solid fa-brain', 'Otak', 'otak ai pikir'],
    ['fa-solid fa-atom', 'Atom', 'atom fisika sains'],
    ['fa-solid fa-flask', 'Labu Sains', 'sains lab percobaan'],
    ['fa-solid fa-chart-line', 'Grafik Garis', 'grafik statistik data'],
    ['fa-solid fa-chart-pie', 'Grafik Pie', 'grafik pie visualisasi'],
    ['fa-solid fa-magnifying-glass', 'Cari', 'cari pencarian'],
    ['fa-solid fa-magnifying-glass-chart', 'Analisis Data', 'analisis data cari grafik'],
    ['fa-solid fa-calculator', 'Kalkulator', 'hitung matematika'],
    ['fa-solid fa-shield-halved', 'Perisai', 'keamanan privasi etika'],
    ['fa-solid fa-lock', 'Gembok', 'kunci keamanan'],
    ['fa-solid fa-scale-balanced', 'Timbangan', 'adil etika bertanggung jawab'],
    ['fa-solid fa-palette', 'Palet Warna', 'warna seni desain'],
    ['fa-solid fa-paintbrush', 'Kuas', 'kuas lukis seni'],
    ['fa-solid fa-pen', 'Pena', 'pena tulis'],
    ['fa-solid fa-image', 'Gambar', 'gambar foto'],
    ['fa-solid fa-camera', 'Kamera', 'kamera foto'],
    ['fa-solid fa-film', 'Film', 'film animasi video'],
    ['fa-solid fa-tv', 'Televisi', 'tv animasi tayangan'],
    ['fa-solid fa-music', 'Musik', 'musik nada'],
    ['fa-solid fa-volume-high', 'Suara', 'suara audio volume'],
    ['fa-solid fa-headphones', 'Headphone', 'headphone audio'],
    ['fa-solid fa-person-running', 'Berlari', 'karakter lari gerak'],
    ['fa-solid fa-gauge-high', 'Kecepatan', 'performa cepat optimasi'],
    ['fa-solid fa-house', 'Rumah', 'rumah desain'],
    ['fa-solid fa-hands', 'Tangan', 'tangan memahat kreatif'],
    ['fa-solid fa-seedling', 'Tunas', 'tunas dasar pemula basic'],
    ['fa-solid fa-compass', 'Kompas', 'kompas jelajah explore'],
    ['fa-solid fa-map', 'Peta', 'peta rute'],
    ['fa-solid fa-route', 'Rute', 'rute jalur'],
    ['fa-solid fa-flag', 'Bendera', 'bendera target'],
    ['fa-solid fa-rocket', 'Roket', 'roket peluncuran proyek'],
    ['fa-solid fa-lightbulb', 'Lampu Ide', 'ide lampu kreatif'],
    ['fa-solid fa-star', 'Bintang', 'bintang favorit poin'],
    ['fa-solid fa-heart', 'Hati', 'hati suka'],
    ['fa-solid fa-fire', 'Api', 'api semangat'],
    ['fa-solid fa-trophy', 'Piala', 'piala juara capstone'],
    ['fa-solid fa-medal', 'Medali', 'medali lencana'],
    ['fa-solid fa-award', 'Penghargaan', 'penghargaan sertifikat'],
    ['fa-solid fa-crown', 'Mahkota', 'mahkota raja'],
    ['fa-solid fa-graduation-cap', 'Toga', 'toga lulus wisuda'],
    ['fa-solid fa-book', 'Buku', 'buku materi'],
    ['fa-solid fa-book-open', 'Buku Terbuka', 'buku baca belajar'],
    ['fa-solid fa-note-sticky', 'Catatan', 'catatan memo'],
    ['fa-solid fa-floppy-disk', 'Simpan', 'simpan disket file'],
    ['fa-solid fa-folder-open', 'Folder', 'folder berkas'],
    ['fa-solid fa-list-check', 'Daftar Tugas', 'tugas checklist'],
    ['fa-solid fa-clipboard-check', 'Papan Ceklis', 'ceklis tugas selesai'],
    ['fa-solid fa-users', 'Tim', 'tim kelompok kolaborasi'],
    ['fa-solid fa-chalkboard-user', 'Guru', 'guru mengajar kelas'],
    ['fa-solid fa-shapes', 'Bentuk', 'bentuk geometri'],
    ['fa-solid fa-infinity', 'Tak Hingga', 'tak hingga loop'],
    ['fa-solid fa-cat', 'Kucing', 'kucing hewan'],
    ['fa-solid fa-dragon', 'Naga', 'naga fantasi'],
  ];
  let ikonForm = null;
  function syncIkon(f) {
    const box = f.querySelector('[data-ikon-picker]'); if (!box) return;
    const v = (f.ikon.value || '').trim();
    const found = IKON_LIST.find((i) => i[0] === v);
    box.querySelector('[data-ikon-preview]').className = v || IKON_DEFAULT;
    box.querySelector('[data-ikon-label]').textContent = v ? (found ? found[1] : v) : 'Bawaan (kubus)';
  }
  function renderIkon(q = '') {
    const s = q.trim().toLowerCase(), cur = ikonForm ? ikonForm.ikon.value.trim() : '';
    const list = IKON_LIST.filter((i) => !s || (i[1] + ' ' + i[2]).toLowerCase().includes(s));
    $('#ikonGrid').innerHTML = list.map((i) => `<button type="button" data-ikon-pick="${esc(i[0])}" title="${esc(i[1])}" class="flex flex-col items-center justify-center gap-1 p-2 rounded-xl border text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 ${i[0] === cur ? 'border-sky-500 bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300' : 'border-slate-200 dark:border-slate-700'}"><i class="${esc(i[0])} text-lg"></i><span class="text-[10px] leading-tight w-full truncate text-center">${esc(i[1])}</span></button>`).join('')
      || '<div class="col-span-full text-center text-xs text-slate-500 py-6">Ikon tidak ditemukan. Coba kata lain, atau ketik kode di bawah.</div>';
  }
  function openIkon(f) {
    ikonForm = f; $('#ikonSearch').value = ''; $('#ikonManual').value = '';
    renderIkon(); toggleModal('modalIkon'); setTimeout(() => $('#ikonSearch').focus(), 50);
  }
  function pickIkon(cls) {
    if (!ikonForm) return;
    ikonForm.ikon.value = cls; syncIkon(ikonForm); toggleModal('modalIkon');
  }
  $('#ikonSearch').addEventListener('input', (e) => renderIkon(e.target.value));
  const pakaiManual = () => {
    const v = $('#ikonManual').value.trim();
    if (!/^[a-z0-9 -]+$/i.test(v)) return showToast('Kode ikon tidak valid. Contoh: fa-solid fa-dragon');
    pickIkon(v);
  };
  $('#ikonManualBtn').addEventListener('click', pakaiManual);
  $('#ikonManual').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); pakaiManual(); } });

  // ---------- JALUR: CREATE / UPDATE / DELETE ----------
  // Pilihan Tahap di form jalur diambil dari daftar tahap menurut jenjang yang dipilih
  function fillTahapSelect(selected) {
    const f = $('#jalurForm'), jn = f.jenjang.value;
    const nos = new Set(tahapList.filter((t) => t.jenjang === jn).map((t) => t.no));
    if (selected) nos.add(Number(selected));
    const arr = [...nos].sort((a, b) => a - b);
    f.tahap.innerHTML = arr.length
      ? arr.map((n) => { const t = tahapInfo(jn, n); return `<option value="${n}">${n}${t ? ' · ' + esc(t.nama) : ''}</option>`; }).join('')
      : '<option value="">Belum ada tahap (buat di Kelola Tahap)</option>';
    if (selected) f.tahap.value = String(selected);
  }
  $('#jalurForm').jenjang.addEventListener('change', () => fillTahapSelect());

  function openJalur(id, preset) {
    fillJenjangSelects();
    const f = $('#jalurForm'); f.reset();
    f.ikon.value = ''; // input hidden tidak ikut reset
    const j = jalur.find((x) => x.id === id);
    f.jid.value = j ? j.id : '';
    if (j) {
      ['nama', 'jenjang', 'lencana', 'warna', 'meta', 'ringkas', 'proyek', 'durasi', 'ikon', 'lab'].forEach((k) => (f[k].value = j[k] ?? ''));
      f.tags.value = (j.tags || []).join(', ');
      f.capstone.checked = !!j.capstone;
    } else if (preset && preset.jenjang) {
      f.jenjang.value = preset.jenjang;
    } else if (filter !== 'all' && JENJANG[filter]) {
      f.jenjang.value = filter;
    }
    fillTahapSelect(j ? tahapOf(j) : (preset && preset.tahap ? preset.tahap : null));
    syncIkon(f);
    $('#jalurModalTitle').lastChild.textContent = j ? ' Edit Jalur Belajar' : ' Tambah Jalur Belajar';
    toggleModal('modalJalur');
  }

  $('#jalurForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    if (!f.tahap.value) return showToast('Buat tahap dulu di menu Konfigurasi > Kelola Tahap.');
    const ikon = f.ikon.value.trim();
    const data = {
      jenjang: f.jenjang.value, tahap: Number(f.tahap.value), nama: f.nama.value.trim(), warna: f.warna.value,
      lencana: f.lencana.value.trim(), meta: f.meta.value.trim(), ringkas: f.ringkas.value.trim(), proyek: f.proyek.value.trim(),
      lab: Math.max(0, Number(f.lab.value) || 0), durasi: f.durasi.value.trim(),
      ikon: /^[a-z0-9 -]+$/i.test(ikon) ? ikon : IKON_DEFAULT,
      tags: f.tags.value.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 6),
      capstone: f.capstone.checked,
    };
    if (!data.nama) return;
    const existing = jalur.find((x) => x.id === f.jid.value);
    if (existing) Object.assign(existing, data);
    else {
      let id = slugify(data.jenjang + ' ' + data.nama), n = 2;
      const base = id;
      while (jalur.some((x) => x.id === id)) id = base + '-' + n++;
      jalur.push({ id, siswa: null, materi: [], ...data });
    }
    if (!(await api.saveAll(jalur))) return;
    toggleModal('modalJalur'); render();
    showToast(existing ? 'Jalur belajar diperbarui.' : 'Jalur belajar baru ditambahkan.');
  });


  // ---------- TAHAP: CREATE / UPDATE / DELETE (Konfigurasi > Kelola Tahap) ----------
  function renderTahap() {
    const box = $('#tahapList'); if (!box) return;
    box.innerHTML = Object.entries(JENJANG).sort((a, b) => a[1].urut - b[1].urut).map(([jn, jm]) => {
      const rows = tahapList.filter((t) => t.jenjang === jn).sort((a, b) => a.no - b.no);
      const items = rows.map((t) => {
        const c = hex(t.warna);
        const n = jalur.filter((j) => j.jenjang === jn && tahapOf(j) === t.no).length;
        return `<div class="flex items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3.5 shadow-card">
          <div class="flex items-center gap-3 min-w-0">
            <span class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style="background:${c}1f;color:${c}"><i class="${esc(t.ikon || IKON_DEFAULT)}"></i></span>
            <div class="min-w-0">
              <div class="text-[11px] font-mono font-bold uppercase tracking-wider" style="color:${c}">Tahap ${t.no}</div>
              <div class="text-sm font-bold text-slate-900 dark:text-white truncate">${esc(t.nama)}</div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400">${n} jalur${t.meta ? ' • ' + esc(t.meta) : ''}</div>
              ${t.lencana ? `<div class="text-[11px] font-semibold text-amber-600 dark:text-amber-400 truncate">${esc(t.lencana)}</div>` : ''}
            </div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button data-tedit="${esc(tahapKey(t))}" title="Edit" class="dc-ib dc-ib-edit"><i class="fa-solid fa-pen"></i></button>
            <button data-tdel="${esc(tahapKey(t))}" title="Hapus" class="dc-ib dc-ib-danger"><i class="fa-solid fa-trash-can"></i></button>
          </div>
        </div>`;
      }).join('');
      return `<section class="space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full" style="background:${jm.dot}"></span>
            <h2 class="text-sm font-bold text-slate-900 dark:text-white">${esc(jm.label)}</h2>
            <span class="text-xs font-mono text-slate-400">${rows.length} tahap</span></div>
          <div class="flex items-center gap-3">
            <button data-jnedit="${esc(jn)}" title="Edit jenjang" class="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"><i class="fa-solid fa-pen mr-1"></i>Edit</button>
            <button data-jndel="${esc(jn)}" title="Hapus jenjang beserta tahapnya" class="text-xs font-semibold text-rose-500 hover:underline"><i class="fa-solid fa-trash-can mr-1"></i>Hapus</button>
          </div>
        </div>
        ${items ? `<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">${items}</div>` : '<div class="text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-4">Belum ada tahap untuk jenjang ini.</div>'}
      </section>`;
    }).join('');
  }

  function openJenjang(kode) {
    const f = $('#jenjangForm');
    if (!f) return;
    f.reset();
    const cur = kode && JENJANG[kode] ? JENJANG[kode] : null;
    f.oldKode.value = cur ? kode : '';
    f.kode.disabled = !!cur;
    f.kode.value = cur ? kode : '';
    f.label.value = cur ? cur.label : '';
    f.dot.value = cur ? (cur.dot || '#0052FF') : '#0052FF';
    const ttl = $('#jenjangModalTitle');
    if (ttl) ttl.innerHTML = `<i class="fa-solid fa-layer-group text-sky-500"></i> ${cur ? 'Edit Jenjang Belajar' : 'Tambah Jenjang Belajar'}`;
    toggleModal('jenjangModal');
  }

  $('#jenjangForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    const oldKode = String(f.oldKode.value || '').trim().toUpperCase();
    const kode = oldKode || String(f.kode.value || '').trim().toUpperCase().replace(/[^A-Z0-9_]+/g, '');
    const label = String(f.label.value || '').trim();
    const dot = String(f.dot.value || '#0052FF');
    if (!kode || !label) return showToast('Kode dan Nama Jenjang wajib diisi.');
    if (!oldKode && JENJANG[kode]) return showToast(`Jenjang ${kode} sudah ada.`);
    const urut = oldKode && JENJANG[oldKode] ? JENJANG[oldKode].urut : (Math.max(3, ...Object.values(JENJANG).map((v) => Number(v.urut) || 0)) + 1);
    JENJANG[kode] = { urut, label, dot, custom: true };
    saveCustomJenjangs();
    fillJenjangSelects();
    render();
    renderTahap();
    toggleModal('jenjangModal');
    showToast(oldKode ? `Jenjang ${label} diperbarui.` : `Jenjang ${label} berhasil ditambahkan.`);
  });

  async function removeJenjang(kode) {
    const nTahap = tahapList.filter((t) => t.jenjang === kode).length;
    const nJalur = jalur.filter((j) => j.jenjang === kode).length;
    const detailParts = [];
    if (nTahap) detailParts.push(`${nTahap} tahap`);
    if (nJalur) detailParts.push(`${nJalur} jalur belajar`);
    const detail = detailParts.length
      ? `${detailParts.join(' dan ')} di dalam jenjang ini akan ikut terhapus otomatis.`
      : 'Jenjang akan dihapus dari daftar.';
    if (!(await dcConfirm({ title: 'Hapus jenjang?', message: JENJANG[kode]?.label || kode, detail, confirmText: 'Ya, hapus semua', tone: 'danger' }))) return;
    tahapList = tahapList.filter((t) => t.jenjang !== kode);
    jalur = jalur.filter((j) => j.jenjang !== kode);
    delete JENJANG[kode];
    if (BUILTIN_JENJANG.includes(kode)) DELETED_BUILTIN_JENJANG.add(kode);
    if (filter === kode) filter = 'all';
    saveCustomJenjangs();
    await api.saveDocument(jalur, tahapList);
    fillJenjangSelects();
    render();
    renderTahap();
    showToast('Jenjang beserta tahapnya berhasil dihapus.');
  }

  function openTahap(key) {
    fillJenjangSelects();
    const f = $('#tahapForm'); f.reset();
    f.ikon.value = ''; // input hidden tidak ikut reset
    const t = key ? tahapList.find((x) => tahapKey(x) === key) : null;
    f.tid.value = t ? key : '';
    f.jenjang.disabled = !!t; // jenjang tidak diubah saat edit
    if (t) {
      f.jenjang.value = t.jenjang; f.no.value = t.no; f.nama.value = t.nama;
      f.ikon.value = t.ikon || ''; f.warna.value = hex(t.warna); f.meta.value = t.meta || ''; f.lencana.value = t.lencana || '';
    } else {
      f.no.value = nextTahapNo(f.jenjang.value);
      f.warna.value = TAHAP_WARNA[f.no.value];
    }
    syncIkon(f);
    $('#tahapModalTitle').lastChild.textContent = t ? ' Edit Tahap' : ' Tambah Tahap';
    toggleModal('modalTahap');
  }
  $('#tahapForm').jenjang.addEventListener('change', (e) => {
    const f = $('#tahapForm');
    if (!f.tid.value) { f.no.value = nextTahapNo(e.target.value); f.warna.value = TAHAP_WARNA[f.no.value]; }
  });

  $('#tahapForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const ikon = f.ikon.value.trim();
    const oldKey = f.tid.value;
    const jenjang = oldKey ? oldKey.split('|')[0] : f.jenjang.value;
    const t = {
      jenjang, no: Math.min(99, Math.max(1, Math.round(Number(f.no.value)) || 1)), nama: f.nama.value.trim(),
      ikon: /^[a-z0-9 -]+$/i.test(ikon) ? ikon : IKON_DEFAULT, warna: hex(f.warna.value), meta: f.meta.value.trim(), lencana: f.lencana.value.trim(),
    };
    if (!t.nama) return;
    const newKey = tahapKey(t);
    if (newKey !== oldKey && tahapList.some((x) => tahapKey(x) === newKey)) return showToast(`Tahap ${t.no} untuk jenjang itu sudah ada.`);
    const previousJalur = structuredClone(jalur);
    let nextTahapList;
    if (oldKey) {
      const old = tahapList.find((x) => tahapKey(x) === oldKey);
      if (old && old.no !== t.no) { // nomor berubah: jalur yang memakai tahap ini ikut pindah
        jalur.forEach((j) => { if (j.jenjang === jenjang && tahapOf(j) === old.no) j.tahap = t.no; });
      }
      nextTahapList = tahapList.map((x) => (tahapKey(x) === oldKey ? t : x));
    } else {
      nextTahapList = [...tahapList, t];
    }
    // Simpan tahap dan jalur sekaligus agar nomor tahap yang berubah tidak
    // sempat divalidasi terhadap daftar tahap lama.
    if (!(await api.saveDocument(jalur, nextTahapList))) {
      jalur = previousJalur;
      render();
      return;
    }
    tahapList = nextTahapList;
    toggleModal('modalTahap'); render();
    showToast(oldKey ? 'Tahap diperbarui.' : 'Tahap baru ditambahkan.');
  });

  async function removeTahap(key) {
    const t = tahapList.find((x) => tahapKey(x) === key); if (!t) return;
    const n = jalur.filter((j) => j.jenjang === t.jenjang && tahapOf(j) === t.no).length;
    if (n) return showToast(`Tahap ${t.no} masih dipakai ${n} jalur. Pindahkan atau hapus jalurnya dulu.`);
    if (!(await dcConfirm({ title: 'Hapus tahap ini?', message: 'Tahap akan dihapus permanen dan tidak bisa dikembalikan.', detail: `Tahap ${t.no} · ${t.nama}`, confirmText: 'Ya, hapus', tone: 'danger' }))) return;
    tahapList = tahapList.filter((x) => tahapKey(x) !== key);
    if (!(await api.saveTahap(tahapList))) return;
    render();
    showToast('Tahap dihapus.');
  }

  async function removeJalur(id) {
    const j = jalur.find((x) => x.id === id);
    if (!j) return;
    if (!(await dcConfirm({ title: 'Hapus jalur belajar?', message: 'Semua materi di dalam jalur ini ikut terhapus dan tidak bisa dikembalikan.', detail: j.nama, confirmText: 'Ya, hapus', tone: 'danger' }))) return;
    jalur = jalur.filter((x) => x.id !== id);
    if (!(await api.saveAll(jalur))) return;
    render();
    showToast('Jalur belajar dihapus.');
  }

  // ---------- MATERI (di dalam jalur) ----------
  const jenjangLabel = (j) => (j.jenjang === 'SMK' ? 'SMA/SMK' : j.jenjang);

  function isAutoSeedStubHtml(html) {
    const s = String(html || '').trim();
    if (!s) return true;
    if (s.includes('Buka Halaman Materi')) return true;
    return !/<(h[1-6]|pre|code|div|section|table|img|iframe|blockquote)\b/i.test(s) && !s.includes('section-title');
  }

  function resolveMateriSourceUrl(m, j) {
    if (!m) return '';
    if (m.sourceUrl) return m.sourceUrl;
    if (!j) return '';
    const found = findUserNode(j);
    if (!found || !found.data || !Array.isArray(found.data.tasks)) return '';
    const tasks = found.data.tasks;
    const norm = (s) => String(s || '').trim().toLowerCase();
    const idMatch = String(m.id || '').match(/-m(\d+)$/);
    if (idMatch) {
      const idx = Number(idMatch[1]) - 1;
      if (tasks[idx] && tasks[idx].halamanMateri) return tasks[idx].halamanMateri;
    }
    const byTitle = tasks.find((t) => norm(t.judul || t.title) === norm(m.judul));
    return (byTitle && byTitle.halamanMateri) || '';
  }

  // Tambah materi baru / edit materi yang sudah ada (editor WYSIWYG: static/editor.js)
  async function hydrateMateriFromSource(m, j) {
    if (!m || m._loadedFromSource) return m;
    const url = resolveMateriSourceUrl(m, j);
    if (!url || url.includes('/SD/materi/sd.html') || url.includes('/SD/materi/tahap-2/')) return m;
    if (m.html && !isAutoSeedStubHtml(m.html)) return m;
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) return m;
      const htmlText = await res.text();
      const parsed = new DOMParser().parseFromString(htmlText, 'text/html');
      const hdr = parsed.querySelector('.header');
      const badge = hdr?.querySelector('.badge')?.textContent?.trim();
      const judul = hdr?.querySelector('h1')?.textContent?.trim();
      const subjudul = hdr?.querySelector('p')?.textContent?.trim();
      const content = parsed.querySelector('.content')?.innerHTML?.trim();
      if (content) {
        if (badge) m.badge = badge;
        if (judul) m.judul = judul;
        if (subjudul) m.subjudul = subjudul;
        m.html = content;
        m.sourceUrl = url;
        m._loadedFromSource = true;
      }
    } catch (_) {}
    return m;
  }

  async function openMateri(preselect, materiId, forceWysiwyg) {
    if (!jalur.length) return showToast('Buat jalur belajar dulu.');
    const first = jalur.find((x) => x.id === preselect) || jalur[0];
    const cur = materiId ? first.materi.find((m) => m.id === materiId) : null;
    if (!forceWysiwyg && first.jenjang === 'SD' && (!cur || cur.sdSlide || cur.tipe === 'Video & Slide Interaktif' || (cur.sourceUrl && cur.sourceUrl.includes('/SD/materi/')) || isAutoSeedStubHtml(cur.html))) {
      return openMateriSD(first.id, cur ? cur.id : '');
    }
    if (cur) await hydrateMateriFromSource(cur, first);
    DCEditor.open({
      jalur: first.id,
      data: cur || null,
      jalurOptions: jalur.map((j) => ({ value: j.id, label: `${j.nama} (${jenjangLabel(j)} · Tahap ${tahapOf(j)})` })),
      onSave: async (d) => {
        const target = jalur.find((x) => x.id === d.jalur);
        if (!target) return;
        const rec = { judul: d.judul, tipe: d.tipe, badge: d.badge, subjudul: d.subjudul, html: d.html, headerStyle: d.headerStyle || '', status: d.publish ? 'terbit' : 'draft' };
        if (cur) {
          first.materi = first.materi.filter((m) => m.id !== cur.id);
          target.materi.push(Object.assign(cur, rec));
        } else target.materi.push({ id: Date.now().toString(36), durasi: '', tes: false, ...rec });
        if (!(await api.saveAll(jalur))) return;
        render();
        if (typeof renderPreview === 'function' && !$('#modalPreview').classList.contains('hidden')) renderPreview();
        showToast(d.publish ? 'Materi diunggah dan tersedia untuk siswa.' : 'Materi disimpan sebagai draft (belum terlihat siswa).');
      },
    });
  }

  // ---------- BUILDER MATERI VIDEO SLIDE (SD) ----------
  function buildSdSlideSrcdoc(slide) {
    const title = slide?.title || 'Materi';
    const emoji = slide?.emoji || '??';
    const desc = slide?.desc || '';
    const arr = (v) => (Array.isArray(v) ? v : String(v || '').split(/\r?\n/)).map((s) => String(s).trim()).filter(Boolean);
    const learn = arr(slide?.materi);
    const steps = arr(slide?.hint);
    const ok = arr(slide?.sukses);
    const sc = [
      { h: title, e: emoji, say: 'Halo! Hari ini kita belajar ' + title + '. ' + desc },
      { h: 'Yang Akan Kamu Pelajari', l: learn.length ? learn : ['Memahami konsep dasar ' + title], say: 'Ini yang akan kamu pelajari: ' + (learn.length ? learn.join('. ') : title) + '.' }
    ];
    if (steps.length) sc.push({ h: 'Cara Mengerjakan', l: steps, say: 'Ikuti langkah ini ya. ' + steps.join('. ') });
    if (ok.length) sc.push({ h: 'Tandanya Berhasil', l: ok, g: 1, say: 'Kamu berhasil kalau: ' + ok.join('. ') });
    sc.push({ h: 'Kamu Siap! ??', e: '??', go: 1, say: 'Kamu sudah siap! Klik tombol hijau untuk mulai mengerjakan ' + title + '.' });
    const scenesHtml = sc.map((s) => `<section class="scene"><h2>${esc(s.h)}</h2>${s.e ? `<div class="big">${s.e}</div>` : ''}${s.l ? `<ul class="list${s.g ? ' g' : ''}">${s.l.map((x, i) => `<li style="animation-delay:${0.6 + i * 1.4}s">${esc(x)}</li>`).join('')}</ul>` : ''}${s.go ? `<span class="go">Mulai Task ??</span>` : ''}</section>`).join('');
    return `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><style>*{box-sizing:border-box}html,body{height:100%}body{margin:0;font-family:"Trebuchet MS","Nunito",Arial,sans-serif;color:#2b3350;background:linear-gradient(180deg,#e8f4ff,#fff8e8);display:flex;flex-direction:column;align-items:center;padding:12px}.top{width:min(860px,100%);display:flex;align-items:center;gap:10px;margin-bottom:8px}.top img{width:34px;height:34px;object-fit:contain}.top h1{flex:1;margin:0;font-size:18px}.player{width:min(860px,100%);flex:1;max-height:560px;min-height:380px;background:#fff;border-radius:24px;box-shadow:0 8px 24px rgba(60,80,140,.15);overflow:hidden;display:flex;flex-direction:column}.bar{height:6px;background:#e3e9ff}.bar i{display:block;height:100%;width:0;background:#6d7eea}.bar i.run{animation:fill 8s linear forwards}@keyframes fill{to{width:100%}}.scene{display:none;flex:1;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px;text-align:center}.scene.on{display:flex}h2{margin:0;font-size:clamp(22px,4vw,32px);color:#5a6bd8}.big{font-size:84px;animation:bob 1.2s infinite alternate}@keyframes bob{to{transform:translateY(-14px) rotate(4deg)}}.list{list-style:none;padding:0;margin:0;display:grid;gap:10px;width:min(560px,92%)}.list li{background:#fff4d6;color:#8a5a00;font-weight:bold;font-size:clamp(15px,2.2vw,18px);padding:10px 16px;border-radius:16px;opacity:0;transform:scale(.6);text-align:left}.scene.on .list li{animation:pop .5s forwards}@keyframes pop{to{opacity:1;transform:scale(1)}}.list.g li{background:#e6f8ee;color:#1e8f52}.go{display:inline-block;background:#34c06f;color:#fff;font-weight:bold;font-size:18px;padding:12px 26px;border-radius:18px;box-shadow:0 4px 0 rgba(0,0,0,.15)}.cap{padding:12px 20px;background:#f3f5fd;font-size:clamp(15px,2.2vw,18px);min-height:68px;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.45}.ctl{display:flex;gap:8px;align-items:center;justify-content:center;padding:10px;background:#fff;flex-wrap:wrap}.ctl button{border:0;background:#eef1ff;color:#5a6bd8;font:inherit;font-weight:bold;padding:9px 14px;border-radius:12px;cursor:pointer}.ctl button.on{background:#6d7eea;color:#fff}.dots{display:flex;gap:6px;margin:0 8px}.dots i{width:10px;height:10px;border-radius:50%;background:#d6dcf5}.dots i.on{background:#6d7eea}</style></head><body><div class="top"><img src="${location.origin}/Assets/logo.webp" alt=""><h1>${esc(emoji + ' Materi • ' + title)}</h1></div><div class="player"><div class="bar"><i id="fill"></i></div><div id="scenes" style="flex:1;display:flex;flex-direction:column">${scenesHtml}</div><div class="cap" id="cap"></div><div class="ctl"><button type="button" id="prev">?</button><button type="button" id="play" class="on">? Jeda</button><button type="button" id="next">?</button><span class="dots" id="dots"></span><button type="button" id="voice">?? Suara</button></div></div><script>(function(){var sc=${JSON.stringify(sc.map((s) => s.say))},box=document.getElementById("scenes"),S=[].slice.call(box.children),cap=document.getElementById("cap"),fill=document.getElementById("fill"),dots=document.getElementById("dots"),i=0,tm,playing=true,voice=false;S.forEach(function(){dots.appendChild(document.createElement("i"))});function go(n){i=Math.max(0,Math.min(S.length-1,n));S.forEach(function(s,k){s.classList.toggle("on",k===i)});[].forEach.call(dots.children,function(d,k){d.classList.toggle("on",k===i)});cap.textContent=sc[i]||"";clearTimeout(tm);fill.classList.remove("run");void fill.offsetWidth;if(playing&&i<S.length-1){fill.classList.add("run");tm=setTimeout(function(){go(i+1)},8000)}if("speechSynthesis" in window){speechSynthesis.cancel();if(voice){var u=new SpeechSynthesisUtterance(sc[i]||"");u.lang="id-ID";u.rate=.95;speechSynthesis.speak(u)}}}document.getElementById("prev").addEventListener("click",function(){go(i-1)});document.getElementById("next").addEventListener("click",function(){go(i+1)});document.getElementById("play").addEventListener("click",function(){playing=!playing;this.textContent=playing?"? Jeda":"? Putar";this.classList.toggle("on",playing);go(i)});document.getElementById("voice").addEventListener("click",function(){voice=!voice;this.textContent=voice?"?? Suara":"?? Suara";this.classList.toggle("on",voice);go(i)});go(0);})();<\/script></body></html>`;
  }

  function openMateriSD(jalurId, materiId) {
    const j = jalur.find((x) => x.id === (jalurId || previewId)) || jalur[0];
    if (!j) return showToast('Buat atau pilih jalur belajar terlebih dahulu.');
    const m = materiId ? (j.materi || []).find((x) => x.id === materiId) : null;
    const f = $('#formMateriSD');
    if (!f) return;
    f.reset();
    f.id.value = m ? m.id : '';
    f.jalurId.value = j.id;
    let sd = m?.sdSlide || null;
    if (!sd && m && j.jenjang === 'SD') {
      const found = findUserNode(j);
      const tasks = found?.data?.tasks || [];
      const idxMatch = String(m.id || '').match(/-m(\d+)$/);
      const bt = (idxMatch && tasks[Number(idxMatch[1]) - 1]) || tasks.find((t) => String(t.title || '').trim().toLowerCase() === String(m.judul || '').trim().toLowerCase());
      if (bt) {
        const arr = (v) => (v ? [].concat(v).filter(Boolean) : []);
        sd = {
          title: bt.title || m.judul || '',
          emoji: found.data.emoji || '??',
          desc: bt.desc || m.subjudul || '',
          materi: arr(bt.materi),
          hint: arr(bt.hint).length ? arr(bt.hint) : arr(bt.steps),
          sukses: arr(bt.sukses)
        };
      }
    }
    sd = sd || {};
    f.title.value = sd.title || m?.judul || '';
    f.emoji.value = sd.emoji || '??';
    f.desc.value = sd.desc || m?.subjudul || '';
    f.materiLines.value = Array.isArray(sd.materi) ? sd.materi.join('\n') : '';
    f.hintLines.value = Array.isArray(sd.hint) ? sd.hint.join('\n') : '';
    f.suksesLines.value = Array.isArray(sd.sukses) ? sd.sukses.join('\n') : '';
    f.publish.checked = m ? isTerbit(m) : true;
    $('#modalMateriSDTitle').textContent = m ? 'Edit Materi Video Slide (SD)' : 'Tambah Materi Video Slide (SD)';
    $('#modalMateriSDSub').textContent = `Modul: ${j.nama}`;
    toggleModal('modalMateriSD');
  }

  function readMateriSDForm() {
    const f = $('#formMateriSD');
    const lines = (v) => String(v || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    return {
      title: f.title.value.trim(),
      emoji: f.emoji.value.trim() || '??',
      desc: f.desc.value.trim(),
      materi: lines(f.materiLines.value),
      hint: lines(f.hintLines.value),
      sukses: lines(f.suksesLines.value)
    };
  }

  $('#btnPreviewMateriSD')?.addEventListener('click', () => {
    const sd = readMateriSDForm();
    if (!sd.title) return showToast('Isi Judul Materi terlebih dahulu untuk pratinjau.');
    DCEditor.preview({ srcdoc: buildSdSlideSrcdoc(sd), judul: sd.title }, Boolean($('#formMateriSD')?.publish?.checked));
  });

  $('#btnMateriSDToEditor')?.addEventListener('click', () => {
    const f = $('#formMateriSD');
    const jid = f?.jalurId?.value || '';
    const mid = f?.id?.value || '';
    toggleModal('modalMateriSD');
    openMateri(jid, mid, true);
  });

  $('#formMateriSD')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const j = jalur.find((x) => x.id === f.jalurId.value);
    if (!j) return;
    const sd = readMateriSDForm();
    const listHtml = sd.materi.length ? `<ul>${sd.materi.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
    const hintHtml = sd.hint.length ? `<ol>${sd.hint.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>` : '';
    const rec = {
      judul: sd.title,
      tipe: 'Video & Slide Interaktif',
      badge: 'Slide SD',
      subjudul: sd.desc,
      status: f.publish.checked ? 'terbit' : 'draft',
      sdSlide: sd,
      html: `<p>${esc(sd.desc)}</p>${listHtml}${hintHtml}`
    };
    const cur = f.id.value ? (j.materi || []).find((x) => x.id === f.id.value) : null;
    if (cur) Object.assign(cur, rec);
    else j.materi.push({ id: `${j.id}-m-${Date.now().toString(36)}`, durasi: '15 Mnt', tes: false, ...rec });
    if (!(await api.saveAll(jalur))) return;
    toggleModal('modalMateriSD');
    render();
    if (typeof renderPreview === 'function' && !$('#modalPreview').classList.contains('hidden')) renderPreview();
    showToast(f.publish.checked ? 'Materi Video Slide SD diterbitkan.' : 'Materi Video Slide SD disimpan sebagai draft.');
  });

  // ---------- TASK SCRATCH BUILDER (TAMBAH / EDIT TASK + GOALS JSON) ----------
  const BLOCK_PRESETS = [
    ['say,say_for_secs,think,think_for_secs', 'Blok Bicara / Berpikir (say / think)'],
    ['say,say_for_secs', 'Blok Bicara (say)'],
    ['think,think_for_secs', 'Blok Berpikir (think)'],
    ['move_steps,turn_right,turn_left,goto_xy,glide_xy,change_x,change_y', 'Blok Gerak (Motion)'],
    ['next_costume,switch_costume', 'Blok Kostum (next/switch costume)'],
    ['start_sound,play_sound_until_done', 'Blok Suara (start/play sound)'],
    ['wait_secs', 'Blok Tunggu (wait)'],
    ['set_var,change_var,show_var', 'Blok Variabel (Skor/Waktu)'],
    ['phys_enable,phys_jump', 'Blok Physics (Gravitasi/Lompat)'],
    ['ai_start_camera,ai_when_gesture,ai_start_voice,ai_when_hear', 'Blok AI Vision & Voice']
  ];

  function addTaskGoalRow(g) {
    const wrap = $('#taskGoalsBuilder');
    if (!wrap) return;
    const row = document.createElement('div');
    row.className = 'task-goal-row p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-blue-200/80 dark:border-slate-700 space-y-2';
    const rule = g?.requireLoop ? 'loop' : (typeof g?.minBlocks === 'number' ? 'min' : 'blocks');
    const blocksVal = rule === 'loop'
      ? (Array.isArray(g?.insideLoopBlocks) ? g.insideLoopBlocks.join(',') : '')
      : (Array.isArray(g?.requireBlocks) ? g.requireBlocks.join(',') : BLOCK_PRESETS[0][0]);
    const presetMatch = BLOCK_PRESETS.some(([v]) => v === blocksVal);
    row.innerHTML = `
      <div class="flex items-center gap-2">
        <select class="tg-rule px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold">
          <option value="blocks" ${rule === 'blocks' ? 'selected' : ''}>Wajib pakai blok</option>
          <option value="loop" ${rule === 'loop' ? 'selected' : ''}>Wajib pakai Loop (repeat/forever)</option>
          <option value="min" ${rule === 'min' ? 'selected' : ''}>Minimal jumlah blok</option>
        </select>
        <select class="tg-preset flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 ${rule === 'min' ? 'hidden' : ''}">
          <option value="" ${blocksVal === '' ? 'selected' : ''} class="${rule === 'loop' ? '' : 'hidden'}">Bebas (blok apa saja di dalam Loop)</option>
          ${BLOCK_PRESETS.map(([v, l]) => `<option value="${esc(v)}" ${v === blocksVal ? 'selected' : ''}>${esc(l)}</option>`).join('')}
          ${!presetMatch && blocksVal ? `<option value="${esc(blocksVal)}" selected>Custom (${esc(blocksVal)})</option>` : ''}
        </select>
        <input type="number" min="1" max="50" value="${Number(g?.minBlocks) || 3}" class="tg-min w-20 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 ${rule === 'min' ? '' : 'hidden'}" />
        <button type="button" class="tg-del dc-ib dc-ib-danger" title="Hapus syarat"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <input type="text" class="tg-text w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" placeholder="Teks checklist (contoh: Pakai 2 blok bicara atau lebih)" value="${esc(g?.text || '')}" />
    `;
    const ruleSel = row.querySelector('.tg-rule');
    const presetSel = row.querySelector('.tg-preset');
    const minInp = row.querySelector('.tg-min');
    const txtInp = row.querySelector('.tg-text');
    const syncTextPlaceholder = () => {
      if (txtInp.value.trim()) return;
      if (ruleSel.value === 'loop') txtInp.value = 'Gunakan blok perulangan (repeat / forever)';
      else if (ruleSel.value === 'min') txtInp.value = `Susun minimal ${minInp.value || 3} blok`;
      else txtInp.value = 'Pakai ' + (presetSel.options[presetSel.selectedIndex]?.text || 'blok yang diminta');
    };
    ruleSel.addEventListener('change', () => {
      const isMin = ruleSel.value === 'min';
      const isLoop = ruleSel.value === 'loop';
      presetSel.classList.toggle('hidden', isMin);
      minInp.classList.toggle('hidden', !isMin);
      const anyOpt = presetSel.querySelector('option[value=""]');
      if (anyOpt) anyOpt.classList.toggle('hidden', !isLoop);
      if (isLoop) presetSel.value = '';
      else if (presetSel.value === '') presetSel.value = BLOCK_PRESETS[0][0];
      txtInp.value = '';
      syncTextPlaceholder();
    });
    presetSel.addEventListener('change', () => { txtInp.value = ''; syncTextPlaceholder(); });
    row.querySelector('.tg-del').addEventListener('click', () => row.remove());
    if (!g?.text) syncTextPlaceholder();
    wrap.appendChild(row);
  }

  const RULES_3D = [
    ['minParts', 'Minimal jumlah benda di dunia', 'num', 1],
    ['minShapes', 'Minimal jumlah bentuk berbeda', 'num', 2],
    ['hasShape', 'Wajib ada bentuk tertentu', 'shape', 'box'],
    ['minColors', 'Minimal jumlah warna berbeda', 'num', 3],
    ['sizeChanged', 'Ada benda yang ukurannya diubah', 'none'],
    ['orbited', 'Sudah memutar pandangan (orbit)', 'none'],
    ['played', 'Sudah klik tombol ? Main', 'none'],
    ['walked', 'Sudah berjalan di mode Main (WASD)', 'none'],
    ['jumped', 'Sudah melompat di mode Main (Spasi)', 'none'],
    ['unanchored', 'Ada benda tidak Anchored (jatuh)', 'none']
  ];
  const SHAPES_3D = [
    ['box', '?? Balok (Box)'],
    ['sphere', '? Bola (Sphere)'],
    ['cyl', '?? Tabung (Cylinder)'],
    ['cone', '?? Kerucut (Cone)'],
    ['spawn', '? Tempat Muncul (SpawnLocation)']
  ];

  function addTask3dGoalRow(g) {
    const wrap = $('#task3dGoalsBuilder');
    if (!wrap) return;
    const row = document.createElement('div');
    row.className = 'task3d-goal-row p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-sky-200/80 dark:border-slate-700 space-y-2';
    const rule = (g && g.rule) || 'minParts';
    const meta = RULES_3D.find((r) => r[0] === rule) || RULES_3D[0];
    const numVal = Number(g?.minBlocks ?? g?.min) || meta[3] || 1;
    const shapeVal = (Array.isArray(g?.requireBlocks) && g.requireBlocks[0]) || g?.shape || 'box';
    row.innerHTML = `
      <div class="flex items-center gap-2">
        <select class="tg3-rule flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold">
          ${RULES_3D.map(([v, l]) => `<option value="${v}" ${v === rule ? 'selected' : ''}>${l}</option>`).join('')}
        </select>
        <input type="number" min="1" max="50" value="${numVal}" class="tg3-num w-20 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 ${meta[2] === 'num' ? '' : 'hidden'}" />
        <select class="tg3-shape px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 ${meta[2] === 'shape' ? '' : 'hidden'}">
          ${SHAPES_3D.map(([v, l]) => `<option value="${v}" ${v === shapeVal ? 'selected' : ''}>${l}</option>`).join('')}
        </select>
        <button type="button" class="tg3-del dc-ib dc-ib-danger" title="Hapus syarat"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <input type="text" class="tg3-text w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" placeholder="Teks checklist (contoh: Ada 1 benda di dunia)" value="${esc(g?.text || '')}" />
    `;
    const rSel = row.querySelector('.tg3-rule');
    const nInp = row.querySelector('.tg3-num');
    const sSel = row.querySelector('.tg3-shape');
    const tInp = row.querySelector('.tg3-text');
    const syncText = () => {
      const r = rSel.value;
      const n = Math.max(1, parseInt(nInp.value, 10) || 1);
      if (r === 'minParts') tInp.value = `Ada minimal ${n} benda di dunia`;
      else if (r === 'minShapes') tInp.value = `Ada ${n} bentuk yang berbeda`;
      else if (r === 'hasShape') tInp.value = `Ada ${(sSel.options[sSel.selectedIndex]?.text || 'benda').replace(/^[^\w]+/, '')}`;
      else if (r === 'minColors') tInp.value = `Ada minimal ${n} warna berbeda`;
      else if (r === 'sizeChanged') tInp.value = 'Ada benda yang ukurannya sudah diubah';
      else if (r === 'orbited') tInp.value = 'Kamu sudah memutar pandangan';
      else if (r === 'played') tInp.value = 'Kamu sudah klik ? Main';
      else if (r === 'walked') tInp.value = 'Kamu sudah berjalan';
      else if (r === 'jumped') tInp.value = 'Kamu sudah melompat';
      else if (r === 'unanchored') tInp.value = 'Ada benda yang tidak Anchored';
    };
    rSel.addEventListener('change', () => {
      const m = RULES_3D.find((x) => x[0] === rSel.value) || RULES_3D[0];
      nInp.classList.toggle('hidden', m[2] !== 'num');
      sSel.classList.toggle('hidden', m[2] !== 'shape');
      if (m[2] === 'num' && m[3]) nInp.value = m[3];
      syncText();
    });
    nInp.addEventListener('input', syncText);
    sSel.addEventListener('change', syncText);
    row.querySelector('.tg3-del').addEventListener('click', () => row.remove());
    if (!g?.text) syncText();
    wrap.appendChild(row);
  }

  const BUILTIN_3D_GOALS = {
    'g2-t1': [{ rule: 'minParts', min: 1, text: 'Ada 1 benda di dunia' }, { rule: 'orbited', text: 'Kamu sudah memutar pandangan' }],
    'g2-t2': [{ rule: 'minShapes', min: 4, text: 'Ada 4 bentuk yang berbeda' }, { rule: 'minParts', min: 4, text: 'Minimal 4 benda di dunia' }],
    'g2-t3': [{ rule: 'minColors', min: 3, text: 'Ada minimal 3 warna berbeda' }, { rule: 'sizeChanged', text: 'Ada benda yang ukurannya sudah diubah' }],
    'g2-t4': [{ rule: 'minParts', min: 3, text: 'Ada minimal 3 benda' }, { rule: 'hasShape', shape: 'box', text: 'Ada balok untuk dinding' }, { rule: 'hasShape', shape: 'cone', text: 'Ada atap kerucut' }],
    'g2-t5': [{ rule: 'minParts', min: 4, text: 'Menara punya minimal 4 tingkat' }, { rule: 'minColors', min: 3, text: 'Ada minimal 3 warna' }],
    'g2-t6': [{ rule: 'hasShape', shape: 'spawn', text: 'Ada Tempat Muncul' }, { rule: 'played', text: 'Kamu sudah klik ? Main' }],
    'g2-t7': [{ rule: 'minParts', min: 2, text: 'Minimal 2 benda' }, { rule: 'unanchored', text: 'Ada benda tidak Anchored yang jatuh' }, { rule: 'played', text: 'Kamu sudah klik ? Main' }],
    'g2-t8': [{ rule: 'hasShape', shape: 'spawn', text: 'Ada Tempat Muncul' }, { rule: 'minParts', min: 3, text: 'Ada minimal 3 benda' }, { rule: 'walked', text: 'Kamu sudah berjalan' }, { rule: 'jumped', text: 'Kamu sudah melompat' }]
  };

  function detectModuleEditorMode(j) {
    if (!j) return 'scratch';
    const ed = String(j.editorUrl || '').toLowerCase();
    const id = String(j.id || '').toLowerCase();
    const nm = String(j.nama || '').toLowerCase();
    if (ed.includes('editor3d') || id.includes('3d') || id.includes('roblox') || id.includes('game-dev') || nm.includes('3d') || nm.includes('roblox') || nm.includes('game dev') || (j.jenjang === 'SMP' && Number(tahapOf(j)) === 3)) return '3d';
    if (id === 'sd-website-development' || ed.includes('texteditor')) return 'web';
    if (j.jenjang === 'SD' || ed.includes('scratch')) return 'scratch';
    if (/^(py|pl|da)\d/.test(id) || id.includes('python') || nm.includes('python')) return 'python';
    return 'web';
  }

  function findBuiltinTaskSteps(j, t) {
    if (!j || !t) return [];
    const jName = String(j.nama || '').trim().toLowerCase();
    const tTitle = String(t.title || '').trim().toLowerCase();
    if (j.jenjang === 'SD' && window.LP_DATA && Array.isArray(window.LP_DATA.tahap)) {
      for (const th of window.LP_DATA.tahap) {
        for (const pb of th.pembelajaran || []) {
          if (pb.id === j.id || String(pb.judul || '').trim().toLowerCase() === jName) {
            const mt = (pb.tasks || []).find((x) => x.id === t.id || String(x.title || '').trim().toLowerCase() === tTitle);
            if (mt && Array.isArray(mt.steps) && mt.steps.length) return mt.steps;
            if (mt && Array.isArray(mt.langkah) && mt.langkah.length) return mt.langkah;
          }
        }
      }
    }
    const tracks = (j.jenjang === 'SMK' ? window.LP_SMAK : window.LP_SMP) || [];
    for (const tr of tracks) {
      for (const nd of tr.nodes || []) {
        if (nd.id === j.id || String(nd.title || '').trim().toLowerCase() === jName) {
          const mt = (nd.tasks || []).find((x) => x.id === t.id || String(x.judul || '').trim().toLowerCase() === tTitle);
          if (mt && Array.isArray(mt.langkah) && mt.langkah.length) return mt.langkah;
        }
      }
    }
    return [];
  }

  const BUILTIN_TASK_GOALS = {
    'p1-t1': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Sambungkan blok "move 10 steps" di bawahnya', requireBlocks: ['move_steps', 'turn_right', 'turn_left', 'goto_xy', 'glide_xy', 'change_x', 'change_y'] }],
    'p1-t2': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Pakai blok "switch backdrop" atau "next backdrop"', requireBlocks: ['switch_backdrop', 'next_backdrop'] }],
    'p1-t3': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Pakai 2 blok bicara atau lebih (say / think)', requireBlocks: ['say', 'say_for_secs', 'think', 'think_for_secs'] }],
    'p1-t4': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Ada blok aksi (Motion / Looks)', requireBlocks: ['move_steps', 'turn_right', 'turn_left', 'goto_xy', 'glide_xy', 'change_x', 'change_y'] }, { text: 'Ada blok Sound di rangkaian yang sama', requireBlocks: ['start_sound', 'play_sound_until_done'] }],
    'p1-t5': [
      { rule: 'flag', text: 'Pakai blok "when ?? clicked"' },
      { text: 'Ada blok gerak (Motion)', requireBlocks: ['move_steps', 'turn_right', 'turn_left', 'goto_xy', 'glide_xy', 'change_x', 'change_y'] },
      { text: 'Ada blok bicara (say / think)', requireBlocks: ['say', 'say_for_secs', 'think', 'think_for_secs'] },
      { text: 'Ada blok suara (Sound)', requireBlocks: ['start_sound', 'play_sound_until_done'] }
    ],
    'p2-t1': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Ada minimal 2 blok color effect', requireBlocks: ['change_graphic_effect', 'set_graphic_effect'] }],
    'p2-t2': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Pakai blok kostum (next / switch costume)', requireBlocks: ['next_costume', 'switch_costume'] }],
    'p2-t3': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Ada repeat berisi blok efek/ukuran', requireLoop: true, insideLoopBlocks: ['change_graphic_effect', 'set_graphic_effect', 'change_size', 'set_size'] }],
    'p2-t4': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Ada blok glide', requireBlocks: ['glide_xy', 'glide_random'] }],
    'p2-t5': [
      { rule: 'flag', text: 'Pakai blok "when ?? clicked"' },
      { text: 'Ada repeat berisi blok Motion', requireLoop: true, insideLoopBlocks: ['move_steps', 'turn_right', 'turn_left', 'goto_xy', 'glide_xy', 'change_x', 'change_y'] },
      { text: 'Ada blok bicara (say / think)', requireBlocks: ['say', 'say_for_secs', 'think', 'think_for_secs'] }
    ],
    'p3-t1': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Pakai blok gerak (Motion)', requireBlocks: ['move_steps', 'turn_right', 'turn_left', 'goto_xy', 'glide_xy', 'change_x', 'change_y'] }],
    'p3-t2': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Susun minimal 4 blok kontrol/gerak', minBlocks: 4 }],
    'p3-t3': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Pakai blok tampilan (Looks)', requireBlocks: ['say', 'say_for_secs', 'think', 'think_for_secs'] }],
    'p3-t4': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Pakai blok ubah ukuran (size)', requireBlocks: ['change_size', 'set_size'] }],
    'p3-t5': [
      { rule: 'flag', text: 'Pakai blok "when ?? clicked"' },
      { text: 'Ada blok gerak (Motion)', requireBlocks: ['move_steps', 'turn_right', 'turn_left', 'goto_xy', 'glide_xy', 'change_x', 'change_y'] },
      { text: 'Ada blok suara (Sound)', requireBlocks: ['start_sound', 'play_sound_until_done'] }
    ],
    'p4-t1': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Ada blok variabel (set / show variable)', requireBlocks: ['set_var', 'change_var', 'show_var'] }],
    'p4-t2': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Ada repeat berisi change variable', requireLoop: true, insideLoopBlocks: ['set_var', 'change_var', 'show_var'] }],
    'p4-t3': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Ada repeat dengan kontrol/aksi', requireLoop: true }],
    'p4-t4': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Susun minimal 4 blok kondisi & aksi', minBlocks: 4 }],
    'p4-t5': [
      { rule: 'flag', text: 'Pakai blok "when ?? clicked"' },
      { text: 'Ada repeat berisi change variable', requireLoop: true, insideLoopBlocks: ['set_var', 'change_var', 'show_var'] },
      { text: 'Ada blok bicara (say / think)', requireBlocks: ['say', 'say_for_secs', 'think', 'think_for_secs'] }
    ],
    'p5-t1': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Ada blok bicara (say / think)', requireBlocks: ['say', 'say_for_secs', 'think', 'think_for_secs'] }],
    'p5-t2': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Ada blok tunggu (wait)', requireBlocks: ['wait_secs'] }],
    'p5-t3': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Ada blok bicara (say / think)', requireBlocks: ['say', 'say_for_secs', 'think', 'think_for_secs'] }],
    'p5-t4': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Ada repeat berisi gerak', requireLoop: true, insideLoopBlocks: ['move_steps', 'turn_right', 'turn_left', 'goto_xy', 'glide_xy', 'change_x', 'change_y'] }, { text: 'Ada blok suara', requireBlocks: ['start_sound', 'play_sound_until_done'] }],
    'p5-t5': [
      { rule: 'flag', text: 'Pakai blok "when ?? clicked"' },
      { text: 'Ada blok bicara (say / think)', requireBlocks: ['say', 'say_for_secs', 'think', 'think_for_secs'] },
      { text: 'Ada blok suara', requireBlocks: ['start_sound', 'play_sound_until_done'] },
      { text: 'Ada repeat', requireLoop: true }
    ],
    'g1-t1': [
      { rule: 'flag', text: 'Pakai blok "when ?? clicked"' },
      { text: 'Ada repeat berisi next costume', requireLoop: true, insideLoopBlocks: ['next_costume', 'switch_costume'] },
      { text: 'Ada blok gerak (move)', requireBlocks: ['move_steps', 'turn_right', 'turn_left', 'goto_xy', 'glide_xy', 'change_x', 'change_y'] }
    ],
    'g1-t2': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Ada blok gerak (Motion)', requireBlocks: ['move_steps', 'turn_right', 'turn_left', 'goto_xy', 'glide_xy', 'change_x', 'change_y'] }],
    'g1-t3': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Ada blok variabel skor', requireBlocks: ['set_var', 'change_var', 'show_var'] }],
    'g1-t4': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Ada repeat berisi wait', requireLoop: true, insideLoopBlocks: ['wait_secs'] }],
    'g1-t5': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Ada repeat berisi wait', requireLoop: true, insideLoopBlocks: ['wait_secs'] }, { text: 'Ada blok variabel', requireBlocks: ['set_var', 'change_var', 'show_var'] }],
    'g1-t6': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Ada blok kostum', requireBlocks: ['next_costume', 'switch_costume'] }, { text: 'Ada blok wait', requireBlocks: ['wait_secs'] }],

    // --- Goals baru untuk 3 Learning Path Editor3D ---
    '3d-t1': [{ rule: 'minParts', min: 1, text: 'Ada minimal 1 benda di dunia 3D' }, { rule: 'orbited', text: 'Kamu sudah memutar pandangan' }],
    '3d-t2': [{ rule: 'minShapes', min: 4, text: 'Ada 4 bentuk yang berbeda' }, { rule: 'minParts', min: 4, text: 'Minimal 4 benda di dunia 3D' }],
    '3d-t3': [{ rule: 'minColors', min: 3, text: 'Ada minimal 3 warna berbeda' }, { rule: 'sizeChanged', text: 'Ada benda yang ukurannya sudah diubah' }],
    '3d-t4': [{ rule: 'minParts', min: 3, text: 'Ada minimal 3 benda' }, { rule: 'hasShape', shape: 'box', text: 'Ada balok untuk dinding' }, { rule: 'hasShape', shape: 'cone', text: 'Ada atap kerucut' }],
    '3d-t5': [{ rule: 'minParts', min: 4, text: 'Menara punya minimal 4 tingkat' }, { rule: 'minColors', min: 3, text: 'Ada minimal 3 warna' }],
    'game-t1': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Ada blok gerak (Motion)', requireBlocks: ['move_steps', 'turn_right', 'turn_left', 'goto_xy', 'glide_xy', 'change_x', 'change_y'] }, { text: 'Ada blok variabel skor', requireBlocks: ['set_var', 'change_var', 'show_var'] }],
    'game-t2': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Ada repeat berisi next costume', requireLoop: true, insideLoopBlocks: ['next_costume', 'switch_costume'] }, { text: 'Ada blok gerak (Motion)', requireBlocks: ['move_steps', 'turn_right', 'turn_left', 'goto_xy', 'glide_xy', 'change_x', 'change_y'] }],
    'game-t3': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Ada blok variabel skor', requireBlocks: ['set_var', 'change_var', 'show_var'] }],
    'game-t4': [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }, { text: 'Ada repeat berisi change variable', requireLoop: true, insideLoopBlocks: ['set_var', 'change_var', 'show_var'] }],
    'game-t5': [
      { rule: 'flag', text: 'Pakai blok "when ?? clicked"' },
      { text: 'Ada bloc gerak (Motion)', requireBlocks: ['move_steps', 'turn_right', 'turn_left', 'goto_xy', 'glide_xy', 'change_x', 'change_y'] },
      { text: 'Ada bloc suara (Sound)', requireBlocks: ['start_sound', 'play_sound_until_done'] }
    ]
  };

  function openTaskModal(jalurId, taskId) {
    const j = jalur.find((x) => x.id === (jalurId || previewId)) || jalur[0];
    if (!j) return showToast('Buat atau pilih jalur belajar terlebih dahulu.');
    const t = taskId ? (j.tasks || []).find((x) => x.id === taskId) : null;
    const f = $('#formTask');
    if (!f) return;
    f.reset();
    f.id.value = t ? t.id : '';
    f.jalurId.value = j.id;
    f.title.value = t ? t.title : '';
    f.label.value = t ? (t.label || 'Berkreasi') : 'Berkreasi';
    f.desc.value = t ? (t.desc || '') : '';
    f.poin.value = t ? (Number(t.poin) || 15) : 15;
    f.hint.value = t ? (t.hint || '') : '';
    const mode = detectModuleEditorMode(j);
    const modeName = mode === 'python' ? 'Task Python' : mode === '3d' ? 'Task 3D Editor' : mode === 'web' ? 'Task Web / Kode' : 'Task Scratch';
    $('#modalTaskTitle').textContent = (t ? 'Edit ' : 'Tambah ') + modeName;
    $('#modalTaskSub').textContent = mode === '3d'
      ? `Modul: ${j.nama} · Atur langkah & syarat cek otomatis di 3D Editor.`
      : mode === 'scratch'
        ? `Modul: ${j.nama} · Atur tantangan & syarat cek otomatis di editor Scratch.`
        : `Modul: ${j.nama} · Atur langkah praktik di editor.`;

    const scratchSec = $('#taskScratchSection');
    const sec3d = $('#task3dSection');
    const codeSec = $('#taskCodeSection');
    if (scratchSec) scratchSec.classList.toggle('hidden', mode !== 'scratch');
    if (sec3d) sec3d.classList.toggle('hidden', mode !== '3d');
    if (codeSec) codeSec.classList.toggle('hidden', mode === 'scratch' || mode === '3d');
    if ($('#taskStepsLines')) {
      let steps = Array.isArray(t?.goals) ? t.goals.map((g) => g?.text).filter(Boolean) : [];
      if (!steps.length && t) steps = findBuiltinTaskSteps(j, t);
      $('#taskStepsLines').value = steps.join('\n');
    }
    if ($('#task3dStepsLines')) {
      const goalSteps = Array.isArray(t?.goals) ? t.goals.filter((g) => g && g.rule === 'step' && g.text).map((g) => g.text) : [];
      let steps3d = Array.isArray(t?.langkah) && t.langkah.length ? t.langkah : (goalSteps.length ? goalSteps : (t ? findBuiltinTaskSteps(j, t) : []));
      $('#task3dStepsLines').value = steps3d.join('\n');
    }

    const matSel = $('#taskMateriSelect');
    if (matSel) {
      const mats = Array.isArray(j.materi) ? j.materi : [];
      matSel.innerHTML = '<option value="">-- Otomatis / Urutan Akhir --</option>' +
        mats.map((m, idx) => `<option value="${esc(m.id)}">${idx + 1}. ${esc(m.judul || 'Materi')}</option>`).join('');
      if (t) {
        const tIdx = (j.tasks || []).indexOf(t);
        const byTitle = mats.find((m) => String(m.judul || '').trim().toLowerCase() === String(t.title || '').trim().toLowerCase());
        const byIdx = tIdx >= 0 && mats[tIdx] ? mats[tIdx] : null;
        const matched = byTitle || byIdx;
        if (matched) matSel.value = matched.id;
      }
    }

    if (mode === '3d') {
      const goals3d = (Array.isArray(t?.goals) && t.goals.some((g) => g && g.rule && g.rule !== 'step'))
        ? t.goals.filter((g) => g && g.rule && g.rule !== 'step')
        : (t && BUILTIN_3D_GOALS[t.id] ? BUILTIN_3D_GOALS[t.id] : [{ rule: 'minParts', minBlocks: 1, text: 'Ada minimal 1 benda di dunia' }]);
      if ($('#task3dGoalsBuilder')) {
        $('#task3dGoalsBuilder').innerHTML = '';
        goals3d.forEach((g) => addTask3dGoalRow(g));
      }
    } else {
      const rawGoals = Array.isArray(t?.goals) ? t.goals : [{ rule: 'flag', text: 'Pakai blok "when ?? clicked"' }];
      const goals = (t && rawGoals.length <= 1 && rawGoals[0]?.rule === 'flag' && BUILTIN_TASK_GOALS[t.id])
        ? BUILTIN_TASK_GOALS[t.id]
        : rawGoals;
      const hasFlag = goals.some((g) => g.rule === 'flag');
      $('#taskGoalFlag').checked = hasFlag;
      $('#taskGoalsBuilder').innerHTML = '';
      goals.filter((g) => g.rule !== 'flag').forEach((g) => addTaskGoalRow(g));
    }
    toggleModal('modalTask');
  }

  $('#btnAddTaskGoal')?.addEventListener('click', () => addTaskGoalRow(null));
  $('#btnAddTask3dGoal')?.addEventListener('click', () => addTask3dGoalRow(null));
  $('#formTask')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const j = jalur.find((x) => x.id === f.jalurId.value);
    if (!j) return;
    j.tasks = Array.isArray(j.tasks) ? j.tasks : [];

    const mode = detectModuleEditorMode(j);
    const goals = [];
    let langkah = [];
    if (mode === 'scratch') {
      if ($('#taskGoalFlag')?.checked) {
        goals.push({ rule: 'flag', text: 'Pakai blok "when ?? clicked"' });
      }
      document.querySelectorAll('#taskGoalsBuilder .task-goal-row').forEach((row) => {
        const rule = row.querySelector('.tg-rule').value;
        const text = row.querySelector('.tg-text').value.trim() || 'Syarat tugas';
        if (rule === 'min') {
          goals.push({ text, minBlocks: Math.max(1, parseInt(row.querySelector('.tg-min').value, 10) || 3) });
        } else if (rule === 'loop') {
          const blks = row.querySelector('.tg-preset').value.split(',').filter(Boolean);
          goals.push(blks.length ? { text, requireLoop: true, insideLoopBlocks: blks } : { text, requireLoop: true });
        } else {
          const blks = row.querySelector('.tg-preset').value.split(',').filter(Boolean);
          if (blks.length) goals.push({ text, requireBlocks: blks });
        }
      });
    } else if (mode === '3d') {
      langkah = String($('#task3dStepsLines')?.value || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      langkah.forEach((text) => goals.push({ rule: 'step', text }));
      document.querySelectorAll('#task3dGoalsBuilder .task3d-goal-row').forEach((row) => {
        const rule = row.querySelector('.tg3-rule').value;
        const text = row.querySelector('.tg3-text').value.trim() || 'Selesaikan syarat 3D';
        const gObj = { rule, text };
        const m = RULES_3D.find((x) => x[0] === rule);
        if (m && m[2] === 'num') gObj.minBlocks = Math.max(1, parseInt(row.querySelector('.tg3-num').value, 10) || 1);
        else if (m && m[2] === 'shape') gObj.requireBlocks = [row.querySelector('.tg3-shape').value || 'box'];
        goals.push(gObj);
      });
    } else {
      const lines = String($('#taskStepsLines')?.value || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      lines.forEach((text) => goals.push({ text }));
    }

    const rec = {
      id: f.id.value || (j.id + '-t' + (j.tasks.length + 1) + '-' + Date.now().toString(36).slice(-3)),
      title: f.title.value.trim(),
      label: f.label.value,
      desc: f.desc.value.trim(),
      poin: Math.max(0, parseInt(f.poin.value, 10) || 0),
      hint: f.hint.value.trim(),
      type: mode === 'scratch' ? 'interactive' : mode,
      goals
    };
    if (mode === '3d' && langkah.length) rec.langkah = langkah;

    const idx = f.id.value ? j.tasks.findIndex((x) => x.id === f.id.value) : -1;
    if (idx >= 0) {
      j.tasks[idx] = rec;
    } else {
      const selectedMatId = f.materiId ? f.materiId.value : '';
      const matIdx = selectedMatId && Array.isArray(j.materi) ? j.materi.findIndex((m) => m.id === selectedMatId) : -1;
      if (matIdx >= 0) {
        const insertAt = Math.min(matIdx, j.tasks.length);
        j.tasks.splice(insertAt, 0, rec);
      } else {
        j.tasks.push(rec);
      }
    }

    saveTasksCache(jalur);
    await api.saveAll(jalur);
    toggleModal('modalTask');
    renderPreview();
    showToast(idx >= 0 ? 'Task Scratch diperbarui.' : 'Task Scratch ditambahkan.');
  });

  function findMateri(key) {
    const [jid, mid] = key.split('|'), j = jalur.find((x) => x.id === jid);
    return { j, m: j && j.materi.find((x) => x.id === mid) };
  }
  // Lihat materi persis seperti tampilan siswa
  async function previewMateri(key) {
    const { m } = findMateri(key); if (!m) return;
    if (m.sdSlide) {
      return DCEditor.preview({ srcdoc: buildSdSlideSrcdoc(m.sdSlide), judul: m.judul }, isTerbit(m));
    }
    if (m.sourceUrl && m.sourceUrl.includes('/SD/materi/sd.html')) {
      const u = new URL(m.sourceUrl, location.origin);
      const taskId = u.searchParams.get('task') || '';
      const jd = window.LP_DATA;
      let taskObj = null, jlObj = null;
      if (jd && Array.isArray(jd.tahap)) {
        for (const th of jd.tahap) {
          for (const pb of (th.pembelajaran || [])) {
            (pb.tasks || []).forEach((x, idx) => {
              const xid = x.id || `${pb.id}-t${idx + 1}`;
              if (xid === taskId) { taskObj = x; jlObj = pb; }
            });
          }
        }
      }
      if (taskObj && jlObj) {
        const arr = (v) => (v ? [].concat(v).filter(Boolean) : []);
        const learn = arr(taskObj.materi);
        const steps = arr(taskObj.hint).length ? arr(taskObj.hint) : arr(taskObj.steps);
        const ok = arr(taskObj.sukses);
        const sc = [
          { h: taskObj.title, e: jlObj.emoji || '??', say: 'Halo! Hari ini kita belajar ' + taskObj.title + '. ' + (taskObj.desc || '') },
          { h: 'Yang Akan Kamu Pelajari', l: learn, say: 'Ini yang akan kamu pelajari: ' + learn.join('. ') + '.' }
        ];
        if (steps.length) sc.push({ h: 'Cara Mengerjakan', l: steps, say: 'Ikuti langkah ini ya. ' + steps.join('. ') });
        if (ok.length) sc.push({ h: 'Tandanya Berhasil', l: ok, g: 1, say: 'Kamu berhasil kalau: ' + ok.join('. ') });
        sc.push({ h: 'Kamu Siap! ??', e: '??', go: 1, say: 'Kamu sudah siap! Klik tombol hijau untuk mulai mengerjakan ' + taskObj.title + '.' });
        const scenesHtml = sc.map((s) => `<section class="scene"><h2>${esc(s.h)}</h2>${s.e ? `<div class="big">${s.e}</div>` : ''}${s.l ? `<ul class="list${s.g ? ' g' : ''}">${s.l.map((x, i) => `<li style="animation-delay:${0.6 + i * 1.4}s">${esc(x)}</li>`).join('')}</ul>` : ''}${s.go ? `<span class="go">Mulai Task ??</span>` : ''}</section>`).join('');
        const srcdoc = `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><style>*{box-sizing:border-box}html,body{height:100%}body{margin:0;font-family:"Trebuchet MS","Nunito",Arial,sans-serif;color:#2b3350;background:linear-gradient(180deg,#e8f4ff,#fff8e8);display:flex;flex-direction:column;align-items:center;padding:12px}.top{width:min(860px,100%);display:flex;align-items:center;gap:10px;margin-bottom:8px}.top img{width:34px;height:34px;object-fit:contain}.top h1{flex:1;margin:0;font-size:18px}.player{width:min(860px,100%);flex:1;max-height:560px;min-height:380px;background:#fff;border-radius:24px;box-shadow:0 8px 24px rgba(60,80,140,.15);overflow:hidden;display:flex;flex-direction:column}.bar{height:6px;background:#e3e9ff}.bar i{display:block;height:100%;width:0;background:#6d7eea}.bar i.run{animation:fill 8s linear forwards}@keyframes fill{to{width:100%}}.scene{display:none;flex:1;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px;text-align:center}.scene.on{display:flex}h2{margin:0;font-size:clamp(22px,4vw,32px);color:#5a6bd8}.big{font-size:84px;animation:bob 1.2s infinite alternate}@keyframes bob{to{transform:translateY(-14px) rotate(4deg)}}.list{list-style:none;padding:0;margin:0;display:grid;gap:10px;width:min(560px,92%)}.list li{background:#fff4d6;color:#8a5a00;font-weight:bold;font-size:clamp(15px,2.2vw,18px);padding:10px 16px;border-radius:16px;opacity:0;transform:scale(.6);text-align:left}.scene.on .list li{animation:pop .5s forwards}@keyframes pop{to{opacity:1;transform:scale(1)}}.list.g li{background:#e6f8ee;color:#1e8f52}.go{display:inline-block;background:#34c06f;color:#fff;font-weight:bold;font-size:18px;padding:12px 26px;border-radius:18px;box-shadow:0 4px 0 rgba(0,0,0,.15)}.cap{padding:12px 20px;background:#f3f5fd;font-size:clamp(15px,2.2vw,18px);min-height:68px;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.45}.ctl{display:flex;gap:8px;align-items:center;justify-content:center;padding:10px;background:#fff;flex-wrap:wrap}.ctl button{border:0;background:#eef1ff;color:#5a6bd8;font:inherit;font-weight:bold;padding:9px 14px;border-radius:12px;cursor:pointer}.ctl button.on{background:#6d7eea;color:#fff}.dots{display:flex;gap:6px;margin:0 8px}.dots i{width:10px;height:10px;border-radius:50%;background:#d6dcf5}.dots i.on{background:#6d7eea}</style></head><body><div class="top"><img src="${location.origin}/Assets/logo.webp" alt=""><h1>${esc((jlObj.emoji || '??') + ' Materi • ' + taskObj.title)}</h1></div><div class="player"><div class="bar"><i id="fill"></i></div><div id="scenes" style="flex:1;display:flex;flex-direction:column">${scenesHtml}</div><div class="cap" id="cap"></div><div class="ctl"><button type="button" id="prev">?</button><button type="button" id="play" class="on">? Jeda</button><button type="button" id="next">?</button><span class="dots" id="dots"></span><button type="button" id="voice">?? Suara</button></div></div><script>(function(){var sc=${JSON.stringify(sc.map((s) => s.say))},box=document.getElementById("scenes"),S=[].slice.call(box.children),cap=document.getElementById("cap"),fill=document.getElementById("fill"),dots=document.getElementById("dots"),i=0,tm,playing=true,voice=false;S.forEach(function(){dots.appendChild(document.createElement("i"))});function go(n){i=Math.max(0,Math.min(S.length-1,n));S.forEach(function(s,k){s.classList.toggle("on",k===i)});[].forEach.call(dots.children,function(d,k){d.classList.toggle("on",k===i)});cap.textContent=sc[i]||"";clearTimeout(tm);fill.classList.remove("run");void fill.offsetWidth;if(playing&&i<S.length-1){fill.classList.add("run");tm=setTimeout(function(){go(i+1)},8000)}if("speechSynthesis" in window){speechSynthesis.cancel();if(voice){var u=new SpeechSynthesisUtterance(sc[i]||"");u.lang="id-ID";u.rate=.95;speechSynthesis.speak(u)}}}document.getElementById("prev").addEventListener("click",function(){go(i-1)});document.getElementById("next").addEventListener("click",function(){go(i+1)});document.getElementById("play").addEventListener("click",function(){playing=!playing;this.textContent=playing?"? Jeda":"? Putar";this.classList.toggle("on",playing);go(i)});document.getElementById("voice").addEventListener("click",function(){voice=!voice;this.textContent=voice?"?? Suara":"?? Suara";this.classList.toggle("on",voice);go(i)});go(0);})();<\/script></body></html>`;
        return DCEditor.preview({ srcdoc, judul: m.judul }, isTerbit(m));
      }
    }
    await hydrateMateriFromSource(m);
    if (!m.html) return showToast('Materi ini belum punya isi. Klik ikon pensil untuk menulisnya.');
    DCEditor.preview({ badge: m.badge, judul: m.judul, subjudul: m.subjudul, html: m.html, headerStyle: m.headerStyle }, isTerbit(m));
  }
  // Unggah (jadi tersedia) / tarik kembali ke draft
  async function togglePublish(key) {
    const { m } = findMateri(key); if (!m) return;
    if (isTerbit(m)) {
      if (!(await dcConfirm({ title: 'Tarik materi ke draft?', message: 'Materi akan disembunyikan dari siswa sampai kamu mengunggahnya lagi.', detail: m.judul, confirmText: 'Tarik ke draft', cancelText: 'Biarkan tersedia', tone: 'warning' }))) return;
      m.status = 'draft';
    } else {
      if (!m.html) return showToast('Materi belum punya isi. Tulis dulu lewat ikon pensil sebelum diunggah.');
      m.status = 'terbit';
    }
    await api.saveAll(jalur); render();
    showToast(isTerbit(m) ? 'Materi diunggah dan tersedia untuk siswa.' : 'Materi ditarik ke draft.');
  }

  // ---------- EXPORT ----------
  function exportKurikulum() {
    const blob = new Blob([JSON.stringify({ tahap: tahapList, jalur }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'kurikulum-ruang-kka.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    showToast('Kurikulum diexport ke JSON.');
  }

  // ---------- VIEW SWITCH ----------
  const ON = ['text-sky-700', 'dark:text-sky-300', 'bg-sky-50', 'dark:bg-sky-500/10', 'font-semibold', 'is-active'];
  const OFF = ['text-slate-600', 'dark:text-slate-400', 'font-medium'];
  // URL bersih: /admin/dashboard, /admin/siswa, dst. (server harus mengarahkan path ini ke index.html)
  const VIEWS = [
    'dashboard', 'kurikulum', 'materi', 'tahap', 'plugin', 'siswa', 'badge', 'tugas',
    'instruktur', 'finance', 'finance-siswa', 'finance-bayar', 'finance-invoice',
    'finance-paket', 'finance-promo', 'finance-pemasukan', 'finance-pengeluaran',
    'finance-payroll', 'finance-anggaran', 'finance-setting',
    'jadwal', 'pengaturan', 'akses', 'profil'
  ];
  const BASE = ((location.pathname.match(/^(.*?\/admin)(?:\/|$)/) || [])[1] || '/admin') + '/';
  function viewFromUrl() {
    const seg = location.pathname.slice(BASE.length).split('/')[0];
    if (VIEWS.includes(seg)) return seg;
    const h = location.hash.slice(1); // tautan lama: /admin/#siswa
    return VIEWS.includes(h) ? h : 'dashboard';
  }
  function showView(name, mode) {
    $('#view-dashboard').classList.toggle('hidden', name !== 'dashboard');
    $('#view-kurikulum').classList.toggle('hidden', name !== 'kurikulum');
    $('#view-tahap').classList.toggle('hidden', name !== 'tahap');
    const vPlugin = $('#view-plugin'); if (vPlugin) vPlugin.classList.toggle('hidden', name !== 'plugin');
    const vSiswa = $('#view-siswa'); if (vSiswa) vSiswa.classList.toggle('hidden', name !== 'siswa');
    [
      'badge', 'tugas', 'materi', 'instruktur',
      'finance', 'finance-siswa', 'finance-bayar', 'finance-invoice',
      'finance-paket', 'finance-promo', 'finance-pemasukan', 'finance-pengeluaran',
      'finance-payroll', 'finance-anggaran', 'finance-setting',
      'jadwal', 'pengaturan', 'akses', 'profil'
    ].forEach((n) => { const el = $('#view-' + n); if (el) el.classList.toggle('hidden', name !== n); });
    document.querySelectorAll('[data-view]').forEach((a) => {
      const active = a.dataset.view === name;
      a.classList.remove(...(active ? OFF : ON)); a.classList.add(...(active ? ON : OFF));
    });
    const target = BASE + name;
    if (mode !== 'none' && (location.pathname !== target || location.hash)) history[mode === 'replace' ? 'replaceState' : 'pushState'](null, '', target);
    document.body.classList.remove('sb-open');
    window.dispatchEvent(new CustomEvent('dc:view', { detail: name }));
  }

  document.addEventListener('click', async (e) => {
    const v = e.target.closest('[data-view]'); if (v) { e.preventDefault(); return showView(v.dataset.view); }
    const io = e.target.closest('[data-ikon-open]'); if (io) return openIkon(io.closest('form'));
    const ip = e.target.closest('[data-ikon-pick]'); if (ip) return pickIkon(ip.dataset.ikonPick);
    const pt = e.target.closest('[data-prevtab]'); if (pt) return switchPrevTab(pt.dataset.prevtab);
    const a = e.target.closest('[data-act]');
    if (a) {
      const act = a.dataset.act;
      if (act === 'new-jalur') return openJalur();
      if (act === 'new-jenjang') return openJenjang();
      if (act === 'new-tahap') return openTahap();
      if (act === 'export') return exportKurikulum();
      if (act === 'new-materi') {
        const inPreview = !$('#modalPreview').classList.contains('hidden');
        if (inPreview) toggleModal('modalPreview');
        return openMateri(inPreview ? previewId : '');
      }
      if (act === 'new-task') return openTaskModal(previewId, '');
    }
    const et = e.target.closest('[data-etask]');
    if (et) { const [jid, tid] = et.dataset.etask.split('|'); return openTaskModal(jid, tid); }
    const dt = e.target.closest('[data-deltask]');
    if (dt) {
      const [jid, tid] = dt.dataset.deltask.split('|');
      const j = jalur.find((x) => x.id === jid);
      const t = j && (j.tasks || []).find((x) => x.id === tid);
      if (t) dcConfirm({ title: 'Hapus Task Scratch?', message: 'Task ini akan dihapus dari modul.', detail: t.title, confirmText: 'Ya, hapus', tone: 'danger' })
        .then(async (ok) => { if (!ok) return; j.tasks = j.tasks.filter((x) => x.id !== tid); saveTasksCache(jalur); await api.saveAll(jalur); renderPreview(); showToast('Task Scratch dihapus.'); });
      return;
    }
    const ajt = e.target.closest('[data-add-jalur-tahap]');
    if (ajt) { const [jn, th] = ajt.dataset.addJalurTahap.split('|'); return openJalur(null, { jenjang: jn, tahap: Number(th) }); }
    if (!e.target.closest('#view-kurikulum, #modalPreview')) return;
    const pv = e.target.closest('[data-prev]'); if (pv) return openPreview(pv.dataset.prev);
    const jne = e.target.closest('[data-jnedit]'); if (jne) return openJenjang(jne.dataset.jnedit);
    const jnd = e.target.closest('[data-jndel]'); if (jnd) return removeJenjang(jnd.dataset.jndel);
    const te = e.target.closest('[data-tedit]'); if (te) return openTahap(te.dataset.tedit);
    const td = e.target.closest('[data-tdel]'); if (td) return removeTahap(td.dataset.tdel);
    const ed = e.target.closest('[data-edit]'); if (ed) return openJalur(ed.dataset.edit);
    const dl = e.target.closest('[data-del]'); if (dl) return removeJalur(dl.dataset.del);
    const vm = e.target.closest('[data-vmat]'); if (vm) return previewMateri(vm.dataset.vmat);
    const pm = e.target.closest('[data-pubmat]'); if (pm) return togglePublish(pm.dataset.pubmat);
    const em = e.target.closest('[data-emat]');
    if (em) { const [jid, mid] = em.dataset.emat.split('|'); return openMateri(jid, mid); }
    const dm = e.target.closest('[data-delmat]');
    if (dm) {
      const [jid, mid] = dm.dataset.delmat.split('|');
      const j = jalur.find((x) => x.id === jid), m = j && j.materi.find((x) => x.id === mid);
      if (m) dcConfirm({ title: 'Hapus materi ini?', message: 'Materi akan dihapus permanen dan tidak bisa dikembalikan.', detail: m.judul, confirmText: 'Ya, hapus', tone: 'danger' })
        .then(async (ok) => { if (!ok) return; j.materi = j.materi.filter((x) => x.id !== mid); if (!(await api.saveAll(jalur))) return; render(); showToast('Materi dihapus.'); });
      return;
    }
    const mt = e.target.closest('[data-metric]'); if (mt) return pickMetric(mt.dataset.metric);
    const fl = e.target.closest('[data-filter]'); if (fl) { filter = fl.dataset.filter; render(); }
  });

  $('#kurSearch').addEventListener('input', (e) => { query = e.target.value; render(); });
  $('#kurSort').addEventListener('change', (e) => { sortBy = e.target.value; render(); });
  function pickMetric(key) {
    if (key === 'modul') { filter = 'all'; query = ''; sortBy = 'default'; onlyCapstone = false; }
    else if (key === 'lab') sortBy = sortBy === 'lab' ? 'default' : 'lab';
    else if (key === 'siswa') sortBy = sortBy === 'siswa' ? 'default' : 'siswa';
    else if (key === 'capstone') onlyCapstone = !onlyCapstone;
    $('#kurSearch').value = query;
    $('#kurSort').value = sortBy;
    render();
    const g = $('#jalurGrid');
    if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const mt = e.target.closest && e.target.closest('[data-metric]');
    if (mt) { e.preventDefault(); pickMetric(mt.dataset.metric); }
  });

  // ---------- INIT ----------
  Promise.all([api.list(), api.listTahap()]).then(async ([list, tl]) => {
    jalur = list; tahapList = tl; render();
    showView(viewFromUrl(), 'replace');
    // tombol back/forward browser
    window.addEventListener('popstate', () => showView(viewFromUrl(), 'none'));
    if (doc.needsSeedSave) {
      doc.needsSeedSave = false;
      try { await api.saveDocument(jalur, tahapList); } catch (_) {}
    }
  });
})();
