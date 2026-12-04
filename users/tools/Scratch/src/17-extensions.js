// ============================================================
// FITUR EKSTENSI ALA SCRATCH 3.0 (CHOOSE AN EXTENSION)
// ============================================================

(function initScratchExtensions() {

  state.activeExtensions = state.activeExtensions || [];
  state.pen = state.pen || { isDown: false, color: "#0000ff", size: 1 };
  state.music = state.music || { tempo: 60, instrument: 1 };
  state.tts = state.tts || { voice: "alto", lang: "id" };
  state.physics = state.physics || {
    enabled: false,
    gravity: 1,
    vx: 0,
    vy: 0,
    bounce: 0.4,
    groundY: -120
  };
  state.aiVision = state.aiVision || {
    cameraOn: false,
    voiceOn: false,
    gesture: "none",
    handX: 0,
    handY: 0,
    lastSpeech: ""
  };

  // ---------- AI VISION (CAMERA + HAND GESTURE + VOICE COMMAND) ----------
  let aiStream = null;
  let aiSpeechRec = null;
  let aiWidgetEl = null;

  function ensureAiWidget() {
    if (aiWidgetEl) return aiWidgetEl;
    const stageWrapper = document.querySelector(".stage-wrapper");
    if (!stageWrapper) return null;

    aiWidgetEl = document.createElement("div");
    aiWidgetEl.id = "ai-vision-widget";
    aiWidgetEl.className = "ai-vision-widget";
    aiWidgetEl.innerHTML = `
      <div class="ai-cam-box" id="ai-cam-box" style="display:none;">
        <video id="ai-cam-video" autoplay playsinline muted></video>
        <div class="ai-cam-gestures">
          <button type="button" data-g="open" title="Open Palm">✋</button>
          <button type="button" data-g="fist" title="Fist">✊</button>
          <button type="button" data-g="peace" title="Peace">✌️</button>
          <button type="button" data-g="thumbs" title="Thumbs Up">👍</button>
        </div>
      </div>
      <div class="ai-voice-box" id="ai-voice-box" style="display:none;">
        <span class="ai-voice-dot"></span>
        <span id="ai-voice-status">Listening...</span>
      </div>
    `;
    stageWrapper.appendChild(aiWidgetEl);

    aiWidgetEl.querySelectorAll(".ai-cam-gestures button").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const g = btn.dataset.g;
        if (typeof window.triggerAiGesture === "function") window.triggerAiGesture(g);
      });
    });

    const camBox = aiWidgetEl.querySelector("#ai-cam-box");
    camBox.addEventListener("pointermove", (e) => {
      const r = camBox.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 480 - 240;
      const ny = 180 - ((e.clientY - r.top) / r.height) * 360;
      state.aiVision.handX = Math.round(nx);
      state.aiVision.handY = Math.round(ny);
    });

    return aiWidgetEl;
  }

  window.startAiCamera = async function() {
    state.aiVision.cameraOn = true;
    const w = ensureAiWidget();
    if (!w) return;
    const camBox = w.querySelector("#ai-cam-box");
    const vid = w.querySelector("#ai-cam-video");
    if (camBox) camBox.style.display = "flex";
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && vid) {
      try {
        aiStream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 }, audio: false });
        vid.srcObject = aiStream;
      } catch (err) {
        // Fallback: tetap tampilkan box gestur simulasi jika kamera tidak tersedia
      }
    }
  };

  window.stopAiCamera = function() {
    state.aiVision.cameraOn = false;
    if (aiStream) {
      aiStream.getTracks().forEach(t => t.stop());
      aiStream = null;
    }
    if (aiWidgetEl) {
      const camBox = aiWidgetEl.querySelector("#ai-cam-box");
      if (camBox) camBox.style.display = "none";
    }
  };

  window.startAiVoice = function() {
    state.aiVision.voiceOn = true;
    const w = ensureAiWidget();
    if (w) {
      const vb = w.querySelector("#ai-voice-box");
      if (vb) vb.style.display = "flex";
    }
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec || aiSpeechRec) return;
    try {
      aiSpeechRec = new SpeechRec();
      aiSpeechRec.lang = "id-ID";
      aiSpeechRec.continuous = true;
      aiSpeechRec.interimResults = false;
      aiSpeechRec.onresult = (ev) => {
        const res = ev.results[ev.results.length - 1];
        if (res && res[0]) {
          const text = res[0].transcript || "";
          const st = document.getElementById("ai-voice-status");
          if (st) st.textContent = `"${text.trim()}"`;
          if (typeof window.triggerAiVoice === "function") window.triggerAiVoice(text);
        }
      };
      aiSpeechRec.onerror = () => {};
      aiSpeechRec.onend = () => {
        if (state.aiVision.voiceOn && aiSpeechRec) {
          try { aiSpeechRec.start(); } catch (e) {}
        }
      };
      aiSpeechRec.start();
    } catch (e) {}
  };

  window.stopAiVoice = function() {
    state.aiVision.voiceOn = false;
    if (aiSpeechRec) {
      try { aiSpeechRec.stop(); } catch (e) {}
      aiSpeechRec = null;
    }
    if (aiWidgetEl) {
      const vb = aiWidgetEl.querySelector("#ai-voice-box");
      if (vb) vb.style.display = "none";
    }
  };

  // ---------- PHYSICS ENGINE LOOP (PLATFORMER / GRAVITY) ----------
  let physicsTimer = null;

  window.startPhysicsLoop = function() {
    state.physics.enabled = true;
    if (physicsTimer) return;
    physicsTimer = setInterval(() => {
      if (!state.physics || !state.physics.enabled || !state.sprite) return;
      const p = state.physics;
      p.vy -= (Number(p.gravity) || 0);
      state.sprite.x += (Number(p.vx) || 0);
      state.sprite.y += p.vy;

      // Batas lantai (groundY)
      const gy = typeof p.groundY === "number" ? p.groundY : -120;
      if (state.sprite.y <= gy) {
        state.sprite.y = gy;
        if (Math.abs(p.vy) > 1.5 && p.bounce > 0) {
          p.vy = Math.abs(p.vy) * p.bounce;
        } else {
          p.vy = 0;
        }
      }
      // Batas langit & dinding samping panggung
      if (state.sprite.y > 165) {
        state.sprite.y = 165;
        if (p.vy > 0) p.vy = 0;
      }
      if (state.sprite.x < -220) {
        state.sprite.x = -220;
        if (p.vx < 0) p.vx = -p.vx * (p.bounce || 0);
      } else if (state.sprite.x > 220) {
        state.sprite.x = 220;
        if (p.vx > 0) p.vx = -p.vx * (p.bounce || 0);
      }

      if (typeof renderStage === "function") renderStage();
    }, 33);
  };

  window.stopPhysicsLoop = function() {
    if (state.physics) {
      state.physics.enabled = false;
      state.physics.vx = 0;
      state.physics.vy = 0;
    }
    if (physicsTimer) {
      clearInterval(physicsTimer);
      physicsTimer = null;
    }
  };

  // ---------- OFF-SCREEN PEN CANVAS ----------
  let penCanvas = document.createElement("canvas");
  penCanvas.width = 480;
  penCanvas.height = 360;
  let penCtx = penCanvas.getContext("2d");
  penCtx.lineCap = "round";
  penCtx.lineJoin = "round";
  window.penCanvas = penCanvas;

  window.renderPenCanvas = function(targetCtx) {
    if (!targetCtx || !penCanvas) return;
    targetCtx.drawImage(penCanvas, 0, 0);
  };

  window.drawPenLine = function(x1, y1, x2, y2) {
    if (!penCtx) return;
    const cx1 = x1 + penCanvas.width / 2;
    const cy1 = -y1 + penCanvas.height / 2;
    const cx2 = x2 + penCanvas.width / 2;
    const cy2 = -y2 + penCanvas.height / 2;

    penCtx.save();
    penCtx.strokeStyle = state.pen.color || "#0000ff";
    penCtx.lineWidth = Math.max(1, state.pen.size || 1);
    penCtx.beginPath();
    penCtx.moveTo(cx1, cy1);
    penCtx.lineTo(cx2, cy2);
    penCtx.stroke();
    penCtx.restore();

    if (typeof renderStage === "function") renderStage();
  };

  window.penClear = function() {
    if (!penCtx) return;
    penCtx.clearRect(0, 0, penCanvas.width, penCanvas.height);
    if (typeof renderStage === "function") renderStage();
  };

  window.penStamp = function() {
    if (!penCtx || !state.sprite) return;
    const canvasX = state.sprite.x + penCanvas.width / 2;
    const canvasY = -state.sprite.y + penCanvas.height / 2;
    penCtx.save();
    penCtx.translate(canvasX, canvasY);
    penCtx.rotate(((state.sprite.direction - 90) * Math.PI) / 180);
    const scale = (state.sprite.size || 100) / 100;
    penCtx.scale(scale, scale);
    if (typeof drawCat === "function") {
      drawCat(penCtx, false);
    }
    penCtx.restore();
    if (typeof renderStage === "function") renderStage();
  };

  // ---------- WEB AUDIO UNTUK EKSTENSI MUSIC ----------
  let extAudioCtx = null;
  function getExtAudioCtx() {
    if (!extAudioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) extAudioCtx = new AudioContext();
    }
    if (extAudioCtx && extAudioCtx.state === "suspended") {
      extAudioCtx.resume();
    }
    return extAudioCtx;
  }

  function playMidiNote(note, beats) {
    const actx = getExtAudioCtx();
    if (!actx) return;
    const freq = 440 * Math.pow(2, (note - 69) / 12);
    const duration = (beats * 60) / Math.max(20, state.music.tempo || 60);

    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = state.music.instrument === 4 ? "sawtooth" : state.music.instrument === 5 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(freq, actx.currentTime);

    gain.gain.setValueAtTime(0.3, actx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + duration);

    osc.connect(gain);
    gain.connect(actx.destination);
    osc.start();
    osc.stop(actx.currentTime + duration);
  }

  function playDrumBeat(drum, beats) {
    const actx = getExtAudioCtx();
    if (!actx) return;
    const duration = (beats * 60) / Math.max(20, state.music.tempo || 60);

    if (drum === "2" || drum === 2) {
      // Bass Drum
      const osc = actx.createOscillator();
      const gain = actx.createGain();
      osc.frequency.setValueAtTime(150, actx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(0.01, actx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.8, actx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, actx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(actx.destination);
      osc.start();
      osc.stop(actx.currentTime + 0.2);
    } else {
      // Snare Drum / Noise drum
      const bufferSize = actx.sampleRate * 0.15;
      const buffer = actx.createBuffer(1, bufferSize, actx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = actx.createBufferSource();
      noise.buffer = buffer;
      const gain = actx.createGain();
      gain.gain.setValueAtTime(0.4, actx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, actx.currentTime + 0.15);
      noise.connect(gain);
      gain.connect(actx.destination);
      noise.start();
    }
  }

  // ---------- WEB SPEECH UNTUK TEXT TO SPEECH ----------
  function speakText(text) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(String(text));
    utt.lang = state.tts.lang || "id-ID";
    if (state.tts.voice === "squeak") { utt.pitch = 1.8; utt.rate = 1.2; }
    else if (state.tts.voice === "giant") { utt.pitch = 0.5; utt.rate = 0.8; }
    else if (state.tts.voice === "kitten") { utt.pitch = 2.0; utt.rate = 1.4; }
    else if (state.tts.voice === "tenor") { utt.pitch = 0.9; }
    else { utt.pitch = 1.2; } // alto
    window.speechSynthesis.speak(utt);
  }

  // ---------- DAFTAR EKSTENSI ALA SCRATCH 3.0 + UNGGULAN ----------
  const EXTENSIONS_LIST = [
    {
      id: "physics",
      name: "Physics",
      desc: "Gravity, jump, bounce & platformer game physics.",
      cat: "physics",
      color: "#059669",
      icon: "fa-solid fa-apple-whole",
      badge: "Game Engine",
      badgeIcon: "fa-solid fa-bolt",
      bannerBg: "linear-gradient(135deg, #059669 0%, #047857 100%)",
      bannerSvg: `<svg viewBox="0 0 300 140" width="100%" height="100%">
        <rect width="300" height="140" fill="#059669"/>
        <rect x="35" y="102" width="230" height="18" rx="6" fill="#34d399"/>
        <circle cx="110" cy="52" r="24" fill="#ef4444"/>
        <path d="M110 28 Q116 14 128 18" fill="none" stroke="#fde047" stroke-width="4" stroke-linecap="round"/>
        <path d="M150 32 L150 86 M140 74 L150 86 L160 74" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M185 96 Q205 28 235 96" fill="none" stroke="#fde047" stroke-width="4" stroke-dasharray="6,5" stroke-linecap="round"/>
        <circle cx="235" cy="84" r="14" fill="#fbbf24"/>
      </svg>`
    },
    {
      id: "aivision",
      name: "AI Vision & Voice",
      desc: "Control sprites with hand gestures & voice commands.",
      cat: "aivision",
      color: "#059669",
      icon: "fa-solid fa-hand-sparkles",
      badge: "AI / KKA",
      badgeIcon: "fa-solid fa-wand-magic-sparkles",
      bannerBg: "linear-gradient(135deg, #047857 0%, #10b981 100%)",
      bannerSvg: `<svg viewBox="0 0 300 140" width="100%" height="100%">
        <rect width="300" height="140" fill="#047857"/>
        <circle cx="95" cy="72" r="36" fill="rgba(255,255,255,0.16)" stroke="#a7f3d0" stroke-width="3" stroke-dasharray="6,4"/>
        <path d="M84 82 L84 52 M94 80 L94 44 M104 82 L104 48 M113 86 L113 58" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
        <rect x="76" y="74" width="42" height="26" rx="10" fill="#ffffff"/>
        <path d="M175 72 Q195 40 215 72 T255 72" fill="none" stroke="#fde047" stroke-width="5" stroke-linecap="round"/>
        <circle cx="195" cy="72" r="14" fill="#34d399"/>
      </svg>`
    },
    {
      id: "music",
      name: "Music",
      desc: "Play instruments and drums.",
      cat: "music",
      color: "#0fbd8c",
      icon: "fa-solid fa-music",
      badge: "Sound",
      badgeIcon: "fa-solid fa-music",
      bannerBg: "linear-gradient(135deg, #0fbd8c 0%, #008f68 100%)",
      bannerSvg: `<svg viewBox="0 0 300 140" width="100%" height="100%">
        <rect width="300" height="140" fill="#0fbd8c"/>
        <circle cx="80" cy="70" r="38" fill="rgba(255,255,255,0.18)"/>
        <path d="M65 85 A20 20 0 0 1 95 85 L95 45 L125 45 L125 80 A18 18 0 0 1 110 95" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
        <rect x="160" y="45" width="110" height="55" rx="6" fill="#ffffff"/>
        <rect x="175" y="45" width="12" height="35" fill="#2d3748"/>
        <rect x="195" y="45" width="12" height="35" fill="#2d3748"/>
        <rect x="225" y="45" width="12" height="35" fill="#2d3748"/>
        <rect x="245" y="45" width="12" height="35" fill="#2d3748"/>
        <circle cx="65" cy="85" r="9" fill="#ffffff"/>
        <circle cx="110" cy="80" r="8" fill="#ffffff"/>
      </svg>`
    },
    {
      id: "pen",
      name: "Pen",
      desc: "Draw with your sprites.",
      cat: "pen",
      color: "#0fbd8c",
      icon: "fa-solid fa-pen-nib",
      badge: "Art",
      badgeIcon: "fa-solid fa-pen-nib",
      bannerBg: "linear-gradient(135deg, #0da57a 0%, #0fbd8c 100%)",
      bannerSvg: `<svg viewBox="0 0 300 140" width="100%" height="100%">
        <rect width="300" height="140" fill="#0da57a"/>
        <path d="M20 100 Q80 20, 160 80 T280 60" fill="none" stroke="#ff4d4d" stroke-width="8" stroke-linecap="round"/>
        <path d="M20 108 Q80 28, 160 88 T280 68" fill="none" stroke="#ffab19" stroke-width="8" stroke-linecap="round"/>
        <path d="M20 116 Q80 36, 160 96 T280 76" fill="none" stroke="#4c97ff" stroke-width="8" stroke-linecap="round"/>
        <g transform="translate(190, 15) rotate(35)">
          <polygon points="0,0 20,0 10,-24" fill="#ffd15c"/>
          <rect x="0" y="0" width="20" height="70" rx="3" fill="#ffffff"/>
          <rect x="0" y="55" width="20" height="15" fill="#ff6680"/>
          <polygon points="7,-16 13,-16 10,-24" fill="#2d3748"/>
        </g>
      </svg>`
    },
    {
      id: "videosensing",
      name: "Video Sensing",
      desc: "Sense motion with the camera.",
      cat: "videosensing",
      color: "#0fbd8c",
      icon: "fa-solid fa-video",
      badge: "Camera",
      badgeIcon: "fa-solid fa-camera",
      bannerBg: "linear-gradient(135deg, #0e9f78 0%, #067a5b 100%)",
      bannerSvg: `<svg viewBox="0 0 300 140" width="100%" height="100%">
        <rect width="300" height="140" fill="#0e9f78"/>
        <circle cx="150" cy="70" r="48" fill="rgba(255,255,255,0.18)"/>
        <circle cx="150" cy="70" r="32" fill="#ffffff"/>
        <circle cx="150" cy="70" r="18" fill="#2d3748"/>
        <circle cx="158" cy="64" r="5" fill="#60a5fa"/>
        <path d="M80 70 A70 70 0 0 1 100 45" fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="4" stroke-linecap="round"/>
        <path d="M220 70 A70 70 0 0 0 200 45" fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="4" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: "facesensing",
      name: "Face Sensing",
      desc: "Sense face parts and motion with the camera.",
      cat: "facesensing",
      color: "#0fbd8c",
      icon: "fa-solid fa-face-smile",
      badge: "AI / Camera",
      badgeIcon: "fa-solid fa-camera",
      bannerBg: "linear-gradient(135deg, #059669 0%, #10b981 100%)",
      bannerSvg: `<svg viewBox="0 0 300 140" width="100%" height="100%">
        <rect width="300" height="140" fill="#059669"/>
        <ellipse cx="150" cy="70" rx="42" ry="50" fill="#ffffff" stroke="#a7f3d0" stroke-width="3"/>
        <circle cx="132" cy="62" r="6" fill="#059669"/>
        <circle cx="168" cy="62" r="6" fill="#059669"/>
        <circle cx="150" cy="74" r="3.5" fill="#10b981"/>
        <path d="M136 86 Q150 98 164 86" fill="none" stroke="#059669" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="132" cy="52" r="2.5" fill="#34d399"/>
        <circle cx="168" cy="52" r="2.5" fill="#34d399"/>
        <circle cx="118" cy="70" r="2.5" fill="#34d399"/>
        <circle cx="182" cy="70" r="2.5" fill="#34d399"/>
        <circle cx="150" cy="112" r="2.5" fill="#34d399"/>
        <path d="M85 30 L70 30 L70 45" fill="none" stroke="#a7f3d0" stroke-width="3" stroke-linecap="round"/>
        <path d="M215 30 L230 30 L230 45" fill="none" stroke="#a7f3d0" stroke-width="3" stroke-linecap="round"/>
        <path d="M85 110 L70 110 L70 95" fill="none" stroke="#a7f3d0" stroke-width="3" stroke-linecap="round"/>
        <path d="M215 110 L230 110 L230 95" fill="none" stroke="#a7f3d0" stroke-width="3" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: "text2speech",
      name: "Text to Speech",
      desc: "Make your projects talk.",
      cat: "text2speech",
      color: "#0fbd8c",
      icon: "fa-solid fa-comment-dots",
      badge: "Amazon Web Services",
      badgeIcon: "fa-brands fa-aws",
      bannerBg: "linear-gradient(135deg, #0fbd8c 0%, #17a077 100%)",
      bannerSvg: `<svg viewBox="0 0 300 140" width="100%" height="100%">
        <rect width="300" height="140" fill="#0fbd8c"/>
        <rect x="70" y="32" width="160" height="76" rx="24" fill="#ffffff"/>
        <polygon points="110,108 135,108 115,124" fill="#ffffff"/>
        <circle cx="115" cy="70" r="9" fill="#0fbd8c"/>
        <circle cx="150" cy="70" r="9" fill="#0fbd8c"/>
        <circle cx="185" cy="70" r="9" fill="#0fbd8c"/>
      </svg>`
    },
    {
      id: "translate",
      name: "Translate",
      desc: "Translate text into many languages.",
      cat: "translate",
      color: "#0fbd8c",
      icon: "fa-solid fa-language",
      badge: "Google",
      badgeIcon: "fa-brands fa-google",
      bannerBg: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
      bannerSvg: `<svg viewBox="0 0 300 140" width="100%" height="100%">
        <rect width="300" height="140" fill="#059669"/>
        <circle cx="150" cy="70" r="44" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="3"/>
        <ellipse cx="150" cy="70" rx="20" ry="44" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="3"/>
        <line x1="106" y1="70" x2="194" y2="70" stroke="rgba(255,255,255,0.4)" stroke-width="3"/>
        <rect x="75" y="45" width="55" height="50" rx="8" fill="#ffffff" box-shadow="0 4px 10px rgba(0,0,0,0.1)"/>
        <text x="102" y="80" text-anchor="middle" font-size="28" font-weight="bold" fill="#059669" font-family="sans-serif">A</text>
        <rect x="170" y="45" width="55" height="50" rx="8" fill="#ffffff"/>
        <text x="197" y="80" text-anchor="middle" font-size="26" font-weight="bold" fill="#059669" font-family="sans-serif">文</text>
      </svg>`
    },
    {
      id: "makeymakey",
      name: "Makey Makey",
      desc: "Make anything into a key.",
      cat: "makeymakey",
      color: "#0fbd8c",
      icon: "fa-solid fa-gamepad",
      badge: "Controller",
      badgeIcon: "fa-solid fa-plug",
      bannerBg: "linear-gradient(135deg, #d9534f 0%, #c9302c 100%)",
      bannerSvg: `<svg viewBox="0 0 300 140" width="100%" height="100%">
        <rect width="300" height="140" fill="#c9302c"/>
        <rect x="70" y="30" width="160" height="80" rx="14" fill="#ffffff"/>
        <rect x="125" y="42" width="50" height="14" rx="4" fill="#d9534f"/>
        <rect x="125" y="84" width="50" height="14" rx="4" fill="#d9534f"/>
        <circle cx="100" cy="70" r="14" fill="#d9534f"/>
        <circle cx="200" cy="70" r="14" fill="#d9534f"/>
      </svg>`
    },
    {
      id: "microbit",
      name: "micro:bit",
      desc: "Connect your projects with the world.",
      cat: "microbit",
      color: "#0fbd8c",
      icon: "fa-solid fa-microchip",
      badge: "Bluetooth / Scratch Link",
      badgeIcon: "fa-brands fa-bluetooth-b",
      bannerBg: "linear-gradient(135deg, #2b3a4a 0%, #1e2631 100%)",
      bannerSvg: `<svg viewBox="0 0 300 140" width="100%" height="100%">
        <rect width="300" height="140" fill="#1e2631"/>
        <rect x="70" y="25" width="160" height="90" rx="10" fill="#2d3748" stroke="#cbd5e1" stroke-width="2"/>
        <circle cx="95" cy="70" r="12" fill="#ef4444"/>
        <circle cx="205" cy="70" r="12" fill="#ef4444"/>
        <g fill="#f87171">
          <circle cx="134" cy="55" r="3"/><circle cx="142" cy="55" r="3"/><circle cx="150" cy="55" r="3"/><circle cx="158" cy="55" r="3"/><circle cx="166" cy="55" r="3"/>
          <circle cx="134" cy="65" r="3"/><circle cx="142" cy="65" r="3"/><circle cx="150" cy="65" r="3"/><circle cx="158" cy="65" r="3"/><circle cx="166" cy="65" r="3"/>
          <circle cx="134" cy="75" r="3"/><circle cx="142" cy="75" r="3"/><circle cx="150" cy="75" r="3"/><circle cx="158" cy="75" r="3"/><circle cx="166" cy="75" r="3"/>
        </g>
        <line x1="70" y1="105" x2="230" y2="105" stroke="#eab308" stroke-width="4"/>
      </svg>`
    },
    {
      id: "ev3",
      name: "LEGO MINDSTORMS EV3",
      desc: "Build interactive robots and more.",
      cat: "ev3",
      color: "#0fbd8c",
      icon: "fa-solid fa-robot",
      badge: "Bluetooth / Scratch Link",
      badgeIcon: "fa-brands fa-bluetooth-b",
      bannerBg: "linear-gradient(135deg, #dc2626 0%, #991b1b 100%)",
      bannerSvg: `<svg viewBox="0 0 300 140" width="100%" height="100%">
        <rect width="300" height="140" fill="#991b1b"/>
        <rect x="85" y="25" width="130" height="90" rx="8" fill="#f8fafc"/>
        <rect x="105" y="38" width="90" height="40" rx="4" fill="#cbd5e1"/>
        <circle cx="150" cy="95" r="10" fill="#dc2626"/>
      </svg>`
    },
    {
      id: "boost",
      name: "LEGO BOOST",
      desc: "Bring robotic creations to life.",
      cat: "boost",
      color: "#0fbd8c",
      icon: "fa-solid fa-gears",
      badge: "Bluetooth / Scratch Link",
      badgeIcon: "fa-brands fa-bluetooth-b",
      bannerBg: "linear-gradient(135deg, #ea580c 0%, #c2410c 100%)",
      bannerSvg: `<svg viewBox="0 0 300 140" width="100%" height="100%">
        <rect width="300" height="140" fill="#c2410c"/>
        <circle cx="130" cy="70" r="28" fill="#38bdf8"/>
        <circle cx="170" cy="70" r="28" fill="#facc15"/>
        <rect x="120" y="45" width="60" height="20" rx="4" fill="#ffffff"/>
      </svg>`
    },
    {
      id: "wedo2",
      name: "LEGO Education WeDo 2.0",
      desc: "Build with motors and sensors.",
      cat: "wedo2",
      color: "#0fbd8c",
      icon: "fa-solid fa-cubes",
      badge: "Bluetooth / Scratch Link",
      badgeIcon: "fa-brands fa-bluetooth-b",
      bannerBg: "linear-gradient(135deg, #15803d 0%, #166534 100%)",
      bannerSvg: `<svg viewBox="0 0 300 140" width="100%" height="100%">
        <rect width="300" height="140" fill="#166534"/>
        <rect x="85" y="30" width="130" height="80" rx="8" fill="#f1f5f9"/>
        <rect x="105" y="42" width="90" height="30" rx="4" fill="#86efac"/>
        <circle cx="150" cy="90" r="8" fill="#22c55e"/>
      </svg>`
    },
    {
      id: "godirect",
      name: "Go Direct Force & Acceleration",
      desc: "Sense pull, motion, and spin.",
      cat: "godirect",
      color: "#0fbd8c",
      icon: "fa-solid fa-gauge-high",
      badge: "Bluetooth / Scratch Link",
      badgeIcon: "fa-brands fa-bluetooth-b",
      bannerBg: "linear-gradient(135deg, #0284c7 0%, #0369a1 100%)",
      bannerSvg: `<svg viewBox="0 0 300 140" width="100%" height="100%">
        <rect width="300" height="140" fill="#0369a1"/>
        <rect x="75" y="35" width="150" height="70" rx="10" fill="#ffffff"/>
        <path d="M100 70 L140 70 M130 60 L140 70 L130 80" stroke="#0284c7" stroke-width="4" stroke-linecap="round"/>
        <circle cx="180" cy="70" r="16" fill="#f0f9ff" stroke="#0284c7" stroke-width="3"/>
      </svg>`
    }
  ];

  // ---------- BLOK DEFINISI UNTUK EKSTENSI ----------
  const EXTENSION_BLOCK_DEFS = {
    pen: [
      { cat: "pen", type: "pen_clear", text: "erase all" },
      { cat: "pen", type: "pen_stamp", text: "stamp" },
      { cat: "pen", type: "pen_down", text: "pen down" },
      { cat: "pen", type: "pen_up", text: "pen up" },
      { cat: "pen", type: "pen_set_color", text: "set pen color to {#8cb830}", defaultVal: "#8cb830", inputTypes: ["color"] },
      {
        cat: "pen", type: "pen_change_param", text: "change pen [menu] by {10}", defaultVal: 10,
        options: [
          { label: "color", value: "color" },
          { label: "saturation", value: "saturation" },
          { label: "brightness", value: "brightness" },
          { label: "transparency", value: "transparency" }
        ]
      },
      {
        cat: "pen", type: "pen_set_param", text: "set pen [menu] to {50}", defaultVal: 50,
        options: [
          { label: "color", value: "color" },
          { label: "saturation", value: "saturation" },
          { label: "brightness", value: "brightness" },
          { label: "transparency", value: "transparency" }
        ]
      },
      { cat: "pen", type: "pen_change_size", text: "change pen size by {1}", defaultVal: 1 },
      { cat: "pen", type: "pen_set_size", text: "set pen size to {1}", defaultVal: 1 }
    ],
    music: [
      {
        cat: "music", type: "music_play_drum", text: "play drum [menu] for {0.25} beats", defaultVal: 0.25,
        options: [
          { label: "(1) Snare Drum", value: "1" },
          { label: "(2) Bass Drum", value: "2" },
          { label: "(3) Side Stick", value: "3" },
          { label: "(4) Crash Cymbal", value: "4" },
          { label: "(5) Open Hi-Hat", value: "5" },
          { label: "(6) Closed Hi-Hat", value: "6" }
        ]
      },
      { cat: "music", type: "music_rest", text: "rest for {0.25} beats", defaultVal: 0.25 },
      { cat: "music", type: "music_play_note", text: "play note {60} for {0.25} beats", defaultVals: [60, 0.25] },
      {
        cat: "music", type: "music_set_instrument", text: "set instrument to [menu]",
        options: [
          { label: "(1) Piano", value: "1" },
          { label: "(2) Electric Piano", value: "2" },
          { label: "(3) Organ", value: "3" },
          { label: "(4) Guitar", value: "4" },
          { label: "(5) Bass", value: "5" }
        ]
      },
      { cat: "music", type: "music_set_tempo", text: "set tempo to {60}", defaultVal: 60 },
      { cat: "music", type: "music_change_tempo", text: "change tempo by {20}", defaultVal: 20 },
      { cat: "music", type: "music_get_tempo", text: "tempo", isReporter: true, hasCheckbox: true }
    ],
    text2speech: [
      { cat: "text2speech", type: "tts_speak", text: "speak {hello}", defaultVal: "hello" },
      {
        cat: "text2speech", type: "tts_set_voice", text: "set voice to [menu]",
        options: [
          { label: "alto", value: "alto" },
          { label: "tenor", value: "tenor" },
          { label: "squeak", value: "squeak" },
          { label: "giant", value: "giant" },
          { label: "kitten", value: "kitten" }
        ]
      },
      {
        cat: "text2speech", type: "tts_set_language", text: "set language to [menu]",
        options: [
          { label: "English", value: "en" },
          { label: "Indonesian", value: "id" },
          { label: "Japanese", value: "ja" },
          { label: "Spanish", value: "es" },
          { label: "French", value: "fr" },
          { label: "German", value: "de" },
          { label: "Arabic", value: "ar" }
        ]
      }
    ],
    translate: [
      {
        cat: "translate", type: "translate_text", text: "translate {hello} to [menu]", defaultVal: "hello", isReporter: true,
        options: [
          { label: "Swedish", value: "sv" },
          { label: "Indonesian", value: "id" },
          { label: "English", value: "en" },
          { label: "Spanish", value: "es" },
          { label: "Japanese", value: "ja" },
          { label: "Arabic", value: "ar" }
        ]
      },
      { cat: "translate", type: "translate_lang", text: "language", isReporter: true, hasCheckbox: true }
    ],
    videosensing: [
      { cat: "videosensing", type: "video_when_motion", text: "when video motion > {10}", defaultVal: 10, isHat: true },
      {
        cat: "videosensing", type: "video_motion", text: "video [menu] on [menu]", isReporter: true,
        options: [
          { label: "motion", value: "motion" },
          { label: "direction", value: "direction" }
        ],
        options2: [
          { label: "sprite", value: "sprite" },
          { label: "stage", value: "stage" }
        ]
      },
      {
        cat: "videosensing", type: "video_toggle", text: "turn video [menu]",
        options: [
          { label: "on", value: "on" },
          { label: "off", value: "off" },
          { label: "on-flipped", value: "on-flipped" }
        ]
      },
      { cat: "videosensing", type: "video_transparency", text: "set video transparency to {50}", defaultVal: 50 }
    ],
    facesensing: [
      {
        cat: "facesensing", type: "face_goto_part", text: "go to [menu]",
        options: [
          { label: "nose", value: "nose" },
          { label: "mouth", value: "mouth" },
          { label: "left eye", value: "left_eye" },
          { label: "right eye", value: "right_eye" },
          { label: "between eyes", value: "between_eyes" },
          { label: "left ear", value: "left_ear" },
          { label: "right ear", value: "right_ear" },
          { label: "top of head", value: "top_head" }
        ]
      },
      { cat: "facesensing", type: "face_point_tilt", text: "point in direction of face tilt" },
      { cat: "facesensing", type: "face_set_size", text: "set size to face size" },
      {
        cat: "facesensing", type: "face_when_tilts", text: "when face tilts [menu]", isHat: true,
        options: [
          { label: "left", value: "left" },
          { label: "right", value: "right" }
        ]
      },
      {
        cat: "facesensing", type: "face_when_touches", text: "when this sprite touches a [menu]", isHat: true,
        options: [
          { label: "nose", value: "nose" },
          { label: "mouth", value: "mouth" },
          { label: "left eye", value: "left_eye" },
          { label: "right eye", value: "right_eye" },
          { label: "between eyes", value: "between_eyes" },
          { label: "left ear", value: "left_ear" },
          { label: "right ear", value: "right_ear" },
          { label: "top of head", value: "top_head" }
        ]
      },
      { cat: "facesensing", type: "face_when_detected", text: "when a face is detected", isHat: true },
      { cat: "facesensing", type: "face_is_detected", text: "a face is detected?", isReporter: true, isBoolean: true },
      { cat: "facesensing", type: "face_tilt", text: "face tilt", isReporter: true, hasCheckbox: true },
      { cat: "facesensing", type: "face_size", text: "face size", isReporter: true, hasCheckbox: true }
    ],
    makeymakey: [
      {
        cat: "makeymakey", type: "makey_when_key", text: "when [menu] key pressed", isHat: true,
        options: [
          { label: "space", value: "space" },
          { label: "up arrow", value: "ArrowUp" },
          { label: "down arrow", value: "ArrowDown" },
          { label: "left arrow", value: "ArrowLeft" },
          { label: "right arrow", value: "ArrowRight" },
          { label: "w", value: "w" },
          { label: "a", value: "a" },
          { label: "s", value: "s" },
          { label: "d", value: "d" },
          { label: "f", value: "f" },
          { label: "g", value: "g" }
        ]
      },
      {
        cat: "makeymakey", type: "makey_when_order", text: "when [menu] pressed in order", isHat: true,
        options: [
          { label: "left up right", value: "left up right" },
          { label: "up down left right", value: "up down left right" },
          { label: "up up down down left right left right", value: "konami" },
          { label: "left right", value: "left right" },
          { label: "up down", value: "up down" }
        ]
      }
    ],
    microbit: [
      {
        cat: "microbit", type: "microbit_when_btn", text: "when [menu] button pressed", isHat: true,
        options: [
          { label: "A", value: "A" },
          { label: "B", value: "B" },
          { label: "any", value: "any" }
        ]
      },
      { cat: "microbit", type: "microbit_display", text: "display text {Hello!}", defaultVal: "Hello!" }
    ],
    ev3: [
      {
        cat: "ev3", type: "ev3_motor", text: "motor [menu] turn this way for {1} secs", defaultVal: 1,
        options: [{ label: "A", value: "A" }, { label: "B", value: "B" }, { label: "all", value: "all" }]
      }
    ],
    boost: [
      {
        cat: "boost", type: "boost_motor", text: "turn motor [menu] on for {1} secs", defaultVal: 1,
        options: [{ label: "A", value: "A" }, { label: "B", value: "B" }, { label: "all", value: "all" }]
      }
    ],
    wedo2: [
      {
        cat: "wedo2", type: "wedo_motor", text: "turn [menu] on for {1} secs", defaultVal: 1,
        options: [{ label: "motor", value: "motor" }, { label: "all", value: "all" }]
      }
    ],
    godirect: [
      {
        cat: "godirect", type: "godirect_when", text: "when [menu] gesture", isHat: true,
        options: [{ label: "shaken", value: "shaken" }, { label: "tilted", value: "tilted" }]
      },
      {
        cat: "godirect", type: "godirect_when_force", text: "when force sensor [menu]", isHat: true,
        options: [{ label: "pushed", value: "pushed" }, { label: "pulled", value: "pulled" }]
      },
      { cat: "godirect", type: "godirect_force", text: "force", isReporter: true },
      {
        cat: "godirect", type: "godirect_is_tilted", text: "is [menu]?", isReporter: true, isBoolean: true,
        options: [{ label: "tilted", value: "tilted" }, { label: "shaken", value: "shaken" }]
      },
      {
        cat: "godirect", type: "godirect_tilt", text: "tilt angle [menu]", isReporter: true,
        options: [{ label: "up", value: "up" }, { label: "down", value: "down" }, { label: "left", value: "left" }, { label: "right", value: "right" }]
      },
      {
        cat: "godirect", type: "godirect_accel", text: "acceleration [menu]", isReporter: true,
        options: [{ label: "x", value: "x" }, { label: "y", value: "y" }, { label: "z", value: "z" }]
      },
      { cat: "godirect", type: "godirect_is_falling", text: "is falling?", isReporter: true, isBoolean: true }
    ],
    aivision: [
      { cat: "aivision", type: "ai_start_camera", text: "start AI camera" },
      { cat: "aivision", type: "ai_stop_camera", text: "stop AI camera" },
      {
        cat: "aivision", type: "ai_when_gesture", text: "when hand gesture [menu]", isHat: true,
        options: [
          { label: "open palm ✋", value: "open" },
          { label: "fist ✊", value: "fist" },
          { label: "peace ✌️", value: "peace" },
          { label: "thumbs up 👍", value: "thumbs" }
        ]
      },
      {
        cat: "aivision", type: "ai_gesture_is", text: "hand gesture is [menu]?", isReporter: true, isBoolean: true,
        options: [
          { label: "open palm ✋", value: "open" },
          { label: "fist ✊", value: "fist" },
          { label: "peace ✌️", value: "peace" },
          { label: "thumbs up 👍", value: "thumbs" }
        ]
      },
      { cat: "aivision", type: "ai_hand_x", text: "hand x", isReporter: true },
      { cat: "aivision", type: "ai_hand_y", text: "hand y", isReporter: true },
      { cat: "aivision", type: "ai_start_voice", text: "listen for voice" },
      { cat: "aivision", type: "ai_when_hear", text: "when I hear {lompat}", isHat: true, defaultVal: "lompat" },
      { cat: "aivision", type: "ai_last_speech", text: "last spoken word", isReporter: true }
    ],
    physics: [
      { cat: "physics", type: "phys_enable", text: "enable gravity {1}", defaultVal: 1 },
      { cat: "physics", type: "phys_disable", text: "disable physics" },
      { cat: "physics", type: "phys_jump", text: "jump power {12}", defaultVal: 12 },
      { cat: "physics", type: "phys_set_vx", text: "set velocity x {0} y {0}", defaultVals: [0, 0] },
      { cat: "physics", type: "phys_set_bounce", text: "set bounce {0.4}", defaultVal: 0.4 },
      { cat: "physics", type: "phys_set_floor", text: "set ground y {-120}", defaultVal: -120 },
      { cat: "physics", type: "phys_vy", text: "velocity y", isReporter: true },
      { cat: "physics", type: "phys_on_ground", text: "on ground?", isReporter: true, isBoolean: true }
    ]
  };

  window.getActiveExtensionsList = function() {
    return state.activeExtensions || [];
  };

  // ---------- EKSEKUSI RUNTIME BLOK EKSTENSI ----------
  window.executeExtensionBlock = async function(blockObj, val0, val1, val2, selectedOption) {
    if (!blockObj) return;
    const type = blockObj.type;

    // Pen Blocks
    if (type === "pen_clear") {
      window.penClear();
    } else if (type === "pen_stamp") {
      window.penStamp();
    } else if (type === "pen_down") {
      state.pen.isDown = true;
    } else if (type === "pen_up") {
      state.pen.isDown = false;
    } else if (type === "pen_set_color") {
      state.pen.color = String(val0 || "#8cb830");
    } else if (type === "pen_change_color" || type === "pen_change_param") {
      state.pen.color = "#" + Math.floor(Math.random() * 16777215).toString(16).padStart(6, "0");
    } else if (type === "pen_set_param") {
      state.pen.color = "#4c97ff";
    } else if (type === "pen_set_size") {
      state.pen.size = Math.max(1, parseFloat(val0) || 1);
    } else if (type === "pen_change_size") {
      state.pen.size = Math.max(1, (state.pen.size || 1) + (parseFloat(val0) || 1));
    }

    // Music Blocks
    else if (type === "music_play_drum") {
      playDrumBeat(selectedOption || "1", parseFloat(val0) || 0.25);
      await new Promise(r => setTimeout(r, ((parseFloat(val0) || 0.25) * 60000) / Math.max(20, state.music.tempo || 60)));
    } else if (type === "music_rest") {
      await new Promise(r => setTimeout(r, ((parseFloat(val0) || 0.25) * 60000) / Math.max(20, state.music.tempo || 60)));
    } else if (type === "music_play_note") {
      playMidiNote(parseFloat(val0) || 60, parseFloat(val1) || 0.5);
      await new Promise(r => setTimeout(r, ((parseFloat(val1) || 0.5) * 60000) / Math.max(20, state.music.tempo || 60)));
    } else if (type === "music_set_instrument") {
      state.music.instrument = parseInt(selectedOption || val0, 10) || 1;
    } else if (type === "music_set_tempo") {
      state.music.tempo = Math.max(20, Math.min(500, parseFloat(val0) || 60));
    } else if (type === "music_change_tempo") {
      state.music.tempo = Math.max(20, Math.min(500, (state.music.tempo || 60) + (parseFloat(val0) || 20)));
    } else if (type === "music_get_tempo") {
      blockObj.lastValue = state.music.tempo || 60;
    }

    // Text to Speech
    else if (type === "tts_speak") {
      speakText(val0 || "Hello");
      await new Promise(r => setTimeout(r, Math.max(500, String(val0 || "").length * 90)));
    } else if (type === "tts_set_voice") {
      state.tts.voice = selectedOption || "alto";
    } else if (type === "tts_set_language") {
      state.tts.lang = selectedOption || "id";
    }

    // Translate
    else if (type === "translate_text") {
      const text = String(val0 || "hello");
      const lang = selectedOption || "es";
      blockObj.lastValue = `[${lang.toUpperCase()}] ${text}`;
      if (typeof showScratchToast === "function") {
        showScratchToast(`Terjemahan: ${text} → ${blockObj.lastValue}`, "🌐");
      }
    }

    // Face Sensing
    else if (type === "face_goto_part") {
      const part = selectedOption || "nose";
      const targetMap = {
        nose: { x: 0, y: 0 },
        mouth: { x: 0, y: -35 },
        left_eye: { x: -35, y: 30 },
        right_eye: { x: 35, y: 30 },
        between_eyes: { x: 0, y: 30 },
        left_ear: { x: -65, y: 15 },
        right_ear: { x: 65, y: 15 },
        top_head: { x: 0, y: 70 }
      };
      const pos = targetMap[part] || { x: 0, y: 0 };
      state.sprite.x = pos.x;
      state.sprite.y = pos.y;
    } else if (type === "face_point_tilt") {
      state.sprite.direction = 90;
    } else if (type === "face_set_size") {
      state.sprite.size = 100;
    } else if (type === "face_is_detected") {
      blockObj.lastValue = false;
    } else if (type === "face_tilt") {
      blockObj.lastValue = 0;
    } else if (type === "face_size") {
      blockObj.lastValue = 100;
    }
    // Physics Engine
    else if (type === "phys_enable") {
      const g = parseFloat(val0);
      state.physics.gravity = Number.isFinite(g) ? g : 1;
      window.startPhysicsLoop();
    } else if (type === "phys_disable") {
      window.stopPhysicsLoop();
    } else if (type === "phys_jump") {
      const pwr = parseFloat(val0);
      state.physics.vy = Number.isFinite(pwr) ? pwr : 12;
      if (!state.physics.enabled) window.startPhysicsLoop();
    } else if (type === "phys_set_vx") {
      const vx = parseFloat(val0);
      const vy = parseFloat(val1);
      state.physics.vx = Number.isFinite(vx) ? vx : 0;
      if (Number.isFinite(vy)) state.physics.vy = vy;
      if (!state.physics.enabled) window.startPhysicsLoop();
    } else if (type === "phys_set_bounce") {
      const b = parseFloat(val0);
      state.physics.bounce = Number.isFinite(b) ? Math.max(0, Math.min(1, b)) : 0.4;
    } else if (type === "phys_set_floor") {
      const gy = parseFloat(val0);
      state.physics.groundY = Number.isFinite(gy) ? gy : -120;
    } else if (type === "phys_vy") {
      blockObj.lastValue = Math.round(((state.physics && state.physics.vy) || 0) * 10) / 10;
    } else if (type === "phys_on_ground") {
      const gy = (state.physics && typeof state.physics.groundY === "number") ? state.physics.groundY : -120;
      blockObj.lastValue = !!(state.sprite && state.sprite.y <= gy + 1);
    }
    // AI Vision & Voice
    else if (type === "ai_start_camera") {
      window.startAiCamera();
    } else if (type === "ai_stop_camera") {
      window.stopAiCamera();
    } else if (type === "ai_start_voice") {
      window.startAiVoice();
    } else if (type === "ai_gesture_is") {
      blockObj.lastValue = !!(state.aiVision && state.aiVision.gesture === (selectedOption || "open"));
    } else if (type === "ai_hand_x") {
      blockObj.lastValue = (state.aiVision && state.aiVision.handX) || 0;
    } else if (type === "ai_hand_y") {
      blockObj.lastValue = (state.aiVision && state.aiVision.handY) || 0;
    } else if (type === "ai_last_speech") {
      blockObj.lastValue = (state.aiVision && state.aiVision.lastSpeech) || "";
    }
    // Micro:bit
    else if (type === "microbit_display") {
      const msg = String(val0 || "Hello!");
      state.microbit = state.microbit || {};
      state.microbit.display = msg;
      if (typeof showScratchToast === "function") {
        showScratchToast(`micro:bit LED: ${msg}`, "📟");
      }
    }
    // LEGO EV3
    else if (type === "ev3_motor") {
      const secs = Math.max(0, Number.isNaN(parseFloat(val0)) ? 1 : parseFloat(val0));
      const motor = selectedOption || "A";
      if (typeof showScratchToast === "function") {
        showScratchToast(`EV3 Motor ${motor}: berputar ${secs} dtk`, "🤖");
      }
      if (secs > 0) await new Promise(r => setTimeout(r, secs * 1000));
    }
    // LEGO Boost
    else if (type === "boost_motor") {
      const secs = Math.max(0, Number.isNaN(parseFloat(val0)) ? 1 : parseFloat(val0));
      const motor = selectedOption || "A";
      if (typeof showScratchToast === "function") {
        showScratchToast(`LEGO Boost Motor ${motor}: menyala ${secs} dtk`, "🧱");
      }
      if (secs > 0) await new Promise(r => setTimeout(r, secs * 1000));
    }
    // LEGO WeDo 2.0
    else if (type === "wedo_motor") {
      const secs = Math.max(0, Number.isNaN(parseFloat(val0)) ? 1 : parseFloat(val0));
      const target = selectedOption || "motor";
      if (typeof showScratchToast === "function") {
        showScratchToast(`LEGO WeDo 2.0 (${target}): menyala ${secs} dtk`, "⚙️");
      }
      if (secs > 0) await new Promise(r => setTimeout(r, secs * 1000));
    }
  };

  // ---------- MODAL PILIH EKSTENSI (CHOOSE AN EXTENSION) ----------
  let extModal = null;

  function createExtensionLibraryModal() {
    extModal = document.createElement("div");
    extModal.id = "scratch-extension-modal";
    extModal.className = "ext-picker-modal ext-hidden";
    extModal.innerHTML = `
      <div class="ext-picker-header">
        <button type="button" class="ext-picker-back" id="ext-picker-back-btn" title="Kembali ke Editor">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <h2 class="ext-picker-title">Choose an Extension</h2>
        <div class="ext-picker-spacer"></div>
      </div>
      <div class="ext-picker-body">
        <div class="ext-picker-grid" id="ext-picker-grid"></div>
      </div>
    `;
    document.body.appendChild(extModal);

    const backBtn = extModal.querySelector("#ext-picker-back-btn");
    backBtn.addEventListener("click", closeExtensionLibrary);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !extModal.classList.contains("ext-hidden")) {
        closeExtensionLibrary();
      }
    });

    renderExtensionCards();
  }

  function renderExtensionCards() {
    const grid = extModal.querySelector("#ext-picker-grid");
    if (!grid) return;
    grid.innerHTML = "";

    EXTENSIONS_LIST.forEach((ext) => {
      const isAdded = state.activeExtensions.includes(ext.id);
      const card = document.createElement("div");
      card.className = "ext-card" + (isAdded ? " is-active" : "");
      card.dataset.extId = ext.id;

      card.innerHTML = `
        <div class="ext-card-banner" style="background: ${ext.bannerBg};">
          ${ext.bannerSvg}
          ${isAdded ? '<span class="ext-card-active-badge"><i class="fa-solid fa-check"></i> Added</span>' : ""}
        </div>
        <div class="ext-card-info">
          <div class="ext-card-title">${ext.name}</div>
          <div class="ext-card-desc">${ext.desc}</div>
        </div>
        <div class="ext-card-footer">
          <span class="ext-card-collab"><i class="${ext.badgeIcon}"></i> ${ext.badge}</span>
          <span class="ext-card-tag-icon"><i class="${ext.icon}"></i></span>
        </div>
      `;

      card.addEventListener("click", () => {
        addExtension(ext.id);
        closeExtensionLibrary();
      });

      grid.appendChild(card);
    });
  }

  function openExtensionLibrary() {
    if (!extModal) createExtensionLibraryModal();
    renderExtensionCards();
    extModal.classList.remove("ext-hidden");
    document.body.style.overflow = "hidden";
  }
  window.openExtensionLibrary = openExtensionLibrary;

  function closeExtensionLibrary() {
    if (extModal) extModal.classList.add("ext-hidden");
    document.body.style.overflow = "";
  }
  window.closeExtensionLibrary = closeExtensionLibrary;

  // ---------- MENAMBAHKAN EKSTENSI KE WORKSPACE ----------
  function addExtension(extId, silent) {
    const ext = EXTENSIONS_LIST.find(e => e.id === extId);
    if (!ext) return;

    if (!state.activeExtensions.includes(extId)) {
      state.activeExtensions.push(extId);

      // 1. Tambahkan ke definitions jika ada bloknya
      if (EXTENSION_BLOCK_DEFS[extId]) {
        EXTENSION_BLOCK_DEFS[extId].forEach(def => {
          if (!blockDefinitions.some(b => b.type === def.type)) {
            blockDefinitions.push(def);
          }
        });
      }

      // 2. Tambah tombol kategori di sidebar jika belum ada
      const sidebar = document.querySelector(".sidebar-categories");
      const addExtBtn = document.getElementById("add-extension-btn");
      if (sidebar && addExtBtn) {
        let catItem = sidebar.querySelector(`.cat-item[data-cat="${extId}"]`);
        if (!catItem) {
          catItem = document.createElement("div");
          catItem.className = "cat-item";
          catItem.dataset.cat = extId;
          catItem.setAttribute("role", "button");
          catItem.setAttribute("tabindex", "0");
          catItem.innerHTML = `
            <span class="dot dot-${extId}"></span>
            <span class="cat-name">${ext.name}</span>
          `;
          sidebar.insertBefore(catItem, addExtBtn);
        }
      }

      // 3. Re-render Palette & Sidebar listeners
      if (typeof initPalette === "function") initPalette();
      if (typeof setupSidebarNavigation === "function") setupSidebarNavigation();

      if (typeof showScratchToast === "function" && !silent) {
        showScratchToast(`Ekstensi "${ext.name}" berhasil ditambahkan!`, "🧩");
      }
    }

    // Scroll palette langsung ke header ekstensi yang baru ditambahkan
    if (!silent) {
      setTimeout(() => {
        const header = document.getElementById(`cat-header-${extId}`);
        const paletteScroll = document.getElementById("palette-scroll");
        if (header && paletteScroll) {
          paletteScroll.scrollTo({
            top: header.offsetTop - paletteScroll.offsetTop,
            behavior: "smooth"
          });
        }
        const item = document.querySelector(`.cat-item[data-cat="${extId}"]`);
        if (item) {
          document.querySelectorAll(".cat-item").forEach(i => i.classList.remove("active"));
          item.classList.add("active");
        }
      }, 120);
    }

    // Dialog untuk hardware extensions
    if (["microbit", "ev3", "boost", "wedo2", "godirect", "makeymakey"].includes(extId)) {
      setTimeout(() => {
        if (typeof showScratchToast === "function") {
          showScratchToast(`Perangkat ${ext.name}: Siap digunakan (Scratch Link Mode).`, "📡");
        }
      }, 500);
    }
  }
  window.addExtension = addExtension;

})();
