// ============================================================
// DATA KONTEN JALUR BELAJAR — Ruang KKA
// ------------------------------------------------------------
// FILE INI HANYA BERISI KONTEN. Untuk menambah / mengubah task,
// cukup edit file ini. Mesin (status, koin, kunci) ada di jalur-belajar.js.
//
// Struktur:  Tahap → Pembelajaran/Jalur → Task 1..N → Project Akhir
//
// ---------- CARA MENAMBAH TASK ----------
// Tambahkan satu baris di dalam `tasks: [ ... ]` milik sebuah jalur.
// Id, nomor, label, dan kunci berurutan dibuat otomatis.
//
//   editor(opsi, judul, deskripsi, petunjuk)     → interactive: dicek otomatis di editor Scratch
//   kode(opsi, judul, deskripsi, petunjuk)       → interactive: dicek otomatis di Text Editor (HTML/CSS)
//   kuis(opsi, judul, deskripsi, [soal...])      → interactive: kuis pilihan ganda
//   luar(opsi, judul, deskripsi, langkah, checklist) → external: dikerjakan di luar website
//   proyek(opsi, judul, deskripsi, langkah, checklist) → Project Akhir (satu per jalur)
//
// `opsi` boleh dihilangkan. Isinya (semua boleh dikosongkan):
//   materi:  ["hal yang dipelajari", ...]
//   halamanMateri: "/SD/materi/tahap-2/3D&Roblox/g2-t1.html"  (alamat halaman materi; kalau diisi, muncul tombol 📺 Lihat Materi di halaman task. File ditaruh di folder Materi/)
//   poin:    15                         (kalau kosong → POIN_TASK / POIN_PROJECT)
//   sukses:  "kapan task interactive dianggap berhasil"
//   gagal:   "kapan task interactive dianggap belum berhasil"
//   awal:    { html: "...", css: "..." } (khusus kode: isi editor saat dibuka & saat Reset; untuk Python/PHP: { python: "..." } / { php: "..." })
//   bahasa:  ["html"]                   (khusus kode: tab yang tampil; kosong = html dan css)
//            ["python"] | ["php"]       (Text Editor menjalankan Python/PHP di browser; hasilnya tampil di kotak Output)
//   langkah: ["langkah 1", ...]         (khusus kode: daftar langkah yang tampil di kartu misi Text Editor, supaya siswa ingat harus ngapain)
//   cek:     [ { teks, tag | css | kode | keluaran | uji } ]  (khusus kode: syarat berhasil, lihat contoh di jalur Website)
//              tag: "h1", isi: true, min: 1        → ada elemen HTML (isi:true = ada tulisannya)
//              css: { pada: "body", prop: ["color"] } → ada aturan CSS (atau kelas: true = ada class)
//              kode: "def "  atau  /for .+ in range/  → tulisan yang harus ada di KODE anak (semua bahasa)
//              keluaran: "halo"  atau  /\d+/          → tulisan yang harus muncul di OUTPUT program Python/PHP setelah ▶ Jalankan
//              uji: (ctx) => true/false            → syarat bebas (ctx.doc, ctx.rules, ctx.html, ctx.css, ctx.python, ctx.php, ctx.kode, ctx.output, ctx.error)
//              Contoh task Python:  kode({ bahasa: ["python"], awal: { python: "# tulis di sini\n" },
//                                         cek: [ { teks: "Mencetak sapaan", keluaran: /halo/i }, { teks: "Memakai variabel", kode: /\w+\s*=/ } ] }, "Judul", "Deskripsi", "Petunjuk")
//   praktik: "block" | "text" | "external" | "physical"   (tombol 🚀 Mulai Praktik; boleh dikosongkan)
//              block    = buka Block Editor (jalur 2D Game)
//              text     = buka Text Editor (jalur Website: HTML + CSS)
//              external = petunjuk + checklist, dikerjakan di aplikasi luar (Roblox Studio, ScratchJr, ...)
//              physical = petunjuk + unggah foto/video, dikerjakan di dunia nyata
//              Kosong → editor(...) = block, kode(...) = text, luar(...) = external, kuis(...) = tanpa praktik.
//              block/text di kuis(...) atau luar(...) membuka editor dalam mode bebas; task tetap selesai lewat kuis/checklist.
//   aplikasi: "Roblox Studio"           (task external: nama aplikasi; kosong → ikut aplikasi Project Akhir jalur itu)
//   tujuan:  "tujuan project"           (khusus proyek)
//   jenis:   "block" | "text" | "external" | "fisik"   (khusus proyek: cara mengerjakan & mengumpulkan)
//              block = Block Editor, text = Text Editor, external = aplikasi luar, fisik = karya nyata (foto/video)
//   aplikasi: "Roblox Studio"           (khusus proyek jenis external: nama aplikasi luar)
//   kumpul:  ["cara mengumpulkan", ...] (khusus proyek)
//   lencana: "🏆 nama hadiah"           (khusus proyek)
//
// Catatan: task `editor` baru butuh syarat cek blok di Scratch/src/15-mission.js (EDITOR_GOALS).
// ============================================================

(function () {

// ---------- pembuat data (opsi di depan boleh dilewati) ----------
const pisah = (a) => (a[0] && typeof a[0] === "object" && !Array.isArray(a[0])) ? [a[0], a.slice(1)] : [{}, a];
const editor = (...a) => { const [o, [title, desc, hint]] = pisah(a);          return Object.assign({ type: "interactive", kind: "editor", title, desc, hint }, o); };
const kode   = (...a) => { const [o, [title, desc, hint]] = pisah(a);           return Object.assign({ type: "interactive", kind: "code", title, desc, hint }, o); };
const kuis   = (...a) => { const [o, [title, desc, quiz]] = pisah(a);          return Object.assign({ type: "interactive", kind: "quiz", title, desc, quiz }, o); };
const model3d = (...a) => { const [o, [title, desc, hint]] = pisah(a); return Object.assign({ type: "interactive", kind: "model3d", title, desc, hint }, o); };
const bagian = (c) => c.parts.filter((p) => p.shape !== "spawn");   // semua benda selain Tempat Muncul
const luar   = (...a) => { const [o, [title, desc, steps, checklist]] = pisah(a);  return Object.assign({ type: "external", title, desc, steps, checklist }, o); };
const proyek = (...a) => { const [o, [title, desc, steps, checklist]] = pisah(a);  return Object.assign({ type: "project", title, desc, steps, checklist }, o); };

window.LP_DATA = {
  // ---------- KOIN (ubah angka di sini) ----------
  POIN_TASK: 10,        // setiap task selesai
  POIN_PROJECT: 50,     // Project Akhir
  // Bonus percobaan pertama (+5) TIDAK dihitung di sini: server yang menentukan (nol kegagalan tercatat + belum pernah didapat)

  LABEL: ["Kenalan", "Mencoba", "Berkreasi", "Mengembangkan", "Menggabungkan"],
  TIPE: {
    interactive: { icon: "🟢", nama: "Interactive", info: "Dikerjakan langsung di website" },
    external:    { icon: "🔵", nama: "External",    info: "Dikerjakan di aplikasi atau kegiatan nyata" },
    project:     { icon: "🟣", nama: "Project",     info: "Membuat karya" }
  },

  // ============================================================
  // DATA TAHAP
  // ============================================================
  tahap: [
    {
      id: "basic", no: 1, emoji: "🌱", nama: "Tahap 1 — Basic", usia: "7–9 tahun",
      desc: "Kenalan dengan animasi, seni, dan desain lewat kegiatan seru!",
      slogan: "Petualangan seru: animasi, seni komputer, tanah liat, desain rumah, dan kartun!",
      pembelajaran: [

        // ---------------- 1. ANIMASI SEDERHANA ----------------
        {
          id: "p1", emoji: "🎬", warna: "#ff8a5c", judul: "Animasi Sederhana",
          desc: "Bikin karakter bergerak, berbicara, dan bersuara!",
          tasks: [
            editor({"materi": ["Blok Events: when 🚩 clicked", "Blok Motion: move 10 steps", "Cara menjalankan program dengan bendera hijau"], "sukses": "Ada blok \"when 🚩 clicked\" yang tersambung ke \"move 10 steps\", lalu bendera hijau diklik.", "gagal": "Belum ada blok move, atau blok belum tersambung di bawah \"when 🚩 clicked\"."}, "Karakter Bergerak", "Kenalan dengan gerakan! Buat karakter berjalan saat bendera hijau diklik.",
              "Ambil \"when 🚩 clicked\" dari Events, lalu \"move 10 steps\" dari Motion dan tempelkan di bawahnya."),
            editor({"materi": ["Menambah latar belakang (backdrop)", "Blok Looks: switch backdrop to"], "sukses": "Ada blok \"switch backdrop\" atau \"next backdrop\" di bawah \"when 🚩 clicked\", lalu bendera hijau diklik.", "gagal": "Blok ganti latar belum dipakai atau belum tersambung."}, "Ganti Latar", "Sekarang coba ganti latar belakang ceritamu.",
              "Pilih latar baru lewat tombol 🖼️＋ di bawah panggung, lalu pakai blok \"switch backdrop to\" dari Looks."),
            editor({"materi": ["Blok Looks: say dan think", "Menyusun beberapa blok berurutan"], "sukses": "Ada minimal 2 blok say/think dalam satu rangkaian, lalu bendera hijau diklik.", "gagal": "Blok bicara kurang dari 2, atau tidak tersambung dalam satu rangkaian."}, "Karakter Berbicara", "Buat karakter mengobrol: berbicara dan berpikir bergantian.",
              "Pakai \"say\" dan \"think\" dari Looks. Tempel dua atau lebih di bawah \"when 🚩 clicked\"."),
            editor({"materi": ["Blok Sound: start sound", "Menggabungkan suara dengan gerakan atau percakapan"], "sukses": "Ada blok Sound dalam rangkaian yang sama dengan blok Motion atau Looks, lalu bendera hijau diklik.", "gagal": "Blok Sound belum ada, atau berdiri sendiri (tidak satu rangkaian dengan blok aksi)."}, "Tambah Suara", "Beri suara supaya animasimu lebih hidup!",
              "Tambahkan \"start sound\" dari Sound di rangkaian yang sama dengan blok gerak atau say."),
            editor({"materi": ["Menggabungkan Motion, Looks, dan Sound", "Urutan kejadian dalam sebuah cerita"], "sukses": "Satu rangkaian berisi gerak, ganti latar, bicara, dan suara, lalu bendera hijau diklik.", "gagal": "Masih ada jenis blok yang belum dipakai, atau belum semuanya satu rangkaian."}, "Gabungkan Semuanya", "Satukan gerakan, latar, percakapan, dan suara dalam satu rangkaian.",
              "Susun satu rangkaian di bawah \"when 🚩 clicked\": move → switch backdrop → say → start sound."),
            editor({"materi": ["Blok Control: wait untuk mengatur jeda dialog", "Mengatur tempo percakapan antar tokoh", "Menggunakan say for seconds agar teks hilang otomatis", "Menggabungkan gerak lalu jeda sebelum berbicara"], "sukses": "Ada minimal 2 blok say/think yang dipisahkan oleh blok wait di bawah \"when 🚩 clicked\", lalu bendera hijau diklik.", "gagal": "Belum ada blok wait di antara percakapan, atau belum dijalankan dengan bendera hijau."}, "Jeda Percakapan", "Atur jeda waktu supaya percakapan karaktermu terasa alami dan mudah dibaca.",
              "Susun: say \"Halo!\" for 2 seconds → wait 1 seconds → say \"Apa kabar?\" for 2 seconds di bawah \"when 🚩 clicked\"."),
            editor({"materi": ["Blok Looks: next costume untuk animasi ekspresi", "Mengganti kostum sambil berbicara", "Membuat karakter terlihat lebih ekspresif", "Kombinasi kostum dan jeda"], "sukses": "Ada blok next costume dan blok say/think dalam satu rangkaian di bawah \"when 🚩 clicked\", lalu bendera hijau diklik.", "gagal": "Belum ada blok next costume atau belum digabung dengan blok bicara."}, "Ekspresi Karakter", "Buat karaktermu berganti kostum sambil berbicara agar ceritanya makin seru!",
              "Pasang \"next costume\" sebelum atau sesudah blok \"say\" di bawah \"when 🚩 clicked\"."),
            editor({"materi": ["Blok Motion: go to x: y: untuk posisi awal", "Mengatur titik awal cerita sebelum mulai", "Mengembalikan karakter ke posisi semula", "Memastikan animasi selalu rapi saat diulang"], "sukses": "Ada blok go to x: y: di awal rangkaian \"when 🚩 clicked\" diikuti blok Motion atau Looks, lalu bendera hijau diklik.", "gagal": "Belum ada blok go to x: y: di bawah \"when 🚩 clicked\"."}, "Posisi Awal Cerita", "Pastikan karaktermu selalu memulai cerita dari posisi yang tepat setiap bendera hijau diklik.",
              "Taruh \"go to x: 0 y: 0\" (atau angka lain) tepat di bawah \"when 🚩 clicked\" sebelum blok gerak atau bicara."),
            editor({"materi": ["Menyusun alur cerita lengkap: awal, tengah, akhir", "Mengatur posisi awal, latar, dialog, dan suara", "Menggunakan jeda antar adegan", "Persiapan sebelum membuat Proyek 1: Cerita Bergambar"], "sukses": "Satu rangkaian memiliki go to x: y:, switch backdrop, minimal 2 say/think, wait, dan start sound, lalu bendera hijau diklik.", "gagal": "Masih ada elemen cerita (posisi awal, latar, dialog, jeda, atau suara) yang belum lengkap."}, "Latihan Mini Cerita", "Gabungkan posisi awal, ganti latar, dialog berjeda, dan suara menjadi satu adegan cerita utuh!",
              "Susun: go to x: y: → switch backdrop → say → wait → say → start sound.")
          ],
          project: proyek({"jenis": "block", "tujuan": "Membuat cerita sederhana dengan 2-3 karakter yang saling berbicara menggunakan pemrograman visual.", "kumpul": ["Kerjakan langsung di Block Editor di website ini (tidak memakai website luar)", "Export / simpan hasil projectmu menjadi file HTML", "Unggah file HTML hasil projectmu di halaman ini"], "lencana": "🎬 Lencana Animator", "langkah": ["Pilih 2 karakter (misalnya, kucing dan anjing).", "Buat latar belakang yang kamu suka.", "Untuk karakter kucing: Ketika bendera hijau diklik, Ucapkan \"Halo!\" selama 2 detik.", "Untuk karakter anjing: Ketika bendera hijau diklik, Tunggu 2 detik, Ucapkan \"Halo juga!\" selama 2 detik.", "Tambahkan blok lain seperti Tunggu 2 detik dan Ucapkan untuk membuat cerita lebih panjang."]}, "Proyek 1: Cerita Bergambar", "Buatlah sebuah cerita sederhana dengan 2-3 karakter yang saling berbicara menggunakan pemrograman visual.",
            ["Pikirkan cerita pendek: siapa tokohnya dan apa yang terjadi?",
             "Pilih karakter dan latar belakang.",
             "Buat karakter bergerak dan berbicara.",
             "Tambahkan suara atau efek jika ada.",
             "Jalankan animasimu, lalu ambil foto atau screenshot hasilnya."],
            ["Ada minimal 1 karakter", "Ada latar belakang", "Ada gerakan", "Ada percakapan",
             "Ada suara atau efek (jika tersedia)", "Ada alur cerita sederhana (awal, tengah, akhir)"])
        },

        // ---------------- 2. SENI DARI KOMPUTER ----------------
        {
          id: "p2", emoji: "🖥️", warna: "#4c9aff", judul: "Seni dari Komputer",
          desc: "Berkarya seni memakai perangkat keras dan perangkat lunak komputer.",
          tasks: [
            editor({ materi: ["Blok Looks: set color effect", "Blok Control: wait", "Memberi jeda supaya perubahan terlihat"],
                     sukses: "Ada minimal 2 blok color effect dan 1 blok wait di bawah \"when 🚩 clicked\", lalu bendera hijau diklik.",
                     gagal: "Blok color effect kurang dari 2, belum ada blok wait, atau belum tersambung di bawah \"when 🚩 clicked\"." },
              "Warna Ajaib", "Ubah warna karaktermu seperti sulap! Beri jeda supaya kamu sempat melihat tiap warna.",
              "Pakai \"change color effect by\" atau \"set color effect to\" dari Looks, lalu \"wait 1 seconds\" dari Control. Susun: warna → tunggu → warna."),
            editor({ materi: ["Blok Control: repeat", "Blok Motion: turn", "Satu lingkaran penuh = 360 derajat"],
                     sukses: "Ada blok turn di dalam blok repeat, dan jumlah ulangan × sudut putarnya minimal 360, lalu bendera hijau diklik.",
                     gagal: "Blok turn belum ada di dalam repeat, atau putarannya belum sampai satu lingkaran penuh (360)." },
              "Putar Satu Lingkaran", "Buat karaktermu berputar satu lingkaran penuh tanpa menyusun blok turn berkali-kali.",
              "Taruh \"turn 15 degrees\" di DALAM \"repeat\". Ubah angka repeat menjadi 24, karena 24 × 15 = 360 derajat."),
            editor({ materi: ["Perulangan dengan repeat", "Mengubah color effect di dalam perulangan", "Jeda di dalam perulangan"],
                     sukses: "Di dalam blok repeat ada blok color effect dan blok wait, lalu bendera hijau diklik.",
                     gagal: "Blok color effect atau blok wait belum berada di dalam repeat." },
              "Pelangi Berputar", "Buat warna karaktermu berganti-ganti terus seperti pelangi.",
              "Di dalam \"repeat 20\", pasang \"change color effect by 25\" lalu \"wait 0.2 seconds\"."),
            editor({ materi: ["Blok Motion: glide to x y", "Koordinat x dan y di panggung", "Membuat jalur gerak seperti garis lukisan"],
                     sukses: "Ada minimal 3 blok glide dengan tujuan yang berbeda-beda, lalu bendera hijau diklik.",
                     gagal: "Blok glide kurang dari 3, atau tujuannya (x dan y) masih sama semua." },
              "Lukis dengan Gerakan", "Buat karaktermu meluncur ke beberapa tempat dan membentuk jalur seperti lukisan.",
              "Pakai \"glide 1 secs to x: y:\" tiga kali dengan angka berbeda, misalnya (-100, 80), (100, 80), lalu (0, -80) sehingga membentuk segitiga."),
            editor({ materi: ["Menggabungkan perulangan, gerak, dan tampilan", "Merencanakan sebuah pertunjukan seni"],
                     sukses: "Satu rangkaian berisi ganti latar, repeat yang berisi blok Motion dan blok Looks, serta blok bicara, lalu bendera hijau diklik.",
                     gagal: "Masih ada bagian yang belum dipakai, atau repeat belum berisi blok Motion dan blok Looks." },
              "Karya Seni Bergerak", "Satukan semuanya: latar baru, perulangan gerak dan warna, lalu karaktermu menyapa penonton.",
              "Susun: switch backdrop → repeat 12 { turn 30, change color effect by 25 (atau change size), wait 0.2 } → say. Semuanya di bawah \"when 🚩 clicked\"."),
            editor({ materi: ["Blok Control: forever untuk perulangan tanpa henti", "Perbedaan repeat (jumlah tertentu) dan forever (terus menerus)", "Menggerakkan benda jatuh dengan change y by negatif", "Menguji animasi berjalan terus"],
                     sukses: "Ada blok forever yang berisi blok Motion di bawah \"when 🚩 clicked\", lalu bendera hijau diklik.",
                     gagal: "Belum ada blok forever atau belum ada blok Motion di dalamnya." },
              "Gerak Terus Menerus", "Buat benda bergerak terus menerus tanpa berhenti memakai blok forever.",
              "Ambil \"forever\" dari Control, taruh di bawah \"when 🚩 clicked\", lalu masukkan \"change y by -5\" dari Motion."),
            editor({ materi: ["Blok Events: when key pressed untuk kontrol kiri & kanan", "Mengubah posisi x dengan angka positif (kanan) dan negatif (kiri)", "Mengontrol karakter pemain seperti di game", "Menguji respons tombol panah"],
                     sukses: "Ada 2 blok \"when key pressed\" berbeda yang masing-masing memakai change x by, lalu bendera hijau diklik.",
                     gagal: "Belum ada 2 tombol berbeda dengan blok change x by." },
              "Kontrol Kiri & Kanan", "Buat karaktermu bisa digerakkan ke kiri dan kanan menggunakan tombol panah!",
              "Buat 2 rangkaian: when [right arrow] key pressed → change x by 10, dan when [left arrow] key pressed → change x by -10."),
            editor({ materi: ["Blok Control: if then untuk mengecek kondisi", "Blok Sensing: touching untuk mendeteksi sentuhan", "Blok Looks: hide untuk menyembunyikan benda", "Logika dasar game tangkap benda"],
                     sukses: "Ada blok if di dalam forever/repeat yang memakai kondisi touching dan berisi blok hide, lalu bendera hijau diklik.",
                     gagal: "Belum ada blok if dengan kondisi touching dan blok hide di dalamnya." },
              "Tangkap & Sembunyikan", "Buat benda menghilang saat menyentuh karakter lain atau tepi layar!",
              "Di dalam \"forever\", pasang \"if <touching ...> then { hide }\". Jangan lupa pasang \"show\" di awal."),
            editor({ materi: ["Menggabungkan gerak jatuh, kontrol, dan deteksi sentuhan", "Mengembalikan posisi awal dengan show dan go to x: y:", "Menyiapkan logika lengkap Game Tangkap Benda", "Persiapan Proyek 2: Algoritma Game Tangkap Benda"],
                     sukses: "Ada show dan go to di awal, forever berisi change y dan if touching → hide, lalu bendera hijau diklik.",
                     gagal: "Masih ada bagian game (show, go to, forever, change y, atau if touching) yang belum lengkap." },
              "Simulasi Game Tangkap", "Gabungkan semua blok menjadi simulasi mini game tangkap benda sebelum membuat Proyek 2!",
              "Susun: when 🚩 clicked → show → go to x: 0 y: 150 → forever { change y by -5, if <touching ...> then { hide } }.")
          ],
          project: proyek({"jenis": "block", "tujuan": "Membuat game sederhana untuk menggerakkan karakter menangkap benda yang jatuh dari atas.", "kumpul": ["Kerjakan langsung di Block Editor di website ini (tidak memakai website luar)", "Export / simpan hasil projectmu menjadi file HTML", "Unggah file HTML hasil projectmu di halaman ini"], "lencana": "🎨 Lencana Seniman Digital", "langkah": ["Buat karakter untuk ditangkap (misalnya, apel) dan karakter untuk menangkap (misalnya, keranjang).", "Untuk keranjang: Ketika tombol panah kiri ditekan, Ubah x sebesar -10. Ketika tombol panah kanan ditekan, Ubah x sebesar 10.", "Untuk apel: Ketika bendera hijau diklik, Ulangi terus menerus, Ubah y sebesar -5 (apel akan jatuh).", "Tambahkan kondisi: Jika menyentuh [keranjang], Sembunyikan."]}, "Proyek 2: Algoritma Game Tangkap Benda", "Buat game sederhana di mana kamu harus menggerakkan karakter untuk menangkap benda yang jatuh dari atas.",
            ["Pilih tema posternya, misalnya hewan, taman, atau kota.", "Gambar dan beri warna.", "Tambahkan judul poster.", "Simpan, lalu foto atau screenshot hasilnya."],
            ["Posterku punya gambar", "Posterku berwarna", "Posterku punya judul", "Aku memakai ide dari Task 1–5"])
        },

        // ---------------- 3. MEMAHAT TANAH LIAT ----------------
        {
          id: "p3", emoji: "🏺", warna: "#c9843f", judul: "Memahat Tanah Liat",
          desc: "Meremas, menggulung, dan memahat tanah liat menjadi karya.",
          tasks: [
            editor({ materi: ["Blok Events: when key pressed", "Karakter bergerak karena tombol", "Menguji dengan bendera hijau dan keyboard"],
                     sukses: "Ada blok \"when key pressed\" yang tersambung ke blok Motion, lalu bendera hijau diklik.",
                     gagal: "Belum ada \"when key pressed\", atau belum ada blok Motion yang tersambung di bawahnya." },
              "Gerak dengan Tombol", "Sekarang karaktermu bergerak karena kamu menekan tombol, bukan hanya bendera hijau!",
              "Ambil \"when space key pressed\" dari Events, lalu pasang \"change x by 10\" dari Motion di bawahnya. Klik bendera hijau, lalu coba tekan tombolnya."),
            editor({ materi: ["Beberapa blok event sekaligus", "Memilih tombol yang berbeda", "Gerak ke atas, bawah, kiri, dan kanan"],
                     sukses: "Ada minimal 4 blok \"when key pressed\" dengan tombol yang berbeda-beda, masing-masing tersambung ke blok Motion, lalu bendera hijau diklik.",
                     gagal: "Blok \"when key pressed\" kurang dari 4, tombolnya ada yang sama, atau ada yang belum punya blok Motion." },
              "Pahat ke Empat Arah", "Buat karaktermu bisa digerakkan ke atas, bawah, kiri, dan kanan dengan tombol panah.",
              "Buat 4 rangkaian. Ganti tombol tiap \"when key pressed\" menjadi panah atas, bawah, kiri, kanan. Pakai \"change y by 10\" untuk atas/bawah (angka negatif untuk bawah) dan \"change x by 10\" untuk kanan/kiri."),
            editor({ materi: ["Blok Events: when this sprite clicked", "Blok Looks: next costume dan say", "Karakter yang bereaksi saat diklik"],
                     sukses: "Ada blok \"when this sprite clicked\" yang tersambung ke minimal 2 blok Looks, lalu bendera hijau diklik.",
                     gagal: "Belum ada \"when this sprite clicked\", atau blok Looks di bawahnya kurang dari 2." },
              "Sentuh untuk Berubah", "Buat karaktermu berubah bentuk dan berbicara saat diklik.",
              "Ambil \"when this sprite clicked\" dari Events. Pasang \"next costume\" dan \"say\" dari Looks di bawahnya."),
            editor({ materi: ["Blok Looks: change size by", "Angka positif membesar, angka negatif mengecil", "Dua tombol berbeda untuk dua aksi"],
                     sukses: "Ada satu tombol yang membesarkan karakter (angka positif), satu tombol lain yang mengecilkannya (angka negatif), lalu bendera hijau diklik.",
                     gagal: "Belum ada blok change size dengan angka positif dan negatif di dua tombol yang berbeda." },
              "Besar dan Kecil", "Seperti memahat: satu tombol untuk membesarkan, satu tombol untuk mengecilkan karakter.",
              "Buat dua rangkaian \"when key pressed\" dengan tombol berbeda. Yang pertama: \"change size by 10\". Yang kedua: \"change size by -10\"."),
            editor({ materi: ["Menggabungkan event tombol dan klik", "Menggabungkan gerak, ukuran, dan suara"],
                     sukses: "Ada minimal 2 tombol berbeda yang menggerakkan karakter, 1 klik sprite yang mengubah tampilan, dan 1 blok Sound di salah satu rangkaian, lalu bendera hijau diklik.",
                     gagal: "Masih ada bagian yang belum dipakai: tombol gerak, klik sprite, atau blok Sound." },
              "Studio Pahat", "Gabungkan semuanya menjadi satu studio mini: tombol untuk bergerak, klik untuk berubah, dan suara!",
              "Buat 2 rangkaian \"when key pressed\" + gerak (tombol berbeda), 1 rangkaian \"when this sprite clicked\" + blok Looks, lalu tambahkan \"start sound\" di salah satunya."),
            editor({ materi: ["Blok Looks: next costume di dalam perulangan", "Mengatur kecepatan animasi dengan blok wait", "Membuat ilusi kaki/sayap bergerak", "Menguji kelancaran animasi"],
                     sukses: "Ada blok next costume dan wait di dalam repeat/forever di bawah \"when 🚩 clicked\", lalu bendera hijau diklik.",
                     gagal: "Belum ada next costume dan wait di dalam perulangan." },
              "Animasi Kostum", "Buat karaktermu berganti kostum berulang-ulang dengan jeda waktu agar terlihat hidup!",
              "Susun di bawah \"when 🚩 clicked\": forever { next costume, wait 0.3 seconds }."),
            editor({ materi: ["Menggabungkan gerak maju (move) dan ganti kostum", "Membuat efek karakter berjalan atau berlari", "Menyesuaikan jumlah langkah dengan waktu tunggu", "Dasar animasi karakter game"],
                     sukses: "Di dalam forever/repeat ada move, wait, dan next costume, lalu bendera hijau diklik.",
                     gagal: "Belum ada move, wait, dan next costume bersama-sama di dalam perulangan." },
              "Gerak Sambil Berlari", "Gabungkan langkah maju dengan ganti kostum supaya karaktermu terlihat sedang berlari!",
              "Di dalam \"forever\", susun: move 10 steps → wait 0.2 seconds → next costume."),
            editor({ materi: ["Blok Motion: if on edge, bounce", "Mencegah karakter keluar dari layar", "Blok set rotation style left-right agar tidak terbalik", "Menjaga animasi tetap di dalam panggung"],
                     sukses: "Ada blok if on edge, bounce di dalam perulangan bersama move, lalu bendera hijau diklik.",
                     gagal: "Belum ada blok if on edge, bounce di dalam perulangan." },
              "Pantul di Tepi Layar", "Buat karaktermu memantul kembali saat sampai di pinggir layar supaya tidak hilang!",
              "Tambahkan \"if on edge, bounce\" dari Motion di dalam \"forever\" setelah \"move 10 steps\"."),
            editor({ materi: ["Menggabungkan animasi lari, pantul tepi, latar, dan suara", "Mengatur kecepatan lari yang pas (0.5 detik)", "Membuat animasi berlari yang utuh", "Persiapan Proyek 3: Membuat Kucing Berlari"],
                     sukses: "Ada forever berisi move, wait, next costume, if on edge, bounce, dan blok Sound/Looks, lalu bendera hijau diklik.",
                     gagal: "Masih ada bagian animasi lari (move, wait, next costume, bounce, atau suara/latar) yang belum lengkap." },
              "Lari Keliling Panggung", "Buat karaktermu berlari keliling panggung dengan latar dan suara yang seru!",
              "Susun: switch backdrop → start sound → forever { move 10 steps, wait 0.5 seconds, next costume, if on edge, bounce }.")
          ],
          project: proyek({"jenis": "block", "tujuan": "Membuat program di mana karakter kucing bergerak terus menerus seolah-olah sedang berlari.", "kumpul": ["Kerjakan langsung di Block Editor di website ini (tidak memakai website luar)", "Export / simpan hasil projectmu menjadi file HTML", "Unggah file HTML hasil projectmu di halaman ini"], "lencana": "🏺 Lencana Pemahat Cilik", "langkah": ["Pilih karakter kucing.", "Gunakan blok Ketika bendera hijau diklik dan Ulangi terus menerus.", "Di dalam Ulangi terus menerus: Gerak 10 langkah, Tunggu 0.5 detik, Ganti kostum ke kostum berikutnya.", "Ini akan membuat kucing seolah-olah bergerak maju sambil kakinya bergerak (berlari)."]}, "Proyek 3: Membuat Kucing Berlari", "Buat sebuah program di mana karakter kucing bergerak terus menerus seolah-olah sedang berlari.",
            ["Pilih benda atau hewan yang ingin kamu buat.", "Bentuk dan beri detail.", "Biarkan mengering di tempat teduh.", "Foto karyamu."],
            ["Karyaku punya bentuk yang jelas", "Karyaku punya detail", "Aku memakai ide dari Task 1–5"])
        },

        // ---------------- 4. MENDESAIN RUMAH ----------------
        {
          id: "p4", emoji: "🏠", warna: "#3fbf7f", judul: "Mendesain Rumah",
          desc: "Rancang rumah impianmu dari atap sampai taman.",
          tasks: [
            editor({ materi: ["Variabel: tempat menyimpan angka", "Blok set variable", "Menampilkan isi variabel"],
                     sukses: "Ada blok \"set variable\" di bawah \"when 🚩 clicked\", dan nilainya ditampilkan (show variable atau say yang memakai variabel), lalu bendera hijau diklik.",
                     gagal: "Belum ada blok \"set variable\", atau nilainya belum ditampilkan." },
              "Hitung Jendela", "Rumahmu punya beberapa jendela. Simpan jumlahnya di sebuah variabel, lalu tampilkan.",
              "Dari Variables, pakai \"set my variable to 4\". Lalu pakai \"show variable\", atau taruh blok variabel \"my variable\" di dalam blok \"say\"."),
            editor({ materi: ["Blok change variable", "Variabel di dalam perulangan", "Menghitung satu per satu"],
                     sukses: "Ada \"set variable\", lalu repeat yang berisi \"change variable\", dan hasilnya diucapkan dengan blok say, lalu bendera hijau diklik.",
                     gagal: "Blok \"change variable\" belum ada di dalam repeat, atau belum ada say yang memakai variabel." },
              "Tambah Satu-satu", "Hitung jumlah jendela sampai 5 dengan menambah satu demi satu.",
              "Susun: set my variable to 0 → repeat 5 { change my variable by 1 } → say (taruh blok \"my variable\" di dalam say)."),
            editor({ materi: ["Percabangan: blok if", "Syarat dengan sensor (key pressed, touching)", "Perulangan yang terus mengecek"],
                     sukses: "Ada blok if di dalam repeat, memakai syarat dari Sensing, dan di dalamnya ada blok Motion atau Looks, lalu bendera hijau diklik.",
                     gagal: "Blok if belum ada di dalam repeat, belum memakai syarat dari Sensing, atau masih kosong." },
              "Pintu Otomatis", "Buat pintu yang hanya terbuka kalau tombol ditekan.",
              "Susun: repeat 30 { if <key space pressed?> then { say \"Pintu terbuka!\" }, wait 0.1 seconds }. Syarat \"key pressed?\" ada di Sensing. Lalu klik bendera hijau dan tekan spasi."),
            editor({ materi: ["Blok if-else", "Membandingkan angka (>, <, =)", "Dua pilihan: kalau ya dan kalau tidak"],
                     sukses: "Ada blok if-else dengan syarat perbandingan, kedua jalurnya berisi blok, dan salah satunya mengganti latar, lalu bendera hijau diklik.",
                     gagal: "Blok if-else belum punya syarat perbandingan, salah satu jalurnya masih kosong, atau belum ada blok ganti latar." },
              "Siang atau Malam", "Buat latar berubah jadi malam kalau angkanya besar, dan jadi siang kalau tidak.",
              "Pakai \"if-else\" dari Control. Syaratnya: <my variable > 5> dari Operators. Di jalur \"if\": switch backdrop ke malam. Di jalur \"else\": switch backdrop ke siang."),
            editor({ materi: ["Menggabungkan variabel, perulangan, dan percabangan", "Mengambil keputusan dari hasil hitungan"],
                     sukses: "Ada \"set variable\", repeat yang berisi \"change variable\" dan if/if-else yang membandingkan variabel, serta blok bicara, lalu bendera hijau diklik.",
                     gagal: "Masih ada bagian yang belum dipakai: variabel, repeat, perbandingan variabel di if, atau blok bicara." },
              "Rumah Pintar", "Rumahmu menghitung jumlah lampu yang menyala, lalu mengambil keputusan sendiri!",
              "Susun: set my variable to 0 → repeat 5 { change my variable by 1, if <my variable = 3> then { say \"Separuh lampu menyala!\" } }."),
            editor({ materi: ["Blok Events: when this sprite clicked", "Blok Looks: switch costume to untuk memilih kostum spesifik", "Perbedaan next costume dan switch costume to", "Membuat tombol interaktif sederhana"],
                     sukses: "Ada blok \"when this sprite clicked\" yang tersambung ke switch costume to, lalu bendera hijau diklik.",
                     gagal: "Belum ada \"when this sprite clicked\" dengan switch costume to." },
              "Tombol Klik Interaktif", "Buat karakter berubah ke kostum tertentu saat kamu mengkliknya!",
              "Pasang \"when this sprite clicked\" dari Events, lalu tempel \"switch costume to [costume2]\" dari Looks."),
            editor({ materi: ["Mengubah kostum lalu kembali ke kostum awal", "Menggunakan blok wait 1 seconds sebagai jeda", "Efek tombol ditekan dan memantul kembali", "Mengatur urutan tampilan"],
                     sukses: "Di bawah \"when this sprite clicked\" ada minimal 2 switch costume to yang dipisahkan wait, lalu bendera hijau diklik.",
                     gagal: "Belum ada 2 blok switch costume to yang dipisahkan blok wait." },
              "Kembali ke Bentuk Semula", "Buat tombol kembali ke bentuk awalnya setelah 1 detik diklik!",
              "Susun di bawah \"when this sprite clicked\": switch costume to [costume2] → wait 1 seconds → switch costume to [costume1]."),
            editor({ materi: ["Blok Looks: change size by dan change color effect by", "Memberikan efek visual saat tombol diklik", "Mengembalikan ukuran/efek ke normal", "Membuat interaksi lebih menarik"],
                     sukses: "Di bawah \"when this sprite clicked\" ada blok size/color effect dan blok Sound/Looks lain, lalu bendera hijau diklik.",
                     gagal: "Belum ada efek ukuran atau warna saat sprite diklik." },
              "Efek Tombol Menyala", "Tambahkan efek perubahan warna atau ukuran saat tombol diklik agar terasa seperti tombol asli!",
              "Di bawah \"when this sprite clicked\", tambahkan \"change color effect by 25\" atau \"change size by 10\" lalu kembalikan lagi."),
            editor({ materi: ["Menggabungkan klik tombol, ganti kostum, efek, suara, dan jeda", "Memastikan tombol selalu mulai dari kostum 1 saat bendera hijau diklik", "Uji coba interaksi tombol lengkap", "Persiapan Proyek 4: Tombol Berubah Bentuk"],
                     sukses: "Ada switch costume di when 🚩 clicked, serta switch costume + wait + switch costume + Sound di when this sprite clicked.",
                     gagal: "Masih ada bagian tombol interaktif (reset kostum awal, jeda, atau suara) yang belum lengkap." },
              "Tombol Ajaib Lengkap", "Gabungkan reset kostum awal, efek klik, suara, dan kembali ke bentuk semula!",
              "Rangkaian 1: when 🚩 clicked → switch costume to [costume1]. Rangkaian 2: when this sprite clicked → start sound → switch costume to [costume2] → wait 1 seconds → switch costume to [costume1].")
          ],
          project: proyek({"jenis": "block", "tujuan": "Membuat tombol atau karakter yang berubah bentuk atau warna saat diklik.", "kumpul": ["Kerjakan langsung di Block Editor di website ini (tidak memakai website luar)", "Export / simpan hasil projectmu menjadi file HTML", "Unggah file HTML hasil projectmu di halaman ini"], "lencana": "🏠 Lencana Arsitek Cilik", "langkah": ["Buat sebuah karakter (misalnya, tombol).", "Tambahkan dua kostum untuk tombol tersebut (misalnya, satu kostum bentuk lingkaran, satu lagi bentuk kotak).", "Gunakan blok: Ketika karakter ini diklik, Ganti kostum ke [kostum 2].", "Tambahkan blok Tunggu 1 detik dan Ganti kostum ke [kostum 1] agar tombol kembali ke bentuk semula."]}, "Proyek 4: Tombol Berubah Bentuk", "Buat sebuah tombol atau karakter yang berubah bentuk atau warna saat kamu klik.",
            ["Gambar rumah tampak depan.", "Beri warna dan taman.", "Buat denah sederhana di sampingnya.", "Foto atau screenshot hasilnya."],
            ["Ada gambar rumah tampak depan", "Ada warna dan taman", "Ada denah ruangan", "Aku memakai ide dari Task 1–5"])
        },

        // ---------------- 5. PROYEK ANIMASI SCRATCHJR ----------------
        {
          id: "p5", emoji: "🐷", warna: "#ff6fa5", judul: "Animasi ala Peppa Pig",
          desc: "Bikin animasi cerita keluarga hewan lucu memakai ScratchJr.",
          tasks: [
            editor({ materi: ["Blok Events: broadcast", "Blok Events: when I receive", "Dua rangkaian blok saling mengirim pesan"],
                     sukses: "Ada blok broadcast di bawah \"when 🚩 clicked\", dan ada \"when I receive\" dengan pesan yang sama yang berisi blok say atau think, lalu bendera hijau diklik.",
                     gagal: "Belum ada broadcast, belum ada \"when I receive\", pesannya berbeda, atau rangkaian penerima belum berisi say/think." },
              "Kirim Pesan", "Seorang tokoh mengirim pesan, lalu tokoh lain menerimanya dan menjawab.",
              "Rangkaian 1: when 🚩 clicked → broadcast message1. Rangkaian 2: when I receive message1 → say \"Halo juga!\". Pastikan nama pesannya sama."),
            editor({ materi: ["Pergantian adegan dengan pesan", "Blok say for seconds dan wait", "Menyusun adegan cerita"],
                     sukses: "Ada broadcast di bawah \"when 🚩 clicked\", dan \"when I receive\" berisi ganti latar serta say for seconds atau wait, lalu bendera hijau diklik.",
                     gagal: "Belum ada broadcast, atau rangkaian penerima belum berisi ganti latar dan say for seconds / wait." },
              "Ganti Adegan", "Pesan yang diterima membuat latar berganti dan tokoh bercerita sebentar.",
              "Di rangkaian \"when I receive\", pasang \"switch backdrop to\" lalu \"say Selamat datang! for 2 seconds\"."),
            editor({ materi: ["Blok Sensing: ask and wait", "Blok answer", "Menggabungkan kata dengan blok join"],
                     sukses: "Ada \"ask and wait\", lalu say yang memakai blok join dan answer (jawaban), lalu bendera hijau diklik dan jawabannya diketik.",
                     gagal: "Belum ada \"ask and wait\", atau say belum memakai join dan answer." },
              "Tanya Jawab", "Tokohmu menanyakan nama, lalu menyapa dengan nama itu!",
              "Susun: ask \"Siapa namamu?\" and wait → say <join \"Halo, \" (answer)>. \"ask\" dan \"answer\" ada di Sensing, \"join\" ada di Operators."),
            editor({ materi: ["Gerak berulang saat menerima pesan", "Menambah suara pada adegan", "Gabungan broadcast, repeat, dan Sound"],
                     sukses: "Ada broadcast, dan \"when I receive\" berisi repeat dengan blok Motion di dalamnya serta blok Sound, lalu bendera hijau diklik.",
                     gagal: "Belum ada broadcast, atau rangkaian penerima belum berisi repeat berisi Motion dan blok Sound." },
              "Melompat Riang", "Saat pesan diterima, tokohmu melompat-lompat sambil bersuara.",
              "Di rangkaian \"when I receive\": repeat 5 { change y by 20, wait 0.1 seconds, change y by -20 } lalu tambahkan \"start sound\"."),
            editor({ materi: ["Beberapa pesan untuk beberapa adegan", "Membuat pesan baru (new message)", "Menggabungkan cerita lengkap"],
                     sukses: "Ada minimal 2 pesan berbeda yang diterima oleh 2 rangkaian \"when I receive\", ada ganti latar, bicara, suara, dan repeat, lalu bendera hijau diklik.",
                     gagal: "Pesan belum ada 2 yang berbeda, atau masih ada bagian cerita yang belum dipakai." },
              "Cerita Keluarga Hewan", "Susun cerita lengkap dengan dua adegan: awal dan akhir cerita.",
              "Buat pesan baru lewat \"new message\" di blok broadcast. Adegan 1 (pesan1): ganti latar + say + suara. Adegan 2 (pesan2): repeat gerak + say. Kirim keduanya dari \"when 🚩 clicked\"."),
            editor({ materi: ["Mengenal koordinat X (kiri-kanan) pada panggung", "Menggeser objek secara halus dengan change x by", "Menggunakan forever untuk gerak latar terus menerus", "Konsep objek bergerak di latar belakang"],
                     sukses: "Ada forever yang berisi change x by di bawah \"when 🚩 clicked\", lalu bendera hijau diklik.",
                     gagal: "Belum ada forever dengan change x by di bawah \"when 🚩 clicked\"." },
              "Awan Bergerak ke Kanan", "Buat objek (misalnya awan) bergerak pelan ke kanan terus menerus!",
              "Susun di bawah \"when 🚩 clicked\": forever { change x by 5 }."),
            editor({ materi: ["Blok Motion: x position untuk membaca posisi X saat ini", "Blok Operators: > (lebih besar dari) untuk cek batas kanan", "Memahami batas kanan panggung (sekitar x = 240)", "Menggunakan sensor posisi dalam kondisi if"],
                     sukses: "Ada blok if dengan operator > dan x position di dalam forever, lalu bendera hijau diklik.",
                     gagal: "Belum ada blok if yang mengecek x position > angka di dalam forever." },
              "Cek Batas Layar", "Deteksi kapan objekmu sudah sampai di ujung kanan layar!",
              "Di dalam \"forever\", tambahkan \"if <(x position) > 220> then { ... }\"."),
            editor({ materi: ["Blok Motion: set x to untuk memindahkan posisi X langsung", "Memindahkan objek dari kanan (220) kembali ke kiri (-220)", "Membuat efek latar belakang berjalan tanpa putus (looping)", "Menguji transisi mulus di tepi layar"],
                     sukses: "Di dalam if <(x position) > ...> ada blok set x to dengan angka negatif, lalu bendera hijau diklik.",
                     gagal: "Belum ada blok set x to angka negatif di dalam blok if." },
              "Muncul Lagi dari Kiri", "Saat objek sampai di ujung kanan, pindahkan langsung ke ujung kiri agar muncul lagi!",
              "Di dalam \"if <(x position) > 220> then\", masukkan \"set x to -220\"."),
            editor({ materi: ["Menggabungkan latar, objek bergerak looping, dan karakter utama", "Mengatur kecepatan gerak latar (change x by 3 s/d 5)", "Membuat dunia yang hidup di layar", "Persiapan Proyek 5: Buat Background Bergerak"],
                     sukses: "Ada switch backdrop, forever berisi change x by, dan if x position > ... then set x to ..., lalu bendera hijau diklik.",
                     gagal: "Masih ada bagian background bergerak (ganti latar, change x, cek x position, atau set x) yang belum lengkap." },
              "Dunia Bergerak", "Gabungkan latar belakang, awan yang bergerak berulang, dan suara untuk menciptakan dunia yang hidup!",
              "Susun: switch backdrop → go to x: -200 y: 100 → forever { change x by 5, if <(x position) > 220> then { set x to -220 } }.")
          ],
          project: proyek({"jenis": "block", "tujuan": "Membuat latar belakang (misalnya, awan) yang bergerak di layar.", "kumpul": ["Kerjakan langsung di Block Editor di website ini (tidak memakai website luar)", "Export / simpan hasil projectmu menjadi file HTML", "Unggah file HTML hasil projectmu di halaman ini"], "lencana": "🐷 Lencana Sutradara Cilik", "langkah": ["Pilih latar belakang yang kamu suka.", "Tambahkan karakter (misalnya, awan).", "Untuk awan: Ketika bendera hijau diklik, Ulangi terus menerus, Ubah x sebesar 5 (awan akan bergerak ke kanan).", "Jika awan sudah sampai di ujung, tambahkan blok Jika posisi x > [nilai paling kanan], Ganti posisi x ke [nilai paling kiri] agar awan muncul lagi dari sisi sebaliknya."]}, "Proyek 5: Buat Background Bergerak", "Buat latar belakang (misalnya, awan) yang bergerak di layar.",
            ["Pikirkan cerita pendek tentang keluarga hewan.", "Susun halaman demi halaman di ScratchJr.", "Tambahkan gerakan, percakapan, dan suara.", "Foto layar saat animasimu berjalan."],
            ["Ada minimal 1 karakter", "Ada latar belakang", "Ada gerakan dan percakapan", "Ada suara atau efek", "Ada alur cerita sederhana"])
        }
      ]
    },
    // ============================================================
    // TAHAP 2 — EXPLORE (usia 10–12). Anak mencoba SEMUA jalur (tanpa mode pilih-jalur); laporan membaca kecenderungannya.
    // Setiap jalur memakai struktur yang sama: Task 1–5 → Project Akhir.
    // Task Game (Block Editor) dan Website (Text Editor) dicek otomatis; task 3D dikerjakan di aplikasi luar (Tinkercad, Roblox Studio).
    // ============================================================
    {
      id: "explore", no: 2, emoji: "🌟", nama: "Tahap 2 — Explore", usia: "10–12 tahun",
      desc: "Coba semua jalur, temukan mana yang paling seru buatmu!",
      slogan: "Coba semuanya: buat game, bangun dunia 3D, dan bikin website!",
      pembelajaran: [

        // ---------------- JALUR 1: GAME DEVELOPMENT (2D) ----------------
        {
          id: "g1", emoji: "🎮", warna: "#7c3aed", judul: "Game Development",
          tagline: "Buat game dan belajar bagaimana game bekerja!",
          desc: "Jalur 2D Game Development: dari karakter berjalan, kontrol, skor, dan waktu sampai project game sederhana.",
          topik: ["Karakter berjalan", "Kontrol tombol", "Skor dan variabel", "Batas waktu", "Game mini lengkap", "Project game"],
          jalur: [
            { id: "g1", warna: "#7c3aed", judul: "Dasar Membuat Game", desc: "Karakter berjalan, kontrol tombol, skor, dan waktu sampai game sederhana." },
            { id: "g1-j2", warna: "#0ea5e9", judul: "Kontrol & Aksi Pemain", desc: "Gerak lincah, lompat, suara aksi, sentuhan sprite, dan menghindar." },
            { id: "g1-j3", warna: "#f97316", judul: "Skor, Nyawa & Level", desc: "Menghitung poin, nyawa pemain, pindah level, dan kondisi menang/kalah." },
            { id: "g1-j4", warna: "#10b981", judul: "Animasi & Efek Game", desc: "Kostum bergerak, efek klon, latar berganti, dan item bonus." },
            { id: "g1-j5", warna: "#ec4899", judul: "Game Arcade Lengkap", desc: "Layar mulai, tantangan beruntun, skor tertinggi, dan layar selesai." },
            { id: "g1-final", warna: "#eab308", judul: "Final Project Game Dev", desc: "Ujian akhir: buat game 2D lengkap karyamu sendiri tanpa materi." }
          ],
          tasks: [
            editor({"materi": ["Mengganti kostum (costume)", "Blok repeat (ulangi)", "Jeda dengan blok wait"], "sukses": "Di dalam blok repeat ada \"next costume\", \"move\", dan \"wait\", semuanya di bawah \"when 🚩 clicked\", lalu bendera hijau diklik.", "gagal": "Salah satu blok (next costume, move, wait) belum ada di dalam repeat, atau belum di bawah \"when 🚩 clicked\"."}, "Karakter Berjalan", "Buat karaktermu terlihat berjalan dengan mengganti kostum berulang-ulang.",
              "Susun di bawah \"when 🚩 clicked\": repeat 10 { next costume, move 5 steps, wait 0.2 seconds }. Kalau karaktermu cuma punya satu kostum, pilih sprite lain yang punya lebih dari satu kostum."),
            editor({"materi": ["Blok when key pressed", "Gerak ke empat arah dengan change x dan change y", "Lompat: naik, tunggu, lalu turun"], "sukses": "Ada 4 tombol berbeda yang menggerakkan karakter, dan satu tombol membuat karakter melompat (naik, wait, lalu turun), lalu bendera hijau diklik.", "gagal": "Tombol yang berbeda kurang dari 4, ada tombol tanpa blok gerak, atau belum ada tombol untuk melompat."}, "Kendalikan Karakter", "Sekarang kamu yang memegang kendali! Gerakkan karakter dengan tombol, dan buat dia bisa melompat.",
              "Buat 4 rangkaian \"when key pressed\" (panah kiri, kanan, atas, bawah) dengan \"change x by\" atau \"change y by\". Untuk lompat: \"when space key pressed\" → change y by 40 → wait 0.2 seconds → change y by -40."),
            editor({"materi": ["Variabel: tempat menyimpan skor", "Blok change variable", "Pindah ke posisi acak", "Klik sprite"], "sukses": "Skor diisi 0 saat bendera diklik dan ditampilkan, lalu saat sprite diklik skor bertambah dan sprite pindah ke posisi acak.", "gagal": "Belum ada \"set variable\" di bawah bendera, skor belum ditampilkan, atau rangkaian klik sprite belum menambah skor dan pindah posisi acak."}, "Kumpulkan Bintang", "Buat game klik: setiap kali karakter berhasil diklik, skor bertambah dan karakter pindah tempat!",
              "Di Variables, tekan \"Make a Variable\" lalu beri nama skor. Rangkaian 1: when 🚩 clicked → set skor to 0 → show variable skor. Rangkaian 2: when this sprite clicked → change skor by 1 → go to random position."),
            editor({"materi": ["Variabel waktu", "Mengurangi angka (change variable dengan angka negatif)", "Pesan saat game berakhir"], "sukses": "Waktu diisi di awal, berkurang di dalam repeat (change dengan angka negatif) dengan wait, lalu ada say atau stop setelah repeat selesai.", "gagal": "Belum ada \"set variable\", waktu belum berkurang di dalam repeat, belum ada wait, atau belum ada say / stop setelah repeat."}, "Waktu Berjalan Mundur", "Tambahkan batas waktu 10 detik. Saat waktu habis, game selesai!",
              "Buat variabel waktu. Susun: when 🚩 clicked → set waktu to 10 → repeat 10 { wait 1 seconds, change waktu by -1 } → say \"Waktu habis!\" for 2 seconds."),
            editor({"materi": ["Menggabungkan skor, waktu, dan klik", "Percabangan: menang atau kalah", "Menguji dan memperbaiki game"], "sukses": "Ada variabel skor dan waktu, waktu berkurang di dalam repeat dengan wait, klik sprite menambah skor dan pindah posisi acak, dan ada if / if-else yang membandingkan skor lalu say, lalu bendera hijau diklik.", "gagal": "Masih ada bagian yang belum dipakai: dua variabel, waktu berkurang, klik menambah skor, atau if yang membandingkan skor."}, "Game Mini Lengkap", "Satukan semuanya: kejar skor sebelum waktu habis, lalu tampilkan menang atau kalah!",
              "Rangkaian bendera: set skor to 0 → set waktu to 10 → repeat 10 { wait 1, change waktu by -1 } → if-else <skor > 4> { say \"Kamu menang!\" } else { say \"Coba lagi!\" }. Rangkaian klik: when this sprite clicked → change skor by 1 → go to random position.")
            ,editor({"materi": ["Mengganti latar (backdrop)", "Mengganti kostum dan ukuran karakter", "Jeda dengan blok wait agar perubahan terlihat"], "sukses": "Di bawah \"when 🚩 clicked\" ada blok ganti latar, blok ganti kostum, blok ukuran (set size atau change size), dan wait, lalu bendera hijau diklik.", "gagal": "Salah satu blok (ganti latar, ganti kostum, ukuran, wait) belum ada, atau belum di bawah \"when 🚩 clicked\"."}, "Mendekorasi Panggung Game", "Atur tampilan gamemu: ganti latar, pilih kostum, dan atur ukuran karakter supaya game terlihat menarik.",
              "Susun di bawah \"when 🚩 clicked\": switch backdrop to backdrop2 → switch costume to costume2 → set size to 150 % → wait 1 seconds → next backdrop.")
          ],
          project: proyek({"jenis": "block", "tujuan": "Membuat satu game Scratch sederhana yang punya karakter, skor, batas waktu, dan pesan menang atau kalah.", "kumpul": ["Mainkan gamemu sampai selesai", "Screenshot gamemu", "Unggah screenshot di halaman ini"], "lencana": "🎮 Lencana Game Developer"}, "Game Sederhanaku", "Buat game buatanmu sendiri memakai semua yang sudah kamu pelajari. Tantangan bonus (boleh dilewati): game platformer atau Flappy Bird di Scratch asli.",
            ["Tulis ide game: tema, tokoh, dan tujuannya.", "Pilih karakter dan latar belakang.", "Buat gerakan dan kontrol: tombol atau klik.", "Tambahkan skor, batas waktu, dan pesan menang atau kalah.", "Ajak temanmu mencoba, lalu perbaiki bagian yang membingungkan.", "Ambil screenshot gamemu dan unggah di sini."],
            ["Game-ku punya ide dan tema yang jelas", "Ada karakter yang bisa digerakkan atau diklik", "Ada skor", "Ada batas waktu atau tantangan", "Ada pesan menang atau kalah", "Aku memakai ide dari Task 1–5"])
        },

        // ---------------- JALUR 2: 3D & ROBLOX ----------------
        {
          id: "g2", emoji: "🧊", warna: "#c026d3", judul: "3D & Roblox",
          tagline: "Bangun dunia dan karya 3D-mu sendiri!",
          desc: "Jalur 3D: membangun benda dan dunia 3D langsung di 3D Editor, dengan istilah seperti di Roblox.",
          topik: ["Bentuk 3D", "Warna dan ukuran", "Menyusun benda", "Tempat muncul", "Dunia 3D mini", "Project 3D"],
          jalur: [
            { id: "g2", warna: "#c026d3", judul: "Dasar Dunia 3D", desc: "Mengenal bentuk 3D, warna, ukuran, menyusun benda, dan SpawnLocation." },
            { id: "g2-j2", warna: "#0ea5e9", judul: "Arsitektur & Bangunan 3D", desc: "Merancang rumah, menara, jembatan, taman kota, dan skala presisi." },
            { id: "g2-j3", warna: "#f97316", judul: "Fisika & Obby 3D", desc: "Anchored vs jatuh, rintangan lompat, platform bertingkat, dan uji main." },
            { id: "g2-j4", warna: "#10b981", judul: "Arena & Lingkungan 3D", desc: "Pulau mini, pepohonan, jalur jalan, dan arena petualangan 3D." },
            { id: "g2-j5", warna: "#7c3aed", judul: "Dunia Interaktif 3D", desc: "Rintangan menantang, zona rahasia, dekorasi detail, dan playtest." },
            { id: "g2-final", warna: "#eab308", judul: "Final Project 3D & Roblox", desc: "Ujian akhir: bangun dunia 3D utuh karyamu sendiri tanpa materi." }
          ],
          tasks: [
            model3d({"materi": ["Benda 3D punya lebar, tinggi, dan panjang", "Menambah benda", "Memutar pandangan"], "halamanMateri": "/SD/materi/tahap-2/3D&Roblox/g2-t1.html", "langkah": ["Klik tombol 🟦 Balok di bagian atas.", "Tahan klik di dunia 3D, lalu geser mouse untuk memutar pandanganmu.", "Putar roda mouse untuk mendekat dan menjauh."], "cek": [
                { teks: "Ada 1 benda di dunia", uji: (c) => bagian(c).length >= 1 },
                { teks: "Kamu sudah memutar pandangan", uji: (c) => c.orbited }
              ]}, "Kenalan dengan 3D", "Tambahkan bendamu yang pertama dan lihat dari berbagai sisi.",
              "Kalau pandangannya aneh, cukup putar lagi pelan-pelan."),
            model3d({"materi": ["Empat bentuk dasar", "Alat Geser", "Explorer"], "langkah": ["Klik 🟦 Balok, ⚪ Bola, 🥫 Tabung, dan 🔺 Kerucut.", "Pilih alat ✋ Geser, lalu seret setiap benda ke tempat yang berbeda.", "Lihat daftar bendamu di panel Explorer."], "cek": [
                { teks: "Ada 4 bentuk yang berbeda", uji: (c) => new Set(bagian(c).map((p) => p.shape)).size >= 4 },
                { teks: "Benda-bendanya tidak menumpuk di tempat yang sama", uji: (c) => new Set(bagian(c).map((p) => p.pos[0] + "," + p.pos[2])).size >= 4 }
              ]}, "Empat Bentuk Dasar", "Coba semua bentuk dasar dan letakkan di tempat berbeda.",
              "Alat ✋ Geser menggeser benda di lantai. Benda baru muncul di tempat berbeda-beda."),
            model3d({"materi": ["Warna", "Ukuran (Size)", "Properties"], "langkah": ["Klik sebuah benda, lalu pilih warna di panel Properties.", "Beri minimal 3 warna yang berbeda.", "Pilih alat 📏 Ukuran lalu seret benda ke atas, atau ubah angka Size di Properties."], "cek": [
                { teks: "Ada minimal 3 warna berbeda", uji: (c) => new Set(bagian(c).map((p) => p.color)).size >= 3 },
                { teks: "Ada benda yang ukurannya sudah diubah", uji: (c) => bagian(c).some((p) => p.size.some((v) => v !== 2)) }
              ]}, "Warna dan Ukuran", "Beri warna dan ubah ukuran bendamu.",
              "Size punya 3 angka: lebar, tinggi, dan panjang."),
            model3d({"materi": ["Menyusun benda", "Position (posisi)", "Memutar benda"], "langkah": ["Tambahkan 🟦 Balok untuk dinding dan 🔺 Kerucut untuk atap.", "Klik atap, lalu di Properties ubah angka Position yang tengah (naik-turun) sampai atap duduk di atas dinding.", "Tambahkan satu benda lagi, misalnya pintu."], "cek": [
                { teks: "Ada minimal 3 benda", uji: (c) => bagian(c).length >= 3 },
                { teks: "Ada balok untuk dinding", uji: (c) => bagian(c).some((p) => p.shape === "box") },
                { teks: "Atap kerucut ada di atas dinding", uji: (c) => { const w = bagian(c).filter((p) => p.shape === "box"); return bagian(c).filter((p) => p.shape === "cone").some((k) => w.some((d) => k.pos[1] - k.size[1] / 2 >= d.pos[1] + d.size[1] / 2 - 0.3)); } }
              ]}, "Susun Jadi Rumah", "Susun beberapa bentuk menjadi sebuah rumah.",
              "Dinding tinggi 2 berada di posisi naik-turun 1. Kerucut tinggi 2 dipasang di posisi 3."),
            model3d({"materi": ["Menyusun ke atas", "Menggandakan benda"], "langkah": ["Tambahkan satu benda, lalu klik 📋 Gandakan.", "Naikkan tiap salinan sampai menara punya 4 tingkat.", "Beri warna yang berbeda untuk tiap tingkat."], "cek": [
                { teks: "Menara punya minimal 4 tingkat", uji: (c) => new Set(bagian(c).map((p) => Math.round(p.pos[1] * 2))).size >= 4 },
                { teks: "Ada minimal 3 warna", uji: (c) => new Set(bagian(c).map((p) => p.color)).size >= 3 }
              ]}, "Menara Tinggi", "Bangun menara yang tinggi dan berwarna-warni.",
              "Tiap tingkat naik 2 dari tingkat di bawahnya jika ukurannya 2."),
            model3d({"materi": ["Tempat Muncul (SpawnLocation)", "Tombol Main"], "langkah": ["Klik ⭐ Tempat Muncul.", "Geser ke tempat yang kamu mau.", "Klik ▶ Main dan lihat tokohmu muncul di sana."], "cek": [
                { teks: "Ada Tempat Muncul", uji: (c) => c.parts.some((p) => p.shape === "spawn") },
                { teks: "Kamu sudah klik ▶ Main", uji: (c) => c.played }
              ]}, "Tempat Muncul", "Tentukan di mana pemain pertama kali muncul.",
              "Klik ⏹ Berhenti untuk kembali membangun."),
            model3d({"materi": ["Anchored (dipaku)", "Benda jatuh karena gravitasi"], "langkah": ["Tambahkan 2 benda. Pastikan benda pertama tetap Anchored.", "Pilih benda kedua, matikan ⚓ Anchored di Properties, lalu naikkan posisinya sampai melayang.", "Klik ▶ Main dan lihat apa yang terjadi."], "cek": [
                { teks: "Ada benda yang Anchored", uji: (c) => bagian(c).some((p) => p.anchored) },
                { teks: "Ada benda tidak Anchored yang melayang", uji: (c) => bagian(c).some((p) => !p.anchored && p.pos[1] - p.size[1] / 2 >= 1) },
                { teks: "Kamu sudah klik ▶ Main", uji: (c) => c.played }
              ]}, "Anchored: Dipaku atau Jatuh", "Benda yang tidak Anchored akan jatuh. Coba sendiri!",
              "Benda Anchored seperti dipaku. Benda tanpa Anchored akan jatuh saat Main."),
            model3d({"materi": ["Menjelajah dunia 3D", "Berjalan dan melompat"], "langkah": ["Pasang ⭐ Tempat Muncul dan minimal 3 benda.", "Klik ▶ Main.", "Jalan dengan W A S D (atau panah), lalu lompat dengan Spasi."], "cek": [
                { teks: "Ada Tempat Muncul", uji: (c) => c.parts.some((p) => p.shape === "spawn") },
                { teks: "Ada minimal 3 benda", uji: (c) => bagian(c).length >= 3 },
                { teks: "Kamu sudah berjalan", uji: (c) => c.walked },
                { teks: "Kamu sudah melompat", uji: (c) => c.jumped }
              ]}, "Jalan-jalan di Duniamu", "Coba jalan dan melompat di dunia buatanmu.",
              "Tokohmu bisa naik ke benda yang rendah, dan melompat ke benda yang lebih tinggi.")
          ],
          project: proyek({"jenis": "model3d", "tujuan": "Membangun dunia 3D mini dengan minimal 3 bendamu sendiri dan tempat muncul pemain.", "kumpul": ["Uji duniamu dengan tombol Main", "Ambil screenshot duniamu", "Unggah screenshot di halaman ini"], "lencana": "🧊 Lencana Pembangun 3D"}, "Dunia 3D-ku", "Bangun dunia 3D mini buatanmu sendiri.",
            ["Pilih tema duniamu: kota mini, taman, atau pulau.", "Bangun minimal 3 benda buatanmu.", "Pasang Tempat Muncul, lalu uji dengan ▶ Main.", "Klik 📸 Screenshot, lalu unggah gambarnya di halaman Project."],
            ["Duniaku punya tema yang jelas", "Ada minimal 3 benda", "Ada Tempat Muncul dan sudah diuji", "Aku memakai ide dari Task 1–8"])
        },

        // ---------------- JALUR 3: WEBSITE DEVELOPMENT ----------------
        {
          id: "g3", emoji: "🌐", warna: "#437f08", judul: "Website Development",
          tagline: "Belajar membuat website dengan kode!",
          desc: "Jalur Website Development: HTML dan CSS, sampai project website sederhana.",
          topik: ["HTML", "CSS", "Daftar dan menu", "Website statis", "Project website"],
          jalur: [
            { id: "g3", warna: "#437f08", judul: "Dasar HTML & Halaman Web", desc: "Menyusun kerangka HTML, teks, gambar, tautan, menu, dan CSS dasar." },
            { id: "g3-j2", warna: "#0ea5e9", judul: "Styling dengan CSS", desc: "Mengatur warna, font, jarak, border, tombol, dan kartu profil." },
            { id: "g3-j3", warna: "#f97316", judul: "Layout & Navigasi Web", desc: "Header, menu navigasi, susunan kartu, galeri foto, dan footer." },
            { id: "g3-j4", warna: "#7c3aed", judul: "Komponen & Konten Web", desc: "Tabel jadwal, kartu info, daftar bertingkat, dan sorotan konten." },
            { id: "g3-j5", warna: "#ec4899", judul: "Website Portofolio Mini", desc: "Halaman profil lengkap: hero, tentang aku, daftar karya, dan kontak." },
            { id: "g3-final", warna: "#eab308", judul: "Final Project Website", desc: "Ujian akhir: buat website lengkap karyamu sendiri tanpa materi." }
          ],
          tasks: [
            // ---- Task 1–4: satu website yang sama dibangun bertahap di Text Editor (tema bebas: hobi / hal yang disukai) ----
            // Langkah-langkah (`langkah`) tampil di kartu misi Text Editor supaya siswa selalu ingat harus ngapain.
            kode({
              materi: ["Coding tekstual", "Fungsi HTML dan CSS", "Kontras warna agar mudah dibaca"],
              langkah: [
                "Kenali dua tab: index.html untuk ISI halaman (HTML), style.css untuk TAMPILAN (CSS).",
                "Di tab index.html, tulis judul websitemu di dalam <h1>, misalnya: Hobi Gamingku.",
                "Tulis 1 kalimat perkenalan di dalam <p>.",
                "Di bawah <h2>Hobiku</h2>, tulis minimal 3 hobimu. Satu hobi = satu <li>.",
                "Pindah ke tab style.css. Beri body warna latar (background-color).",
                "Beri <h1> warna tulisan (color). Pilih warna yang KONTRAS dengan latar supaya mudah dibaca!",
                "Klik ▶ Jalankan. Websitemu yang pertama sudah jadi!"
              ],
              awal: {
                html: "<!DOCTYPE html>\n<html>\n<head>\n  <title>Websiteku</title>\n  <link rel=\"stylesheet\" href=\"style.css\">\n</head>\n<body>\n  <!-- LANGKAH 2: tulis judul websitemu di antara <h1> dan </h1> -->\n  <h1></h1>\n\n  <!-- LANGKAH 3: tulis perkenalan singkat -->\n  <p></p>\n\n  <h2>Hobiku</h2>\n  <!-- LANGKAH 4: satu hobi = satu <li>. Tambahkan sampai minimal 3 -->\n  <ul>\n    <li></li>\n  </ul>\n</body>\n</html>\n",
                css: "/* LANGKAH 5: warna latar halaman */\nbody {\n  \n}\n\n/* LANGKAH 6: warna tulisan judul (pilih yang kontras dengan latar) */\nh1 {\n  \n}\n"
              },
              cek: [
                { teks: "Ada judul <h1> yang ada tulisannya", tag: "h1", isi: true },
                { teks: "Ada perkenalan <p> yang ada tulisannya", tag: "p", isi: true },
                { teks: "Ada minimal 3 hobi di daftar <li>", tag: "ul li", isi: true, min: 3 },
                { teks: "body punya warna latar (background-color)", css: { pada: "body", prop: ["background-color"] } },
                { teks: "h1 punya warna tulisan (color)", css: { pada: "h1", prop: ["color"] } }
              ]
            }, "Dasar Coding Tekstual & Desain", "Mulai membuat websitemu! Susun halaman perkenalan dengan HTML, lalu beri warna dengan CSS.",
              "Isi di antara tag pembuka dan penutup, misalnya <h1>Hobi Gamingku</h1>. Warna: background-color: lightyellow; lalu color: navy;. Pilih warna yang terlihat jelas saat dibaca."),
            kode({
              materi: ["Kerangka HTML", "Tag h1, p, img, a", "Melihat hasil kode di Preview"],
              bahasa: ["html"],
              langkah: [
                "Tulis judul websitemu di dalam <h1>.",
                "Tulis perkenalan di dalam <p>.",
                "Tambahkan gambar: <img src=\"alamat-gambar\">. Boleh pakai alamat gambar dari internet.",
                "Tambahkan tautan: <a href=\"alamat-website\">tulisan tautan</a>.",
                "Klik ▶ Jalankan."
              ],
              awal: { html: "<!DOCTYPE html>\n<html>\n<head>\n  <title>Websiteku</title>\n</head>\n<body>\n  <!-- Ikuti langkah di kartu misi. Tulis kodemu di antara <body> dan </body> -->\n\n</body>\n</html>\n" },
              cek: [
                { teks: "Ada judul <h1> yang ada tulisannya", tag: "h1", isi: true },
                { teks: "Ada paragraf <p> yang ada tulisannya", tag: "p", isi: true },
                { teks: "Ada gambar <img src=...>", tag: "img[src]" },
                { teks: "Ada tautan <a href=...>", tag: "a[href]", isi: true }
              ]
            }, "Belajar HTML", "Tulis halaman web pertamamu dengan kode HTML.",
              "Tulis di antara <body> dan </body>. Judul: <h1>Judulku</h1>. Paragraf: <p>Halo!</p>. Gambar: <img src=\"https://...\">. Tautan: <a href=\"https://...\">Klik aku</a>."),
            kode({
              materi: ["Menghubungkan style.css", "Warna, huruf, dan rata teks", "Class CSS"],
              langkah: [
                "Buka tab style.css.",
                "Beri body warna latar: body { background-color: lightyellow; }",
                "Beri h1 warna tulisan (color) dan p ukuran huruf (font-size).",
                "Buat kotak: .kotak { border: 3px solid blue; padding: 10px; }",
                "Di tab index.html, ubah <div> menjadi <div class=\"kotak\">.",
                "Klik ▶ Jalankan."
              ],
              awal: {
                html: "<!DOCTYPE html>\n<html>\n<head>\n  <title>Websiteku</title>\n  <link rel=\"stylesheet\" href=\"style.css\">\n</head>\n<body>\n  <h1>Halo, Dunia!</h1>\n  <p>Ini websiteku yang pertama.</p>\n  <div>Aku ingin punya kotak!</div>\n</body>\n</html>\n",
                css: "/* Tulis CSS-mu di sini */\n"
              },
              cek: [
                { teks: "body punya warna latar (background-color)", css: { pada: "body", prop: ["background-color"] } },
                { teks: "h1 punya warna tulisan (color)", css: { pada: "h1", prop: ["color"] } },
                { teks: "p punya ukuran huruf (font-size)", css: { pada: "p", prop: ["font-size"] } },
                { teks: "Class .kotak punya border", css: { kelas: true, prop: ["border", "border-style", "border-width"] } },
                { teks: "HTML memakai class=\"kotak\"", tag: ".kotak" }
              ]
            }, "Belajar CSS", "Percantik halaman webmu dengan warna, huruf, dan kotak.",
              "Di tab style.css, tulis: body { background-color: lightyellow; }. Untuk class: .kotak { border: 3px solid blue; padding: 10px; }. Lalu di index.html ubah <div> menjadi <div class=\"kotak\">."),
            kode({"materi": ["Menu <nav> dan tautan ke bagian halaman", "Membagi halaman dengan <section>", "Daftar dengan <ul> dan <li>"], "langkah": ["Lihat kerangkanya: ada menu <nav> di atas dan dua bagian halaman <section>.", "Tulis judul websitemu di dalam <h1>.", "Tulis perkenalan singkat di dalam <p>.", "Di bagian Hobiku, tulis minimal 3 hal. Satu hal = satu <li>.", "Klik ▶ Jalankan, lalu klik menu di Preview. Halamannya akan meluncur ke bagian yang dituju!", "Pindah ke tab style.css. Beri body warna latar (background-color).", "Klik ▶ Jalankan lagi."], "awal": {"html": "<!DOCTYPE html>\n<html>\n<head>\n  <title>Websiteku</title>\n  <link rel=\"stylesheet\" href=\"style.css\">\n</head>\n<body>\n  <header>\n    <!-- LANGKAH 2: tulis judul websitemu di antara <h1> dan </h1> -->\n    <h1></h1>\n    <nav>\n      <a href=\"#tentang\">Tentang Aku</a>\n      <a href=\"#hobi\">Hobiku</a>\n    </nav>\n  </header>\n\n  <section id=\"tentang\">\n    <h2>Tentang Aku</h2>\n    <!-- LANGKAH 3: tulis perkenalan singkat di dalam <p> -->\n    <p></p>\n  </section>\n\n  <section id=\"hobi\">\n    <h2>Hobiku</h2>\n    <!-- LANGKAH 4: satu hobi = satu <li>. Tambahkan sampai minimal 3 -->\n    <ul>\n      <li></li>\n    </ul>\n  </section>\n</body>\n</html>\n", "css": "/* LANGKAH 6: warna latar halaman */\nbody {\n  \n}\n"}, "cek": [{"teks": "Ada judul <h1> yang ada tulisannya", "tag": "h1", "isi": true}, {"teks": "Ada menu <nav> dengan minimal 2 tautan", "tag": "nav a[href]", "min": 2}, {"teks": "Ada perkenalan <p> yang ada tulisannya", "tag": "p", "isi": true}, {"teks": "Ada minimal 3 hobi di daftar <li>", "tag": "ul li", "isi": true, "min": 3}, {"teks": "body punya warna latar (background-color)", "css": {"pada": "body", "prop": ["background-color"]}}]}, "Daftar dan Menu", "Tambahkan menu dan daftar supaya websitemu seperti website sungguhan.",
              "Isi bagian yang kosong. Daftar: <li>Bermain bola</li>. Warna latar: background-color: lightyellow;"),
            kode({
              materi: ["Website statis", "Menu dan bagian halaman", "Memakai satu CSS untuk seluruh halaman"],
              langkah: [
                "Rencanakan websitemu: pilih tema (hobi, hewan favorit, atau profil dirimu).",
                "HTML: tulis judul di <h1>, lalu isi 2 bagian halaman. Tiap bagian punya <h2> dan paragraf <p>.",
                "HTML: tulis minimal 3 hal di daftar <ul> memakai <li>, lalu tambahkan 1 gambar <img src=...>.",
                "HTML: menu <nav> sudah ada. Pastikan tiap tautan menuju id bagian, misalnya href=\"#hobi\" ke <section id=\"hobi\">.",
                "HTML: beri class=\"kartu\" pada 2 <section> supaya bisa didekorasi.",
                "CSS: atur body (warna latar dan font-family), h1 (warna), dan .kartu (border atau warna latar).",
                "Klik ▶ Jalankan, lalu cek tampilannya di Preview."
              ],
              awal: {
                html: "<!DOCTYPE html>\n<html>\n<head>\n  <title>Websiteku</title>\n  <link rel=\"stylesheet\" href=\"style.css\">\n</head>\n<body>\n  <header>\n    <!-- Judul websitemu -->\n    <h1></h1>\n    <nav>\n      <a href=\"#tentang\">Tentang Aku</a>\n      <a href=\"#hobi\">Hobiku</a>\n    </nav>\n  </header>\n\n  <section id=\"tentang\">\n    <h2>Tentang Aku</h2>\n    <p></p>\n  </section>\n\n  <section id=\"hobi\">\n    <h2>Hobiku</h2>\n    <ul>\n      <li></li>\n    </ul>\n    <!-- Tambahkan gambar di sini: <img src=\"...\"> -->\n  </section>\n\n  <footer>\n    <p></p>\n  </footer>\n</body>\n</html>\n",
                css: "/* Warna latar dan jenis huruf seluruh halaman */\nbody {\n  \n}\n\n/* Judul */\nh1 {\n  \n}\n\n/* Kotak bagian: pakai class=\"kartu\" di HTML */\n.kartu {\n  \n}\n"
              },
              cek: [
                { teks: "Ada judul <h1> yang ada tulisannya", tag: "h1", isi: true },
                { teks: "Ada menu <nav> dengan minimal 2 tautan", tag: "nav a[href]", min: 2 },
                { teks: "Ada minimal 2 bagian <h2> yang ada tulisannya", tag: "h2", isi: true, min: 2 },
                { teks: "Ada minimal 2 paragraf <p> yang ada tulisannya", tag: "p", isi: true, min: 2 },
                { teks: "Ada daftar dengan minimal 3 <li>", tag: "ul li", isi: true, min: 3 },
                { teks: "Ada gambar <img src=...>", tag: "img[src]" },
                { teks: "body punya warna latar atau jenis huruf", css: { pada: "body", prop: ["background-color", "background", "font-family"], min: 1 } },
                { teks: "h1 punya warna tulisan (color)", css: { pada: "h1", prop: ["color"] } },
                { teks: "Class .kartu punya border atau warna latar", css: { kelas: true, prop: ["border", "background-color", "background"] } },
                { teks: "HTML memakai class=\"kartu\" minimal 2 kali", tag: ".kartu", min: 2 }
              ]
            }, "Membuat Website Statis", "Satukan semuanya: buat website sederhana tentang hobimu dengan HTML dan CSS. Website statis isinya tetap, tidak berubah sendiri.",
              "Ikuti langkah di kartu misi. Kerangka sudah ada: isi tulisannya, tambahkan gambar, lalu atur tampilannya di style.css."),
          ],
          project: proyek({"jenis": "text", "tujuan": "Membuat website pribadi 2 halaman dengan teks, gambar, menu, dan tampilan CSS.", "kumpul": ["Buka websitemu di browser dan cek semua halaman", "Screenshot websitemu, atau tempel link-nya", "Unggah screenshot atau tempel link di halaman ini"], "lencana": "🌐 Lencana Web Developer"}, "Website Sederhanaku", "Buat website pribadi sederhana tentang hobi atau hal yang kamu sukai.",
            ["Pilih tema: hobi, hewan favorit, atau profil dirimu.",
             "Rancang tata letak di kertas: judul, menu, isi, dan gambar.",
             "Tulis kode HTML dan CSS-nya.",
             "Buka di browser, lalu perbaiki bagian yang belum rapi.",
             "Ambil screenshot websitemu, atau tempel link-nya."],
            ["Websiteku punya minimal 2 halaman", "Ada gambar dan teks", "Tampilan diatur dengan CSS (warna dan huruf)", "Ada menu untuk berpindah halaman", "Aku memakai ide dari Task 1–5"])
        },

        // ---- SUB-JALUR GAME DEVELOPMENT (g1-j2 .. g1-final) ----
        {
          id: "g1-j2", induk: "g1", emoji: "🎮", warna: "#0ea5e9", judul: "Kontrol & Aksi Pemain",
          tagline: "Gerak lincah dan aksi seru!",
          desc: "Gerak lincah, lompat, suara aksi, sentuhan sprite, dan menghindar.",
          topik: ["Gerak mulus", "Lompat gravitasi", "Efek suara", "Deteksi sentuhan", "Menghindar", "Project Kontrol"],
          tasks: [
            editor({ materi: ["Blok forever", "Gabungan key pressed", "Gerak kiri-kanan mulus"], sukses: "Di bawah bendera hijau ada repeat/forever dengan change x saat tombol ditekan.", gagal: "Belum ada loop gerak dengan change x." }, "Gerak Lincah ke Samping", "Buat karakter bergerak mulus ke kanan dan kiri saat tombol ditekan.", "Susun: when 🚩 clicked → forever { if <key right pressed> change x by 5, if <key left pressed> change x by -5 }."),
            editor({ materi: ["Simulasi lompat", "Perubahan sumbu Y", "Jeda waktu lompatan"], sukses: "Tombol spasi membuat karakter naik (change y positif), jeda wait, lalu turun (change y negatif).", gagal: "Belum ada urutan naik, wait, dan turun pada sumbu Y." }, "Lompat dan Mendarat", "Buat karakter melompat ke atas lalu turun kembali ke tanah.", "Susun: when space key pressed → change y by 50 → wait 0.2 seconds → change y by -50."),
            editor({ materi: ["Blok suara (Sound)", "Memutar efek suara saat aksi"], sukses: "Ada blok suara di bawah kejadian klik atau tombol.", gagal: "Belum ada blok suara yang dipanggil." }, "Tambahkan Efek Suara", "Beri suara seru setiap kali karakter melompat atau diklik.", "Susun: when space key pressed → start sound → change y by 40 → wait 0.2 → change y by -40."),
            editor({ materi: ["Sensor touching", "Reaksi saat menyentuh objek lain"], sukses: "Ada kondisi if dengan sensor touching dan pesan atau suara.", gagal: "Belum ada blok if dengan sensor touching." }, "Sentuh Target", "Buat karakter bereaksi saat menyentuh benda atau tepi panggung.", "Susun: when 🚩 clicked → forever { move 4 steps, if <touching edge> { turn 180 degrees, say \"Aduh!\" for 1 seconds } }."),
            editor({ materi: ["Gerak musuh otomatis", "Menghindar dengan kontrol pemain"], sukses: "Ada gerak otomatis di repeat/forever dan kontrol tombol pemain.", gagal: "Salah satu antara gerak otomatis atau kontrol tombol belum ada." }, "Hindari Rintangan", "Gabungkan kontrol gerakmu dengan rintangan yang bergerak sendiri.", "Susun: when 🚩 clicked → repeat 10 { move 5 steps, wait 0.1 seconds, if on edge bounce }.")
          ],
          project: proyek({ jenis: "block", tujuan: "Membuat mini game kontrol pemain dengan gerak, lompat, suara, dan rintangan.", kumpul: ["Mainkan game kontrolmu", "Ambil screenshot", "Unggah di halaman ini"], lencana: "🎮 Lencana Kontrol Game" }, "Game Aksi Lompat", "Buat game mini di mana pemain bergerak, melompat, dan menghindari rintangan.",
            ["Pilih karakter pemain dan rintangan.", "Pasang kontrol kiri-kanan dan lompat.", "Tambahkan efek suara saat melompat atau terkena rintangan.", "Uji mainkan dan unggah screenshot."],
            ["Karakter bisa digerakkan dan melompat", "Ada efek suara", "Ada rintangan yang harus dihindari", "Aku memakai ide dari Task 1–5"])
        },
        {
          id: "g1-j3", induk: "g1", emoji: "🎮", warna: "#f97316", judul: "Skor, Nyawa & Level",
          tagline: "Aturan main yang menantang!",
          desc: "Menghitung poin, nyawa pemain, pindah level, dan kondisi menang/kalah.",
          topik: ["Variabel skor", "Variabel nyawa", "Ganti level", "Timer mundur", "Menang & kalah", "Project Aturan"],
          tasks: [
            editor({ materi: ["Variabel skor awal", "Menambah poin saat aksi"], sukses: "Variabel skor diset 0 di awal dan bertambah saat sprite diklik.", gagal: "Belum ada set skor 0 atau change skor." }, "Hitung Skor Otomatis", "Atur skor mulai dari 0 dan bertambah setiap kali berhasil.", "Susun: when 🚩 clicked → set skor to 0 → show variable skor. Saat klik: change skor by 1."),
            editor({ materi: ["Variabel nyawa (lives)", "Mengurangi nyawa saat kena rintangan"], sukses: "Variabel nyawa diset di awal (misal 3) dan berkurang dengan angka negatif.", gagal: "Belum ada variabel nyawa yang diset dan dikurangi." }, "Sistem Nyawa Pemain", "Beri pemain 3 nyawa. Setiap kena bahaya, nyawa berkurang 1.", "Susun: when 🚩 clicked → set nyawa to 3 → repeat 3 { wait 1 seconds, change nyawa by -1 }."),
            editor({ materi: ["Mengganti backdrop sebagai level", "Syarat pindah level"], sukses: "Ada percabangan if yang mengecek skor lalu mengganti backdrop.", gagal: "Belum ada if yang mengecek variabel lalu ganti backdrop." }, "Naik ke Level 2", "Jika skor mencapai target, panggung berpindah ke Level 2!", "Susun: when 🚩 clicked → set skor to 0 → switch backdrop to backdrop1 → wait 1 seconds → if <skor > 2> { switch backdrop to backdrop2 }."),
            editor({ materi: ["Timer hitung mundur", "Menghentikan game saat waktu habis"], sukses: "Variabel waktu berkurang di repeat dengan wait, lalu menampilkan pesan.", gagal: "Belum ada timer berkurang di dalam repeat." }, "Batas Waktu Level", "Tambahkan hitungan mundur agar pemain berpacu dengan waktu.", "Susun: set waktu to 15 → repeat 15 { wait 1 seconds, change waktu by -1 } → say \"Waktu habis!\"."),
            editor({ materi: ["Kondisi menang (skor tinggi)", "Kondisi kalah (nyawa habis)"], sukses: "Ada if-else yang membandingkan skor atau nyawa dan menampilkan pesan.", gagal: "Belum ada blok if-else untuk menentukan menang atau kalah." }, "Menang atau Kalah", "Tentukan hasil akhir permainan berdasarkan skor atau sisa nyawa.", "Susun: if-else <skor > 5> { say \"Menang!\" } else { say \"Game Over!\" }.")
          ],
          project: proyek({ jenis: "block", tujuan: "Membuat game dengan skor, nyawa, minimal 2 level (backdrop), dan pesan menang/kalah.", kumpul: ["Uji game dari Level 1 ke Level 2", "Ambil screenshot", "Unggah di halaman ini"], lencana: "🏆 Lencana Master Aturan" }, "Game Multi-Level", "Buat game yang memiliki skor, nyawa, batas waktu, dan pergantian level.",
            ["Buat variabel skor dan nyawa.", "Siapkan 2 latar (Level 1 dan Level 2).", "Atur syarat pindah level saat skor tercapai.", "Tampilkan pesan menang atau Game Over."],
            ["Ada skor dan nyawa", "Ada minimal 2 level (backdrop)", "Ada kondisi menang dan kalah", "Aku memakai ide dari Task 1–5"])
        },
        {
          id: "g1-j4", induk: "g1", emoji: "🎮", warna: "#10b981", judul: "Animasi & Efek Game",
          tagline: "Buat gamemu terasa hidup!",
          desc: "Kostum bergerak, efek klon, latar berganti, dan item bonus.",
          topik: ["Animasi kostum", "Efek ukuran", "Latar dinamis", "Item bonus", "Efek gerak", "Project Animasi"],
          tasks: [
            editor({ materi: ["Animasi jalan & lari", "Pengaturan jeda animasi"], sukses: "Di dalam repeat ada next costume dan wait.", gagal: "Belum ada next costume dan wait di dalam repeat." }, "Animasi Karakter Hidup", "Buat animasi karakter yang halus saat bergerak.", "Susun: when 🚩 clicked → repeat 12 { next costume, move 5 steps, wait 0.15 seconds }."),
            editor({ materi: ["Efek membesar & mengecil", "Blok change size / set size"], sukses: "Ada blok set size atau change size dengan wait.", gagal: "Belum ada perubahan ukuran karakter." }, "Efek Denyut & Ukuran", "Buat tombol atau koin tampak berdenyut membesar-mengecil.", "Susun: when 🚩 clicked → repeat 6 { change size by 10, wait 0.1 seconds, change size by -10, wait 0.1 seconds }."),
            editor({ materi: ["Ganti latar otomatis", "Transisi panggung"], sukses: "Ada blok switch backdrop / next backdrop dengan wait.", gagal: "Belum ada pergantian backdrop dengan jeda." }, "Latar Panggung Dinamis", "Buat latar belakang berganti suasana selama permainan.", "Susun: when 🚩 clicked → switch backdrop to backdrop1 → wait 2 seconds → next backdrop."),
            editor({ materi: ["Item bonus acak", "Muncul di posisi random"], sukses: "Ada blok go to random position dan penambahan skor.", gagal: "Belum ada pindah posisi acak dengan penambahan skor." }, "Koin Bonus Acak", "Buat item bonus yang muncul di posisi acak saat disentuh/diklik.", "Susun: when this sprite clicked → change skor by 5 → go to random position."),
            editor({ materi: ["Gerak meluncur (glide)", "Jalur gerak halus"], sukses: "Ada blok glide yang menggerakkan sprite dengan halus.", gagal: "Belum ada blok glide di bawah bendera hijau." }, "Gerak Meluncur Halus", "Gunakan blok glide untuk membuat bintang atau awan melayang.", "Susun: when 🚩 clicked → repeat 4 { glide 1 secs to random position }.")
          ],
          project: proyek({ jenis: "block", tujuan: "Membuat game dengan animasi karakter, efek ukuran/glide, dan item bonus.", kumpul: ["Mainkan game penuh efekmu", "Ambil screenshot", "Unggah di halaman ini"], lencana: "✨ Lencana Animator Game" }, "Game Penuh Efek", "Buat game yang kaya animasi kostum, efek ukuran, dan item bonus.",
            ["Pasang animasi kostum untuk karakter utama.", "Tambahkan item bonus yang bergerak/meluncur.", "Beri efek ukuran atau perubahan latar.", "Uji dan unggah screenshot."],
            ["Ada animasi kostum", "Ada efek ukuran atau glide", "Ada item bonus", "Aku memakai ide dari Task 1–5"])
        },
        {
          id: "g1-j5", induk: "g1", emoji: "🎮", warna: "#ec4899", judul: "Game Arcade Lengkap",
          tagline: "Siap jadi pembuat game cilik!",
          desc: "Layar mulai, tantangan beruntun, skor tertinggi, dan layar selesai.",
          topik: ["Layar mulai", "Loop utama", "Tantangan cepat", "Skor tertinggi", "Layar selesai", "Project Arcade"],
          tasks: [
            editor({ materi: ["Membuat layar mulai", "Reset posisi dan variabel"], sukses: "Di awal bendera diklik ada reset variabel, posisi, dan pesan mulai.", gagal: "Belum ada reset posisi/variabel dan pesan awal." }, "Layar Mulai & Reset", "Pastikan setiap kali bendera hijau diklik, game mulai bersih dari awal.", "Susun: when 🚩 clicked → go to x: 0 y: 0 → set skor to 0 → say \"Ayo Mulai!\" for 1 seconds."),
            editor({ materi: ["Loop tantangan beruntun", "Gerak dan putar"], sukses: "Ada repeat/forever dengan gerak dan putar atau pantul.", gagal: "Belum ada loop tantangan yang bergerak." }, "Tantangan Beruntun", "Buat target atau musuh bergerak terus menantang pemain.", "Susun: when 🚩 clicked → repeat 20 { move 8 steps, if on edge bounce, wait 0.05 seconds }."),
            editor({ materi: ["Memperbarui High Score", "Perbandingan dua variabel"], sukses: "Ada if yang membandingkan skor > high_score lalu set high_score.", gagal: "Belum ada logika perbandingan untuk high_score." }, "Catat Skor Tertinggi", "Simpan rekor skor tertinggi pemain selama bermain.", "Susun: if <skor > high_score> { set high_score to skor }."),
            editor({ materi: ["Pesan akhir permainan", "Berhenti dengan stop all"], sukses: "Ada pesan akhir (say) lalu blok stop.", gagal: "Belum ada pesan akhir sebelum stop." }, "Layar Game Over", "Tampilkan skor akhir saat permainan selesai lalu hentikan semua.", "Susun: say \"Permainan Selesai!\" for 2 seconds → stop all."),
            editor({ materi: ["Uji alur lengkap", "Menggabungkan semua bagian"], sukses: "Ada reset awal, loop, skor, dan kondisi akhir.", gagal: "Masih ada bagian alur arcade yang belum lengkap." }, "Polishing Game Arcade", "Gabungkan layar mulai, aksi, skor tertinggi, dan layar selesai.", "Susun alur lengkap: reset → loop tantangan → cek skor/high_score → layar selesai.")
          ],
          project: proyek({ jenis: "block", tujuan: "Membuat game arcade lengkap dengan layar mulai, gameplay, rekor skor, dan game over.", kumpul: ["Mainkan dari awal sampai Game Over", "Ambil screenshot", "Unggah di halaman ini"], lencana: "🕹️ Lencana Arcade Master" }, "Game Arcade Karyaku", "Buat game arcade utuh yang seru dimainkan berulang-ulang.",
            ["Siapkan layar mulai dan reset skor.", "Buat tantangan utama dengan kontrol responsif.", "Tambahkan pencatat skor tertinggi dan layar Game Over.", "Uji mainkan dan unggah screenshot."],
            ["Ada layar mulai dan reset", "Ada tantangan dan kontrol", "Ada skor & Game Over", "Aku memakai ide dari Task 1–5"])
        },
        {
          id: "g1-final", induk: "g1", isFinal: true, emoji: "🏆", warna: "#eab308", judul: "Final Project Game Dev",
          tagline: "Ujian akhir paket Game Development!",
          desc: "Ujian akhir: buat game 2D lengkap karyamu sendiri tanpa materi.",
          topik: ["Final Project Game 2D"],
          tasks: [],
          project: proyek({ jenis: "block", tujuan: "Ujian Akhir Paket Game Development: buat game 2D lengkap dengan kontrol, animasi, skor, nyawa/waktu, dan layar menang/kalah.", kumpul: ["Selesaikan game 2D finalmu", "Mainkan dari awal sampai selesai", "Unggah screenshot dan ceritakan gamemu di halaman ini"], lencana: "🏆 Lencana Lulus Game Development" }, "Final Project: Game 2D Lengkap", "Buat game 2D terbaikmu dengan menggabungkan semua keterampilan dari 5 jalur belajar Game Development.",
            ["Tentukan konsep game orisinalmu (tema, tokoh, aturan main).", "Buat kontrol pemain, animasi, dan efek suara.", "Tambahkan sistem skor, nyawa/waktu, level, dan kondisi menang/kalah.", "Uji mainkan secara menyeluruh, lalu ambil screenshot dan kumpulkan."],
            ["Game orisinal dengan alur jelas (mulai, main, selesai)", "Ada kontrol pemain dan animasi", "Ada sistem skor serta tantangan (nyawa/waktu/level)", "Sudah diuji dan siap dipresentasikan"])
        },

        // ---- SUB-JALUR 3D & ROBLOX (g2-j2 .. g2-final) ----
        {
          id: "g2-j2", induk: "g2", emoji: "🧊", warna: "#0ea5e9", judul: "Arsitektur & Bangunan 3D",
          tagline: "Rancang bangunan 3D yang rapi!",
          desc: "Merancang rumah, menara, jembatan, taman kota, dan skala presisi.",
          topik: ["Lantai & dinding", "Atap & pintu", "Jembatan", "Taman kota", "Kompleks mini", "Project Arsitektur"],
          tasks: [
            model3d({ materi: ["Membuat lantai dasar", "Mengatur ukuran lebar & panjang"], langkah: ["Tambahkan 🟦 Balok sebagai lantai.", "Ubah Size lantai menjadi lebar (misal 10, 1, 10).", "Tambahkan 1 balok lagi di atasnya sebagai dinding."], cek: [{ teks: "Minimal ada 2 benda", uji: (c) => bagian(c).length >= 2 }, { teks: "Ada benda yang ukurannya diubah", uji: (c) => bagian(c).some((p) => p.size[0] >= 4 || p.size[2] >= 4) }] }, "Pondasi & Lantai Luas", "Buat lantai luas yang rapi sebelum membangun di atasnya.", "Gunakan alat 📏 Ukuran atau panel Properties untuk memperlebar balok."),
            model3d({ materi: ["Menyusun 4 dinding", "Menempatkan atap kerucut/prisma"], langkah: ["Buat minimal 3 balok untuk bagian bangunan.", "Tambahkan 🔺 Kerucut di atas sebagai atap.", "Beri warna berbeda antara dinding dan atap."], cek: [{ teks: "Minimal 4 benda", uji: (c) => bagian(c).length >= 4 }, { teks: "Ada minimal 2 warna berbeda", uji: (c) => new Set(bagian(c).map((p) => p.color)).size >= 2 }] }, "Rumah Dua Warna", "Bangun rumah lengkap dengan dinding, pintu, dan atap berwarna.", "Susun balok dinding lalu letakkan kerucut di atasnya."),
            model3d({ materi: ["Membuat jembatan", "Posisi melayang dengan tiang penyangga"], langkah: ["Buat 2 tiang penyangga kiri dan kanan.", "Letakkan 1 balok panjang di atas kedua tiang sebagai jembatan.", "Uji apakah jembatan tampak seimbang."], cek: [{ teks: "Minimal 3 benda balok", uji: (c) => bagian(c).filter((p) => p.shape === "box").length >= 3 }, { teks: "Ada benda di posisi lebih tinggi dari lantai", uji: (c) => bagian(c).some((p) => p.pos[1] >= 2) }] }, "Jembatan Penyeberangan", "Bangun jembatan 3D dengan dua tiang penyangga yang kokoh.", "Atur posisi Y papan jembatan agar menempel di atas kedua tiang."),
            model3d({ materi: ["Membuat pohon 3D", "Kombinasi tabung dan bola"], langkah: ["Tambahkan 🥫 Tabung berwarna cokelat untuk batang pohon.", "Tambahkan ⚪ Bola berwarna hijau di atasnya sebagai daun.", "Buat minimal 2 pohon untuk taman."], cek: [{ teks: "Ada tabung dan bola", uji: (c) => bagian(c).some((p) => p.shape === "cylinder") && bagian(c).some((p) => p.shape === "sphere") }, { teks: "Minimal 4 benda di dunia", uji: (c) => bagian(c).length >= 4 }] }, "Taman & Pohon 3D", "Buat pepohonan 3D dari tabung dan bola untuk menghias taman.", "Tumpuk bola hijau di atas tabung cokelat."),
            model3d({ materi: ["Komposisi bangunan dan taman", "Menata jarak antar objek"], langkah: ["Gabungkan rumah, jalan, dan minimal 1 pohon.", "Beri warna yang serasi (minimal 3 warna).", "Putar pandangan untuk memeriksa semua sisi."], cek: [{ teks: "Minimal 6 benda di dunia", uji: (c) => bagian(c).length >= 6 }, { teks: "Minimal 3 warna berbeda", uji: (c) => new Set(bagian(c).map((p) => p.color)).size >= 3 }] }, "Lingkungan Mini Rapi", "Tata rumah, jalan, dan pohon menjadi satu lingkungan kecil yang rapi.", "Gunakan alat ✋ Geser untuk merapikan jarak antar bangunan.")
          ],
          project: proyek({ jenis: "model3d", tujuan: "Merancang kompleks arsitektur 3D (rumah, jembatan, dan taman) minimal 6 benda.", kumpul: ["Putar dan periksa bangunanmu dari semua sisi", "Ambil screenshot", "Unggah di halaman ini"], lencana: "🏛️ Lencana Arsitek 3D" }, "Kompleks Kota Mini", "Bangun kota mini berisi rumah, jembatan, dan taman hijau.",
            ["Buat alas kota dan jalan.", "Bangun minimal 2 bangunan dan 1 jembatan.", "Tambahkan pohon dan dekorasi taman.", "Screenshot dari sudut terbaik dan unggah."],
            ["Ada bangunan, jembatan, dan taman", "Minimal 6 benda dengan warna serasi", "Tersusun rapi tanpa melayang aneh", "Aku memakai ide dari Task 1–5"])
        },
        {
          id: "g2-j3", induk: "g2", emoji: "🧊", warna: "#f97316", judul: "Fisika & Obby 3D",
          tagline: "Buat lintasan halang rintang seru!",
          desc: "Anchored vs jatuh, rintangan lompat, platform bertingkat, dan uji main.",
          topik: ["SpawnLocation", "Platform lompat", "Tangga bertingkat", "Benda jatuh", "Playtest Obby", "Project Obby"],
          tasks: [
            model3d({ materi: ["Menempatkan SpawnLocation", "Membuat platform awal"], langkah: ["Tambahkan ⭐ Tempat Muncul.", "Tambahkan 2 balok sebagai pijakan awal yang Anchored.", "Klik ▶ Main untuk mencoba berdiri di atasnya."], cek: [{ teks: "Ada Tempat Muncul", uji: (c) => c.parts.some((p) => p.shape === "spawn") }, { teks: "Minimal 2 pijakan", uji: (c) => bagian(c).length >= 2 }, { teks: "Sudah klik ▶ Main", uji: (c) => c.played }] }, "Titik Start Obby", "Siapkan titik muncul dan pijakan awal untuk pemain Obby.", "Pastikan semua pijakan dalam keadaan Anchored."),
            model3d({ materi: ["Jarak lompatan antar platform", "Menguji lompat dengan Spasi"], langkah: ["Buat minimal 4 balok pijakan berurutan dengan jarak lompatan.", "Pasang ⭐ Tempat Muncul di awal.", "Klik ▶ Main lalu berjalan dan melompat melewati pijakan."], cek: [{ teks: "Ada Tempat Muncul", uji: (c) => c.parts.some((p) => p.shape === "spawn") }, { teks: "Minimal 4 pijakan", uji: (c) => bagian(c).length >= 4 }, { teks: "Sudah melompat saat Main", uji: (c) => c.jumped }] }, "Batu Loncatan", "Susun pijakan berjarak agar pemain harus melompat dari satu ke yang lain.", "Jangan terlalu jauh supaya pemain masih bisa melompatinya!"),
            model3d({ materi: ["Membuat tangga naik", "Ketinggian bertahap"], langkah: ["Buat minimal 4 pijakan yang posisinya makin tinggi seperti tangga.", "Klik ▶ Main dan coba panjat tangganya."], cek: [{ teks: "Minimal 4 tingkat ketinggian berbeda", uji: (c) => new Set(bagian(c).map((p) => Math.round(p.pos[1] * 2))).size >= 4 }, { teks: "Sudah klik ▶ Main", uji: (c) => c.played }] }, "Tangga Menuju Awan", "Bangun tangga bertingkat yang bisa dipanjat tokohmu.", "Naikkan posisi Y tiap anak tangga sedikit demi sedikit."),
            model3d({ materi: ["Benda tidak Anchored", "Efek gravitasi dan tabrakan"], langkah: ["Tambahkan 2 benda: 1 Anchored sebagai lantai/pijakan, 1 tidak Anchored agak tinggi.", "Klik ▶ Main dan amati benda jatuh."], cek: [{ teks: "Ada benda Anchored", uji: (c) => bagian(c).some((p) => p.anchored) }, { teks: "Ada benda tidak Anchored", uji: (c) => bagian(c).some((p) => !p.anchored) }, { teks: "Sudah klik ▶ Main", uji: (c) => c.played }] }, "Batu Jatuh Berbahaya", "Tambahkan benda tidak Anchored sebagai tantangan fisika.", "Matikan centang Anchored di panel Properties."),
            model3d({ materi: ["Menyatukan lintasan Obby", "Menandai garis finis"], langkah: ["Buat lintasan dengan ⭐ Tempat Muncul, minimal 5 pijakan, dan 1 garis finis berwarna mencolok.", "Klik ▶ Main lalu berjalan dan melompat mencobanya."], cek: [{ teks: "Ada Tempat Muncul", uji: (c) => c.parts.some((p) => p.shape === "spawn") }, { teks: "Minimal 6 benda", uji: (c) => bagian(c).length >= 6 }, { teks: "Sudah berjalan dan melompat", uji: (c) => c.walked && c.jumped }] }, "Uji Lintasan Obby", "Gabungkan semua rintangan menjadi lintasan Obby dari Start ke Finis.", "Uji sendiri lintasanmu untuk memastikan semua lompatan bisa dilewati.")
          ],
          project: proyek({ jenis: "model3d", tujuan: "Membuat lintasan Obby 3D lengkap dari SpawnLocation sampai garis finis dan diuji dengan Main.", kumpul: ["Mainkan lintasan Obbymu sampai finis", "Ambil screenshot", "Unggah di halaman ini"], lencana: "🏃 Lencana Pembuat Obby" }, "Obby Petualangan 3D", "Bangun lintasan halang rintang Obby 3D buatanmu sendiri.",
            ["Pasang SpawnLocation di titik awal.", "Buat minimal 6 pijakan/rintangan bertingkat.", "Tambahkan garis finis yang jelas.", "Uji mainkan sampai finis, ambil screenshot, lalu unggah."],
            ["Ada SpawnLocation dan garis finis", "Minimal 6 pijakan/rintangan", "Lintasan bisa dilewati saat ▶ Main", "Aku memakai ide dari Task 1–5"])
        },
        {
          id: "g2-j4", induk: "g2", emoji: "🧊", warna: "#10b981", judul: "Arena & Lingkungan 3D",
          tagline: "Ciptakan dunia bertema alam & kota!",
          desc: "Pulau mini, pepohonan, jalur jalan, dan arena petualangan 3D.",
          topik: ["Pulau dasar", "Jalan & lampu", "Hutan mini", "Gerbang arena", "Dekorasi", "Project Arena"],
          tasks: [
            model3d({ materi: ["Membuat pulau/daratan", "Kombinasi warna air & tanah"], langkah: ["Buat balok biru lebar sebagai air laut.", "Buat balok hijau/cokelat di atasnya sebagai pulau.", "Beri 2 warna berbeda."], cek: [{ teks: "Minimal 2 benda", uji: (c) => bagian(c).length >= 2 }, { teks: "Minimal 2 warna", uji: (c) => new Set(bagian(c).map((p) => p.color)).size >= 2 }] }, "Pulau di Tengah Laut", "Buat daratan pulau yang dikelilingi lautan biru.", "Pastikan ukuran alas air lebih lebar dari pulaunya."),
            model3d({ materi: ["Membuat lampu jalan", "Tabung tinggi dan bola cahaya"], langkah: ["Buat tiang lampu dari 🥫 Tabung tinggi.", "Pasang ⚪ Bola kuning di puncaknya sebagai lampu.", "Gandakan menjadi minimal 2 lampu jalan."], cek: [{ teks: "Minimal 4 benda", uji: (c) => bagian(c).length >= 4 }, { teks: "Ada tabung dan bola", uji: (c) => bagian(c).some((p) => p.shape === "cylinder") && bagian(c).some((p) => p.shape === "sphere") }] }, "Lampu Penerang Jalan", "Rancang lampu jalan 3D untuk menerangi arena.", "Gunakan tombol Gandakan agar ukuran lampu seragam."),
            model3d({ materi: ["Gerbang masuk arena", "Dua pilar dan palang atas"], langkah: ["Buat 2 pilar kiri-kanan.", "Pasang balok melintang di atas kedua pilar.", "Tambahkan ⭐ Tempat Muncul di depan gerbang."], cek: [{ teks: "Minimal 3 benda", uji: (c) => bagian(c).length >= 3 }, { teks: "Ada Tempat Muncul", uji: (c) => c.parts.some((p) => p.shape === "spawn") }] }, "Gerbang Petualangan", "Bangun gerbang megah sebagai pintu masuk arena 3D.", "Atur jarak pilar supaya tokohmu bisa berjalan melewatinya."),
            model3d({ materi: ["Variasi bentuk dekorasi", "4 bentuk dasar berbeda"], langkah: ["Tambahkan dekorasi menggunakan balok, bola, tabung, dan kerucut.", "Beri minimal 3 warna berbeda."], cek: [{ teks: "Ada 4 bentuk berbeda", uji: (c) => new Set(bagian(c).map((p) => p.shape)).size >= 4 }, { teks: "Minimal 3 warna", uji: (c) => new Set(bagian(c).map((p) => p.color)).size >= 3 }] }, "Dekorasi Arena", "Hiasi arena dengan patung, tugu, dan pepohonan.", "Kombinasikan keempat bentuk dasar agar dunia tampak hidup."),
            model3d({ materi: ["Eksplorasi arena", "Menguji jalan keliling"], langkah: ["Pastikan ada ⭐ Tempat Muncul dan minimal 5 benda.", "Klik ▶ Main dan berjalan keliling melewati gerbang."], cek: [{ teks: "Ada Tempat Muncul", uji: (c) => c.parts.some((p) => p.shape === "spawn") }, { teks: "Minimal 5 benda", uji: (c) => bagian(c).length >= 5 }, { teks: "Sudah berjalan di arena", uji: (c) => c.walked }] }, "Jelajah Arena 3D", "Uji arena 3D-mu dengan berjalan melewatinya.", "Pastikan tidak ada jalur yang buntu atau menghalangi jalan.")
          ],
          project: proyek({ jenis: "model3d", tujuan: "Membangun arena/pulau 3D lengkap dengan gerbang, lampu, dekorasi, dan SpawnLocation.", kumpul: ["Jelajahi arena dengan ▶ Main", "Ambil screenshot", "Unggah di halaman ini"], lencana: "🏝️ Lencana Penjelajah 3D" }, "Arena Pulau Petualangan", "Buat dunia pulau atau arena petualangan 3D yang bisa dijelajahi.",
            ["Buat pulau atau arena bertema alam/kota.", "Tambahkan gerbang masuk dan lampu/pohon.", "Pasang SpawnLocation lalu uji berjalan mengelilinginya.", "Ambil screenshot dan unggah."],
            ["Ada tema lingkungan yang jelas", "Minimal 6 benda dengan variasi bentuk", "Ada SpawnLocation dan sudah diuji jalan", "Aku memakai ide dari Task 1–5"])
        },
        {
          id: "g2-j5", induk: "g2", emoji: "🧊", warna: "#7c3aed", judul: "Dunia Interaktif 3D",
          tagline: "Gabungkan arsitektur, obby, dan arena!",
          desc: "Rintangan menantang, zona rahasia, dekorasi detail, dan playtest.",
          topik: ["Menara tantangan", "Zona rahasia", "Detail bangunan", "Jalur multi-arah", "Playtest penuh", "Project Dunia"],
          tasks: [
            model3d({ materi: ["Menara bertingkat", "Pijakan spiral/zigzag"], langkah: ["Bangun menara dengan minimal 5 tingkat pijakan yang bisa dilompati ke atas.", "Beri warna berbeda tiap tingkat."], cek: [{ teks: "Minimal 5 tingkat ketinggian", uji: (c) => new Set(bagian(c).map((p) => Math.round(p.pos[1] * 2))).size >= 5 }, { teks: "Minimal 3 warna", uji: (c) => new Set(bagian(c).map((p) => p.color)).size >= 3 }] }, "Menara Tantangan", "Bangun menara bertingkat yang menantang untuk dipanjat.", "Putar arah pijakan setiap naik tingkat."),
            model3d({ materi: ["Membuat ruang/zona rahasia", "Pintu masuk tersembunyi"], langkah: ["Buat ruangan tertutup sebagian dengan celah masuk.", "Taruh benda berwarna emas/kuning di dalamnya sebagai harta karun."], cek: [{ teks: "Minimal 4 benda", uji: (c) => bagian(c).length >= 4 }, { teks: "Minimal 2 warna", uji: (c) => new Set(bagian(c).map((p) => p.color)).size >= 2 }] }, "Zona Harta Karun", "Sembunyikan ruangan kecil berisi benda berkilau di duniamu.", "Sisakan celah pintu agar pemain bisa masuk mengambilnya."),
            model3d({ materi: ["Detail furnitur/properti", "Skala objek kecil"], langkah: ["Tambahkan minimal 3 benda berukuran kecil sebagai detail (meja, kursi, atau batu).", "Letakkan rapi di dalam area."], cek: [{ teks: "Minimal 3 benda", uji: (c) => bagian(c).length >= 3 }, { teks: "Ada benda berukuran kecil", uji: (c) => bagian(c).some((p) => p.size.some((v) => v < 2)) }] }, "Detail Properti 3D", "Tambahkan detail kecil supaya duniamu terasa nyata.", "Kecilkan nilai Size di panel Properties untuk membuat benda kecil."),
            model3d({ materi: ["Dua jalur pilihan", "Jalur mudah dan jalur sulit"], langkah: ["Pasang ⭐ Tempat Muncul di tengah.", "Buat cabang jalur ke kiri dan ke kanan.", "Uji berjalan ke salah satu jalur."], cek: [{ teks: "Ada Tempat Muncul", uji: (c) => c.parts.some((p) => p.shape === "spawn") }, { teks: "Minimal 5 benda", uji: (c) => bagian(c).length >= 5 }, { teks: "Sudah berjalan saat Main", uji: (c) => c.walked }] }, "Persimpangan Jalur", "Buat dunia dengan persimpangan jalur kiri dan kanan.", "Beri warna penanda berbeda untuk jalur mudah dan menantang."),
            model3d({ materi: ["Playtest menyeluruh", "Berjalan, melompat, dan memeriksa fisika"], langkah: ["Pastikan ada ⭐ Tempat Muncul dan minimal 6 benda.", "Klik ▶ Main, berjalan dan melompat untuk menguji semua bagian."], cek: [{ teks: "Ada Tempat Muncul", uji: (c) => c.parts.some((p) => p.shape === "spawn") }, { teks: "Minimal 6 benda", uji: (c) => bagian(c).length >= 6 }, { teks: "Sudah berjalan dan melompat", uji: (c) => c.walked && c.jumped }] }, "Playtest Dunia Lengkap", "Uji seluruh dunia 3D buatanmu seperti pemain sungguhan.", "Perbaiki pijakan yang terlalu jauh atau benda yang menghalangi.")
          ],
          project: proyek({ jenis: "model3d", tujuan: "Membuat dunia 3D interaktif dengan menara, zona rahasia, detail properti, dan uji main lengkap.", kumpul: ["Playtest seluruh duniamu", "Ambil screenshot", "Unggah di halaman ini"], lencana: "🌟 Lencana Kreator Dunia 3D" }, "Dunia Interaktif Karyaku", "Gabungkan menara, zona rahasia, dan detail bangunan menjadi satu dunia 3D seru.",
            ["Rancang zona utama, menara, dan zona rahasia.", "Tambahkan detail properti kecil dan variasi warna.", "Pasang SpawnLocation dan uji semua jalur dengan ▶ Main.", "Ambil screenshot dan unggah."],
            ["Ada minimal 6 benda dengan variasi bentuk & ukuran", "Ada SpawnLocation dan sudah diuji jalan & lompat", "Ada tantangan atau zona menarik", "Aku memakai ide dari Task 1–5"])
        },
        {
          id: "g2-final", induk: "g2", isFinal: true, emoji: "🏆", warna: "#eab308", judul: "Final Project 3D & Roblox",
          tagline: "Ujian akhir paket 3D & Roblox!",
          desc: "Ujian akhir: bangun dunia 3D utuh karyamu sendiri tanpa materi.",
          topik: ["Final Project Dunia 3D"],
          tasks: [],
          project: proyek({ jenis: "model3d", tujuan: "Ujian Akhir Paket 3D & Roblox: bangun dunia 3D utuh bertema bebas dengan arsitektur, tantangan obby, dekorasi, dan SpawnLocation yang sudah diuji.", kumpul: ["Uji duniamu dengan ▶ Main sampai selesai", "Ambil screenshot terbaik", "Unggah di halaman ini"], lencana: "🏆 Lencana Lulus 3D & Roblox" }, "Final Project: Dunia 3D Utuh", "Bangun mahakarya dunia 3D-mu sendiri menggunakan semua teknik dari 5 jalur belajar 3D & Roblox.",
            ["Tentukan tema dunia 3D-mu (kota, pulau obby, taman bermain, atau kastil).", "Bangun arsitektur, jalur tantangan, dan detail dekorasi.", "Pasang SpawnLocation dan pastikan semua bagian Anchored dengan benar.", "Uji berjalan & melompat dengan ▶ Main, lalu ambil screenshot dan kumpulkan."],
            ["Dunia 3D utuh dengan tema dan tata letak jelas", "Menggunakan variasi bentuk, warna, ukuran, dan ketinggian", "Ada SpawnLocation dan sudah diuji dengan ▶ Main", "Karya orisinal siap dipamerkan"])
        },

        // ---- SUB-JALUR WEBSITE DEVELOPMENT (g3-j2 .. g3-final) ----
        {
          id: "g3-j2", induk: "g3", emoji: "🌐", warna: "#0ea5e9", judul: "Styling dengan CSS",
          tagline: "Percantik tampilan websitemu!",
          desc: "Mengatur warna, font, jarak, border, tombol, dan kartu profil.",
          topik: ["Warna & latar", "Font & teks", "Padding & margin", "Tombol & hover", "Kartu profil", "Project Styling"],
          tasks: [
            kode({ materi: ["Background warna", "Font-family", "Rata teks"], langkah: ["Di style.css, beri body background-color dan font-family.", "Atur h1 agar rata tengah (text-align: center) dan berwarna kontras.", "Klik ▶ Jalankan."], awal: { html: "<!DOCTYPE html>\n<html>\n<head><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <h1>Profil Saya</h1>\n  <p>Selamat datang di halaman pertamaku.</p>\n</body>\n</html>", css: "body {\n  \n}\nh1 {\n  \n}" }, cek: [{ teks: "body punya background-color", css: { pada: "body", prop: ["background-color", "background"] } }, { teks: "body punya font-family", css: { pada: "body", prop: ["font-family"] } }, { teks: "h1 punya color dan text-align", css: { pada: "h1", prop: ["color", "text-align"], min: 2 } }] }, "Warna & Huruf Keren", "Atur latar halaman, jenis huruf, dan posisi judul dengan CSS.", "Contoh: body { background-color: #f0f9ff; font-family: sans-serif; }"),
            kode({ materi: ["Padding dan margin", "Border dan border-radius"], langkah: ["Di style.css, buat class .kotak dengan background-color, padding, dan border-radius.", "Pastikan div di HTML memakai class=\"kotak\"."], awal: { html: "<!DOCTYPE html>\n<html>\n<head><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <div class=\"kotak\"><h2>Kotak Rapi</h2><p>Isi di dalam kotak punya jarak yang nyaman dibaca.</p></div>\n</body>\n</html>", css: ".kotak {\n  \n}" }, cek: [{ teks: "Class .kotak punya padding", css: { kelas: true, prop: ["padding"] } }, { teks: "Class .kotak punya border-radius atau border", css: { kelas: true, prop: ["border-radius", "border"] } }] }, "Kotak Rapi & Membulat", "Beri jarak dalam (padding) dan sudut membulat (border-radius) pada kotak.", "Contoh: .kotak { background: white; padding: 20px; border-radius: 16px; }"),
            kode({ materi: ["Menghias tautan jadi tombol", "Efek :hover saat disentuh kursor"], langkah: ["Ubah tautan <a class=\"tombol\"> agar tampak seperti tombol berwarna.", "Tambahkan warna latar, padding, dan text-decoration: none."], awal: { html: "<!DOCTYPE html>\n<html>\n<head><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <h1>Ayo Mulai</h1>\n  <a class=\"tombol\" href=\"#\">Klik Aku</a>\n</body>\n</html>", css: ".tombol {\n  display: inline-block;\n  \n}" }, cek: [{ teks: "Ada class .tombol di HTML", tag: ".tombol" }, { teks: "Class .tombol punya background-color dan padding", css: { kelas: true, prop: ["background-color", "background", "padding"], min: 2 } }] }, "Membuat Tombol Cantik", "Sulap teks tautan biasa menjadi tombol berwarna yang menarik.", "Tambahkan background-color: #2563eb; color: white; padding: 10px 18px; border-radius: 10px; text-decoration: none;"),
            kode({ materi: ["Membuat kartu profil", "Gambar bundar dengan border-radius"], langkah: ["Tambahkan gambar <img>, judul <h2>, dan paragraf <p> di dalam .kartu.", "Beri img border-radius: 50% agar fotonya bulat."], awal: { html: "<!DOCTYPE html>\n<html>\n<head><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <div class=\"kartu\">\n    <img src=\"https://via.placeholder.com/100\" alt=\"Foto\">\n    <h2>Nama Kamu</h2>\n    <p>Calon web developer!</p>\n  </div>\n</body>\n</html>", css: ".kartu {\n  background: #fff;\n  padding: 20px;\n}\nimg {\n  \n}" }, cek: [{ teks: "Ada .kartu dengan img, h2, p", tag: ".kartu img" }, { teks: "img punya border-radius", css: { pada: "img", prop: ["border-radius"] } }] }, "Kartu Profil Bundar", "Buat kartu profil lengkap dengan foto berbentuk lingkaran.", "Di CSS: img { border-radius: 50%; width: 100px; }"),
            kode({ materi: ["Menyatukan gaya CSS", "Kontras teks dan latar"], langkah: ["Gabungkan latar halaman, kartu membulat, foto profil, dan tombol aksi.", "Pastikan semua tulisan kontras dan mudah dibaca."], awal: { html: "<!DOCTYPE html>\n<html>\n<head><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <div class=\"kartu\">\n    <h1>Kartu Biodataku</h1>\n    <p>Tulis perkenalanmu di sini.</p>\n    <a class=\"tombol\" href=\"#\">Hubungi Aku</a>\n  </div>\n</body>\n</html>", css: "body { }\n.kartu { }\n.tombol { }" }, cek: [{ teks: "body punya warna latar", css: { pada: "body", prop: ["background-color", "background"] } }, { teks: "Ada paragraf terisi", tag: "p", isi: true }, { teks: ".kartu punya padding atau border-radius", css: { kelas: true, prop: ["padding", "border-radius"] } }] }, "Halaman Profil Bergaya", "Gabungkan semua teknik styling CSS menjadi satu halaman profil.", "Atur warna body, kartu putih membulat, dan tombol berwarna kontras.")
          ],
          project: proyek({ jenis: "text", tujuan: "Membuat halaman kartu profil bergaya CSS lengkap dengan warna, font, kotak membulat, dan tombol.", kumpul: ["Jalankan dan cek tampilan di Preview", "Ambil screenshot", "Unggah di halaman ini"], lencana: "🎨 Lencana Desainer CSS" }, "Kartu Profil Bergaya", "Buat halaman profil dirimu dengan CSS yang rapi dan berwarna.",
            ["Buat HTML berisi foto, nama, biodata, dan tombol.", "Atur font, warna latar, padding, dan border-radius di CSS.", "Cek kontras teks agar nyaman dibaca.", "Ambil screenshot dan unggah."],
            ["Menggunakan warna & font-family", "Ada kartu dengan padding & border-radius", "Ada tombol bergaya CSS", "Aku memakai ide dari Task 1–5"])
        },
        {
          id: "g3-j3", induk: "g3", emoji: "🌐", warna: "#f97316", judul: "Layout & Navigasi Web",
          tagline: "Susun tata letak website modern!",
          desc: "Header, menu navigasi, susunan kartu, galeri foto, dan footer.",
          topik: ["Header & nav", "Flexbox sejajar", "Grid kartu", "Galeri gambar", "Footer", "Project Layout"],
          tasks: [
            kode({ materi: ["Tag header dan nav", "Menu sejajar dengan flexbox"], langkah: ["Di style.css, beri nav display: flex dan gap.", "Pastikan ada minimal 3 tautan di dalam <nav>."], awal: { html: "<!DOCTYPE html>\n<html>\n<head><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <header>\n    <h1>Webku</h1>\n    <nav><a href=\"#a\">Beranda</a><a href=\"#b\">Karya</a><a href=\"#c\">Kontak</a></nav>\n  </header>\n</body>\n</html>", css: "nav {\n  \n}" }, cek: [{ teks: "Minimal 3 tautan di nav", tag: "nav a", min: 3 }, { teks: "nav memakai display: flex", css: { pada: "nav", prop: ["display"] } }] }, "Menu Navigasi Sejajar", "Susun menu navigasi agar berjajar rapi ke samping menggunakan Flexbox.", "Tulis: nav { display: flex; gap: 16px; }"),
            kode({ materi: ["Menjajarkan kartu dengan Flexbox", "Property gap"], langkah: ["Bungkus 3 kartu di dalam <div class=\"baris\">.", "Beri .baris display: flex dan gap di style.css."], awal: { html: "<!DOCTYPE html>\n<html>\n<head><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <div class=\"baris\">\n    <div class=\"item\">Kartu 1</div>\n    <div class=\"item\">Kartu 2</div>\n    <div class=\"item\">Kartu 3</div>\n  </div>\n</body>\n</html>", css: ".baris {\n  \n}\n.item {\n  padding: 16px;\n  background: #e0f2fe;\n}" }, cek: [{ teks: "Ada 3 .item di .baris", tag: ".baris .item", min: 3 }, { teks: ".baris punya display: flex", css: { kelas: true, prop: ["display"] } }] }, "Kartu Sejajar Flexbox", "Susun 3 kartu berdampingan secara horizontal dengan Flexbox.", "Tambahkan display: flex; gap: 12px; pada .baris."),
            kode({ materi: ["Membuat galeri gambar", "Mengatur ukuran gambar seragam"], langkah: ["Tambahkan minimal 3 tag <img src=...> di dalam .galeri.", "Atur lebar gambar di CSS."], awal: { html: "<!DOCTYPE html>\n<html>\n<head><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <h2>Galeri Karya</h2>\n  <div class=\"galeri\">\n    <img src=\"https://via.placeholder.com/150\" alt=\"1\">\n    <img src=\"https://via.placeholder.com/150\" alt=\"2\">\n    <img src=\"https://via.placeholder.com/150\" alt=\"3\">\n  </div>\n</body>\n</html>", css: ".galeri { display: flex; gap: 10px; }\nimg { }" }, cek: [{ teks: "Minimal 3 gambar di .galeri", tag: ".galeri img", min: 3 }, { teks: "img punya width atau border-radius", css: { pada: "img", prop: ["width", "border-radius"], min: 1 } }] }, "Galeri Foto Mini", "Buat galeri berisi 3 gambar yang tersusun rapi.", "Atur width: 120px; border-radius: 12px; pada img."),
            kode({ materi: ["Membuat bagian footer", "Informasi hak cipta & kontak"], langkah: ["Isi tag <footer> dengan teks pembuat website.", "Beri background-color dan text-align: center pada footer di CSS."], awal: { html: "<!DOCTYPE html>\n<html>\n<head><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <main><h1>Judul</h1><p>Isi halaman.</p></main>\n  <footer><p></p></footer>\n</body>\n</html>", css: "footer {\n  \n}" }, cek: [{ teks: "Ada teks di dalam footer", tag: "footer p", isi: true }, { teks: "footer punya warna latar atau rata tengah", css: { pada: "footer", prop: ["background-color", "background", "text-align"], min: 1 } }] }, "Footer Rapi di Bawah", "Tambahkan bagian penutup (footer) di bawah halaman web.", "Isi nama pembuat dan tahun, lalu beri warna latar lembut di footer."),
            kode({ materi: ["Menggabungkan header, konten flex, dan footer", "Struktur halaman lengkap"], langkah: ["Susun header dengan nav, bagian kartu sejajar, dan footer.", "Atur CSS agar tampilannya serasi."], awal: { html: "<!DOCTYPE html>\n<html>\n<head><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <header><h1>Webku</h1><nav><a href=\"#\">Home</a><a href=\"#\">Info</a></nav></header>\n  <div class=\"baris\"><div class=\"item\">A</div><div class=\"item\">B</div></div>\n  <footer><p>Dibuat olehku</p></footer>\n</body>\n</html>", css: "header { }\nnav { }\n.baris { }\nfooter { }" }, cek: [{ teks: "Ada header dan footer", tag: "header" }, { teks: "nav memakai display: flex", css: { pada: "nav", prop: ["display"] } }, { teks: "footer terisi", tag: "footer", isi: true }] }, "Layout Halaman Utuh", "Gabungkan header, barisan kartu, dan footer menjadi satu layout utuh.", "Pastikan jarak dan warna tiap bagian terlihat seimbang.")
          ],
          project: proyek({ jenis: "text", tujuan: "Membuat website dengan layout lengkap: header+nav, kartu sejajar Flexbox, galeri, dan footer.", kumpul: ["Cek susunan layout di Preview", "Ambil screenshot", "Unggah di halaman ini"], lencana: "📐 Lencana Arsitek Web" }, "Website Majalah Mini", "Buat website bertema majalah/artikel mini dengan layout multi-kolom.",
            ["Buat header dan menu navigasi.", "Susun 3 kartu artikel sejajar dengan Flexbox.", "Tambahkan galeri gambar dan footer.", "Screenshot dan unggah hasilnya."],
            ["Ada header dan nav sejajar", "Ada kartu sejajar dengan Flexbox", "Ada galeri dan footer", "Aku memakai ide dari Task 1–5"])
        },
        {
          id: "g3-j4", induk: "g3", emoji: "🌐", warna: "#7c3aed", judul: "Komponen & Konten Web",
          tagline: "Lengkapi konten dengan tabel & kartu!",
          desc: "Tabel jadwal, kartu info, daftar bertingkat, dan sorotan konten.",
          topik: ["Tabel HTML", "Style tabel", "Kartu sorotan", "Daftar bernomor", "Badge label", "Project Komponen"],
          tasks: [
            kode({ materi: ["Tag table, tr, th, td", "Menyusun jadwal pelajaran"], langkah: ["Lengkapi tabel dengan minimal 2 baris <tr> dan minimal 4 sel <td>.", "Tambahkan judul kolom dengan <th>."], awal: { html: "<!DOCTYPE html>\n<html>\n<head><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <h2>Jadwalku</h2>\n  <table>\n    <tr><th>Hari</th><th>Kegiatan</th></tr>\n    <tr><td>Senin</td><td>Belajar Coding</td></tr>\n    <tr><td></td><td></td></tr>\n  </table>\n</body>\n</html>", css: "table { border-collapse: collapse; }\nth, td { border: 1px solid #cbd5e1; padding: 8px; }" }, cek: [{ teks: "Ada minimal 2 sel th", tag: "th", isi: true, min: 2 }, { teks: "Ada minimal 4 sel td terisi", tag: "td", isi: true, min: 4 }] }, "Tabel Jadwal Rapi", "Buat tabel jadwal kegiatan menggunakan tag HTML table.", "Isi setiap sel <td> dengan hari dan kegiatan."),
            kode({ materi: ["Menghias header tabel", "Warna baris tabel"], langkah: ["Beri th warna latar dan warna tulisan kontras.", "Beri table lebar 100% atau border."], awal: { html: "<!DOCTYPE html>\n<html>\n<head><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <table><tr><th>No</th><th>Nama</th></tr><tr><td>1</td><td>Andi</td></tr></table>\n</body>\n</html>", css: "th {\n  \n}\ntd {\n  border: 1px solid #ddd;\n  padding: 8px;\n}" }, cek: [{ teks: "th punya background-color", css: { pada: "th", prop: ["background-color", "background"] } }, { teks: "th punya color", css: { pada: "th", prop: ["color"] } }] }, "Menghias Tabel", "Beri warna menarik pada kepala tabel (th).", "Contoh: th { background-color: #4f46e5; color: white; padding: 10px; }"),
            kode({ materi: ["Membuat badge/label kecil", "Tag span inline"], langkah: ["Tambahkan minimal 2 <span class=\"lencana\"> di HTML.", "Beri .lencana background-color, padding, dan border-radius."], awal: { html: "<!DOCTYPE html>\n<html>\n<head><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <h2>Keahlianku</h2>\n  <span class=\"lencana\">HTML</span>\n  <span class=\"lencana\"></span>\n</body>\n</html>", css: ".lencana {\n  display: inline-block;\n  \n}" }, cek: [{ teks: "Minimal 2 .lencana terisi", tag: ".lencana", isi: true, min: 2 }, { teks: ".lencana punya background-color dan border-radius", css: { kelas: true, prop: ["background-color", "background", "border-radius"], min: 2 } }] }, "Label & Lencana Web", "Buat label tag kecil seperti chip/pill menggunakan span dan CSS.", "Tambahkan padding: 4px 12px; border-radius: 99px; background-color: #dbeafe;"),
            kode({ materi: ["Daftar bernomor <ol>", "Menyusun langkah tutorial"], langkah: ["Buat judul <h2> dan daftar bernomor <ol> berisi minimal 3 <li>."], awal: { html: "<!DOCTYPE html>\n<html>\n<head><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <h2>Langkah Membuat Teh</h2>\n  <ol>\n    <li></li>\n  </ol>\n</body>\n</html>", css: "ol { line-height: 1.8; }" }, cek: [{ teks: "Ada judul h2 terisi", tag: "h2", isi: true }, { teks: "Ada minimal 3 langkah di ol li", tag: "ol li", isi: true, min: 3 }] }, "Daftar Tutorial Bernomor", "Buat daftar langkah berurutan menggunakan tag <ol>.", "Satu langkah ditulis di dalam satu tag <li>."),
            kode({ materi: ["Kotak sorotan (callout)", "Border kiri tebal"], langkah: ["Buat <div class=\"info\"> berisi <p>.", "Beri .info border-left tebal dan background-color lembut."], awal: { html: "<!DOCTYPE html>\n<html>\n<head><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <div class=\"info\"><p>Catatan penting: selalu simpan kodemu!</p></div>\n</body>\n</html>", css: ".info {\n  padding: 14px;\n  \n}" }, cek: [{ teks: "Ada .info p terisi", tag: ".info p", isi: true }, { teks: ".info punya background-color dan border-left/border", css: { kelas: true, prop: ["background-color", "background", "border-left", "border"], min: 2 } }] }, "Kotak Sorotan Info", "Buat kotak catatan penting dengan garis tepi kiri tebal.", "Contoh: border-left: 5px solid #0ea5e9; background-color: #f0f9ff;"),
          ],
          project: proyek({ jenis: "text", tujuan: "Membuat halaman informasi lengkap berisi tabel jadwal, daftar bernomor, lencana tag, dan kotak sorotan.", kumpul: ["Cek semua komponen di Preview", "Ambil screenshot", "Unggah di halaman ini"], lencana: "📊 Lencana Pengelola Konten" }, "Halaman Panduan & Jadwal", "Buat halaman panduan sekolah atau klub hobi dengan tabel, daftar, dan badge.",
            ["Buat judul dan kotak sorotan info.", "Tambahkan daftar bernomor aturan/panduan.", "Tambahkan tabel jadwal dan label lencana.", "Ambil screenshot dan unggah."],
            ["Ada tabel jadwal terisi", "Ada daftar bernomor <ol>", "Ada label .lencana dan kotak .info", "Aku memakai ide dari Task 1–5"])
        },
        {
          id: "g3-j5", induk: "g3", emoji: "🌐", warna: "#ec4899", judul: "Website Portofolio Mini",
          tagline: "Pamerkan karya-karyamu di web!",
          desc: "Halaman profil lengkap: hero, tentang aku, daftar karya, dan kontak.",
          topik: ["Bagian Hero", "Tentang Aku", "Kartu Karya", "Kontak & Sosmed", "Polish Desain", "Project Portofolio"],
          tasks: [
            kode({ materi: ["Bagian Hero pembuka", "Judul besar & ajakan"], langkah: ["Buat <section class=\"hero\"> berisi <h1>, <p>, dan tombol <a>.", "Beri .hero warna latar menarik dan padding luas."], awal: { html: "<!DOCTYPE html>\n<html>\n<head><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <section class=\"hero\">\n    <h1>Halo, Aku Pembuat Web!</h1>\n    <p></p>\n    <a class=\"btn\" href=\"#karya\">Lihat Karyaku</a>\n  </section>\n</body>\n</html>", css: ".hero {\n  text-align: center;\n  \n}" }, cek: [{ teks: "Hero punya h1 dan p terisi", tag: ".hero p", isi: true }, { teks: ".hero punya background dan padding", css: { kelas: true, prop: ["background-color", "background", "padding"], min: 2 } }] }, "Bagian Hero Pembuka", "Buat bagian pembuka (Hero) yang langsung menarik perhatian pengunjung.", "Beri warna latar cerah, padding 40px, dan teks yang ramah."),
            kode({ materi: ["Bagian Tentang Aku", "Menggabungkan foto dan teks"], langkah: ["Buat <section id=\"tentang\"> berisi <h2>, <img>, dan <p>."], awal: { html: "<!DOCTYPE html>\n<html>\n<head><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <section id=\"tentang\">\n    <h2>Tentang Aku</h2>\n    <img src=\"https://via.placeholder.com/120\" alt=\"Foto\">\n    <p></p>\n  </section>\n</body>\n</html>", css: "#tentang { padding: 20px; }" }, cek: [{ teks: "Ada gambar di #tentang", tag: "#tentang img[src]" }, { teks: "Ada paragraf terisi di #tentang", tag: "#tentang p", isi: true }] }, "Bagian Tentang Aku", "Ceritakan dirimu dan minatmu di bagian Tentang Aku.", "Isi paragraf dengan hobi serta hal yang kamu sukai di coding."),
            kode({ materi: ["Daftar kartu karya", "Menampilkan minimal 2 proyek"], langkah: ["Buat <section id=\"karya\"> berisi minimal 2 <div class=\"kartu\">.", "Tiap kartu punya <h3> dan <p>."], awal: { html: "<!DOCTYPE html>\n<html>\n<head><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <section id=\"karya\">\n    <h2>Karyaku</h2>\n    <div class=\"grid\">\n      <div class=\"kartu\"><h3></h3><p></p></div>\n      <div class=\"kartu\"><h3></h3><p></p></div>\n    </div>\n  </section>\n</body>\n</html>", css: ".grid { display: flex; gap: 16px; }\n.kartu { padding: 16px; border: 1px solid #cbd5e1; border-radius: 12px; }" }, cek: [{ teks: "Minimal 2 judul karya h3 terisi", tag: ".kartu h3", isi: true, min: 2 }, { teks: "Minimal 2 deskripsi karya p terisi", tag: ".kartu p", isi: true, min: 2 }] }, "Etalase Daftar Karya", "Tampilkan minimal 2 karya terbaikmu dalam bentuk kartu.", "Isi judul dan deskripsi singkat masing-masing karya."),
            kode({ materi: ["Bagian Kontak", "Daftar tautan atau email"], langkah: ["Buat <section id=\"kontak\"> dengan <h2> dan minimal 2 tautan <a href=...>."], awal: { html: "<!DOCTYPE html>\n<html>\n<head><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <section id=\"kontak\">\n    <h2>Hubungi Aku</h2>\n    <a href=\"mailto:contoh@email.com\">Email</a>\n  </section>\n</body>\n</html>", css: "#kontak { padding: 20px; }" }, cek: [{ teks: "Ada minimal 2 tautan di #kontak", tag: "#kontak a[href]", min: 2 }] }, "Bagian Kontak", "Tambahkan bagian kontak agar pengunjung bisa menghubungimu.", "Tambahkan minimal 2 tautan (misal Email dan GitHub/Instagram)."),
            kode({ materi: ["Menyatukan portofolio utuh", "Navigasi antar section"], langkah: ["Gabungkan nav, hero, tentang, karya, dan kontak dalam satu halaman.", "Pastikan semua gaya CSS konsisten."], awal: { html: "<!DOCTYPE html>\n<html>\n<head><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <nav><a href=\"#tentang\">Tentang</a><a href=\"#karya\">Karya</a><a href=\"#kontak\">Kontak</a></nav>\n  <section class=\"hero\"><h1>Portofolioku</h1><p>Karya Web & Coding</p></section>\n  <section id=\"tentang\"><h2>Tentang</h2><p></p></section>\n  <section id=\"karya\"><h2>Karya</h2><p></p></section>\n  <section id=\"kontak\"><h2>Kontak</h2><p></p></section>\n</body>\n</html>", css: "body { font-family: sans-serif; }\nnav { display: flex; gap: 14px; }\n.hero { padding: 30px; background: #e0e7ff; }" }, cek: [{ teks: "Minimal 3 tautan di nav", tag: "nav a[href]", min: 3 }, { teks: "Minimal 3 paragraf terisi", tag: "p", isi: true, min: 3 }] }, "Finishing Portofolio", "Rangkai semua bagian portofolio dan rapikan tampilannya.", "Cek navigasi menu supaya mengarah ke bagian yang benar.")
          ],
          project: proyek({ jenis: "text", tujuan: "Membuat website portofolio mini lengkap berisi nav, hero, tentang aku, etalase karya, dan kontak.", kumpul: ["Buka portofoliomu di Preview", "Ambil screenshot", "Unggah di halaman ini"], lencana: "💼 Lencana Portofolio Web" }, "Portofolio Web Pribadi", "Buat website portofolio pribadi yang menampilkan profil dan karya-karyamu.",
            ["Buat navigasi dan Hero pembuka.", "Tambahkan bagian Tentang Aku dan minimal 2 kartu Karya.", "Tambahkan bagian Kontak dan Footer.", "Screenshot dan unggah hasilnya."],
            ["Ada Hero dan menu navigasi", "Ada bagian Tentang Aku dan Kartu Karya", "Ada bagian Kontak dan CSS rapi", "Aku memakai ide dari Task 1–5"])
        },
        {
          id: "g3-final", induk: "g3", isFinal: true, emoji: "🏆", warna: "#eab308", judul: "Final Project Website",
          tagline: "Ujian akhir paket Website Development!",
          desc: "Ujian akhir: buat website lengkap karyamu sendiri tanpa materi.",
          topik: ["Final Project Website"],
          tasks: [],
          project: proyek({ jenis: "text", tujuan: "Ujian Akhir Paket Website Development: buat website lengkap dengan header/navigasi, minimal 3 bagian konten, styling CSS modern, tabel/galeri, dan footer.", kumpul: ["Jalankan websitemu dan periksa semua bagian", "Ambil screenshot atau tempel link", "Unggah di halaman ini"], lencana: "🏆 Lencana Lulus Website Development" }, "Final Project: Website Lengkap", "Buat website terbaikmu dari nol dengan menggabungkan semua keterampilan dari 5 jalur belajar Website Development.",
            ["Pilih tema website orisinal (portofolio, toko buku mini, klub sains, atau blog hobi).", "Susun HTML semantik: header+nav, hero, minimal 3 section konten, dan footer.", "Percantik dengan CSS: warna kontras, font, Flexbox, kartu, dan badge/tabel.", "Periksa tampilan di Preview, ambil screenshot/link, lalu kumpulkan."],
            ["Website utuh dengan header, navigasi, konten, dan footer", "Tata letak rapi menggunakan Flexbox dan styling CSS konsisten", "Memuat teks, gambar, daftar/tabel, dan tombol/tautan", "Karya orisinal siap dipamerkan"])
        }
      ]
    }
  ]
};

})();
