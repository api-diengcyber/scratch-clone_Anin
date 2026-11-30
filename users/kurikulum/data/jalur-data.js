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
// ============================================================

(function () {

// ---------- pembuat data (opsi di depan boleh dilewati) ----------
const pisah = (a) => (a[0] && typeof a[0] === "object" && !Array.isArray(a[0])) ? [a[0], a.slice(1)] : [{}, a];
const editor = (...a) => { const [o, [title, desc, hint]] = pisah(a);          return Object.assign({ type: "interactive", kind: "editor", title, desc, hint }, o); };
const kode   = (...a) => { const [o, [title, desc, hint]] = pisah(a);           return Object.assign({ type: "interactive", kind: "code", title, desc, hint }, o); };
const kuis   = (...a) => { const [o, [title, desc, quiz]] = pisah(a);          return Object.assign({ type: "interactive", kind: "quiz", title, desc, quiz }, o); };
const model3d = (...a) => { const [o, [title, desc, hint]] = pisah(a); return Object.assign({ type: "interactive", kind: "model3d", title, desc, hint }, o); };
const luar   = (...a) => { const [o, [title, desc, steps, checklist]] = pisah(a);  return Object.assign({ type: "external", title, desc, steps, checklist }, o); };
const proyek = (...a) => { const [o, [title, desc, steps, checklist]] = pisah(a);  return Object.assign({ type: "project", title, desc, steps, checklist }, o); };

window.LP_DATA = {
  // ---------- KOIN (ubah angka di sini) ----------
  POIN_TASK: 10,        // setiap task selesai
  POIN_PROJECT: 50,     // Project Akhir

  LABEL: ["Kenalan", "Mencoba", "Berkreasi", "Mengembangkan", "Menggabungkan"],
  TIPE: {
    interactive: { icon: "🟢", nama: "Interactive", info: "Dikerjakan langsung di website" },
    external:    { icon: "🔵", nama: "External",    info: "Dikerjakan di aplikasi atau kegiatan nyata" },
    project:     { icon: "🟣", nama: "Project",     info: "Membuat karya" }
  },

  // ============================================================
  // DATA TAHAP — KURIKULUM PEDAGOGI RUANG KKA
  // ============================================================
  tahap: [
    // ============================================================
    // TAHAP 1 — PEMULA & CERITA ANIMASI (Usia 6–8 Tahun)
    // Fokus: Sekuensial (Urutan Logika), Perulangan Dasar, Ekspresi Visual & Audio
    // ============================================================
    {
      id: "basic", no: 1, emoji: "🌱", nama: "Tahap 1 — Pemula & Cerita Animasi", usia: "6–8 tahun",
      desc: "Petualangan koding ceria: urutan logika, gerak karakter, ekspresi warna, dan cerita interaktif!",
      slogan: "Belajar logika koding dengan cara menyenangkan lewat animasi karakter dan dongeng bergambar!",
      pembelajaran: [
        // ---------- 1. PETUALANGAN KARAKTER (p1) ----------
        {
          id: "p1", emoji: "🐱", warna: "#f59e0b", judul: "Petualangan Karakter",
          tagline: "Sekuensial gerak, suara, dan perulangan pertama karakter!",
          desc: "Kenalkan karaktermu pada dunia: gerak langkah, panggung ceria, dialog balon kata, dan pesta menari berulang.",
          topik: ["Blok Event Bendera Hijau", "Langkah & Putar Gerak", "Balon Kata & Dialog", "Efek Suara Karakter", "Perulangan Menari (Loop)"],
          tasks: [
            editor({
              materi: ["Blok Events: when 🚩 clicked", "Blok Motion: move 10 steps & turn", "Cara menjalankan program dengan bendera hijau"],
              sukses: "Ada blok when 🚩 clicked yang tersambung ke move atau turn, lalu bendera hijau diklik.",
              gagal: "Belum ada blok move atau turn yang tersambung di bawah when 🚩 clicked."
            }, "Langkah Pertama Si Kucing", "Buat karakter koding pertamamu melangkah maju dan memutar badannya saat bendera hijau diklik!",
            "Tarik blok 'when 🚩 clicked' dari kategori Events, lalu sambungkan 'move 10 steps' dan 'turn 15 degrees' dari kategori Motion."),

            editor({
              materi: ["Menambah latar belakang panggung", "Blok Looks: switch backdrop to", "Blok Sound: play sound until done"],
              sukses: "Ada blok switch backdrop atau next backdrop dan blok sound, lalu bendera hijau diklik.",
              gagal: "Belum ada blok ganti latar atau blok suara di dalam rangkaian koding."
            }, "Panggung Ceria & Suara Hewan", "Ubah pemandangan panggung menjadi taman bermain dan beri suara ceria pada karaktermu!",
            "Gunakan blok 'switch backdrop to' dari Looks untuk mengganti latar, lalu pasang blok 'start sound' atau 'play sound' dari kategori Sound."),

            editor({
              materi: ["Blok Motion: glide to x y", "Koordinat gerak meluncur halus", "Titik awal karakter"],
              sukses: "Ada blok glide meluncur dengan koordinat tujuan yang jelas, lalu bendera hijau diklik.",
              gagal: "Belum ada blok glide meluncur di bawah bendera hijau."
            }, "Gelembung Meluncur Halus", "Buat karakter meluncur anggun dari satu sudut panggung ke sudut lainnya!",
            "Pasang blok 'glide 1 secs to x: y:' dari kategori Motion agar karakter tidak sekadar melompat kaku, melainkan meluncur mulus."),

            editor({
              materi: ["Blok Looks: say for secs dan think", "Memberi jeda bicara yang wajar", "Dialog percakapan bertingkat"],
              sukses: "Ada minimal 2 blok say atau think dengan jeda waktu teratur, lalu bendera hijau diklik.",
              gagal: "Belum ada blok balon kata say/think atau jumlah blok percakapan kurang dari 2."
            }, "Percakapan Lucu Si Kucing", "Karaktermu ingin menyapa penonton! Buat ia berbicara dan berpikir dengan balon kata bergantian.",
            "Gunakan 'say [Halo teman-teman!] for 2 secs' lalu sambungkan 'think [Hari ini seru sekali!] for 2 secs' dari kategori Looks."),

            editor({
              materi: ["Blok Control: forever atau repeat", "Perulangan aksi menari berulang", "Blok Control: wait secs"],
              sukses: "Ada blok perulangan repeat atau forever yang berisi kombinasi Motion, Looks/Kostum, dan wait, lalu bendera hijau diklik.",
              gagal: "Belum ada perulangan repeat/forever atau di dalamnya belum ada aksi menari berulang."
            }, "Pesta Menari Bersama", "Satukan semua gerakan! Buat karakter menari gembira tanpa berhenti dengan blok perulangan.",
            "Gunakan blok 'forever' dari Control. Di dalamnya, masukkan: 'next costume' → 'move 10 steps' → 'wait 0.2 secs' → 'turn 15 degrees'.")
          ],
          project: proyek({
            jenis: "block",
            tujuan: "Membuat animasi pertunjukan konser hewan cilik dengan gerakan panggung, suara musik, latar berganti, dan dialog sapaan penonton.",
            kumpul: ["Jalankan pertunjukan animasimu", "Screenshot panggung konser saat karakter bergerak", "Unggah karyamu di halaman ini"],
            lencana: "🎬 Lencana Story Animator"
          }, "Konser Animasi Hewan Cilik", "Rancang pertunjukan panggung ceria mandiri menggunakan seluruh ilmu sekuensial, suara, dan perulangan karakter!",
          ["Pilih karakter hewan favorit dan latar panggung yang seru.", "Susun urutan gerak masuk panggung dengan glide atau move.", "Beri sapaan ramah menggunakan balon kata say.", "Nyalakan musik atau efek suara panggung.", "Tambahkan perulangan tari yang ceria!", "Screenshot dan simpan karyamu."],
          ["Ada minimal 1 karakter hewan utama", "Ada latar panggung konser", "Ada dialog balon kata", "Ada musik atau efek suara", "Menggunakan blok perulangan tari"])
        },

        // ---------- 2. DONGENG INTERAKTIF (p2) ----------
        {
          id: "p2", emoji: "📖", warna: "#ec4899", judul: "Dongeng Interaktif",
          tagline: "Pilihan aksi, tombol ajaib, dan rahasia cerita bergambar!",
          desc: "Buat pembaca dongengmu menjadi pengendali alur: sentuh tombol ajaib, buka pintu rahasia, dan ciptakan kejutan cerita.",
          topik: ["Event When Sprite Clicked", "Sembunyi & Muncul (Hide/Show)", "Efek Warna Ajaib", "Audio Narasi Dongeng", "Buku Cerita Bercabang"],
          tasks: [
            editor({
              materi: ["Blok Events: when this sprite clicked", "Reaksi saat karakter disentuh atau diklik", "Respons interaktif"],
              sukses: "Ada rangkaian when this sprite clicked yang terhubung ke aksi gerak atau tampilan, lalu bendera hijau diklik.",
              gagal: "Belum ada blok when this sprite clicked dengan aksi di bawahnya."
            }, "Tombol Ajaib Pembuka Cerita", "Sentuh karaktermu untuk memicu keajaiban! Saat diklik oleh jari atau mouse anak, karakter akan merespons langsung.",
            "Tarik blok 'when this sprite clicked' dari Events. Sambungkan dengan 'say [Kamu menyentuhku!] for 2 secs' dan suara bel berdenting."),

            editor({
              materi: ["Blok Looks: hide dan show", "Menghilangkan benda rahasia", "Memunculkan kejutan dongeng"],
              sukses: "Ada blok hide dan blok show yang teratur dengan jeda wait atau klik, lalu bendera hijau diklik.",
              gagal: "Belum ada penggunaan blok hide dan show secara lengkap."
            }, "Pintu Rahasia Dongeng", "Ciptakan misteri: sembunyikan harta karun dongeng lalu buat ia muncul tiba-tiba saat dicari!",
            "Di bawah 'when 🚩 clicked', pasang 'hide' → 'wait 2 secs' → 'show' → 'say [Tada! Harta karun terbuka!] for 2 secs'."),

            editor({
              materi: ["Blok Looks: change color effect by", "Blok Looks: change size by", "Efek visual sihir dongeng"],
              sukses: "Ada blok pengaturan warna grafis (color effect) atau perubahan ukuran berkala, lalu bendera hijau diklik.",
              gagal: "Belum ada blok efek warna atau perubahan ukuran karakter sihir."
            }, "Efek Visual Berkelip Ajaib", "Beri kekuatan sihir pada tokoh dongengmu! Ubah warnanya berkelip-kelip seperti kilau peri.",
            "Di dalam blok 'repeat 10', pasang: 'change color effect by 25' → 'wait 0.2 secs' → 'change size by 5'."),

            editor({
              materi: ["Blok Sound: play sound until done", "Pengaturan volume suara", "Musik latar cerita bertema"],
              sukses: "Ada blok audio musik/efek suara yang disinkronkan dengan pergantian latar dongeng, lalu bendera hijau diklik.",
              gagal: "Belum ada blok suara yang beriringan dengan alur dongeng."
            }, "Musik Pengiring Cerita", "Setiap dongeng punya alunan nada seru. Pasang musik latar otomatis saat halaman cerita terbuka!",
            "Pasang 'when 🚩 clicked' → 'switch backdrop to [Hutan Ajaib]' → 'set volume to 80%' → 'play sound [Magic / Song] until done'."),

            editor({
              materi: ["Pergantian halaman adegan", "Penggabungan tombol klik, suara, dan teks narasi", "Alur cerita interaktif"],
              sukses: "Ada minimal dua adegan yang dapat berpindah lewat klik tombol dan menampilkan dialog cerita, lalu bendera hijau diklik.",
              gagal: "Belum ada rangkaian peralihan adegan cerita yang lengkap."
            }, "Halaman Cerita Pilihan", "Satukan semuanya: buat pembaca memilih apakah ingin masuk ke istana atau menyeberang sungai peri!",
            "Gunakan dua sprite tombol pilihan. Pada masing-masing sprite, pasang 'when this sprite clicked' → 'switch backdrop to [Pilihan]' → 'say narasi'.")
          ],
          project: proyek({
            jenis: "block",
            tujuan: "Membuat buku dongeng interaktif 2 halaman dengan karakter tokoh, tombol pilihan, efek sihir grafis, dan narasi cerita.",
            kumpul: ["Mainkan buku dongengmu dari awal hingga akhir", "Screenshot adegan pilihan paling seru", "Unggah fotonya di halaman ini"],
            lencana: "📖 Lencana Storybook Creator"
          }, "Buku Cerita Bergambar Interaktif", "Ciptakan karya dongeng petualangan buatanmu sendiri yang bisa dimainkan dan dibaca oleh teman-temanmu!",
          ["Tentukan tema dongeng: Petualangan Kucing Terbang, Harta Karun Peri, atau Satria Hutan.", "Buat halaman pembuka dan halaman pilihan.", "Pasang tombol interaktif yang merespons klik.", "Tambahkan efek visual sihir dan musik latar.", "Uji jalannya cerita sampai tamat.", "Kumpulkan screenshot karyamu."],
          ["Buku dongeng memiliki minimal 2 adegan cerita", "Ada tombol interaktif yang bisa diklik", "Ada efek grafis atau perubahan warna karakter", "Ada musik atau efek audio", "Alur cerita menarik dan ramah anak"])
        }
      ]
    },

    // ============================================================
    // TAHAP 2 — GAME BUILDER (Usia 9–10 Tahun)
    // Fokus: Koordinat X-Y, Percabangan (If-Else), Variabel (Skor/Nyawa), Sensing
    // ============================================================
    {
      id: "explore", no: 2, emoji: "🎮", nama: "Tahap 2 — Game Builder", usia: "9–10 tahun",
      desc: "Bangun game interaktif: kemudi 4 arah, koordinat gravitasi, tangkap skor, rintangan labirin, dan batas waktu!",
      slogan: "Jadilah pengembang game cilik: rancang mekanika permainan dengan aturan logika dan variabel tantangan nyata!",
      pembelajaran: [
        // ---------- 1. KONTROL GERAK & GRAVITASI 2D (g1) ----------
        {
          id: "g1", emoji: "🕹️", warna: "#0ea5e9", judul: "Kontrol Gerak & Gravitasi 2D",
          tagline: "Kemudi koordinat X-Y, apel jatuh acak, variabel skor & waktu!",
          desc: "Kuasai fondasi game 2D sejati: kontrol panah keyboard mulus, benda jatuh berkecepatan acak, sensor tabrakan keranjang, dan hitung mundur game over.",
          topik: ["Koordinat Sumbu X dan Y", "Kontrol Keyboard Key Pressed", "Gravitasi Benda Jatuh Acak", "Variabel Skor & Poin", "Timer Hitung Mundur Game Over"],
          tasks: [
            editor({
              materi: ["Sumbu koordinat X (kiri-kanan) dan Y (atas-bawah)", "Blok Events: when key pressed", "Blok Motion: change x by & change y by"],
              sukses: "Ada 4 blok penanganan tombol panah atas, bawah, kiri, kanan yang mengontrol koordinat x dan y secara benar, lalu bendera hijau diklik.",
              gagal: "Belum lengkap 4 tombol kemudi panah atau ada koordinat gerak yang salah arah."
            }, "Kemudi 4 Arah Presisi", "Rancang kontrol kemudi karakter pemain agar bisa bergerak bebas ke segala penjuru layar!",
            "Buat 4 rangkaian: 'when [up arrow] pressed' → 'change y by 10'; 'when [down arrow] pressed' → 'change y by -10'; 'when [right arrow] pressed' → 'change x by 10'; 'when [left arrow] pressed' → 'change x by -10'."),

            editor({
              materi: ["Gravitasi jatuh: change y by angka negatif", "Blok Operators: pick random to", "Reset posisi ke puncak layar"],
              sukses: "Ada perulangan yang menurunkan posisi y secara berkala dan memindahkan sprite ke pick random x saat menyentuh bawah layar, lalu bendera hijau diklik.",
              gagal: "Belum ada simulasi gravitasi jatuh sumbu y atau belum ada pemosisian acak pick random."
            }, "Benda Jatuh dari Langit Acak", "Buat buah apel atau bintang meluncur jatuh dari atas panggung pada posisi horizontal acak!",
            "Di dalam forever: 'change y by -8' → 'if <y position < -160> then { set y to 160, set x to (pick random -200 to 200) }'."),

            editor({
              materi: ["Blok Sensing: touching sprite", "Deteksi tabrakan keranjang", "Efek suara tangkapan"],
              sukses: "Ada blok sensing touching sprite pemain yang mereset benda jatuh dan memainkan suara tangkapan, lalu bendera hijau diklik.",
              gagal: "Belum ada deteksi sensing touching sprite pemain pada objek jatuh."
            }, "Tangkap Benda dengan Keranjang", "Gunakan sensor sentuhan cerdas: saat keranjang menangkap apel jatuh, apel akan bersuara dan kembali ke atas!",
            "Di loop benda jatuh: 'if <touching [Keranjang]?> then { start sound [Pop], set y to 160, set x to (pick random -200 to 200) }'."),

            editor({
              materi: ["Blok Variables: make a variable Skor", "Reset skor: set Skor to 0", "Menambah poin: change Skor by 1"],
              sukses: "Ada blok set variable skor ke 0 saat bendera diklik dan ada blok change variable skor saat apel tertangkap, lalu bendera hijau diklik.",
              gagal: "Belum ada variabel skor atau belum ada penambahan skor saat tabrakan terjadi."
            }, "Papan Skor Kemenangan", "Beri motivasi pemain dengan sistem skor nyata: tangkapan berhasil akan menambah 1 poin!",
            "Buat variabel 'Skor'. Saat bendera diklik: 'set [Skor] to 0'. Di dalam blok touching keranjang: tambahkan 'change [Skor] by 1'."),

            editor({
              materi: ["Blok Variables: Waktu", "Hitung mundur: change Waktu by -1", "Kondisi akhir permainan: stop all"],
              sukses: "Ada perulangan yang mengurangi variabel waktu setiap 1 detik dan menghentikan game saat waktu habis, lalu bendera hijau diklik.",
              gagal: "Belum ada sistem pengurangan waktu per detik atau belum ada penghentian permainan."
            }, "Batas Waktu & Game Over", "Tambahkan ketegangan waktu! Berikan waktu bermain 30 detik sebelum peluit game over berbunyi.",
            "Saat bendera diklik: 'set [Waktu] to 30' → 'repeat until <Waktu = 0> { wait 1 secs, change [Waktu] by -1 }' → 'say [Waktu Habis! Game Over] for 3 secs' → 'stop all'.")
          ],
          project: proyek({
            jenis: "block",
            tujuan: "Membangun game Fruit Catcher 2D lengkap dengan kontrol keyboard halus, apel jatuh berkecepatan acak, sistem skor bertambah, dan batas waktu 30 detik.",
            kumpul: ["Mainkan game catchermu sampai waktu habis", "Screenshot skor akhir yang berhasil kamu capai", "Unggah fotonya di halaman ini"],
            lencana: "🎮 Lencana Game Builder"
          }, "Game Catcher Klasik", "Satukan seluruh mekanika game yang telah kamu kuasai menjadi game tangkap buah yang adiktif dan kompetitif!",
          ["Buat sprite keranjang pemain dengan kemudi tombol kiri dan kanan.", "Buat sprite apel yang jatuh dengan koordinat acak.", "Pasang deteksi tabrakan keranjang dan efek suara tangkapan.", "Atur variabel Skor bertambah setiap berhasil menangkap.", "Pasang batas waktu 30 detik dan layar game over.", "Uji coba dan screenshot game buatanmu!"],
          ["Keranjang pemain dapat dikendalikan dengan tombol keyboard", "Objek jatuh dari posisi x acak", "Skor bertambah saat tertangkap", "Ada timer hitung mundur", "Permainan berhenti saat waktu habis"])
        },

        // ---------- 2. LABIRIN PETUALANGAN (g2) ----------
        {
          id: "g2", emoji: "🧭", warna: "#8b5cf6", judul: "Labirin Petualangan",
          tagline: "Sensing warna dinding, kunci gerbang, musuh patroli, dan nyawa!",
          desc: "Tantang ketangkasan logika: karakter tidak boleh menembus dinding labirin, harus mencari kunci rahasia, menghindari musuh patroli, dan mencapai garis finish.",
          topik: ["Sensing Touching Color Dinding", "Kunci Gerbang & Status Logika", "Patroli Rintangan Musuh", "Sistem Hati / Nyawa Pemain", "Garis Kemenangan (Finish Zone)"],
          tasks: [
            editor({
              materi: ["Blok Sensing: touching color", "Menabrak dinding: membatalkan gerak langkah (step backward)", "Dinding labirin solid"],
              sukses: "Ada blok sensing touching color dinding labirin yang memundurkan posisi karakter saat menabrak, lalu bendera hijau diklik.",
              gagal: "Belum ada sensor touching color dinding atau logika pantul mundur belum dipasang."
            }, "Jangan Tembus Dinding Labirin!", "Karakter tidak boleh tembus pandang! Jika menyentuh warna dinding labirin, karakter harus tertahan di tempat.",
            "Di setiap tombol jalan, tambahkan: 'if <touching color [#dinding]?> then { change x by -10 }' (kebalikan dari arah langkahnya)."),

            editor({
              materi: ["Blok Variables: Kunci", "Status logika 0 (belum ada) dan 1 (sudah diambil)", "Membuka gerbang penghalang"],
              sukses: "Ada variabel Kunci yang bernilai 0 di awal, berubah menjadi 1 saat menyentuh sprite kunci, dan kunci menghilang, lalu bendera hijau diklik.",
              gagal: "Belum ada variabel kunci atau status pengambilan kunci belum diatur."
            }, "Kunci Rahasia Pembuka Gerbang", "Karakter harus menjelajahi sudut labirin untuk mengambil kunci emas sebelum pintu gerbang mau terbuka!",
            "Di sprite kunci emas: 'when 🚩 clicked' → 'show' → 'set [PunyaKunci] to 0' → 'wait until <touching [Pemain]?>' → 'set [PunyaKunci] to 1' → 'hide'."),

            editor({
              materi: ["Patroli bolak-balik: glide atau repeat move", "Blok Motion: if on edge, bounce", "Rintangan bahaya bergerak"],
              sukses: "Ada sprite musuh atau jebakan yang bergerak patroli bolak-balik di lorong labirin, lalu bendera hijau diklik.",
              gagal: "Belum ada musuh patroli yang bergerak aktif di dalam lorong."
            }, "Jebakan Musuh Berpatroli", "Lorong labirin dijaga oleh monster berduri! Buat musuh bergerak bolak-balik secara otomatis menjaga lorong.",
            "Pada sprite musuh: 'when 🚩 clicked' → 'forever { glide 2 secs to x: 50 y: 0, glide 2 secs to x: -50 y: 0 }'."),

            editor({
              materi: ["Blok Variables: Nyawa (Lives)", "Reset posisi ke titik awal (Spawn Point)", "Pengurangan nyawa saat tertabrak"],
              sukses: "Ada variabel Nyawa bernilai awal 3, berkurang saat tersentuh musuh, dan karakter kembali ke titik awal (go to x: y:), lalu bendera hijau diklik.",
              gagal: "Belum ada variabel nyawa atau belum ada pemindahan kembali ke spawn point saat tertabrak."
            }, "Sistem Nyawa Tiga Hati", "Jika tersenggol monster duri, pemain kehilangan 1 nyawa dan dipindahkan kembali ke pintu masuk labirin!",
            "Saat bendera diklik: 'set [Nyawa] to 3'. Jika touching musuh: 'change [Nyawa] by -1' → 'go to x: [awal] y: [awal]' → 'if <Nyawa < 1> then { say [Kalah!] , stop all }'."),

            editor({
              materi: ["Garis finish labirin", "Kondisi ganda: touching finish DAN punya kunci", "Layar kemenangan (Game Win)"],
              sukses: "Ada pengecekan kondisi ganda touching finish dan status punya kunci untuk memicu kemenangan, lalu bendera hijau diklik.",
              gagal: "Belum ada pengecekan garis finish dengan syarat kunci."
            }, "Garis Finish & Kemenangan Ksatria", "Saat mencapai gerbang finish dengan membawa kunci emas, layar kemenangan gembira akan terpancar!",
            "Pasang: 'if <<touching [Finish]?> and <PunyaKunci = 1>> then { switch backdrop to [Menang], start sound [Victory], stop all }'.")
          ],
          project: proyek({
            jenis: "block",
            tujuan: "Membangun game labirin petualangan lengkap dengan dinding anti-tembus, kunci gerbang, monster patroli, sistem 3 nyawa, dan layar kemenangan.",
            kumpul: ["Selesaikan rute labirin hingga menang", "Screenshot layar kemenangan game labirinmu", "Unggah fotonya di halaman ini"],
            lencana: "🧭 Lencana Maze Explorer"
          }, "Labirin Ksatria Penyelamat", "Ciptakan petualangan labirin teka-teki terbaikmu dengan tata letak lorong cerdas dan jebakan mendebarkan!",
          ["Gambar atau pilih jalur labirin dengan dinding berwarna tegas.", "Program karakter utama agar tidak bisa menembus dinding.", "Taruh kunci emas di sudut yang menantang.", "Tempatkan minimal satu musuh patroli yang bergerak.", "Pasang sistem 3 nyawa dan garis finish kemenangan.", "Uji game sampai berhasil tamat dan kumpulkan screenshot-nya!"],
          ["Karakter tertahan saat menabrak dinding labirin", "Ada kunci yang harus diambil sebelum finish", "Ada monster atau rintangan yang bergerak aktif", "Ada sistem nyawa yang berkurang jika tersenggol", "Ada pesan/layar kemenangan saat berhasil lolos"])
        }
      ]
    },

    // ============================================================
    // TAHAP 3 — MASTER GAME MAKER (Usia 11–12 Tahun)
    // Fokus: Kloning Sprite Dinamis, Multi-Scene Architecture, AI Tracking, Custom Blocks
    // ============================================================
    {
      id: "master", no: 3, emoji: "🏆", nama: "Tahap 3 — Master Game Maker", usia: "11–12 tahun",
      desc: "Kuasai teknik game profesional: kloning sprite tanpa batas, sinyal broadcast multi-adegan, kecerdasan AI musuh, dan custom blocks modular!",
      slogan: "Ciptakan mahakarya game arcade dan pertarungan boss battle tingkat lanjut dengan arsitektur koding profesional!",
      pembelajaran: [
        // ---------- 1. SPACE DEFENDER ARCADE (m1) ----------
        {
          id: "m1", emoji: "🚀", warna: "#10b981", judul: "Space Defender Arcade",
          tagline: "Kloning peluru tanpa batas, hujan meteor acak, rekor High Score!",
          desc: "Tinggalkan batasan sprite tunggal! Bangun game tembak pesawat arcade sejati dengan sistem kloning peluru berkecepatan tinggi, formasi meteor musuh, dan pencatatan skor rekor.",
          topik: ["Kloning Sprite create clone of myself", "Event when I start as a clone", "Penghapusan Klon delete this clone", "Deteksi Tabrakan Antar Klon", "Logika Rekor Skor Tertinggi (High Score)"],
          tasks: [
            editor({
              materi: ["Blok Control: create clone of myself", "Blok Control: when I start as a clone", "Blok Control: delete this clone"],
              sukses: "Ada blok create clone of myself saat tombol spasi ditekan dan ada rangkaian when I start as a clone yang meluncurkan peluru lalu menghapusnya dengan delete this clone, lalu bendera hijau diklik.",
              gagal: "Belum ada pembuatan klon peluru atau rangkaian when I start as a clone belum memiliki delete this clone."
            }, "Tembakan Laser Kloning Cepat", "Pesawat tempur harus bisa menembak beruntun tanpa batas! Gunakan kekuatan kloning sprite untuk menggandakan peluru laser.",
            "Di sprite peluru: 'when [space] key pressed' → 'create clone of myself'. Di rangkaian klon: 'when I start as a clone' → 'go to [Pesawat]' → 'show' → 'repeat until <touching edge> { change y by 15 }' → 'delete this clone'."),

            editor({
              materi: ["Kloning musuh otomatis secara berkala", "Kecepatan dan ukuran bervariasi", "Siklus hidup klon rintangan"],
              sukses: "Ada timer perulangan yang membuat klon meteor/musuh secara terus-menerus dengan posisi x acak, lalu bendera hijau diklik.",
              gagal: "Belum ada pembuatan klon rintangan meteor otomatis yang meluncur turun."
            }, "Hujan Meteor Bergerak Acak", "Luar angkasa dipenuhi badai batu meteor! Gandakan meteor secara otomatis dari atas panggung dengan kecepatan bervariasi.",
            "Di sprite meteor: 'when 🚩 clicked' → 'forever { create clone of myself, wait (pick random 0.8 to 1.5) secs }'. Rangkaian klon: 'when I start as a clone' → 'go to x: (pick random -220 to 220) y: 170' → 'show' → 'repeat until <y position < -160> { change y by -10 }' → 'delete this clone'."),

            editor({
              materi: ["Deteksi tabrakan laser vs meteor", "Penghapusan kedua klon yang bertubrukan", "Efek ledakan visual grafis"],
              sukses: "Klon meteor mendeteksi sentuhan dari peluru laser, memutar suara ledakan, dan menghapus klon peluru serta klon meteor, lalu bendera hijau diklik.",
              gagal: "Belum ada deteksi tabrakan antara klon laser dengan klon meteor musuh."
            }, "Tabrakan Laser Hancurkan Meteor", "Saat tembakan laser mengenai meteor, hancurkan meteor tersebut dengan efek kilau ledakan dan hapus klonnya dari layar!",
            "Di dalam loop klon meteor: 'if <touching [Peluru]?> then { start sound [Explosion], change [Skor] by 10, delete this clone }'."),

            editor({
              materi: ["Variabel High Score (Rekor Tertinggi)", "Perbandingan: if Skor > HighScore then set HighScore to Skor", "Penyimpanan rekor game"],
              sukses: "Ada logika perbandingan skor saat ini dengan rekor high score yang memperbarui nilai rekor tertinggi secara otomatis, lalu bendera hijau diklik.",
              gagal: "Belum ada logika pembaruan variabel High Score saat skor melampaui rekor."
            }, "Papan Rekor High Score", "Tantang pemain untuk memecahkan rekor terbaik! Simpan nilai rekor tertinggi sepanjang masa selama sesi bermain.",
            "Di loop utama skor: 'if <Skor > HighScore> then { set [HighScore] to (Skor) }'. Tampilkan variabel HighScore di sudut atas panggung."),

            editor({
              materi: ["Kategori My Blocks: Make a Block", "Modular code: memisahkan logika ke dalam fungsi tersendiri", "Pemanggilan blok kustom"],
              sukses: "Ada definisi blok kustom baru (define My Block) yang dipanggil di dalam alur program, lalu bendera hijau diklik.",
              gagal: "Belum ada blok kustom (My Blocks) yang didefinisikan dan dipanggil di program."
            }, "Tembakan Super dengan Blok Kustom", "Gunakan fitur profesional 'My Blocks' untuk merapikan kode tembakan super laser 3 arah sekaligus!",
            "Buka My Blocks → Make a Block beri nama 'TembakanSuper'. Di 'define TembakanSuper', buat 3 klon peluru dengan arah berbeda. Panggil blok ini saat pemain menekan tombol X.")
          ],
          project: proyek({
            jenis: "block",
            tujuan: "Membangun game Space Defender Arcade utuh dengan kontrol pesawat halus, kloning peluru laser, hujan klon meteor acak, ledakan skor, dan pencatat rekor High Score.",
            kumpul: ["Mainkan game arcademu hingga mencapai skor tertinggi", "Screenshot panggung game saat pertarungan sengit", "Unggah fotonya di halaman ini"],
            lencana: "🚀 Lencana Master Arcade"
          }, "Space Defender Arcade Finale", "Ciptakan game tembak pesawat luar angkasa dengan nuansa mesin arcade klasik menggunakan seluruh teknik kloning tingkat lanjut!",
          ["Rancang pesawat tempur luar angkasa dengan gerak keyboard halus.", "Terapkan kloning peluru laser saat menekan spasi.", "Buat kloning batu meteor atau armada musuh yang meluncur turun.", "Pasang deteksi kehancuran antar klon dan efek suara.", "Tambahkan variabel skor, nyawa pesawat, dan rekor High Score.", "Screenshot karya master arcademu!"],
          ["Peluru ditembakkan menggunakan kloning sprite", "Musuh/meteor muncul terus-menerus menggunakan kloning acak", "Ada interaksi tabrakan antar klon yang menghancurkan musuh", "Ada papan pencatat rekor High Score", "Menggunakan custom block untuk aksi khusus"])
        },

        // ---------- 2. BOSS BATTLE & MULTI-ADEGAN (m2) ----------
        {
          id: "m2", emoji: "👑", warna: "#e11d48", judul: "Boss Battle & Multi-Adegan",
          tagline: "Broadcast sinyal multi-scene, AI musuh cerdas, dan pertarungan boss!",
          desc: "Puncak keahlian Scratch: atur transisi antar layar (Menu, Intro, Pertarungan, dan Tamat) dengan broadcast sinyal, serta program kecerdasan AI Boss yang mengejar dan meluncurkan serangan tak terduga.",
          topik: ["Arsitektur Multi-Adegan (Scene Management)", "Event Broadcast & When I Receive", "Kecerdasan Buatan (AI) Point Towards", "Health Bar Nyawa Boss", "Adegan Sinematik Kemenangan (Victory Cutscene)"],
          tasks: [
            editor({
              materi: ["Blok Events: broadcast [nama_pesan]", "Blok Events: when I receive [nama_pesan]", "Pergantian layar Menu Utama ke Arena Game"],
              sukses: "Ada pengiriman sinyal broadcast pergantian layar dan penerima sinyal when I receive yang menyembunyikan/menampilkan sprite sesuai adegan, lalu bendera hijau diklik.",
              gagal: "Belum ada arsitektur broadcast sinyal antar layar Menu dan Arena Bermain."
            }, "Transisi Layar Menu ke Arena", "Game profesional punya alur layar rapi: Layar Menu Utama → Tombol Mulai diklik → Layar Pertarungan Boss terbuka!",
            "Di tombol Mulai: 'when this sprite clicked' → 'broadcast [MulaiMain]' → 'hide'. Pada karakter dan latar: 'when I receive [MulaiMain]' → 'switch backdrop to [ArenaBoss]' → 'show'."),

            editor({
              materi: ["Kecerdasan buatan sprite: point towards", "Sensor jarak: distance to", "Pergerakan mengejar posisi pemain"],
              sukses: "Ada sprite Boss atau musuh yang memutar arah menghadap karakter pemain dengan point towards dan melangkah mengejarnya di dalam loop, lalu bendera hijau diklik.",
              gagal: "Belum ada blok point towards atau Boss belum bergerak mengejar koordinat pemain."
            }, "AI Boss Mengejar Pemain", "Ciptakan musuh pintar yang tidak bergerak buta! Boss akan selalu memutar badannya dan mengejar ke mana pun pemain lari.",
            "Pada sprite Boss: 'when I receive [MulaiMain]' → 'forever { point towards [Pemain], move 3 steps, wait 0.05 secs }'."),

            editor({
              materi: ["Variasi pola serang: pick random pola 1 sampai 3", "Pola 1: Menyeruduk cepat", "Pola 2: Menembakkan rudal", "Pola 3: Teleportasi"],
              sukses: "Boss memiliki minimal 2 pola serang berbeda yang dipilih secara acak atau berdasarkan timer di dalam loop pertarungan, lalu bendera hijau diklik.",
              gagal: "Belum ada variasi pola serangan Boss yang berbeda."
            }, "Tiga Pola Serangan Mematikan", "Boss yang hebat tidak monoton! Program Boss agar bisa memilih antara menerjang cepat, menembakkan api, atau berpindah tempat mendadak.",
            "Di loop serang: 'set [PolaSerang] to (pick random 1 to 2)'. Jika PolaSerang = 1: seruduk cepat ke depan. Jika PolaSerang = 2: broadcast sinyal tembakan misil api."),

            editor({
              materi: ["Variabel Boss_HP (Darah Boss)", "Pengurangan nyawa saat terkena tebasan/serangan", "Deteksi kekalahan Boss: Boss_HP <= 0"],
              sukses: "Ada variabel Boss_HP yang berkurang saat terkena serangan pemain dan memicu sinyal kekalahan saat darahnya habis, lalu bendera hijau diklik.",
              gagal: "Belum ada sistem variabel Boss_HP atau pengurangan darah saat diserang."
            }, "Health Bar Nyawa Sang Raja Monster", "Beri Boss 50 nyawa! Setiap kali pemain berhasil melancarkan serangan balasan, darah Boss akan berkurang hingga ia tumbang.",
            "Saat arena dibuka: 'set [Boss_HP] to 50'. Saat touching senjata pemain: 'change [Boss_HP] by -5' → 'if <Boss_HP <= 0> then { broadcast [BossKalah], hide }'."),

            editor({
              materi: ["Adegan penutup sinematik (Victory Cutscene)", "Broadcast sinyal Tamat", "Kredit penutup pembuat game"],
              sukses: "Ada penerima sinyal BossKalah yang mengubah panggung ke latar kemenangan dan menampilkan dialog penutup serta ucapan selamat, lalu bendera hijau diklik.",
              gagal: "Belum ada adegan kemenangan sinematik saat Boss berhasil dikalahkan."
            }, "Adegan Kemenangan Sang Juara", "Ketika Boss roboh, hentikan seluruh serangan, ganti musik ke alunan megah, dan tampilkan piala kejuaraan dengan namamu sebagai kreatornya!",
            "Pasang: 'when I receive [BossKalah]' → 'stop other scripts in sprite' → 'switch backdrop to [PanggungJuara]' → 'say [Selamat! Kamu telah menaklukkan Boss Terkuat!] for 4 secs'."),
          ],
          project: proyek({
            jenis: "block",
            tujuan: "Membangun game Epic Boss Battle lengkap dengan Layar Menu Interaktif, AI Boss pelacak pemain, 2 pola serangan, Health Bar Darah Boss, dan Cutscene Kemenangan Akhir.",
            kumpul: ["Kalahkan Boss hingga layar kemenangan terbuka", "Screenshot momen dramatis kemenanganmu", "Unggah fotonya di halaman ini"],
            lencana: "🏆 Lencana Master Game Architect"
          }, "Epic Boss Battle Masterpiece", "Bangun karya terhebatmu di Scratch: pertarungan boss multi-fase yang menantang dan memukau seperti game profesional komersial!",
          ["Buat Layar Judul/Menu dengan tombol Mulai yang mengirim sinyal broadcast.", "Desain sprite Boss perkasa dengan kostum ekspresif.", "Terapkan kecerdasan buatan point towards agar Boss mengejar pemain.", "Buat variabel darah Boss_HP dan darah pemain.", "Program minimal 2 jenis serangan Boss yang berbahaya.", "Ciptakan layar penutup sinematik saat Boss berhasil ditaklukkan!", "Kumpulkan screenshot karyamu."],
          ["Game memiliki alur menu awal hingga arena pertarungan", "Boss memiliki AI pelacak posisi pemain", "Ada bar/variabel darah Boss yang berkurang", "Ada minimal 2 variasi pola serangan Boss", "Ada layar kemenangan sinematik penutup"])
        }
      ]
    }
  ]
};

})();
