(function () {
  "use strict";

  const EXTRA_PROJECTS = [
    {
      id: "101740869",
      title: "What It's Like to Wear Glasses",
      author: "cartooncreator",
      grade: "Scratch Explore #101740869",
      category: "Animations",
      likes: 1473,
      stars: 942,
      views: 12984,
      avatarBg: "#6366f1",
      instructions: "Klik Bendera Hijau lalu tekan Spasi / Tombol Panah Kanan-Kiri (atau klik layar) untuk berpindah adegan!\nLihat perbandingan pandangan buram vs jelas, masalah hujan, dan ganti model kacamata.",
      credits: "Terinspirasi dari proyek populer Scratch Explore #101740869 oleh cartooncreator (scratch.mit.edu). Diadaptasi untuk belajar logika animasi di Ruang KKA.",
      type: "glasses"
    },
    {
      id: "118483976",
      title: "Cookie Maker!!!",
      author: "Hijaabi2004",
      grade: "Scratch Explore #118483976",
      category: "Games",
      likes: 636,
      stars: 412,
      views: 8125,
      avatarBg: "#d97706",
      instructions: "Klik Bendera Hijau lalu klik kue cokelat besar di tengah layar sebanyak-banyaknya untuk mengumpulkan skor Cookie!",
      credits: "Terinspirasi dari proyek Scratch Explore #118483976 oleh Hijaabi2004. Menerapkan logika variabel skor dan animasi ukuran sprite saat diklik.",
      type: "cookie"
    },
    {
      id: "385049415",
      title: "Banana - A Platformer v.03",
      author: "groovy-girl",
      grade: "Scratch Explore #385049415",
      category: "Games",
      likes: 1982,
      stars: 1320,
      views: 59171,
      avatarBg: "#eab308",
      instructions: "Klik Bendera Hijau! Gunakan Panah Kiri / Kanan untuk berjalan dan Spasi / Panah Atas untuk melompati rintangan merah dan mengambil pisang!",
      credits: "Terinspirasi dari proyek Scratch Explore #385049415 oleh groovy-girl. Menerapkan fisika gravitasi, lompatan, dan deteksi sentuhan.",
      type: "banana_plat"
    },
    {
      id: "552713906",
      title: "Soccer Labirynth",
      author: "Max5252",
      grade: "Scratch Explore #552713906",
      category: "Games",
      likes: 380,
      stars: 215,
      views: 4860,
      avatarBg: "#16a34a",
      instructions: "Klik Bendera Hijau! Gerakkan bola dengan tombol Panah (Atas/Bawah/Kiri/Kanan) melewati labirin menuju gawang tanpa menyentuh dinding!",
      credits: "Terinspirasi dari proyek Scratch Explore #552713906 oleh Max5252. Melatih deteksi tabrakan warna dinding labirin.",
      type: "soccer_maze"
    },
    {
      id: "579232847",
      title: "DIY Flower Garden",
      author: "sprinklequeen448",
      grade: "Scratch Explore #579232847",
      category: "Art",
      likes: 517,
      stars: 340,
      views: 3513,
      avatarBg: "#ec4899",
      instructions: "Klik Bendera Hijau, lalu klik di mana saja di atas padang rumput untuk menanam bunga warna-warni yang bermekaran!",
      credits: "Terinspirasi dari proyek Scratch Explore #579232847 oleh sprinklequeen448. Menggunakan teknik kloning posisi klik mouse.",
      type: "flower_garden"
    },
    {
      id: "611446433",
      title: "Snowflakes - Original Song + Cover",
      author: "-_Bluefox_-",
      grade: "Scratch Explore #611446433",
      category: "Music",
      likes: 489,
      stars: 310,
      views: 3730,
      avatarBg: "#0284c7",
      instructions: "Klik Bendera Hijau untuk menikmati animasi salju musim dingin dan visualizer musik interaktif!",
      credits: "Terinspirasi dari proyek Scratch Explore #611446433 oleh -_Bluefox_-. Memadukan animasi partikel salju dengan irama musik.",
      type: "snowflakes_song"
    },
    {
      id: "901234501",
      title: "Petualangan Kucing di Luar Angkasa",
      author: "Nadia & Tim KKA",
      grade: "Kelas 5 SD (Cerita Interaktif)",
      category: "Stories",
      likes: 745,
      stars: 520,
      views: 9420,
      avatarBg: "#7c3aed",
      instructions: "Klik Bendera Hijau lalu tekan Spasi atau klik layar untuk melanjutkan dialog cerita antara Kucing Astronot dan Robot Mars!",
      credits: "Proyek cerita interaktif Ruang KKA menggunakan blok Say, Broadcast, dan Switch Backdrop.",
      type: "story_space"
    },
    {
      id: "901234502",
      title: "Demo Fisika Pong Pantul",
      author: "Mentor Ruang KKA",
      grade: "Modul Tutorial Interaktif",
      category: "Tutorials",
      likes: 912,
      stars: 680,
      views: 15200,
      avatarBg: "#059669",
      instructions: "Klik Bendera Hijau! Gerakkan Panah Kiri / Kanan (atau gerakkan mouse) untuk memantulkan bola sebelum jatuh ke bawah!",
      credits: "Contoh proyek siap main dari modul Tutorial Pong Game di Ruang KKA Free Labs.",
      type: "tut_pong"
    }
  ];

  // Web Audio API Synthesizer for Music & Interactive SFX
  const sfx = {
    ac: null,
    musicTimer: null,
    noteIdx: 0,
    beatPulse: 0,
    getAC() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!this.ac) this.ac = new AC();
      if (this.ac.state === "suspended") this.ac.resume().catch(() => {});
      return this.ac;
    },
    tone(freq, dur, type, vol) {
      const ac = this.getAC();
      if (!ac) return;
      try {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = type || "sine";
        osc.frequency.setValueAtTime(freq, ac.currentTime);
        gain.gain.setValueAtTime(vol || 0.08, ac.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + (dur || 0.2));
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start();
        osc.stop(ac.currentTime + (dur || 0.2) + 0.02);
      } catch (e) {}
    },
    startSnowflakesMusic() {
      this.stopMusic();
      // Gentle winter music-box melody (C5, E5, G5, B5, A5, G5, E5, D5...)
      const notes = [523.25, 659.25, 783.99, 987.77, 880.00, 783.99, 659.25, 587.33,
                     523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 392.00];
      const playStep = () => {
        if (!window.__exploreIsRunning) return;
        const freq = notes[this.noteIdx % notes.length];
        this.tone(freq, 0.36, "triangle", 0.09);
        if (this.noteIdx % 4 === 0) this.tone(freq / 2, 0.55, "sine", 0.05);
        this.beatPulse = 1;
        this.noteIdx += 1;
      };
      playStep();
      this.musicTimer = setInterval(playStep, 340);
    },
    startSpaceMusic() {
      this.stopMusic();
      const notes = [261.63, 329.63, 392.00, 523.25, 392.00, 329.63];
      const playStep = () => {
        if (!window.__exploreIsRunning) return;
        const freq = notes[this.noteIdx % notes.length];
        this.tone(freq, 0.45, "sine", 0.055);
        this.noteIdx += 1;
      };
      playStep();
      this.musicTimer = setInterval(playStep, 480);
    },
    stopMusic() {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }
  };

  const GLASSES_STYLES = [
    { name: "Kotak", col: "#0f172a" },
    { name: "Bulat", col: "#ec4899" },
    { name: "Cat-Eye", col: "#7c3aed" },
    { name: "Aviator", col: "#0284c7" }
  ];

  function drawGlassesFrame(ctx, cx, cy, scale, styleIdx) {
    const st = GLASSES_STYLES[styleIdx || 0];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = st.col;
    ctx.fillStyle = "rgba(56, 189, 248, 0.2)";
    ctx.lineWidth = 4.5;

    if (styleIdx === 1) {
      // Bulat (Round)
      ctx.beginPath(); ctx.arc(-29, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(29, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.stroke();
    } else if (styleIdx === 2) {
      // Cat-Eye (Pointed outer corners)
      [[-1, 1], [1, 1]].forEach(([sx]) => {
        ctx.beginPath();
        ctx.moveTo(sx * 9, -6);
        ctx.lineTo(sx * 54, -17);
        ctx.quadraticCurveTo(sx * 48, 16, sx * 26, 15);
        ctx.quadraticCurveTo(sx * 10, 14, sx * 9, -6);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      });
      ctx.beginPath(); ctx.moveTo(-9, -4); ctx.lineTo(9, -4); ctx.stroke();
    } else if (styleIdx === 3) {
      // Aviator (Teardrop + double bridge)
      [[-1, 1], [1, 1]].forEach(([sx]) => {
        ctx.beginPath();
        ctx.moveTo(sx * 9, -12);
        ctx.lineTo(sx * 48, -12);
        ctx.quadraticCurveTo(sx * 52, 18, sx * 28, 20);
        ctx.quadraticCurveTo(sx * 9, 18, sx * 9, -12);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      });
      ctx.beginPath(); ctx.moveTo(-9, -12); ctx.lineTo(9, -12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-9, -5); ctx.lineTo(9, -5); ctx.stroke();
    } else {
      // Kotak Klasik (Classic Square)
      ctx.fillRect(-50, -15, 42, 30);
      ctx.strokeRect(-50, -15, 42, 30);
      ctx.fillRect(8, -15, 42, 30);
      ctx.strokeRect(8, -15, 42, 30);
      ctx.beginPath(); ctx.moveTo(-8, -2); ctx.lineTo(8, -2); ctx.stroke();
    }
    ctx.restore();
  }

  // State interaksi untuk proyek Explore
  const interact = {
    glassesSlide: 0,
    glassesStyle: 0,
    cookieCount: 0,
    cookieBounce: 0,
    popups: [],
    platX: 60,
    platY: 260,
    platVy: 0,
    platBananas: [true, true, true],
    soccerX: 60,
    soccerY: 60,
    soccerGoals: 0,
    flowers: [
      { x: 120, y: 270, col: "#ec4899", size: 1 },
      { x: 240, y: 290, col: "#f59e0b", size: 1.1 },
      { x: 360, y: 265, col: "#8b5cf6", size: 0.95 }
    ],
    storyScene: 0,
    pongPaddleX: 240,
    pongBallX: 240,
    pongBallY: 140,
    pongVx: 3.2,
    pongVy: 2.8,
    pongScore: 0,
    keys: {}
  };

  window.addEventListener("keydown", (e) => {
    interact.keys[e.key] = true;
    const detailView = document.getElementById("detailView");
    if (!detailView || detailView.style.display === "none") return;
    if ([" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
    }
    if (e.key === " ") {
      // Sparkle burst for Bread & Cheese + fireworks for Night Sky
      for (let i = 0; i < 14; i++) {
        interact.popups.push({
          x: 100 + Math.random() * 280,
          y: 120 + Math.random() * 140,
          vx: (Math.random() - 0.5) * 4,
          vy: -1.5 - Math.random() * 2.5,
          text: i % 2 === 0 ? "✨" : "⭐",
          life: 1
        });
      }
      sfx.tone(880, 0.12, "triangle", 0.06);
    }
    if (e.key === " " || e.key === "ArrowRight") {
      interact.glassesSlide = (interact.glassesSlide + 1) % 4;
      interact.storyScene = (interact.storyScene + 1) % 4;
      sfx.tone(587.33, 0.1, "sine", 0.06);
    } else if (e.key === "ArrowLeft") {
      interact.glassesSlide = (interact.glassesSlide + 3) % 4;
      interact.storyScene = (interact.storyScene + 3) % 4;
      sfx.tone(440, 0.1, "sine", 0.06);
    }
    if ((e.key === " " || e.key === "ArrowUp") && interact.platY >= 258) {
      interact.platVy = -10.5;
      sfx.tone(330, 0.12, "square", 0.05);
    }
  });

  window.addEventListener("keyup", (e) => {
    interact.keys[e.key] = false;
  });

  function bindCanvasInteractions() {
    const cvs = document.getElementById("activeCanvas");
    if (!cvs || cvs.dataset.exploreBound) return;
    cvs.dataset.exploreBound = "1";

    cvs.addEventListener("click", (e) => {
      const rect = cvs.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 480;
      const y = ((e.clientY - rect.top) / rect.height) * 360;

      if (window.__currentExploreProjId === "101740869") {
        if (interact.glassesSlide === 3 && y >= 242 && y <= 320) {
          for (let i = 0; i < 4; i++) {
            const bx = 32 + i * 108;
            if (x >= bx && x <= bx + 92) {
              interact.glassesStyle = i;
              sfx.tone(540 + i * 90, 0.1, "triangle", 0.07);
              return;
            }
          }
        }
        interact.glassesSlide = (interact.glassesSlide + 1) % 4;
        sfx.tone(587.33, 0.1, "sine", 0.06);
        return;
      }

      interact.glassesSlide = (interact.glassesSlide + 1) % 4;
      interact.storyScene = (interact.storyScene + 1) % 4;
      if (window.__currentExploreProjId === "118483976") {
        interact.cookieCount += 1;
        interact.cookieBounce = 1;
        interact.popups.push({ x, y, text: "+1 🍪", life: 1 });
        sfx.tone(660 + (interact.cookieCount % 6) * 45, 0.09, "sine", 0.07);
      } else if (window.__currentExploreProjId === "132142374" || window.__currentExploreProjId === "177834952") {
        const icon = window.__currentExploreProjId === "177834952" ? "🎆" : "✨";
        for (let i = 0; i < 8; i++) {
          interact.popups.push({
            x: x + (Math.random() - 0.5) * 30,
            y: y + (Math.random() - 0.5) * 30,
            vx: (Math.random() - 0.5) * 3.5,
            vy: -1.2 - Math.random() * 2,
            text: icon,
            life: 1
          });
        }
        sfx.tone(880, 0.12, "triangle", 0.06);
      }

      if (y > 210) {
        const cols = ["#ec4899", "#f59e0b", "#8b5cf6", "#3b82f6", "#ef4444"];
        interact.flowers.push({
          x,
          y,
          col: cols[Math.floor(Math.random() * cols.length)],
          size: 0.8 + Math.random() * 0.5
        });
        if (interact.flowers.length > 24) interact.flowers.shift();
        sfx.tone(784, 0.15, "triangle", 0.06);
      }
    });

    cvs.addEventListener("mousemove", (e) => {
      const rect = cvs.getBoundingClientRect();
      interact.pongPaddleX = ((e.clientX - rect.left) / rect.width) * cvs.width;
    });
  }

  function drawExtraScene(ctx, proj, tick, isRunning) {
    const known = ["glasses", "cookie", "banana_plat", "soccer_maze", "flower_garden", "snowflakes_song", "story_space", "tut_pong"];
    if (!proj || !known.includes(proj.type)) return false;

    const w = 480;
    const h = 360;
    const running = !!isRunning;
    ctx.save();
    ctx.scale(ctx.canvas.width / 480, ctx.canvas.height / 360);

    if (proj.type === "glasses") {
      const slide = interact.glassesSlide;
      const bgColors = ["#e0f2fe", "#fef3c7", "#dbeafe", "#f3e8ff"];
      ctx.fillStyle = bgColors[slide];
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 18px sans-serif";
      ctx.textAlign = "center";

      if (slide === 0) {
        ctx.fillText("What It's Like to Wear Glasses", w / 2, 46);
        ctx.font = "13px sans-serif";
        ctx.fillStyle = "#475569";
        ctx.fillText(`Model dipakai: ${GLASSES_STYLES[interact.glassesStyle].name} • Klik/Spasi untuk lanjut`, w / 2, 70);
        // Cute character with chosen glasses
        ctx.fillStyle = "#fde68a";
        ctx.beginPath(); ctx.arc(w / 2, 200, 66, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = "#0f172a";
        ctx.beginPath(); ctx.arc(w / 2 - 29, 193, 5, 0, Math.PI * 2); ctx.arc(w / 2 + 29, 193, 5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(w / 2, 224, 16, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
        drawGlassesFrame(ctx, w / 2, 193, 1, interact.glassesStyle);
      } else if (slide === 1) {
        ctx.fillText("Tanpa Kacamata vs Pakai Kacamata", w / 2, 42);
        // Left blurry
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(28, 70, 200, 240);
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "bold 20px sans-serif";
        ctx.fillText("BURAM 😵", 128, 185);
        // Right sharp
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(252, 70, 200, 240);
        ctx.strokeStyle = "#059669"; ctx.lineWidth = 3;
        ctx.strokeRect(252, 70, 200, 240);
        ctx.fillStyle = "#059669";
        ctx.fillText("JELAS HD! 😎", 352, 185);
      } else if (slide === 2) {
        ctx.fillText("Saat Hujan Turun... 🌧️", w / 2, 42);
        drawGlassesFrame(ctx, w / 2, 165, 1.9, interact.glassesStyle);
        // Raindrops
        ctx.fillStyle = "#3b82f6";
        for (let i = 0; i < 16; i++) {
          const rx = 40 + ((i * 37) % (w - 80));
          const ry = (70 + i * 29 + (running ? tick * 90 : 0)) % (h - 40);
          ctx.beginPath(); ctx.arc(rx, ry, 4, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        ctx.fillText("Pilih Gaya Frame Kacamata!", w / 2, 38);
        ctx.font = "12px sans-serif";
        ctx.fillStyle = "#475569";
        ctx.fillText("Klik salah satu model di bawah untuk langsung mencobanya!", w / 2, 58);

        // Character preview wearing selected frame
        ctx.fillStyle = "#fde68a";
        ctx.beginPath(); ctx.arc(w / 2, 148, 56, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = "#0f172a";
        ctx.beginPath(); ctx.arc(w / 2 - 24, 142, 4.5, 0, Math.PI * 2); ctx.arc(w / 2 + 24, 142, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(w / 2, 168, 13, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
        drawGlassesFrame(ctx, w / 2, 142, 0.88, interact.glassesStyle);

        // 4 Clickable Frame Style Cards
        GLASSES_STYLES.forEach((st, i) => {
          const bx = 32 + i * 108;
          const by = 242;
          const active = interact.glassesStyle === i;
          ctx.fillStyle = active ? "#ffffff" : "rgba(255,255,255,0.72)";
          ctx.strokeStyle = active ? st.col : "#cbd5e1";
          ctx.lineWidth = active ? 3 : 1.5;
          ctx.fillRect(bx, by, 92, 74);
          ctx.strokeRect(bx, by, 92, 74);
          drawGlassesFrame(ctx, bx + 46, by + 30, 0.58, i);
          ctx.fillStyle = "#0f172a";
          ctx.font = active ? "bold 12px sans-serif" : "12px sans-serif";
          ctx.fillText(st.name, bx + 46, by + 62);
        });
      }
      ctx.restore();
      return true;
    }

    if (proj.type === "cookie") {
      ctx.fillStyle = "#fef3c7";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#78350f";
      ctx.font = "bold 20px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`🍪 Cookies: ${interact.cookieCount}`, w / 2, 42);
      ctx.font = "13px sans-serif";
      ctx.fillText("Klik kue di bawah untuk memanggang!", w / 2, 65);

      if (interact.cookieBounce > 0) interact.cookieBounce = Math.max(0, interact.cookieBounce - 0.08);
      const sc = 1 + interact.cookieBounce * 0.14 + (running ? Math.sin(tick * 3) * 0.03 : 0);
      ctx.save();
      ctx.translate(w / 2, 200);
      ctx.scale(sc, sc);
      ctx.fillStyle = "#d97706";
      ctx.beginPath(); ctx.arc(0, 0, 82, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#92400e"; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = "#451a03";
      [[-30, -25, 11], [25, -35, 9], [35, 20, 12], [-22, 32, 10], [0, -2, 10], [-48, 8, 8]].forEach(([cx, cy, r]) => {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();

      interact.popups.forEach(p => { p.y -= 1.5; p.life -= 0.03; });
      interact.popups = interact.popups.filter(p => p.life > 0);
      interact.popups.forEach(p => {
        ctx.fillStyle = `rgba(180, 83, 9, ${p.life})`;
        ctx.font = "bold 18px sans-serif";
        ctx.fillText(p.text, p.x, p.y);
      });
      ctx.restore();
      return true;
    }

    if (proj.type === "banana_plat") {
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(0, 0, w, h);
      // Ground
      ctx.fillStyle = "#16a34a";
      ctx.fillRect(0, 290, w, 70);
      if (running) {
        if (interact.keys.ArrowRight) interact.platX = Math.min(w - 30, interact.platX + 4);
        if (interact.keys.ArrowLeft) interact.platX = Math.max(30, interact.platX - 4);
        interact.platY += interact.platVy;
        interact.platVy += 0.65;
        if (interact.platY >= 260) { interact.platY = 260; interact.platVy = 0; }
      }
      // Spike obstacle
      ctx.fillStyle = "#ef4444";
      ctx.beginPath(); ctx.moveTo(220, 290); ctx.lineTo(240, 250); ctx.lineTo(260, 290); ctx.closePath(); ctx.fill();
      // Floating bananas
      ctx.font = "24px sans-serif";
      ctx.textAlign = "center";
      [150, 290, 390].forEach((bx, i) => {
        const by = 200 + Math.sin(tick * 3 + i) * 10;
        if (interact.platBananas[i] && Math.hypot(interact.platX - bx, interact.platY - by) < 32) {
          interact.platBananas[i] = false;
          sfx.tone(880, 0.15, "triangle", 0.08);
        }
        if (interact.platBananas[i]) ctx.fillText("🍌", bx, by);
      });
      // Player cube
      ctx.fillStyle = "#facc15";
      ctx.fillRect(interact.platX - 18, interact.platY - 18, 36, 36);
      ctx.strokeStyle = "#854d0e"; ctx.lineWidth = 3;
      ctx.strokeRect(interact.platX - 18, interact.platY - 18, 36, 36);
      ctx.fillStyle = "#0f172a"; ctx.font = "bold 14px sans-serif";
      ctx.fillText("Panah Kiri/Kanan + Spasi untuk Lompat!", w / 2, 32);
      ctx.restore();
      return true;
    }

    if (proj.type === "soccer_maze") {
      ctx.fillStyle = "#dcfce7";
      ctx.fillRect(0, 0, w, h);
      if (running) {
        if (interact.keys.ArrowRight) interact.soccerX = Math.min(w - 25, interact.soccerX + 3.5);
        if (interact.keys.ArrowLeft) interact.soccerX = Math.max(25, interact.soccerX - 3.5);
        if (interact.keys.ArrowDown) interact.soccerY = Math.min(h - 25, interact.soccerY + 3.5);
        if (interact.keys.ArrowUp) interact.soccerY = Math.max(25, interact.soccerY - 3.5);
        if (interact.soccerX > 395 && interact.soccerY > 260) {
          interact.soccerGoals += 1;
          interact.soccerX = 60; interact.soccerY = 60;
          sfx.tone(523.25, 0.12, "triangle", 0.08);
          setTimeout(() => sfx.tone(783.99, 0.22, "triangle", 0.08), 110);
        }
      }
      // Maze walls
      ctx.fillStyle = "#15803d";
      ctx.fillRect(140, 0, 20, 230);
      ctx.fillRect(280, 120, 20, 240);
      // Goal
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(395, 260, 65, 70);
      ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 3;
      ctx.strokeRect(395, 260, 65, 70);
      ctx.fillStyle = "#0f172a"; ctx.font = "bold 13px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("GOAL", 427, 300);
      ctx.fillText(`Skor Gol: ${interact.soccerGoals}`, 75, 28);
      ctx.font = "26px sans-serif";
      ctx.fillText("⚽", interact.soccerX, interact.soccerY + 8);
      ctx.restore();
      return true;
    }

    if (proj.type === "flower_garden") {
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(0, 0, w, 210);
      ctx.fillStyle = "#4ade80";
      ctx.fillRect(0, 210, w, 150);
      interact.flowers.forEach((fl, idx) => {
        ctx.strokeStyle = "#15803d"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(fl.x, fl.y); ctx.lineTo(fl.x, fl.y + 38); ctx.stroke();
        ctx.fillStyle = fl.col;
        for (let a = 0; a < 5; a++) {
          const ang = (a * Math.PI * 2) / 5 + (running ? tick * 0.4 + idx : 0);
          ctx.beginPath();
          ctx.arc(fl.x + Math.cos(ang) * 12 * fl.size, fl.y + Math.sin(ang) * 12 * fl.size, 8 * fl.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#fde047";
        ctx.beginPath(); ctx.arc(fl.x, fl.y, 7 * fl.size, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = "#0f172a"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("Klik rumput untuk menanam bunga! 🌸", w / 2, 32);
      ctx.restore();
      return true;
    }

    if (proj.type === "snowflakes_song") {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#fef08a";
      ctx.beginPath(); ctx.arc(390, 70, 32, 0, Math.PI * 2); ctx.fill();
      // Music bars synced with beatPulse
      if (sfx.beatPulse > 0) sfx.beatPulse = Math.max(0, sfx.beatPulse - 0.05);
      for (let i = 0; i < 16; i++) {
        const pulse = running ? (20 + sfx.beatPulse * 35) : 0;
        const bh = 24 + Math.abs(Math.sin((running ? tick * 4 : 1) + i * 0.6)) * (70 + pulse);
        ctx.fillStyle = i % 2 === 0 ? "#38bdf8" : "#818cf8";
        ctx.fillRect(45 + i * 25, h - 40 - bh, 16, bh);
      }
      // Snowflakes
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 24; i++) {
        const sx = (i * 47 + Math.sin(tick + i) * 18) % w;
        const sy = (i * 31 + (running ? tick * 45 : 0)) % h;
        ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.font = "bold 18px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("❄️ Snowflakes Music Visualizer 🎵", w / 2, 42);
      ctx.restore();
      return true;
    }

    if (proj.type === "story_space") {
      ctx.fillStyle = "#1e1b4b";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 25; i++) {
        ctx.beginPath(); ctx.arc((i * 53) % w, (i * 37) % h, 2, 0, Math.PI * 2); ctx.fill();
      }
      const lines = [
        "🐱 Kucing: Halo Robot! Siap menjelajah Mars?",
        "🤖 Robot: Siap! Bahan bakar roket sudah penuh!",
        "🐱 Kucing: Lihat! Ada kristal bercahaya di sana!",
        "🤖 Robot: Ayo kita kumpulkan untuk penelitian!"
      ];
      ctx.font = "56px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("🐱‍🚀", 145, 220 + (running ? Math.sin(tick * 3) * 8 : 0));
      ctx.fillText("🤖", 335, 220 - (running ? Math.sin(tick * 3) * 8 : 0));
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(34, 42, w - 68, 56);
      ctx.fillStyle = "#1e1b4b"; ctx.font = "bold 14px sans-serif";
      ctx.fillText(lines[interact.storyScene], w / 2, 75);
      ctx.restore();
      return true;
    }

    if (proj.type === "tut_pong") {
      ctx.fillStyle = "#064e3b";
      ctx.fillRect(0, 0, w, h);
      if (running) {
        if (interact.keys.ArrowRight) interact.pongPaddleX = Math.min(w - 50, interact.pongPaddleX + 5);
        if (interact.keys.ArrowLeft) interact.pongPaddleX = Math.max(50, interact.pongPaddleX - 5);
        interact.pongBallX += interact.pongVx;
        interact.pongBallY += interact.pongVy;
        if (interact.pongBallX < 14 || interact.pongBallX > w - 14) interact.pongVx *= -1;
        if (interact.pongBallY < 14) interact.pongVy *= -1;
        if (interact.pongBallY > 304 && interact.pongBallY < 324 && Math.abs(interact.pongBallX - interact.pongPaddleX) < 55) {
          interact.pongVy = -Math.abs(interact.pongVy);
          interact.pongScore += 1;
          sfx.tone(620, 0.08, "square", 0.05);
        }
        if (interact.pongBallY > h + 15) {
          interact.pongBallX = 240; interact.pongBallY = 120; interact.pongScore = 0;
        }
      }
      ctx.fillStyle = "#34d399";
      ctx.fillRect(interact.pongPaddleX - 50, 314, 100, 14);
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.arc(interact.pongBallX, interact.pongBallY, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 16px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(`Skor Pantul: ${interact.pongScore}`, w / 2, 34);
      ctx.restore();
      return true;
    }

    ctx.restore();
    return false;
  }

  function installExploreExtensions() {
    if (typeof window.SCRATCH_PROJECTS === "undefined" || typeof window.drawProjectScene !== "function") return;
    if (window.__exploreExtended) return;
    window.__exploreExtended = true;

    EXTRA_PROJECTS.forEach((p) => {
      if (!window.SCRATCH_PROJECTS.some((x) => x.id === p.id)) {
        window.SCRATCH_PROJECTS.push(p);
      }
    });

    const origDraw = window.drawProjectScene;
    window.drawProjectScene = function (ctx, proj, tick) {
      if (proj && drawExtraScene(ctx, proj, tick, window.__exploreIsRunning)) return;
      const res = origDraw.call(this, ctx, proj, tick);
      if (proj && (proj.type === "bread_cheese" || proj.type === "night") && interact.popups.length) {
        ctx.save();
        ctx.scale(ctx.canvas.width / 480, ctx.canvas.height / 360);
        interact.popups.forEach((p) => {
          p.x += (p.vx || 0);
          p.y += (p.vy !== undefined ? p.vy : -1.5);
          p.life -= 0.025;
        });
        interact.popups = interact.popups.filter((p) => p.life > 0);
        interact.popups.forEach((p) => {
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.font = "22px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(p.text, p.x, p.y);
        });
        ctx.restore();
      }
      return res;
    };

    if (typeof window.openProjectDetail === "function") {
      const origOpen = window.openProjectDetail;
      window.openProjectDetail = function (id) {
        window.__exploreIsRunning = false;
        window.__currentExploreProjId = id;
        sfx.stopMusic();
        return origOpen.call(this, id);
      };
    }

    if (typeof window.resetActiveProject === "function") {
      const origReset = window.resetActiveProject;
      window.resetActiveProject = function () {
        window.__exploreIsRunning = false;
        sfx.stopMusic();
        return origReset.call(this);
      };
    }

    const startExploreRun = () => {
      window.__exploreIsRunning = true;
      if (window.__currentExploreProjId === "611446433") {
        sfx.startSnowflakesMusic();
      } else if (window.__currentExploreProjId === "901234501") {
        sfx.startSpaceMusic();
      } else {
        sfx.tone(523.25, 0.09, "triangle", 0.05);
        setTimeout(() => sfx.tone(659.25, 0.12, "triangle", 0.05), 80);
      }
    };
    const stopExploreRun = () => {
      window.__exploreIsRunning = false;
      sfx.stopMusic();
    };

    // Track running state via Scratch Stage Green Flag, Giant Overlay, and Red Stop
    const greenFlagBtn = document.getElementById("btnGreenFlag");
    const giantFlag = document.getElementById("giantFlagOverlay");
    const redStopBtn = document.getElementById("btnRedStop");
    if (greenFlagBtn) greenFlagBtn.addEventListener("click", startExploreRun);
    if (giantFlag) giantFlag.addEventListener("click", startExploreRun);
    if (redStopBtn) redStopBtn.addEventListener("click", stopExploreRun);

    bindCanvasInteractions();
    if (typeof window.renderExploreGrid === "function") {
      window.renderExploreGrid("All");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installExploreExtensions);
  } else {
    installExploreExtensions();
  }
})();
