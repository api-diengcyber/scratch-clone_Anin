// ============================================================
// TUTORIAL LIBRARY MODAL (ALA SCRATCH 3.0 - RUANG KKA GREEN)
// ============================================================

(function initTutorialLibrary() {
  const TUTORIAL_GROUPS = [
    {
      id: "getting-started",
      label: "Getting Started",
      items: [
        {
          id: "getting-started",
          title: "Getting Started",
          cats: ["animation", "art", "music", "games", "stories"],
          bg: "#38bdf8",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#38bdf8"/>
            <polygon points="0,180 65,65 135,180" fill="#2dd4bf"/>
            <polygon points="48,95 65,65 82,95 72,88 65,96 58,88" fill="#ffffff"/>
            <polygon points="150,180 230,50 320,180" fill="#0ea5e9"/>
            <polygon points="207,88 230,50 253,88 240,80 230,90 220,80" fill="#ffffff"/>
            <path d="M0 155 Q90 120 185 155 T320 140 L320 180 L0 180 Z" fill="#10b981"/>
            <circle cx="65" cy="52" r="8" fill="#fbbf24"/>
            <line x1="80" y1="62" x2="80" y2="42" stroke="#0f172a" stroke-width="2"/>
            <polygon points="80,42 96,47 80,52" fill="#22c55e"/>
            <ellipse cx="145" cy="145" rx="22" ry="15" fill="#c084fc"/>
            <circle cx="155" cy="130" r="10" fill="#c084fc"/>
            <circle cx="220" cy="115" r="14" fill="#334155"/>
            <polygon points="232,112 252,116 232,121" fill="#f97316"/>
          </svg>`,
          steps: [
            { title: "1. Seret Blok Gerakan", desc: 'Tarik blok biru <strong>"move 10 steps"</strong> dari palet blok ke area kerja.', block: "move 10 steps", cat: "motion" },
            { title: "2. Tambahkan Suara", desc: 'Buka kategori <strong>Suara</strong>, pasang blok <strong>"play sound Meow"</strong> di bawah blok gerak.', block: "play sound Meow", cat: "sound" },
            { title: "3. Mulai dengan Bendera Hijau", desc: 'Buka kategori <strong>Kejadian</strong>, lalu pasang <strong>"when 🟢 clicked"</strong> di paling atas!', block: "when 🟢 clicked", cat: "events", hat: true },
            { title: "4. Ubah Efek Warna", desc: 'Tambahkan blok <strong>"change color effect by 25"</strong> agar sprite berubah warna!', block: "change color effect by 25", cat: "looks" },
            { title: "5. Jalankan Proyek!", desc: 'Klik tombol <strong>Bendera Hijau 🟢</strong> di atas panggung untuk melihat hasilnya!', block: "🎉 Berhasil!", cat: "events" }
          ]
        },
        {
          id: "add-a-sprite",
          title: "Add a Sprite",
          cats: ["art", "stories"],
          bg: "#c084fc",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#c084fc"/>
            <rect y="140" width="320" height="40" fill="#a855f7"/>
            <path d="M55 145 Q45 75 70 65 Q85 60 88 78 Q72 80 78 145 Z" fill="#14b8a6"/>
            <ellipse cx="145" cy="105" rx="16" ry="26" fill="#fbbf24"/>
            <circle cx="145" cy="68" r="13" fill="#fde68a"/>
            <ellipse cx="205" cy="105" rx="26" ry="36" fill="#92400e"/>
            <circle cx="205" cy="62" r="20" fill="#92400e"/>
            <ellipse cx="205" cy="68" rx="9" ry="7" fill="#fde68a"/>
            <polygon points="250,140 272,95 292,140" fill="#ea580c"/>
            <circle cx="272" cy="95" r="12" fill="#ea580c"/>
          </svg>`,
          steps: [
            { title: "1. Klik Tambah Sprite", desc: 'Klik tombol bulat hijau bergambar kucing <strong>(+ Sprite)</strong> di pojok kanan bawah.', block: "Pilih Sprite Baru", cat: "looks" },
            { title: "2. Pilih Karakter Favorit", desc: 'Pilih sprite seperti Beruang, Kelelawar, atau Dino dari pustaka.', block: "Sprite ditambahkan!", cat: "looks" },
            { title: "3. Atur Posisi Sprite", desc: 'Seret sprite langsung di panggung atau ubah nilai <strong>X</strong> dan <strong>Y</strong>.', block: "go to x: 0 y: 0", cat: "motion" }
          ]
        },
        {
          id: "add-a-backdrop",
          title: "Add a Backdrop",
          cats: ["art", "stories"],
          bg: "#34d399",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#5eead4"/>
            <rect y="120" width="320" height="60" fill="#10b981"/>
            <polygon points="205,130 235,68 265,68 295,130" fill="#ca8a04"/>
            <polygon points="235,68 245,82 255,70 265,68" fill="#f97316"/>
            <ellipse cx="120" cy="112" rx="34" ry="26" fill="#ef4444"/>
            <circle cx="145" cy="92" r="18" fill="#ef4444"/>
            <polygon points="135,76 142,64 148,76" fill="#fde047"/>
            <circle cx="152" cy="88" r="6" fill="#ffffff"/>
            <circle cx="154" cy="88" r="2.5" fill="#0f172a"/>
          </svg>`,
          steps: [
            { title: "1. Klik Tambah Backdrop", desc: 'Klik tombol hijau bergambar pemandangan <strong>(+ Backdrop)</strong> di pojok kanan bawah.', block: "Pilih Latar Belakang", cat: "looks" },
            { title: "2. Ganti Latar via Kode", desc: 'Gunakan blok Tampilan <strong>"switch backdrop to"</strong> agar latar berubah otomatis!', block: "switch backdrop to ...", cat: "looks" },
            { title: "3. Uji Perubahan Latar", desc: 'Klik Bendera Hijau untuk melihat pergantian panggung cerita kamu.', block: "when 🟢 clicked", cat: "events", hat: true }
          ]
        },
        {
          id: "animate-a-sprite",
          title: "Animate a Sprite",
          cats: ["animation"],
          bg: "#60a5fa",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="159" height="180" fill="#60a5fa"/>
            <rect x="161" width="159" height="180" fill="#3b82f6"/>
            <rect y="128" width="320" height="52" fill="#16a34a"/>
            <circle cx="70" cy="68" r="14" fill="#fbbf24"/>
            <rect x="60" y="82" width="22" height="32" rx="6" fill="#14b8a6"/>
            <circle cx="105" cy="135" r="12" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
            <circle cx="230" cy="68" r="14" fill="#fbbf24"/>
            <rect x="220" y="82" width="22" height="32" rx="6" fill="#14b8a6"/>
            <circle cx="278" cy="48" r="12" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
          </svg>`,
          steps: [
            { title: "1. Ganti Kostum Berikutnya", desc: 'Gunakan blok Tampilan <strong>"next costume"</strong> untuk mengganti pose sprite.', block: "next costume", cat: "looks" },
            { title: "2. Beri Jeda Waktu", desc: 'Tambahkan blok Kontrol <strong>"wait 0.3 seconds"</strong> agar animasi terlihat jelas.', block: "wait 0.3 seconds", cat: "control" },
            { title: "3. Ulangi Selamanya", desc: 'Bungkus keduanya di dalam blok <strong>"forever"</strong> dan mulai dengan Bendera Hijau!', block: "forever", cat: "control" }
          ]
        }
      ]
    },
    {
      id: "basics",
      label: "Basics",
      items: [
        {
          id: "use-arrow-keys",
          title: "Use Arrow Keys",
          cats: ["games", "animation"],
          bg: "#38bdf8",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#38bdf8"/>
            <ellipse cx="165" cy="82" rx="34" ry="22" fill="#f97316" stroke="#0f172a" stroke-width="2"/>
            <circle cx="195" cy="70" r="22" fill="#f97316" stroke="#0f172a" stroke-width="2"/>
            <ellipse cx="198" cy="74" rx="14" ry="10" fill="#ffffff"/>
            <rect x="44" y="112" width="24" height="20" rx="4" fill="#0284c7"/>
            <rect x="16" y="136" width="24" height="20" rx="4" fill="#0284c7"/>
            <rect x="44" y="136" width="24" height="20" rx="4" fill="#0284c7"/>
            <rect x="72" y="136" width="24" height="20" rx="4" fill="#0284c7"/>
            <text x="56" y="126" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">↑</text>
            <text x="28" y="150" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">←</text>
            <text x="56" y="150" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">↓</text>
            <text x="84" y="150" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">→</text>
          </svg>`,
          steps: [
            { title: "1. Deteksi Tombol Panah", desc: 'Ambil blok Kejadian <strong>"when right arrow key pressed"</strong>.', block: "when [right arrow] key pressed", cat: "events", hat: true },
            { title: "2. Gerakkan ke Kanan", desc: 'Pasang blok Gerakan <strong>"change x by 10"</strong> di bawahnya.', block: "change x by 10", cat: "motion" },
            { title: "3. Tambahkan Panah Lain", desc: 'Ulangi untuk panah kiri (x: -10), atas (y: 10), dan bawah (y: -10)!', block: "change y by 10", cat: "motion" }
          ]
        },
        {
          id: "change-size",
          title: "Change Size",
          cats: ["animation", "art"],
          bg: "#22c55e",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#4ade80"/>
            <circle cx="95" cy="52" r="20" fill="#1e293b"/>
            <rect x="72" y="75" width="46" height="65" rx="10" fill="#db2777"/>
            <circle cx="52" cy="132" r="22" fill="#f97316"/>
            <circle cx="262" cy="68" r="10" fill="#1e293b"/>
            <rect x="252" y="80" width="20" height="32" rx="5" fill="#9333ea"/>
          </svg>`,
          steps: [
            { title: "1. Perbesar Sprite", desc: 'Gunakan blok Tampilan <strong>"change size by 10"</strong> untuk memperbesar ukuran.', block: "change size by 10", cat: "looks" },
            { title: "2. Perkecil Sprite", desc: 'Gunakan nilai negatif <strong>"change size by -10"</strong> untuk mengecilkan kembali.', block: "change size by -10", cat: "looks" },
            { title: "3. Reset Ukuran Awal", desc: 'Gunakan <strong>"set size to 100 %"</strong> saat Bendera Hijau diklik.', block: "set size to 100 %", cat: "looks" }
          ]
        },
        {
          id: "glide-around",
          title: "Glide Around",
          cats: ["animation", "stories"],
          bg: "#7c3aed",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#8b5cf6"/>
            <polygon points="85,115 160,60 235,115 160,95" fill="#94a3b8"/>
            <ellipse cx="160" cy="95" rx="22" ry="28" fill="#64748b"/>
            <circle cx="152" cy="85" r="4" fill="#0f172a"/>
            <circle cx="168" cy="85" r="4" fill="#0f172a"/>
            <ellipse cx="160" cy="94" rx="6" ry="4" fill="#f43f5e"/>
          </svg>`,
          steps: [
            { title: "1. Meluncur Acak", desc: 'Ambil blok Gerakan <strong>"glide 1 secs to random position"</strong>.', block: "glide 1 secs to random position", cat: "motion" },
            { title: "2. Ulangi Terus-Menerus", desc: 'Masukkan ke dalam blok <strong>"forever"</strong> agar sprite terus terbang mengelilingi layar.', block: "forever", cat: "control" }
          ]
        },
        {
          id: "make-it-spin",
          title: "Make It Spin",
          cats: ["animation", "art"],
          bg: "#a855f7",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#a855f7"/>
            <circle cx="185" cy="85" r="56" fill="#fde68a"/>
            <circle cx="185" cy="85" r="48" fill="#f43f5e"/>
            <circle cx="185" cy="85" r="18" fill="#a855f7"/>
            <rect x="160" y="55" width="10" height="4" rx="2" fill="#fde047" transform="rotate(25 160 55)"/>
            <rect x="205" y="65" width="10" height="4" rx="2" fill="#38bdf8" transform="rotate(-20 205 65)"/>
            <rect x="195" y="110" width="10" height="4" rx="2" fill="#4ade80" transform="rotate(40 195 110)"/>
          </svg>`,
          steps: [
            { title: "1. Putar Sprite", desc: 'Seret blok <strong>"turn ↻ 15 degrees"</strong> ke area kerja.', block: "turn ↻ 15 degrees", cat: "motion" },
            { title: "2. Putar Terus", desc: 'Pasang di dalam blok <strong>"forever"</strong> dan jalankan dengan Bendera Hijau!', block: "forever", cat: "control" }
          ]
        },
        {
          id: "record-a-sound",
          title: "Record a Sound",
          cats: ["music", "stories"],
          bg: "#f59e0b",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#fbbf24"/>
            <path d="M0 90 Q40 40 80 90 T160 90 T240 90 T320 90" fill="none" stroke="#c026d3" stroke-width="5"/>
            <g transform="rotate(-25 160 95)">
              <rect x="105" y="88" width="75" height="16" rx="6" fill="#38bdf8" stroke="#0f172a" stroke-width="2"/>
              <circle cx="192" cy="96" r="22" fill="#cbd5e1" stroke="#0f172a" stroke-width="2"/>
            </g>
          </svg>`,
          steps: [
            { title: "1. Buka Tab Suara", desc: 'Klik tab <strong>Suara</strong> di kiri atas untuk melihat daftar efek audio.', block: "Buka Tab Suara", cat: "sound" },
            { title: "2. Rekam atau Pilih Suara", desc: 'Klik tombol mikrofon/suara di kiri bawah untuk merekam suara atau memilih dari pustaka.', block: "Rekam Suara Baru", cat: "sound" },
            { title: "3. Mainkan via Kode", desc: 'Gunakan blok <strong>"play sound ... until done"</strong> di tab Kode.', block: "play sound until done", cat: "sound" }
          ]
        },
        {
          id: "hide-and-show",
          title: "Hide and Show",
          cats: ["games", "stories"],
          bg: "#7dd3fc",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#93c5fd"/>
            <ellipse cx="95" cy="115" rx="42" ry="38" fill="#ffffff"/>
            <polygon points="88,75 102,42 114,75" fill="#fbbf24"/>
            <ellipse cx="220" cy="105" rx="34" ry="30" fill="#3b82f6" opacity="0.55"/>
            <circle cx="210" cy="52" r="4" fill="#1d4ed8"/>
            <circle cx="235" cy="42" r="3" fill="#1d4ed8"/>
          </svg>`,
          steps: [
            { title: "1. Sembunyikan Sprite", desc: 'Gunakan blok Tampilan <strong>"hide"</strong> agar sprite menghilang sejenak.', block: "hide", cat: "looks" },
            { title: "2. Tunggu 1 Detik", desc: 'Tambahkan blok <strong>"wait 1 seconds"</strong>.', block: "wait 1 seconds", cat: "control" },
            { title: "3. Munculkan Kembali", desc: 'Tambahkan blok <strong>"show"</strong> di bawahnya!', block: "show", cat: "looks" }
          ]
        }
      ]
    },
    {
      id: "intermediate",
      label: "Intermediate",
      items: [
        {
          id: "add-effects",
          title: "Add Effects",
          cats: ["art", "animation"],
          bg: "#f97316",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#ea580c"/>
            <ellipse cx="185" cy="115" rx="45" ry="52" fill="#67e8f9"/>
            <circle cx="170" cy="95" r="6" fill="#0f172a"/>
            <circle cx="200" cy="95" r="6" fill="#0f172a"/>
            <path d="M168 115 Q185 135 202 115 Z" fill="#0f172a"/>
            <ellipse cx="65" cy="105" rx="28" ry="18" fill="#fde047" transform="rotate(-15 65 105)"/>
            <ellipse cx="95" cy="48" rx="26" ry="16" fill="#fde047" transform="rotate(15 95 48)"/>
          </svg>`,
          steps: [
            { title: "1. Gunakan Efek Grafis", desc: 'Seret blok <strong>"change color effect by 25"</strong> dari kategori Tampilan.', block: "change [color] effect by 25", cat: "looks" },
            { title: "2. Coba Efek Lain", desc: 'Ubah dropdown menjadi <strong>whirl</strong>, <strong>pixelate</strong>, atau <strong>ghost</strong>!', block: "set [ghost] effect to 50", cat: "looks" }
          ]
        },
        {
          id: "make-it-fly",
          title: "Make it Fly",
          cats: ["games", "animation"],
          bg: "#60a5fa",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#60a5fa"/>
            <rect x="25" y="105" width="42" height="75" fill="#cbd5e1"/>
            <rect x="240" y="90" width="48" height="90" fill="#94a3b8"/>
            <ellipse cx="135" cy="82" rx="32" ry="20" fill="#f97316" stroke="#0f172a" stroke-width="2"/>
            <circle cx="165" cy="68" r="20" fill="#f97316" stroke="#0f172a" stroke-width="2"/>
            <ellipse cx="265" cy="60" rx="22" ry="14" fill="#fde047"/>
          </svg>`,
          steps: [
            { title: "1. Terbang Naik Turun", desc: 'Pasang blok <strong>"when up arrow key pressed"</strong> lalu <strong>"change y by 10"</strong>.', block: "change y by 10", cat: "motion" },
            { title: "2. Gerakkan Latar Gedung", desc: 'Tambahkan sprite bangunan yang bergerak ke kiri (<strong>change x by -5</strong>) terus-menerus!', block: "change x by -5", cat: "motion" }
          ]
        },
        {
          id: "make-music",
          title: "Make Music",
          cats: ["music"],
          bg: "#ea580c",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#ea580c"/>
            <g transform="rotate(-18 160 95)">
              <polygon points="45,105 110,60 140,120 65,135" fill="#6d28d9" stroke="#0f172a" stroke-width="2"/>
              <rect x="130" y="84" width="130" height="14" fill="#78350f" stroke="#0f172a" stroke-width="2"/>
              <polygon points="258,76 285,72 285,104 258,100" fill="#6d28d9" stroke="#0f172a" stroke-width="2"/>
            </g>
          </svg>`,
          steps: [
            { title: "1. Aktifkan Ekstensi Music", desc: 'Klik tombol <strong>+ Tambah Ekstensi</strong> di pojok kiri bawah, lalu pilih <strong>Music</strong>.', block: "Ekstensi Music", cat: "pen" },
            { title: "2. Mainkan Nada & Drum", desc: 'Gunakan blok <strong>"play note 60 for 0.25 beats"</strong> atau <strong>"play drum"</strong>!', block: "play note 60 for 0.25 beats", cat: "pen" }
          ]
        },
        {
          id: "video-sensing",
          title: "Video Sensing",
          cats: ["games", "animation"],
          bg: "#c026d3",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#d946ef"/>
            <path d="M90 120 Q135 55 175 85 Q205 105 185 135 Z" fill="#84cc16"/>
            <polygon points="105,82 145,35 160,72" fill="#a3e635"/>
            <polygon points="195,88 235,80 218,98" fill="#f97316"/>
            <circle cx="222" cy="118" r="24" fill="#3b82f6"/>
          </svg>`,
          steps: [
            { title: "1. Tambah Ekstensi Video Sensing", desc: 'Buka menu <strong>Ekstensi (+)</strong> di kiri bawah lalu pilih <strong>Video Sensing</strong>.', block: "turn video [on]", cat: "pen" },
            { title: "2. Deteksi Gerakan", desc: 'Gunakan blok hat <strong>"when video motion > 10"</strong> untuk memicu aksi sprite!', block: "when video motion > 10", cat: "pen", hat: true }
          ]
        },
        {
          id: "face-sensing",
          title: "Face Sensing",
          cats: ["games", "animation"],
          bg: "#10b981",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#10b981"/>
            <circle cx="200" cy="110" r="45" fill="#fb923c"/>
            <path d="M165 65 Q200 25 245 65 Z" fill="#facc15"/>
            <rect x="160" y="95" width="32" height="22" rx="4" fill="none" stroke="#f43f5e" stroke-width="4"/>
            <rect x="208" y="95" width="32" height="22" rx="4" fill="none" stroke="#f43f5e" stroke-width="4"/>
            <circle cx="80" cy="85" r="28" fill="none" stroke="#a7f3d0" stroke-width="4"/>
            <circle cx="70" cy="80" r="3" fill="#a7f3d0"/>
            <circle cx="90" cy="80" r="3" fill="#a7f3d0"/>
            <path d="M68 92 Q80 104 92 92" fill="none" stroke="#a7f3d0" stroke-width="4" stroke-linecap="round"/>
          </svg>`,
          steps: [
            { title: "1. Tambah Ekstensi Face Sensing", desc: 'Klik tombol <strong>Ekstensi (+)</strong> lalu pilih <strong>Face Sensing</strong>.', block: "Ekstensi Face Sensing", cat: "pen" },
            { title: "2. Ikuti Bagian Wajah", desc: 'Gunakan blok <strong>"go to nose"</strong> agar topi/kacamata sprite menempel ke wajah!', block: "go to [nose]", cat: "pen" }
          ]
        },
        {
          id: "talking-tales",
          title: "Talking Tales",
          cats: ["stories"],
          bg: "#c084fc",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#c084fc"/>
            <circle cx="240" cy="75" r="34" fill="#92400e"/>
            <rect x="208" y="110" width="64" height="70" rx="14" fill="#6d28d9"/>
            <ellipse cx="140" cy="60" rx="34" ry="20" fill="#ffffff"/>
            <ellipse cx="180" cy="85" rx="28" ry="16" fill="#ffffff"/>
            <path d="M55 180 L55 100 Q95 95 95 140 L95 180 Z" fill="#65a30d"/>
          </svg>`,
          steps: [
            { title: "1. Aktifkan Text to Speech", desc: 'Tambahkan ekstensi <strong>Text to Speech</strong> dari daftar ekstensi.', block: "set voice to [alto]", cat: "pen" },
            { title: "2. Buat Karakter Berbicara", desc: 'Pasang blok <strong>"speak hello"</strong> agar karakter mengeluarkan suara!', block: "speak [Halo teman-teman!]", cat: "pen" }
          ]
        }
      ]
    },
    {
      id: "prompts",
      label: "Prompts",
      items: [
        {
          id: "animate-a-name",
          title: "Animate a Name",
          cats: ["animation", "art"],
          bg: "#10b981",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#10b981"/>
            <text x="58" y="115" fill="#7c3aed" stroke="#fff" stroke-width="3" font-size="62" font-weight="900">A</text>
            <text x="115" y="112" fill="#3b82f6" stroke="#fff" stroke-width="3" font-size="62" font-weight="900">N</text>
            <text x="172" y="118" fill="#f59e0b" stroke="#fff" stroke-width="3" font-size="68" font-weight="900">Y</text>
            <text x="228" y="115" fill="#14b8a6" stroke="#fff" stroke-width="3" font-size="62" font-weight="900">A</text>
          </svg>`,
          steps: [
            { title: "1. Pilih atau Gambar Huruf", desc: 'Tambahkan sprite huruf nama kamu atau gambar huruf di tab <strong>Kostum</strong>.', block: "when this sprite clicked", cat: "events", hat: true },
            { title: "2. Beri Animasi Unik", desc: 'Buat setiap huruf berputar, berubah warna, atau membesar saat diklik!', block: "change color effect by 25", cat: "looks" }
          ]
        },
        {
          id: "animate-a-character",
          title: "Animate A Character",
          cats: ["animation", "stories"],
          bg: "#0284c7",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#0ea5e9"/>
            <circle cx="275" cy="120" r="85" fill="#22c55e"/>
            <path d="M95 110 Q150 55 205 115 Z" fill="#facc15"/>
            <polygon points="118,62 132,32 145,62" fill="#2563eb"/>
            <polygon points="245,55 250,68 263,68 252,76 256,88 245,80 234,88 238,76 227,68 240,68" fill="#facc15"/>
          </svg>`,
          steps: [
            { title: "1. Buat Karakter Bergerak", desc: 'Gabungkan blok <strong>"next costume"</strong> dan <strong>"move 10 steps"</strong>.', block: "move 10 steps", cat: "motion" },
            { title: "2. Tambahkan Dialog", desc: 'Tambahkan blok <strong>"say Halo! for 2 seconds"</strong> agar karakter lebih hidup.', block: "say Halo! for 2 seconds", cat: "looks" }
          ]
        },
        {
          id: "create-a-story",
          title: "Create A Story",
          cats: ["stories"],
          bg: "#7c3aed",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#8b5cf6"/>
            <polygon points="55,75 82,12 108,75" fill="#1d4ed8"/>
            <circle cx="82" cy="88" r="22" fill="#fde68a"/>
            <polygon points="225,75 245,25 265,75" fill="#1e293b"/>
            <circle cx="245" cy="88" r="18" fill="#fde68a"/>
          </svg>`,
          steps: [
            { title: "1. Mulai Percakapan", desc: 'Gunakan blok <strong>"say ... for 2 seconds"</strong> secara bergantian.', block: "say Selamat datang! for 2 secs", cat: "looks" },
            { title: "2. Ganti Latar Adegan", desc: 'Gunakan blok <strong>"switch backdrop to"</strong> dan <strong>"broadcast"</strong> untuk berpindah adegan.', block: "broadcast [adegan2]", cat: "events" }
          ]
        },
        {
          id: "animations-that-talk",
          title: "Create Animations That Talk",
          cats: ["animation", "stories", "music"],
          bg: "#d946ef",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#d946ef"/>
            <circle cx="75" cy="65" r="26" fill="#fb923c"/>
            <rect x="42" y="95" width="66" height="85" rx="14" fill="#ea580c"/>
            <rect x="215" y="75" width="62" height="54" rx="10" fill="#60a5fa" stroke="#0f172a" stroke-width="2"/>
            <text x="155" y="70" fill="#facc15" font-size="22" font-weight="900">HELLO!</text>
          </svg>`,
          steps: [
            { title: "1. Gunakan Text to Speech", desc: 'Tambahkan ekstensi <strong>Text to Speech</strong> agar karakter bisa berbicara.', block: "speak [Hello!]", cat: "pen" },
            { title: "2. Sinkronkan Gerakan", desc: 'Ubah kostum sprite tepat sebelum dan sesudah blok <strong>"speak"</strong>.', block: "switch costume to [costume2]", cat: "looks" }
          ]
        },
        {
          id: "imagine-a-world",
          title: "Imagine a World",
          cats: ["stories", "art"],
          bg: "#6366f1",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#6366f1"/>
            <circle cx="165" cy="88" r="54" fill="#3b82f6"/>
            <path d="M135 60 Q165 45 185 80 Q155 110 130 95 Z" fill="#22c55e"/>
            <ellipse cx="245" cy="128" rx="16" ry="22" fill="#facc15" transform="rotate(-25 245 128)"/>
            <ellipse cx="268" cy="128" rx="16" ry="22" fill="#2dd4bf" transform="rotate(25 268 128)"/>
          </svg>`,
          steps: [
            { title: "1. Bayangkan Dunia Impian", desc: 'Pilih latar belakang unik atau gambar sendiri di editor kostum.', block: "switch backdrop to ...", cat: "looks" },
            { title: "2. Buat Objek Melayang", desc: 'Tambahkan animasi <strong>"glide"</strong> dan efek suara ajaib!', block: "glide 2 secs to random position", cat: "motion" }
          ]
        },
        {
          id: "pong-game",
          title: "Pong Game",
          cats: ["games"],
          bg: "#3b82f6",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#2563eb"/>
            <rect x="40" y="30" width="240" height="110" fill="none" stroke="#60a5fa" stroke-width="2"/>
            <rect x="65" y="142" width="64" height="12" rx="4" fill="#22c55e"/>
            <path d="M97 140 Q155 45 215 62" fill="none" stroke="#f43f5e" stroke-width="3" stroke-dasharray="6,6"/>
            <circle cx="222" cy="60" r="18" fill="#fbbf24"/>
          </svg>`,
          steps: [
            { title: "1. Pantulkan Bola", desc: 'Pada sprite Bola, pasang <strong>"move 10 steps"</strong> dan <strong>"if on edge, bounce"</strong>.', block: "if on edge, bounce", cat: "motion" },
            { title: "2. Gerakkan Papan Pemukul", desc: 'Pada sprite Papan, gunakan <strong>"set x to (mouse x)"</strong> di dalam forever.', block: "set x to (mouse x)", cat: "motion" },
            { title: "3. Cek Sentuhan & Skor", desc: 'Jika menyentuh papan, putar arah bola dan tambah variabel <strong>Score</strong>!', block: "change [Score] by 1", cat: "variables" }
          ]
        },
        {
          id: "clicker-game",
          title: "Make a Clicker Game",
          cats: ["games"],
          bg: "#d946ef",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#c026d3"/>
            <ellipse cx="120" cy="90" rx="42" ry="52" fill="#facc15"/>
            <ellipse cx="235" cy="70" rx="26" ry="34" fill="#0ea5e9"/>
            <polygon points="155,112 155,138 163,131 169,143 174,140 168,128 178,128" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
          </svg>`,
          steps: [
            { title: "1. Buat Variabel Skor", desc: 'Buka kategori <strong>Variabel</strong>, buat variabel baru bernama <strong>Skor</strong>.', block: "set [Skor] to 0", cat: "variables" },
            { title: "2. Tambah Skor Saat Diklik", desc: 'Pasang <strong>"when this sprite clicked"</strong> lalu <strong>"change Skor by 1"</strong>.', block: "change [Skor] by 1", cat: "variables" },
            { title: "3. Pindah Posisi Acak", desc: 'Tambahkan <strong>"go to random position"</strong> agar lebih menantang!', block: "go to random position", cat: "motion" }
          ]
        },
        {
          id: "chase-game",
          title: "Make a Chase Game",
          cats: ["games"],
          bg: "#0284c7",
          svg: `<svg viewBox="0 0 320 180" width="100%" height="100%">
            <rect width="320" height="180" fill="#0ea5e9"/>
            <polygon points="150,25 156,40 172,40 159,50 164,65 150,55 136,65 141,50 128,40 144,40" fill="#facc15"/>
            <circle cx="195" cy="82" r="24" fill="#ea580c"/>
            <path d="M175 98 Q155 125 145 145 M190 102 Q185 135 178 152 M205 102 Q215 132 225 148" stroke="#ea580c" stroke-width="8" stroke-linecap="round"/>
            <rect x="44" y="112" width="24" height="20" rx="4" fill="#0369a1"/>
            <rect x="16" y="136" width="24" height="20" rx="4" fill="#0369a1"/>
            <rect x="44" y="136" width="24" height="20" rx="4" fill="#0369a1"/>
            <rect x="72" y="136" width="24" height="20" rx="4" fill="#0369a1"/>
          </svg>`,
          steps: [
            { title: "1. Gerakkan Pemburu", desc: 'Gunakan tombol panah untuk menggerakkan karakter utama.', block: "when [right arrow] key pressed", cat: "events", hat: true },
            { title: "2. Buat Target Menghindar", desc: 'Gunakan blok <strong>"glide 1 secs to random position"</strong> di dalam forever.', block: "glide 1 secs to random position", cat: "motion" },
            { title: "3. Deteksi Tangkap", desc: 'Gunakan blok <strong>"if touching Bintang then"</strong> untuk menambah poin!', block: "if <touching Bintang?> then", cat: "control" }
          ]
        },
        {
          id: "code-cartoon",
          title: "Buat Kartun dengan Kode",
          cats: ["animation", "stories"],
          bg: "#22c55e",
          starter: true,
          img: "https://cdn.jsdelivr.net/gh/scratchfoundation/scratch-gui@develop/src/lib/libraries/decks/thumbnails/code-a-cartoon.jpg",
          steps: [
            { title: "1. Ucapkan Sesuatu Saat Bendera Diklik", desc: 'Tambahkan blok <strong>"when green flag clicked"</strong> dan <strong>"say Hello! for 2 seconds"</strong>.', block: "say [Hello friends!] for (2) secs", cat: "looks" },
            { title: "2. Animasikan Karakter Saat Diklik", desc: 'Gunakan blok <strong>"when this sprite clicked"</strong> agar karakter bereaksi saat diklik.', block: "when this sprite clicked", cat: "events", hat: true },
            { title: "3. Pilih Karakter Lain", desc: "Klik ikon karakter lain di daftar Sprite (misal JP, Kelsey, atau Kit).", block: "switch costume to [costume2]", cat: "looks" },
            { title: "4. Gunakan Tanda Minus untuk Mengecil", desc: 'Masukkan angka negatif pada <strong>"change size by -10"</strong> agar karakter mengecil.', block: "change size by (-10)", cat: "looks" },
            { title: "5. Membesar dan Mengecil", desc: "Gabungkan blok ubah ukuran positif dan negatif untuk efek memantul.", block: "change size by (10)", cat: "looks" },
            { title: "6. Pilih Karakter Lainnya", desc: "Pilih karakter lain di panggung untuk diberi gerakan berbeda.", block: "when [space] key pressed", cat: "events", hat: true },
            { title: "7. Buat Karakter Melompat", desc: 'Ubah posisi Y ke atas lalu kembali turun untuk membuat animasi lompat.', block: "change y by (50)", cat: "motion" },
            { title: "8. Ganti Latar Panggung", desc: 'Gunakan blok <strong>"switch backdrop to"</strong> untuk berpindah adegan cerita.', block: "switch backdrop to [next backdrop]", cat: "looks" },
            { title: "9. Meluncur Keliling", desc: 'Gunakan <strong>"glide 1 secs to x: y:"</strong> agar burung Mortimer terbang di udara.', block: "glide (1) secs to x: (0) y: (100)", cat: "motion" },
            { title: "10. Ganti Kostum", desc: 'Tambahkan <strong>"next costume"</strong> di dalam loop agar sayap burung mengepak.', block: "next costume", cat: "looks" },
            { title: "11. Tambah Lebih Banyak Karakter", desc: "Tambahkan interaksi antar karakter agar kartunmu makin seru!", block: "broadcast [pesan1]", cat: "events" }
          ]
        },
        {
          id: "animate-an-adventure-game",
          title: "Animasikan Sebuah Permainan Petualangan",
          cats: ["games", "animation"],
          bg: "#f59e0b",
          starter: true,
          img: "https://cdn.jsdelivr.net/gh/scratchfoundation/scratch-gui@develop/src/lib/libraries/decks/thumbnails/cartoon-network.jpg",
          steps: [
            { title: "1. Pilih Karakter untuk Ditampilkan", desc: "Pilih karakter Cartoon Network di panel Sprite dan tampilkan di panggung.", block: "show", cat: "looks" },
            { title: "2. Ucapkan Sesuatu", desc: 'Tambahkan blok <strong>"say Hello! for 2 seconds"</strong> saat bendera hijau diklik.', block: "say [Ayo berpetualang!] for (2) secs", cat: "looks" },
            { title: "3. Meluncur ke Posisi", desc: 'Gunakan <strong>"glide 1 secs to x: y:"</strong> untuk menggerakkan karaktermu.', block: "glide (1) secs to x: (100) y: (0)", cat: "motion" },
            { title: "4. Pilih Benda untuk Dikumpulkan", desc: "Tampilkan sprite Permata (Gems) atau Pizza sebagai target petualangan.", block: "go to [random position]", cat: "motion" },
            { title: "5. Kumpulkan Benda", desc: 'Deteksi sentuhan dengan <strong>"if touching Garnet then"</strong>.', block: "if <touching [Garnet]?> then", cat: "control" },
            { title: "6. Buat Variabel Skor", desc: "Buat variabel <strong>Skor</strong> di kategori Variabel untuk menghitung poin.", block: "set [Skor] to (0)", cat: "variables" },
            { title: "7. Tambah Skor Saat Tertangkap", desc: 'Tambahkan <strong>"change Skor by 1"</strong> setiap kali benda berhasil dikumpulkan.', block: "change [Skor] by (1)", cat: "variables" },
            { title: "8. Naik Level: Ganti Latar", desc: 'Gunakan <strong>"switch backdrop to"</strong> saat skor mencapai target!', block: "switch backdrop to [next backdrop]", cat: "looks" }
          ]
        }
      ]
    }
  ];

  const CATEGORIES = [
    { id: "all", label: "All" },
    { id: "animation", label: "Animation" },
    { id: "art", label: "Art" },
    { id: "music", label: "Music" },
    { id: "games", label: "Games" },
    { id: "stories", label: "Stories" }
  ];

  const TUTORIAL_THUMBS = {
    "getting-started": "/tools/Scratch/thumbnails/getting-started.jpg",
    "add-a-sprite": "/tools/Scratch/thumbnails/add-sprite.jpg",
    "add-a-backdrop": "/tools/Scratch/thumbnails/add-backdrop.jpg",
    "animate-a-sprite": "/tools/Scratch/thumbnails/animate-sprite.jpg",
    "use-arrow-keys": "/tools/Scratch/thumbnails/move-arrow-keys.jpg",
    "change-size": "/tools/Scratch/thumbnails/change-size.jpg",
    "glide-around": "/tools/Scratch/thumbnails/glide-around.jpg",
    "make-it-spin": "/tools/Scratch/thumbnails/spin.jpg",
    "record-a-sound": "/tools/Scratch/thumbnails/record-a-sound.jpg",
    "hide-and-show": "/tools/Scratch/thumbnails/hide-and-show.jpg",
    "add-effects": "/tools/Scratch/thumbnails/add-effects.jpg",
    "make-it-fly": "/tools/Scratch/thumbnails/make-it-fly.jpg",
    "make-music": "/tools/Scratch/thumbnails/make-music.jpg",
    "video-sensing": "/tools/Scratch/thumbnails/video-sensing.jpg",
    "face-sensing": "/tools/Scratch/thumbnails/video-sensing.jpg",
    "talking-tales": "/tools/Scratch/thumbnails/talking.png",
    "animate-a-name": "/tools/Scratch/thumbnails/animate-a-name.jpg",
    "animate-a-character": "/tools/Scratch/thumbnails/animate-a-character.jpg",
    "create-a-story": "/tools/Scratch/thumbnails/tell-a-story.jpg",
    "animations-that-talk": "/tools/Scratch/thumbnails/text-to-speech.jpg",
    "imagine-a-world": "/tools/Scratch/thumbnails/imagine.jpg",
    "pong-game": "/tools/Scratch/thumbnails/pong.jpg",
    "clicker-game": "/tools/Scratch/thumbnails/pop-game.jpg",
    "chase-game": "/tools/Scratch/thumbnails/chase-game.jpg",
    "code-cartoon": "/tools/Scratch/thumbnails/code-a-cartoon.jpg",
    "animate-an-adventure-game": "/tools/Scratch/thumbnails/cartoon-network.jpg"
  };

  const TUTORIAL_VIDEOS = {
    "getting-started": "zpzl7nqcyf",
    "add-a-sprite": "1ocp6a1ejn",
    "add-a-backdrop": "nict6zdzlx",
    "animate-a-sprite": "1ocp6a1ejn",
    "use-arrow-keys": "yetrmk4iuu",
    "change-size": "p8va85hh61",
    "glide-around": "sh9j978rg8",
    "make-it-spin": "07fed5hhpv",
    "record-a-sound": "ulzl1fbzny",
    "hide-and-show": "g479ahobo9",
    "add-effects": "3jvl8zgjo2",
    "make-it-fly": "zbtdx2dem9",
    "make-music": "ir0j8ljsgm",
    "video-sensing": "3pd1z110d6",
    "face-sensing": "3pd1z110d6",
    "talking-tales": "j0208mq4qi",
    "animate-a-name": "pyur30ho05",
    "animate-a-character": "s228u3g5u9",
    "create-a-story": "stah7jjorp",
    "animations-that-talk": "k54n8uwcty",
    "pong-game": "8m48dv0ens",
    "clicker-game": "5rp47ys13g",
    "chase-game": "kusyx9thl5",
    "code-cartoon": "fpfuky3x6g",
    "animate-an-adventure-game": "uz5oz5h9yg"
  };

  const STEPS_CDN = "https://cdn.jsdelivr.net/gh/scratchfoundation/scratch-gui@develop/src/lib/libraries/decks/steps/";
  const STEP_IMAGES = {
    "getting-started": [
      "intro-1-move.en.gif",
      "intro-2-say.en.gif",
      "intro-3-green-flag.en.gif"
    ],
    "add-a-sprite": ["add-sprite.LTR.gif"],
    "add-a-backdrop": ["add-backdrop.LTR.png"],
    "animate-a-sprite": ["switch-costumes.en.png"],
    "use-arrow-keys": [
      "move-arrow-keys-left-right.en.png",
      "move-arrow-keys-left-right.en.png",
      "move-arrow-keys-up-down.en.png"
    ],
    "change-size": ["change-size.en.png"],
    "glide-around": ["glide-around-back-and-forth.en.png", "glide-around-point.en.png"],
    "make-it-spin": ["spin-turn.en.png", "spin-point-in-direction.en.png"],
    "record-a-sound": [
      "record-a-sound-sounds-tab.en.png",
      "record-a-sound-click-record.en.png",
      "record-a-sound-play-your-sound.en.png"
    ],
    "hide-and-show": ["hide-show.en.png"],
    "add-effects": ["add-effects.en.png"],
    "make-it-fly": ["fly-make-interactive.en.png", "fly-move-scenery.en.png"],
    "make-music": ["music-pick-instrument.LTR.gif", "music-play-sound.en.png"],
    "video-sensing": ["video-add-extension.en.gif", "video-pet.en.png"],
    "face-sensing": ["video-add-extension.en.gif", "video-animate.en.png"],
    "talking-tales": ["speech-add-extension.en.gif", "talking-3-say-something.en.png"],
    "animate-a-name": ["name-pick-letter.LTR.gif", "name-change-color.en.png"],
    "animate-a-character": ["animate-char-move.en.png", "animate-char-say-something.en.png"],
    "create-a-story": ["story-say-something.en.png", "story-switch-backdrop.en.png"],
    "animations-that-talk": ["speech-add-extension.en.gif", "speech-say-something.en.png"],
    "pong-game": ["pong-bounce-around.en.png", "pong-move-the-paddle.en.png", "pong-insert-change-score.en.png"],
    "clicker-game": ["add-variable.en.gif", "pop-game-change-score.en.png", "pop-game-random-position.en.png"],
    "chase-game": ["chase-game-right-left.en.png", "chase-game-move-randomly.en.png", "chase-game-change-score.en.png"],
    "code-cartoon": [
      "code-cartoon-01-say-something.en.png",
      "code-cartoon-02-animate.en.png",
      "code-cartoon-03-select-different-character.LTR.png",
      "code-cartoon-04-use-minus-sign.en.png",
      "code-cartoon-05-grow-shrink.en.png",
      "code-cartoon-06-select-another-different-character.LTR.png",
      "code-cartoon-07-jump.en.png",
      "code-cartoon-08-change-scenes.en.png",
      "code-cartoon-09-glide-around.en.png",
      "code-cartoon-10-change-costumes.en.png",
      "code-cartoon-11-choose-more-characters.LTR.png"
    ],
    "animate-an-adventure-game": [
      "cn-show-character.LTR.gif",
      "cn-say.en.png",
      "cn-glide.en.png",
      "cn-pick-sprite.LTR.gif",
      "cn-collect.en.png",
      "add-variable.en.gif",
      "cn-score.en.png",
      "cn-backdrop.en.png"
    ]
  };

  function initTutorialDrag(card) {
    if (!card || card.dataset.dragInit) return;
    const head = card.querySelector(".tutorial-card-head");
    if (!head) return;
    card.dataset.dragInit = "1";

    let dragging = false;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;

    const onDown = (e) => {
      if (e.target.closest("button, .t-dot, a, input")) return;
      const pt = e.touches ? e.touches[0] : e;
      const rect = card.getBoundingClientRect();
      const parentRect = (card.offsetParent || document.body).getBoundingClientRect();
      origLeft = rect.left - parentRect.left;
      origTop = rect.top - parentRect.top;
      card.style.right = "auto";
      card.style.left = origLeft + "px";
      card.style.top = origTop + "px";
      startX = pt.clientX;
      startY = pt.clientY;
      dragging = true;
      e.preventDefault();
    };

    const onMove = (e) => {
      if (!dragging) return;
      const pt = e.touches ? e.touches[0] : e;
      const parent = card.offsetParent || document.body;
      const maxX = Math.max(0, parent.clientWidth - card.offsetWidth);
      const maxY = Math.max(0, parent.clientHeight - 50);
      const nx = Math.max(0, Math.min(maxX, origLeft + (pt.clientX - startX)));
      const ny = Math.max(0, Math.min(maxY, origTop + (pt.clientY - startY)));
      card.style.left = nx + "px";
      card.style.top = ny + "px";
    };

    const onUp = () => { dragging = false; };

    head.addEventListener("mousedown", onDown);
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
    head.addEventListener("touchstart", onDown, { passive: false });
    document.addEventListener("touchmove", onMove, { passive: false });
    document.addEventListener("touchend", onUp);
  }

  let modalEl = null;
  let activeCat = "all";
  let searchQuery = "";
  let currentTutorial = null;
  let currentStepIdx = 1;

  function renderFloatingTutorial(tut) {
    const card = document.getElementById("scratch-tutorial-card");
    const titleEl = document.getElementById("tutorial-title-text");
    const pickerBtn = document.getElementById("tutorial-head-picker-btn");
    const bodyEl = document.getElementById("tutorial-card-body");
    const dotsEl = document.getElementById("tutorial-dots");
    const prevBtn = document.getElementById("tutorial-prev-btn");
    const nextBtn = document.getElementById("tutorial-next-btn");
    const edgePrev = document.getElementById("tutorial-edge-prev");
    const edgeNext = document.getElementById("tutorial-edge-next");
    const closeBtn = document.getElementById("tutorial-btn-close");
    const minBtn = document.getElementById("tutorial-btn-minimize");
    const captionEl = document.getElementById("tutorial-footer-caption");
    if (!card || !bodyEl || !dotsEl) return;

    const videoId = TUTORIAL_VIDEOS[tut.id] || "zpzl7nqcyf";
    const totalSlides = 1 + tut.steps.length;

    currentTutorial = tut;
    currentStepIdx = 1;
    if (titleEl) titleEl.textContent = tut.title;

    const videoSlideHtml = `
      <div class="tutorial-step-slide tutorial-video-slide active" data-step="1">
        <video
          class="tutorial-video-frame"
          id="tutorial-video-player"
          src="/tools/Scratch/videos/${videoId}.mp4"
          controls
          playsinline
          preload="metadata"
        >
          <track kind="subtitles" srclang="id" label="Bahasa Indonesia" src="/tools/Scratch/videos/${videoId}.id.vtt" default>
        </video>
        <button type="button" class="tutorial-video-play-overlay" id="tutorial-video-play-overlay" aria-label="Putar Video">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <polygon points="6 4 20 12 6 20 6 4"></polygon>
          </svg>
        </button>
      </div>
    `;

    const stepImgs = STEP_IMAGES[tut.id] || [];
    const stepSlidesHtml = tut.steps.map((st, idx) => {
      const imgFile = st.img || stepImgs[idx] || stepImgs[stepImgs.length - 1];
      const visualHtml = imgFile
        ? `<div class="tutorial-step-visual">
             <img src="${STEPS_CDN}${imgFile}" alt="${st.title}" loading="lazy" onerror="this.parentElement.style.display='none'">
           </div>`
        : `<div class="tutorial-preview-box ${idx === tut.steps.length - 1 ? "celebration" : ""}">
             <div class="mock-scratch-block block-${st.cat || "motion"} ${st.hat ? "block-hat" : ""}">${st.block}</div>
           </div>`;
      return `
      <div class="tutorial-step-slide" data-step="${idx + 2}">
        <div class="tutorial-step-title">${st.title}</div>
        <div class="tutorial-step-desc">${st.desc}</div>
        ${visualHtml}
      </div>`;
    }).join("");

    bodyEl.innerHTML = videoSlideHtml + stepSlidesHtml;

    dotsEl.innerHTML = Array.from({ length: totalSlides }, (_, idx) =>
      `<span class="t-dot ${idx === 0 ? "active" : ""}" data-dot="${idx + 1}"></span>`
    ).join("");

    const videoEl = document.getElementById("tutorial-video-player");
    const playOverlay = document.getElementById("tutorial-video-play-overlay");
    if (videoEl) {
      const enableSub = () => {
        try {
          if (videoEl.textTracks && videoEl.textTracks.length > 0) {
            videoEl.textTracks[0].mode = "showing";
          }
        } catch (_) {}
      };
      videoEl.addEventListener("loadedmetadata", enableSub);
      enableSub();
    }
    if (videoEl && playOverlay) {
      playOverlay.addEventListener("click", () => {
        videoEl.play().catch(() => {});
      });
      videoEl.addEventListener("play", () => {
        playOverlay.style.display = "none";
      });
      videoEl.addEventListener("pause", () => {
        if (videoEl.currentTime === 0 || videoEl.ended) {
          playOverlay.style.display = "flex";
        }
      });
      videoEl.addEventListener("ended", () => {
        playOverlay.style.display = "flex";
      });
    }

    const stopVideo = () => {
      if (videoEl) {
        try { videoEl.pause(); } catch (_) {}
      }
    };

    const updateStep = (step) => {
      currentStepIdx = Math.max(1, Math.min(totalSlides, step));
      if (currentStepIdx !== 1) stopVideo();
      bodyEl.classList.toggle("has-video-active", currentStepIdx === 1);
      bodyEl.querySelectorAll(".tutorial-step-slide").forEach(s => {
        s.classList.toggle("active", parseInt(s.dataset.step, 10) === currentStepIdx);
      });
      dotsEl.querySelectorAll(".t-dot").forEach((d, i) => {
        d.classList.toggle("active", i + 1 === currentStepIdx);
      });
      if (prevBtn) prevBtn.disabled = currentStepIdx === 1;
      if (nextBtn) nextBtn.textContent = currentStepIdx === totalSlides ? "Selesai ✓" : "Lanjut ▶";
      if (edgePrev) edgePrev.style.display = currentStepIdx > 1 ? "flex" : "none";
      if (edgeNext) edgeNext.style.display = currentStepIdx < totalSlides ? "flex" : "none";
      if (captionEl) {
        captionEl.textContent = currentStepIdx === 1
          ? `Video: ${tut.title}`
          : `Langkah ${currentStepIdx - 1} dari ${tut.steps.length}`;
      }
    };

    dotsEl.querySelectorAll(".t-dot").forEach(d => {
      d.addEventListener("click", () => updateStep(parseInt(d.dataset.dot, 10)));
    });

    const goPrev = () => updateStep(currentStepIdx - 1);
    const goNext = () => {
      if (currentStepIdx < totalSlides) {
        updateStep(currentStepIdx + 1);
      } else {
        stopVideo();
        card.style.display = "none";
        if (typeof showScratchToast === "function") {
          showScratchToast(`Tutorial "${tut.title}" selesai! Selamat berkreasi 🎉`, "✨");
        }
      }
    };

    if (prevBtn) prevBtn.onclick = goPrev;
    if (nextBtn) nextBtn.onclick = goNext;
    if (edgePrev) edgePrev.onclick = goPrev;
    if (edgeNext) edgeNext.onclick = goNext;

    if (pickerBtn) {
      pickerBtn.onclick = () => {
        stopVideo();
        if (typeof window.openTutorialLibrary === "function") window.openTutorialLibrary();
      };
    }
    if (closeBtn) {
      closeBtn.onclick = () => {
        stopVideo();
        card.style.display = "none";
      };
    }
    if (minBtn) {
      minBtn.onclick = () => {
        card.classList.toggle("minimized");
        const span = minBtn.querySelector("span");
        if (span) span.textContent = card.classList.contains("minimized") ? "Expand" : "Shrink";
      };
    }

    card.style.display = "flex";
    card.classList.remove("minimized");
    initTutorialDrag(card);
    if (tut.starter && typeof window.loadScratchStarter === "function") {
      window.loadScratchStarter(tut.id);
    }
    if (minBtn) {
      const span = minBtn.querySelector("span");
      if (span) span.textContent = "Shrink";
    }
    updateStep(1);
  }

  function renderModalGrid() {
    if (!modalEl) return;
    const container = modalEl.querySelector("#tut-picker-content");
    if (!container) return;

    const q = searchQuery.trim().toLowerCase();
    let html = "";

    TUTORIAL_GROUPS.forEach(group => {
      const filtered = group.items.filter(item => {
        const matchCat = activeCat === "all" || item.cats.includes(activeCat);
        const matchSearch = !q || item.title.toLowerCase().includes(q);
        return matchCat && matchSearch;
      });
      if (!filtered.length) return;

      html += `
        <div class="tut-group">
          <h3 class="tut-group-heading">${group.label}</h3>
          <div class="tut-grid">
            ${filtered.map(item => {
              const thumbUrl = TUTORIAL_THUMBS[item.id] || item.img;
              return `
              <div class="tut-card" data-tut-id="${item.id}" role="button" tabindex="0">
                <div class="tut-card-banner" style="background:${item.bg}">${thumbUrl ? `<img src="${thumbUrl}" alt="${item.title}" style="width:100%;height:100%;object-fit:cover;display:block;">` : item.svg}</div>
                <div class="tut-card-title">${item.title}</div>
              </div>
            `;
            }).join("")}
          </div>
        </div>
      `;
    });

    if (!html) {
      html = `<div class="tut-empty">Tidak ada tutorial yang cocok dengan pencarian "${searchQuery}".</div>`;
    } else {
      html += `
        <div class="tut-scratch-credit" style="margin-top: 16px; padding: 12px 16px; border-radius: 10px; background: #f8fafc; border: 1px solid #e2e8f0; color: #475569; font-size: 12.5px; line-height: 1.55;">
          <strong>Atribusi &amp; Hak Cipta:</strong> Materi tutorial, video panduan, dan aset pustaka diadaptasi dari <a href="https://scratch.mit.edu" target="_blank" rel="noopener noreferrer" style="color: #057a55; font-weight: 600; text-decoration: underline;">Scratch</a> (dikembangkan oleh <em>Scratch Foundation</em> bersama <em>Lifelong Kindergarten Group</em>, MIT Media Lab) di bawah lisensi <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer" style="color: #057a55; font-weight: 600; text-decoration: underline;">CC BY-SA 4.0</a>. Karakter Cartoon Network pada tutorial <em>Prompts</em> merupakan hak cipta Cartoon Network.
        </div>
      `;
    }

    container.innerHTML = html;

    container.querySelectorAll(".tut-card").forEach(cardEl => {
      const openItem = () => {
        const id = cardEl.dataset.tutId;
        let found = null;
        for (const g of TUTORIAL_GROUPS) {
          found = g.items.find(it => it.id === id);
          if (found) break;
        }
        if (found) {
          closeTutorialLibrary();
          renderFloatingTutorial(found);
        }
      };
      cardEl.addEventListener("click", openItem);
      cardEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openItem();
        }
      });
    });
  }

  function createTutorialModal() {
    if (modalEl) return modalEl;

    modalEl = document.createElement("div");
    modalEl.id = "tutorial-picker-modal";
    modalEl.className = "tut-picker-modal tut-hidden";
    modalEl.innerHTML = `
      <div class="tut-picker-header">
        <button type="button" class="tut-picker-back" id="tut-picker-back-btn">
          <i class="fa-solid fa-arrow-left"></i>
          <span>Back</span>
        </button>
        <h2 class="tut-picker-title">Choose a Tutorial</h2>
        <div class="tut-picker-spacer"></div>
      </div>
      <div class="tut-filter-bar">
        <div class="tut-search-wrap">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" id="tut-search-input" placeholder="Search" autocomplete="off" />
        </div>
        <div class="tut-cat-pills" id="tut-cat-pills">
          ${CATEGORIES.map(c => `
            <button type="button" class="tut-cat-pill ${c.id === "all" ? "active" : ""}" data-cat="${c.id}">${c.label}</button>
          `).join("")}
        </div>
      </div>
      <div class="tut-picker-body">
        <div id="tut-picker-content" class="tut-picker-content"></div>
      </div>
    `;

    document.body.appendChild(modalEl);

    modalEl.querySelector("#tut-picker-back-btn").addEventListener("click", closeTutorialLibrary);

    const searchInput = modalEl.querySelector("#tut-search-input");
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value || "";
      renderModalGrid();
    });

    modalEl.querySelectorAll(".tut-cat-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        activeCat = btn.dataset.cat || "all";
        modalEl.querySelectorAll(".tut-cat-pill").forEach(p => p.classList.toggle("active", p === btn));
        renderModalGrid();
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modalEl && !modalEl.classList.contains("tut-hidden")) {
        closeTutorialLibrary();
      }
    });

    return modalEl;
  }

  function openTutorialLibrary() {
    createTutorialModal();
    activeCat = "all";
    searchQuery = "";
    const inp = modalEl.querySelector("#tut-search-input");
    if (inp) inp.value = "";
    modalEl.querySelectorAll(".tut-cat-pill").forEach(p => p.classList.toggle("active", p.dataset.cat === "all"));
    renderModalGrid();
    modalEl.classList.remove("tut-hidden");
  }

  function closeTutorialLibrary() {
    if (modalEl) modalEl.classList.add("tut-hidden");
  }

  function openTutorialById(id) {
    for (const group of TUTORIAL_GROUPS) {
      const found = group.items.find(item => item.id === id);
      if (found) {
        closeTutorialLibrary();
        renderFloatingTutorial(found);
        return true;
      }
    }
    return false;
  }

  window.openTutorialLibrary = openTutorialLibrary;
  window.closeTutorialLibrary = closeTutorialLibrary;
  window.openTutorialById = openTutorialById;
})();
