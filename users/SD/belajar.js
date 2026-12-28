(async function () {

  const authToken = localStorage.getItem("authToken");

  if (!authToken) {
    window.location.replace("/index.html");
    return;
  }

  try {
    const response = await fetch("/api/auth/me", {
      headers: {
        Authorization: "Bearer " + authToken
      }
    });

    if (!response.ok) {
      localStorage.removeItem("isLoggedIn");
      localStorage.removeItem("username");
      localStorage.removeItem("scratch_user");
      localStorage.removeItem("authToken");

      window.location.replace("/index.html");
      return;
    }

    const user = await response.json();

    localStorage.setItem("username", user.username);
    localStorage.setItem("scratch_user", user.username);
    localStorage.setItem("isLoggedIn", "true");

    // Samakan koin & progres dengan server (sama seperti dashboard dan halaman Koin)
    if (typeof LP !== "undefined" && typeof LP.loadFromServer === "function") {
      await LP.loadFromServer();
    }

  } catch (error) {
    console.error("Gagal memeriksa sesi:", error);
    window.location.replace("/index.html");
    return;
  }

  // Proteksi akun agar hanya mengakses jalur sesuai paket / trial aktif
  if (window.TrialGate && typeof window.TrialGate.guardStudyPage === "function") {
    if (window.TrialGate.guardStudyPage("sd") === false) {
      return;
    }
  }

  const app = document.getElementById("app");
  let curPemb = null;                              // id pembelajaran yang daftar tasknya sedang tampil (null = halaman lain)
  let tahap = LP.tahap[0];                         // tahap yang sedang dibuka (berubah sesuai task / jalur)
  const $points = document.getElementById("pointsValue");
  // Tampilkan saldo koin (total koin − hadiah yang dibeli), sama dengan dashboard & halaman Koin
  const refreshPoints = () => { $points.textContent = LP.saldo(); };
  const esc = window.DCUtils.esc;
  const fa = (cls, extraStyle) => '<i class="fa-solid ' + cls + '"' + (extraStyle ? ' style="' + extraStyle + '"' : '') + ' aria-hidden="true"></i>';
  const ICON_MAP = {
    "🎬": "fa-clapperboard", "🖥️": "fa-desktop", "🏺": "fa-shapes", "🏠": "fa-house", "🐷": "fa-film",
    "🎮": "fa-gamepad", "🧊": "fa-cubes", "🌐": "fa-globe",
    "🌱": "fa-seedling", "🌟": "fa-star", "🚀": "fa-rocket",
    "🟢": "fa-circle-dot", "🧩": "fa-puzzle-piece", "📝": "fa-code", "🎨": "fa-paintbrush",
    "🔒": "fa-lock", "🌕": "fa-circle-play", "✅": "fa-circle-check",
    "⭐": "fa-coins", "📖": "fa-book-open", "🏆": "fa-trophy", "👉": "fa-arrow-right",
    "🔄": "fa-arrows-rotate", "📚": "fa-book", "🧭": "fa-compass", "📤": "fa-paper-plane",
    "📺": "fa-circle-play", "❌": "fa-circle-xmark", "🚩": "fa-flag", "💡": "fa-lightbulb",
    "🎯": "fa-bullseye", "📮": "fa-inbox", "📸": "fa-camera", "🔗": "fa-link",
    "🎁": "fa-gift", "📌": "fa-thumbtack", "🎉": "fa-party-horn", "🎓": "fa-graduation-cap"
  };
  const PATH_ICONS = {
    p1: "fa-clapperboard", p2: "fa-desktop", p3: "fa-shapes", p4: "fa-house", p5: "fa-film",
    g1: "fa-gamepad", g2: "fa-cubes", g3: "fa-globe"
  };
  const mapIcon = (em, style) => fa(ICON_MAP[em] || "fa-circle-info", style);
  const pathIcon = (pb, style) => fa(PATH_ICONS[pb && pb.id] || ICON_MAP[pb && pb.emoji] || "fa-code", style);
  const stripEmoji = (s) => String(s || "").replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\uFE0F?\s*/gu, "").trim();
  refreshPoints();

  // ---------- POPUP (berhasil / gagal / info — satu desain) ----------
  function popup(o) {
    const old = document.querySelector(".mission-overlay");
    if (old) old.remove();
    const ov = document.createElement("div");
    ov.className = "mission-overlay";
    ov.innerHTML =
      '<div class="mission-popup ' + (o.type || "ok") + '">' +
        '<div class="mp-emoji">' + o.emoji + "</div>" +
        "<h2>" + esc(o.title) + "</h2>" +
        (o.name ? '<p class="mp-name">' + esc(o.name) + "</p>" : "") +
        (o.html || "") +
        (o.unmet && o.unmet.length ? '<ul class="mp-unmet">' + o.unmet.map((u) => "<li>" + esc(u) + "</li>").join("") + "</ul>" : "") +
        '<div class="mp-actions"></div>' +
      "</div>";
    const box = ov.querySelector(".mp-actions");
    (o.buttons || []).forEach((b) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = b.cls || "mp-secondary";
      btn.textContent = b.label;
      btn.addEventListener("click", () => { ov.remove(); if (b.fn) b.fn(); });
      box.appendChild(btn);
    });
    document.body.appendChild(ov);
  }

  // ---------- GERBANG MATERI ----------
  // Task baru boleh dikerjakan setelah halaman materinya dibaca sampai selesai (dicatat oleh shared/js/materi-gate.js).
  const materiBack = (t) => "/belajar.html?task=" + t.id;
  function popupMateri(t) {
    popup({ type: "info", emoji: fa("fa-book-open", "color:#0052FF"), title: "Baca materinya dulu ya!",
      html: '<p class="mp-info">Task <b>' + esc(t.title) + '</b> baru bisa dikerjakan kalau kamu sudah membaca materinya <b>sampai selesai</b>.</p>',
      buttons: [{ label: "Baca Materi", cls: "mp-primary", fn: () => { window.location.href = LP.materiHref(t, materiBack(t)); } },
                { label: "Nanti saja", cls: "mp-secondary" }] });
  }

  // ---------- 1. PETA TAHAP ----------
  function renderTahapTabs() {
    if (!LP.tahap || LP.tahap.length <= 1) return "";
    const tabs = LP.tahap.map((th) => {
      const isCur = th.id === tahap.id;
      return '<button type="button" class="tahap-tab-btn' + (isCur ? ' is-active' : '') + '" data-th="' + th.id + '">' +
        '<span class="t-emoji">' + mapIcon(th.emoji) + '</span>' +
        '<div class="t-meta"><b>' + esc(th.nama) + '</b><small>Usia ' + esc(th.usia) + '</small></div>' +
      '</button>';
    }).join("");
    return '<div class="tahap-nav-wrap"><div class="tahap-nav-tabs">' + tabs + '</div></div>';
  }

  function bindTahapTabs() {
    app.querySelectorAll(".tahap-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = LP.tahap.find((x) => x.id === btn.dataset.th);
        if (found) {
          tahap = found;
          showTahap();
        }
      });
    });
  }

  function showTahap() {
    curPemb = null;
    setBackGrup(null);
    if (tahap.mode === "pilih-jalur") return showJalur();   // Tahap 2: anak memilih satu jalur
    const prog = LP.progressOfTahap(tahap);
    const pct = Math.round((prog.done / prog.total) * 100);

    const cards = tahap.pembelajaran.filter((pb) => !pb.induk).map((pb) => {
      const p = typeof LP.progressOfGrup === "function" ? LP.progressOfGrup(pb) : LP.progressOf(pb);
      const allTasks = [pb].concat(typeof LP.anakJalur === "function" ? LP.anakJalur(pb) : []).reduce((a, x) => a.concat(x.tasks || []), []);
      const dots = allTasks.map((t) => '<i class="' + (LP.isDone(t.id) ? "on" : "") + '">' + (LP.isDone(t.id) ? "✓" : "") + "</i>").join("") +
                   '<i class="trophy ' + (p.projectDone ? "on" : "") + '">' + fa("fa-trophy") + '</i>';
      const label = p.done === 0 ? "Mulai belajar" : p.done === p.total ? "Lihat lagi" : "Lanjutkan";
      return '<button class="pcard" data-p="' + pb.id + '" style="--c:' + pb.warna + '">' +
        '<div class="pe">' + pathIcon(pb, "color:#fff") + "</div><h3>" + esc(pb.judul) + "</h3><p>" + esc(pb.desc) + "</p>" +
        '<div class="dots">' + dots + "</div>" +
        '<div class="pcount">' + p.taskDone + " dari " + allTasks.length + " task" + (p.projectDone ? " • Project selesai!" : "") + "</div>" +
        '<span class="go">' + label + " →</span></button>";
    }).join("");

    app.innerHTML =
      renderTahapTabs() +
      '<div class="tahap-hero' + (tahap.no === 2 ? ' t2' : tahap.no === 3 ? ' t3' : '') + '">' +
        "<h1>" + esc(tahap.nama) + "</h1>" +
        "<p>Untuk anak usia " + esc(tahap.usia) + ". " + esc(tahap.desc) + "</p>" +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="bar-text">' + prog.done + " dari " + prog.total + " langkah selesai</div></div>" +
      '<div class="flow"><b>Tahap ' + tahap.no + ' (' + esc(tahap.usia) + ')</b><span>→</span><b>' + fa("fa-book") + ' Pilih Pembelajaran</b><span>→</span><b>' + fa("fa-puzzle-piece") + ' Task 1–5</b><span>→</span><b>' + fa("fa-trophy") + ' Project Akhir</b><span>→</span><b>' + fa("fa-paper-plane") + ' Submit</b></div>' +
      '<h2 class="sec-title">' + fa("fa-book") + ' Pilih pembelajaran</h2><div class="pgrid">' + cards + "</div>";

    bindTahapTabs();

    app.querySelectorAll(".pcard").forEach((c) => {
      if (window.TrialGate && !window.TrialGate.isPathAllowed("sd", c.dataset.p)) {
        c.classList.add("trial-locked");
        if (!c.querySelector(".trial-lock-badge")) {
          const lk = document.createElement("span");
          lk.className = "trial-lock-badge";
          lk.innerHTML = fa("fa-lock") + " Terkunci";
          c.appendChild(lk);
        }
      }
      c.addEventListener("click", () => {
        if (window.TrialGate && !window.TrialGate.isPathAllowed("sd", c.dataset.p)) {
          window.TrialGate.showLockModal(c.querySelector("h3") ? c.querySelector("h3").textContent : "Jalur ini");
          return;
        }
        showPemb(c.dataset.p);
      });
    });
    window.scrollTo(0, 0);
  }

  // ---------- 1b. PILIH JALUR (Tahap 2) ----------
  function showJalur() {
    curPemb = null;
    setBackGrup(null);
    const chosen = LP.chosen(tahap.id);
    const cards = tahap.pembelajaran.filter((pb) => !pb.induk).map((pb) => {
      const p = typeof LP.progressOfGrup === "function" ? LP.progressOfGrup(pb) : LP.progressOf(pb);
      const allTasks = [pb].concat(typeof LP.anakJalur === "function" ? LP.anakJalur(pb) : []).reduce((a, x) => a.concat(x.tasks || []), []);
      const dots = allTasks.map((t) => '<i class="' + (LP.isDone(t.id) ? "on" : "") + '">' + (LP.isDone(t.id) ? "✓" : "") + "</i>").join("") +
                   '<i class="trophy ' + (p.projectDone ? "on" : "") + '">' + fa("fa-trophy") + '</i>';
      const label = p.done === 0 ? "Pilih jalur ini" : p.done === p.total ? "Lihat lagi" : "Lanjutkan";
      const topik = pb.topik.map((t) => "<li>" + esc(t) + "</li>").join("");
      return '<button class="jcard' + (chosen === pb.id ? " mine" : "") + '" type="button" data-p="' + pb.id + '" style="--c:' + pb.warna + '">' +
        (chosen === pb.id ? '<span class="j-chip">' + fa("fa-star") + ' Jalurmu</span>' : "") +
        '<div class="j-emoji">' + pathIcon(pb, "color:#fff") + "</div><h3>" + esc(pb.judul) + '</h3><p class="j-tag">“' + esc(pb.tagline) + "”</p>" +
        '<ul class="j-topics">' + topik + "</ul>" +
        '<div class="dots">' + dots + "</div>" +
        '<div class="pcount">' + p.taskDone + " dari " + allTasks.length + " task" + (p.projectDone ? " • Project selesai!" : "") + "</div>" +
        '<span class="go">' + label + " →</span></button>";
    }).join("");

    app.innerHTML =
      renderTahapTabs() +
      '<div class="tahap-hero t2">' +
        "<h1>" + esc(tahap.nama) + "</h1>" +
        "<p>Untuk anak usia " + esc(tahap.usia) + ". Pilih satu jalur yang paling kamu suka. Kamu boleh ganti jalur kapan saja, progresmu tetap tersimpan!</p></div>" +
      '<div class="flow"><b>Tahap 2 (' + esc(tahap.usia) + ')</b><span>→</span><b>' + fa("fa-compass") + ' Pilih Jalur</b><span>→</span><b>' + fa("fa-puzzle-piece") + ' Task 1–5</b><span>→</span><b>' + fa("fa-trophy") + ' Project Akhir</b><span>→</span><b>' + fa("fa-paper-plane") + ' Submit</b></div>' +
      '<h2 class="sec-title">' + fa("fa-compass") + ' Pilih jalurmu</h2><div class="jgrid">' + cards + "</div>";

    bindTahapTabs();

    app.querySelectorAll(".jcard").forEach((c) => {
      if (window.TrialGate && !window.TrialGate.isPathAllowed("sd", c.dataset.p)) {
        c.classList.add("trial-locked");
        if (!c.querySelector(".trial-lock-badge")) {
          const lk = document.createElement("span");
          lk.className = "trial-lock-badge";
          lk.innerHTML = fa("fa-lock") + " Terkunci";
          c.appendChild(lk);
        }
      }
      c.addEventListener("click", () => {
        if (window.TrialGate && !window.TrialGate.isPathAllowed("sd", c.dataset.p)) {
          window.TrialGate.showLockModal(c.querySelector("h3") ? c.querySelector("h3").textContent : "Jalur ini");
          return;
        }
        showPemb(c.dataset.p);
      });
    });
    window.scrollTo(0, 0);
  }

  // ---------- label status & koin (dipakai di daftar task dan detail task) ----------
  function statusChip(t) {
    if (t.type === "project" && LP.isUnlocked(t.id)) {          // Project Akhir: Belum dikerjakan / Sedang dikerjakan / Sudah dikumpulkan
      const ps = LP.projectStatus(t.id), pst = LP.PROJECT_STATUS[ps];
      return '<span class="badge st-' + ps + '">' + mapIcon(pst.icon) + " " + pst.nama + "</span>";
    }
    const st = LP.status(t.id), s = LP.STATUS[st];
    const iconCls = st === "selesai" ? "fa-circle-check" : st === "terkunci" ? "fa-lock" : "fa-circle-play";
    return '<span class="badge st-' + st + '">' + fa(iconCls) + " " + s.nama + "</span>";
  }
  function toolChip(t) {
    const ed = LP.editorOf(t);
    if (ed) return '<span class="badge tool">' + mapIcon(ed.icon) + " " + ed.nama + "</span>";
    const pr = LP.praktikOf(t);                                  // kuis/external yang punya praktik di editor atau aktivitas nyata
    return pr && pr.key !== "external" ? '<span class="badge tool">' + mapIcon(pr.icon) + " " + pr.nama + "</span>" : "";
  }

  // ---------- MULAI PRAKTIK (block → Block Editor, text → Text Editor, external/physical → petunjuk) ----------
  function praktikBox(t, pb) {
    const pr = LP.praktikOf(t);
    if (!pr) return "";
    const u = LP.upload(t.id), app = esc(LP.aplikasiOf(t, pb));
    const info = pr.key === "text" ? "Buka <b>Text Editor</b> untuk menulis kode HTML dan CSS. Hasilnya langsung terlihat di sebelah kanan. Kalau sudah, kembali ke halaman ini."
      : pr.key === "block" ? "Buka <b>Block Editor</b> untuk menyusun blok. Kalau sudah, kembali ke halaman ini."
      : pr.key === "physical" ? "Siapkan bahan-bahannya dan buat karyamu langsung. Kalau sudah, kembali ke halaman ini."
      : "Buka <b>" + app + "</b> dan ikuti langkah-langkah di bawah. Kalau sudah, kembali ke halaman ini.";
    const label = pr.folder ? (u.mulai ? "Lanjutkan Praktik di " + pr.nama + " ▶" : fa("fa-rocket") + " Mulai Praktik") : (u.mulai ? fa("fa-circle-check") + " Praktik sudah dimulai" : fa("fa-rocket") + " Mulai Praktik");
    return '<div class="box mulai"><h4>' + mapIcon(pr.icon) + " Praktik: " + (pr.key === "external" ? app : pr.nama) + '</h4><p class="mp-info" style="text-align:left;margin-top:0">' + info + "</p>" +
      '<button type="button" class="btn green" id="praktikBtn">' + label + "</button></div>";
  }
  function bindPraktik(f) {
    const btn = document.getElementById("praktikBtn"), pr = LP.praktikOf(f.task);
    if (!btn || !pr) return;
    btn.addEventListener("click", () => {
      LP.saveUpload(f.task.id, { mulai: true });
      if (pr.folder) { window.location.href = LP.praktikHref(f.task.id, false); return; }   // block / text → buka editor
      btn.innerHTML = fa("fa-circle-check") + " Praktik sudah dimulai";                      // external / physical → petunjuk + checklist
      const app = esc(LP.aplikasiOf(f.task, f.pemb));
      popup({ type: "info", emoji: mapIcon(pr.icon, "color:#0052FF"), title: "Selamat berpraktik!",
        html: '<p class="mp-info">' + (pr.key === "physical"
          ? "Siapkan bahan dan kerjakan langkah-langkah di bawah. Kalau sudah, foto karyamu, lalu centang checklist."
          : "Buka <b>" + app + "</b> dan ikuti langkah-langkahnya. Kalau sudah, kembali ke halaman ini lalu centang checklist.") + "</p>",
        buttons: [{ label: "Siap!", cls: "mp-primary", fn: () => { const el = document.getElementById("stepsBox"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); } }] });
    });
  }
  function pointChip(t) { return '<span class="badge pts">' + fa("fa-coins") + " " + LP.poinOf(t) + " koin</span>"; }
  function listBox(title, items, cls, tag) {
    if (!items || !items.length) return "";
    tag = tag || "ul";
    return '<div class="box ' + (cls || "") + '"><h4>' + title + "</h4><" + tag + ">" + items.map((i) => "<li>" + esc(i) + "</li>").join("") + "</" + tag + "></div>";
  }

  // ---------- 2. JALUR SATU PEMBELAJARAN ----------
  function findPemb(id) {
    for (const th of LP.tahap) { const pb = th.pembelajaran.find((p) => p.id === id); if (pb) return pb; }
    return null;
  }
  function tahapOf(pb) { return LP.tahap.find((th) => th.pembelajaran.includes(pb)); }
  function tahapCrumb() { return { go: "tahap", text: "Tahap " + tahap.no }; }

  // pembelajaran dengan beberapa jalur (Game Development): induk + jalur anak
  const grupOf = (pb) => (typeof LP.indukOf === "function" ? LP.indukOf(pb) : null);
  function namaJalur(pb) {
    const g = grupOf(pb), m = g && typeof LP.metaJalur === "function" && LP.metaJalur(pb);
    return m ? m.judul : pb.judul;
  }
  function pathCrumbs(pb, last) {
    const g = grupOf(pb), parts = [tahapCrumb()];
    if (g) parts.push({ go: "grup", text: pathIcon(g) + " " + esc(g.judul) });
    parts.push({ go: "pemb", text: (g ? "" : pathIcon(pb) + " ") + esc(g ? namaJalur(pb) : pb.judul) });
    if (last) parts.push(last);
    return crumbs(parts);
  }

  const $bhBack = document.querySelector(".bh-back");
  let _backGrup = null;
  if ($bhBack) {
    $bhBack.addEventListener("click", (e) => {
      if (_backGrup) { e.preventDefault(); showSubJalur(_backGrup); }
    });
  }
  function setBackGrup(g) {
    _backGrup = g || null;
    if (!$bhBack) return;
    if (g) { $bhBack.textContent = "← " + g.judul; $bhBack.href = "/belajar.html?p=" + g.id; }
    else { $bhBack.textContent = "← Dashboard"; $bhBack.href = "/dashboard.html"; }
  }

  function showSubJalur(g, skipPush) {
    curPemb = null;
    setBackGrup(null);
    tahap = tahapOf(g);
    if (!skipPush && window.history && history.pushState) {
      const want = "?p=" + encodeURIComponent(g.id);
      if (window.location.search !== want) history.pushState({ view: "grup", id: g.id }, "", "/belajar.html" + want);
    }
    const gp = LP.progressOfGrup(g), pct = gp.total ? Math.round((gp.done / gp.total) * 100) : 0;
    const cards = g.jalur.map((j, i) => {
      const real = j.id === g.id ? g : LP.anakJalur(g).find((a) => a.id === j.id);
      const judul = j.judul || "";
      const style = ' style="--c:' + (j.warna || g.warna) + '; --d:' + (i * 0.07) + 's"';
      const target = real || g;
      const isFin = !!target.isFinal;
      const cardIcon = isFin ? fa("fa-trophy", "color:#fff") : pathIcon(g, "color:#fff");
      const head = '<div class="sj-icon">' + cardIcon + "</div><h3>" + esc(judul) + "</h3><p>" + esc(j.desc || "") + "</p>";
      const p = LP.progressOf(target);
      const dots = (target.tasks || []).map((t) => '<i class="' + (LP.isDone(t.id) ? "on" : "") + '"></i>').join("") + '<i class="trophy ' + (p.projectDone ? "on" : "") + '">' + fa("fa-trophy") + '</i>';
      const status = isFin ? (p.projectDone ? "✓ Lulus Final Project!" : "Ujian Final Project") : (p.done === 0 ? "Belum mulai" : p.done === p.total ? "✓ Selesai!" : p.done + "/" + p.total + " selesai");
      return '<button type="button" class="sj-card' + (p.done === p.total ? " complete" : "") + '" data-p="' + target.id + '"' + style + ">" + head +
        '<div class="sj-dots">' + dots + '</div><span class="sj-status">' + status + "</span></button>";
    }).join("");

    app.innerHTML =
      crumbs([tahapCrumb(), { go: "grup", text: pathIcon(g) + " " + esc(g.judul) }]) +
      '<div style="--c:' + g.warna + '"><div class="phead"><div class="pe">' + pathIcon(g, "color:#fff") + "</div><div><h1>" + esc(g.judul) + "</h1><p>" + esc(g.desc) + "</p>" +
        '<div class="bar"><i style="width:' + pct + '%"></i></div><div class="bar-text">' + gp.done + " dari " + gp.total + " selesai</div></div></div></div>" +
      '<div class="sj-grid">' + cards + "</div>";
    app.querySelectorAll(".crumbs button").forEach((b) => b.addEventListener("click", () => { if (b.dataset.go === "tahap") showTahap(); }));
    app.querySelectorAll(".sj-card[data-p]").forEach((c) => c.addEventListener("click", () => showPath(c.dataset.p)));
    window.scrollTo(0, 0);
  }

  function crumbs(parts) {
    return '<div class="crumbs">' + parts.map((p, i) => (i ? "<span>›</span>" : "") +
      '<button type="button" data-go="' + p.go + '">' + p.text + "</button>").join("") + "</div>";
  }
  function bindCrumbs(pbId) {
    app.querySelectorAll(".crumbs button").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.go === "tahap") showTahap();
      else if (b.dataset.go === "grup") showSubJalur(grupOf(findPemb(pbId)));
      else showPath(pbId);
    }));
  }

  function showPemb(pbId) {
    const pb = findPemb(pbId);
    if (pb && pb.jalur && !pb.induk && typeof LP.anakJalur === "function") return showSubJalur(pb);
    showPath(pbId);
  }

  function showPath(pbId, skipPush) {
    const pb = findPemb(pbId);
    if (!pb) return showTahap();
    curPemb = pbId;
    tahap = tahapOf(pb);
    const gParent = grupOf(pb);
    setBackGrup(gParent);
    if (!skipPush && gParent && window.history && history.pushState) {
      const want = "?p=" + encodeURIComponent(pb.id) + "&sub=1";
      if (window.location.search !== want) history.pushState({ view: "path", id: pb.id, gId: gParent.id }, "", "/belajar.html" + want);
    }
    if (tahap.mode === "pilih-jalur") LP.choose(tahap.id, pb.id);   // ingat jalur yang dipilih
    const items = pb.isFinal && pb.project
      ? [Object.assign({}, pb.project, { _materiDeleted: true })]
      : LP.items(pb);
    const p = LP.progressOf(pb);
    const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;

    const extraCurriculumMaterials = Array.isArray(pb.extraMaterials) ? pb.extraMaterials : [];
    const matchedCurriculumJalurId = pb._curriculumJalurId || "";
    const renderExtraItem = (cm, op) => {
      const href = "/shared/materi.html?cid=" + encodeURIComponent(cm.id) + "&jid=" + encodeURIComponent(matchedCurriculumJalurId) + "&kembali=" + encodeURIComponent("/belajar.html?p=" + pb.id);
      return '<div class="node ' + (op ? "current" : "locked") + '"><div class="circle">' + (op ? fa("fa-book-open") : fa("fa-lock")) + '</div>' +
        '<div class="ncard"><div><div class="nlabel">MATERI TAMBAHAN • KURIKULUM</div>' +
        "<h3>" + esc(cm.judul || "Materi") + "</h3><p>" + esc(cm.subjudul || "Materi tambahan dari kurikulum") + "</p>" +
        '<span class="badge">' + fa("fa-book-open") + ' Materi Kurikulum</span></div><div class="nacts">' +
        (op ? '<a class="btn green mlink" href="' + esc(href) + '">' + fa("fa-book-open") + ' Baca Materi →</a>' : '<button class="btn grey" type="button" disabled>' + fa("fa-lock") + ' Terkunci</button>') +
        '</div></div></div>';
    };
    const renderExtrasAfter = (idx, op) => extraCurriculumMaterials
      .filter((cm) => (typeof cm._afterStaticIdx === "number" ? cm._afterStaticIdx : items.length - 1) === idx)
      .map((cm) => renderExtraItem(cm, op))
      .join("");

    const nodes = renderExtrasAfter(-1, true) + items.map((t, idx) => {
      const done = LP.isDone(t.id);
      const open = LP.isUnlocked(t.id);
      const current = !done && open;
      const isProject = t.type === "project";
      const tipe = LP.TIPE[t.type];
      const cls = ["node", done ? "done" : "", !open ? "locked" : "", current ? "current" : "", isProject ? "trophy" : ""].join(" ");
      const circle = !open ? fa("fa-lock") : isProject ? (done ? "✓" : fa("fa-trophy")) : (done ? "✓" : t.no);

      // Pastikan task non-project selalu memiliki halaman materi (kecuali memang dihapus di Admin)
      if (!t.halamanMateri && !isProject && !t._materiDeleted) {
        t.halamanMateri = "/SD/materi/sd.html?task=" + t.id;
      }

      const mKunci = open && LP.materiTerkunciId(t.id);   // materi belum dibaca sampai selesai
      const label = isProject ? "PROJECT AKHIR" : "TASK " + t.no + " • " + t.label.toUpperCase();
      const labelTag = label + (current ? (mKunci ? " • " + fa("fa-book-open") + " BACA MATERI DULU" : " • " + fa("fa-arrow-right") + " AYO MULAI!") : "");

      // Tombol pengerjaan task: Mulai, Ulangi, atau Terkunci
      const btn = !open ? '<button class="btn grey" data-id="' + t.id + '">' + fa("fa-lock") + ' Terkunci</button>'
        : done ? '<button class="btn ghost" data-id="' + t.id + '">' + (isProject ? "Lihat Project" : "Ulangi") + "</button>"
        : mKunci ? '<a class="btn green mlink" href="' + esc(LP.materiHref(t, materiBack(t))) + '" title="Baca materi terlebih dahulu">' + fa("fa-book-open") + ' Baca materi dulu</a>'
        : '<button class="btn ' + (isProject ? "gold" : "green") + '" data-id="' + t.id + '">' + (isProject ? (LP.projectStatus(t.id) === "dikerjakan" ? "Lanjutkan Project " + fa("fa-trophy") : "Mulai Project " + fa("fa-trophy")) : "Mulai →") + "</button>";

      // Tombol materi: selalu bisa diakses siswa di sebelah tombol Mulai untuk task yang terbuka
      const hasMateri = !isProject && (!!t.halamanMateri || (Array.isArray(t.materi) && t.materi.length > 0));
      const materiBtn = (hasMateri && open) ? '<a class="btn ghost mlink" href="' + esc(LP.materiHref(t, materiBack(t))) + '">' + fa("fa-book-open") + ' Materi</a>' : "";

      return '<div class="' + cls + '"' + (isProject ? ' data-legacy-project="1"' : '') + '><div class="circle">' + circle + "</div>" +
        '<div class="ncard"><div><div class="nlabel">' + labelTag + "</div>" +
        "<h3>" + esc(t.title) + "</h3><p>" + esc(t.desc) + "</p>" +
        '<span class="badge">' + mapIcon(tipe.icon) + " " + tipe.nama + "</span>" + toolChip(t) + statusChip(t) + pointChip(t) +
        '<div data-extra-task="' + esc(t.id) + '"></div>' +
        "</div>" + '<div class="nacts">' + materiBtn + btn + "</div></div></div>" +
        renderExtrasAfter(idx, done);
    }).join("");

    app.innerHTML =
      pathCrumbs(pb) +
      '<div style="--c:' + pb.warna + '">' +
      '<div class="phead"><div class="pe">' + pathIcon(pb, "color:#fff") + "</div><div><h1>" + esc(grupOf(pb) ? namaJalur(pb) : pb.judul) + "</h1><p>" + esc(pb.desc) + "</p>" +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="bar-text">' + p.done + " dari " + p.total + " selesai</div></div>" +
        (tahap.mode === "pilih-jalur" ? '<button class="btn ghost swap" id="swapBtn" type="button">' + fa("fa-arrows-rotate") + ' Ganti jalur</button>' : "") + "</div>" +
      '<div id="pathExtraTasks"></div>' +
      '<div class="path no-tail">' + nodes + (pb.isFinal ? '' : '<div id="ujianPathNodes"></div>') + '</div></div>';

    bindCrumbs(pbId);
    const swap = document.getElementById("swapBtn");
    if (swap) swap.addEventListener("click", showTahap);
    if (!pb.isFinal && window.DCUjian && typeof window.DCUjian.forPath === "function") {
      const regTasks = items.filter((t) => t.type !== "project");
      const regDone = regTasks.filter((t) => LP.isDone(t.id)).length;
      const ujianSlot = document.getElementById("ujianPathNodes");
      if (ujianSlot) {
        window.DCUjian.forPath({ grade: "SD", pathId: pb.id, selesai: regDone, total: regTasks.length }).then((uList) => {
          if (!ujianSlot.isConnected || !uList.length) return;
          const pathEl = ujianSlot.closest(".path");
          if (pathEl) pathEl.classList.remove("no-tail");
          const paintUjian = () => {
            ujianSlot.innerHTML = window.DCUjian.nodesHtml(uList);
            if (window.DCUjian.startCountdowns) window.DCUjian.startCountdowns(ujianSlot, uList);
          };
          paintUjian();
          ujianSlot.onclick = (ev) => { window.DCUjian.handle(ev, uList, paintUjian); };
        }).catch(() => {});
      }
    }
    if (window.DCTugasTambahan) {
      const H = window.DCTugasTambahan;
      const pathSlot = document.getElementById("pathExtraTasks");
      if (pathSlot) {
        H.forTask({ grade: "SD", pathId: pb.id }).then((list) => {
          const pathOnly = list.filter((x) => !x.taskId);
          if (!pathSlot.isConnected || !pathOnly.length) return;
          const paint = () => {
            pathSlot.innerHTML = '<section class="box" style="border:2px solid #8bbcff;background:#f1f7ff;margin:14px 0"><h4 style="color:#245eaa">' + fa("fa-thumbtack") + ' Tugas Tambahan dari Instruktur</h4>' +
              pathOnly.map((x) => '<article style="background:#fff;border:1px solid #d7e7ff;border-radius:12px;padding:12px;margin-top:9px"><b>' + esc(x.title) + '</b>' +
                (x.description ? '<p style="margin:6px 0;white-space:pre-wrap">' + esc(x.description) + '</p>' : '') +
                '<small style="color:#52719a">' + H.meta(x) + '</small>' +
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:8px">' + H.statusHtml(x) + H.actionHtml(x, "btn ghost") + '</div></article>').join('') + '</section>';
          };
          paint();
          pathSlot.onclick = (ev) => { H.handle(ev, pathOnly, paint); };
        }).catch(() => {});
      }
      LP.items(pb).forEach((t) => {
        if (!LP.isUnlocked(t.id)) return;
        const slot = app.querySelector('[data-extra-task="' + t.id + '"]');
        if (!slot) return;
        H.forTask({ grade: "SD", pathId: pb.id, taskId: t.id }).then((list) => {
          const taskOnly = list.filter((x) => !!x.taskId);
          if (!slot.isConnected || !taskOnly.length) return;
          const paint = () => {
            slot.innerHTML = '<div style="margin-top:10px;padding:10px 12px;border-radius:12px;border:1.5px solid #8bbcff;background:#f1f7ff">' +
              '<div style="font-size:12px;font-weight:800;color:#245eaa;margin-bottom:6px">' + fa("fa-thumbtack") + ' Tugas Tambahan dari Instruktur</div>' +
              taskOnly.map((x) => '<div style="background:#fff;border:1px solid #d7e7ff;border-radius:10px;padding:9px 11px;margin-top:6px"><b style="font-size:13px">' + esc(x.title) + '</b>' +
                (x.description ? '<p style="margin:4px 0;font-size:12.5px;white-space:pre-wrap">' + esc(x.description) + '</p>' : '') +
                '<div style="font-size:11.5px;color:#52719a">' + H.meta(x) + '</div>' +
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:6px">' + H.statusHtml(x) + H.actionHtml(x, "btn ghost") + '</div></div>').join('') + '</div>';
          };
          paint();
          slot.onclick = (ev) => { H.handle(ev, taskOnly, paint); };
        }).catch(() => {});
      });
    }
    app.querySelectorAll(".node .btn[data-id]").forEach((b) => b.addEventListener("click", () => {
      const id = b.dataset.id;
      if (!LP.isUnlocked(id)) {
        const f = LP.find(id);
        const prev = LP.items(f.pemb)[f.index - 1];
        return popup({ type: "info", emoji: fa("fa-lock", "color:#64748b"), title: "Masih terkunci!",
          html: '<p class="mp-info">Selesaikan <b>' + esc(prev.type === "project" ? "Project" : "Task " + prev.no) + " — " + esc(prev.title) + "</b> dulu ya, baru ini terbuka.</p>",
          buttons: [{ label: "Oke, mengerti", cls: "mp-primary" }] });
      }
      openItem(id);
    }));
    window.scrollTo(0, 0);
  }

  // task yang memakai editor (Block Editor / Text Editor) dibuka di halaman editornya; selain itu dibuka di sini
  function openItem(id) {
    if (LP.materiTerkunciId(id)) return popupMateri(LP.find(id).task);     // gerbang materi
    if (LP.editorOf(LP.find(id).task)) window.location.href = LP.href(id, false);
    else showTask(id);
  }

  // ---------- 3. DETAIL TASK ----------
  function showTask(id) {
    curPemb = null;
    const f = LP.find(id);
    if (!f) return showTahap();
    tahap = f.tahap;
    if (!LP.isUnlocked(id)) return showPemb(f.pemb.id);
    if (LP.materiTerkunciId(id)) { showPemb(f.pemb.id); return popupMateri(f.task); }   // gerbang materi
    const t = f.task, pb = f.pemb, tipe = LP.TIPE[t.type], done = LP.isDone(id);
    const saved = LP.upload(id);
    if (!done && t.type !== "project" && LP.mulaiTask) LP.mulaiTask(id);   // mulai hitung waktu pengerjaan
    const isProject = t.type === "project";
    let body = "";

    const kond = LP.kondisi(t);
    const kondBox = kond
      ? '<div class="box ok"><h4>' + fa("fa-circle-check") + ' Berhasil jika</h4>' + esc(kond.sukses) + "</div>" +
        '<div class="box bad"><h4>' + fa("fa-circle-xmark") + ' Belum berhasil jika</h4>' + esc(kond.gagal) + "</div>"
      : "";
    // Tombol ke halaman materi (opsional): hanya muncul kalau task punya field `halamanMateri` di jalur-data.js
    const materiLink = t.halamanMateri
      ? '<a class="materi-link" href="' + esc(LP.materiHref(t, materiBack(t))) + '"><span class="ml-icon">' + fa("fa-circle-play") + '</span><span class="ml-text"><b>Lihat Materi</b><small>Belajar dulu sebelum mengerjakan</small></span><span class="ml-go">→</span></a>'
      : "";
    const materiBox = listBox(fa("fa-book-open") + " Yang akan kamu pelajari", t.materi, "materi") + materiLink;

    const ed = LP.editorOf(t);
    if (ed) {
      body += materiBox + '<div class="box tip"><h4>' + (t.kind === "editor" ? fa("fa-flag") : mapIcon(ed.icon)) + ' Cara mengerjakan</h4><ol>' + ed.cara.map((c) => "<li>" + c + "</li>").join("") + "</ol></div>" +
              '<div class="box"><h4>' + fa("fa-lightbulb") + ' Petunjuk</h4>' + esc(t.hint) + "</div>" + kondBox;
    } else if (t.kind === "quiz") {
      body += materiBox + praktikBox(t, pb) + kondBox + t.quiz.map((q, qi) => '<div class="q"><b>' + (qi + 1) + ". " + esc(q.q) + "</b>" +
        q.options.map((o, oi) => '<label class="opt"><input type="radio" name="q' + qi + '" value="' + oi + '"> ' + esc(o) + "</label>").join("") + "</div>").join("");
    } else if (isProject) {
      body += projectBody(t, pb, saved);
    } else {
      if (isProject) body += '<div class="box goal"><h4>' + fa("fa-bullseye") + ' Tujuan project</h4>' + esc(t.tujuan || t.desc) + "</div>";
      body += materiBox + praktikBox(t, pb) +
        '<div class="box" id="stepsBox"><h4>' + fa("fa-list-check") + ' Langkah-langkah</h4><ol>' + t.steps.map((s) => "<li>" + esc(s) + "</li>").join("") + "</ol></div>" +
        '<div class="box"><h4>' + fa("fa-circle-check") + ' Checklist ' + (isProject ? "Project" : "") + "</h4>" +
        t.checklist.map((c) => '<label class="check"><input type="checkbox"> ' + esc(c) + "</label>").join("") + "</div>";
      if (isProject) {
        body += '<div class="box tip">' + fa("fa-lightbulb") + ' Ingat: kamu boleh memakai lagi semua yang sudah dipelajari di <b>Task 1–' + pb.tasks.length + "</b>!</div>" +
                listBox(fa("fa-inbox") + " Cara mengumpulkan hasil", LP.kumpul(t), "kumpul", "ol");
      }
      body += '<div class="box upload"><h4>' + fa("fa-camera") + ' ' + (isProject ? "Hasil karyamu" : "Foto hasilmu (boleh dilewati)") + "</h4>" +
        '<input type="file" accept="image/*" id="fileInput">' +
        '<img class="preview" id="preview" ' + (saved.img ? 'src="' + saved.img + '"' : 'style="display:none"') + ' alt="">' +
        (isProject ? '<div style="margin-top:10px">' + fa("fa-link") + ' Link project (jika ada)</div><input type="text" id="linkInput" placeholder="Tempel link di sini" value="' + esc(saved.link || "") + '">' : "") + "</div>";
    }

    const mainBtn = ed ? '<button class="btn green" id="mainBtn">' + stripEmoji(ed.tombol) + "</button>"
      : t.kind === "quiz" ? '<button class="btn green" id="mainBtn">' + fa("fa-circle-check") + ' Periksa Jawaban</button>'
      : isProject ? '<button class="btn gold" id="mainBtn">' + fa("fa-paper-plane") + " " + (done ? "Perbarui Pengumpulan" : "Kumpulkan Project") + "</button>"
      : '<button class="btn green" id="mainBtn">' + fa("fa-circle-check") + ' Sudah selesai</button>';

    // Tugas tambahan instruktur bersifat opsional; tugas kurikulum di atas tidak diganti.
    // Diambil dari server (bukan dari browser) setelah halaman tampil; wadahnya diisi di bawah.
    const extraBox = '<div id="extraTasks"></div>';

    app.innerHTML =
      pathCrumbs(pb, { go: "task", text: isProject ? fa("fa-trophy") + " Project" : fa("fa-puzzle-piece") + " Task " + t.no }) +
      '<div class="tcard" style="--c:' + pb.warna + '">' +
        '<div class="nlabel">' + (isProject ? "PROJECT AKHIR" : "TASK " + t.no + " • " + t.label.toUpperCase()) + "</div>" +
        "<h1>" + esc(t.title) + '</h1><span class="badge">' + (isProject ? mapIcon(LP.JENIS[LP.jenisOf(t)].icon) + " " + LP.JENIS[LP.jenisOf(t)].nama + " — " + LP.JENIS[LP.jenisOf(t)].info : mapIcon(tipe.icon) + " " + tipe.nama + " — " + tipe.info) + "</span>" + toolChip(t) +
          (isProject ? '<span id="pStatus">' + statusChip(t) + "</span>" : statusChip(t)) + pointChip(t) +
        (isProject && t.lencana ? '<span class="badge reward">' + fa("fa-award") + " " + esc(stripEmoji(t.lencana)) + "</span>" : "") +
        '<p class="desc" style="margin-top:12px">' + esc(t.desc) + "</p>" +
        (done ? (isProject
          ? '<div class="done-note">' + fa("fa-paper-plane") + ' Project sudah dikumpulkan' + (saved.tgl ? " pada " + new Date(saved.tgl).toLocaleString("id-ID") : "") + '. Kamu boleh memperbarui hasilnya, tapi koin tidak bertambah.</div>'
          : '<div class="done-note">' + fa("fa-circle-check") + ' Task ini sudah selesai! Mengulang tidak memberi koin tambahan.</div>') : "") +
        body + extraBox + '<div class="actions">' + mainBtn + '<button class="btn ghost" id="backBtn">← Kembali ke jalur</button></div></div>';

    // crumbs "task" tidak perlu pindah halaman
    app.querySelectorAll(".crumbs button").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.go === "tahap") showTahap();
      else if (b.dataset.go === "grup") showSubJalur(grupOf(pb));
      else if (b.dataset.go === "pemb") showPath(pb.id);
    }));
    document.getElementById("backBtn").addEventListener("click", () => showPath(pb.id));
    document.getElementById("mainBtn").addEventListener("click", () => submit(f));
    bindUpload(id);
    bindPraktik(f);
    if (isProject) bindProject(f);
    loadExtraTasks(document.getElementById("extraTasks"), { grade: "SD", pathId: pb.id, taskId: t.id });
    window.scrollTo(0, 0);
  }

  // Tugas tambahan instruktur untuk task ini (GET /api/tugas-tambahan, dicocokkan lewat jalur + task)
  function loadExtraTasks(slot, opts) {
    const H = window.DCTugasTambahan;
    if (!slot || !H) return;
    H.forTask(opts).then((list) => {
      if (!slot.isConnected || !list.length) return;      // siswa sudah pindah halaman / tidak ada tugas
      const paint = () => {
        slot.innerHTML = '<section class="box" style="border:2px solid #8bbcff;background:#f1f7ff;margin-top:14px"><h4 style="color:#245eaa">' + fa("fa-thumbtack") + ' Tugas Tambahan dari Instruktur</h4>' +
          list.map((x) => '<article style="background:#fff;border:1px solid #d7e7ff;border-radius:12px;padding:12px;margin-top:9px"><b>' + esc(x.title) + '</b>' +
            (x.description ? '<p style="margin:6px 0;white-space:pre-wrap">' + esc(x.description) + '</p>' : '') +
            '<small style="color:#52719a">' + H.meta(x) + '</small>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:8px">' + H.statusHtml(x) + H.actionHtml(x, "btn ghost") + '</div></article>').join('') + '</section>';
      };
      paint();
      slot.onclick = (ev) => { H.handle(ev, list, paint); };       // form kumpul ada di tugas-tambahan.js; setelah terkirim daftar digambar ulang
    }, () => {
      if (!slot.isConnected) return;
      slot.innerHTML = '<p style="margin:12px 0 0;font-size:13px;color:#52719a">Tugas tambahan belum bisa dimuat. <button type="button" class="btn ghost" data-retry-extra>Coba lagi</button></p>';
      slot.querySelector("[data-retry-extra]").addEventListener("click", () => { H.reload(); loadExtraTasks(slot, opts); });
    });
  }

  // ---------- 3b. PROJECT AKHIR: halaman, mulai, pengumpulan ----------
  // Urutan: Tujuan → Hadiah → Mulai → Langkah → Checklist → Kumpulkan hasil
  function projectBody(t, pb, u) {
    const jn = LP.jenisOf(t), J = LP.JENIS[jn];
    const cek = u.cek || [];
    const petunjuk = jn === "external"
      ? "Buka <b>" + esc(t.aplikasi || "aplikasi pilihanmu") + "</b>, kerjakan project-mu, lalu kembali ke sini untuk mengirim screenshot, foto, atau link hasilnya."
      : J.petunjuk;
    const perlu = J.bukti.map((b) => LP.BUKTI_NAMA[b]).join(" / ");
    const adaFile = !!J.file, fisik = jn === "fisik";
    const startLabel = J.folder ? (u.mulai ? "Lanjutkan di " + J.nama + " ▶" : stripEmoji(J.mulai)) : (u.mulai ? fa("fa-circle-check") + " Sudah dimulai (lihat petunjuk)" : stripEmoji(J.mulai));

    return '<div class="box goal"><h4>' + fa("fa-bullseye") + ' Tujuan project</h4>' + esc(t.tujuan || t.desc) + "</div>" +
      '<div class="box reward-box"><h4>' + fa("fa-gift") + ' Hadiah</h4>' + fa("fa-coins") + ' <b>' + LP.poinOf(t) + " koin</b>" + (t.lencana ? " + " + esc(stripEmoji(t.lencana)) : "") + "</div>" +
      '<div class="box mulai"><h4>' + fa("fa-rocket") + ' Mulai mengerjakan</h4><p class="mp-info" style="text-align:left;margin-top:0">' + petunjuk + "</p>" +
        '<button type="button" class="btn green" id="startBtn">' + startLabel + "</button></div>" +
      '<div class="box"><h4>' + fa("fa-list-check") + ' Langkah-langkah</h4><ol>' + t.steps.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ol></div>" +
      '<div class="box tip">' + fa("fa-lightbulb") + ' Ingat: kamu boleh memakai lagi semua yang sudah dipelajari di <b>Task 1–' + pb.tasks.length + "</b>!</div>" +
      listBox(fa("fa-inbox") + " Cara mengumpulkan hasil", LP.kumpul(t), "kumpul", "ol") +
      '<div class="box upload"><h4>' + fa("fa-paper-plane") + ' Kumpulkan hasilmu</h4>' +
        '<p class="mp-info" style="text-align:left;margin-top:0">Isi minimal salah satu: <b>' + perlu + "</b>.</p>" +
        (adaFile ? '<div>' + (fisik ? fa("fa-camera") + " " + fa("fa-video") + " Foto atau video karyamu" : fa("fa-file-code") + " File HTML hasil projectmu") + '</div><input type="file" accept="' + (fisik ? J.file : ".html,.htm") + '" id="fileInput">' +
          '<img class="preview" id="preview" ' + (u.img ? 'src="' + u.img + '"' : 'style="display:none"') + ' alt="">' +
          '<div class="file-info" id="fileInfo">' + videoInfo(u) + "</div>" : "") +
        (J.link ? '<div style="margin-top:10px">' + fa("fa-link") + ' Link project (jika ada)</div><input type="text" id="linkInput" placeholder="https://..." value="' + esc(u.link || "") + '">' : "") +
        '<div style="margin-top:10px">' + fa("fa-pen-to-square") + ' Catatan tentang hasilmu</div>' +
        '<textarea id="noteInput" rows="3" maxlength="500" placeholder="Ceritakan karyamu: apa yang kamu buat dan bagian mana yang paling kamu suka?">' + esc(u.note || "") + "</textarea></div>";
  }
  function videoInfo(u) { return u.video ? fa("fa-film") + " " + esc(u.video.nama) + " (" + u.video.mb + " MB) — video sudah dicatat" : ""; }

  function refreshStatus(id) {
    const el = document.getElementById("pStatus");
    if (el) el.innerHTML = statusChip(LP.find(id).task);
  }

  function bindProject(f) {
    const t = f.task, id = t.id, J = LP.JENIS[LP.jenisOf(t)];
    const mark = (data) => { LP.saveUpload(id, Object.assign({ mulai: true }, data)); refreshStatus(id); };
    const boxes = Array.from(document.querySelectorAll(".check input"));
    boxes.forEach((b) => b.addEventListener("change", () => mark({ cek: boxes.map((x) => x.checked) })));
    const note = document.getElementById("noteInput");
    if (note) note.addEventListener("input", () => mark({ note: note.value.trim() }));
    const link = document.getElementById("linkInput");
    if (link) link.addEventListener("input", () => mark({ link: link.value.trim() }));

    document.getElementById("startBtn").addEventListener("click", () => {
      mark({});
      if (J.folder) { window.location.href = J.folder + "/index.html?project=" + id; return; }   // editor yang sudah ada, mode bebas
      document.getElementById("startBtn").textContent = "✅ Sudah dimulai (lihat petunjuk)";
      popup({ type: "info", emoji: "🚀", title: "Selamat mengerjakan!",
        html: '<p class="mp-info">' + (LP.jenisOf(t) === "external"
          ? "Buka <b>" + esc(t.aplikasi || "aplikasi pilihanmu") + "</b> dan kerjakan project-mu. Kalau sudah selesai, kembali ke halaman ini lalu klik <b>Kumpulkan Project</b>."
          : "Siapkan bahan dan buat karyamu. Kalau sudah selesai, foto atau rekam karyamu, lalu kembali ke halaman ini dan klik <b>Kumpulkan Project</b>.") + "</p>",
        buttons: [{ label: "Siap!", cls: "mp-primary" }] });
    });
  }

  // ---------- upload foto & link ----------
  function bindUpload(id) {
    const file = document.getElementById("fileInput");
    const link = document.getElementById("linkInput");
    if (file) file.addEventListener("change", () => {
      const fl = file.files[0];
      if (!fl) return;
      if (fl.type.indexOf("video/") === 0) {      // video tidak muat di penyimpanan browser → hanya dicatat nama & ukurannya
        LP.saveUpload(id, { video: { nama: fl.name, mb: Math.round(fl.size / 104857.6) / 10 }, img: null, mulai: true });
        const pv = document.getElementById("preview"), fi = document.getElementById("fileInfo");
        if (pv) pv.style.display = "none";
        if (fi) fi.innerHTML = videoInfo(LP.upload(id));
        return refreshStatus(id);
      }
      const reader = new FileReader();
      reader.onload = () => {
        const im = new Image();
        im.onload = () => {
          const k = Math.min(1, 800 / Math.max(im.width, im.height));
          const c = document.createElement("canvas");
          c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
          c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
          const data = c.toDataURL("image/jpeg", 0.7);
          try { LP.saveUpload(id, { img: data, video: null, mulai: true }); } catch (e) {
            return popup({ type: "fail", emoji: "😅", title: "Fotonya terlalu besar", html: '<p class="mp-info">Coba pilih foto lain yang lebih kecil.</p>', buttons: [{ label: "Oke", cls: "mp-primary" }] });
          }
          const pv = document.getElementById("preview"), fi = document.getElementById("fileInfo");
          pv.src = data; pv.style.display = "block"; if (fi) fi.innerHTML = "";
          if (document.getElementById("pStatus")) refreshStatus(id);
        };
        im.src = reader.result;
      };
      reader.readAsDataURL(fl);
    });
    if (link) link.addEventListener("change", () => LP.saveUpload(id, { link: link.value.trim() }));
  }

  // ---------- periksa & selesai ----------
  function submit(f) {
    const t = f.task, id = t.id;
    if (LP.materiTerkunciId(id)) return popupMateri(t);     // gerbang materi
    if (LP.editorOf(t)) return openItem(id);
    if (t.type === "project") return submitProject(f);

    if (LP.isDone(id)) {                        // sudah pernah selesai → tidak ada koin tambahan
      return popup({ type: "info", emoji: "✅", title: "Task ini sudah selesai!",
        html: '<p class="mp-info">Kamu sudah menyelesaikannya, jadi mengulang lagi <b>tidak memberi koin tambahan</b>.</p>',
        buttons: [{ label: "Kembali ke jalur", cls: "mp-primary", fn: () => showPemb(f.pemb.id) }] });
    }

    if (t.kind === "quiz") {
      const wrong = [];
      t.quiz.forEach((q, qi) => {
        const sel = document.querySelector('input[name="q' + qi + '"]:checked');
        if (!sel || Number(sel.value) !== q.answer) wrong.push((qi + 1) + ". " + q.q);
      });
      if (wrong.length) return fail(f, "Kamu benar " + (t.quiz.length - wrong.length) + " dari " + t.quiz.length + ". Coba periksa lagi jawabanmu.", wrong);
      return success(f);
    }

    const boxes = Array.from(document.querySelectorAll(".check input"));
    const unchecked = boxes.filter((b) => !b.checked).map((b) => b.parentElement.textContent.trim());
    if (unchecked.length) return fail(f, "Masih ada langkah di checklist yang belum dicentang.", unchecked);

    if (t.type === "project") {
      const u = LP.upload(id);
      const linkEl = document.getElementById("linkInput");
      const link = linkEl ? linkEl.value.trim() : "";
      if (link) LP.saveUpload(id, { link });
      if (!u.img && !link) return fail(f, "Kamu belum menambahkan hasil karyamu. Unggah foto atau tempel link project-mu ya!", []);
    }
    success(f);
  }

  // ---------- kumpulkan Project Akhir ----------
  function submitProject(f) {
    const t = f.task, id = t.id, J = LP.JENIS[LP.jenisOf(t)];
    const val = (i) => { const el = document.getElementById(i); return el ? el.value.trim() : ""; };
    const link = val("linkInput"), note = val("noteInput");
    LP.saveUpload(id, { link, note });

    const unchecked = Array.from(document.querySelectorAll(".check input")).filter((b) => !b.checked).map((b) => b.parentElement.textContent.trim());
    if (unchecked.length) return fail(f, "Masih ada langkah di checklist yang belum dicentang.", unchecked);
    if (link && !/^https?:\/\/\S+$/i.test(link)) return fail(f, "Link harus diawali http:// atau https:// ya. Coba salin lagi dari aplikasinya.", []);

    const u = LP.upload(id);
    if (!J.bukti.some((b) => u[b])) {
      return fail(f, "Kamu belum menambahkan hasil karyamu. Isi minimal salah satu: " + J.bukti.map((b) => LP.BUKTI_NAMA[b]).join(", ") + ".", []);
    }
    LP.saveUpload(id, { tgl: Date.now() });

    try {
      const token = localStorage.getItem("authToken") || "";
      fetch("/api/student/project-submissions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: "Bearer " + token } : {})
        },
        body: JSON.stringify({
          pathId: f.pemb && f.pemb.id ? f.pemb.id : "",
          title: t.title || "Projek Akhir",
          note: note || "",
          link: link || "",
          fileName: u.video ? u.video.nama : (u.img ? "project.html" : ""),
          fileData: u.img || ""
        })
      }).catch(() => {});
    } catch (_) {}

    if (LP.isDone(id)) {                        // sudah pernah dikumpulkan → hanya memperbarui, tanpa koin tambahan
      refreshStatus(id);
      return popup({ type: "ok", emoji: "📤", title: "Pengumpulan diperbarui!",
        html: '<p class="mp-info">Hasil project-mu sudah diperbarui. Koin tidak bertambah karena project ini sudah pernah dikumpulkan.</p>',
        buttons: [{ label: "Kembali ke jalur", cls: "mp-primary", fn: () => showPemb(f.pemb.id) }] });
    }
    success(f);
    refreshStatus(id);
  }

  function fail(f, msg, unmet) {
    const n = LP.addAttempt(f.task.id);
    popup({ type: "fail", emoji: fa("fa-circle-xmark", "color:#ef4444"), title: "Belum berhasil!",
      html: '<p class="mp-info">Ini percobaan ke-' + n + ". " + esc(msg) + "</p>",
      unmet: unmet, buttons: [{ label: "Coba lagi", cls: "mp-primary" }] });
  }

  async function success(f) {
    const t = f.task, pb = f.pemb;
    const r = LP.complete(t.id, LP.attempts(t.id) === 0);
    if (r && r.blocked) return popupMateri(t);               // materi belum dibaca → tidak ada koin
    const s = await r.ready;                                 // koin & bonus dari jawaban server
    refreshPoints();
    const nx = LP.next(t.id);
    const isProject = t.type === "project";

    let html = isProject ? '<p class="mp-info"><b>Project-mu berhasil dikirim!</b> Kerja bagus, karyamu sudah dikumpulkan.</p>' : "";
    html += '<div class="mp-points"><b>+' + s.earned + "</b> koin</div>";
    if (s.bonus) html += '<div class="mp-bonus">' + fa("fa-bolt") + " Bonus percobaan pertama +" + s.bonus + "</div>";
    html += '<p class="mp-info">Total koinmu: <b>' + fa("fa-coins") + " " + s.total + "</b></p>";
    if (isProject && t.lencana) html += '<div class="mp-bonus">' + fa("fa-award") + " " + esc(stripEmoji(t.lencana)) + " didapat!</div>";
    if (isProject) html += '<div class="mp-all">' + fa("fa-graduation-cap") + ' Pembelajaran "' + esc(pb.judul) + '" selesai!</div>';

    const buttons = [];
    if (nx) buttons.push({ label: nx.type === "project" ? "Lanjut ke Project Akhir" : "Task berikutnya →", cls: "mp-primary", fn: () => openItem(nx.id) });
    else buttons.push({ label: (tahap.mode === "pilih-jalur" || grupOf(pb)) ? "Pilih jalur lain" : "Pilih pembelajaran lain", cls: "mp-primary", fn: grupOf(pb) ? () => showSubJalur(grupOf(pb)) : showTahap });
    buttons.push({ label: "Kembali ke jalur", cls: "mp-secondary", fn: () => showPath(pb.id) });

    popup({ type: "ok", emoji: isProject ? fa("fa-paper-plane", "color:#0052FF") : fa("fa-trophy", "color:#f59e0b"), title: isProject ? "Project berhasil dikirim!" : "Hore, berhasil!",
      name: (isProject ? "Project" : "Task " + t.no) + " — " + t.title, html: html, buttons: buttons });
  }

  // ---------- MATERI DARI API ----------
  // Sama seperti SMP/SMK: tabel materials adalah sumber tunggal.
  // Server hanya mengirim materi berstatus 'terbit'.
  async function loadMaterialsFromAPI() {
    try {
      const response = await fetch("/api/materials?grade=SD");
      if (!response.ok) throw new Error("HTTP " + response.status);
      const body = await response.json();
      const materials = Array.isArray(body) ? body : (body.materials || []);
      const byKey = new Map();
      for (const material of materials) {
        const index = Number(material.lesson_index);
        if (Number.isInteger(index) && material.path) {
          byKey.set(String(material.module_id) + "|" + index, material.path);
        }
      }
      LP.tahap.forEach((th) => (th.pembelajaran || []).forEach((pb) => {
        (pb.tasks || []).forEach((task, index) => {
          if (task._materiDeleted) { task.halamanMateri = ""; return; }
          if (task._materiEdited) return;
          task.halamanMateri = byKey.get(pb.id + "|" + index) || task.halamanMateri || ("/SD/materi/sd.html?task=" + task.id);
        });
      }));
    } catch (error) {
      console.error("Gagal memuat materi SD dari API:", error);
    }
  }

  // ---------- SINKRONISASI KURIKULUM DINAMIS DARI ADMIN ----------
  function applyDynamicCurriculum() {
    try {
      const raw = localStorage.getItem("rkka_dynamic_curriculum");
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!data || !Array.isArray(data.jalur)) return;
      const sdJalur = data.jalur.filter((j) => j.jenjang === "SD");
      if (!sdJalur.length) return;

      if (Array.isArray(data.tahap)) {
        data.tahap.filter((t) => t.jenjang === "SD").forEach((st) => {
          const matchTahap = LP.tahap.find((th) => th.no === Number(st.no));
          if (matchTahap) {
            if (st.nama) matchTahap.nama = st.nama;
            if (st.meta) matchTahap.desc = st.meta;
          }
        });
      }

      sdJalur.forEach((j) => {
        LP.tahap.forEach((th) => {
          (th.pembelajaran || []).forEach((pb) => {
            if (pb.id === j.id || (j.nama && pb.judul.toLowerCase() === j.nama.toLowerCase())) {
              if (j.nama) pb.judul = j.nama;
              if (j.ringkas) pb.desc = j.ringkas;
              if (j.warna) pb.warna = j.warna;
              if (j.lencana && pb.project) pb.project.lencana = j.lencana;
            }
          });
        });
      });
    } catch (_) {}
  }

  // ---------- MULAI & SINKRONISASI BACA MATERI ----------
  // Ketika materi selesai dibaca di tab/halaman lain dan siswa kembali ke sini,
  // daftar task otomatis disegarkan sehingga gerbang materi langsung terbuka.
  const segarkan = () => { if (curPemb) showPath(curPemb, true); };
  window.addEventListener("storage", (e) => {
    if (e.key && e.key.indexOf("materiRead_") === 0) segarkan();
    if (e.key === "rkka_dynamic_curriculum") {
      applyDynamicCurriculum();
      if (!curPemb) showTahap();
      else showPemb(curPemb);
    }
  });
  window.addEventListener("popstate", () => {
    const sp = new URLSearchParams(window.location.search);
    const pParam = sp.get("p");
    if (pParam) {
      const pb = findPemb(pParam);
      if (pb && pb.jalur && !pb.induk && !sp.get("sub")) return showSubJalur(pb, true);
      if (pb) return showPath(pb.id, true);
    }
    setBackGrup(null);
    showTahap();
  });
  window.addEventListener("pageshow", (e) => {
    refreshPoints();
    segarkan();
  });

  applyDynamicCurriculum();
  if (window.DCCurriculumSync) {
    await window.DCCurriculumSync.syncAll();
  }
  await loadMaterialsFromAPI();
  const params = new URLSearchParams(window.location.search);
  const startTask = params.get("task"), startP = params.get("p"), startT = params.get("t");
  if (startTask && LP.find(startTask)) showTask(startTask);
  else if (startP && findPemb(startP)) {
    if (params.get("sub") === "1") showPath(startP, true);
    else showPemb(startP);
  }
  else if (startT && LP.tahap.some((th) => th.id === startT)) {
    tahap = LP.tahap.find((th) => th.id === startT);
    const ch = tahap.mode === "pilih-jalur" ? LP.chosen(tahap.id) : null;      // sudah punya jalur → langsung ke Learning Path
    if (ch && findPemb(ch)) showPemb(ch); else showTahap();
  } else showTahap();

})();
