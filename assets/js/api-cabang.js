/**
 * API CLIENT CABANG RUANG KKA (DATA CONTOH - localStorage)
 */
(function (global) {
  const STORE_KEY = 'ruangkka_demo_cabang_v2';
  const DEFAULT_DATA = [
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
      foto: 'assets/cabang-1.jpg',
      status: 'approved',
      tampilBeranda: true,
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
      foto: 'assets/cabang-2.jpg',
      status: 'approved',
      tampilBeranda: true,
      createdAt: '2026-12-20'
    },
    {
      id: 'cbg-3',
      namaCabang: 'Ruang KKA Semarang Tengah',
      penanggungJawab: 'Andi Wijaya',
      alamat: 'Jl. Pandanaran No. 88',
      kecamatan: 'Semarang Tengah',
      kota: 'Kota Semarang',
      provinsi: 'Jawa Tengah',
      noWa: '081355667788',
      email: 'semarang@ruangkka.com',
      foto: 'assets/cabang-1.jpg',
      status: 'approved',
      tampilBeranda: true,
      createdAt: '2026-12-22'
    },
    {
      id: 'cbg-4',
      namaCabang: 'Ruang KKA Bandung Dago',
      penanggungJawab: 'Rina Kusuma',
      alamat: 'Jl. Ir. H. Juanda No. 112',
      kecamatan: 'Coblong',
      kota: 'Kota Bandung',
      provinsi: 'Jawa Barat',
      noWa: '085611223344',
      email: 'bandung@ruangkka.com',
      foto: 'assets/cabang-2.jpg',
      status: 'approved',
      tampilBeranda: true,
      createdAt: '2026-12-24'
    },
    {
      id: 'cbg-5',
      namaCabang: 'Ruang KKA Surabaya Timur',
      penanggungJawab: 'Hendra Pratama',
      alamat: 'Jl. Kertajaya Indah No. 27',
      kecamatan: 'Sukolilo',
      kota: 'Kota Surabaya',
      provinsi: 'Jawa Timur',
      noWa: '081922334455',
      email: 'surabaya@ruangkka.com',
      foto: 'assets/cabang-1.jpg',
      status: 'pending',
      tampilBeranda: false,
      createdAt: '2026-12-28'
    }
  ];

  function load() {
    try {
      const raw = global.localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
      global.localStorage.setItem(STORE_KEY, JSON.stringify(DEFAULT_DATA));
    } catch (_) {}
    return [...DEFAULT_DATA];
  }
  function save(list) {
    try { global.localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (_) {}
  }
  const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));

  global.RuangKkaCabangApi = {
    async getHomeBranches() {
      await delay();
      return load().filter((c) => c.status === 'approved' && c.tampilBeranda === true);
    },
    async getAllBranches() {
      await delay();
      return load();
    },
    async registerBranch(payload) {
      await delay(400);
      const list = load();
      const item = { id: 'cbg-' + Date.now(), ...payload, status: 'pending', tampilBeranda: false, createdAt: new Date().toISOString().slice(0, 10) };
      list.unshift(item);
      save(list);
      return { ok: true, data: item };
    },
    async updateBranchStatus(id, status) {
      await delay();
      const list = load();
      const target = list.find((c) => c.id === id);
      if (!target) throw new Error('Cabang tidak ditemukan.');
      target.status = status;
      if (status !== 'approved') target.tampilBeranda = false;
      save(list);
      return { ok: true, data: target };
    },
    async toggleBranchHome(id) {
      await delay();
      const list = load();
      const target = list.find((c) => c.id === id);
      if (!target || target.status !== 'approved') throw new Error('Hanya cabang diterima yang bisa tampil di beranda.');
      target.tampilBeranda = !target.tampilBeranda;
      save(list);
      return { ok: true, data: target };
    }
  };
})(window);
