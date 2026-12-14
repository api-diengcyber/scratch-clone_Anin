// Seed materi & task sangat lengkap untuk 6 modul Web Advanced (SMP Tahap 2).
// Dipakai oleh Admin (lalu otomatis disimpan ke database) dan portal siswa.
(function (global) {
  function esc(s) {
    return String(s || "").replace(/[&<>"]/g, function (m) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m];
    });
  }

  function buildLessonHtml(it) {
    const parts = [];
    parts.push('<h2>📖 Konsep Dasar &amp; Latar Belakang</h2>');
    parts.push('<div class="card">' +
      '<p>' + esc(it.s) + '</p>' +
      (it.p ? '<p style="margin-top:10px">' + esc(it.p) + '</p>' : '') +
      (it.p2 ? '<p style="margin-top:10px">' + esc(it.p2) + '</p>' : '') +
      (it.p3 ? '<p style="margin-top:10px">' + esc(it.p3) + '</p>' : '') +
      '</div>');

    if (it.analogy) {
      parts.push('<div class="key"><b>🧠 Analogi Dunia Nyata:</b> ' + esc(it.analogy) + '</div>');
    }

    if (Array.isArray(it.chips) && it.chips.length) {
      parts.push('<div class="chips">' + it.chips.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>');
    }

    if (Array.isArray(it.syntax) && it.syntax.length) {
      parts.push('<h2>🔍 Bedah Elemen &amp; Sintaks Penting</h2>');
      parts.push('<div class="card"><ul style="padding-left:20px;line-height:1.8">' +
        it.syntax.map(function (sx) { return '<li>' + esc(sx) + '</li>'; }).join('') +
        '</ul></div>');
    }

    if (it.code) {
      parts.push('<h2>💻 Contoh Kode Lengkap (Siap Dipraktikkan)</h2>');
      parts.push('<pre style="background:#0f172a;color:#f8fafc;padding:16px 18px;border-radius:14px;overflow-x:auto;font-family:monospace;font-size:.88rem;line-height:1.6;margin:10px 0"><code>' + esc(it.code) + '</code></pre>');
    }

    if (Array.isArray(it.explain) && it.explain.length) {
      parts.push('<div class="card" style="margin-top:10px"><b>Penjelasan Baris Demi Baris:</b><ul style="padding-left:20px;margin-top:8px;line-height:1.8">' +
        it.explain.map(function (ex) { return '<li>' + esc(ex) + '</li>'; }).join('') +
        '</ul></div>');
    }

    if (it.badCode && it.goodCode) {
      parts.push('<h2>🧪 Perbandingan: Kurang Tepat vs Praktik Terbaik</h2>');
      parts.push('<div class="tip"><b>❌ Kurang Tepat:</b><pre style="background:#1e293b;color:#fecaca;padding:12px 14px;border-radius:10px;overflow-x:auto;font-family:monospace;font-size:.84rem;margin-top:6px"><code>' + esc(it.badCode) + '</code></pre></div>');
      parts.push('<div class="key"><b>✅ Praktik Terbaik:</b><pre style="background:#0f172a;color:#bbf7d0;padding:12px 14px;border-radius:10px;overflow-x:auto;font-family:monospace;font-size:.84rem;margin-top:6px"><code>' + esc(it.goodCode) + '</code></pre></div>');
    }

    if (Array.isArray(it.table) && it.table.length) {
      parts.push('<h2>📊 Tabel Ringkasan &amp; Perbandingan</h2>');
      parts.push('<div class="card" style="overflow-x:auto"><table class="dc-tbl"><thead><tr>' +
        it.table[0].map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
        '</tr></thead><tbody>' +
        it.table.slice(1).map(function (row) {
          return '<tr>' + row.map(function (cell) { return '<td>' + esc(cell) + '</td>'; }).join('') + '</tr>';
        }).join('') +
        '</tbody></table></div>');
    }

    if (it.mistakes && it.mistakes.length) {
      parts.push('<h2>⚠️ Kesalahan Umum &amp; Cara Mengatasinya</h2>');
      parts.push('<div class="tip"><ul style="padding-left:20px;line-height:1.75">' +
        it.mistakes.map(function (mk) { return '<li>' + esc(mk) + '</li>'; }).join('') +
        '</ul></div>');
    }

    if (it.tip) {
      parts.push('<div class="key"><b>💡 Poin Penting:</b> ' + esc(it.tip) + '</div>');
    }

    if (Array.isArray(it.g) && it.g.length) {
      parts.push('<h2>🛠️ Langkah Praktik</h2>');
      parts.push('<div class="card"><ol style="padding-left:20px;line-height:1.85">' +
        it.g.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') +
        '</ol></div>');
    }
    return parts.join('\n');
  }

  function makeMod(id, badge, items, projTitle, projDesc) {
    const materi = items.map((it, idx) => ({
      id: id + "-m" + (idx + 1),
      judul: it.t,
      tipe: "Teks & Praktik",
      durasi: "25 Mnt",
      tes: false,
      status: "terbit",
      badge: badge,
      subjudul: it.s,
      html: buildLessonHtml(it)
    }));
    const tasks = items.map((it, idx) => ({
      id: id + "-t" + (idx + 1),
      title: it.t,
      label: "Berkreasi",
      desc: it.s,
      poin: 10,
      hint: it.g[0] || "",
      type: "web",
      goals: it.g.map((text) => ({ text }))
    }));
    tasks.push({
      id: id + "-project",
      title: projTitle,
      label: "Project Akhir",
      desc: projDesc,
      poin: 50,
      hint: "Gabungkan seluruh materi pada modul ini ke dalam satu proyek web utuh.",
      type: "project",
      goals: [
        { text: "Terapkan seluruh konsep dari Task 1 sampai Task 5" },
        { text: "Pastikan kode rapi, bersih, dan berjalan tanpa error" },
        { text: "Kumpulkan proyek akhir melalui tombol Kumpulkan" }
      ]
    });
    return { materi, tasks };
  }

  const MODS = {
    "smp-html-semantik-struktur-halaman": makeMod(
      "smp-html-semantik-struktur-halaman",
      "HTML Semantik",
      [
        {
          t: "Struktur Dasar Dokumen HTML5",
          s: "Mengenal <!DOCTYPE html>, <html>, <head>, dan <body>.",
          p: "Setiap halaman web yang kamu buka di internet—mulai dari portal berita, toko online, hingga media sosial—dibangun di atas kerangka dasar HTML5. Baris pertama <!DOCTYPE html> bukan merupakan tag HTML biasa, melainkan deklarasi yang memberi tahu browser bahwa dokumen ini ditulis memakai standar HTML5 modern sehingga harus dirender dalam Standard Mode, bukan mode kompatibilitas lama (Quirks Mode).",
          p2: "Di bawah deklarasi tersebut, terdapat elemen akar <html> yang membungkus seluruh isi dokumen. Di dalam <html> hanya boleh ada dua anak langsung: pertama <head> yang menyimpan informasi teknis dan metadata (seperti pengkodean huruf UTF-8, pengaturan viewport untuk layar HP, judul tab <title>, dan tautan ke file CSS), dan kedua <body> yang menampung seluruh konten visual yang tampil di layar pengunjung.",
          p3: "Atribut lang=\"id\" pada tag <html> sangat krusial. Mesin pencari seperti Google menggunakannya untuk mengenali bahasa halaman, sedangkan teknologi pembaca layar (screen reader) bagi pengguna tunanetra memakainya agar pelafalan suara sesuai dengan Bahasa Indonesia.",
          analogy: "Bayangkan sebuah surat resmi: <!DOCTYPE html> adalah jenis kertas standarnya, <head> adalah amplop yang berisi alamat dan perihal surat, sedangkan <body> adalah isi surat yang dibaca oleh penerima.",
          chips: ["<!DOCTYPE html>", "<html lang='id'>", "<head>", "<meta charset='UTF-8'>", "<meta name='viewport'>", "<title>", "<body>"],
          syntax: [
            "<!DOCTYPE html> — Wajib ditulis di baris ke-1 tanpa spasi sebelumnya, tidak punya tag penutup.",
            "<html lang=\"id\">...</html> — Elemen akar yang membungkus seluruh dokumen.",
            "<head>...</head> — Metadata halaman (tidak tampil di area isi browser).",
            "<meta charset=\"UTF-8\"> — Mendukung huruf Latin, aksara daerah, simbol matematika, dan emoji.",
            "<title>...</title> — Muncul di tab browser, bookmark, dan judul hasil pencarian Google.",
            "<body>...</body> — Seluruh teks, gambar, tombol, video, dan tabel ditaruh di sini."
          ],
          code: '<!DOCTYPE html>\n<html lang="id">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>Profil SMPN Nusantara</title>\n</head>\n<body>\n  <h1>Selamat Datang di SMPN Nusantara</h1>\n  <p>Sekolah berbasis teknologi, literasi digital, dan kreativitas siswa.</p>\n  <p>Kami belajar membangun web yang rapi dan ramah semua pengguna.</p>\n</body>\n</html>',
          explain: [
            "Baris 1: Deklarasi HTML5 agar semua browser modern merender tata letak secara konsisten.",
            "Baris 2: Pembuka dokumen dengan atribut lang=\"id\" untuk Bahasa Indonesia.",
            "Baris 4–5: Pengaturan karakter UTF-8 dan viewport responsif agar tidak mengecil paksa di HP.",
            "Baris 6: Judul tab browser 'Profil SMPN Nusantara'.",
            "Baris 8–12: Area <body> berisi heading utama <h1> dan dua paragraf <p>."
          ],
          badCode: '<html>\n<title>Webku</title>\n<h1>Halo Dunia</h1>\n<p>Ini di luar body</p>',
          goodCode: '<!DOCTYPE html>\n<html lang="id">\n<head>\n  <meta charset="UTF-8">\n  <title>Webku</title>\n</head>\n<body>\n  <h1>Halo Dunia</h1>\n  <p>Ini di dalam body</p>\n</body>\n</html>',
          table: [
            ["Elemen", "Wajib Ada?", "Lokasi", "Fungsi Utama"],
            ["<!DOCTYPE html>", "Ya", "Baris 1", "Mengaktifkan standar HTML5"],
            ["<html>", "Ya", "Pembungkus luar", "Akar seluruh dokumen"],
            ["<head>", "Ya", "Di dalam <html>", "Metadata, title, link CSS"],
            ["<meta charset='UTF-8'>", "Ya", "Di dalam <head>", "Mencegah karakter/emoji rusak"],
            ["<body>", "Ya", "Setelah </head>", "Semua konten yang dilihat pengguna"]
          ],
          mistakes: [
            "Menaruh teks, gambar, atau <h1> di dalam <head> atau di luar <body>.",
            "Lupa menutup tag seperti </title>, </head>, atau </body> sehingga browser menebak-nebak struktur halaman.",
            "Menghilangkan <meta charset=\"UTF-8\"> yang menyebabkan tanda kutip atau emoji tampil sebagai simbol aneh."
          ],
          tip: "Biasakan menulis kerangka dasar HTML5 terlebih dahulu sebelum mengisi konten apa pun.",
          g: ["Buat struktur dasar HTML5 lengkap dengan atribut lang='id'", "Tambahkan judul halaman yang jelas di dalam tag <title>", "Isi bagian <body> dengan minimal satu heading <h1> dan satu paragraf <p>"]
        },
        {
          t: "Elemen Semantik Utama",
          s: "Menyusun kerangka halaman dengan <header>, <nav>, <main>, dan <footer>.",
          p: "Pada era HTML4 dulu, pengembang web membungkus hampir seluruh bagian halaman dengan tag <div>, seperti <div id=\"header\">, <div id=\"menu\">, dan <div id=\"footer\">. Masalahnya, bagi komputer dan mesin pembaca, semua <div> terlihat sama—tidak ada yang menjelaskan mana bagian kepala, mana navigasi, dan mana isi inti.",
          p2: "HTML5 hadir membawa elemen semantik (bermakna): <header>, <nav>, <main>, dan <footer>. Disebut semantik karena nama tag-nya langsung mendeskripsikan peran dan arti konten di dalamnya, baik bagi sesama programmer yang membaca kode maupun bagi mesin pencari dan alat bantu aksesibilitas.",
          p3: "Dengan memakai <main>, pengguna pembaca layar dapat langsung melompat ke konten utama tanpa harus mendengarkan menu navigasi dibacakan berulang kali di setiap halaman.",
          analogy: "Seperti denah gedung sekolah: ada papan nama Gerbang Utama (<header>), Papan Penunjuk Arah (<nav>), Ruang Kelas Inti (<main>), dan Papan Info Bawah (<footer>) sehingga tamu langsung paham fungsi tiap ruangan.",
          chips: ["<header>", "<nav>", "<main>", "<footer>"],
          syntax: [
            "<header> — Kepala halaman/bagian: berisi logo, nama situs, slogan, dan sering kali memuat <nav>.",
            "<nav> — Khusus menampung kelompok tautan navigasi utama (Beranda, Profil, Kontak).",
            "<main> — Konten utama yang unik untuk halaman tersebut. Hanya boleh ada satu <main> yang tampil.",
            "<footer> — Catatan kaki halaman: hak cipta, alamat sekolah, tautan kebijakan, atau kontak cepat."
          ],
          code: '<!DOCTYPE html>\n<html lang="id">\n<head>\n  <meta charset="UTF-8">\n  <title>Kerangka Semantik</title>\n</head>\n<body>\n  <header>\n    <h1>SMPN Nusantara</h1>\n    <p>Unggul dalam Karya dan Teknologi</p>\n    <nav>\n      <a href="#tentang">Tentang</a>\n      <a href="#program">Program</a>\n      <a href="#kontak">Kontak</a>\n    </nav>\n  </header>\n\n  <main>\n    <h2>Visi &amp; Misi Sekolah</h2>\n    <p>Membentuk generasi kreatif, kritis, dan siap menghadapi era digital.</p>\n  </main>\n\n  <footer>\n    <p>&copy; 2026 SMPN Nusantara • Jl. Pendidikan No. 10</p>\n  </footer>\n</body>\n</html>',
          explain: [
            "<header> membungkus judul sekolah dan menu <nav> di bagian atas.",
            "<nav> hanya berisi link navigasi penting, bukan semua link di halaman.",
            "<main> membungkus isi utama halaman (Visi & Misi).",
            "<footer> menutup halaman dengan informasi hak cipta dan alamat."
          ],
          badCode: '<div class="atas">\n  <div class="menu">...</div>\n</div>\n<div class="isi">...</div>\n<div class="bawah">...</div>',
          goodCode: '<header>\n  <nav>...</nav>\n</header>\n<main>...</main>\n<footer>...</footer>',
          table: [
            ["Tag Semantik", "Peran", "Boleh Lebih dari 1?"],
            ["<header>", "Pembuka halaman atau artikel", "Ya (1 untuk halaman, bisa juga di dalam <article>)"],
            ["<nav>", "Navigasi utama", "Boleh (misal menu atas & menu footer), tapi seperlunya"],
            ["<main>", "Isi utama halaman", "Tidak, wajib maksimal 1 per halaman"],
            ["<footer>", "Penutup / catatan kaki", "Ya (1 untuk halaman, bisa juga di dalam <article>)"]
          ],
          mistakes: [
            "Menaruh <header> atau <footer> halaman utama di dalam <main>.",
            "Membuat dua elemen <main> sekaligus dalam satu file HTML.",
            "Membungkus setiap link kecil (seperti link sumber gambar) dengan <nav>."
          ],
          tip: "Gunakan hanya satu elemen <main> per halaman agar fokus konten utama tetap jelas.",
          g: ["Buat bagian <header> dan menu navigasi <nav>", "Pisahkan konten utama di dalam <main> dan catatan kaki di <footer>"]
        },
        {
          t: "Section, Article, dan Aside",
          s: "Mengelompokkan topik dan konten pendukung secara bermakna.",
          p: "Setelah memiliki <main>, konten di dalamnya biasanya cukup panjang dan terbagi menjadi beberapa topik. Di sinilah kita membutuhkan tiga elemen semantik pengelompok: <section>, <article>, dan <aside>.",
          p2: "<section> dipakai untuk membagi halaman menjadi beberapa bab bertema (misalnya bagian 'Profil', bagian 'Prestasi', dan bagian 'Galeri'). Setiap <section> idealnya diawali heading (<h2> atau <h3>). Sementara <article> dipakai untuk konten utuh yang berdiri sendiri—artinya jika kartu berita itu dipotong dan ditempel di situs lain, isinya tetap masuk akal (contoh: berita sekolah, artikel blog, kartu produk, atau komentar).",
          p3: "Adapun <aside> digunakan untuk konten pelengkap yang berhubungan secara tidak langsung dengan konten utama, seperti sidebar jadwal kegiatan, kotak pengumuman singkat, atau daftar artikel terkait.",
          analogy: "Dalam sebuah koran: Halaman Olahraga adalah <section>, masing-masing berita pertandingan adalah <article>, dan kotak kecil berisi 'Jadwal Pertandingan Besok' di pinggir halaman adalah <aside>.",
          chips: ["<section>", "<article>", "<aside>", "<div> (hanya untuk styling)"],
          syntax: [
            "<section> — Mengelompokkan konten berdasarkan tema/bab yang sama.",
            "<article> — Unit konten mandiri yang lengkap (punya judul, isi, dan bisa berdiri sendiri).",
            "<aside> — Informasi sampingan/pelengkap yang masih berkaitan dengan halaman."
          ],
          code: '<main>\n  <section id="prestasi">\n    <h2>Prestasi Terbaru</h2>\n    <article>\n      <h3>Juara 1 Lomba Web Design Tingkat Kota</h3>\n      <p>Tim coding kelas 8 merancang portal literasi digital yang aksesibel.</p>\n      <small>Dipublikasikan: 10 Desember 2026</small>\n    </article>\n    <article>\n      <h3>Finalis Olimpiade Sains Nasional</h3>\n      <p>Tiga siswa melaju ke babak nasional bidang informatika.</p>\n      <small>Dipublikasikan: 2 Desember 2026</small>\n    </article>\n  </section>\n\n  <aside>\n    <h3>Agenda Minggu Ini</h3>\n    <p>Latihan Klub Coding: Jumat pukul 14.00 WIB di Lab Komputer 1.</p>\n  </aside>\n</main>',
          explain: [
            "<section id=\"prestasi\"> membagi bab Prestasi dengan judul <h2>.",
            "Dua <article> di dalamnya mewakili dua berita terpisah yang masing-masing punya <h3> sendiri.",
            "<aside> menampilkan info jadwal latihan sebagai pelengkap."
          ],
          table: [
            ["Elemen", "Pertanyaan Penentu", "Contoh"],
            ["<section>", "Apakah ini sebuah bab/kelompok topik?", "Bab Layanan, Bab Testimoni"],
            ["<article>", "Apakah ini utuh jika diterbitkan terpisah?", "Berita, Postingan Blog, Ulasan"],
            ["<aside>", "Apakah ini info tambahan di samping?", "Sidebar, Kutipan Samping, Jadwal"],
            ["<div>", "Apakah ini murni untuk tata letak CSS?", "Pembungkus grid/flexbox visual"]
          ],
          mistakes: [
            "Menggunakan <section> padahal hanya butuh pembungkus untuk CSS Flexbox/Grid (pakailah <div> jika tidak ada makna topik).",
            "Membuat <section> tanpa heading di dalamnya."
          ],
          tip: "Jika sebuah blok konten cocok memiliki judul <h2>/<h3> dan merupakan bagian tematik halaman, gunakan <section>; jika berupa item berita/artikel mandiri, gunakan <article>.",
          g: ["Gunakan <section> untuk membagi bab halaman", "Tambahkan <article> untuk berita dan <aside> untuk info samping"]
        },
        {
          t: "Hierarki Heading & Daftar",
          s: "Mengatur <h1>–<h6>, paragraf, serta daftar terurut dan tak terurut.",
          p: "HTML menyediakan enam tingkat judul dari <h1> (paling penting) sampai <h6> (paling rinci). Banyak pemula salah kaprah memilih <h4> hanya karena ukuran tulisannya dirasa pas. Padahal, heading menentukan kerangka (outline) dokumen, bukan ukuran huruf!",
          p2: "Gunakan satu <h1> untuk judul utama halaman, <h2> untuk judul tiap bagian besar, dan <h3> untuk subbagian di dalam <h2>. Jika ingin memperbesar atau memperkecil huruf, aturlah lewat CSS font-size.",
          p3: "Untuk menyajikan daftar, gunakan <ul> (Unordered List / poin bulat) ketika urutan tidak penting (seperti daftar fasilitas atau hobi), dan gunakan <ol> (Ordered List / bernomor) ketika urutan sangat penting (seperti langkah-langkah tutorial atau peringkat juara).",
          analogy: "Hierarki heading persis seperti daftar isi buku: Bab Utama (<h1>), Subbab (<h2>), dan Sub-subbab (<h3>) yang tersusun rapi tanpa melompat.",
          chips: ["<h1>..<h6>", "<p>", "<ul>", "<ol>", "<li>"],
          code: '<h1>Ekstrakurikuler Teknologi</h1>\n<p>Pilih bidang teknologi yang sesuai minatmu di semester ini.</p>\n\n<h2>Klub Pemrograman Web</h2>\n<p>Materi inti yang akan dipelajari:</p>\n<ul>\n  <li>HTML5 Semantik &amp; Aksesibilitas</li>\n  <li>CSS Flexbox &amp; Grid</li>\n  <li>JavaScript DOM Interaktif</li>\n</ul>\n\n<h2>Alur Pendaftaran Anggota Baru</h2>\n<ol>\n  <li>Buka halaman formulir pendaftaran</li>\n  <li>Isi data diri dan pilih jadwal latihan</li>\n  <li>Temui pembina ekskul di Lab Komputer</li>\n</ol>',
          explain: [
            "<h1> dipakai sekali di atas sebagai topik utama halaman.",
            "<h2> membagi halaman menjadi dua subbab: 'Klub Pemrograman Web' dan 'Alur Pendaftaran'.",
            "<ul> membungkus daftar materi karena ketiga materi tidak harus berurutan secara kaku.",
            "<ol> membungkus alur pendaftaran karena langkah 1, 2, dan 3 harus dilakukan berurutan."
          ],
          mistakes: [
            "Melompat dari <h1> langsung ke <h4> hanya karena ingin huruf lebih kecil.",
            "Menulis teks langsung di dalam <ul> atau <ol> tanpa membungkus setiap poin dengan tag <li>."
          ],
          tip: "Selalu jaga urutan heading (<h1> → <h2> → <h3>) tanpa melompat, dan pastikan setiap anak langsung dari <ul> atau <ol> adalah <li>.",
          g: ["Gunakan satu <h1> utama lalu <h2> untuk subjudul", "Buat daftar fitur memakai <ul> dan langkah berurutan memakai <ol>"]
        },
        {
          t: "Media & Atribut Aksesibilitas",
          s: "Menambahkan gambar <figure>, <figcaption>, dan teks alt yang jelas.",
          p: "Elemen gambar <img> bersifat self-closing (tidak punya tag penutup) dan wajib memiliki minimal dua atribut: src (alamat file gambar) dan alt (teks alternatif). Teks alt akan muncul di layar jika file gambar gagal dimuat dan dibacakan oleh pembaca layar bagi penyandang gangguan penglihatan.",
          p2: "Ketika sebuah gambar memiliki keterangan atau penjelasan di bawahnya, bungkus <img> dan <figcaption> bersama-sama di dalam elemen semantik <figure>. Dengan begitu, browser memahami bahwa teks keterangan tersebut berpasangan langsung dengan gambar itu.",
          p3: "Tambahkan juga loading=\"lazy\" pada gambar di bagian bawah halaman agar browser menunda pengunduhan gambar sampai pengguna menggulir mendekatinya, sehingga halaman terbuka jauh lebih cepat.",
          chips: ["<img>", "alt='...'", "<figure>", "<figcaption>", "loading='lazy'"],
          code: '<figure>\n  <img\n    src="lab-komputer.jpg"\n    alt="Siswa SMP sedang berdiskusi di depan layar komputer lab"\n    width="640"\n    height="360"\n    loading="lazy"\n  >\n  <figcaption>Suasana praktik pemrograman web di Lab Komputer SMPN Nusantara.</figcaption>\n</figure>',
          explain: [
            "src: Lokasi file gambar.",
            "alt: Menjelaskan isi gambar dengan kalimat singkat yang bermakna.",
            "width & height: Membantu browser menyiapkan ruang sebelum gambar selesai dimuat agar halaman tidak melompat-lompat (CLS).",
            "<figure> & <figcaption>: Memasangkan gambar dan keterangannya secara semantik."
          ],
          mistakes: [
            "Mengisi alt dengan nama file seperti alt=\"IMG_2026.jpg\" atau kata 'gambar'.",
            "Menghilangkan atribut alt sama sekali (jika gambar murni hiasan dekoratif, tetap tulis alt=\"\" kosong agar dilewati pembaca layar)."
          ],
          tip: "Tulis atribut alt seolah-olah kamu sedang menjelaskan isi gambar tersebut kepada teman lewat telepon.",
          g: ["Sisipkan gambar dengan atribut alt yang deskriptif", "Bungkus gambar dan keterangan memakai <figure> dan <figcaption>"]
        }
      ],
      "Project Akhir: Halaman Profil Sekolah Semantik",
      "Buat halaman profil sekolah lengkap menggunakan struktur HTML5 semantik tanpa tag div berlebihan."
    ),
    "smp-layout-css-flexbox-grid": makeMod(
      "smp-layout-css-flexbox-grid",
      "CSS Layout",
      [
        {
          t: "Box Model & Box Sizing",
          s: "Memahami margin, padding, border, dan box-sizing: border-box.",
          p: "Di dalam CSS, setiap elemen HTML—baik judul, paragraf, tombol, maupun gambar—diperlakukan sebagai sebuah kotak persegi panjang yang disebut Box Model. Dari bagian paling dalam ke paling luar, kotak ini tersusun atas empat lapisan: Content (teks/gambar), Padding (ruang kosong di dalam kotak), Border (garis tepi), dan Margin (jarak luar ke kotak lain).",
          p2: "Secara bawaan browser memakai aturan box-sizing: content-box. Artinya, jika kamu membuat kartu dengan width: 300px, lalu menambah padding: 20px dan border: 2px, lebar asli kartu membengkak menjadi 300 + 40 + 4 = 344px! Akibatnya dua kartu 50% tidak muat bersebelahan dan turun ke baris baru.",
          p3: "Solusi standar industri adalah memasang box-sizing: border-box pada semua elemen. Dengan aturan ini, width: 300px sudah termasuk padding dan border, sehingga ukuran kotak selalu presisi sesuai angka yang kamu tulis.",
          analogy: "Padding adalah busa pelindung di dalam kardus paket (membuat isi di dalam tidak mepet dinding kardus), sedangkan Margin adalah jarak antar kardus di atas meja agar tidak saling menempel.",
          chips: ["content", "padding", "border", "margin", "box-sizing: border-box"],
          syntax: [
            "box-sizing: border-box — Membuat width/height mencakup content + padding + border.",
            "padding — Jarak dalam antara konten dan garis tepi (ikut terkena background-color).",
            "border — Garis bingkai di sekeliling padding.",
            "margin — Jarak luar di luar border (selalu transparan, memisahkan antar elemen)."
          ],
          code: '/* Selalu pasang di baris paling atas CSS */\n* {\n  box-sizing: border-box;\n}\n\n.kartu {\n  width: 320px;\n  padding: 20px 24px;\n  border: 2px solid #cbd5e1;\n  margin: 20px auto;\n  border-radius: 14px;\n  background-color: #ffffff;\n}',
          explain: [
            "* { box-sizing: border-box; }: Mengubah perhitungan kotak seluruh elemen agar akurat.",
            "padding: 20px 24px: Jarak dalam 20px atas-bawah dan 24px kiri-kanan.",
            "border: 2px solid #cbd5e1: Garis tepi setebal 2px berwarna abu-abu lembut.",
            "margin: 20px auto: Jarak luar 20px atas-bawah, dan auto di kiri-kanan membuat kartu otomatis berada di tengah."
          ],
          table: [
            ["Lapisan", "Lokasi", "Ikut Warna Background?", "Boleh Negatif?"],
            ["Content", "Paling dalam", "Ya", "Tidak"],
            ["Padding", "Antara teks & border", "Ya", "Tidak"],
            ["Border", "Tepi kotak", "Warna border sendiri", "Tidak"],
            ["Margin", "Di luar border", "Tidak (transparan)", "Ya (jarang dipakai)"]
          ],
          mistakes: [
            "Tertukar antara margin dan padding ketika ingin memberi ruang di dalam tombol atau kartu.",
            "Lupa memasang box-sizing: border-box sehingga kolom 50% + 50% gagal sejajar."
          ],
          tip: "Selalu mulai file CSS dengan * { box-sizing: border-box; } agar ukuran setiap kotak mudah diprediksi.",
          g: ["Atur box-sizing: border-box pada elemen", "Beri padding, border, dan margin pada kartu konten"]
        },
        {
          t: "Dasar CSS Flexbox",
          s: "Mengaktifkan display: flex dan mengatur arah flex-direction.",
          p: "Secara default, elemen blok seperti <section>, <div>, dan <p> selalu menumpuk dari atas ke bawah. Flexbox (Flexible Box Layout) adalah sistem tata letak satu dimensi yang memudahkan kita menyusun elemen berjejer ke samping (baris) atau ke bawah (kolom) dengan sangat fleksibel.",
          p2: "Caranya cukup memberi display: flex pada elemen pembungkus (disebut flex container / parent). Seketika itu juga, seluruh elemen anak langsung di dalamnya (flex items) otomatis berjejer mendatar.",
          p3: "Kamu bisa mengendalikan arahnya lewat flex-direction (row untuk mendatar, column untuk menurun) serta mengizinkan item turun ke baris baru saat ruang habis dengan flex-wrap: wrap.",
          analogy: "Flexbox seperti rak buku elastis: wadahnya adalah rak (parent dengan display: flex), dan buku-buku di dalamnya (children) otomatis berjejer rapi mengikuti arah rak.",
          chips: ["display: flex", "flex-direction: row", "flex-direction: column", "flex-wrap: wrap", "flex: 1 1 220px"],
          code: '.wadah-kartu {\n  display: flex;\n  flex-direction: row;\n  flex-wrap: wrap;\n  gap: 16px;\n}\n\n.kartu {\n  flex: 1 1 220px;\n  padding: 18px;\n  background: #eef2ff;\n  border-radius: 12px;\n}',
          explain: [
            "display: flex: Mengaktifkan mode Flexbox pada wadah.",
            "flex-direction: row: Menyusun item secara horizontal dari kiri ke kanan.",
            "flex-wrap: wrap: Item otomatis pindah ke baris bawah jika lebar layar tidak mencukupi.",
            "flex: 1 1 220px: Setiap kartu boleh membesar/mengecil dengan ukuran dasar 220px."
          ],
          mistakes: [
            "Menulis display: flex pada elemen anak (.kartu), bukan pada elemen pembungkusnya (.wadah-kartu).",
            "Lupa menambah flex-wrap: wrap sehingga kartu tergencet sempit atau keluar layar."
          ],
          tip: "Ingat aturan utama Flexbox: display: flex selalu dipasang di WADAH (parent), bukan di item anaknya.",
          g: ["Buat wadah flex dengan display: flex", "Atur susunan baris dan kolom menggunakan flex-direction"]
        },
        {
          t: "Perataan & Jarak Flexbox",
          s: "Mengatur justify-content, align-items, dan gap.",
          p: "Kekuatan utama Flexbox adalah kemampuannya meratakan elemen secara presisi tanpa trik rumit. Properti justify-content mengatur posisi item di sepanjang sumbu utama (horizontal jika row), misalnya menaruh semua item di tengah (center) atau mendorong logo ke kiri dan menu ke kanan (space-between).",
          p2: "Sementara align-items mengatur posisi di sumbu silang (vertikal jika row). Dengan align-items: center, teks dan ikon yang tingginya berbeda akan langsung sejajar di garis tengah.",
          p3: "Untuk memberi jarak antar item, gunakan properti gap alih-alih memberi margin-right pada setiap item.",
          chips: ["justify-content", "align-items", "gap", "space-between", "center"],
          code: '.navbar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 20px;\n  padding: 14px 24px;\n  background: #ffffff;\n  border-bottom: 1px solid #e2e8f0;\n}\n\n.menu {\n  display: flex;\n  align-items: center;\n  gap: 16px;\n}',
          explain: [
            "justify-content: space-between: Logo menempel di ujung kiri, grup menu menempel di ujung kanan.",
            "align-items: center: Menyejajarkan logo dan tautan menu tepat di tengah vertikal.",
            "gap: 16px: Memberi jarak bersih 16px hanya di antara tautan menu."
          ],
          table: [
            ["Nilai justify-content", "Posisi Item di Sumbu Utama"],
            ["flex-start", "Rata awal (kiri)"],
            ["center", "Tepat di tengah"],
            ["flex-end", "Rata akhir (kanan)"],
            ["space-between", "Ujung ke ujung, jarak antar item rata"],
            ["space-evenly", "Jarak antar item dan ke tepi luar sama rata"]
          ],
          mistakes: [
            "Mengira align-items selalu vertikal (saat flex-direction diubah ke column, justify-content menjadi vertikal dan align-items menjadi horizontal!)."
          ],
          tip: "Pakai properti gap untuk jarak antar item di Flexbox dan Grid—jauh lebih bersih daripada margin manual.",
          g: ["Sejajarkan menu navigasi dengan justify-content: space-between", "Tambahkan jarak antar item memakai properti gap"]
        },
        {
          t: "Dasar CSS Grid",
          s: "Membuat tata letak dua dimensi dengan grid-template-columns.",
          p: "Jika Flexbox dirancang untuk satu baris atau satu kolom, CSS Grid dirancang untuk tata letak dua dimensi—mengatur baris dan kolom secara bersamaan. Grid sangat ideal untuk galeri foto, katalog karya, atau tata letak halaman utama.",
          p2: "Dengan properti grid-template-columns dan satuan fr (fraction / pecahan ruang tersisa), kita bisa membagi wadah menjadi 2, 3, atau 4 kolom yang lebarnya otomatis proporsional.",
          p3: "Fungsi repeat(3, 1fr) adalah singkatan dari 1fr 1fr 1fr, dan bahkan ada pola sakti repeat(auto-fit, minmax(240px, 1fr)) yang membuat jumlah kolom otomatis menyesuaikan lebar layar.",
          chips: ["display: grid", "grid-template-columns", "1fr", "repeat()", "gap"],
          code: '.galeri {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 20px;\n}\n\n/* Atau otomatis responsif */\n.galeri-otomatis {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));\n  gap: 20px;\n}',
          explain: [
            "display: grid: Mengaktifkan sistem Grid pada wadah.",
            "repeat(3, 1fr): Membagi ruang menjadi 3 kolom sama lebar setelah dikurangi gap.",
            "minmax(240px, 1fr): Setiap kolom minimal 240px, dan melebar merata mengisi sisa ruang."
          ],
          mistakes: [
            "Menulis ukuran tetap seperti 300px 300px 300px yang membuat konten terpotong di layar kecil.",
            "Lupa menulis display: grid sebelum grid-template-columns."
          ],
          tip: "Gunakan satuan fr pada CSS Grid agar lebar kolom otomatis menyesuaikan sisa ruang setelah dikurangi gap.",
          g: ["Buat grid 3 kolom memakai repeat(3, 1fr)", "Atur jarak antar sel grid dengan gap"]
        },
        {
          t: "Kombinasi Grid & Flexbox",
          s: "Memadukan Grid untuk struktur halaman dan Flexbox untuk isi kartu.",
          p: "Dalam proyek web profesional, kamu tidak perlu memilih salah satu antara Grid atau Flexbox—keduanya justru paling kuat saat digabungkan bersama.",
          p2: "Gunakan CSS Grid untuk struktur besar (tata letak makro), seperti menyusun 6 kartu proyek dalam 3 kolom yang tingginya seragam per baris. Lalu di dalam setiap kartu (tata letak mikro), gunakan Flexbox vertikal (flex-direction: column) agar judul, deskripsi, dan tombol selalu tersusun rapi dan tombol di bagian bawah kartu sejajar rata meski panjang teksnya berbeda-beda.",
          chips: ["Grid (struktur luar)", "Flexbox (isi kartu)", "flex-direction: column", "margin-top: auto"],
          code: '.galeri {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 20px;\n}\n\n.kartu {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  padding: 20px;\n  border: 1px solid #e2e8f0;\n  border-radius: 14px;\n}\n\n.kartu .btn-lihat {\n  margin-top: auto;\n  align-self: flex-start;\n}',
          explain: [
            ".galeri memakai Grid sehingga semua kartu di baris yang sama punya tinggi sama.",
            ".kartu memakai Flexbox column untuk menata judul, paragraf, dan tombol.",
            "margin-top: auto pada .btn-lihat otomatis mendorong tombol ke dasar kartu."
          ],
          mistakes: [
            "Memaksakan Flexbox untuk grid multi-baris yang butuh perataan kolom presisi, atau sebaliknya."
          ],
          tip: "Rumus praktis: Grid untuk tata letak 2 dimensi (baris & kolom), Flexbox untuk komponen 1 dimensi (navbar, baris tombol, isi kartu).",
          g: ["Susun daftar kartu memakai CSS Grid", "Ratakan tombol dan teks di dalam kartu memakai Flexbox"]
        }
      ],
      "Project Akhir: Galeri Kartu Modern Flexbox & Grid",
      "Rancang halaman galeri karya siswa yang rapi dan simetris menggunakan CSS Grid dan Flexbox."
    ),
    "smp-responsif-media-query": makeMod(
      "smp-responsif-media-query",
      "Responsif",
      [
        {
          t: "Viewport & Satuan Relatif",
          s: "Menggunakan meta viewport serta satuan %, rem, vw, dan vh.",
          p: "Pengunjung web membuka situs dari beragam ukuran layar: smartphone selebar 360px, tablet 768px, hingga monitor laptop 1440px. Tanpa tag meta viewport di <head>, browser HP akan berpura-pura memiliki layar selebar 980px lalu mengecilkan seluruh halaman hingga teksnya nyaris tidak terbaca.",
          p2: "Selain meta viewport, desain responsif mengandalkan satuan relatif alih-alih piksel mati (px). Gunakan % dan max-width untuk lebar wadah agar bisa melar dan menyusut, serta gunakan rem untuk ukuran huruf dan jarak agar konsisten terhadap ukuran font root.",
          p3: "Satuan vw (viewport width) dan vh (viewport height) mewakili 1% dari lebar atau tinggi layar browser saat ini—sangat berguna untuk membuat bagian pembuka (hero) setinggi layar atau jarak dinamis.",
          analogy: "Jika piksel (px) seperti baju ukuran kaku dari papan kayu, satuan relatif (%, rem) seperti kain elastis yang otomatis menyesuaikan tubuh pemakainya.",
          chips: ["meta viewport", "rem", "%", "max-width", "vw / vh"],
          syntax: [
            "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\"> — Wajib ada di <head> agar lebar halaman mengikuti layar perangkat.",
            "% — Persentase terhadap lebar elemen pembungkusnya.",
            "rem — Kelipatan ukuran font elemen <html> (standar 1rem = 16px).",
            "vw / vh — 1vw = 1% lebar layar; 1vh = 1% tinggi layar."
          ],
          code: '<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<style>\n  html { font-size: 16px; }\n  body { font-size: 1rem; line-height: 1.65; margin: 0; }\n  .wadah {\n    width: 92%;\n    max-width: 1080px;\n    margin: 0 auto;\n    padding: 1.5rem 0;\n  }\n</style>',
          explain: [
            "width=device-width: Menyamakan lebar area render dengan lebar asli layar perangkat.",
            "width: 92%; max-width: 1080px: Di HP lebarnya 92% layar (ada ruang tepi), di monitor besar berhenti di 1080px.",
            "padding: 1.5rem 0: Jarak atas-bawah 24px yang mengikuti skala font root."
          ],
          table: [
            ["Satuan", "Relatif Terhadap", "Kapan Dipakai?"],
            ["px", "Ukuran tetap layar", "Garis border tipis (1px, 2px), radius sudut"],
            ["%", "Elemen induk (parent)", "Lebar wadah atau kolom"],
            ["rem", "Font root (<html>)", "Ukuran teks, padding, margin, gap"],
            ["vw / vh", "Layar browser (viewport)", "Tinggi hero section, tipografi dinamis"]
          ],
          mistakes: [
            "Lupa memasang meta viewport sehingga media query tidak aktif di smartphone.",
            "Memberi width: 1000px tetap pada wadah yang memaksa pengguna HP menggeser layar ke kanan-kiri."
          ],
          tip: "Pola width: 92%; max-width: 1080px; margin: 0 auto; adalah kombinasi paling aman untuk wadah utama halaman.",
          g: ["Pastikan meta viewport terpasang di <head>", "Gunakan satuan rem untuk ukuran teks dan % atau max-width untuk lebar wadah"]
        },
        {
          t: "Pendekatan Mobile-First",
          s: "Menulis gaya dasar untuk layar kecil terlebih dahulu.",
          p: "Mobile-first adalah filosofi merancang dan menulis CSS dengan memprioritaskan layar kecil (HP) sebagai tampilan dasar (tanpa media query). Di layar HP, tata letak paling nyaman adalah satu kolom lurus ke bawah dengan ukuran teks yang mudah dibaca tanpa zoom.",
          p2: "Mengapa tidak desktop dulu? Karena mayoritas pengguna internet saat ini mengakses web lewat ponsel. Dengan mobile-first, kode CSS dasar tetap ringan dan bersih, lalu kita hanya menambahkan aturan tambahan untuk layar yang lebih lebar.",
          p3: "Pastikan tidak ada elemen yang lebih lebar dari layar HP (overflow horizontal). Selalu cek halaman pada lebar 360px di Inspect / DevTools browser.",
          chips: ["mobile-first", "1 kolom dasar", "tanpa scroll horizontal"],
          code: '/* Gaya dasar: langsung rapi untuk HP (360px+) */\n.daftar-kartu {\n  display: grid;\n  grid-template-columns: 1fr;\n  gap: 14px;\n}\n\n.hero {\n  padding: 24px 16px;\n  text-align: center;\n}',
          explain: [
            "grid-template-columns: 1fr: Seluruh kartu otomatis tersusun 1 kolom penuh ke bawah.",
            "Padding 16px di kiri-kanan menjaga teks tidak menempel tepi layar HP."
          ],
          mistakes: [
            "Menulis tata letak 3 kolom sebagai default lalu repot menimpanya menjadi 1 kolom di HP.",
            "Membiarkan tabel atau blok kode panjang tanpa overflow-x: auto sehingga merusak lebar halaman HP."
          ],
          tip: "Uji selalu tampilanmu pada lebar 360px di DevTools sebelum menambah aturan tablet atau desktop.",
          g: ["Susun layout satu kolom untuk tampilan ponsel", "Pastikan tidak ada scroll horizontal pada lebar 360px"]
        },
        {
          t: "Media Query & Breakpoint",
          s: "Menyesuaikan tampilan tablet dan desktop dengan @media.",
          p: "Media query (@media) adalah aturan kondisional di CSS yang baru aktif ketika kondisi perangkat terpenuhi—paling sering berdasarkan lebar layar. Titik lebar tempat tata letak berubah disebut breakpoint.",
          p2: "Dalam pendekatan mobile-first, kita memakai @media (min-width: ...). Artinya: mulai dari lebar minimal tersebut ke atas, terapkan aturan baru. Breakpoint standar yang umum dipakai adalah 768px (tablet) dan 1024px (laptop/desktop).",
          chips: ["@media (min-width: 768px)", "@media (min-width: 1024px)", "breakpoint"],
          code: '/* Default HP (< 768px): 1 kolom */\n.daftar-kartu {\n  display: grid;\n  grid-template-columns: 1fr;\n  gap: 16px;\n}\n\n/* Tablet (768px ke atas): 2 kolom */\n@media (min-width: 768px) {\n  .daftar-kartu {\n    grid-template-columns: repeat(2, 1fr);\n  }\n}\n\n/* Desktop (1024px ke atas): 3 kolom */\n@media (min-width: 1024px) {\n  .daftar-kartu {\n    grid-template-columns: repeat(3, 1fr);\n    gap: 24px;\n  }\n}',
          explain: [
            "Layar < 768px memakai aturan dasar 1 kolom.",
            "Layar 768px–1023px mengaktifkan media query pertama (2 kolom).",
            "Layar >= 1024px mengaktifkan media query kedua (3 kolom dan gap lebih lebar)."
          ],
          mistakes: [
            "Menaruh @media (min-width: 1024px) di atas @media (min-width: 768px)—urutan terbalik membuat aturan 768px menimpa aturan 1024px!",
            "Membuat terlalu banyak breakpoint rumit padahal 2–3 breakpoint sudah cukup."
          ],
          tip: "Urutkan selalu @media (min-width: ...) dari angka terkecil ke angka terbesar.",
          g: ["Tambahkan @media (min-width: 768px) untuk ubah ke 2 kolom", "Tambahkan @media (min-width: 1024px) untuk tampilan desktop"]
        },
        {
          t: "Gambar & Tipografi Fleksibel",
          s: "Membuat gambar otomatis mengecil dan teks nyaman dibaca.",
          p: "Foto beresolusi tinggi (misal 1600x900) akan meluber keluar dari layar HP jika tidak dibatasi. Dengan memberi max-width: 100% dan height: auto pada <img>, gambar tidak akan pernah lebih lebar dari wadahnya dan tetap mempertahankan rasio aslinya tanpa gepeng.",
          p2: "Untuk judul besar, fungsi CSS clamp(minimal, ideal, maksimal) memungkinkan ukuran huruf membesar secara halus mengikuti lebar layar (vw), namun tetap dibatasi agar tidak terlalu kecil di HP atau terlalu raksasa di monitor besar.",
          chips: ["max-width: 100%", "height: auto", "clamp()", "object-fit: cover"],
          code: 'img {\n  max-width: 100%;\n  height: auto;\n  display: block;\n}\n\n.judul-utama {\n  font-size: clamp(1.6rem, 4vw, 2.8rem);\n  line-height: 1.2;\n}',
          explain: [
            "max-width: 100%: Membatasi lebar gambar maksimal selebar induknya.",
            "height: auto: Menyesuaikan tinggi secara otomatis agar gambar tidak penyok.",
            "clamp(1.6rem, 4vw, 2.8rem): Minimal 1.6rem, ideal 4vw, maksimal 2.8rem."
          ],
          mistakes: [
            "Menulis width: 400px; height: 250px; pada <img> tanpa object-fit: cover yang membuat foto terlihat tertarik atau gepeng."
          ],
          tip: "Tambahkan img { max-width: 100%; height: auto; display: block; } di setiap proyek web agar gambar selalu aman di semua layar.",
          g: ["Terapkan max-width: 100% dan height: auto pada gambar", "Gunakan fungsi clamp() untuk ukuran judul responsif"]
        },
        {
          t: "Navigasi Responsif",
          s: "Mengubah susunan menu agar rapi di ponsel maupun desktop.",
          p: "Bagian header dan navigasi sering kali menjadi penyebab utama tampilan HP berantakan karena banyak tautan berjejer dalam satu baris sempit.",
          p2: "Dengan Flexbox dan media query, kita dapat menyusun logo dan daftar menu secara vertikal (flex-direction: column) di HP dengan padding sentuh yang nyaman, lalu mengubahnya menjadi baris horizontal (flex-direction: row) dengan justify-content: space-between saat dibuka di tablet/desktop.",
          chips: ["flex-direction: column", "flex-direction: row", "flex-wrap: wrap", "area sentuh"],
          code: '.header-nav {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  padding: 14px 18px;\n}\n\n.menu-links {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px;\n}\n\n.menu-links a {\n  padding: 10px 14px;\n  border-radius: 8px;\n}\n\n@media (min-width: 768px) {\n  .header-nav {\n    flex-direction: row;\n    justify-content: space-between;\n    align-items: center;\n  }\n}',
          explain: [
            "Di HP: logo di atas, menu di bawahnya dan membungkus rapi jika banyak.",
            "Di >= 768px: logo di kiri dan menu di kanan dalam satu baris rapi."
          ],
          mistakes: [
            "Membuat tombol menu terlalu kecil dan berdempetan di HP sehingga sulit diklik dengan jari."
          ],
          tip: "Pastikan setiap tautan menu memiliki padding yang cukup agar nyaman disentuh di layar sentuh.",
          g: ["Buat menu menumpuk rapi di layar kecil", "Ubah menu menjadi horizontal di layar lebar memakai media query"]
        }
      ],
      "Project Akhir: Landing Page Responsif Multi-Perangkat",
      "Bangun landing page promosi acara sekolah yang tampil rapi di HP, tablet, dan laptop."
    ),
    "smp-form-aksesibilitas": makeMod(
      "smp-form-aksesibilitas",
      "Form & A11y",
      [
        {
          t: "Elemen Dasar Formulir",
          s: "Mengenal <form>, <input>, <textarea>, dan <button>.",
          p: "Formulir adalah komponen utama yang memungkinkan pengunjung berinteraksi dan mengirim data ke situs web—mulai dari kolom pencarian, pendaftaran lomba, hingga pengiriman pesan kontak.",
          p2: "Seluruh elemen isian dibungkus di dalam tag <form>. Gunakan <input type=\"text\"> untuk masukan singkat satu baris, <textarea> untuk komentar atau pesan multi-baris, dan <button type=\"submit\"> untuk mengirimkan formulir.",
          p3: "Setiap elemen isian sebaiknya memiliki atribut name=\"...\" sebagai penanda kunci data saat dikirim atau diproses oleh JavaScript.",
          chips: ["<form>", "<input>", "<textarea>", "<button type='submit'>", "name", "placeholder"],
          code: '<form id="formKontak">\n  <input type="text" name="nama" placeholder="Masukkan nama lengkap">\n  <textarea name="pesan" rows="4" placeholder="Tulis pesanmu di sini..."></textarea>\n  <button type="submit">Kirim Pesan</button>\n</form>',
          explain: [
            "<form>: Wadah induk yang mengelola pengiriman data dan validasi.",
            "name=\"nama\": Nama identitas kolom.",
            "<textarea rows=\"4\">: Kotak teks panjang setinggi 4 baris.",
            "<button type=\"submit\">: Memicu event submit pada form."
          ],
          mistakes: [
            "Menggantikan <label> dengan placeholder—begitu pengguna mengetik, placeholder menghilang sehingga pengguna lupa kolom apa itu.",
            "Lupa memberi type=\"button\" pada tombol biasa di dalam <form> sehingga klik tombol batal malah ikut mensubmit form."
          ],
          tip: "Selalu pisahkan tombol pengirim (type=\"submit\") dari tombol aksi lain (type=\"button\") di dalam <form>.",
          g: ["Buat form dengan <input type='text'> dan <textarea>", "Tambahkan tombol submit yang jelas"]
        },
        {
          t: "Tipe Input Modern & Label",
          s: "Memakai email, number, date, serta pasangan <label for>.",
          p: "HTML5 menyediakan tipe input khusus seperti email, number, date, tel, dan password. Selain membantu pemeriksaan format dasar, di smartphone tipe ini otomatis memunculkan keyboard yang paling sesuai (misalnya keyboard angka untuk number).",
          p2: "Untuk aksesibilitas, setiap input wajib memiliki <label> yang terhubung melalui pasangan atribut for=\"idYangSama\" pada label dan id=\"idYangSama\" pada input. Dengan begitu, pembaca layar membacakan labelnya, dan klik pada teks label otomatis memfokuskan kursor ke input.",
          chips: ["<label for='...'>", "type='email'", "type='number'", "type='date'"],
          code: '<div class="field">\n  <label for="emailSiswa">Email Siswa</label>\n  <input id="emailSiswa" type="email" name="email" placeholder="andi@sekolah.sch.id">\n</div>\n\n<div class="field">\n  <label for="usiaSiswa">Usia</label>\n  <input id="usiaSiswa" type="number" name="usia" min="11" max="18">\n</div>',
          explain: [
            "for=\"emailSiswa\" cocok dengan id=\"emailSiswa\" sehingga label dan input terhubung resmi.",
            "type=\"email\" memeriksa adanya tanda @ dan nama domain."
          ],
          mistakes: [
            "Menulis <label> tanpa atribut for, atau nilai for tidak sama persis dengan id input."
          ],
          tip: "Klik teks label di browser untuk menguji apakah kursor otomatis masuk ke kotak input—jika ya, hubungannya sudah benar.",
          g: ["Hubungkan setiap <input> dengan <label for='...'>", "Gunakan tipe input email dan number sesuai data"]
        },
        {
          t: "Select, Radio, dan Checkbox",
          s: "Menyediakan pilihan dropdown, opsi tunggal, dan pilihan ganda.",
          p: "Untuk data yang pilihannya sudah pasti, lebih baik menyediakan pilihan daripada membiarkan pengguna mengetik bebas (mengurangi salah ketik). Gunakan <select> untuk daftar dropdown, type=\"radio\" untuk memilih tepat satu opsi, dan type=\"checkbox\" untuk memilih satu atau lebih opsi.",
          p2: "Kunci penting radio button: semua radio dalam satu pertanyaan wajib memiliki atribut name yang persis sama agar browser tahu mereka satu kelompok (memilih satu otomatis membatalkan yang lain).",
          chips: ["<select>", "<option>", "type='radio'", "type='checkbox'", "<fieldset>"],
          code: '<label for="kelas">Pilih Kelas</label>\n<select id="kelas" name="kelas">\n  <option value="">-- Pilih Kelas --</option>\n  <option value="7">Kelas 7</option>\n  <option value="8">Kelas 8</option>\n  <option value="9">Kelas 9</option>\n</select>\n\n<fieldset>\n  <legend>Pilih Sesi Latihan (Satu saja)</legend>\n  <label><input type="radio" name="sesi" value="pagi"> Pagi</label>\n  <label><input type="radio" name="sesi" value="sore"> Sore</label>\n</fieldset>',
          explain: [
            "<select> + <option>: Dropdown hemat tempat untuk banyak pilihan.",
            "name=\"sesi\" yang sama pada kedua radio memastikan hanya 1 sesi yang bisa dipilih.",
            "<fieldset> + <legend>: Memberi judul kelompok pilihan secara semantik."
          ],
          mistakes: [
            "Memberi name berbeda pada tiap radio button sehingga semua pilihan bisa dicentang sekaligus."
          ],
          tip: "Bungkus <input type=\"radio\"> atau <input type=\"checkbox\"> di dalam <label> agar teks pilihannya ikut bisa diklik.",
          g: ["Buat pilihan jurusan/kelas memakai <select>", "Tambahkan grup radio button dan checkbox"]
        },
        {
          t: "Validasi Formulir HTML5",
          s: "Mencegah data kosong atau salah dengan required dan minlength.",
          p: "Validasi formulir memastikan data yang dikirim lengkap dan memenuhi syarat sebelum diproses lebih lanjut. HTML5 menyediakan atribut validasi bawaan yang langsung bekerja tanpa perlu menulis JavaScript.",
          p2: "Gunakan required untuk kolom wajib diisi, minlength dan maxlength untuk batas jumlah huruf, serta min dan max untuk batas angka.",
          chips: ["required", "minlength", "maxlength", "min / max"],
          code: '<label for="nama">Nama Lengkap *</label>\n<input id="nama" type="text" required minlength="3" maxlength="60">\n\n<label for="nilai">Nilai (0–100) *</label>\n<input id="nilai" type="number" required min="0" max="100">',
          explain: [
            "required: Browser menolak submit dan menampilkan pesan jika kolom masih kosong.",
            "minlength=\"3\": Menolak isian kurang dari 3 karakter.",
            "min=\"0\" max=\"100\": Menolak angka di luar rentang 0 sampai 100."
          ],
          mistakes: [
            "Tidak memberi keterangan syarat di dekat label (misal tanda * untuk wajib diisi atau rentang angka) sehingga pengguna bingung saat ditolak."
          ],
          tip: "Selalu beri petunjuk jelas di label atau teks bantuan di bawah input sebelum pengguna menekan tombol kirim.",
          g: ["Tambahkan atribut required pada kolom wajib", "Terapkan minlength atau min/max untuk membatasi input"]
        },
        {
          t: "Aksesibilitas & Fokus Keyboard",
          s: "Memastikan formulir mudah dipakai semua orang termasuk keyboard.",
          p: "Aksesibilitas web (A11y) memastikan semua orang—termasuk pengguna yang menavigasi hanya dengan tombol Tab dan Enter di keyboard—dapat mengisi formulir dengan lancar.",
          p2: "Gunakan pseudo-class :focus-visible di CSS untuk menampilkan bingkai sorotan yang jelas saat elemen dipilih lewat keyboard, dan jaga kontras warna antara teks label, placeholder, dan latar belakang agar nyaman dibaca.",
          chips: [":focus-visible", "outline", "kontras warna", "navigasi Tab"],
          code: 'input, select, textarea, button {\n  font: inherit;\n  padding: 10px 12px;\n  border: 1.5px solid #94a3b8;\n  border-radius: 8px;\n}\n\ninput:focus-visible,\nselect:focus-visible,\ntextarea:focus-visible,\nbutton:focus-visible {\n  outline: 3px solid #4361ee;\n  outline-offset: 2px;\n  border-color: #4361ee;\n}',
          explain: [
            "font: inherit: Membuat teks di dalam input dan tombol mengikuti font utama halaman.",
            ":focus-visible: Memberi garis sorotan biru yang tegas saat berpindah kolom dengan tombol Tab."
          ],
          mistakes: [
            "Menghapus garis fokus dengan outline: none tanpa menyediakan pengganti yang jelas."
          ],
          tip: "Uji formulirmu hanya memakai tombol Tab, Shift+Tab, Spasi, dan Enter tanpa mouse untuk memastikan navigasi keyboard bekerja sempurna.",
          g: ["Tambahkan gaya :focus-visible yang jelas pada input", "Pastikan kontras warna label dan tombol mudah terbaca"]
        }
      ],
      "Project Akhir: Formulir Pendaftaran Ekstrakurikuler Aksesibel",
      "Buat halaman formulir pendaftaran ekstrakurikuler lengkap dengan validasi dan aksesibilitas."
    ),
    "smp-javascript-dasar-dom": makeMod(
      "smp-javascript-dasar-dom",
      "JS & DOM",
      [
        {
          t: "Variabel & Fungsi JavaScript",
          s: "Mengenal let, const, tipe data, dan fungsi dasar.",
          p: "HTML menyusun kerangka halaman dan CSS mengatur tampilannya, sedangkan JavaScript memberi 'otak' agar halaman bisa berpikir, menghitung, dan bereaksi terhadap pengguna. Untuk menyimpan informasi sementara, JavaScript menggunakan variabel dengan kata kunci const (tetap) dan let (bisa berubah).",
          p2: "Data di dalam variabel memiliki tipe dasar seperti String (teks dalam tanda kutip), Number (angka untuk hitungan), dan Boolean (true atau false untuk logika). Untuk membungkus serangkaian perintah agar bisa dipanggil berulang kali, kita membuat fungsi (function) yang dapat menerima input (parameter) dan mengembalikan hasil (return).",
          analogy: "Variabel seperti kotak berlabel di meja belajar: kotak const disegel isinya agar tidak tertukar, sedangkan kotak let boleh dibuka dan diganti isinya kapan saja. Fungsi adalah resep masakan yang tinggal dipanggil namanya setiap kali ingin dipakai.",
          chips: ["const", "let", "String / Number / Boolean", "function", "return"],
          syntax: [
            "const nama = 'Rani'; — Menyimpan nilai tetap (tidak bisa diisi ulang).",
            "let skor = 0; — Menyimpan nilai yang dapat diperbarui.",
            "function namaFungsi(param) { ... return hasil; } — Blok kode yang dapat digunakan ulang."
          ],
          code: 'const namaKlub = "Klub Coding SMP";\nlet jumlahAnggota = 12;\n\nfunction tambahAnggota(tambahan) {\n  jumlahAnggota = jumlahAnggota + tambahan;\n  return namaKlub + " kini memiliki " + jumlahAnggota + " anggota.";\n}\n\nconsole.log(tambahAnggota(3));\nconsole.log(tambahAnggota(2));',
          explain: [
            "const namaKlub: Nilai teks tetap, aman dari perubahan tidak sengaja.",
            "let jumlahAnggota: Dimulai dari 12 dan bertambah setiap kali fungsi dipanggil.",
            "tambahAnggota(3): Memasukkan angka 3 ke parameter tambahan, mengubah jumlahAnggota jadi 15, lalu mengembalikan kalimat lengkap."
          ],
          table: [
            ["Kata Kunci", "Boleh Diisi Ulang?", "Kapan Dipakai?"],
            ["const", "Tidak", "Nilai tetap, referensi elemen DOM, fungsi"],
            ["let", "Ya", "Penghitung (counter), skor, status yang berubah"],
            ["var", "Ya (lama)", "Hindari di kode modern karena rawan bug cakupan"]
          ],
          mistakes: [
            "Mencoba mengubah nilai variabel const (memunculkan TypeError: Assignment to constant variable).",
            "Lupa menulis kata kunci return di dalam fungsi yang seharusnya menghasilkan nilai."
          ],
          tip: "Selalu gunakan const secara default; ganti ke let hanya jika variabel memang perlu diubah nilainya.",
          g: ["Deklarasikan variabel memakai const dan let", "Buat fungsi untuk menghitung atau memformat teks"]
        },
        {
          t: "Memilih Elemen DOM",
          s: "Mengakses elemen HTML lewat document.querySelector.",
          p: "Ketika browser memuat file HTML, seluruh tag HTML diubah menjadi struktur pohon objek di memori yang disebut DOM (Document Object Model). Lewat objek global document, JavaScript bisa mencari elemen mana saja di halaman untuk dibaca atau dimodifikasi.",
          p2: "Metode paling modern dan serbaguna adalah document.querySelector(\"selector\"), yang menggunakan aturan selector CSS yang sudah kamu kenal (#id untuk ID, .class untuk kelas, atau nama tag). Jika ingin mengambil seluruh elemen yang cocok sekaligus, gunakan document.querySelectorAll().",
          chips: ["DOM", "document.querySelector", "document.querySelectorAll", "#id / .class"],
          code: '<h1 id="judul">Halo Dunia</h1>\n<button class="btn-ubah">Ubah Teks</button>\n\n<script>\n  const judulEl = document.querySelector("#judul");\n  const tombolEl = document.querySelector(".btn-ubah");\n  console.log("Teks awal:", judulEl.textContent);\n</script>',
          explain: [
            "document.querySelector(\"#judul\"): Mengambil elemen dengan id='judul'.",
            "document.querySelector(\".btn-ubah\"): Mengambil elemen pertama dengan class='btn-ubah'.",
            "Menyimpan elemen ke dalam variabel const agar mudah dipakai berulang kali."
          ],
          mistakes: [
            "Menaruh <script> di dalam <head> tanpa defer, sehingga querySelector mengembalikan null karena <body> belum selesai dimuat.",
            "Lupa menulis tanda # untuk id atau . untuk class di dalam querySelector."
          ],
          tip: "Letakkan tag <script> tepat sebelum penutup </body> agar seluruh elemen HTML sudah tersedia saat JavaScript berjalan.",
          g: ["Pilih elemen HTML memakai document.querySelector", "Simpan referensi elemen ke dalam variabel"]
        },
        {
          t: "Mengubah Konten & Gaya",
          s: "Memperbarui textContent dan classList secara dinamis.",
          p: "Setelah memegang referensi elemen DOM, kita bisa memperbarui teks di dalamnya menggunakan properti textContent. Dibandingkan innerHTML, textContent jauh lebih aman untuk menampilkan teks biasa karena tidak mengeksekusi tag HTML yang berisiko memicu celah keamanan (XSS).",
          p2: "Untuk mengubah tampilan—seperti menyalakan mode gelap, menandai kartu aktif, atau menyembunyikan kotak—cara terbaik adalah menambah atau menghapus kelas CSS memakai classList.add(), classList.remove(), dan classList.toggle().",
          chips: ["textContent", "classList.add", "classList.remove", "classList.toggle"],
          code: 'const statusEl = document.querySelector("#status");\nconst kartuEl = document.querySelector(".kartu");\n\nstatusEl.textContent = "Status: Aktif ✅";\nkartuEl.classList.toggle("aktif");',
          explain: [
            "statusEl.textContent = ...: Mengganti teks di dalam elemen secara aman.",
            "kartuEl.classList.toggle(\"aktif\"): Menambah kelas 'aktif' jika belum ada, atau menghapusnya jika sudah ada."
          ],
          mistakes: [
            "Menggunakan innerHTML untuk menampilkan teks ketikan pengguna.",
            "Mengubah banyak properti CSS satu per satu di JavaScript padahal cukup mengganti satu kelas lewat classList."
          ],
          tip: "Simpan desain visual di file CSS dalam bentuk kelas (.aktif, .dark, .hidden), lalu kendalikan lewat JavaScript memakai classList.",
          g: ["Ubah teks elemen memakai textContent", "Tambah/hapus kelas CSS menggunakan classList.toggle"]
        },
        {
          t: "Event Listener Interaktif",
          s: "Menanggapi klik tombol dan input pengguna dengan addEventListener.",
          p: "Interaktivitas terjadi ketika JavaScript bereaksi terhadap kejadian (event) dari pengguna, seperti klik mouse ('click'), pengetikan di kotak input ('input'), atau pengiriman formulir ('submit').",
          p2: "Dengan elemen.addEventListener(\"namaEvent\", fungsiPenangan), kita memberi tahu browser: 'Tolong tunggu sampai kejadian ini terjadi pada elemen ini, lalu jalankan fungsi ini.'",
          chips: ["addEventListener", "'click'", "'input'", "arrow function () => {}"],
          code: 'const tombol = document.querySelector("#btnHitung");\nconst angkaEl = document.querySelector("#angka");\nlet hitung = 0;\n\ntombol.addEventListener("click", () => {\n  hitung += 1;\n  angkaEl.textContent = "Tombol diklik: " + hitung + " kali";\n});',
          explain: [
            "addEventListener(\"click\", ...): Memasang pendengar klik pada tombol.",
            "Setiap kali diklik, hitung bertambah 1 dan teks angkaEl langsung diperbarui di layar."
          ],
          mistakes: [
            "Memanggil fungsi langsung dengan tanda kurung di addEventListener('click', fungsi()) sehingga fungsi berjalan sekali saat halaman dibuka lalu tidak bereaksi saat diklik."
          ],
          tip: "Jika tombol tidak merespons saat diklik, buka Console browser (F12) untuk mengecek apakah ada kesalahan penulisan nama id/class.",
          g: ["Pasang event listener 'click' pada tombol", "Jalankan fungsi pembaruan tampilan saat tombol diklik"]
        },
        {
          t: "Interaksi Form & Daftar Dinamis",
          s: "Membaca nilai input dan menambahkan elemen baru ke halaman.",
          p: "Pada aplikasi interaktif seperti To-Do List, pengguna mengetik item baru lalu menekan Tambah. Secara default, saat <form> disubmit, browser me-reload seluruh halaman sehingga semua variabel JavaScript terhapus.",
          p2: "Untuk mencegahnya, panggil e.preventDefault() di dalam handler 'submit'. Lalu baca nilai ketikan pengguna lewat input.value.trim(), buat elemen baru dengan document.createElement(\"li\"), isi teksnya dengan textContent, dan tempelkan ke daftar memakai appendChild().",
          chips: ["e.preventDefault()", "input.value.trim()", "document.createElement", "appendChild"],
          code: 'const form = document.querySelector("#formTugas");\nconst input = document.querySelector("#inputTugas");\nconst daftar = document.querySelector("#daftarTugas");\n\nform.addEventListener("submit", (e) => {\n  e.preventDefault();\n  const teks = input.value.trim();\n  if (!teks) return;\n\n  const li = document.createElement("li");\n  li.textContent = teks;\n  daftar.appendChild(li);\n  input.value = "";\n});',
          explain: [
            "e.preventDefault(): Menghentikan refresh halaman bawaan form.",
            "input.value.trim(): Mengambil teks input tanpa spasi kosong di ujung.",
            "document.createElement(\"li\") & appendChild(li): Membuat dan menambahkan item daftar baru."
          ],
          mistakes: [
            "Lupa memanggil e.preventDefault() sehingga halaman selalu reload dan daftar baru hilang.",
            "Membaca input.value di luar event listener (nilainya akan selalu kosong)."
          ],
          tip: "Selalu kosongkan input.value = \"\" setelah item ditambahkan agar pengguna langsung siap mengetik item berikutnya.",
          g: ["Baca nilai input dengan .value dan cegah reload dengan preventDefault()", "Buat elemen <li> baru dan tambahkan ke daftar memakai appendChild"]
        }
      ],
      "Project Akhir: Aplikasi To-Do List Interaktif",
      "Buat aplikasi daftar tugas interaktif yang bisa menambah, menandai selesai, dan menghapus tugas."
    ),
    "smp-portofolio-web-pribadi": {
      materi: [],
      tasks: [
        {
          id: "smp-portofolio-web-pribadi-project",
          title: "Project Besar: Website Portofolio Pribadi",
          label: "Project Akhir",
          desc: "Bangun website portofolio pribadi lengkap: halaman profil semantik, galeri proyek Flexbox/Grid responsif, form kontak aksesibel, dan interaksi JavaScript DOM.",
          poin: 100,
          hint: "Gabungkan seluruh kemampuan HTML, CSS Responsif, Form, dan JavaScript yang telah dipelajari di Tahap 2.",
          type: "project",
          goals: [
            { text: "Struktur HTML5 semantik (header, nav, main, section, footer)" },
            { text: "Tata letak Flexbox & Grid yang responsif di HP dan desktop" },
            { text: "Formulir kontak aksesibel dengan validasi HTML5" },
            { text: "Minimal 1 fitur interaktif JavaScript DOM (filter/modal/tema)" }
          ]
        }
      ]
    }
  };

  global.DCSmpWebSeed = MODS;
})(typeof window !== "undefined" ? window : globalThis);
