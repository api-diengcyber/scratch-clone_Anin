/**
 * ============================================================
 * API CLIENT CABANG & AFILIASI RUANG KKA
 * Semua pemanggilan API dikumpulkan di file ini.
 * Saat ini menggunakan DATA CONTOH (dummy) sampai backend siap.
 * ============================================================
 */
(function (global) {
  const REF_STORAGE_KEY = 'ruangkka_ref_code';
  const REF_EXPIRY_KEY = 'ruangkka_ref_expiry';
  const REF_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 hari

  // ============================================================
  // DATA CONTOH (ganti dengan fetch('/api/...') saat backend siap)
  // ============================================================
  const AFF_STORE_KEY = 'ruangkka_demo_affiliates';
  const CBG_STORE_KEY = 'ruangkka_demo_branches';

  function loadStore(key, fallback) {
    try {
      const raw = global.localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
      global.localStorage.setItem(key, JSON.stringify(fallback));
    } catch (_) {}
    return fallback;
  }

  function saveStore(key, data) {
    try { global.localStorage.setItem(key, JSON.stringify(data)); } catch (_) {}
  }

  const DATA_CONTOH_CABANG = loadStore(CBG_STORE_KEY, [
    {
      id: 'cbg-1',
      namaCabang: 'Ruang KKA Wonosobo Pusat',
      penanggungJawab: 'Budi Santoso',
      alamat: 'Jl. Dieng Km 3, Kalianget',
      kecamatan: 'Wonosobo',
      kota: 'Kab. Wonosobo',
      provinsi: 'Jawa Tengah',
      noWa: '081234567890',
      email: 'wonosobo@ruangkka.com',
      status: 'approved',
      createdAt: '2026-11-10'
    },
    {
      id: 'cbg-2',
      namaCabang: 'Ruang KKA Yogyakarta Selatan',
      penanggungJawab: 'Siti Aminah',
      alamat: 'Jl. Parangtritis No. 45',
      kecamatan: 'Sewon',
      kota: 'Kab. Bantul',
      provinsi: 'DI Yogyakarta',
      noWa: '082345678901',
      email: 'jogja@ruangkka.com',
      status: 'pending',
      createdAt: '2026-12-20'
    }
  ]);

  const DATA_CONTOH_AFILIATOR = loadStore(AFF_STORE_KEY, [
    {
      id: 'aff-1',
      kode: 'DIENG50',
      nama: 'Rina Wijaya',
      kategori: 'Umum',
      noWa: '081398765432',
      kota: 'Wonosobo',
      email: 'rina@example.com',
      status: 'approved',
      profileCompleted: true,
      totalKlik: 142,
      rekening: 'BCA 1234567890 a.n. Rina Wijaya',
      siswaBawaan: [
        { id: 's-1', nama: 'Andi Pratama', tanggalDaftar: '2026-12-05', statusBayar: 'paid', komisiStatus: 'paid', komisiNominal: 50000 },
        { id: 's-2', nama: 'Nadia Putri', tanggalDaftar: '2026-12-18', statusBayar: 'paid', komisiStatus: 'pending', komisiNominal: 50000 }
      ],
      riwayatPencairan: [
        { id: 'pay-1', tanggal: '2026-12-10', nominal: 50000, tujuan: 'BCA 1234567890', status: 'paid' }
      ]
    },
    {
      id: 'aff-new',
      kode: 'BUDI26',
      nama: 'Budi Santoso',
      kategori: 'Guru / Pendidik',
      noWa: '081299887766',
      kota: 'Semarang',
      email: 'budi@example.com',
      status: 'approved',
      profileCompleted: false,
      totalKlik: 0,
      rekening: '',
      siswaBawaan: [],
      riwayatPencairan: []
    },
    {
      id: 'aff-2',
      kode: 'KAKA99',
      nama: 'Dimas Saputra',
      kategori: 'Digital Marketing',
      noWa: '085712345678',
      kota: 'Bandung',
      email: 'dimas@example.com',
      status: 'pending',
      profileCompleted: false,
      totalKlik: 0,
      rekening: '',
      siswaBawaan: [],
      riwayatPencairan: []
    },
    {
      id: 'aff-3',
      kode: 'TOLAK1',
      nama: 'Akun Ditolak',
      email: 'ditolak@example.com',
      status: 'rejected',
      profileCompleted: false,
      totalKlik: 0,
      siswaBawaan: [],
      riwayatPencairan: []
    },
    {
      id: 'aff-4',
      kode: 'SUSP01',
      nama: 'Akun Ditangguhkan',
      email: 'suspend@example.com',
      status: 'suspended',
      profileCompleted: true,
      totalKlik: 0,
      siswaBawaan: [],
      riwayatPencairan: []
    }
  ]);

  const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms));

  function captureRefFromUrl() {
    try {
      const params = new URLSearchParams(global.location.search);
      const ref = (params.get('ref') || '').trim().toUpperCase();
      if (ref) {
        global.localStorage.setItem(REF_STORAGE_KEY, ref);
        global.localStorage.setItem(REF_EXPIRY_KEY, String(Date.now() + REF_TTL_MS));
      }
    } catch (_) {}
  }

  function getSavedRefCode() {
    try {
      const code = global.localStorage.getItem(REF_STORAGE_KEY) || '';
      const exp = Number(global.localStorage.getItem(REF_EXPIRY_KEY) || 0);
      if (!code || Date.now() > exp) {
        global.localStorage.removeItem(REF_STORAGE_KEY);
        global.localStorage.removeItem(REF_EXPIRY_KEY);
        return '';
      }
      return code;
    } catch (_) {
      return '';
    }
  }

  captureRefFromUrl();

  global.RuangKkaApi = {
    getSavedRefCode,

    // --- CABANG ---
    async getApprovedBranches() {
      await delay();
      return DATA_CONTOH_CABANG.filter((c) => c.status === 'approved');
    },
    async getAllBranches() {
      await delay();
      return [...DATA_CONTOH_CABANG];
    },
    async registerBranch(payload) {
      await delay(500);
      const item = { id: 'cbg-' + Date.now(), ...payload, status: 'pending', createdAt: new Date().toISOString().slice(0, 10) };
      DATA_CONTOH_CABANG.unshift(item);
      saveStore(CBG_STORE_KEY, DATA_CONTOH_CABANG);
      return { ok: true, data: item };
    },
    async updateBranchStatus(id, status) {
      await delay();
      const target = DATA_CONTOH_CABANG.find((c) => c.id === id);
      if (!target) throw new Error('Cabang tidak ditemukan.');
      target.status = status;
      saveStore(CBG_STORE_KEY, DATA_CONTOH_CABANG);
      return { ok: true, data: target };
    },

    // --- AFILIASI ---
    async registerAffiliate(payload) {
      await delay(500);
      const kode = (payload.nama.replace(/[^a-zA-Z]/g, '').slice(0, 4).toUpperCase() || 'KKA') + Math.floor(10 + Math.random() * 89);
      const item = {
        id: 'aff-' + Date.now(),
        kode,
        nama: payload.nama,
        kategori: payload.kategori,
        noWa: payload.noWa,
        email: payload.email,
        status: 'pending',
        rekening: payload.rekening,
        siswaBawaan: []
      };
      DATA_CONTOH_AFILIATOR.unshift(item);
      saveStore(AFF_STORE_KEY, DATA_CONTOH_AFILIATOR);
      return { ok: true, data: item };
    },
    async loginAffiliate(email, password) {
      await delay(400);
      if (!email || !password) throw new Error('Email dan password wajib diisi.');
      const found = DATA_CONTOH_AFILIATOR.find((a) => a.email.toLowerCase() === String(email).toLowerCase());
      if (!found) throw new Error('Akun tidak ditemukan. Coba: rina@example.com, budi@example.com, dimas@example.com, ditolak@example.com, suspend@example.com');
      const savedProfile = JSON.parse(global.localStorage.getItem('ruangkka_aff_profile_' + found.email) || 'null');
      const profileCompleted = savedProfile ? true : Boolean(found.profileCompleted);
      if (found.status === 'pending') throw new Error('Akunmu masih ditinjau admin.');
      if (found.status === 'rejected') throw new Error('Pendaftaran ditolak: ' + (found.rejectReason || 'Tidak memenuhi syarat.'));
      if (found.status === 'suspended') throw new Error('Akun afiliator Anda sedang ditangguhkan (Suspended).');
      global.localStorage.setItem('ruangkka_aff_session', JSON.stringify({ email: found.email, kode: found.kode, status: found.status, profileCompleted }));
      return { ok: true, data: { ...found, profileCompleted } };
    },
    async updateAffiliateStatus(id, status, reason) {
      await delay();
      const aff = DATA_CONTOH_AFILIATOR.find((a) => a.id === id);
      if (!aff) throw new Error('Afiliator tidak ditemukan.');
      aff.status = status;
      aff.rejectReason = status === 'rejected' ? (reason || 'Ditolak oleh admin.') : '';
      saveStore(AFF_STORE_KEY, DATA_CONTOH_AFILIATOR);
      return { ok: true, data: aff };
    },
    async deleteAffiliate(id) {
      await delay();
      const idx = DATA_CONTOH_AFILIATOR.findIndex((a) => a.id === id);
      if (idx === -1) throw new Error('Afiliator tidak ditemukan.');
      DATA_CONTOH_AFILIATOR.splice(idx, 1);
      saveStore(AFF_STORE_KEY, DATA_CONTOH_AFILIATOR);
      return { ok: true };
    },
    async completeOnboarding(payload) {
      await delay(400);
      const sess = this.getAffiliateSession();
      if (!sess) throw new Error('Sesi tidak ditemukan.');
      const aff = DATA_CONTOH_AFILIATOR.find((a) => a.email.toLowerCase() === String(sess.email).toLowerCase());
      if (aff) {
        if (payload.nama) aff.nama = payload.nama;
        if (payload.noWa) aff.noWa = payload.noWa;
        if (payload.kota) aff.kota = payload.kota;
        if (payload.email) aff.email = payload.email;
        if (payload.penyedia && payload.nomor) aff.rekening = `${payload.penyedia} ${payload.nomor}${payload.pemilik ? ' a.n. ' + payload.pemilik : ''}`;
        aff.profileCompleted = true;
        saveStore(AFF_STORE_KEY, DATA_CONTOH_AFILIATOR);
      }
      const targetEmail = payload.email || sess.email;
      global.localStorage.setItem('ruangkka_aff_profile_' + targetEmail, JSON.stringify(payload));
      sess.email = targetEmail;
      sess.profileCompleted = true;
      global.localStorage.setItem('ruangkka_aff_session', JSON.stringify(sess));
      return { ok: true, data: payload };
    },
    getAffiliateSession() {
      try {
        return JSON.parse(global.localStorage.getItem('ruangkka_aff_session') || 'null');
      } catch (_) {
        return null;
      }
    },
    logoutAffiliate() {
      global.localStorage.removeItem('ruangkka_aff_session');
    },
    async getAffiliateDashboard(emailOrCode) {
      await delay();
      const found = DATA_CONTOH_AFILIATOR.find(
        (a) => a.email.toLowerCase() === String(emailOrCode).toLowerCase() || a.kode === String(emailOrCode).toUpperCase()
      );
      return found || DATA_CONTOH_AFILIATOR[0];
    },
    async getAllAffiliates() {
      await delay();
      return [...DATA_CONTOH_AFILIATOR];
    },
    async markCommissionPaid(affiliateId, studentId) {
      await delay();
      const aff = DATA_CONTOH_AFILIATOR.find((a) => a.id === affiliateId);
      if (!aff) throw new Error('Afiliator tidak ditemukan.');
      const stu = aff.siswaBawaan.find((s) => s.id === studentId);
      if (!stu) throw new Error('Siswa tidak ditemukan.');
      stu.komisiStatus = 'paid';
      return { ok: true, data: stu };
    }
  };
})(window);
