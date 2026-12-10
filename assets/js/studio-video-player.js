(function () {
  "use strict";

  const STUDIO_THEMES = {
    st1: {
      scene: "autumn",
      steps: [
        { label: "1. Pilih Latar Musim Gugur", caption: "Pilih Backdrop taman atau hutan, lalu tambahkan sprite daun gugur yang jatuh perlahan." },
        { label: "2. Buat Daun Berjatuhan", caption: "Gunakan blok 'change y by (-4)' dan 'if on edge, bounce' atau reset ke atas layar." },
        { label: "3. Tambahkan Ucapan Syukur", caption: "Gunakan blok 'say [Terima kasih!] for (2) secs' saat karakter diklik!" }
      ]
    },
    st2: {
      scene: "yoyo",
      steps: [
        { label: "1. Gambar Sprite Yo-Yo", caption: "Buat lingkaran warna-warni di Paint Editor dan pastikan titik tengahnya tepat di (+)!" },
        { label: "2. Efek Memutar & Memantul", caption: "Gabungkan blok 'turn 15 degrees' dan 'glide' naik-turun mengikuti garis tali." },
        { label: "3. Kontrol dengan Mouse", caption: "Gunakan 'go to x: (mouse x) y: (mouse y)' agar yo-yo mengikuti gerakan tanganmu!" }
      ]
    },
    st3: {
      scene: "cafe",
      steps: [
        { label: "1. Desain Menu Kafe", caption: "Tambahkan sprite cangkir kopi, croissant, dan kue di atas meja kafe." },
        { label: "2. Efek Uap Hangat", caption: "Buat kostum uap tipis dan ubah efek 'ghost' dari 0 ke 100 agar tampak mengepul." },
        { label: "3. Kasir & Pesanan", caption: "Gunakan blok 'ask [Mau pesan apa?] and wait' untuk melayani pelanggan kafe!" }
      ]
    },
    st4: {
      scene: "castle",
      steps: [
        { label: "1. Latar Kastil Dongeng", caption: "Pilih backdrop Kastil dan masukkan karakter Unicorn atau Ksatria." },
        { label: "2. Efek Kilau Ajaib", caption: "Gunakan 'create clone of myself' pada sprite bintang untuk membuat jejak sihir." },
        { label: "3. Cerita Interaktif", caption: "Pakai blok 'broadcast [bab2]' untuk berpindah adegan cerita secara otomatis!" }
      ]
    },
    st5: {
      scene: "gem",
      steps: [
        { label: "1. Eksplorasi Ide Unik", caption: "Di studio ini, semua proyek kreatif yang jarang dilihat mendapat sorotan utama!" },
        { label: "2. Gabungkan Sprite Tak Terduga", caption: "Coba padukan karakter monyet dengan bintang luar angkasa dan efek suara lucu." },
        { label: "3. Bagikan Karyamu", caption: "Klik Simpan Proyek di Free Labs dan tunjukkan hasil kodingmu ke teman-teman!" }
      ]
    },
    st6: {
      scene: "contest",
      steps: [
        { label: "1. Pilih Tema Lomba", caption: "Buat game, animasi, atau seni digital sesuai tema kontes bulanan Ruang KKA." },
        { label: "2. Tambahkan Skor & Piala", caption: "Buat variabel 'Skor' dan tampilkan sprite Piala saat pemain mencapai target!" },
        { label: "3. Efek Selebrasi", caption: "Putar suara 'cheer' dan ubah warna efek confetti saat menang!" }
      ]
    },
    st7: {
      scene: "cats",
      steps: [
        { label: "1. Pilih Karakter Kucing", caption: "Gunakan Scratch Cat atau gambar kucing lucumu sendiri dengan 2 kostum berjalan." },
        { label: "2. Suara Meow & Gerak", caption: "Pasang blok 'when this sprite clicked' → 'play sound [Meow]' + 'next costume'." },
        { label: "3. Tambahkan Jejak Kaki", caption: "Gunakan ekstensi Pen atau klon jejak kaki kucing saat kucing berjalan di panggung!" }
      ]
    },
    st8: {
      scene: "warrior",
      steps: [
        { label: "1. Siapkan Kucing Petualang", caption: "Gambar pedang kecil atau tameng sebagai aksesori pada kostum karakter kucing." },
        { label: "2. Kontrol Gerak & Serang", caption: "Gunakan tombol Panah untuk bergerak dan tombol Spasi untuk mengganti kostum aksi!" },
        { label: "3. Rintangan & Skor", caption: "Tambahkan blok 'if touching [musuh]' untuk menghitung poin petualangan." }
      ]
    }
  };

  function getStudioTheme(st) {
    if (STUDIO_THEMES[st.id]) return STUDIO_THEMES[st.id];
    return {
      scene: "cats",
      steps: [
        { label: "1. Pilih Tema Studio", caption: `Studio "${st.title}" berisi ${st.count} inspirasi karya interaktif dari kreator.` },
        { label: "2. Susun Blok Dasar", caption: "Mulai dengan blok 'when green flag clicked', 'forever', dan 'move (10) steps'." },
        { label: "3. Kreasikan Gayamu", caption: "Tambahkan kostum, efek suara, dan latar agar proyekmu makin hidup di Free Labs!" }
      ]
    };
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

  function drawBlock(ctx, x, y, w, h, color, label) {
    ctx.save();
    ctx.fillStyle = color;
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.22)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 18px system-ui, sans-serif";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText(label, x + 16, y + h / 2);
    ctx.restore();
  }

  function drawStudioFrame(ctx, st, theme, t) {
    const W = 1280, H = 720;
    const stepIdx = Math.min(theme.steps.length - 1, Math.floor(t / 6));

    // Background gradient using studio color
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = st.bgColor || "#057a55";
    ctx.fillRect(0, 0, W, 62);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px system-ui, sans-serif";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText(`Studio: ${st.title}  •  ${st.count}`, 28, 31);

    const pillText = theme.steps[stepIdx].label;
    ctx.font = "bold 15px system-ui, sans-serif";
    const pillW = Math.min(360, ctx.measureText(pillText).width + 28);
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    roundRect(ctx, W - pillW - 24, 14, pillW, 34, 17);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(pillText, W - pillW - 10, 31);

    // Stage preview box (left) & Scratch blocks (right)
    ctx.fillStyle = "#f8fafc";
    roundRect(ctx, 40, 86, W - 80, H - 150, 18);
    ctx.fill();

    // Inner Scratch Stage
    ctx.fillStyle = st.bgColor || "#059669";
    roundRect(ctx, 72, 118, 600, 440, 14);
    ctx.fill();

    // Floating particles in stage
    for (let i = 0; i < 12; i++) {
      const px = 110 + ((i * 53 + t * 35) % 520);
      const py = 150 + ((i * 41 + Math.sin(t * 2 + i) * 40 + 200) % 360);
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.beginPath();
      ctx.arc(px, py, 6 + (i % 4) * 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Animated Studio Mascot / Emoji on Stage
    const bounceY = Math.sin(t * 3.5) * 18;
    const rot = Math.sin(t * 2) * 0.08;
    ctx.save();
    ctx.translate(372, 338 + bounceY);
    ctx.rotate(rot);
    ctx.font = "110px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(st.thumbEmoji || "🐱 ✨", 0, 0);
    ctx.restore();

    // Speech bubble on step 2+
    if (stepIdx >= 1) {
      ctx.fillStyle = "#ffffff";
      roundRect(ctx, 220, 142, 300, 56, 16);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`Ayo buat karya ${st.title}!`, 370, 170);
    }

    // Right side Scratch blocks demonstration
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 20px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("Contoh Susunan Blok Scratch:", 710, 145);

    const blocks = [
      ["#ffbf00", "when green flag clicked"],
      ["#ffab19", "forever"],
      ["#4c97ff", "move (10) steps"],
      ["#9966ff", "next costume"],
      ["#cf63cf", "play sound [Meow v]"]
    ];
    blocks.forEach(([col, lbl], idx) => {
      const highlight = idx === (stepIdx + 1) % blocks.length;
      const bx = idx >= 2 ? 740 : 710;
      const by = 185 + idx * 66;
      if (highlight) {
        ctx.fillStyle = "rgba(16, 185, 129, 0.25)";
        roundRect(ctx, bx - 6, by - 6, 462, 62, 12);
        ctx.fill();
      }
      drawBlock(ctx, bx, by, 450, 50, col, lbl);
    });
  }

  function ensureStudioModal() {
    let backdrop = document.getElementById("studioVideoModalBackdrop");
    if (backdrop) return backdrop;

    const style = document.createElement("style");
    style.textContent = `
      .st-vid-backdrop{position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.72);backdrop-filter:blur(5px);display:none;align-items:center;justify-content:center;padding:16px}
      .st-vid-backdrop.open{display:flex}
      .st-vid-modal{width:100%;max-width:600px;background:#ffffff;border:2px solid #057a55;border-radius:14px;overflow:hidden;box-shadow:0 22px 55px rgba(15,23,42,.4);color:#1e293b;font-family:inherit}
      .st-vid-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px;background:#057a55;color:#fff}
      .st-vid-head h4{margin:0;font-size:.96rem;font-weight:800}
      .st-vid-dots{display:flex;align-items:center;gap:5px}
      .st-vid-dot{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.38);border:none;padding:0;cursor:pointer;transition:all .15s}
      .st-vid-dot.active{width:18px;border-radius:4px;background:#ffffff}
      .st-vid-close{background:rgba(255,255,255,.18);border:none;color:#fff;width:28px;height:28px;border-radius:7px;cursor:pointer;font-size:1.1rem;display:flex;align-items:center;justify-content:center}
      .st-vid-video-wrap{position:relative;background:#0f172a;aspect-ratio:16/9;width:100%;overflow:hidden}
      .st-vid-video-wrap canvas{width:100%;height:100%;display:block}
      .st-vid-subtitle{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);max-width:90%;background:rgba(15,23,42,.86);color:#fff;padding:6px 12px;border-radius:8px;font-size:.8rem;line-height:1.35;text-align:center;border:1px solid rgba(255,255,255,.15);pointer-events:none;transition:opacity .15s}
      .st-vid-subtitle.hidden{opacity:0}
      .st-vid-controls{display:flex;align-items:center;gap:8px;padding:8px 14px;background:#1e293b;color:#f8fafc}
      .st-vid-btn{background:rgba(255,255,255,.12);border:none;color:#f8fafc;height:28px;min-width:28px;padding:0 8px;border-radius:6px;cursor:pointer;font-size:.76rem;font-weight:700;display:inline-flex;align-items:center;justify-content:center}
      .st-vid-btn:hover{background:rgba(255,255,255,.22)}
      .st-vid-btn.active{background:#059669;color:#fff}
      .st-vid-seek{flex:1;height:5px;accent-color:#10b981;cursor:pointer}
      .st-vid-time{font-size:.74rem;color:#cbd5e1;font-variant-numeric:tabular-nums;min-width:68px;text-align:center}
      .st-vid-step-panel{padding:20px 22px;background:#ffffff}
      .st-vid-step-visual{width:100%;height:175px;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;margin-bottom:14px;background:#f1f5f9}
      .st-vid-step-visual canvas{width:100%;height:100%;display:block}
      .st-vid-step-title{font-size:1rem;font-weight:800;color:#0f172a;margin:0 0 6px}
      .st-vid-step-desc{font-size:.88rem;line-height:1.5;color:#475569;margin:0}
      .st-vid-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 16px;background:#f8fafc;border-top:1px solid #e2e8f0}
      .st-vid-nav{background:#059669;color:#fff;border:none;padding:7px 14px;border-radius:999px;font-size:.8rem;font-weight:700;cursor:pointer}
      .st-vid-nav:disabled{opacity:.4;cursor:not-allowed}
      .st-vid-try{color:#057a55;text-decoration:none;font-weight:700;font-size:.8rem}
    `;
    document.head.appendChild(style);

    backdrop = document.createElement("div");
    backdrop.id = "studioVideoModalBackdrop";
    backdrop.className = "st-vid-backdrop";
    backdrop.innerHTML = `
      <div class="st-vid-modal" role="dialog" aria-modal="true" aria-labelledby="stVidTitle">
        <div class="st-vid-head">
          <h4 id="stVidTitle">Studio Tutorial</h4>
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="st-vid-dots" id="stVidDots"></div>
            <button type="button" class="st-vid-close" id="stVidClose" aria-label="Tutup">&times;</button>
          </div>
        </div>
        <div id="stVidVideoSlide">
          <div class="st-vid-video-wrap" id="stVidWrap">
            <canvas id="stVidCanvas" width="1280" height="720"></canvas>
            <div class="st-vid-subtitle" id="stVidSubtitle"></div>
          </div>
          <div class="st-vid-controls">
            <button type="button" class="st-vid-btn" id="stVidPlay" title="Putar / Jeda">⏸</button>
            <input type="range" class="st-vid-seek" id="stVidSeek" min="0" max="18" step="0.05" value="0">
            <span class="st-vid-time" id="stVidTime">0:00 / 0:18</span>
            <button type="button" class="st-vid-btn active" id="stVidAudio" title="Suara Narasi">🔊</button>
            <button type="button" class="st-vid-btn active" id="stVidCC" title="Subtitle">CC</button>
            <button type="button" class="st-vid-btn" id="stVidSpeed" title="Kecepatan">1x</button>
            <button type="button" class="st-vid-btn" id="stVidFs" title="Layar Penuh">⛶</button>
          </div>
        </div>
        <div id="stVidStepSlide" class="st-vid-step-panel" style="display:none;">
          <div class="st-vid-step-visual"><canvas id="stStepCanvas" width="960" height="360"></canvas></div>
          <h5 class="st-vid-step-title" id="stStepTitle"></h5>
          <p class="st-vid-step-desc" id="stStepDesc"></p>
        </div>
        <div class="st-vid-foot">
          <button type="button" class="st-vid-nav" id="stVidPrev">◀ Sebelumnya</button>
          <a href="/tools/Scratch/index.html" class="st-vid-try">Coba di Free Labs →</a>
          <button type="button" class="st-vid-nav" id="stVidNext">Lanjut ▶</button>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);
    return backdrop;
  }

  let stRafId = null;

  function openStudioVideo(st) {
    const theme = getStudioTheme(st);
    const backdrop = ensureStudioModal();
    const titleEl = document.getElementById("stVidTitle");
    const dotsEl = document.getElementById("stVidDots");
    const videoSlide = document.getElementById("stVidVideoSlide");
    const stepSlide = document.getElementById("stVidStepSlide");
    const stepTitleEl = document.getElementById("stStepTitle");
    const stepDescEl = document.getElementById("stStepDesc");
    const stepCanvas = document.getElementById("stStepCanvas");
    const stepCtx = stepCanvas.getContext("2d");
    const prevBtn = document.getElementById("stVidPrev");
    const nextBtn = document.getElementById("stVidNext");
    const subEl = document.getElementById("stVidSubtitle");
    const playBtn = document.getElementById("stVidPlay");
    const seekEl = document.getElementById("stVidSeek");
    const timeEl = document.getElementById("stVidTime");
    const audioBtn = document.getElementById("stVidAudio");
    const ccBtn = document.getElementById("stVidCC");
    const speedBtn = document.getElementById("stVidSpeed");
    const fsBtn = document.getElementById("stVidFs");
    const wrapEl = document.getElementById("stVidWrap");
    const canvas = document.getElementById("stVidCanvas");
    const ctx = canvas.getContext("2d");

    titleEl.textContent = `${st.title} (${st.count})`;
    const duration = 18;
    const totalSlides = theme.steps.length;
    let slideIdx = 0;
    let currentTime = 0;
    let playing = true;
    let speed = 1;
    let showCC = true;
    let soundOn = true;
    let lastSpokenIdx = -1;
    let lastTs = performance.now();

    const stopSpeech = () => {
      try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    };

    const speakText = (text) => {
      if (!soundOn) return;
      stopSpeech();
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
        `<button type="button" class="st-vid-dot ${i === slideIdx ? "active" : ""}" data-s="${i}"></button>`
      ).join("");
      dotsEl.querySelectorAll(".st-vid-dot").forEach(d => {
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
        const s = theme.steps[slideIdx - 1];
        stepTitleEl.textContent = s.label;
        stepDescEl.textContent = s.caption;
        const tmp = document.createElement("canvas");
        tmp.width = 1280; tmp.height = 720;
        drawStudioFrame(tmp.getContext("2d"), st, theme, (slideIdx - 1) * 6 + 2);
        stepCtx.clearRect(0, 0, stepCanvas.width, stepCanvas.height);
        stepCtx.drawImage(tmp, 40, 86, 1200, 560, 0, 0, stepCanvas.width, stepCanvas.height);
        speakText(s.caption);
      }
    };

    const close = () => {
      if (stRafId) cancelAnimationFrame(stRafId);
      stRafId = null;
      stopSpeech();
      backdrop.classList.remove("open");
    };

    prevBtn.onclick = () => { if (slideIdx > 0) renderSlide(slideIdx - 1); };
    nextBtn.onclick = () => {
      if (slideIdx < totalSlides) renderSlide(slideIdx + 1);
      else close();
    };

    seekEl.max = duration;
    audioBtn.classList.add("active");
    audioBtn.textContent = "🔊";
    ccBtn.classList.add("active");
    subEl.classList.remove("hidden");
    speedBtn.textContent = "1x";
    playBtn.textContent = "⏸";

    const fmt = s => `0:${Math.floor(s % 60) < 10 ? "0" : ""}${Math.floor(s % 60)}`;
    const syncUI = () => {
      if (slideIdx !== 0) return;
      seekEl.value = currentTime;
      timeEl.textContent = `${fmt(currentTime)} / ${fmt(duration)}`;
      const cIdx = Math.min(theme.steps.length - 1, Math.floor(currentTime / 6));
      subEl.textContent = theme.steps[cIdx].caption;
      if (playing && cIdx !== lastSpokenIdx) {
        lastSpokenIdx = cIdx;
        speakText(theme.steps[cIdx].caption);
      }
    };

    playBtn.onclick = () => {
      playing = !playing;
      playBtn.textContent = playing ? "⏸" : "▶";
      lastTs = performance.now();
      if (!playing) stopSpeech(); else lastSpokenIdx = -1;
    };
    seekEl.oninput = () => {
      currentTime = parseFloat(seekEl.value) || 0;
      lastSpokenIdx = -1;
      syncUI();
      drawStudioFrame(ctx, st, theme, currentTime);
    };
    audioBtn.onclick = () => {
      soundOn = !soundOn;
      audioBtn.classList.toggle("active", soundOn);
      audioBtn.textContent = soundOn ? "🔊" : "🔇";
      if (!soundOn) stopSpeech(); else lastSpokenIdx = -1;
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
      if (!document.fullscreenElement) { if (wrapEl.requestFullscreen) wrapEl.requestFullscreen(); }
      else { if (document.exitFullscreen) document.exitFullscreen(); }
    };

    document.getElementById("stVidClose").onclick = close;
    backdrop.onclick = e => { if (e.target === backdrop) close(); };
    backdrop.classList.add("open");
    renderSlide(0);
    if (stRafId) cancelAnimationFrame(stRafId);

    const loop = (now) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      if (slideIdx === 0 && playing) {
        currentTime += dt * speed;
        if (currentTime >= duration) currentTime = 0;
        drawStudioFrame(ctx, st, theme, currentTime);
        syncUI();
      }
      stRafId = requestAnimationFrame(loop);
    };
    stRafId = requestAnimationFrame(loop);
  }

  // Interactive state for all Ruang KKA projects (night, forest, dance, battle, hair, calc, candle)
  const designState = {
    hairColor: "#ec4899",
    bubbles: [],
    calcExpr: "12 + 8",
    calcAns: "20",
    mouseX: 240,
    mouseY: 180,
    fireworks: [],
    danceMove: 0,
    battleP1: { x: 110, y: 185, score: 0 },
    battleP2: { x: 370, y: 185, score: 0 },
    battleOrb: { x: 240, y: 185 },
    keys: {},
    embers: []
  };

  function playDesignBeep(freq, dur, type, vol) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!window.__designAC) window.__designAC = new AC();
      const ac = window.__designAC;
      if (ac.state === "suspended") ac.resume().catch(() => {});
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, ac.currentTime);
      g.gain.setValueAtTime(vol || 0.06, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + (dur || 0.14));
      osc.connect(g); g.connect(ac.destination);
      osc.start(); osc.stop(ac.currentTime + (dur || 0.14) + 0.02);
    } catch (e) {}
  }

  let danceMusicTimer = null;
  let danceStepIdx = 0;

  function stopDanceMusic() {
    if (danceMusicTimer) {
      clearInterval(danceMusicTimer);
      danceMusicTimer = null;
    }
  }

  function startDanceMusic() {
    stopDanceMusic();
    const bass = [130.81, 130.81, 155.56, 174.61, 196.00, 174.61, 155.56, 146.83];
    const lead = [523.25, 0, 622.25, 587.33, 523.25, 698.46, 622.25, 0];
    const step = () => {
      const detailView = document.getElementById("detailView");
      if (!detailView || detailView.style.display === "none") {
        stopDanceMusic();
        return;
      }
      const i = danceStepIdx % bass.length;
      // Kick / bass pulse
      playDesignBeep(bass[i], 0.16, "triangle", 0.08);
      // Synth melody
      if (lead[i]) playDesignBeep(lead[i], 0.12, "square", 0.035);
      danceStepIdx += 1;
    };
    step();
    danceMusicTimer = setInterval(step, 240);
  }

  function spawnFirework(x, y) {
    const cols = ["#fb7185", "#fbbf24", "#34d399", "#38bdf8", "#c084fc", "#f97316"];
    const baseCol = cols[Math.floor(Math.random() * cols.length)];
    for (let i = 0; i < 22; i++) {
      const ang = (Math.PI * 2 * i) / 22 + (Math.random() - 0.5) * 0.2;
      const spd = 1.6 + Math.random() * 2.6;
      designState.fireworks.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        col: i % 3 === 0 ? "#ffffff" : baseCol,
        life: 1
      });
    }
    playDesignBeep(520 + Math.random() * 260, 0.18, "triangle", 0.07);
  }

  function evalCalcExpr() {
    try {
      const safe = designState.calcExpr.replace(/×/g, "*").replace(/[^0-9+\-*/. ]/g, "");
      if (!safe.trim()) { designState.calcAns = "0"; return; }
      const val = Function(`"use strict"; return (${safe})`)();
      designState.calcAns = Number.isFinite(val) ? String(Math.round(val * 100) / 100) : "Err";
    } catch {
      designState.calcAns = "Err";
    }
  }

  function bindDesignCanvasInteractions() {
    const cvs = document.getElementById("activeCanvas");
    if (!cvs || cvs.dataset.designBound) return;
    cvs.dataset.designBound = "1";

    cvs.addEventListener("mousemove", (e) => {
      const rect = cvs.getBoundingClientRect();
      designState.mouseX = ((e.clientX - rect.left) / rect.width) * 480;
      designState.mouseY = ((e.clientY - rect.top) / rect.height) * 360;
    });

    cvs.addEventListener("click", (e) => {
      const rect = cvs.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 480;
      const y = ((e.clientY - rect.top) / rect.height) * 360;

      // Fireworks for Kamakura Night Sky (anywhere in sky)
      if (y < 290) {
        spawnFirework(x, y);
      }

      // Hair Dye palette & Keramas button
      const hairCols = ["#ec4899", "#8b5cf6", "#06b6d4", "#f59e0b"];
      hairCols.forEach((c, i) => {
        if (Math.hypot(x - (110 + i * 62), y - 300) <= 22) {
          designState.hairColor = c;
          playDesignBeep(660 + i * 60, 0.1, "sine", 0.06);
        }
      });
      if (x >= 345 && x <= 445 && y >= 282 && y <= 318) {
        designState.hairColor = "#334155";
        playDesignBeep(480, 0.16, "triangle", 0.06);
        for (let i = 0; i < 12; i++) {
          designState.bubbles.push({
            x: 180 + Math.random() * 120,
            y: 130 + Math.random() * 70,
            r: 4 + Math.random() * 6,
            life: 1
          });
        }
      }

      // Calculator keypad clicks (shifted slightly right so mascot fits on left)
      const keys = ["7", "8", "9", "+", "4", "5", "6", "-", "1", "2", "3", "×", "C", "0", "=", "/"];
      keys.forEach((k, i) => {
        const kx = 198 + (i % 4) * 46;
        const ky = 132 + Math.floor(i / 4) * 44;
        if (x >= kx && x <= kx + 38 && y >= ky && y <= ky + 36) {
          playDesignBeep(560, 0.07, "sine", 0.05);
          if (k === "C") {
            designState.calcExpr = "";
            designState.calcAns = "0";
          } else if (k === "=") {
            evalCalcExpr();
          } else {
            const add = ["+", "-", "×", "/"].includes(k) ? ` ${k} ` : k;
            designState.calcExpr = (designState.calcExpr + add).slice(0, 16);
            evalCalcExpr();
          }
        }
      });
    });

    if (!window.__designKeyBound) {
      window.__designKeyBound = true;
      window.addEventListener("keydown", (e) => {
        designState.keys[e.key.toLowerCase()] = true;
        designState.keys[e.key] = true;
        const detailView = document.getElementById("detailView");
        if (!detailView || detailView.style.display === "none") return;

        // Dance Tour Left/Right
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          designState.danceMove = (designState.danceMove + (e.key === "ArrowRight" ? 1 : 3)) % 4;
          playDesignBeep(440 + designState.danceMove * 90, 0.11, "square", 0.04);
        }

        // Calculator keyboard typing
        if (/^[0-9]$/.test(e.key)) {
          designState.calcExpr = (designState.calcExpr + e.key).slice(0, 16);
          evalCalcExpr();
        } else if (["+", "-", "*", "/"].includes(e.key)) {
          const sym = e.key === "*" ? "×" : e.key;
          designState.calcExpr = (designState.calcExpr + ` ${sym} `).slice(0, 16);
        } else if (e.key === "Enter" || e.key === "=") {
          evalCalcExpr();
        } else if (e.key === "Backspace") {
          designState.calcExpr = designState.calcExpr.trimEnd().slice(0, -1).trimEnd();
          evalCalcExpr();
        } else if (e.key.toLowerCase() === "c") {
          designState.calcExpr = "";
          designState.calcAns = "0";
        }
      });
      window.addEventListener("keyup", (e) => {
        designState.keys[e.key.toLowerCase()] = false;
        designState.keys[e.key] = false;
      });
    }
  }

  // Crisp thumbnails + interactive animations for all Ruang KKA projects
  function drawDesignStudioScene(ctx, proj, tick) {
    if (!proj || !["night", "forest", "dance", "battle", "hair", "calc", "candle"].includes(proj.type)) return false;
    const w = 480, h = 360;
    const isThumb = ctx.canvas.id !== "activeCanvas";
    ctx.save();
    ctx.scale(ctx.canvas.width / 480, ctx.canvas.height / 360);

    if (proj.type === "night") {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#0f172a"); g.addColorStop(1, "#312e81");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // Moon & twinkling stars
      ctx.fillStyle = "#fef08a";
      ctx.beginPath(); ctx.arc(380, 78, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 22; i++) {
        ctx.beginPath();
        ctx.arc((i * 53) % w, (i * 29) % 210, 1.5 + Math.abs(Math.sin(tick * 2 + i)) * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      // Shooting star when running
      if (!isThumb && tick > 0) {
        const sx = ((tick * 160) % (w + 180)) - 60;
        const sy = 30 + ((tick * 55) % 130);
        ctx.strokeStyle = "rgba(254, 240, 138, 0.85)";
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 48, sy - 18); ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(sx, sy, 3.5, 0, Math.PI * 2); ctx.fill();
      }
      // Mt Fuji silhouette + Torii gate
      ctx.fillStyle = "#1e1b4b";
      ctx.beginPath(); ctx.moveTo(40, h); ctx.lineTo(180, 175); ctx.lineTo(320, h); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(320, 240, 14, 120); ctx.fillRect(400, 240, 14, 120);
      ctx.fillRect(304, 240, 126, 14); ctx.fillRect(312, 265, 110, 10);

      // Interactive Fireworks particles
      if (!isThumb) {
        designState.fireworks.forEach((fw) => {
          fw.x += fw.vx;
          fw.y += fw.vy;
          fw.vy += 0.04;
          fw.life -= 0.022;
        });
        designState.fireworks = designState.fireworks.filter((fw) => fw.life > 0);
        designState.fireworks.forEach((fw) => {
          ctx.globalAlpha = Math.max(0, fw.life);
          ctx.fillStyle = fw.col;
          ctx.beginPath(); ctx.arc(fw.x, fw.y, 3.5, 0, Math.PI * 2); ctx.fill();
        });
        ctx.globalAlpha = 1;
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.font = "12px sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("✨ Klik area langit untuk kembang api!", 14, 24);
      }
    } else if (proj.type === "forest") {
      ctx.fillStyle = "#1e293b"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 20px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("FOREST FOG - DIENG", w / 2, 46);
      const shiftX = isThumb ? 0 : ((designState.mouseX - 240) / 240) * 35;
      const shiftY = isThumb ? 0 : ((designState.mouseY - 180) / 180) * 18;
      for (let i = -30; i < w + 40; i += 35) {
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.moveTo(i + shiftX * 0.6, h);
        ctx.lineTo(i + 15 + shiftX * 0.6, h - 160);
        ctx.lineTo(i + 30 + shiftX * 0.6, h);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
      ctx.fillRect(-40, h * 0.45 + Math.sin(tick) * 10 + shiftY, w + 80, 70);
      ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
      ctx.fillRect(-40, h * 0.62 - shiftY * 0.7, w + 80, 55);
    } else if (proj.type === "dance") {
      ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, w, h);
      // Disco floor tiles
      const tileCols = ["#ec4899", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b"];
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = tileCols[(i + designState.danceMove + Math.floor(tick * 2)) % tileCols.length];
        ctx.globalAlpha = 0.28;
        ctx.fillRect(i * 80, 260, 78, 100);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#34d399"; ctx.font = "bold 20px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("DANCE TOUR! STREET BEATS", w / 2, 46);
      const poses = ["🕺", "💃", "🤸", "🕺"];
      const bounce = !isThumb && tick > 0 ? Math.abs(Math.sin(tick * 5)) * 18 : 0;
      const tilt = designState.danceMove === 1 ? -0.18 : designState.danceMove === 2 ? 0.18 : 0;
      ctx.save();
      ctx.translate(w / 2, h * 0.6 - bounce);
      ctx.rotate(tilt);
      ctx.font = "84px sans-serif";
      ctx.fillText(poses[designState.danceMove], 0, 0);
      ctx.restore();
      ctx.font = "22px sans-serif"; ctx.fillStyle = "#fde047";
      ctx.fillText(`🎵 Gerakan #${designState.danceMove + 1} (Panah Kiri/Kanan)`, w / 2, 322);
    } else if (proj.type === "battle") {
      ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#10b981"; ctx.font = "bold 18px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(`MINI BATTLE  •  🔴 ${designState.battleP1.score}  vs  ${designState.battleP2.score} 🔵`, w / 2, 36);

      if (!isThumb && tick > 0) {
        const spd = 4.2;
        if (designState.keys["w"]) designState.battleP1.y -= spd;
        if (designState.keys["s"]) designState.battleP1.y += spd;
        if (designState.keys["a"]) designState.battleP1.x -= spd;
        if (designState.keys["d"]) designState.battleP1.x += spd;
        if (designState.keys["ArrowUp"]) designState.battleP2.y -= spd;
        if (designState.keys["ArrowDown"]) designState.battleP2.y += spd;
        if (designState.keys["ArrowLeft"]) designState.battleP2.x -= spd;
        if (designState.keys["ArrowRight"]) designState.battleP2.x += spd;

        [designState.battleP1, designState.battleP2].forEach((p) => {
          p.x = Math.max(26, Math.min(w - 26, p.x));
          p.y = Math.max(66, Math.min(h - 26, p.y));
        });

        const checkOrb = (p) => {
          if (Math.hypot(p.x - designState.battleOrb.x, p.y - designState.battleOrb.y) < 34) {
            p.score += 1;
            designState.battleOrb.x = 60 + Math.random() * 360;
            designState.battleOrb.y = 80 + Math.random() * 230;
            playDesignBeep(784, 0.14, "triangle", 0.07);
          }
        };
        checkOrb(designState.battleP1);
        checkOrb(designState.battleP2);
      }

      // Energy orb
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.arc(designState.battleOrb.x, designState.battleOrb.y, 14 + Math.sin(tick * 6) * 2, 0, Math.PI * 2); ctx.fill();
      ctx.font = "20px sans-serif"; ctx.fillText("⚡", designState.battleOrb.x, designState.battleOrb.y + 7);

      // Players
      ctx.font = "44px sans-serif";
      ctx.fillText("🔴", designState.battleP1.x, designState.battleP1.y + 15);
      ctx.fillText("🔵", designState.battleP2.x, designState.battleP2.y + 15);
      ctx.fillStyle = "#94a3b8"; ctx.font = "11px sans-serif";
      ctx.fillText("Merah: WASD  |  Biru: Tombol Panah", w / 2, h - 12);
    } else if (proj.type === "hair") {
      ctx.fillStyle = "#fdf2f8"; ctx.fillRect(0, 0, w, h);
      const hairCols = ["#ec4899", "#8b5cf6", "#06b6d4", "#f59e0b"];
      ctx.fillStyle = designState.hairColor;
      ctx.beginPath(); ctx.arc(w / 2, 155, 76, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fde68a";
      ctx.beginPath(); ctx.arc(w / 2, 165, 52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath(); ctx.arc(w / 2 - 18, 160, 5, 0, Math.PI * 2); ctx.arc(w / 2 + 18, 160, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(w / 2, 182, 12, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();

      designState.bubbles.forEach((b) => { b.y -= 1.2; b.life -= 0.025; });
      designState.bubbles = designState.bubbles.filter((b) => b.life > 0);
      designState.bubbles.forEach((b) => {
        ctx.fillStyle = `rgba(56, 189, 248, ${b.life * 0.7})`;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
      });

      hairCols.forEach((c, i) => {
        const px = 110 + i * 62;
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.arc(px, 300, 18, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = designState.hairColor === c ? "#0f172a" : "#ffffff";
        ctx.lineWidth = designState.hairColor === c ? 4 : 3;
        ctx.stroke();
      });

      ctx.fillStyle = "#0284c7";
      roundRect(ctx, 345, 282, 100, 36, 18); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("🧼 Keramas", 395, 300);
    } else if (proj.type === "calc") {
      ctx.fillStyle = "#ecfdf5"; ctx.fillRect(0, 0, w, h);
      // Cute mascot character answering on left
      ctx.fillStyle = "#ffab19"; ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(92, 235, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath(); ctx.arc(80, 228, 4, 0, Math.PI * 2); ctx.arc(104, 228, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(92, 240, 8, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      // Speech bubble
      ctx.fillStyle = "#ffffff";
      roundRect(ctx, 24, 128, 136, 52, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#065f46"; ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("Hasilnya:", 92, 146);
      ctx.font = "bold 17px monospace";
      ctx.fillText(designState.calcAns, 92, 166);

      // Calculator body on right
      ctx.fillStyle = "#0f172a";
      roundRect(ctx, 180, 32, 220, 298, 20); ctx.fill();
      ctx.fillStyle = "#a7f3d0";
      roundRect(ctx, 198, 50, 184, 64, 10); ctx.fill();
      ctx.fillStyle = "#065f46"; ctx.font = "bold 15px monospace"; ctx.textAlign = "right";
      ctx.fillText(designState.calcExpr || "0", 372, 74);
      ctx.font = "bold 24px monospace";
      ctx.fillText("= " + designState.calcAns, 372, 102);

      const keys = ["7", "8", "9", "+", "4", "5", "6", "-", "1", "2", "3", "×", "C", "0", "=", "/"];
      keys.forEach((k, i) => {
        const kx = 198 + (i % 4) * 46;
        const ky = 132 + Math.floor(i / 4) * 44;
        ctx.fillStyle = k === "=" ? "#059669" : k === "C" ? "#ef4444" : ["+", "-", "×", "/"].includes(k) ? "#10b981" : "#334155";
        roundRect(ctx, kx, ky, 38, 36, 8); ctx.fill();
        ctx.fillStyle = "#ffffff"; ctx.font = "bold 16px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(k, kx + 19, ky + 23);
      });
    } else if (proj.type === "candle") {
      ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, w, h);
      const wind = isThumb ? 0 : ((designState.mouseX - 240) / 240) * 16;
      const sway = Math.sin(tick * 4) * 4 + wind;
      const g = ctx.createRadialGradient(w / 2 + sway, 155, 8, w / 2, 155, 130);
      g.addColorStop(0, "rgba(251, 146, 60, 0.7)");
      g.addColorStop(1, "rgba(15, 23, 42, 0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#f8fafc";
      roundRect(ctx, 210, 190, 60, 135, 8); ctx.fill();
      ctx.fillStyle = "#fb923c";
      ctx.beginPath(); ctx.ellipse(240 + sway, 155, 16, 32, sway * 0.02, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath(); ctx.ellipse(240 + sway, 162, 8, 18, 0, 0, Math.PI * 2); ctx.fill();
      if (!isThumb && Math.random() < 0.35) {
        designState.embers.push({ x: 240 + sway, y: 138, vx: wind * 0.12 + (Math.random() - 0.5), vy: -1.4 - Math.random(), life: 1 });
      }
      designState.embers.forEach((em) => { em.x += em.vx; em.y += em.vy; em.life -= 0.025; });
      designState.embers = designState.embers.filter((em) => em.life > 0);
      designState.embers.forEach((em) => {
        ctx.fillStyle = `rgba(254, 240, 138, ${em.life})`;
        ctx.beginPath(); ctx.arc(em.x, em.y, 2.5, 0, Math.PI * 2); ctx.fill();
      });
    }

    ctx.restore();
    return true;
  }

  function drawStudioThumbArtwork(ctx, st, W, H) {
    ctx.save();
    ctx.scale(W / 320, H / 220);
    const w = 320, h = 220;

    // Helper for small crisp Scratch blocks on thumbnails
    const miniBlock = (x, y, bw, bh, col, txt) => {
      ctx.fillStyle = col;
      roundRect(ctx, x, y, bw, bh, 6);
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.18)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(txt, x + 10, y + bh / 2 + 0.5);
    };

    // Helper for cute Scratch-style cat
    const drawCat = (cx, cy, sc, furCol, happy) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sc, sc);
      ctx.fillStyle = furCol;
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 2.8;
      // Ears
      ctx.beginPath(); ctx.moveTo(-34, -18); ctx.lineTo(-40, -52); ctx.lineTo(-10, -34); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(34, -18); ctx.lineTo(40, -52); ctx.lineTo(10, -34); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Inner ears
      ctx.fillStyle = "#fda4af";
      ctx.beginPath(); ctx.moveTo(-30, -24); ctx.lineTo(-34, -43); ctx.lineTo(-16, -32); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(30, -24); ctx.lineTo(34, -43); ctx.lineTo(16, -32); ctx.closePath(); ctx.fill();
      // Head
      ctx.fillStyle = furCol;
      ctx.beginPath(); ctx.ellipse(0, 0, 42, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Cheeks
      ctx.fillStyle = "rgba(244, 114, 182, 0.45)";
      ctx.beginPath(); ctx.ellipse(-24, 9, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(24, 9, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
      // Eyes
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(-13, -5, 8.5, 10.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(13, -5, 8.5, 10.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath(); ctx.arc(-11, -4, 4, 0, Math.PI * 2); ctx.arc(15, -4, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(-12.5, -6, 1.5, 0, Math.PI * 2); ctx.arc(13.5, -6, 1.5, 0, Math.PI * 2); ctx.fill();
      // Nose & smile
      ctx.fillStyle = "#fb7185";
      ctx.beginPath(); ctx.ellipse(0, 4, 4.5, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      if (happy) {
        ctx.arc(-5, 9, 5, 0, Math.PI);
        ctx.arc(5, 9, 5, 0, Math.PI);
      } else {
        ctx.arc(0, 7, 9, 0.15 * Math.PI, 0.85 * Math.PI);
      }
      ctx.stroke();
      // Whiskers
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-28, 2); ctx.lineTo(-46, -2);
      ctx.moveTo(-28, 8); ctx.lineTo(-46, 10);
      ctx.moveTo(28, 2); ctx.lineTo(46, -2);
      ctx.moveTo(28, 8); ctx.lineTo(46, 10);
      ctx.stroke();
      ctx.restore();
    };

    switch (st.id) {
      case "st1": { // Thanksgiving Studio - Warm Autumn & Pumpkin Pie
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#fef3c7"); g.addColorStop(1, "#fdba74");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        // Rolling autumn hill
        ctx.fillStyle = "#d97706";
        ctx.beginPath(); ctx.ellipse(160, 225, 220, 75, 0, 0, Math.PI * 2); ctx.fill();
        // Maple leaves
        [["#dc2626", 52, 48, -0.3], ["#ea580c", 268, 56, 0.4], ["#b45309", 242, 138, -0.2]].forEach(([c, lx, ly, rot]) => {
          ctx.save(); ctx.translate(lx, ly); ctx.rotate(rot);
          ctx.fillStyle = c;
          ctx.beginPath(); ctx.ellipse(0, 0, 14, 7, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(0, 0, 7, 14, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });
        // Cute Pumpkin
        ctx.fillStyle = "#ea580c"; ctx.strokeStyle = "#7c2d12"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(160, 135, 52, 40, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#f97316";
        ctx.beginPath(); ctx.ellipse(160, 135, 32, 41, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#15803d";
        roundRect(ctx, 154, 82, 12, 16, 4); ctx.fill(); ctx.stroke();
        // Happy face on pumpkin
        ctx.fillStyle = "#451a03";
        ctx.beginPath(); ctx.arc(146, 130, 4.5, 0, Math.PI * 2); ctx.arc(174, 130, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(160, 140, 10, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
        break;
      }
      case "st2": { // ★ Yo-Yos ★ - Sky Blue & Spinning Yo-Yo
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, "#bae6fd"); g.addColorStop(1, "#38bdf8");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        // Starburst rays
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.arc(50 + i * 48, 40 + (i % 2) * 120, 12, 0, Math.PI * 2); ctx.fill();
        }
        // String
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(160, 0); ctx.quadraticCurveTo(185, 60, 160, 122); ctx.stroke();
        // Yo-Yo disc
        ctx.fillStyle = "#ef4444"; ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(160, 128, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath(); ctx.arc(160, 128, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#0284c7";
        ctx.beginPath(); ctx.arc(160, 128, 12, 0, Math.PI * 2); ctx.fill();
        // Motion arcs
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(160, 128, 60, -0.4, 0.6); ctx.stroke();
        ctx.beginPath(); ctx.arc(160, 128, 60, Math.PI - 0.6, Math.PI + 0.4); ctx.stroke();
        break;
      }
      case "st3": { // In the Café ☕ - Cozy Café Table, Latte Art & Croissant
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#fef3c7"); g.addColorStop(1, "#fde68a");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        // Striped café awning at top
        for (let i = 0; i < 8; i++) {
          ctx.fillStyle = i % 2 === 0 ? "#b45309" : "#fffbeb";
          ctx.fillRect(i * 40, 0, 40, 26);
          ctx.beginPath(); ctx.arc(i * 40 + 20, 26, 20, 0, Math.PI); ctx.fill();
        }
        // Wooden table
        ctx.fillStyle = "#92400e";
        ctx.fillRect(0, 152, w, 68);
        ctx.fillStyle = "#b45309";
        ctx.fillRect(0, 146, w, 10);
        // Saucer & Coffee Cup
        ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#451a03"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(115, 162, 46, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(152, 134, 13, -Math.PI / 2, Math.PI / 2); ctx.stroke();
        ctx.fillStyle = "#ffffff";
        roundRect(ctx, 82, 108, 66, 50, 14); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#78350f";
        ctx.beginPath(); ctx.ellipse(115, 112, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
        // Heart latte art
        ctx.fillStyle = "#fef3c7";
        ctx.beginPath(); ctx.arc(111, 111, 4, 0, Math.PI * 2); ctx.arc(119, 111, 4, 0, Math.PI * 2); ctx.fill();
        // Steam
        ctx.strokeStyle = "#d97706"; ctx.lineWidth = 2.5;
        [102, 116, 130].forEach((sx) => {
          ctx.beginPath(); ctx.moveTo(sx, 96); ctx.quadraticCurveTo(sx - 6, 82, sx + 4, 68); ctx.stroke();
        });
        // Croissant on plate
        ctx.fillStyle = "#f8fafc"; ctx.strokeStyle = "#451a03";
        ctx.beginPath(); ctx.ellipse(225, 162, 44, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath(); ctx.ellipse(225, 146, 32, 16, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(212, 133); ctx.lineTo(216, 159); ctx.moveTo(234, 132); ctx.lineTo(232, 159); ctx.stroke();
        break;
      }
      case "st4": { // Once Upon a Time - Fairy Tale Castle & Rainbow Sky
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#4c1d95"); g.addColorStop(1, "#a855f7");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        // Crescent Moon & Stars
        ctx.fillStyle = "#fef08a";
        ctx.beginPath(); ctx.arc(62, 52, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#4c1d95";
        ctx.beginPath(); ctx.arc(70, 46, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fde047";
        [[250, 42], [282, 74], [112, 34], [218, 56]].forEach(([sx, sy]) => {
          ctx.beginPath(); ctx.arc(sx, sy, 3.5, 0, Math.PI * 2); ctx.fill();
        });
        // Hills
        ctx.fillStyle = "#10b981";
        ctx.beginPath(); ctx.ellipse(160, 225, 210, 62, 0, 0, Math.PI * 2); ctx.fill();
        // Fairy Tale Castle
        ctx.fillStyle = "#f8fafc"; ctx.strokeStyle = "#312e81"; ctx.lineWidth = 2.2;
        ctx.fillRect(112, 106, 96, 84); ctx.strokeRect(112, 106, 96, 84);
        ctx.fillRect(94, 90, 24, 100); ctx.strokeRect(94, 90, 24, 100);
        ctx.fillRect(202, 90, 24, 100); ctx.strokeRect(202, 90, 24, 100);
        ctx.fillRect(142, 70, 36, 120); ctx.strokeRect(142, 70, 36, 120);
        // Roofs
        ctx.fillStyle = "#ec4899";
        [[90, 90, 122, 90, 106, 56], [198, 90, 230, 90, 214, 56], [138, 70, 182, 70, 160, 34]].forEach(([x1, y1, x2, y2, x3, y3]) => {
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill(); ctx.stroke();
        });
        // Arched Gate
        ctx.fillStyle = "#78350f";
        ctx.beginPath(); ctx.arc(160, 164, 15, Math.PI, 0); ctx.lineTo(175, 190); ctx.lineTo(145, 190); ctx.closePath(); ctx.fill();
        break;
      }
      case "st5": { // non popular projects - Vibrant Scratch Blocks & Hidden Gem
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, "#fff7ed"); g.addColorStop(1, "#fed7aa");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        // Decorative diamond/gem glow
        ctx.fillStyle = "#38bdf8"; ctx.strokeStyle = "#0369a1"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(256, 48); ctx.lineTo(286, 76); ctx.lineTo(256, 114); ctx.lineTo(226, 76); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#bae6fd";
        ctx.beginPath(); ctx.moveTo(256, 48); ctx.lineTo(270, 76); ctx.lineTo(256, 114); ctx.lineTo(242, 76); ctx.closePath(); ctx.fill();
        // Crisp properly-sized Scratch blocks
        miniBlock(24, 38, 176, 34, "#ffbf00", "when flag clicked");
        miniBlock(40, 78, 164, 34, "#4c97ff", "move (10) steps");
        miniBlock(40, 118, 164, 34, "#9966ff", "next costume");
        miniBlock(40, 158, 178, 34, "#cf63cf", "play sound [Pop]");
        break;
      }
      case "st6": { // ★Open Contests★ - Golden Trophy & Confetti Stage
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, "#ffe4e6"); g.addColorStop(1, "#fda4af");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        // Confetti
        [["#f59e0b", 48, 42], ["#3b82f6", 262, 48], ["#10b981", 66, 148], ["#8b5cf6", 252, 138], ["#ef4444", 110, 34]].forEach(([c, cx, cy]) => {
          ctx.fillStyle = c;
          ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
        });
        // Trophy
        ctx.fillStyle = "#fbbf24"; ctx.strokeStyle = "#92400e"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(116, 86, 22, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
        ctx.beginPath(); ctx.arc(204, 86, 22, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(118, 52); ctx.lineTo(202, 52); ctx.quadraticCurveTo(196, 128, 160, 132); ctx.quadraticCurveTo(124, 128, 118, 52); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillRect(150, 132, 20, 28); ctx.strokeRect(150, 132, 20, 28);
        ctx.fillStyle = "#78350f";
        roundRect(ctx, 122, 158, 76, 22, 6); ctx.fill(); ctx.stroke();
        // Star on trophy
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 26px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("★", 160, 90);
        break;
      }
      case "st7": // Cats!
      case "st10": { // CATS!!!!!!!!!!!!!!!!
        const g = ctx.createLinearGradient(0, 0, w, h);
        if (st.id === "st7") { g.addColorStop(0, "#d1fae5"); g.addColorStop(1, "#6ee7b7"); }
        else { g.addColorStop(0, "#e0f2fe"); g.addColorStop(1, "#7dd3fc"); }
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        drawCat(96, 126, 0.72, "#f9a8d4", true);
        drawCat(224, 126, 0.72, "#fde047", false);
        drawCat(160, 102, 0.96, st.id === "st7" ? "#ffab19" : "#ffffff", true);
        break;
      }
      case "st8": { // Warrior Cats
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#1e293b"); g.addColorStop(1, "#475569");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        // Full moon behind
        ctx.fillStyle = "#fef9c3";
        ctx.beginPath(); ctx.arc(160, 92, 60, 0, Math.PI * 2); ctx.fill();
        // Warrior cat
        drawCat(160, 116, 0.92, "#94a3b8", false);
        // Sword accent
        ctx.save(); ctx.translate(232, 126); ctx.rotate(0.45);
        ctx.fillStyle = "#e2e8f0"; ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 2;
        roundRect(ctx, -5, -48, 10, 56, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fbbf24";
        roundRect(ctx, -16, 4, 32, 8, 3); ctx.fill(); ctx.stroke();
        ctx.restore();
        break;
      }
      case "st9": { // Animal Lovers
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#fef9c3"); g.addColorStop(1, "#86efac");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        // Cute Puppy + Cat duo
        drawCat(114, 116, 0.82, "#ffab19", true);
        // Cute Bunny/Puppy on right
        ctx.save(); ctx.translate(212, 120);
        ctx.fillStyle = "#d97706"; ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(-28, -8, 12, 26, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(28, -8, 12, 26, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fde68a";
        ctx.beginPath(); ctx.ellipse(0, 0, 34, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#0f172a";
        ctx.beginPath(); ctx.arc(-11, -4, 4, 0, Math.PI * 2); ctx.arc(11, -4, 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, 5, 5, 3.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        break;
      }
      case "st11": { // Recognition of Unpopular - Rocket Launch
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#0f172a"); g.addColorStop(1, "#312e81");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#ffffff";
        [[42, 40], [88, 130], [268, 52], [234, 152], [116, 30]].forEach(([sx, sy]) => {
          ctx.beginPath(); ctx.arc(sx, sy, 2.5, 0, Math.PI * 2); ctx.fill();
        });
        ctx.save(); ctx.translate(160, 108); ctx.rotate(0.35);
        // Flame
        ctx.fillStyle = "#f97316";
        ctx.beginPath(); ctx.moveTo(-12, 36); ctx.lineTo(0, 68); ctx.lineTo(12, 36); ctx.closePath(); ctx.fill();
        // Rocket body
        ctx.fillStyle = "#f8fafc"; ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(0, 0, 22, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ef4444";
        ctx.beginPath(); ctx.moveTo(-18, -14); ctx.lineTo(18, -14); ctx.lineTo(0, -44); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath(); ctx.arc(0, 2, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
        break;
      }
      default: { // st12 Scratch Programming Playground
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, "#ccfbf1"); g.addColorStop(1, "#5eead4");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        miniBlock(22, 36, 168, 34, "#ffbf00", "when flag clicked");
        miniBlock(36, 76, 158, 34, "#4c97ff", "move (10) steps");
        miniBlock(36, 116, 158, 34, "#9966ff", "say [Halo!]");
        miniBlock(36, 156, 158, 34, "#059669", "forever");
        drawCat(246, 114, 0.72, "#ffab19", true);
        break;
      }
    }

    // Crisp Studio pill badge in bottom-right
    const pw = 84, ph = 22;
    ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
    roundRect(ctx, w - pw - 10, h - ph - 10, pw, ph, 11);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`📁 ${st.count}`, w - pw / 2 - 10, h - ph / 2 - 9);

    ctx.restore();
  }

  function decorateStudioCards() {
    if (typeof window.SCRATCH_STUDIOS === "undefined") return;
    const renderThumbInto = (selector) => {
      document.querySelectorAll(selector).forEach((card) => {
        const m = (card.getAttribute("onclick") || "").match(/openStudioDetail\(['"]([^'"]+)['"]\)/);
        if (!m) return;
        const st = window.SCRATCH_STUDIOS.find((s) => s.id === m[1]);
        if (!st) return;
        const thumb = card.querySelector(".feed-item-thumb, .studio-thumb");
        if (!thumb || thumb.querySelector("canvas.st-thumb-canvas")) return;
        thumb.innerHTML = "";
        thumb.style.padding = "0";
        thumb.style.overflow = "hidden";
        const cvs = document.createElement("canvas");
        cvs.className = "st-thumb-canvas";
        cvs.width = 320;
        cvs.height = 220;
        cvs.style.width = "100%";
        cvs.style.height = "100%";
        cvs.style.display = "block";
        thumb.appendChild(cvs);
        drawStudioThumbArtwork(cvs.getContext("2d"), st, 320, 220, 0);
      });
    };
    renderThumbInto("#featuredStudiosTrack .feed-item-card");
    renderThumbInto("#studiosGrid .studio-card");
  }

  const STUDIO_DESCS = {
    st1: "Selamat datang di Thanksgiving Studio! Di sini siswa Ruang KKA berbagi animasi musim gugur, cerita rasa syukur, dan kreasi daun berjatuhan menggunakan blok Scratch.",
    st2: "Koleksi karya interaktif bertema Yo-Yo & fisika pantulan tali! Pelajari cara memutar sprite tepat di titik tengahnya dan mengikuti gerakan mouse.",
    st3: "In the Café ☕ memuat simulasi kafe interaktif, game meracik kopi, kue croissant, dan animasi uap hangat dengan efek transparansi.",
    st4: "Once Upon a Time adalah studio cerita dongeng interaktif: kastil, naga, unicorn, dan petualangan pilihan ganda menggunakan blok Broadcast!",
    st5: "Studio ini merayakan karya-karya unik dan kreatif yang jarang terlihat namun punya ide brilian. Yuk eksplorasi dan remix proyek favoritmu!",
    st6: "★Open Contests★ adalah tempat lomba bulanan kreator muda! Buat game atau animasimu, tambahkan sistem skor, dan raih piala juara!",
    st7: "Cats! Studio khusus pecinta kucing — dari animasi kucing berjalan, efek suara meow, hingga petualangan kucing di luar angkasa.",
    st8: "Warrior Cats menghadirkan game petualangan dan cerita epik karakter kucing pemberani dengan kontrol tombol panah dan animasi kostum aksi.",
    st9: "Animal Lovers mengumpulkan proyek edukasi tentang hewan peliharaan dan satwa liar yang lucu dan interaktif.",
    st10: "CATS!!!!!!!!!!!!!!!! adalah galeri super ceria berisi puluhan kreasi kucing warna-warni hasil desain vektor Paint Editor.",
    st11: "Recognition of Unpopular membantu kreator pemula agar karya pertamanya dilihat, diapresiasi, dan di-remix oleh teman-teman lain.",
    st12: "Scratch Programming Playground adalah taman bermain koding utama Ruang KKA untuk mencoba game, kalkulator, musik, dan eksperimen fisika!"
  };

  function getStudioProjects(st) {
    const all = Array.isArray(window.SCRATCH_PROJECTS) ? window.SCRATCH_PROJECTS : [];
    if (!all.length) return [];
    // Pick a diverse, deterministic set of 6 projects for each studio
    const idxOffset = Math.max(0, (window.SCRATCH_STUDIOS || []).findIndex(s => s.id === st.id));
    const picked = [];
    for (let i = 0; i < Math.min(6, all.length); i++) {
      picked.push(all[(idxOffset * 2 + i) % all.length]);
    }
    return picked;
  }

  function hideStudioDetailView() {
    const el = document.getElementById("studioDetailView");
    if (el) el.style.display = "none";
  }

  function ensureStudioPage() {
    let view = document.getElementById("studioDetailView");
    if (view) return view;

    const style = document.createElement("style");
    style.textContent = `
      .studio-page-wrap{max-width:1180px;margin:28px auto 60px;padding:0 20px;display:grid;grid-template-columns:290px 1fr;gap:28px;align-items:start}
      .studio-sidebar{background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:18px;box-shadow:0 4px 16px rgba(15,23,42,.05)}
      .studio-cover-box{width:100%;aspect-ratio:16/11;border-radius:12px;overflow:hidden;margin-bottom:14px;border:1px solid #cbd5e1}
      .studio-cover-box canvas{width:100%;height:100%;display:block}
      .studio-side-title{font-size:1.2rem;font-weight:800;color:#0f172a;margin:0 0 6px}
      .studio-side-meta{font-size:.8rem;color:#64748b;margin-bottom:12px;display:flex;flex-wrap:wrap;gap:8px}
      .studio-side-desc{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px;font-size:.84rem;line-height:1.55;color:#334155;max-height:190px;overflow-y:auto;margin-bottom:14px}
      .studio-side-actions{display:flex;flex-direction:column;gap:8px}
      .studio-btn-video{background:#057a55;color:#fff;border:none;padding:10px 14px;border-radius:10px;font-weight:700;font-size:.85rem;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}
      .studio-btn-video:hover{background:#047857}
      .studio-btn-back{background:#f1f5f9;color:#334155;border:1px solid #cbd5e1;padding:9px 14px;border-radius:10px;font-weight:700;font-size:.82rem;cursor:pointer}
      .studio-btn-back:hover{background:#e2e8f0}
      .studio-main-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;padding-bottom:12px;border-bottom:2px solid #e2e8f0}
      .studio-main-head h2{margin:0;font-size:1.3rem;font-weight:800;color:#0f172a;display:flex;align-items:center;gap:10px}
      .studio-count-pill{background:#ecfdf5;color:#057a55;border:1px solid #a7f3d0;padding:3px 10px;border-radius:999px;font-size:.76rem;font-weight:700}
      .studio-proj-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
      @media(max-width:920px){.studio-page-wrap{grid-template-columns:1fr}.studio-proj-grid{grid-template-columns:repeat(2,1fr)}}
      @media(max-width:560px){.studio-proj-grid{grid-template-columns:1fr}}
    `;
    document.head.appendChild(style);

    view = document.createElement("div");
    view.id = "studioDetailView";
    view.style.display = "none";
    const anchor = document.getElementById("detailView") || document.getElementById("exploreView");
    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(view, anchor.nextSibling);
    } else {
      document.body.appendChild(view);
    }
    return view;
  }

  function openStudioPage(st) {
    const view = ensureStudioPage();
    ["homeView", "exploreView", "detailView", "ideasView", "pricingView"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.display = "none";
    });
    if (typeof window.resetActiveProject === "function") {
      try { window.resetActiveProject(); } catch (e) {}
    }

    const projects = getStudioProjects(st);
    const desc = STUDIO_DESCS[st.id] || `Studio "${st.title}" berisi ${st.count} karya interaktif kreatif yang dibuat dengan Scratch di Ruang KKA.`;

    view.innerHTML = `
      <div class="studio-page-wrap">
        <aside class="studio-sidebar">
          <div class="studio-cover-box"><canvas id="stPageCover" width="320" height="220"></canvas></div>
          <h2 class="studio-side-title">${st.title}</h2>
          <div class="studio-side-meta">
            <span>👤 ${st.creator || "Ruang KKA"}</span>
            <span>•</span>
            <span>📁 ${st.count}</span>
          </div>
          <div class="studio-side-desc">
            <p style="margin:0 0 8px;">${desc}</p>
            <p style="margin:0;color:#64748b;font-size:.78rem;">Klik salah satu karya di sebelah kanan untuk memainkannya langsung, atau tonton video panduan studio di bawah ini.</p>
          </div>
          <div class="studio-side-actions">
            <button type="button" class="studio-btn-video" id="stPageWatchVideo">▶ Tonton Video Tutorial Studio</button>
            <button type="button" class="studio-btn-back" id="stPageBack">← Kembali ke Galeri</button>
          </div>
        </aside>
        <section>
          <div class="studio-main-head">
            <h2>Karya <span class="studio-count-pill">${projects.length} Pilihan</span></h2>
            <span style="font-size:.82rem;color:#64748b;">Diperbarui 9 Des 2026</span>
          </div>
          <div class="studio-proj-grid" id="stPageGrid">
            ${projects.map((p) => `
              <div class="scratch-card" onclick="openProjectDetail('${p.id}')">
                <div class="card-thumb">
                  <canvas id="st_proj_${p.id}" width="240" height="175"></canvas>
                </div>
                <div class="card-info">
                  <div class="author-icon" style="background: ${p.avatarBg}20; color: ${p.avatarBg};">${(p.author || "R")[0].toUpperCase()}</div>
                  <div class="card-texts">
                    <div class="card-proj-title">${p.title}</div>
                    <div class="card-proj-author">${p.author}</div>
                  </div>
                </div>
              </div>
            `).join("")}
          </div>
        </section>
      </div>
    `;
    view.style.display = "block";
    window.scrollTo({ top: 0, behavior: "smooth" });

    const coverCvs = document.getElementById("stPageCover");
    if (coverCvs) drawStudioThumbArtwork(coverCvs.getContext("2d"), st, 320, 220, 0);

    document.getElementById("stPageWatchVideo").onclick = () => openStudioVideo(st);
    document.getElementById("stPageBack").onclick = () => {
      if (typeof window.showHomeView === "function") window.showHomeView();
    };

    setTimeout(() => {
      projects.forEach((p) => {
        const cvs = document.getElementById(`st_proj_${p.id}`);
        if (cvs && typeof window.drawProjectScene === "function") {
          window.drawProjectScene(cvs.getContext("2d"), p, 0);
        }
      });
    }, 30);
  }

  function initStudioPlayer() {
    ["showHomeView", "showExploreView", "showIdeasView", "showPricingView", "openProjectDetail"].forEach((fn) => {
      if (typeof window[fn] === "function" && !window[fn].__stWrapped) {
        const orig = window[fn];
        window[fn] = function () {
          hideStudioDetailView();
          return orig.apply(this, arguments);
        };
        window[fn].__stWrapped = true;
      }
    });

    if (typeof window.SCRATCH_STUDIOS !== "undefined") {
      window.openStudioDetail = function (id) {
        const st = window.SCRATCH_STUDIOS.find((s) => s.id === id);
        if (st) openStudioPage(st);
      };
      ["renderStudiosGrid", "renderHomeFeed", "switchExploreTab"].forEach((fn) => {
        if (typeof window[fn] === "function" && !window[fn].__stThumbHooked) {
          const orig = window[fn];
          window[fn] = function () {
            const res = orig.apply(this, arguments);
            setTimeout(decorateStudioCards, 20);
            return res;
          };
          window[fn].__stThumbHooked = true;
        }
      });
      decorateStudioCards();
      setTimeout(decorateStudioCards, 150);
    }

    if (typeof window.openProjectDetail === "function" && !window.openProjectDetail.__danceHooked) {
      const origOpenProj = window.openProjectDetail;
      window.openProjectDetail = function (id) {
        window.__currentDesignProjId = id;
        stopDanceMusic();
        const seeBtn = document.querySelector("#detailView .btn-see-inside");
        if (seeBtn) seeBtn.href = `/tools/Scratch/index.html?project_id=${encodeURIComponent(id)}`;
        return origOpenProj.apply(this, arguments);
      };
      window.openProjectDetail.__danceHooked = true;
    }

    if (typeof window.resetActiveProject === "function" && !window.resetActiveProject.__danceHooked) {
      const origResetProj = window.resetActiveProject;
      window.resetActiveProject = function () {
        stopDanceMusic();
        return origResetProj.apply(this, arguments);
      };
      window.resetActiveProject.__danceHooked = true;
    }

    const startDanceIfActive = () => {
      const id = window.__currentDesignProjId;
      if (id === "155632190") {
        startDanceMusic();
      } else if (id === "177834952") {
        // Soft Japanese pentatonic chime for Kamakura Night Sky
        playDesignBeep(587.33, 0.25, "sine", 0.06);
        setTimeout(() => playDesignBeep(880, 0.3, "sine", 0.05), 140);
      } else if (id === "144216877") {
        // Soft forest wind chime
        playDesignBeep(392.00, 0.35, "sine", 0.05);
        setTimeout(() => playDesignBeep(493.88, 0.35, "sine", 0.04), 160);
      } else if (id === "166723841") {
        // 2-Player Battle arcade start fanfare
        playDesignBeep(440, 0.1, "square", 0.04);
        setTimeout(() => playDesignBeep(554.37, 0.1, "square", 0.04), 90);
        setTimeout(() => playDesignBeep(659.25, 0.18, "square", 0.05), 180);
      }
    };
    const gf = document.getElementById("btnGreenFlag");
    const gfo = document.getElementById("giantFlagOverlay");
    const rs = document.getElementById("btnRedStop");
    if (gf && !gf.dataset.danceBound) { gf.dataset.danceBound = "1"; gf.addEventListener("click", startDanceIfActive); }
    if (gfo && !gfo.dataset.danceBound) { gfo.dataset.danceBound = "1"; gfo.addEventListener("click", startDanceIfActive); }
    if (rs && !rs.dataset.danceBound) { rs.dataset.danceBound = "1"; rs.addEventListener("click", stopDanceMusic); }

    bindDesignCanvasInteractions();

    if (typeof window.drawProjectScene === "function" && !window.__designSceneHooked) {
      window.__designSceneHooked = true;
      const prevDraw = window.drawProjectScene;
      window.drawProjectScene = function (ctx, proj, tick) {
        if (proj && drawDesignStudioScene(ctx, proj, tick)) return;
        return prevDraw.call(this, ctx, proj, tick);
      };

      if (typeof window.SCRATCH_PROJECTS !== "undefined") {
        window.SCRATCH_PROJECTS.slice(1, 9).forEach((p) => {
          const cvs = document.getElementById(`home_d_${p.id}`);
          if (cvs) window.drawProjectScene(cvs.getContext("2d"), p, 0);
        });
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initStudioPlayer);
  } else {
    initStudioPlayer();
  }
})();
