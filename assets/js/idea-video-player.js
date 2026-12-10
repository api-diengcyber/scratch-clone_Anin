(function () {
  "use strict";

  const IDEA_VIDEOS = {
    "Menggambar Karakter Sendiri": {
      badge: "MENGGAMBAR",
      color: "#ec4899",
      accent: "#8b5cf6",
      title: "Buat Sprite Karakter dengan Paint Editor",
      subtitle: "Desain Karakter Custom dengan Editor Vektor",
      duration: 24,
      chapters: [
        { t: 0, label: "1. Buka Tab Kostum", caption: "Klik tab 'Kostum' di sebelah kiri atas untuk membuka Paint Editor vektor." },
        { t: 6, label: "2. Gambar Bentuk Dasar", caption: "Pilih alat Lingkaran atau Kuas, lalu atur warna Isi (Fill) dan Garis Tepi." },
        { t: 12, label: "3. Edit Titik Vektor", caption: "Gunakan alat Reshape untuk membentuk telinga, mata, dan ekspresi karakter." },
        { t: 18, label: "4. Duplikat Kostum", caption: "Klik kanan kostum → Duplikat, lalu ubah pose agar karakter bisa beranimasi!" }
      ],
      scene: "paint"
    },
    "Remix & Modifikasi Sprite": {
      badge: "REMIX",
      color: "#6366f1",
      accent: "#3b82f6",
      title: "Remix & Kembangkan Ulang Karakter Sprite",
      subtitle: "Eksplorasi Variasi Kostum & Gerakan Sprite",
      duration: 24,
      chapters: [
        { t: 0, label: "1. Pilih Sprite Pustaka", caption: "Buka 'Pilih Sprite' dan masukkan karakter dari pustaka Scratch." },
        { t: 6, label: "2. Ubah Warna & Aksesori", caption: "Masuk ke Paint Editor, klik bagian tubuh sprite dan ubah warnanya sesukamu." },
        { t: 12, label: "3. Tambah Kostum Baru", caption: "Duplikat kostum dan tambahkan topi, sayap, atau ekspresi baru." },
        { t: 18, label: "4. Jalankan Animasi", caption: "Pasang blok 'when green flag clicked' → 'forever' → 'next costume' + 'wait 0.2 secs'." }
      ],
      scene: "remix"
    },
    "Upload Gambar dari Komputer": {
      badge: "IMPOR ASET",
      color: "#0d9488",
      accent: "#10b981",
      title: "Masukkan Sketsa Kertas ke Koding",
      subtitle: "Ubah Gambar Manual Jadi Objek Game Nyata",
      duration: 24,
      chapters: [
        { t: 0, label: "1. Foto atau Scan Sketsa", caption: "Gambar karakter di kertas putih, lalu foto atau simpan sebagai PNG/JPG." },
        { t: 6, label: "2. Unggah ke Scratch", caption: "Arahkan kursor ke tombol Pilih Sprite / Backdrop → klik ikon 'Unggah'." },
        { t: 12, label: "3. Hapus Latar & Rapikan", caption: "Gunakan Penghapus atau Isi Transparan di Paint Editor agar latar bersih." },
        { t: 18, label: "4. Gerakkan dengan Kode", caption: "Tambahkan blok Gerakan agar gambar tanganmu hidup di atas panggung!" }
      ],
      scene: "upload"
    },
    "Menambahkan Efek Suara": {
      badge: "AUDIO & SFX",
      color: "#f59e0b",
      accent: "#ef4444",
      title: "Rekam Suara & Efek Text to Speech",
      subtitle: "Eksplorasi Perpustakaan Suara & Audio Musik",
      duration: 24,
      chapters: [
        { t: 0, label: "1. Buka Tab Suara", caption: "Klik tab 'Suara' di samping tab Kostum untuk mengelola efek audio." },
        { t: 6, label: "2. Rekam atau Pilih Audio", caption: "Pilih efek dari Pustaka Suara atau klik ikon Mikrofon untuk merekam suaramu." },
        { t: 12, label: "3. Edit Gelombang Suara", caption: "Potong bagian yang tidak perlu atau beri efek Cepat, Lambat, dan Robot." },
        { t: 18, label: "4. Pasang Blok Suara", caption: "Gunakan blok 'play sound until done' atau ekstensi Text to Speech di kode!" }
      ],
      scene: "audio"
    },
    "Bahasa & Kontras Blok": {
      badge: "TIPS #01",
      color: "#0284c7",
      accent: "#06b6d4",
      title: "Memahami Bahasa Blok & Pengaturan Kontras",
      subtitle: "Navigasi Blok Cepat & Tampilan Ramah Anak",
      duration: 24,
      chapters: [
        { t: 0, label: "1. Kategori Warna Blok", caption: "Kenali warna kategori: Biru (Gerakan), Ungu (Tampilan), Kuning (Kejadian), Oranye (Kontrol)." },
        { t: 6, label: "2. Ganti Bahasa Editor", caption: "Klik ikon Bola Dunia di bilah atas untuk memilih Bahasa Indonesia atau English." },
        { t: 12, label: "3. Mode Kontras Tinggi", caption: "Aktifkan warna kontras tinggi agar teks pada blok lebih jelas dan nyaman dibaca." },
        { t: 18, label: "4. Susun Blok Seperti Puzzle", caption: "Tarik blok ke area kerja hingga menempel otomatis seperti kepingan puzzle!" }
      ],
      scene: "blocks"
    },
    "Arah & Rotasi Kostum": {
      badge: "TIPS #02",
      color: "#0d9488",
      accent: "#059669",
      title: "Arah Hadap Sprite & Rotasi Objek",
      subtitle: "Mengatur Derajat Sudut Gerak Kiri & Kanan",
      duration: 24,
      chapters: [
        { t: 0, label: "1. Pahami Sudut 90° & -90°", caption: "Di Scratch, 90° menghadap ke kanan, -90° ke kiri, 0° ke atas, dan 180° ke bawah." },
        { t: 6, label: "2. Masalah Terbalik", caption: "Jika arah diubah ke -90° dengan rotasi 'all around', sprite bisa terbalik kepalanya." },
        { t: 12, label: "3. Gaya Rotasi Kiri-Kanan", caption: "Gunakan blok 'set rotation style [left-right]' agar sprite berbalik rapi tanpa jungkir balik!" },
        { t: 18, label: "4. Uji di Panggung", caption: "Klik Bendera Hijau untuk melihat sprite berjalan bolak-balik kiri dan kanan." }
      ],
      scene: "rotation"
    },
    "Titik Pusat Karakter": {
      badge: "TIPS #03",
      color: "#0ea5e9",
      accent: "#3b82f6",
      title: "Menentukan Titik Tengah (Costume Center)",
      subtitle: "Agar Gerakan Karakter Tidak Oleng Saat Putar",
      duration: 24,
      chapters: [
        { t: 0, label: "1. Kenapa Sprite Oleng?", caption: "Jika gambar kostum tidak tepat di tanda (+) tengah kanvas, sprite akan berputar melebar." },
        { t: 6, label: "2. Temukan Tanda Crosshair (+)", caption: "Di Paint Editor, lihat tanda silang (+) kecil di bagian tengah area gambar." },
        { t: 12, label: "3. Geser ke Titik Pusat", caption: "Seleksi seluruh gambar sprite (Ctrl+A), lalu geser tepat ke atas tanda (+)." },
        { t: 18, label: "4. Putaran Jadi Stabil!", caption: "Sekarang saat blok 'turn 15 degrees' dijalankan, sprite berputar mulus di porosnya." }
      ],
      scene: "center"
    },
    "Koordinat Sumbu X dan Y": {
      badge: "TIPS #04",
      color: "#065f46",
      accent: "#047857",
      title: "Memahami Koordinat Layar X & Y",
      subtitle: "Kunci Penempatan Objek Presisi di Layar",
      duration: 24,
      chapters: [
        { t: 0, label: "1. Titik Pusat (0, 0)", caption: "Bagian tepat tengah panggung Scratch memiliki koordinat X = 0 dan Y = 0." },
        { t: 6, label: "2. Sumbu X (Kiri & Kanan)", caption: "Sumbu X membentang mendatar dari -240 (paling kiri) hingga +240 (paling kanan)." },
        { t: 12, label: "3. Sumbu Y (Atas & Bawah)", caption: "Sumbu Y membentang tegak dari -180 (paling bawah) hingga +180 (paling atas)." },
        { t: 18, label: "4. Blok go to x: y:", caption: "Gunakan blok 'go to x: (0) y: (0)' untuk menempatkan sprite di posisi awal yang presisi!" }
      ],
      scene: "coords"
    }
  };

  function ensureModal() {
    let backdrop = document.getElementById("ideaVideoModalBackdrop");
    if (backdrop) return backdrop;

    const style = document.createElement("style");
    style.textContent = `
      .idea-vid-backdrop{position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.68);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;padding:16px}
      .idea-vid-backdrop.open{display:flex}
      .idea-vid-modal{width:100%;max-width:560px;background:#ffffff;border:2px solid #057a55;border-radius:14px;overflow:hidden;box-shadow:0 20px 50px rgba(15,23,42,.38);color:#1e293b;font-family:inherit}
      .idea-vid-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px;background:#057a55;color:#fff}
      .idea-vid-head h4{margin:0;font-size:.96rem;font-weight:800;display:flex;align-items:center;gap:8px}
      .idea-vid-dots{display:flex;align-items:center;gap:5px}
      .idea-vid-dot{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.38);border:none;padding:0;cursor:pointer;transition:all .15s}
      .idea-vid-dot.active{width:18px;border-radius:4px;background:#ffffff}
      .idea-vid-close{background:rgba(255,255,255,.18);border:none;color:#fff;width:28px;height:28px;border-radius:7px;cursor:pointer;font-size:1.1rem;display:flex;align-items:center;justify-content:center}
      .idea-vid-close:hover{background:rgba(255,255,255,.3)}
      .idea-vid-stage{position:relative;background:#f8fafc;min-height:310px}
      .idea-vid-video-wrap{position:relative;background:#0f172a;aspect-ratio:16/9;width:100%;overflow:hidden}
      .idea-vid-video-wrap canvas{width:100%;height:100%;display:block}
      .idea-vid-subtitle{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);max-width:90%;background:rgba(15,23,42,.86);color:#fff;padding:6px 12px;border-radius:8px;font-size:.8rem;line-height:1.35;text-align:center;border:1px solid rgba(255,255,255,.15);pointer-events:none;transition:opacity .15s}
      .idea-vid-subtitle.hidden{opacity:0}
      .idea-vid-controls{display:flex;align-items:center;gap:8px;padding:8px 14px;background:#1e293b;color:#f8fafc}
      .idea-vid-btn{background:rgba(255,255,255,.12);border:none;color:#f8fafc;height:28px;min-width:28px;padding:0 8px;border-radius:6px;cursor:pointer;font-size:.76rem;font-weight:700;display:inline-flex;align-items:center;justify-content:center}
      .idea-vid-btn:hover{background:rgba(255,255,255,.22)}
      .idea-vid-btn.active{background:#059669;color:#fff}
      .idea-vid-seek{flex:1;height:5px;accent-color:#10b981;cursor:pointer}
      .idea-vid-time{font-size:.74rem;color:#cbd5e1;font-variant-numeric:tabular-nums;min-width:68px;text-align:center}
      .idea-vid-step-panel{padding:20px 22px;background:#ffffff}
      .idea-vid-step-visual{width:100%;height:170px;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;margin-bottom:14px;background:#f1f5f9}
      .idea-vid-step-visual canvas{width:100%;height:100%;display:block}
      .idea-vid-step-title{font-size:1rem;font-weight:800;color:#0f172a;margin:0 0 6px}
      .idea-vid-step-desc{font-size:.88rem;line-height:1.5;color:#475569;margin:0}
      .idea-vid-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 16px;background:#f8fafc;border-top:1px solid #e2e8f0}
      .idea-vid-nav{background:#059669;color:#fff;border:none;padding:7px 14px;border-radius:999px;font-size:.8rem;font-weight:700;cursor:pointer}
      .idea-vid-nav:disabled{opacity:.4;cursor:not-allowed}
      .idea-vid-try{color:#057a55;text-decoration:none;font-weight:700;font-size:.8rem}
      .idea-vid-try:hover{text-decoration:underline}
    `;
    document.head.appendChild(style);

    backdrop = document.createElement("div");
    backdrop.id = "ideaVideoModalBackdrop";
    backdrop.className = "idea-vid-backdrop";
    backdrop.innerHTML = `
      <div class="idea-vid-modal" role="dialog" aria-modal="true" aria-labelledby="ideaVidTitle">
        <div class="idea-vid-head">
          <h4 id="ideaVidTitle">Tutorial</h4>
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="idea-vid-dots" id="ideaVidDots"></div>
            <button type="button" class="idea-vid-close" id="ideaVidClose" aria-label="Tutup">&times;</button>
          </div>
        </div>
        <div class="idea-vid-stage" id="ideaVidStage">
          <div id="ideaVidVideoSlide">
            <div class="idea-vid-video-wrap" id="ideaVidWrap">
              <canvas id="ideaVidCanvas" width="1280" height="720"></canvas>
              <div class="idea-vid-subtitle" id="ideaVidSubtitle"></div>
            </div>
            <div class="idea-vid-controls">
              <button type="button" class="idea-vid-btn" id="ideaVidPlay" title="Putar / Jeda">⏸</button>
              <input type="range" class="idea-vid-seek" id="ideaVidSeek" min="0" max="24" step="0.05" value="0">
              <span class="idea-vid-time" id="ideaVidTime">0:00 / 0:24</span>
              <button type="button" class="idea-vid-btn active" id="ideaVidAudio" title="Suara Narasi (Nyala/Mati)">🔊</button>
              <button type="button" class="idea-vid-btn active" id="ideaVidCC" title="Subtitle Indonesia">CC</button>
              <button type="button" class="idea-vid-btn" id="ideaVidSpeed" title="Kecepatan Putar">1x</button>
              <button type="button" class="idea-vid-btn" id="ideaVidFs" title="Layar Penuh">⛶</button>
            </div>
          </div>
          <div id="ideaVidStepSlide" class="idea-vid-step-panel" style="display:none;">
            <div class="idea-vid-step-visual"><canvas id="ideaStepCanvas" width="960" height="360"></canvas></div>
            <h5 class="idea-vid-step-title" id="ideaStepTitle"></h5>
            <p class="idea-vid-step-desc" id="ideaStepDesc"></p>
          </div>
        </div>
        <div class="idea-vid-foot">
          <button type="button" class="idea-vid-nav" id="ideaVidPrev">◀ Sebelumnya</button>
          <a href="/tools/Scratch/index.html" class="idea-vid-try">Coba di Free Labs →</a>
          <button type="button" class="idea-vid-nav" id="ideaVidNext">Lanjut ▶</button>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);
    return backdrop;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawScratchBlock(ctx, x, y, w, h, color, text) {
    ctx.save();
    ctx.fillStyle = color;
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.22)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px system-ui, -apple-system, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x + 16, y + h / 2);
    ctx.restore();
  }

  function drawCursor(ctx, x, y, clicking) {
    ctx.save();
    ctx.translate(x, y);
    if (clicking) {
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(16, 185, 129, 0.85)";
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 28);
    ctx.lineTo(8, 21);
    ctx.lineTo(15, 32);
    ctx.lineTo(20, 29);
    ctx.lineTo(13, 18);
    ctx.lineTo(23, 18);
    ctx.closePath();
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawCatCharacter(ctx, x, y, scale, angleDeg, flipX, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((angleDeg * Math.PI) / 180);
    ctx.scale(scale * (flipX ? -1 : 1), scale);
    ctx.fillStyle = color || "#ffab19";
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 3;
    // ears
    ctx.beginPath();
    ctx.moveTo(-36, -24); ctx.lineTo(-42, -58); ctx.lineTo(-14, -38);
    ctx.moveTo(36, -24); ctx.lineTo(42, -58); ctx.lineTo(14, -38);
    ctx.fill(); ctx.stroke();
    // head
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 38, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // eyes
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.ellipse(-14, -6, 10, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(14, -6, 10, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.arc(-11, -5, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(17, -5, 4.5, 0, Math.PI * 2); ctx.fill();
    // nose & smile
    ctx.fillStyle = "#f97316";
    ctx.beginPath(); ctx.arc(2, 6, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(2, 11, 10, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.restore();
  }

  function renderFrame(ctx, vid, t) {
    const W = 1280, H = 720;
    const chapIdx = Math.min(3, Math.floor(t / 6));
    const localT = (t % 6) / 6; // 0..1 within chapter

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#0f172a");
    bg.addColorStop(1, "#1e293b");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Top Scratch-like editor header bar
    ctx.fillStyle = "#057a55";
    ctx.fillRect(0, 0, W, 62);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px system-ui, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText("Ruang KKA Free Labs  •  " + vid.title, 28, 31);
    const chapText = vid.chapters[chapIdx].label;
    ctx.font = "bold 15px system-ui, sans-serif";
    const pillW = Math.min(340, ctx.measureText(chapText).width + 28);
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    roundRect(ctx, W - pillW - 24, 14, pillW, 34, 17);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(chapText, W - pillW - 10, 31);

    // Main workspace card
    ctx.fillStyle = "#f8fafc";
    roundRect(ctx, 40, 86, W - 80, H - 150, 18);
    ctx.fill();

    // Scene-specific animation
    if (vid.scene === "paint") {
      // Left tools sidebar
      ctx.fillStyle = "#e2e8f0";
      roundRect(ctx, 64, 112, 84, 480, 12);
      ctx.fill();
      const tools = ["↖", "✎", "◯", "▢", "T", "🪣"];
      tools.forEach((ic, i) => {
        ctx.fillStyle = (chapIdx === 1 && i === 2) || (chapIdx === 2 && i === 0) ? "#059669" : "#ffffff";
        roundRect(ctx, 76, 128 + i * 74, 60, 58, 10);
        ctx.fill();
        ctx.fillStyle = (chapIdx === 1 && i === 2) || (chapIdx === 2 && i === 0) ? "#ffffff" : "#334155";
        ctx.font = "bold 24px system-ui";
        ctx.fillText(ic, 95, 158 + i * 74);
      });
      // Drawing canvas
      ctx.fillStyle = "#ffffff";
      roundRect(ctx, 174, 112, 720, 480, 12);
      ctx.fill();
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.stroke();

      const scale = chapIdx === 0 ? 0.8 + localT * 0.4 : 1.5;
      const hueColor = chapIdx >= 1 ? "#ec4899" : "#ffab19";
      drawCatCharacter(ctx, 534, 352, scale, 0, false, hueColor);
      if (chapIdx >= 2) {
        // Vector nodes
        ctx.fillStyle = "#3b82f6";
        [[-65, -50], [65, -50], [-65, 50], [65, 50]].forEach(([dx, dy]) => {
          ctx.beginPath(); ctx.arc(534 + dx, 352 + dy, 7, 0, Math.PI * 2); ctx.fill();
        });
      }
      // Right costume list
      ctx.fillStyle = "#f1f5f9";
      roundRect(ctx, 916, 112, 296, 480, 12);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 20px system-ui";
      ctx.fillText("Daftar Kostum", 940, 146);
      const count = chapIdx === 3 ? 2 : 1;
      for (let c = 0; c < count; c++) {
        ctx.fillStyle = "#ffffff";
        roundRect(ctx, 940, 174 + c * 150, 248, 130, 12);
        ctx.fill();
        ctx.strokeStyle = "#10b981";
        ctx.lineWidth = 3;
        ctx.stroke();
        drawCatCharacter(ctx, 1020, 238 + c * 150, 0.75, c * 10, false, hueColor);
        ctx.fillStyle = "#334155";
        ctx.font = "bold 18px system-ui";
        ctx.fillText("kostum" + (c + 1), 1085, 240 + c * 150);
      }
      drawCursor(ctx, 260 + Math.sin(t * 2) * 180, 260 + Math.cos(t * 1.5) * 90, localT > 0.7);
    } else if (vid.scene === "remix") {
      drawCatCharacter(ctx, 360, 350, 1.7, chapIdx === 3 ? Math.sin(t * 6) * 15 : 0, false, chapIdx >= 1 ? "#6366f1" : "#ffab19");
      if (chapIdx >= 2) {
        // Party hat accessory
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath(); ctx.moveTo(325, 290); ctx.lineTo(360, 210); ctx.lineTo(395, 290); ctx.closePath(); ctx.fill();
      }
      drawScratchBlock(ctx, 640, 170, 440, 56, "#ffab19", "when green flag clicked");
      drawScratchBlock(ctx, 640, 234, 440, 56, "#ffab19", "forever");
      drawScratchBlock(ctx, 676, 298, 404, 56, "#9966ff", "next costume");
      drawScratchBlock(ctx, 676, 362, 404, 56, "#ffab19", "wait (0.2) seconds");
      drawCursor(ctx, 680 + localT * 120, 200 + chapIdx * 60, localT > 0.75);
    } else if (vid.scene === "upload") {
      // Paper sketch on left -> digital sprite on right
      ctx.fillStyle = "#ffffff";
      roundRect(ctx, 100, 150, 440, 380, 14);
      ctx.fill();
      ctx.strokeStyle = "#94a3b8";
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#475569";
      ctx.font = "bold 22px system-ui";
      ctx.fillText("Sketsa Kertas (Foto)", 200, 190);
      drawCatCharacter(ctx, 320, 355, 1.4, 0, false, "#e2e8f0");

      // Arrow
      ctx.fillStyle = "#0d9488";
      ctx.font = "bold 48px system-ui";
      ctx.fillText("➜", 600, 355);

      // Digital stage
      ctx.fillStyle = "#dcfce7";
      roundRect(ctx, 700, 150, 460, 380, 14);
      ctx.fill();
      ctx.fillStyle = "#065f46";
      ctx.font = "bold 22px system-ui";
      ctx.fillText("Sprite di Panggung", 830, 190);
      const jumpY = chapIdx === 3 ? Math.abs(Math.sin(t * 4)) * -45 : 0;
      drawCatCharacter(ctx, 930, 355 + jumpY, 1.5, 0, false, "#10b981");
      drawCursor(ctx, 520 + localT * 360, 340, localT > 0.7);
    } else if (vid.scene === "audio") {
      // Waveform visualizer
      ctx.fillStyle = "#0f172a";
      roundRect(ctx, 100, 140, 1080, 230, 14);
      ctx.fill();
      for (let i = 0; i < 42; i++) {
        const amp = 24 + Math.abs(Math.sin(t * 5 + i * 0.45)) * (chapIdx >= 1 ? 120 : 40);
        ctx.fillStyle = i % 2 === 0 ? "#f59e0b" : "#ef4444";
        roundRect(ctx, 130 + i * 24, 255 - amp / 2, 14, amp, 7);
        ctx.fill();
      }
      drawScratchBlock(ctx, 160, 410, 450, 56, "#cf63cf", "play sound [Meow v] until done");
      drawScratchBlock(ctx, 650, 410, 470, 56, "#0fbd8c", "speak [Halo teman-teman!]");
      drawCursor(ctx, 250 + chapIdx * 220, 438, localT > 0.65);
    } else if (vid.scene === "blocks") {
      const cats = [
        ["#4c97ff", "move (10) steps"],
        ["#9966ff", "say [Halo!] for (2) seconds"],
        ["#ffbf00", "when green flag clicked"],
        ["#ffab19", "repeat (10)"]
      ];
      cats.forEach(([col, txt], i) => {
        const active = i === chapIdx;
        drawScratchBlock(ctx, 160 + (active ? 40 : 0), 150 + i * 95, 480, 64, col, txt);
      });
      // Contrast / Language toggle preview
      ctx.fillStyle = chapIdx >= 2 ? "#0f172a" : "#e2e8f0";
      roundRect(ctx, 720, 150, 460, 360, 14);
      ctx.fill();
      ctx.fillStyle = chapIdx >= 2 ? "#facc15" : "#0f172a";
      ctx.font = "bold 26px system-ui";
      ctx.fillText(chapIdx >= 1 ? "🌐 Bahasa: Indonesia" : "🌐 Language: English", 760, 220);
      ctx.fillText(chapIdx >= 2 ? "👁 Kontras Tinggi: AKTIF" : "👁 Mode Standar", 760, 290);
      drawCursor(ctx, 790, 215 + chapIdx * 45, localT > 0.6);
    } else if (vid.scene === "rotation") {
      const stageX = 360, stageY = 345;
      ctx.fillStyle = "#ffffff";
      roundRect(ctx, 100, 120, 520, 430, 14);
      ctx.fill();
      ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 2; ctx.stroke();

      let angle = 0;
      let flip = false;
      if (chapIdx === 1) angle = 180;
      if (chapIdx >= 2) {
        flip = Math.sin(t * 2.5) < 0;
      }
      drawCatCharacter(ctx, stageX + Math.sin(t * 2.5) * 90, stageY, 1.5, angle, flip, "#0d9488");

      drawScratchBlock(ctx, 680, 170, 500, 60, "#4c97ff", "set rotation style [left-right v]");
      drawScratchBlock(ctx, 680, 250, 500, 60, "#4c97ff", "point in direction (" + (flip ? "-90" : "90") + ")");
      drawScratchBlock(ctx, 680, 330, 500, 60, "#4c97ff", "move (10) steps");
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 24px system-ui";
      ctx.fillText("Arah saat ini: " + (flip ? "-90° (Kiri)" : "90° (Kanan)"), 680, 445);
    } else if (vid.scene === "center") {
      ctx.fillStyle = "#ffffff";
      roundRect(ctx, 120, 120, 520, 430, 14);
      ctx.fill();
      ctx.strokeStyle = "#cbd5e1"; ctx.stroke();
      const cx = 380, cy = 335;
      // Crosshair (+)
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx - 35, cy); ctx.lineTo(cx + 35, cy); ctx.moveTo(cx, cy - 35); ctx.lineTo(cx, cy + 35); ctx.stroke();

      const offset = chapIdx < 2 ? 95 : (chapIdx === 2 ? 95 * (1 - localT) : 0);
      const rot = (t * 90) % 360;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((rot * Math.PI) / 180);
      drawCatCharacter(ctx, offset, 0, 1.35, 0, false, "#0ea5e9");
      ctx.restore();

      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 24px system-ui";
      ctx.fillText(chapIdx < 2 ? "❌ Pusat Meleset (Putar Oleng)" : "✅ Tepat di Titik Tengah (+)", 690, 250);
      drawScratchBlock(ctx, 690, 300, 450, 60, "#4c97ff", "turn ↻ (15) degrees");
    } else if (vid.scene === "coords") {
      // X-Y Grid
      const gx = 100, gy = 115, gw = 640, gh = 450;
      ctx.fillStyle = "#ffffff";
      roundRect(ctx, gx, gy, gw, gh, 14);
      ctx.fill();
      ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 2; ctx.stroke();
      const ox = gx + gw / 2, oy = gy + gh / 2;
      // axes
      ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(gx + 20, oy); ctx.lineTo(gx + gw - 20, oy); ctx.stroke();
      ctx.strokeStyle = "#3b82f6";
      ctx.beginPath(); ctx.moveTo(ox, gy + 20); ctx.lineTo(ox, gy + gh - 20); ctx.stroke();
      ctx.fillStyle = "#ef4444"; ctx.font = "bold 18px system-ui";
      ctx.fillText("X: -240", gx + 24, oy - 12);
      ctx.fillText("X: +240", gx + gw - 98, oy - 12);
      ctx.fillStyle = "#3b82f6";
      ctx.fillText("Y: +180", ox + 10, gy + 36);
      ctx.fillText("Y: -180", ox + 10, gy + gh - 22);

      const sx = chapIdx === 0 ? 0 : chapIdx === 1 ? Math.round(Math.sin(t * 2) * 180) : 0;
      const sy = chapIdx === 2 ? Math.round(Math.cos(t * 2) * 130) : 0;
      drawCatCharacter(ctx, ox + sx, oy - sy, 1.15, 0, false, "#059669");

      drawScratchBlock(ctx, 780, 210, 410, 60, "#4c97ff", `go to x: (${sx}) y: (${sy})`);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 24px system-ui";
      ctx.fillText(`Posisi: X = ${sx}, Y = ${sy}`, 780, 320);
    }
  }

  let rafId = null;

  window.openIdeaModal = function (key) {
    const vid = IDEA_VIDEOS[key];
    if (!vid) return;

    const backdrop = ensureModal();
    const titleEl = document.getElementById("ideaVidTitle");
    const dotsEl = document.getElementById("ideaVidDots");
    const videoSlide = document.getElementById("ideaVidVideoSlide");
    const stepSlide = document.getElementById("ideaVidStepSlide");
    const stepTitleEl = document.getElementById("ideaStepTitle");
    const stepDescEl = document.getElementById("ideaStepDesc");
    const stepCanvas = document.getElementById("ideaStepCanvas");
    const stepCtx = stepCanvas.getContext("2d");
    const prevBtn = document.getElementById("ideaVidPrev");
    const nextBtn = document.getElementById("ideaVidNext");
    const subEl = document.getElementById("ideaVidSubtitle");
    const playBtn = document.getElementById("ideaVidPlay");
    const seekEl = document.getElementById("ideaVidSeek");
    const timeEl = document.getElementById("ideaVidTime");
    const audioBtn = document.getElementById("ideaVidAudio");
    const ccBtn = document.getElementById("ideaVidCC");
    const speedBtn = document.getElementById("ideaVidSpeed");
    const fsBtn = document.getElementById("ideaVidFs");
    const stageEl = document.getElementById("ideaVidWrap");
    const canvas = document.getElementById("ideaVidCanvas");
    const ctx = canvas.getContext("2d");

    titleEl.textContent = vid.title;

    let slideIdx = 0; // 0 = Video, 1..4 = Steps
    const totalSlides = vid.chapters.length;
    let currentTime = 0;
    let playing = true;
    let speed = 1;
    let showCC = true;
    let soundOn = true;
    let lastSpokenIdx = -1;
    let lastTs = performance.now();

    const stopSpeech = () => {
      try {
        if (window.speechSynthesis) window.speechSynthesis.cancel();
      } catch (e) {}
    };

    const playChime = () => {
      if (!soundOn) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        const ac = window.__ideaAC || (window.__ideaAC = new AC());
        if (ac.state === "suspended") ac.resume();
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(587.33, ac.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ac.currentTime + 0.12);
        gain.gain.setValueAtTime(0.06, ac.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.18);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start();
        osc.stop(ac.currentTime + 0.19);
      } catch (e) {}
    };

    const speakText = (text) => {
      if (!soundOn) return;
      stopSpeech();
      playChime();
      try {
        if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") return;
        const utt = new SpeechSynthesisUtterance(text);
        utt.lang = "id-ID";
        utt.rate = Math.min(1.8, 1.02 * speed);
        const voices = window.speechSynthesis.getVoices() || [];
        const idVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith("id"));
        if (idVoice) utt.voice = idVoice;
        window.speechSynthesis.speak(utt);
      } catch (e) {}
    };

    const renderSlide = (idx) => {
      slideIdx = Math.max(0, Math.min(totalSlides, idx));
      dotsEl.innerHTML = Array.from({ length: totalSlides + 1 }, (_, i) =>
        `<button type="button" class="idea-vid-dot ${i === slideIdx ? "active" : ""}" data-s="${i}"></button>`
      ).join("");
      dotsEl.querySelectorAll(".idea-vid-dot").forEach(d => {
        d.onclick = () => renderSlide(parseInt(d.dataset.s, 10));
      });
      prevBtn.disabled = slideIdx === 0;
      nextBtn.textContent = slideIdx >= totalSlides ? "Selesai ✓" : "Lanjut ▶";

      if (slideIdx === 0) {
        videoSlide.style.display = "";
        stepSlide.style.display = "none";
        playing = true;
        playBtn.textContent = "⏸";
        lastSpokenIdx = -1;
      } else {
        playing = false;
        stopSpeech();
        videoSlide.style.display = "none";
        stepSlide.style.display = "";
        const chap = vid.chapters[slideIdx - 1];
        stepTitleEl.textContent = chap.label;
        stepDescEl.textContent = chap.caption;
        // Draw crisp snapshot of this step onto stepCanvas
        const tmp = document.createElement("canvas");
        tmp.width = 1280; tmp.height = 720;
        renderFrame(tmp.getContext("2d"), vid, chap.t + 2.5);
        stepCtx.clearRect(0, 0, stepCanvas.width, stepCanvas.height);
        stepCtx.drawImage(tmp, 40, 86, 1200, 560, 0, 0, stepCanvas.width, stepCanvas.height);
        speakText(chap.caption);
      }
    };

    prevBtn.onclick = () => { if (slideIdx > 0) renderSlide(slideIdx - 1); };
    nextBtn.onclick = () => {
      if (slideIdx < totalSlides) renderSlide(slideIdx + 1);
      else close();
    };

    seekEl.max = vid.duration;
    audioBtn.classList.add("active");
    audioBtn.textContent = "🔊";
    ccBtn.classList.add("active");
    subEl.classList.remove("hidden");
    speedBtn.textContent = "1x";
    playBtn.textContent = "⏸";

    const fmt = s => {
      const m = Math.floor(s / 60);
      const sec = Math.floor(s % 60);
      return `${m}:${sec < 10 ? "0" : ""}${sec}`;
    };

    const syncUI = () => {
      if (slideIdx !== 0) return;
      seekEl.value = currentTime;
      timeEl.textContent = `${fmt(currentTime)} / ${fmt(vid.duration)}`;
      const cIdx = Math.min(vid.chapters.length - 1, Math.floor(currentTime / 6));
      subEl.textContent = vid.chapters[cIdx].caption;
      if (playing && cIdx !== lastSpokenIdx) {
        lastSpokenIdx = cIdx;
        speakText(vid.chapters[cIdx].caption);
      }
    };

    playBtn.onclick = () => {
      playing = !playing;
      playBtn.textContent = playing ? "⏸" : "▶";
      lastTs = performance.now();
      if (!playing) stopSpeech();
      else lastSpokenIdx = -1;
    };

    seekEl.oninput = () => {
      currentTime = parseFloat(seekEl.value) || 0;
      lastSpokenIdx = -1;
      syncUI();
      renderFrame(ctx, vid, currentTime);
    };

    audioBtn.onclick = () => {
      soundOn = !soundOn;
      audioBtn.classList.toggle("active", soundOn);
      audioBtn.textContent = soundOn ? "🔊" : "🔇";
      if (!soundOn) stopSpeech();
      else lastSpokenIdx = -1;
    };

    ccBtn.onclick = () => {
      showCC = !showCC;
      ccBtn.classList.toggle("active", showCC);
      subEl.classList.toggle("hidden", !showCC);
    };

    speedBtn.onclick = () => {
      speed = speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1;
      speedBtn.textContent = speed + "x";
    };

    fsBtn.onclick = () => {
      if (!document.fullscreenElement) {
        if (stageEl.requestFullscreen) stageEl.requestFullscreen();
      } else {
        if (document.exitFullscreen) document.exitFullscreen();
      }
    };

    const close = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      stopSpeech();
      backdrop.classList.remove("open");
    };

    document.getElementById("ideaVidClose").onclick = close;
    backdrop.onclick = e => { if (e.target === backdrop) close(); };

    backdrop.classList.add("open");
    renderSlide(0);
    if (rafId) cancelAnimationFrame(rafId);

    const loop = (now) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      if (slideIdx === 0 && playing) {
        currentTime += dt * speed;
        if (currentTime >= vid.duration) currentTime = 0;
        renderFrame(ctx, vid, currentTime);
        syncUI();
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
  };
})();
