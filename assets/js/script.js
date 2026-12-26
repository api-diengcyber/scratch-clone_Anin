/**
 * RUANG KKA — DIENG CYBER CODING ACADEMY
 * Frontend Master Script
 */

(function () {
  'use strict';

  // ============================================================
  // 1. DATA MASTER HARGA & PAKET KURIKULUM
  // ============================================================
  const PACKAGES = [
    // ------------------------------------------------------------
    // JENJANG SD (3 PAKET: Basic, Explore + Pilihan Track, Semua Paket)
    // ------------------------------------------------------------
    {
      id: 'sd_basic',
      name: 'SD Basic',
      grade: 'SD',
      age: 'Usia 6 – 12 Tahun',
      popular: false,
      monthlyPrice: 350000,
      desc: 'Pengenalan fondasi logika komputasi visual, Scratch block coding, dan animasi dongeng digital yang menyenangkan.',
      features: [
        'Akses Penuh Scratch Visual Editor di Browser',
        'Modul Animasi Sederhana & Game 2D',
        'Bonus 500 Koin Reward Awal Siswa',
        'Laporan Perkembangan Bulanan ke WhatsApp Wali',
        'E-Sertifikat Kelulusan Modul Resmi'
      ],
      notIncluded: [
        'AI Tutor Asisten 24 Jam',
        'Pilihan Jalur Peminatan Lanjutan'
      ]
    },
    {
      id: 'sd_explore',
      name: 'SD Explore',
      grade: 'SD',
      age: 'Usia 8 – 12 Tahun',
      popular: true,
      hasTrackChoice: true,
      tracks: [
        'Game Development (2D Arcade)',
        '3D Design & Roblox World',
        'Website Development (Web Kreatif)'
      ],
      monthlyPrice: 450000,
      desc: 'Bebas memilih 1 fokus peminatan favorit: Game Dev, 3D & Roblox, atau Website Development sesuai bakat anak.',
      features: [
        'Pilihan Peminatan: Game Dev / 3D Roblox / Web Dev',
        'Akses Scratch, 3D Editor & Web Builder Pro',
        'AI Tutor Asisten Pintar 24 Jam',
        'Review & Penilaian Personal Projek oleh Mentor',
        'Akses Toko Reward: Gelar & Bingkai Avatar',
        'E-Sertifikat Kelulusan & Showcase Karya'
      ],
      notIncluded: [
        'Akses Multi-Jalur Sekaligus'
      ]
    },
    {
      id: 'sd_all',
      name: 'SD All-in-One (Semua Paket)',
      grade: 'SD',
      age: 'Usia 6 – 12 Tahun',
      popular: false,
      monthlyPrice: 600000,
      desc: 'Paket terlengkap untuk anak SD. Menguasai seluruh materi: Basic, Game Dev, 3D & Roblox, dan Website Development.',
      features: [
        'Akses Semua Materi SD (Basic, Game, 3D, Web)',
        'AI Tutor Asisten Pintar 24 Jam',
        'Review Proyek & Mentoring Portofolio Komprehensif',
        'Akses Semua Editor Koding Tanpa Batas',
        'Laporan Progres Lengkap ke WhatsApp Wali',
        'E-Sertifikat Kelulusan Komprehensif SD'
      ],
      notIncluded: []
    },

    // ------------------------------------------------------------
    // JENJANG SMP (4 PAKET: Python Start, AI & Creative Tech, Game Dev 3D Lanjutan, Semua Learning Path)
    // ------------------------------------------------------------
    {
      id: 'smp_python',
      name: 'Python Start (SMP)',
      grade: 'SMP',
      age: 'Usia 12 – 15 Tahun',
      popular: false,
      monthlyPrice: 550000,
      desc: 'Fondasi pemrograman teks nyata dengan Python, sintaks modern, percabangan, perulangan, dan pemecahan masalah algoritma.',
      features: [
        '8x Sesi Live Mentoring / bulan',
        'In-Browser Python Runner (Pyodide Web Worker)',
        'Modul Algoritma & Problem Solving Terstruktur',
        'AI Tutor Asisten Pintar 24 Jam',
        'Tugas Mandiri & Penilaian Mentor Personal',
        'E-Sertifikat Pemrograman Python Dasar'
      ],
      notIncluded: [
        'Modul AI Lanjutan & Game 3D'
      ]
    },
    {
      id: 'smp_ai',
      name: 'AI & Creative Tech (SMP)',
      grade: 'SMP',
      age: 'Usia 12 – 15 Tahun',
      popular: true,
      monthlyPrice: 600000,
      desc: 'Eksplorasi kecerdasan buatan, prompt engineering, integrasi model AI visual, dan perancangan bot interaktif.',
      features: [
        '8x Sesi Live Mentoring / bulan',
        'Praktik Nyata Generative AI & Model Terapan',
        'Pembuatan Aplikasi Chatbot & Asisten Cerdas',
        'AI Tutor Asisten Pintar 24 Jam',
        'Proyek Portofolio Teknologi AI Terkini',
        'E-Sertifikat AI & Creative Tech'
      ],
      notIncluded: [
        'Game Engine 3D Lanjutan'
      ]
    },
    {
      id: 'smp_game3d',
      name: 'Game Dev 3D Lanjutan (SMP)',
      grade: 'SMP',
      age: 'Usia 12 – 15 Tahun',
      popular: false,
      monthlyPrice: 650000,
      desc: 'Merancang game 3D interaktif, mekanik fisika objek, logika rintangan, level design, dan audio game dinamis.',
      features: [
        '8x Sesi Live Mentoring Bersama Mentor Game',
        'Akses 3D Studio & WebGL Game Environment',
        'Logika Fisika Game & Scripting Interaktif',
        'AI Tutor Asisten Pintar 24 Jam',
        'Showcase Karya Game Siap Main di Web',
        'E-Sertifikat 3D Game Developer'
      ],
      notIncluded: [
        'Pengolahan Data Python Lanjutan'
      ]
    },
    {
      id: 'smp_all',
      name: 'Semua Learning Path (SMP)',
      grade: 'SMP',
      age: 'Usia 12 – 15 Tahun',
      popular: false,
      monthlyPrice: 850000,
      desc: 'Akses seluruh jalur belajar SMP (Python Start + AI & Creative Tech + Game Dev 3D Lanjutan) dalam 1 paket terpadu.',
      features: [
        '12x Sesi Intensif Live Mentoring / bulan',
        'Akses Semua Materi SMP (Python, AI & Game 3D)',
        'Bimbingan Ujian Akhir & Persiapan Lomba/OSN',
        'AI Tutor Asisten Pintar 24 Jam Prioritas',
        'Review Portofolio Pribadi oleh Senior Mentor',
        'E-Sertifikat Komprehensif Jenjang SMP'
      ],
      notIncluded: []
    },

    // ------------------------------------------------------------
    // JENJANG SMA / SMK (4 PAKET: Python Lanjutan & Algo, Web Dev, Data & AI Terapan, Semua Learning Path)
    // ------------------------------------------------------------
    {
      id: 'smk_python_algo',
      name: 'Python Lanjutan & Algoritma (SMA/K)',
      grade: 'SMK',
      age: 'Usia 15 – 18+ Tahun',
      popular: false,
      monthlyPrice: 750000,
      desc: 'Struktur data (Stack, Queue, Tree), algoritma pencarian & sorting, Object-Oriented Programming (OOP), dan otomasi.',
      features: [
        '8x Sesi Live Code Review Mendalam / bulan',
        'Struktur Data Kompleks & Efisiensi Algoritma',
        'Object-Oriented Programming (OOP) Terapan',
        'AI Tutor Asisten Pintar 24 Jam',
        'Latihan Soal Algoritma Standar Kompetisi/Kerja',
        'E-Sertifikat Python & Algoritma Lanjutan'
      ],
      notIncluded: [
        'Fullstack Web Framework & Database'
      ]
    },
    {
      id: 'smk_webdev',
      name: 'Web Development (SMA/K)',
      grade: 'SMK',
      age: 'Usia 15 – 18+ Tahun',
      popular: true,
      monthlyPrice: 800000,
      desc: 'Fullstack Web Development: Frontend modern responsif, Backend REST API, database SQLite/MySQL, dan deployment cloud.',
      features: [
        '8x Sesi Intensif Fullstack Web / bulan',
        'HTML5, Modern CSS/Tailwind, JavaScript Modern',
        'REST API, Backend Server & SQLite Database',
        'AI Tutor Asisten Pintar 24 Jam',
        'Deployment Web Siap Akses & Repository GitHub',
        'E-Sertifikat Fullstack Web Developer'
      ],
      notIncluded: [
        'Analisis Big Data & Machine Learning'
      ]
    },
    {
      id: 'smk_data_ai',
      name: 'Data & AI Terapan (SMA/K)',
      grade: 'SMK',
      age: 'Usia 15 – 18+ Tahun',
      popular: false,
      monthlyPrice: 850000,
      desc: 'Pengolahan dataset, analisis data statistik dengan Python/Pandas, visualisasi grafik, dan implementasi machine learning.',
      features: [
        '8x Sesi Intensif Data & AI Terapan / bulan',
        'Pengolahan Data dengan Pandas & NumPy',
        'Visualisasi Data Interaktif & Dashboard Analisis',
        'Machine Learning Terapan & Model AI Prediktif',
        'AI Tutor Asisten Pintar 24 Jam',
        'E-Sertifikat Data Science & AI Terapan'
      ],
      notIncluded: [
        'Fullstack Database Deployment'
      ]
    },
    {
      id: 'smk_all',
      name: 'Semua Learning Path (SMA/K)',
      grade: 'SMK',
      age: 'Usia 15 – 18+ Tahun',
      popular: false,
      monthlyPrice: 1150000,
      desc: 'Jalur karir industri terlengkap (Python Lanjutan, Fullstack Web Dev, dan Data & AI Terapan) untuk persiapan kerja atau kuliah IT.',
      features: [
        '12x Sesi Intensif + Code Review Standar Industri',
        'Akses Semua Materi SMA/SMK (Python, Web, Data/AI)',
        'Portofolio Standar Industri di GitHub & Live URL',
        'Bimbingan Persiapan Karir, Magang, & Portofolio',
        'AI Tutor Asisten Pintar 24 Jam Prioritas',
        'Sertifikat Kompetensi Industri Dieng Cyber'
      ],
      notIncluded: []
    }
  ];

  // Diskon per siklus durasi
  const BILLING_CYCLES = {
    1: { label: '1 Bulan', months: 1, discount: 0, tag: '' },
    3: { label: '3 Bulan', months: 3, discount: 1 / 3, tag: 'Hemat 33%' },
    6: { label: '6 Bulan', months: 6, discount: 1 / 6, tag: 'Hemat 17%' },
    12: { label: '1 Tahun', months: 12, discount: 1 / 6, tag: 'Hemat 17%' }
  };

  try {
    const savedCycles = JSON.parse(localStorage.getItem('dc-finance-billing-cycles') || '{}');
    [1, 3, 6, 12].forEach(m => {
      if (savedCycles[m] != null) {
        const pct = Math.max(0, Math.min(80, Number(savedCycles[m]) || 0));
        BILLING_CYCLES[m].discount = pct / 100;
        BILLING_CYCLES[m].tag = pct > 0 ? `Hemat ${Math.round(pct)}%` : '';
        const btn = document.querySelector(`[data-cycle="${m}"] .discount-pill, [data-billing="${m}"] .discount-pill`);
        if (btn) btn.textContent = BILLING_CYCLES[m].tag;
      }
    });
  } catch (_) {}

  // Kode promo terverifikasi
  const PROMO_CODES = {
    'HEMAT10': { type: 'percent', value: 0.10, label: 'Diskon Tambahan 10%' },
    'SD25K': { type: 'fixed', value: 25000, label: 'Potongan Tunai Rp 25.000' },
    'DIENGCYBER': { type: 'percent', value: 0.15, label: 'Diskon Spesial Dieng 15%' },
    'RUANGKKA': { type: 'fixed', value: 50000, label: 'Voucher New Student Rp 50.000' }
  };

  // State
  let currentBillingCycle = 3; // Default 3 Bulan (paling disukai)
  let currentGradeFilter = 'ALL';
  let activePromo = null;
  const selectedTracks = {}; // Menyimpan pilihan track untuk paket yang memiliki track choice (cth: sd_explore)

  // Format Mata Uang Rupiah
  function formatRupiah(amount) {
    return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
  }

  // ============================================================
  // 2. THEME CONTROLLER
  // ============================================================
  function initTheme() {
    const savedTheme = localStorage.getItem('dc-theme') || 'light';
    applyTheme(savedTheme);

    const toggleBtns = document.querySelectorAll('.theme-toggle-btn');
    toggleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
      });
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
    localStorage.setItem('dc-theme', theme);
  }

  // ============================================================
  // 3. RENDER PRICING CARDS & AGE LEVEL OVERVIEW
  // ============================================================
  const GRADE_OVERVIEWS = [
    {
      grade: 'SD',
      title: 'Jenjang SD (Visual & Cerita)',
      age: 'Usia 6 – 12 Tahun',
      icon: '<i class="fa-solid fa-shapes" aria-hidden="true"></i>',
      bgColor: '#ecfdf5',
      desc: 'Pengenalan koding visual blok Scratch, animasi dongeng, logika game 2D, pemodelan 3D Roblox, dan website kreatif mini.',
      minMonthly: 350000,
      totalPackages: '3 Paket Pilihan'
    },
    {
      grade: 'SMP',
      title: 'Jenjang SMP (Game & Logika)',
      age: 'Usia 12 – 15 Tahun',
      icon: '<i class="fa-solid fa-gamepad" aria-hidden="true"></i>',
      bgColor: '#eff6ff',
      desc: 'Transisi pemrograman teks nyata Python, logika algoritma, kecerdasan buatan (AI) terapan, dan perancangan game 3D.',
      minMonthly: 550000,
      totalPackages: '4 Paket Pilihan'
    },
    {
      grade: 'SMK',
      title: 'Jenjang SMA/SMK (Karier & Industri)',
      age: 'Usia 15 – 18+ Tahun',
      icon: '<i class="fa-solid fa-laptop-code" aria-hidden="true"></i>',
      bgColor: '#faf5ff',
      desc: 'Fullstack web development, struktur data & algoritma kompetisi, analisis data & AI prediktif, serta portofolio profesional.',
      minMonthly: 750000,
      totalPackages: '4 Paket Pilihan'
    }
  ];

  // Render Tampilan Awal: Jenjang Usia & Rentang Biaya
  function renderAgeLevelOverview() {
    const overviewGrid = document.getElementById('ageLevelOverviewGrid');
    if (!overviewGrid) return;

    overviewGrid.innerHTML = GRADE_OVERVIEWS.map(item => {
      const activeInGrade = PACKAGES.filter(p => !p.inactive && p.grade === item.grade);
      const minMonthly = activeInGrade.length ? Math.min(...activeInGrade.map(p => Number(p.monthlyPrice) || 0)) : item.minMonthly;
      const totalPackages = activeInGrade.length ? `${activeInGrade.length} Paket Pilihan` : item.totalPackages;
      return `
      <div class="age-level-card" data-select-grade="${item.grade}">
        <div>
          <div class="age-level-header">
            <div class="age-level-icon" style="background: ${item.bgColor};">
              <span>${item.icon}</span>
            </div>
            <div>
              <h3 class="age-level-title">${item.title}</h3>
              <div class="age-level-subtitle"><i class="fa-solid fa-child-reaching" aria-hidden="true"></i> ${item.age} • ${totalPackages}</div>
            </div>
          </div>
          <p class="age-level-desc">${item.desc}</p>
        </div>

        <div>
          <div class="age-level-price-box">
            <div class="age-level-price-label">Biaya Langganan Belajar:</div>
            <div class="age-level-price-val">
              Mulai dari ${formatRupiah(minMonthly)} <span>/ bulan</span>
            </div>
          </div>

          <button type="button" class="btn btn-primary age-level-btn">
            <span>Buka Pilihan Paket ${item.grade}</span>
            <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      </div>
    `; }).join('');

    overviewGrid.querySelectorAll('[data-select-grade]').forEach(card => {
      card.addEventListener('click', () => {
        const grade = card.getAttribute('data-select-grade');
        openGradePackages(grade);
      });
    });
  }

  // Tampilkan pilihan lengkap paket setelah jenjang ditekan
  function openGradePackages(grade) {
    currentGradeFilter = grade;

    const overviewGrid = document.getElementById('ageLevelOverviewGrid');
    const controlsWrap = document.getElementById('pricingControlsWrap');
    const detailBar = document.getElementById('packageDetailBar');
    const cardsGrid = document.getElementById('pricingCardsGrid');
    const heading = document.getElementById('packageDetailHeading');

    if (overviewGrid) overviewGrid.style.display = 'none';
    if (controlsWrap) controlsWrap.style.display = 'flex';
    if (detailBar) detailBar.style.display = 'flex';
    if (cardsGrid) cardsGrid.style.display = 'grid';

    const ov = GRADE_OVERVIEWS.find(g => g.grade === grade);
    const gradeNames = { SD: 'Jenjang SD (Usia 6–12 Thn)', SMP: 'Jenjang SMP (Usia 12–15 Thn)', SMK: 'Jenjang SMA/SMK (Usia 15–18+ Thn)', ALL: 'Semua Jenjang' };
    if (heading) heading.textContent = `Pilihan Paket Belajar ${gradeNames[grade] || (ov ? ov.title : grade)}`;

    // Update tombol filter aktif
    const gradeBtns = document.querySelectorAll('.grade-filter-btn');
    gradeBtns.forEach(b => {
      if (b.getAttribute('data-grade') === grade) {
        b.classList.add('active');
      } else {
        b.classList.remove('active');
      }
    });

    renderPricingCards();

    // Scroll mulus ke daftar paket
    const paketSection = document.getElementById('paket');
    if (paketSection) {
      const topOffset = paketSection.offsetTop - 80;
      window.scrollTo({ top: topOffset, behavior: 'smooth' });
    }
  }

  // Kembali ke tampilan awal overview jenjang usia
  function backToAgeOverview() {
    currentGradeFilter = 'ALL';

    const overviewGrid = document.getElementById('ageLevelOverviewGrid');
    const controlsWrap = document.getElementById('pricingControlsWrap');
    const detailBar = document.getElementById('packageDetailBar');
    const cardsGrid = document.getElementById('pricingCardsGrid');

    if (overviewGrid) overviewGrid.style.display = 'grid';
    if (controlsWrap) controlsWrap.style.display = 'none';
    if (detailBar) detailBar.style.display = 'none';
    if (cardsGrid) cardsGrid.style.display = 'none';

    const paketSection = document.getElementById('paket');
    if (paketSection) {
      const topOffset = paketSection.offsetTop - 80;
      window.scrollTo({ top: topOffset, behavior: 'smooth' });
    }
  }

  function renderPricingCards() {
    const container = document.getElementById('pricingCardsGrid');
    if (!container) return;

    let autoDiscounts = [];
    try {
      const savedAd = JSON.parse(localStorage.getItem('dc-finance-auto-discounts') || '[]');
      const todayIso = new Date().toISOString().slice(0, 10);
      autoDiscounts = savedAd.filter(d => d && d.aktif && (!d.mulai || d.mulai <= todayIso) && (!d.selesai || d.selesai >= todayIso));
    } catch (_) {}

    const cycleInfo = BILLING_CYCLES[currentBillingCycle];
    const filtered = PACKAGES.filter(pkg => {
      if (pkg.inactive) return false;
      if (currentGradeFilter === 'ALL') return true;
      return pkg.grade === currentGradeFilter;
    });

    container.innerHTML = filtered.map(pkg => {
      const originalMonthly = pkg.monthlyPrice;
      // Cari diskon otomatis terbaik untuk jenjang paket ini
      const matchingDiscs = autoDiscounts.filter(d => !d.jenjang || String(d.jenjang).toUpperCase() === String(pkg.grade || '').toUpperCase());
      let bestDisc = null;
      let bestDiscCut = 0;
      matchingDiscs.forEach(d => {
        const afterCycle = originalMonthly * (1 - cycleInfo.discount);
        const cut = d.tipe === 'persen' ? (afterCycle * (Number(d.nilai) || 0) / 100) : Math.min(afterCycle, Number(d.nilai) || 0);
        if (cut > bestDiscCut) { bestDiscCut = cut; bestDisc = d; }
      });
      const afterCycleMonthly = originalMonthly * (1 - cycleInfo.discount);
      const discountedMonthly = Math.max(0, afterCycleMonthly - bestDiscCut);
      const totalAmount = discountedMonthly * cycleInfo.months;
      const savingsTotal = (originalMonthly * cycleInfo.months) - totalAmount;
      const hasAnyDiscount = cycleInfo.discount > 0 || bestDiscCut > 0;
      const autoDiscBadgeHtml = bestDisc
        ? `<div class="auto-disc-badge"><i class="fa-solid fa-tag"></i><span>${bestDisc.nama} (${bestDisc.tipe === 'persen' ? bestDisc.nilai + '%' : formatRupiah(bestDisc.nilai)} OFF)</span></div>`
        : '';

      // Track choice markup for SD Explore
      let trackChoiceHtml = '';
      if (pkg.hasTrackChoice && pkg.tracks && pkg.tracks.length > 0) {
        if (!selectedTracks[pkg.id]) {
          selectedTracks[pkg.id] = pkg.tracks[0];
        }
        trackChoiceHtml = `
          <div class="track-selection-box">
            <div class="track-selection-label">
              <i class="fa-solid fa-compass" style="color: var(--primary);"></i>
              <span>Pilih Fokus Peminatan Anak:</span>
            </div>
            <div class="track-options-group">
              ${pkg.tracks.map((track, idx) => `
                <label class="track-option-item">
                  <input type="radio" name="track_${pkg.id}" value="${track}" ${selectedTracks[pkg.id] === track ? 'checked' : ''} data-pkg-id="${pkg.id}">
                  <span>${track}</span>
                </label>
              `).join('')}
            </div>
          </div>
        `;
      }

      return `
        <div class="pricing-card ${pkg.popular ? 'popular' : ''}" data-package-id="${pkg.id}">
          ${pkg.popular ? '<div class="popular-badge"><i class="fa-solid fa-fire"></i> Paling Diminati</div>' : ''}
          
          <div class="pricing-header">
            <span class="pricing-grade-badge">JENJANG ${pkg.grade} • ${pkg.age}</span>
            <h3 class="pricing-title">${pkg.name}</h3>
            <p class="pricing-desc">${pkg.desc}</p>
            ${autoDiscBadgeHtml}
          </div>

          ${trackChoiceHtml}

          <div class="pricing-price-wrap">
            ${hasAnyDiscount ? `<div style="text-decoration: line-through; color: var(--text-muted); font-size: 0.85rem; font-weight: 600;">${formatRupiah(originalMonthly)} / bulan</div>` : ''}
            <div>
              <span class="pricing-amount">${formatRupiah(discountedMonthly)}</span>
              <span class="pricing-period">/ bulan</span>
            </div>
            ${cycleInfo.months > 1 ? `
              <div style="font-size: 0.8rem; color: var(--primary); font-weight: 700; margin-top: 6px;">
                <i class="fa-solid fa-tags"></i> Total ${formatRupiah(totalAmount)} (${cycleInfo.label}) • Hemat ${formatRupiah(savingsTotal)}
              </div>
            ` : ''}
          </div>

          <div class="pricing-features-list">
            ${pkg.features.map(feat => `
              <div class="pricing-feature-item">
                <i class="fa-solid fa-circle-check"></i>
                <span>${feat}</span>
              </div>
            `).join('')}
          </div>

          <button type="button" class="btn ${pkg.popular ? 'btn-primary' : 'btn-outline'} btn-block select-package-btn" data-package-id="${pkg.id}">
            <span>Pilih Paket Ini</span>
            <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      `;
    }).join('');

    // Handle radio changes for tracks
    container.querySelectorAll('input[type="radio"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        const pkgId = e.target.getAttribute('data-pkg-id');
        selectedTracks[pkgId] = e.target.value;
      });
    });

    // Attach event listener ke tombol pilih paket
    container.querySelectorAll('.select-package-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const pkgId = e.currentTarget.getAttribute('data-package-id');
        openCheckoutModal(pkgId);
      });
    });
  }

  // ============================================================
  // 4. BILLING & GRADE FILTER CONTROLS
  // ============================================================
  function initPricingControls() {
    // Tombol Kembali ke Overview Jenjang
    const btnBack = document.getElementById('btnBackToOverview');
    if (btnBack) {
      btnBack.addEventListener('click', backToAgeOverview);
    }

    // Tombol pintasan di card jenjang di section atas (#jenjang)
    document.querySelectorAll('a[href="#paket"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const text = (link.textContent || '').toUpperCase();
        if (text.includes('SD')) {
          e.preventDefault();
          openGradePackages('SD');
        } else if (text.includes('SMP')) {
          e.preventDefault();
          openGradePackages('SMP');
        } else if (text.includes('SMK') || text.includes('SMA')) {
          e.preventDefault();
          openGradePackages('SMK');
        }
      });
    });

    // Billing Switcher Buttons
    const cycleBtns = document.querySelectorAll('.billing-cycle-btn');
    cycleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        cycleBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentBillingCycle = parseInt(btn.getAttribute('data-cycle'), 10) || 1;
        renderPricingCards();
      });
    });

    // Grade Filter Pills
    const gradeBtns = document.querySelectorAll('.grade-filter-btn');
    gradeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const grade = btn.getAttribute('data-grade') || 'ALL';
        openGradePackages(grade);
      });
    });
  }

  // ============================================================
  // 5. PLAYGROUND / INTERACTIVE DEMO TABS
  // ============================================================
  function initPlaygroundTabs() {
    const tabBtns = document.querySelectorAll('.playground-tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        tabBtns.forEach(b => b.classList.remove('active'));
        tabPanes.forEach(p => p.classList.remove('active'));

        btn.classList.add('active');
        const targetPane = document.getElementById(targetId);
        if (targetPane) targetPane.classList.add('active');
      });
    });

    // Run Python Simulator Demo Button
    const runPyBtn = document.getElementById('runDemoPyBtn');
    const pyOutput = document.getElementById('demoPyOutput');
    if (runPyBtn && pyOutput) {
      runPyBtn.addEventListener('click', () => {
        runPyBtn.disabled = true;
        runPyBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menjalankan Pyodide...';
        pyOutput.innerHTML = '<span style="color:#94a3b8;">Menyiapkan Python runtime worker...</span>';

        setTimeout(() => {
          runPyBtn.disabled = false;
          runPyBtn.innerHTML = '<i class="fa-solid fa-play"></i> Jalankan Kode';
          pyOutput.innerHTML = `
            <span style="color:#10b981; font-weight: bold;">[OUTPUT BERHASIL]</span><br>
            Robot Dieng Cyber menyapa: Halo Siswa Baru, selamat datang di Ruang KKA!<br>
            Skor koding siswa: 100/100 (Sempurna)<br>
            <span style="color:#0ea5e9;">Tutor AI: "Bagus sekali! Logika fungsi Python kamu sudah sangat tepat!"</span>
          `;
        }, 650);
      });
    }
  }

  // ============================================================
  // 6. FAQ ACCORDION
  // ============================================================
  function initFaq() {
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
      const questionBtn = item.querySelector('.faq-question');
      const answer = item.querySelector('.faq-answer');

      if (!questionBtn || !answer) return;

      questionBtn.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');

        // Tutup yang lain
        faqItems.forEach(other => {
          if (other !== item) {
            other.classList.remove('open');
            const otherAns = other.querySelector('.faq-answer');
            if (otherAns) otherAns.style.maxHeight = null;
          }
        });

        if (isOpen) {
          item.classList.remove('open');
          answer.style.maxHeight = null;
        } else {
          item.classList.add('open');
          answer.style.maxHeight = answer.scrollHeight + 'px';
        }
      });
    });
  }

  // ============================================================
  // 7. CHECKOUT MODAL
  // ============================================================
  function initModal() {
    const modal = document.getElementById('checkoutModal');
    const closeBtn = document.getElementById('closeModalBtn');

    if (!modal) return;

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        modal.classList.remove('open');
      });
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('open');
      }
    });
  }

  function openCheckoutModal(pkgId, monthsOverride, promoCodeOverride) {
    const modal = document.getElementById('checkoutModal');
    if (!modal) return;

    const pkg = PACKAGES.find(p => p.id === pkgId) || PACKAGES[0];
    const months = monthsOverride || currentBillingCycle;
    const cycle = BILLING_CYCLES[months] || BILLING_CYCLES[1];
    const promo = promoCodeOverride ? PROMO_CODES[promoCodeOverride] : activePromo;

    const baseMonthly = pkg.monthlyPrice;
    const subtotal = baseMonthly * months;
    const durDiscount = subtotal * cycle.discount;
    let promoDiscount = 0;
    if (promo) {
      if (promo.type === 'percent') promoDiscount = (subtotal - durDiscount) * promo.value;
      else if (promo.type === 'fixed') promoDiscount = Math.min(subtotal - durDiscount, promo.value);
    }
    const finalTotal = Math.max(0, subtotal - durDiscount - promoDiscount);

    // Selected track if applicable
    const chosenTrack = selectedTracks[pkg.id] || (pkg.tracks ? pkg.tracks[0] : null);

    // Populate modal fields
    const modalTitle = document.getElementById('modalPkgTitle');
    const modalGrade = document.getElementById('modalPkgGrade');
    const modalDuration = document.getElementById('modalPkgDuration');
    const modalTotal = document.getElementById('modalPkgTotal');
    const modalWaBtn = document.getElementById('modalWaBtn');
    const modalRegisterBtn = document.getElementById('modalRegisterBtn');

    if (modalTitle) modalTitle.textContent = pkg.name;
    if (modalGrade) {
      modalGrade.textContent = `Jenjang: ${pkg.grade} (${pkg.age})` + (chosenTrack ? ` • Peminatan: ${chosenTrack}` : '');
    }
    if (modalDuration) {
      const discountNotice = cycle.discount > 0 ? ` (Hemat ${Math.round(cycle.discount * 100)}%)` : '';
      modalDuration.textContent = `Durasi Belajar: ${cycle.label}${discountNotice}`;
    }
    if (modalTotal) modalTotal.textContent = formatRupiah(finalTotal);

    if (modalRegisterBtn) {
      const trackParam = chosenTrack ? `&track=${encodeURIComponent(chosenTrack)}` : '';
      modalRegisterBtn.href = `users/checkout.html?package=${pkg.id}&duration=${months}${trackParam}`;
    }

    modal.classList.add('open');
  }

  // ============================================================
  // 8. MOBILE MENU TOGGLE
  // ============================================================
  function initMobileMenu() {
    const toggleBtn = document.getElementById('mobileMenuBtn');
    const navMenu = document.getElementById('navMenu');

    if (!toggleBtn || !navMenu) return;

    function openMenu() {
      navMenu.classList.add('mobile-open');
      toggleBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
      toggleBtn.setAttribute('aria-expanded', 'true');
    }

    function closeMenu() {
      navMenu.classList.remove('mobile-open');
      toggleBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
      toggleBtn.setAttribute('aria-expanded', 'false');
    }

    toggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = navMenu.classList.contains('mobile-open');
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Prevent clicks inside the menu from bubbling to document
    navMenu.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    // Close on click link
    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        closeMenu();
      });
    });

    // Close on click outside
    document.addEventListener('click', () => {
      if (navMenu.classList.contains('mobile-open')) {
        closeMenu();
      }
    });

    // Close on Esc key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('mobile-open')) {
        closeMenu();
      }
    });
  }

  // ============================================================
  // 9. NAVBAR SCROLLSPY & ACTIVE STATE CONTROLLER
  // ============================================================
  function initScrollSpy() {
    const navLinks = document.querySelectorAll('.nav-menu .nav-link');
    const sections = [];

    navLinks.forEach(link => {
      const hash = link.getAttribute('href');
      if (hash && hash.startsWith('#')) {
        const section = document.querySelector(hash);
        if (section) {
          sections.push({ hash, element: section, link });
        }
      }
    });

    if (sections.length === 0) return;

    function updateActiveNav() {
      // Offset mempertimbangkan navbar height (74px) + margin pandang
      const scrollPos = window.scrollY + 140;

      // Jika sudah di paling bawah halaman, aktifkan item menu terakhir
      const isBottom = (window.innerHeight + window.scrollY) >= (document.documentElement.scrollHeight - 60);
      if (isBottom) {
        navLinks.forEach(l => l.classList.remove('active'));
        sections[sections.length - 1].link.classList.add('active');
        return;
      }

      let currentSec = sections[0];
      for (let i = 0; i < sections.length; i++) {
        const sec = sections[i];
        const top = sec.element.offsetTop;
        const height = sec.element.offsetHeight;
        if (scrollPos >= top && scrollPos < top + height) {
          currentSec = sec;
          break;
        } else if (scrollPos >= top) {
          currentSec = sec;
        }
      }

      navLinks.forEach(l => l.classList.remove('active'));
      if (currentSec && currentSec.link) {
        currentSec.link.classList.add('active');
      }
    }

    // Click handler untuk respons instan saat tombol menu diklik
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const hash = link.getAttribute('href');
        if (hash && hash.startsWith('#')) {
          const target = document.querySelector(hash);
          if (target) {
            e.preventDefault();
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            target.scrollIntoView({ behavior: 'smooth' });

            if (history.pushState) {
              history.pushState(null, null, hash);
            }
          }
        }
      });
    });

    window.addEventListener('scroll', updateActiveNav, { passive: true });
    // Jalankan sekali saat inisialisasi
    updateActiveNav();
  }

  // ============================================================
  // 10. NAVBAR SHADOW ON SCROLL
  // ============================================================
  function initNavbarScroll() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    window.addEventListener('scroll', () => {
      if (window.scrollY > 20) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });
  }

  // ============================================================
  // 11. FADE-IN ON SCROLL (INTERSECTION OBSERVER)
  // ============================================================
  let revealRaf = 0;

  function updateScrollReveal() {
    revealRaf = 0;
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    const els = document.querySelectorAll('.reveal-on-scroll');
    els.forEach(el => {
      const r = el.getBoundingClientRect();
      // Benar-benar di luar layar (atas atau bawah) -> reset agar siap fade-in lagi
      if (r.bottom <= 0 || r.top >= vh) {
        el.classList.remove('is-visible');
      } else if (r.top < vh - 40 && r.bottom > 40) {
        el.classList.add('is-visible');
      }
    });
  }

  function scheduleScrollReveal() {
    if (!revealRaf) revealRaf = requestAnimationFrame(updateScrollReveal);
  }

  function registerScrollRevealElements(root = document) {
    const groups = [
      '.hero-content, .hero-visual',
      '.section-header',
      '.story-content-col',
      '.story-value-card',
      '.team-card',
      '.grade-card',
      '.playground-section',
      '.pricing-controls',
      '.age-level-card',
      '.package-card',
      '.table-responsive',
      '.testimonial-card',
      '.faq-item',
      '.cta-banner',
      '.footer-grid > div'
    ];

    groups.forEach(selector => {
      const els = root.querySelectorAll(selector);
      els.forEach((el, idx) => {
        if (!el.classList.contains('reveal-on-scroll')) {
          el.classList.add('reveal-on-scroll');
          const isSingle =
            selector === '.section-header' ||
            selector === '.story-content-col' ||
            selector === '.playground-section' ||
            selector === '.pricing-controls' ||
            selector === '.table-responsive' ||
            selector === '.cta-banner';
          if (!isSingle && idx > 0) {
            el.style.setProperty('--reveal-delay', `${Math.min(idx * 80, 320)}ms`);
          }
        }
      });
    });
    scheduleScrollReveal();
  }

  function initScrollReveal() {
    document.documentElement.classList.add('reveal-ready');
    registerScrollRevealElements();
    updateScrollReveal();
    window.addEventListener('scroll', scheduleScrollReveal, { passive: true });
    window.addEventListener('resize', scheduleScrollReveal, { passive: true });

    const dynamicContainers = [
      document.getElementById('ageLevelOverviewGrid'),
      document.getElementById('pricingCardsGrid')
    ].filter(Boolean);

    dynamicContainers.forEach(container => {
      const mo = new MutationObserver(() => {
        registerScrollRevealElements(container.parentElement || document);
      });
      mo.observe(container, { childList: true });
    });
  }

  // ============================================================
  // 12. INITIALIZATION (SAFE BOOTSTRAP)
  // ============================================================
  function applyPackageItems(items) {
    if (!Array.isArray(items) || !items.length) return false;
    const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    let changed = false;
    items.forEach(item => {
      const months = Number(item.months || 1);
      if (months !== 1) return;
      const [rawGrade, rawPath] = String(item.key || '').split('|');
      const grade = String(item.grade || rawGrade || '').toUpperCase().trim();
      const pathName = String(item.pathName || rawPath || item.name || '').trim();
      const pathNorm = norm(pathName);
      if (!grade || !pathNorm) return;

      const match = PACKAGES.find(pkg => {
        if (item.id && pkg.id === item.id) return true;
        if (item.slug && pkg.id === item.slug) return true;
        if (grade && pkg.grade !== grade) return false;
        const pkgNorm = norm(pkg.name);
        if (pkgNorm === pathNorm || pkgNorm.includes(pathNorm)) return true;
        if (pathNorm === 'semua jalur' && pkgNorm.includes('semua paket')) return true;
        return false;
      });

      const nextPrice = Number(item.price ?? item.harga);
      const nextInactive = (item.active === false || item.aktif === false);

      if (match) {
        if (Number.isFinite(nextPrice) && nextPrice > 0 && match.monthlyPrice !== nextPrice) {
          match.monthlyPrice = nextPrice;
          changed = true;
        }
        if (Boolean(match.inactive) !== nextInactive) {
          match.inactive = nextInactive;
          changed = true;
        }
        if (item.desc && match.desc !== item.desc) { match.desc = item.desc; changed = true; }
        if (Array.isArray(item.features) && item.features.length) { match.features = item.features; changed = true; }
        if (typeof item.popular === 'boolean' && match.popular !== item.popular) { match.popular = item.popular; changed = true; }
      } else if (!nextInactive && Number.isFinite(nextPrice) && nextPrice > 0) {
        const newId = `${grade.toLowerCase()}_${pathNorm.replace(/\s+/g, '_')}`;
        PACKAGES.push({
          id: newId,
          name: pathName,
          grade,
          age: item.age || 'Semua Usia',
          popular: Boolean(item.popular),
          monthlyPrice: nextPrice,
          desc: item.desc || `Program belajar ${pathName} untuk jenjang ${grade}.`,
          features: Array.isArray(item.features) && item.features.length
            ? item.features
            : ['Sesi Live Mentoring Interaktif', 'Akses Penuh Platform Belajar', 'E-Sertifikat Kelulusan Resmi'],
          notIncluded: []
        });
        if (!GRADE_OVERVIEWS.some(g => g.grade === grade)) {
          GRADE_OVERVIEWS.push({
            grade,
            title: item.gradeTitle || `Jenjang ${grade}`,
            age: item.gradeAge || item.age || 'Semua Usia',
            icon: (item.gradeIcon && !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(item.gradeIcon)) ? item.gradeIcon : '<i class="fa-solid fa-rocket" aria-hidden="true"></i>',
            bgColor: '#ecfdf5',
            desc: item.gradeDesc || item.desc || `Program belajar terstruktur untuk jenjang ${grade}.`,
            minMonthly: nextPrice,
            totalPackages: '1 Paket Pilihan'
          });
        }
        changed = true;
      }
    });
    return changed;
  }

  function syncBillingCycles() {
    let changed = false;
    try {
      const saved = JSON.parse(localStorage.getItem('dc-finance-billing-cycles') || '{}');
      [1, 3, 6, 12].forEach(m => {
        if (saved[m] != null && BILLING_CYCLES[m]) {
          const pct = Math.max(0, Math.min(80, Number(saved[m]) || 0));
          BILLING_CYCLES[m].discount = pct / 100;
          BILLING_CYCLES[m].tag = pct > 0 ? `Hemat ${pct}%` : '';
          changed = true;
        }
      });
    } catch (_) {}

    let maxPct = 0;
    document.querySelectorAll('.billing-cycle-btn').forEach(btn => {
      const m = parseInt(btn.getAttribute('data-cycle'), 10);
      const info = BILLING_CYCLES[m];
      if (!info) return;
      const pct = Math.round((info.discount || 0) * 100);
      if (pct > maxPct) maxPct = pct;
      let pill = btn.querySelector('.discount-pill');
      if (pct > 0) {
        if (!pill) {
          pill = document.createElement('span');
          pill.className = 'discount-pill';
          btn.appendChild(pill);
        }
        pill.textContent = `Hemat ${pct}%`;
        pill.style.display = '';
      } else if (pill) {
        pill.style.display = 'none';
      }
    });

    const note = document.querySelector('.pricing-controls + p, .billing-note');
    if (note && note.textContent.includes('diskon s/d')) {
      note.textContent = maxPct > 0
        ? `Klik durasi langganan di atas untuk melihat diskon s/d ${maxPct}%`
        : 'Pilih durasi langganan di atas untuk melihat rincian biaya';
    }
    if (changed) renderPricingCards();
  }

  async function syncAnnouncementPromo() {
    let list = [];
    try {
      const res = await fetch('/api/subscription/promos', { cache: 'no-store' });
      if (res.ok) {
        const body = await res.json();
        list = Array.isArray(body) ? body : (body.items || body.data?.items || []);
      }
    } catch (_) {}

    if (!list.length) {
      try {
        const local = JSON.parse(localStorage.getItem('dc-finance-promo') || '[]');
        const todayIso = new Date().toISOString().slice(0, 10);
        list = local.filter(p => p && p.aktif && (!p.mulai || p.mulai <= todayIso) && (!p.selesai || p.selesai >= todayIso));
      } catch (_) {}
    }

    if (!list.length) return;

    let metaMap = {};
    try { metaMap = JSON.parse(localStorage.getItem('dc-finance-promo-meta') || '{}'); } catch (_) {}

    list.forEach(p => {
      if (!p || !p.kode) return;
      const isPct = p.tipe === 'persen';
      PROMO_CODES[p.kode] = {
        type: isPct ? 'percent' : 'fixed',
        value: isPct ? (Number(p.nilai) / 100) : Number(p.nilai),
        label: p.nama || (isPct ? `Diskon ${p.nilai}%` : `Potongan ${formatRupiah(p.nilai)}`)
      };
    });

    const bar = document.querySelector('.announcement-text') || document.querySelector('.announcement-bar span:not(.announcement-tag)');
    if (!bar) return;
    const top = list.slice(0, 2).map(p => {
      const val = p.tipe === 'persen' ? `${p.nilai}%` : formatRupiah(p.nilai);
      const pm = metaMap[p.kode] || {};
      const scope = [p.jenjang ? `Jenjang ${p.jenjang}` : '', pm.tahapLabel || ''].filter(Boolean).join(' · ');
      return `kode <span class="announcement-code">${p.kode}</span> (${val}${scope ? ' · ' + scope : ''})`;
    });
    bar.innerHTML = `Promo aktif! Gunakan ${top.join(' atau ')} saat checkout!`;
  }

  async function syncPublicPackages() {
    let changed = false;
    // 1. Baca perubahan lokal dari Admin Finance (jika dibuka di browser yang sama)
    try {
      const pk = JSON.parse(localStorage.getItem('dc-finance-paket') || '{}');
      const meta = JSON.parse(localStorage.getItem('dc-finance-paket-meta') || '{}');
      const keys = new Set([...Object.keys(pk), ...Object.keys(meta)]);
      const localItems = Array.from(keys).map(key => ({
        key,
        ...(meta[key] || {}),
        harga: pk[key]?.harga,
        aktif: pk[key]?.aktif !== false
      }));
      if (applyPackageItems(localItems)) changed = true;
    } catch (_) {}

    // 2. Sinkronisasi dari API publik server (jika sudah tersedia)
    try {
      const res = await fetch('/api/packages', { cache: 'no-store' });
      if (res.ok) {
        const body = await res.json();
        const items = Array.isArray(body) ? body : (body.items || body.packages || []);
        if (applyPackageItems(items)) changed = true;
      }
    } catch (_) {}

    if (changed) {
      renderAgeLevelOverview();
      renderPricingCards();
      scheduleScrollReveal();
    }
  }

  function bootstrap() {
    try { initTheme(); } catch (e) { console.error('initTheme error:', e); }
    try { renderAgeLevelOverview(); } catch (e) { console.error('renderAgeLevelOverview error:', e); }
    try { initPricingControls(); } catch (e) { console.error('initPricingControls error:', e); }
    try { initPlaygroundTabs(); } catch (e) { console.error('initPlaygroundTabs error:', e); }
    try { initFaq(); } catch (e) { console.error('initFaq error:', e); }
    try { initModal(); } catch (e) { console.error('initModal error:', e); }
    try { initMobileMenu(); } catch (e) { console.error('initMobileMenu error:', e); }
    try { initNavbarScroll(); } catch (e) { console.error('initNavbarScroll error:', e); }
    try { initScrollSpy(); } catch (e) { console.error('initScrollSpy error:', e); }
    try { initScrollReveal(); } catch (e) { console.error('initScrollReveal error:', e); }
    syncBillingCycles();
    syncAnnouncementPromo();
    syncPublicPackages();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }

})();
