// ============================================================
// SOUND LIBRARY, PEREKAM SUARA, DAN TAB SOUNDS
// ============================================================
// - soundLibrary : daftar suara proyek (Meow bawaan + hasil rekaman)
// - openSoundRecorder : dialog rekam (MediaRecorder) + trim sebelum disimpan
// - Tab "Suara" : pilih, ganti nama, potong (trim), putar, dan hapus suara
// - Blok "play sound" / "start sound" memutar suara yang dipilih di dropdown

const soundLibrary = [
  { id: "snd-meow", name: "Meow", builtin: true, buffer: null, undoBuffer: null, undoStack: [], redoStack: [], duration: 0.5 }
];
let soundIdCounter = 1;
let selectedSoundId = "snd-meow";
const activeSoundNodes = new Set();
const MAX_RECORD_SECONDS = 600;
let previewSource = null;
let previewRaf = 0;

function uniqueSoundName(base, ignoreId) {
  const clean = String(base || "").trim().slice(0, 40) || "recording1";
  const taken = new Set(
    soundLibrary.filter((s) => s.id !== ignoreId).map((s) => s.name)
  );
  if (!taken.has(clean)) return clean;
  const m = clean.match(/^(.*?)(\d+)$/);
  const stem = m ? m[1] : clean;
  let n = m ? parseInt(m[2], 10) + 1 : 2;
  while (taken.has(stem + n)) n++;
  return stem + n;
}

function getSoundByName(name) {
  return soundLibrary.find((s) => s.name === name) || null;
}

function getSoundOptions() {
  return [
    ...soundLibrary.map((s) => ({ label: s.name, value: s.name })),
    { label: "record...", value: "__record_sound__", isSoundAction: true }
  ];
}

// ---------- PEMUTARAN ----------

function trackSoundSource(src) {
  activeSoundNodes.add(src);
  src.addEventListener("ended", () => activeSoundNodes.delete(src));
}

function stopAllSounds() {
  Array.from(activeSoundNodes).forEach((src) => {
    try { src.stop(); } catch (e) { /* belum start / sudah berhenti */ }
  });
  activeSoundNodes.clear();
  stopPreview();
}

function playBufferWithEffects(buffer) {
  return new Promise((resolve) => {
    const src = audioCtx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = Math.max(
      0.25,
      Math.min(4, Math.pow(2, state.soundState.pitch / 100))
    );
    const gain = audioCtx.createGain();
    gain.gain.value = Math.max(0, Math.min(1, state.soundState.volume / 100));
    src.connect(gain);
    let last = gain;
    if (audioCtx.createStereoPanner) {
      const panner = audioCtx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, state.soundState.pan / 100));
      gain.connect(panner);
      last = panner;
    }
    last.connect(audioCtx.destination);
    trackSoundSource(src);
    src.addEventListener("ended", resolve);
    src.start();
  });
}

function playSoundByName(name, waitUntilDone) {
  const snd = getSoundByName(name);
  if (!snd || !audioCtx) return Promise.resolve();
  if (audioCtx.state === "suspended") audioCtx.resume();
  if (!snd.buffer && (snd.id === "snd-meow" || snd.name === "Meow" || snd.builtin)) {
    snd.buffer = createMeowBuffer();
    if (snd.buffer) snd.duration = snd.buffer.duration;
  }
  if (snd.buffer) {
    const playing = playBufferWithEffects(snd.buffer);
    return waitUntilDone ? playing : Promise.resolve();
  }
  if (snd.builtin) {
    playMeowSound(0.4);
    return waitUntilDone
      ? new Promise((resolve) => setTimeout(resolve, 400))
      : Promise.resolve();
  }
  return Promise.resolve();
}

// Pratinjau di editor/perekam: tidak terpengaruh volume/pitch/pan blok.
function stopPreview() {
  cancelAnimationFrame(previewRaf);
  if (previewSource) {
    const s = previewSource;
    previewSource = null;
    s.onended = null;
    try { s.stop(); } catch (e) { /* abaikan */ }
  }
}

function playPreview(buffer, startSec, endSec, callbacks) {
  const { onTick, onEnd } = callbacks || {};
  stopPreview();
  if (!audioCtx || !buffer) { if (onEnd) onEnd(); return; }
  if (audioCtx.state === "suspended") audioCtx.resume();
  const src = audioCtx.createBufferSource();
  src.buffer = buffer;
  src.connect(audioCtx.destination);
  const dur = Math.max(0.01, endSec - startSec);
  const t0 = audioCtx.currentTime;
  previewSource = src;
  src.onended = () => {
    if (previewSource !== src) return;
    previewSource = null;
    cancelAnimationFrame(previewRaf);
    if (onEnd) onEnd();
  };
  src.start(0, startSec, dur);
  const tick = () => {
    if (previewSource !== src) return;
    const p = Math.min(1, (audioCtx.currentTime - t0) / dur);
    if (onTick) onTick(startSec + p * dur);
    previewRaf = requestAnimationFrame(tick);
  };
  tick();
}

// ---------- OLAH AUDIO ----------

function sliceBuffer(buf, startSec, endSec) {
  const sr = buf.sampleRate;
  const s = Math.max(0, Math.floor(startSec * sr));
  const e = Math.min(buf.length, Math.ceil(endSec * sr));
  const len = Math.max(1, e - s);
  const out = audioCtx.createBuffer(buf.numberOfChannels, len, sr);
  for (let ch = 0; ch < buf.numberOfChannels; ch++) {
    out.copyToChannel(buf.getChannelData(ch).slice(s, s + len), ch);
  }
  return out;
}

function cloneAudioBuffer(buf) {
  if (!buf || !audioCtx) return null;
  const clone = audioCtx.createBuffer(buf.numberOfChannels, buf.length, buf.sampleRate);
  for (let ch = 0; ch < buf.numberOfChannels; ch++) {
    clone.copyToChannel(buf.getChannelData(ch), ch);
  }
  return clone;
}

function pushSoundHistory(snd) {
  if (!snd || !snd.buffer) return;
  if (!snd.undoStack) snd.undoStack = [];
  if (!snd.redoStack) snd.redoStack = [];
  snd.undoStack.push(cloneAudioBuffer(snd.buffer));
  if (snd.undoStack.length > 25) snd.undoStack.shift();
  snd.redoStack = [];
}

function createMeowBuffer() {
  if (!audioCtx) return null;
  const sr = audioCtx.sampleRate || 44100;
  const dur = 0.55;
  const length = Math.floor(sr * dur);
  const buf = audioCtx.createBuffer(1, length, sr);
  const data = buf.getChannelData(0);
  for (let i = 0; i < length; i++) {
    const t = i / sr;
    const p = t / dur;
    let f;
    if (p < 0.35) {
      f = 420 + (680 - 420) * (p / 0.35);
    } else {
      f = 680 - (680 - 360) * ((p - 0.35) / 0.65);
    }
    let amp;
    if (p < 0.08) {
      amp = p / 0.08;
    } else if (p < 0.65) {
      amp = 1.0 - 0.25 * ((p - 0.08) / 0.57);
    } else {
      amp = 0.75 * Math.pow(Math.max(0, 1.0 - (p - 0.65) / 0.35), 1.8);
    }
    const phase = 2 * Math.PI * f * t;
    const sample = Math.sin(phase) + 0.38 * Math.sin(2 * phase) + 0.18 * Math.sin(3 * phase) + 0.08 * Math.sin(4 * phase);
    data[i] = sample * amp * 0.45;
  }
  return buf;
}

function applyAudioEffect(buffer, effect, startSec, endSec) {
  if (!buffer || !audioCtx) return null;
  const sr = buffer.sampleRate;
  const numCh = buffer.numberOfChannels;
  const totalSamples = buffer.length;

  const s = Math.max(0, Math.min(totalSamples - 1, Math.floor(startSec * sr)));
  const e = Math.max(s + 1, Math.min(totalSamples, Math.ceil(endSec * sr)));
  const sliceLen = e - s;

  if (effect === "faster" || effect === "slower") {
    const rate = effect === "faster" ? 1.25 : 0.8;
    const newSliceLen = Math.max(1, Math.round(sliceLen / rate));
    const newTotalLen = (totalSamples - sliceLen) + newSliceLen;

    if (newTotalLen > sr * 120 || newTotalLen < sr * 0.02) return buffer;

    const out = audioCtx.createBuffer(numCh, newTotalLen, sr);
    for (let ch = 0; ch < numCh; ch++) {
      const src = buffer.getChannelData(ch);
      const dst = out.getChannelData(ch);

      if (s > 0) {
        dst.set(src.subarray(0, s), 0);
      }

      for (let j = 0; j < newSliceLen; j++) {
        const origPos = s + (j / newSliceLen) * sliceLen;
        const i0 = Math.floor(origPos);
        const i1 = Math.min(e - 1, i0 + 1);
        const frac = origPos - i0;
        dst[s + j] = src[i0] * (1 - frac) + src[i1] * frac;
      }

      if (e < totalSamples) {
        dst.set(src.subarray(e, totalSamples), s + newSliceLen);
      }
    }
    return out;
  }

  const out = audioCtx.createBuffer(numCh, totalSamples, sr);
  for (let ch = 0; ch < numCh; ch++) {
    const src = buffer.getChannelData(ch);
    const dst = out.getChannelData(ch);
    dst.set(src, 0);

    switch (effect) {
      case "louder":
        for (let i = s; i < e; i++) {
          const v = dst[i] * 1.35;
          dst[i] = Math.max(-1, Math.min(1, v));
        }
        break;
      case "softer":
        for (let i = s; i < e; i++) {
          dst[i] = dst[i] * 0.75;
        }
        break;
      case "mute":
        for (let i = s; i < e; i++) {
          dst[i] = 0;
        }
        break;
      case "fade_in":
        for (let i = s; i < e; i++) {
          const factor = (i - s) / Math.max(1, sliceLen - 1);
          dst[i] *= factor;
        }
        break;
      case "fade_out":
        for (let i = s; i < e; i++) {
          const factor = (e - 1 - i) / Math.max(1, sliceLen - 1);
          dst[i] *= factor;
        }
        break;
      case "reverse":
        let p1 = s, p2 = e - 1;
        while (p1 < p2) {
          const tmp = dst[p1];
          dst[p1] = dst[p2];
          dst[p2] = tmp;
          p1++;
          p2--;
        }
        break;
      case "robot":
        const omega = (2 * Math.PI * 55) / sr;
        for (let i = s; i < e; i++) {
          const t = i - s;
          const carrier = Math.sin(omega * t);
          dst[i] = dst[i] * (0.3 + 0.7 * carrier);
        }
        break;
    }
  }
  return out;
}

function decodeBlob(blob) {
  return blob.arrayBuffer().then(
    (ab) =>
      new Promise((resolve, reject) => {
        const p = audioCtx.decodeAudioData(ab, resolve, reject);
        if (p && p.catch) p.catch(reject);
      })
  );
}

function pickRecorderMime() {
  if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return "";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus"
  ];
  return candidates.find((t) => MediaRecorder.isTypeSupported(t)) || "";
}

function micErrorMessage(err) {
  switch (err && err.name) {
    case "NotAllowedError":
    case "SecurityError":
      return "Izin mikrofon ditolak. Izinkan akses mikrofon di pengaturan browser, lalu coba lagi.";
    case "NotFoundError":
    case "OverconstrainedError":
      return "Mikrofon tidak ditemukan. Sambungkan mikrofon lalu coba lagi.";
    case "NotReadableError":
    case "AbortError":
      return "Mikrofon sedang dipakai aplikasi lain atau tidak bisa dibuka.";
    default:
      return "Tidak bisa mengakses mikrofon.";
  }
}

function fmtClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

// ---------- GAMBAR GELOMBANG ----------

const peakCache = new WeakMap();

function getPeaks(buffer, cols) {
  let byCols = peakCache.get(buffer);
  if (!byCols) { byCols = new Map(); peakCache.set(buffer, byCols); }
  if (byCols.has(cols)) return byCols.get(cols);
  const data = buffer.getChannelData(0);
  const step = Math.max(1, Math.floor(data.length / cols));
  const stride = Math.max(1, Math.floor(step / 64));
  const out = new Float32Array(cols * 2);
  for (let c = 0; c < cols; c++) {
    let mn = 0, mx = 0;
    const s = c * step;
    const e = Math.min(data.length, s + step);
    for (let i = s; i < e; i += stride) {
      const v = data[i];
      if (v < mn) mn = v;
      if (v > mx) mx = v;
    }
    out[c * 2] = mn;
    out[c * 2 + 1] = mx;
  }
  byCols.set(cols, out);
  return out;
}

function drawWave(canvas, buffer) {
  const dpr = window.devicePixelRatio || 1;
  const parent = canvas.parentElement;
  const rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null;
  const parentRect = parent && parent.getBoundingClientRect ? parent.getBoundingClientRect() : null;
  const w = Math.max(1, Math.round(
    (rect && rect.width > 1 ? rect.width : 0) ||
    canvas.clientWidth ||
    (parentRect && parentRect.width > 1 ? parentRect.width : 0) ||
    (parent && parent.clientWidth) ||
    (canvas.closest && canvas.closest(".sounds-panel") ? canvas.closest(".sounds-panel").clientWidth - 260 : 0) ||
    560
  ));
  const h = Math.max(1, Math.round(
    (rect && rect.height > 1 ? rect.height : 0) ||
    canvas.clientHeight ||
    (parentRect && parentRect.height > 1 ? parentRect.height : 0) ||
    (parent && parent.clientHeight) ||
    120
  ));
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#10b981";
  const mid = h / 2;
  if (!buffer) { ctx.fillRect(0, mid - 0.5, w, 1); return; }
  const peaks = getPeaks(buffer, w);
  let max = 0.05;
  for (let i = 0; i < peaks.length; i++) max = Math.max(max, Math.abs(peaks[i]));
  const k = (h / 2 - 2) / max;
  for (let x = 0; x < w; x++) {
    const mn = peaks[x * 2] * k;
    const mx = peaks[x * 2 + 1] * k;
    ctx.fillRect(x, mid - mx, 1, Math.max(1, mx - mn));
  }
}

// Gelombang + dua pegangan untuk memotong bagian awal/akhir.
function createTrimmer(buffer, onChange) {
  const wrap = document.createElement("div");
  wrap.className = "trim-wrap";
  const canvas = document.createElement("canvas");
  canvas.className = "trim-canvas";
  const mk = (cls) => {
    const d = document.createElement("div");
    d.className = cls;
    return d;
  };
  const shadeL = mk("trim-shade trim-shade-l");
  const shadeR = mk("trim-shade trim-shade-r");
  const handleL = mk("trim-handle trim-handle-l");
  const handleR = mk("trim-handle trim-handle-r");
  const head = mk("trim-playhead");
  handleL.tabIndex = 0;
  handleR.tabIndex = 0;
  handleL.setAttribute("role", "slider");
  handleR.setAttribute("role", "slider");
  handleL.setAttribute("aria-label", "Titik awal potong");
  handleR.setAttribute("aria-label", "Titik akhir potong");
  wrap.append(canvas, shadeL, shadeR, handleL, handleR, head);

  let a = 0;
  let b = 1;
  const minGap = () => Math.min(0.5, Math.max(0.01, 0.05 / buffer.duration));

  function layout() {
    shadeL.style.width = a * 100 + "%";
    shadeR.style.width = (1 - b) * 100 + "%";
    handleL.style.left = a * 100 + "%";
    handleR.style.left = b * 100 + "%";
    handleL.setAttribute("aria-valuenow", (a * buffer.duration).toFixed(2));
    handleR.setAttribute("aria-valuenow", (b * buffer.duration).toFixed(2));
  }
  function redraw() {
    drawWave(canvas, buffer);
    layout();
  }
  wrap._redraw = redraw;
  function move(isLeft, f) {
    f = Math.min(1, Math.max(0, f));
    if (isLeft) a = Math.min(f, b - minGap());
    else b = Math.max(f, a + minGap());
    layout();
    if (onChange) onChange();
  }
  function bind(h, isLeft) {
    h.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      h.setPointerCapture(e.pointerId);
      h.classList.add("dragging");
    });
    h.addEventListener("pointermove", (e) => {
      if (!h.hasPointerCapture(e.pointerId)) return;
      const r = wrap.getBoundingClientRect();
      move(isLeft, (e.clientX - r.left) / r.width);
    });
    const end = () => h.classList.remove("dragging");
    h.addEventListener("pointerup", end);
    h.addEventListener("pointercancel", end);
    h.addEventListener("keydown", (e) => {
      const step = e.shiftKey ? 0.05 : 0.01;
      if (e.key === "ArrowLeft") { e.preventDefault(); move(isLeft, (isLeft ? a : b) - step); }
      if (e.key === "ArrowRight") { e.preventDefault(); move(isLeft, (isLeft ? a : b) + step); }
    });
  }
  bind(handleL, true);
  bind(handleR, false);
  if (window.ResizeObserver) new ResizeObserver(redraw).observe(wrap);
  layout();
  redraw();
  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(redraw);
  }
  setTimeout(redraw, 50);

  return {
    el: wrap,
    redraw,
    getRange() {
      return {
        start: a * buffer.duration,
        end: b * buffer.duration,
        isFull: a === 0 && b === 1
      };
    },
    setPlayhead(sec) {
      if (sec == null) { head.style.display = "none"; return; }
      head.style.display = "block";
      head.style.left = (sec / buffer.duration) * 100 + "%";
    }
  };
}

// Tombol putar/berhenti untuk pratinjau; mengembalikan fungsi reset.
function wirePreviewButton(btn, buffer, trimmer) {
  let playing = false;
  const label = () => { btn.textContent = playing ? "■ Berhenti" : "▶ Putar"; };
  const reset = () => { playing = false; label(); trimmer.setPlayhead(null); };
  btn.onclick = () => {
    if (playing) { stopPreview(); reset(); return; }
    const r = trimmer.getRange();
    playing = true;
    label();
    playPreview(buffer, r.start, r.end, {
      onTick: (t) => trimmer.setPlayhead(t),
      onEnd: reset
    });
  };
  label();
  return reset;
}

// ---------- DAFTAR SUARA ----------

function syncSoundDropdowns(rename) {
  document
    .querySelectorAll('.custom-dropdown[data-source="sounds"]')
    .forEach((dd) => {
      if (rename && dd.dataset.value === rename.from) dd.dataset.value = rename.to;
      if (dd._rebuildOptions) dd._rebuildOptions(getSoundOptions());
    });
}

function refreshSoundPalette() {
  if (typeof initPalette !== "function" || !paletteScroll) return;
  const top = paletteScroll.scrollTop;
  initPalette();
  paletteScroll.scrollTop = top;
}

function soundsChanged(rename) {
  syncSoundDropdowns(rename);
  refreshSoundPalette();
  renderSoundsTab();
}

function addSound({ name, buffer }) {
  const snd = {
    id: "snd-" + soundIdCounter++,
    name: uniqueSoundName(name),
    builtin: false,
    buffer,
    undoBuffer: null,
    undoStack: [],
    redoStack: [],
    duration: buffer.duration
  };
  soundLibrary.push(snd);
  selectedSoundId = snd.id;
  soundsChanged();
  return snd;
}

function renameSound(id, newName) {
  const snd = soundLibrary.find((s) => s.id === id);
  if (!snd) return null;
  const from = snd.name;
  snd.name = uniqueSoundName(newName, id);
  soundsChanged(from !== snd.name ? { from, to: snd.name } : undefined);
  return snd.name;
}

function deleteSound(id) {
  const idx = soundLibrary.findIndex((s) => s.id === id);
  if (idx < 0) return;
  stopAllSounds();
  soundLibrary.splice(idx, 1);
  if (selectedSoundId === id) {
    const next = soundLibrary[Math.min(idx, soundLibrary.length - 1)];
    selectedSoundId = next ? next.id : null;
  }
  soundsChanged();
}

function resetSoundLibrary() {
  stopAllSounds();
  soundLibrary.length = 0;
  soundLibrary.push({
    id: "snd-meow", name: "Meow", builtin: true,
    buffer: null, undoBuffer: null, undoStack: [], redoStack: [], duration: 0.5
  });
  selectedSoundId = "snd-meow";
  setTimeout(soundsChanged, 0);
}

async function confirmDeleteSound(snd) {
  if (await scratchDialogConfirm('Hapus suara "' + snd.name + '"?', 'Hapus Suara', 'Hapus', 'Batal', true)) {
    deleteSound(snd.id);
  }
}

// ---------- DIALOG REKAM ----------

function openSoundRecorder(onSaved) {
  stopPreview();
  const overlay = document.createElement("div");
  overlay.className = "scratch-dialog-overlay";
  overlay.innerHTML = `
    <div class="scratch-dialog-card sound-rec-card" role="dialog" aria-modal="true" aria-label="Rekam Suara">
      <div class="scratch-dialog-title"><span>Rekam Suara</span><button type="button" class="scratch-dialog-close" aria-label="Tutup">×</button></div>
      <div class="scratch-dialog-body sound-rec-body">
        <div class="sound-rec-status" aria-live="polite">Klik Rekam, lalu bicara ke mikrofon.</div>
        <div class="sound-rec-meter"><div class="sound-rec-meter-fill"></div></div>
        <div class="sound-rec-time">0:00</div>
        <div class="sound-rec-stage" hidden></div>
        <div class="sound-rec-name-row" hidden><label>Nama:</label><input class="sound-edit-name sound-rec-name" type="text" maxlength="40" autocomplete="off"></div>
        <div class="sound-rec-actions">
          <button type="button" class="snd-btn snd-rec sr-record">● Rekam</button>
          <button type="button" class="snd-btn snd-rec sr-stop" hidden>■ Berhenti</button>
          <button type="button" class="snd-btn sr-play" hidden>▶ Putar</button>
          <button type="button" class="snd-btn secondary sr-again" hidden>↺ Rekam ulang</button>
          <span class="sound-rec-spacer"></span>
          <button type="button" class="snd-btn secondary sr-cancel">Batal</button>
          <button type="button" class="snd-btn sr-save" hidden>Simpan</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(overlay);

  const $ = (sel) => overlay.querySelector(sel);
  const statusEl = $(".sound-rec-status");
  const meterEl = $(".sound-rec-meter");
  const meterFill = $(".sound-rec-meter-fill");
  const timeEl = $(".sound-rec-time");
  const stageEl = $(".sound-rec-stage");
  const nameRow = $(".sound-rec-name-row");
  const nameInput = $(".sound-rec-name");
  const btnRec = $(".sr-record");
  const btnStop = $(".sr-stop");
  const btnPlay = $(".sr-play");
  const btnAgain = $(".sr-again");
  const btnSave = $(".sr-save");

  let closed = false;
  let stream = null;
  let recorder = null;
  let chunks = [];
  let timerId = 0;
  let startedAt = 0;
  let analyser = null;
  let srcNode = null;
  let meterData = null;
  let buffer = null;
  let trimmer = null;
  let resetPlayBtn = null;

  function setMode(m) {
    btnRec.hidden = m !== "idle";
    btnStop.hidden = m !== "recording";
    meterEl.hidden = m === "review";
    stageEl.hidden = m !== "review";
    nameRow.hidden = m !== "review";
    btnPlay.hidden = m !== "review";
    btnAgain.hidden = m !== "review";
    btnSave.hidden = m !== "review";
  }

  function cleanupCapture() {
    clearInterval(timerId);
    timerId = 0;
    try { if (srcNode) srcNode.disconnect(); } catch (e) { /* abaikan */ }
    srcNode = null;
    analyser = null;
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
    meterFill.style.width = "0%";
  }

  function close() {
    if (closed) return;
    closed = true;
    stopPreview();
    if (recorder && recorder.state !== "inactive") {
      recorder.onstop = null;
      try { recorder.stop(); } catch (e) { /* abaikan */ }
    }
    cleanupCapture();
    document.removeEventListener("keydown", onKey);
    overlay.remove();
  }

  function onKey(e) {
    if (e.key === "Escape") close();
  }
  document.addEventListener("keydown", onKey);

  async function startRec() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      statusEl.textContent = window.isSecureContext === false
        ? "Perekaman butuh koneksi aman (https atau localhost)."
        : "Browser ini tidak mendukung akses mikrofon.";
      return;
    }
    if (!window.MediaRecorder || !audioCtx) {
      statusEl.textContent = "Browser ini tidak mendukung perekaman audio.";
      return;
    }
    btnRec.disabled = true;
    statusEl.textContent = "Meminta izin mikrofon…";
    let s;
    try {
      s = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      btnRec.disabled = false;
      if (!closed) statusEl.textContent = micErrorMessage(err);
      return;
    }
    btnRec.disabled = false;
    if (closed) { s.getTracks().forEach((t) => t.stop()); return; }
    stream = s;
    if (audioCtx.state === "suspended") audioCtx.resume();

    const mime = pickRecorderMime();
    try {
      recorder = mime
        ? new MediaRecorder(stream, { mimeType: mime })
        : new MediaRecorder(stream);
    } catch (err) {
      cleanupCapture();
      statusEl.textContent = "Perekaman tidak bisa dimulai di browser ini.";
      return;
    }
    chunks = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size) chunks.push(e.data);
    };
    recorder.onstop = async () => {
      const type = recorder.mimeType || mime || "audio/webm";
      cleanupCapture();
      if (closed) return;
      const blob = new Blob(chunks, { type });
      chunks = [];
      statusEl.textContent = "Memproses rekaman…";
      try { buffer = await decodeBlob(blob); } catch (err) { buffer = null; }
      if (closed) return;
      if (!buffer || buffer.duration < 0.05) {
        statusEl.textContent = buffer
          ? "Rekaman terlalu pendek. Coba lagi."
          : "Rekaman tidak bisa diproses. Coba lagi.";
        buffer = null;
        timeEl.textContent = "0:00";
        btnStop.disabled = false;
        setMode("idle");
        return;
      }
      showReview();
    };

    try {
      srcNode = audioCtx.createMediaStreamSource(stream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      srcNode.connect(analyser); // tidak disambung ke speaker (hindari gema)
      meterData = new Uint8Array(analyser.fftSize);
    } catch (err) {
      analyser = null;
    }

    recorder.start(250);
    startedAt = performance.now();
    btnStop.disabled = false;
    statusEl.textContent = "Sedang merekam…";
    timeEl.textContent = "0:00";
    setMode("recording");
    timerId = setInterval(() => {
      const elapsed = (performance.now() - startedAt) / 1000;
      timeEl.textContent = fmtClock(elapsed);
      if (analyser) {
        analyser.getByteTimeDomainData(meterData);
        let sum = 0;
        for (let i = 0; i < meterData.length; i++) {
          const x = (meterData[i] - 128) / 128;
          sum += x * x;
        }
        meterFill.style.width =
          Math.min(100, Math.round(Math.sqrt(sum / meterData.length) * 220)) + "%";
      }
      if (elapsed >= MAX_RECORD_SECONDS) stopRec();
    }, 60);
  }

  function stopRec() {
    if (recorder && recorder.state !== "inactive") {
      btnStop.disabled = true;
      statusEl.textContent = "Memproses rekaman…";
      recorder.stop();
    }
  }

  function showReview() {
    stageEl.innerHTML = "";
    trimmer = createTrimmer(buffer, () => {
      stopPreview();
      if (resetPlayBtn) resetPlayBtn();
    });
    stageEl.appendChild(trimmer.el);
    resetPlayBtn = wirePreviewButton(btnPlay, buffer, trimmer);
    nameInput.value = uniqueSoundName("recording1");
    timeEl.textContent = fmtClock(buffer.duration);
    statusEl.textContent = "Geser pegangan ungu untuk memotong bagian awal atau akhir.";
    setMode("review");
    nameInput.focus();
    nameInput.select();
  }

  btnRec.addEventListener("click", startRec);
  btnStop.addEventListener("click", stopRec);
  btnAgain.addEventListener("click", () => {
    stopPreview();
    buffer = null;
    timeEl.textContent = "0:00";
    statusEl.textContent = "Klik Rekam, lalu bicara ke mikrofon.";
    setMode("idle");
  });
  btnSave.addEventListener("click", () => {
    if (!buffer || !trimmer) return;
    stopPreview();
    const r = trimmer.getRange();
    const out = r.isFull ? buffer : sliceBuffer(buffer, r.start, r.end);
    const snd = addSound({ name: nameInput.value, buffer: out });
    close();
    if (onSaved) onSaved(snd);
  });
  nameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") btnSave.click();
  });
  $(".sr-cancel").addEventListener("click", close);
  $(".scratch-dialog-close").addEventListener("click", close);
  setMode("idle");
  btnRec.focus();
}

// ---------- TAB SUARA ----------

function renderSoundsTab() {
  const panel = document.getElementById("sounds-panel");
  const listEl = document.getElementById("sounds-list");
  const editorEl = document.getElementById("sounds-editor");
  if (!panel || panel.hidden || !listEl || !editorEl) return;
  stopPreview();

  if (!soundLibrary.some((s) => s.id === selectedSoundId)) {
    selectedSoundId = soundLibrary[0] ? soundLibrary[0].id : null;
  }

  // Pastikan suara bawaan Meow memiliki buffer sintetis untuk waveform & efek
  soundLibrary.forEach((snd) => {
    if (!snd.buffer && (snd.id === "snd-meow" || snd.name === "Meow" || snd.builtin)) {
      snd.buffer = createMeowBuffer();
      if (snd.buffer) snd.duration = snd.buffer.duration;
    }
  });

  listEl.innerHTML = "";
  if (!soundLibrary.length) {
    listEl.innerHTML =
      '<div class="sounds-empty">Belum ada suara.<br>Klik tombol Rekam di bawah.</div>';
  }
  soundLibrary.forEach((snd, i) => {
    const item = document.createElement("div");
    item.className = "sound-item" + (snd.id === selectedSoundId ? " selected" : "");
    item.tabIndex = 0;
    item.setAttribute("role", "button");
    item.setAttribute("aria-pressed", String(snd.id === selectedSoundId));

    const head = document.createElement("div");
    head.className = "sound-item-head";
    const num = document.createElement("span");
    num.className = "sound-item-num";
    num.textContent = String(i + 1);
    const nm = document.createElement("span");
    nm.className = "sound-item-name";
    nm.textContent = snd.name;
    head.append(num, nm);

    const thumb = document.createElement("canvas");
    thumb.className = "sound-item-thumb";

    const dur = document.createElement("div");
    dur.className = "sound-item-dur";
    dur.textContent = snd.duration.toFixed(2) + " dtk";

    const del = document.createElement("button");
    del.type = "button";
    del.className = "sound-item-del";
    del.title = "Hapus suara";
    del.setAttribute("aria-label", "Hapus suara " + snd.name);
    del.textContent = "🗑";
    del.addEventListener("click", (e) => {
      e.stopPropagation();
      confirmDeleteSound(snd);
    });

    const select = () => {
      if (selectedSoundId === snd.id) return;
      selectedSoundId = snd.id;
      renderSoundsTab();
    };
    item.addEventListener("click", select);
    item.addEventListener("keydown", (e) => {
      if (e.target !== item) return;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(); }
    });

    item.append(head, thumb, dur, del);
    listEl.appendChild(item);
    drawWave(thumb, snd.buffer);
  });

  renderSoundEditor(editorEl);
}

function renderSoundEditor(editorEl) {
  editorEl.innerHTML = "";
  const snd = soundLibrary.find((s) => s.id === selectedSoundId);
  if (!snd) {
    editorEl.innerHTML =
      '<div class="sounds-empty">Rekam suara untuk mulai mengedit.</div>';
    return;
  }

  if (!snd.buffer && (snd.id === "snd-meow" || snd.name === "Meow" || snd.builtin)) {
    snd.buffer = createMeowBuffer();
    if (snd.buffer) snd.duration = snd.buffer.duration;
  }

  const nameRow = document.createElement("div");
  nameRow.className = "sound-edit-row";
  const nameLabel = document.createElement("label");
  nameLabel.textContent = "Nama";
  const nameInput = document.createElement("input");
  nameInput.className = "sound-edit-name";
  nameInput.type = "text";
  nameInput.maxLength = 40;
  nameInput.value = snd.name;
  nameInput.autocomplete = "off";
  nameInput.addEventListener("change", () => {
    const v = nameInput.value.trim();
    if (!v) { nameInput.value = snd.name; return; }
    if (v !== snd.name) renameSound(snd.id, v);
  });
  nameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") nameInput.blur();
  });
  nameLabel.appendChild(nameInput);
  nameRow.appendChild(nameLabel);
  editorEl.appendChild(nameRow);

  const info = document.createElement("div");
  info.className = "sound-edit-info";
  info.textContent =
    snd.duration.toFixed(2) + " detik" + (snd.builtin ? " · suara bawaan" : "");
  editorEl.appendChild(info);

  const actions = document.createElement("div");
  actions.className = "sound-edit-actions";
  const mkBtn = (text, cls) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "snd-btn" + (cls ? " " + cls : "");
    b.textContent = text;
    return b;
  };
  const btnPlay = mkBtn("▶ Putar");
  const btnDelete = mkBtn("🗑 Hapus", "danger");
  btnDelete.addEventListener("click", () => confirmDeleteSound(snd));

  if (snd.buffer) {
    const btnTrim = mkBtn("✂ Potong", "secondary");
    const btnUndo = mkBtn("↶ Urungkan", "secondary");
    const btnRedo = mkBtn("↷ Ulangi", "secondary");
    btnTrim.disabled = true;
    btnUndo.disabled = !snd.undoStack || snd.undoStack.length === 0;
    btnRedo.disabled = !snd.redoStack || snd.redoStack.length === 0;

    let resetPlay = null;
    const trimmer = createTrimmer(snd.buffer, () => {
      stopPreview();
      if (resetPlay) resetPlay();
      btnTrim.disabled = trimmer.getRange().isFull;
    });
    resetPlay = wirePreviewButton(btnPlay, snd.buffer, trimmer);
    editorEl.appendChild(trimmer.el);
    if (typeof trimmer.redraw === "function") {
      trimmer.redraw();
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => trimmer.redraw());
      }
      setTimeout(() => trimmer.redraw(), 50);
      setTimeout(() => trimmer.redraw(), 200);
    }

    // Toolbar 9 Efek Suara ala Scratch 3.0
    const SOUND_EFFECTS = [
      {
        type: "faster",
        name: "Faster",
        toastName: "Lebih Cepat (Faster)",
        icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M19.5 12c-.5-1.5-1.6-2.5-3.1-3l1.1-4.2c.2-.7-.3-1.4-1-1.6-.7-.2-1.4.3-1.6 1L13.8 8.4C12.6 8.2 11.2 8.4 10 9.1L8 4.6C7.7 3.9 6.9 3.6 6.2 3.9c-.7.3-1 1.1-.7 1.8l1.7 3.8C5.6 10.6 4.6 12.3 4.3 14.3H2c-.6 0-1 .4-1 1s.4 1 1 1h2.2c.3 3.4 3 6 6.4 6.3l-2.1 2.1c-.4.4-.4 1 0 1.4.2.2.5.3.7.3s.5-.1.7-.3l3.5-3.5c.3-.3.4-.7.3-1.1-.1-.4-.4-.7-.8-.8H13c-2.8 0-5.1-2-5.7-4.6.8-.7 1.8-1.2 3-1.2 1.6 0 3 1 3.6 2.4l4.2 2.1c.5.2 1 .1 1.4-.3.4-.4.5-.9.4-1.4l-.8-2.8c1.3-.4 2.2-1.5 2.4-2.8z"/></svg>`
      },
      {
        type: "slower",
        name: "Slower",
        toastName: "Lebih Lambat (Slower)",
        icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cx="11" cy="13" r="5.5"/><path d="M11 9.5a3.5 3.5 0 1 0 3.5 3.5" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/><path d="M16.5 15c1.4 0 2.8-.9 2.8-2.7 0-.6.4-1 1-1s1 .4 1 1c0 2.6-1.9 4.7-4.8 4.7H5c-1.1 0-2-.9-2-2s.9-2 2-2h3"/><circle cx="20.5" cy="9.5" r="1"/><line x1="20.5" y1="9.5" x2="20.5" y2="11.5" stroke="currentColor" stroke-width="1.4"/></svg>`
      },
      {
        type: "louder",
        name: "Louder",
        toastName: "Lebih Keras (Louder)",
        icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>`
      },
      {
        type: "softer",
        name: "Softer",
        toastName: "Lebih Lembut (Softer)",
        icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M7 9v6h4l5 5V4L11 9H7zm11.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/></svg>`
      },
      {
        type: "mute",
        name: "Mute",
        toastName: "Bisu (Mute)",
        icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27l4.73 4.73H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>`
      },
      {
        type: "fade_in",
        name: "Fade in",
        toastName: "Pudar Masuk (Fade in)",
        icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M4 19h16v-2H4v2zM4 16h2.5v-2H4v2zm4.5 0H11v-5H8.5v5zm4.5 0h2.5V8H13v8zm4.5 0H20V4.5h-2.5V16z"/></svg>`
      },
      {
        type: "fade_out",
        name: "Fade out",
        toastName: "Pudar Keluar (Fade out)",
        icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M4 19h16v-2H4v2zM4 16h2.5V4.5H4V16zm4.5 0H11V8H8.5v8zm4.5 0h2.5v-5H13v5zm4.5 0H20v-2h-2.5v2z"/></svg>`
      },
      {
        type: "reverse",
        name: "Reverse",
        toastName: "Balikkan (Reverse)",
        icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6.99 11L3 15l3.99 4v-3H14v-2H6.99v-3zM21 9l-3.99-4v3H10v2h7.01v3L21 9z"/></svg>`
      },
      {
        type: "robot",
        name: "Robot",
        toastName: "Efek Robot",
        icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 2a1 1 0 0 1 1 1v2.08C17.05 5.57 20 8.44 20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6c0-3.56 2.95-6.43 7-6.92V3a1 1 0 0 1 1-1zm-4 9a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm8 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm-6.5 5.5a.75.75 0 0 0 0 1.5h5a.75.75 0 0 0 0-1.5h-5zM2 13a1 1 0 0 1 1-1h1v4H3a1 1 0 0 1-1-1v-2zm18 0h1a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-1v-4z"/></svg>`
      }
    ];

    const fxToolbar = document.createElement("div");
    fxToolbar.className = "sound-effects-toolbar";
    fxToolbar.setAttribute("role", "toolbar");
    fxToolbar.setAttribute("aria-label", "Efek Suara Scratch");

    SOUND_EFFECTS.forEach((fx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sound-fx-btn";
      btn.title = fx.toastName;
      btn.setAttribute("aria-label", fx.name);

      const iconEl = document.createElement("span");
      iconEl.className = "sound-fx-icon";
      iconEl.innerHTML = fx.icon;

      const lblEl = document.createElement("span");
      lblEl.className = "sound-fx-label";
      lblEl.textContent = fx.name;

      btn.append(iconEl, lblEl);

      btn.addEventListener("click", () => {
        if (!snd.buffer) return;
        stopPreview();
        if (resetPlay) resetPlay();
        pushSoundHistory(snd);
        const r = trimmer.getRange();
        const newBuf = applyAudioEffect(snd.buffer, fx.type, r.start, r.end);
        if (newBuf) {
          snd.buffer = newBuf;
          snd.duration = newBuf.duration;
          snd.builtin = false;
          renderSoundsTab();
          if (window.showScratchToast) {
            window.showScratchToast(`Efek Suara: <strong>${fx.toastName}</strong>`, "✨");
          }
          const curSnd = soundLibrary.find((s) => s.id === selectedSoundId);
          if (curSnd && curSnd.buffer) {
            playPreview(curSnd.buffer, r.isFull ? 0 : r.start, r.isFull ? curSnd.buffer.duration : r.end);
          }
        }
      });

      fxToolbar.appendChild(btn);
    });

    editorEl.appendChild(fxToolbar);

    const hint = document.createElement("div");
    hint.className = "sound-edit-hint";
    hint.textContent =
      "Geser pegangan hijau di kiri/kanan untuk memilih bagian suara, lalu klik efek suara di atas atau tombol Potong.";
    editorEl.appendChild(hint);

    btnTrim.addEventListener("click", () => {
      const r = trimmer.getRange();
      if (r.isFull) return;
      stopPreview();
      pushSoundHistory(snd);
      snd.buffer = sliceBuffer(snd.buffer, r.start, r.end);
      snd.duration = snd.buffer.duration;
      snd.builtin = false;
      renderSoundsTab();
      if (window.showScratchToast) {
        window.showScratchToast("Bagian suara berhasil dipotong", "✂");
      }
    });

    btnUndo.addEventListener("click", () => {
      if (!snd.undoStack || snd.undoStack.length === 0) return;
      stopPreview();
      if (!snd.redoStack) snd.redoStack = [];
      snd.redoStack.push(cloneAudioBuffer(snd.buffer));
      snd.buffer = snd.undoStack.pop();
      snd.duration = snd.buffer.duration;
      renderSoundsTab();
      if (window.showScratchToast) {
        window.showScratchToast("Perubahan dibatalkan", "↶");
      }
    });

    btnRedo.addEventListener("click", () => {
      if (!snd.redoStack || snd.redoStack.length === 0) return;
      stopPreview();
      if (!snd.undoStack) snd.undoStack = [];
      snd.undoStack.push(cloneAudioBuffer(snd.buffer));
      snd.buffer = snd.redoStack.pop();
      snd.duration = snd.buffer.duration;
      renderSoundsTab();
      if (window.showScratchToast) {
        window.showScratchToast("Perubahan diterapkan kembali", "↷");
      }
    });

    actions.append(btnPlay, btnTrim, btnUndo, btnRedo, btnDelete);
  } else {
    btnPlay.addEventListener("click", () => playSoundByName(snd.name, false));
    actions.append(btnPlay, btnDelete);
  }
  editorEl.appendChild(actions);
}

// Fungsi switcher tab global yang siap dipakai kapanpun tombol tab diklik
if (typeof window.switchEditorTab !== "function") {
  window.switchEditorTab = function(tab) {
    const isCode = tab === "code";
    const isCostumes = tab === "costumes";
    const isSounds = tab === "sounds";
    const tabCode = document.getElementById("tab-code");
    const tabCostumes = document.getElementById("tab-costumes");
    const tabSounds = document.getElementById("tab-sounds");
    if (tabCode) {
      tabCode.classList.toggle("active", isCode);
      tabCode.setAttribute("aria-selected", String(isCode));
    }
    if (tabCostumes) {
      tabCostumes.classList.toggle("active", isCostumes);
      tabCostumes.setAttribute("aria-selected", String(isCostumes));
    }
    if (tabSounds) {
      tabSounds.classList.toggle("active", isSounds);
      tabSounds.setAttribute("aria-selected", String(isSounds));
    }
    const codeTabContent = document.getElementById("code-tab-content");
    const costumesPanel = document.getElementById("costumes-panel");
    const soundsPanel = document.getElementById("sounds-panel");
    const codeArea = document.getElementById("script-area");
    const categoriesSidebar = document.querySelector(".sidebar-categories");
    const palettePanel = document.getElementById("palette-scroll");

    if (codeTabContent) {
      codeTabContent.style.display = isCode ? "flex" : "none";
    } else {
      if (codeArea) codeArea.style.display = isCode ? "" : "none";
      if (categoriesSidebar) categoriesSidebar.style.display = isCode ? "" : "none";
      if (palettePanel) palettePanel.style.display = isCode ? "" : "none";
    }
    if (costumesPanel) costumesPanel.style.display = isCostumes ? "flex" : "none";
    if (soundsPanel) {
      soundsPanel.hidden = !isSounds;
      soundsPanel.style.display = isSounds ? "flex" : "none";
    }

    if (isCostumes) {
      if (typeof window.renderCostumesList === "function") window.renderCostumesList();
      if (typeof window.loadCostumeToEditor === "function") window.loadCostumeToEditor();
    }
    if (isSounds && typeof renderSoundsTab === "function") {
      renderSoundsTab();
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => {
          const wrap = document.querySelector(".trim-wrap");
          if (wrap && typeof wrap._redraw === "function") wrap._redraw();
        });
      }
      setTimeout(() => {
        const wrap = document.querySelector(".trim-wrap");
        if (wrap && typeof wrap._redraw === "function") wrap._redraw();
      }, 50);
    } else if (!isSounds && typeof stopPreview === "function") {
      stopPreview();
    }
  };
}

function initSoundsTab() {
  const recordBtn = document.getElementById("sounds-record-btn");
  if (recordBtn && !recordBtn._soundBound) {
    recordBtn._soundBound = true;
    recordBtn.addEventListener("click", () => openSoundRecorder());
  }

  // Delegasi tab click sedini mungkin agar tab Code, Costumes, dan Sounds
  // langsung responsif saat halaman baru pertama kali dimuat
  const tabCode = document.getElementById("tab-code");
  const tabCostumes = document.getElementById("tab-costumes");
  const tabSounds = document.getElementById("tab-sounds");

  if (tabCode && !tabCode._boundTab) {
    tabCode._boundTab = true;
    tabCode.addEventListener("click", () => {
      if (typeof window.switchEditorTab === "function") window.switchEditorTab("code");
    });
  }
  if (tabCostumes && !tabCostumes._boundTab) {
    tabCostumes._boundTab = true;
    tabCostumes.addEventListener("click", () => {
      if (typeof window.switchEditorTab === "function") window.switchEditorTab("costumes");
    });
  }
  if (tabSounds && !tabSounds._boundTab) {
    tabSounds._boundTab = true;
    tabSounds.addEventListener("click", () => {
      if (typeof window.switchEditorTab === "function") window.switchEditorTab("sounds");
    });
  }
}

initSoundsTab();


