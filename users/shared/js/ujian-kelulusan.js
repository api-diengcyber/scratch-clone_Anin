// ============================================================
// PROJEK AKHIR / UJIAN KELULUSAN — pengumpulan & hasil penilaian untuk halaman siswa
// Dimuat lewat <script src="/shared/js/ujian-kelulusan.js"></script> (setelah utils.js).
//
// ALUR STATUS (per siswa, per ujian berformat "proyek"):
//   Terkunci (task belum selesai) → Belum dikumpulkan → Menunggu penilaian → Revisi (nilai < KKM) ⟲ → Lulus (nilai ≥ KKM)
//   "Revisi" bukan gagal: siswa memperbaiki lalu mengumpulkan lagi, statusnya kembali "Menunggu penilaian".
//
// MEMBACA dari server:  GET /api/ujian-kelulusan -> { ok, items: [...] }
//   Tiap item: id, title, description, grade, format, kkm, durasi, buka, tutup, status,
//     learningPathId   (opsional) syarat: semua task di Learning Path itu harus selesai dulu
//     syarat           (opsional) { selesai, total, terpenuhi } bila server yang menghitung; kalau tidak ada,
//                      halaman ini menghitung sendiri dari progres siswa di browser
//     kriteria         (opsional) [{ k, l, d, max }] rubrik khusus ujian ini; default 4 kriteria × 25
//     submission       (jawaban siswa yang sedang login; null bila belum mengumpulkan):
//                      { id, text, link, status: "menunggu"|"revisi"|"lulus", attempt, submittedAt,
//                        rubrik: { fungsi, kreativitas, kerapian, penjelasan }, nilai, feedback, gradedAt }
// MENGIRIM jawaban:     PUT /api/ujian-kelulusan/:id/submission  { text, link } -> { ok, submission }
//                       (membuat jawaban baru atau mengumpulkan ulang saat Revisi; server mengembalikan status
//                        ke "menunggu". Ditolak server bila sudah Lulus, ujian ditutup, atau syarat task belum terpenuhi.)
// Tidak ada data cadangan di browser: jawaban siswa hanya tersimpan bila server menerimanya.
//
// API:
//   DCUjian.prepare(items)           -> Promise<items>  menghitung syarat task (bila perlu) sebelum digambar
//   DCUjian.state(item)              -> "locked"|"soon"|"closed"|"belum"|"menunggu"|"revisi"|"lulus"
//   DCUjian.statusHtml(item)         -> label status kecil (HTML sudah di-escape)
//   DCUjian.actionHtml(item, cls)    -> tombol aksi ("" bila tidak ada)
//   DCUjian.extraHtml(item)          -> ringkasan nilai rubrik + komentar instruktur (HTML) atau ""
//   DCUjian.handle(event, items, onChange) -> true bila klik itu milik tombol aksi
//   DCUjian.openSubmit(item, onChange)
// ============================================================
(function (root) {
  "use strict";
  var esc = (root.DCUtils && root.DCUtils.esc) || function (v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  };

  var RUBRIK = [
    { k: "fungsi", l: "Fungsi berjalan", d: "Karya berjalan sesuai tujuan", max: 25 },
    { k: "kreativitas", l: "Kreativitas", d: "Ide dan tampilan karya", max: 25 },
    { k: "kerapian", l: "Kerapian kode", d: "Kode rapi dan mudah dibaca", max: 25 },
    { k: "penjelasan", l: "Penjelasan", d: "Bisa menjelaskan cara kerja karya", max: 25 }
  ];
  function kriteria(u) {
    var k = u && Array.isArray(u.kriteria) && u.kriteria.length ? u.kriteria : RUBRIK;
    return k.map(function (x) { return { k: String(x.k), l: String(x.l || x.k), d: x.d || "", max: Number(x.max) > 0 ? Number(x.max) : 25 }; });
  }

  // ---------- syarat: semua task di Learning Path selesai (dihitung dari progres siswa) ----------
  var curP = null;
  function loadScript(src) {
    return new Promise(function (ok) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = ok; document.head.appendChild(s); });
  }
  function ensureCurriculum() {
    if (curP) return curP;
    var chain = Promise.resolve();
    [["LP_DATA", "/kurikulum/data/jalur-data.js"], ["LP", "/kurikulum/core/jalur-belajar.js"],
     ["LP_SMP", "/kurikulum/data/jalur-data-smp.js"], ["LP_SMAK", "/kurikulum/data/jalur-data-smak.js"]].forEach(function (f) {
      chain = chain.then(function () { return root[f[0]] ? null : loadScript(f[1]); });
    });
    curP = chain; return curP;
  }
  // SD: id task "<jalur>-t<n>" (LP.isDone). SMP & SMA/SMK: kunci "<modul>:<n>" di penyimpanan smpTasks.
  function hitungSyarat(u) {
    var pid = u && u.learningPathId, L = root.LP;
    if (!pid || !L || typeof L._get !== "function") return null;
    var g = String(u.grade || "").toUpperCase(), total = 0, selesai = 0, nama = "";
    if (g === "SD") {
      var D = root.LP_DATA; if (!D || !D.tahap) return null;
      D.tahap.forEach(function (th) { (th.pembelajaran || []).forEach(function (pb) {
        if (String(pb.id) !== String(pid)) return; nama = pb.judul || pb.id;
        (pb.tasks || []).forEach(function (t, i) { total++; if (L.isDone(pb.id + "-t" + (i + 1))) selesai++; });
      }); });
    } else {
      var tracks = g === "SMP" ? root.LP_SMP : root.LP_SMAK, done = L._get("smpTasks", {}) || {};
      (tracks || []).forEach(function (tr) { (tr.nodes || []).forEach(function (n) {
        if (String(n.id) !== String(pid)) return; nama = n.title || n.id;
        (n.tasks || []).forEach(function (t, i) { if (t.project) return; total++; if (done[n.id + ":" + i]) selesai++; });
      }); });
    }
    return total ? { selesai: selesai, total: total, terpenuhi: selesai >= total, nama: nama } : null;
  }
  function syaratOf(u) {
    var s = u && u.syarat;
    if (s && typeof s === "object" && (s.total != null || s.terpenuhi != null)) {
      var total = Number(s.total) || 0, selesai = Number(s.selesai) || 0;
      return { selesai: selesai, total: total, terpenuhi: typeof s.terpenuhi === "boolean" ? s.terpenuhi : selesai >= total, nama: s.nama || u.learningPathName || "" };
    }
    return u && u._syarat || null;
  }
  function prepare(items) {
    var need = (items || []).filter(function (u) { return u && u.format !== "tes" && u.learningPathId && !(u.syarat && typeof u.syarat === "object"); });
    if (!need.length) return Promise.resolve(items);
    return ensureCurriculum().then(function () {
      need.forEach(function (u) { var s = hitungSyarat(u); if (s) { s.nama = s.nama || u.learningPathName || ""; u._syarat = s; } });
      return items;
    }, function () { return items; });
  }

  // ---------- status ----------
  function subOf(u) { return u && u.submission && typeof u.submission === "object" ? u.submission : null; }
  function subStatus(sub, u) {
    if (!sub) return null;
    if (sub.status === "lulus" || sub.status === "revisi" || sub.status === "menunggu") return sub.status;
    if (sub.nilai != null && sub.nilai !== "") return Number(sub.nilai) >= Number(u.kkm) ? "lulus" : "revisi";
    return "menunggu";   // "dikumpulkan" (format lama) dianggap menunggu penilaian
  }
  var valid = function (s) { return typeof s === "string" && /^\d{4}-\d{2}-\d{2}/.test(s); };
  function windowState(u) {
    var today = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
    if (u.status === "ditutup") return "closed";
    if (valid(u.buka) && today < u.buka.slice(0, 10)) return "soon";
    if (valid(u.tutup) && today > u.tutup.slice(0, 10)) return "closed";
    return "open";
  }
  function state(u) {
    var st = subStatus(subOf(u), u);
    if (st) return st;
    var w = windowState(u);
    if (w !== "open") return w;
    var sy = syaratOf(u);
    return sy && sy.terpenuhi === false ? "locked" : "belum";
  }
  var LABEL = { belum: "Belum dikumpulkan", menunggu: "Menunggu penilaian", revisi: "Revisi", lulus: "Lulus 🎉", locked: "Terkunci", soon: "Segera dibuka", closed: "Ditutup" };
  function statusHtml(u) {
    var st = state(u), sub = subOf(u), label = LABEL[st], sy = syaratOf(u);
    if (st === "revisi" && sub && sub.nilai != null) label = "Revisi · nilai " + sub.nilai + " (KKM " + u.kkm + ")";
    if (st === "lulus" && sub && sub.nilai != null) label = "Lulus 🎉 · nilai " + sub.nilai;
    if (st === "locked" && sy) label = "Terkunci · selesaikan task " + sy.selesai + "/" + sy.total + " dulu";
    if (st === "menunggu" && sub && sub.attempt > 1) label += " (pengumpulan ke-" + sub.attempt + ")";
    ensureStyle();
    return '<span class="dcuj-st dcuj-st-' + st + '">' + esc(label) + "</span>";
  }
  function actionHtml(u, cls) {
    var st = state(u);
    if (st === "locked" || st === "soon" || st === "closed") return "";
    var label = st === "lulus" ? "Lihat nilai" : st === "menunggu" ? "Lihat / ubah jawaban" : st === "revisi" ? "🔁 Perbaiki & kumpulkan lagi" : "📤 Kumpulkan projek";
    return '<button type="button" class="' + esc(cls || "") + '" data-uj-act="' + esc(u.id) + '">' + label + "</button>";
  }
  function handle(ev, items, onChange) {
    var t = ev && ev.target;
    var bTes = t && t.closest ? t.closest("[data-uj-tes-start]") : null;
    if (bTes) {
      var tid = bTes.getAttribute("data-uj-tes-start");
      var tItem = (items || []).filter(function (x) { return String(x.id) === String(tid); })[0];
      if (!tItem) return false;
      openTesExam(tItem, onChange); return true;
    }
    var b = t && t.closest ? t.closest("[data-uj-act]") : null;
    if (!b) return false;
    var id = b.getAttribute("data-uj-act");
    var item = (items || []).filter(function (x) { return String(x.id) === String(id); })[0];
    if (!item) return false;
    openSubmit(item, onChange); return true;
  }

  function nilaiRows(u, sub) {
    var r = sub && sub.rubrik && typeof sub.rubrik === "object" ? sub.rubrik : null;
    if (!r) return "";
    return '<table class="dcuj-rub"><tbody>' + kriteria(u).map(function (c) {
      return "<tr><td>" + esc(c.l) + "</td><td><b>" + esc(r[c.k] != null ? r[c.k] : "–") + "</b> / " + esc(c.max) + "</td></tr>";
    }).join("") + "</tbody></table>";
  }
  function extraHtml(u) {
    var sub = subOf(u), st = state(u);
    if (!sub || (st !== "lulus" && st !== "revisi" && !(sub.feedback))) return "";
    ensureStyle();
    return '<div class="dcuj-res dcuj-res-' + (st === "lulus" ? "ok" : "rev") + '">' +
      (sub.nilai != null && sub.nilai !== "" ? "<b>Nilai " + esc(sub.nilai) + " / 100</b> · KKM " + esc(u.kkm) : "") +
      nilaiRows(u, sub) + (sub.feedback ? "<p>💬 " + esc(sub.feedback) + "</p>" : "") +
      (st === "revisi" ? "<p><b>Belum lulus bukan berarti gagal.</b> Perbaiki karyamu sesuai komentar, lalu kumpulkan lagi.</p>" : "") + "</div>";
  }

  function fmtTime(iso) {
    try { return new Date(iso).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; }
  }
  function fail(msg, status) { var e = new Error(msg); e.status = status; return e; }
  function putSubmission(u, body) {
    var token = ""; try { token = localStorage.getItem("authToken") || ""; } catch (e) {}
    return fetch("/api/ujian-kelulusan/" + encodeURIComponent(u.id) + "/submission", {
      method: "PUT", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: JSON.stringify(body), cache: "no-store"
    }).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (d) {
        if (res.status === 401) throw fail("Sesi login habis. Silakan masuk lagi.", 401);
        if ([404, 405, 501].indexOf(res.status) >= 0 && !(d && d.message)) throw fail("Fitur pengumpulan projek belum aktif di server.", res.status);
        if (!res.ok || (d && d.ok === false)) throw fail((d && d.message) || ("Server bermasalah (HTTP " + res.status + ")"), res.status);
        var s = d && (d.submission || d.item || (d.data && (d.data.submission || d.data)));
        return s && typeof s === "object" ? s : null;
      });
    }, function () { throw fail("Tidak dapat terhubung ke server. Periksa koneksi internet.", 0); });
  }

  var CSS_ID = "dcuj-style";
  function ensureStyle() {
    if (document.getElementById(CSS_ID)) return;
    var st = document.createElement("style"); st.id = CSS_ID;
    st.textContent =
      ".dcuj-st{display:inline-block;padding:2px 9px;border-radius:10px;font:700 11px/1.5 'Trebuchet MS',Arial,sans-serif}" +
      ".dcuj-st-belum{background:#fff4d6;color:#8a5a00}.dcuj-st-menunggu{background:#dfe9ff;color:#2a4fa8}" +
      ".dcuj-st-revisi{background:#ffe9d6;color:#a54a00}.dcuj-st-lulus{background:#e3f8ec;color:#1a7f45}" +
      ".dcuj-st-locked,.dcuj-st-soon,.dcuj-st-closed{background:#eceff6;color:#5b6480}" +
      ".dcuj-res{margin-top:10px;padding:9px 12px;border-radius:12px;font-size:13px;line-height:1.5}" +
      ".dcuj-res-ok{background:#e3f8ec;color:#14663a}.dcuj-res-rev{background:#fff1e3;color:#8a4300}" +
      ".dcuj-res p{margin:6px 0 0;white-space:pre-wrap;color:#2b3350}" +
      ".dcuj-rub{border-collapse:collapse;margin-top:6px;font-size:12px}.dcuj-rub td{padding:1px 14px 1px 0;color:#2b3350}" +
      ".dcuj-ov{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(20,26,60,.55)}" +
      ".dcuj-box{position:relative;width:100%;max-width:540px;max-height:92vh;overflow:auto;background:#fff;color:#2b3350;border-radius:20px;padding:18px 20px;font:14px/1.5 'Trebuchet MS',Arial,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.35)}" +
      ".dcuj-box h3{margin:0 28px 4px 0;font-size:18px}.dcuj-box p{margin:4px 0}.dcuj-box h4{margin:14px 0 4px;font-size:13px}" +
      ".dcuj-x{position:absolute;top:10px;right:12px;border:0;background:#eef1ff;color:#5a6bd8;width:30px;height:30px;border-radius:50%;font-size:15px;cursor:pointer}" +
      ".dcuj-meta{color:#6b7494;font-size:12px}.dcuj-desc{white-space:pre-wrap;background:#f4f7ff;border-radius:12px;padding:9px 11px;font-size:13px}" +
      ".dcuj-kri{margin:4px 0 0;padding-left:18px;font-size:12px}.dcuj-kri li{margin:1px 0}" +
      ".dcuj-box label{display:block;margin-top:12px;font-weight:700;font-size:13px}" +
      ".dcuj-box textarea,.dcuj-box input{display:block;width:100%;margin-top:4px;padding:9px 11px;border:2px solid #d9e0ff;border-radius:12px;font:inherit;color:inherit;background:#fff}" +
      ".dcuj-box textarea{resize:vertical;min-height:110px}.dcuj-box [readonly]{background:#f4f6fb}" +
      ".dcuj-box textarea:focus,.dcuj-box input:focus{outline:3px solid #8fb4ff;outline-offset:1px;border-color:#5a8df0}" +
      ".dcuj-err{color:#b3261e;font-size:13px;font-weight:700}" +
      ".dcuj-foot{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}" +
      ".dcuj-foot button{border:0;border-radius:12px;padding:9px 16px;font:700 14px 'Trebuchet MS',Arial,sans-serif;cursor:pointer;background:#eef1ff;color:#5a6bd8}" +
      ".dcuj-foot button[type=submit]{background:#2d8cff;color:#fff}.dcuj-foot button:disabled{opacity:.55;cursor:wait}" +
      ".dcuj-box button:focus-visible{outline:3px solid #2d8cff;outline-offset:2px}";
    document.head.appendChild(st);
  }

  function openSubmit(item, onChange) {
    ensureStyle();
    var opener = document.activeElement;
    var sub = subOf(item), st = state(item), readOnly = st === "lulus";
    var ov = document.createElement("div"); ov.className = "dcuj-ov";
    var win = (valid(item.buka) ? item.buka.slice(0, 10) : "") + (valid(item.tutup) ? " s.d. " + item.tutup.slice(0, 10) : "");
    ov.innerHTML =
      '<form class="dcuj-box" role="dialog" aria-modal="true" aria-labelledby="dcujT" novalidate>' +
        '<button type="button" class="dcuj-x" data-x aria-label="Tutup">✕</button>' +
        '<h3 id="dcujT">' + esc(item.title) + "</h3>" +
        '<p class="dcuj-meta">' + statusHtml(item) + " · KKM " + esc(item.kkm) + (win ? " · " + esc(win) : "") +
          (sub && sub.submittedAt ? " · Dikumpulkan " + esc(fmtTime(sub.submittedAt)) : "") + "</p>" +
        (item.description ? '<p class="dcuj-desc">' + esc(item.description) + "</p>" : "") +
        "<h4>Dinilai dari (total 100):</h4><ul class=\"dcuj-kri\">" + kriteria(item).map(function (c) { return "<li><b>" + esc(c.l) + "</b> (" + esc(c.max) + ")" + (c.d ? " — " + esc(c.d) : "") + "</li>"; }).join("") + "</ul>" +
        extraHtml(item) +
        '<label for="dcujText">Penjelasan karyamu</label>' +
        '<textarea id="dcujText" name="text" maxlength="3000" placeholder="Ceritakan apa yang kamu buat dan bagaimana cara kerjanya…"' + (readOnly ? " readonly" : "") + ">" + esc(sub && sub.text || "") + "</textarea>" +
        '<label for="dcujLink">Link karya (boleh dikosongkan bila sudah menjelaskan)</label>' +
        '<input id="dcujLink" name="link" type="url" maxlength="500" placeholder="https://…" value="' + esc(sub && sub.link || "") + '"' + (readOnly ? " readonly" : "") + ">" +
        '<p class="dcuj-err" role="alert" hidden></p>' +
        '<div class="dcuj-foot"><button type="button" data-x>Tutup</button>' +
          (readOnly ? "" : '<button type="submit">' + (st === "revisi" ? "Kumpulkan ulang" : sub ? "Simpan perubahan" : "Kirim projek") + "</button>") + "</div>" +
      "</form>";

    var form = ov.firstChild, err = form.querySelector(".dcuj-err");
    function close() { document.removeEventListener("keydown", onKey, true); ov.remove(); if (opener && opener.isConnected && opener.focus) opener.focus(); }
    function onKey(e) {
      if (e.key === "Escape") { e.stopPropagation(); close(); return; }
      if (e.key !== "Tab") return;
      var f = [].slice.call(form.querySelectorAll("button,textarea,input")).filter(function (n) { return !n.disabled; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
    function showErr(m) { err.textContent = m; err.hidden = !m; }
    ov.addEventListener("mousedown", function (e) { if (e.target === ov) close(); });
    [].forEach.call(form.querySelectorAll("[data-x]"), function (b) { b.addEventListener("click", close); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (readOnly) return;
      var text = form.elements.text.value.trim(), link = form.elements.link.value.trim();
      if (!text && !link) return showErr("Isi penjelasan atau link karyamu dulu ya.");
      if (link && !/^https?:\/\/\S+$/i.test(link)) return showErr("Link harus diawali http:// atau https://");
      showErr("");
      var btn = form.querySelector("[type=submit]"), label = btn.textContent;
      btn.disabled = true; btn.textContent = "Mengirim…";
      putSubmission(item, { text: text, link: link }).then(function (s) {
        var prev = sub || {};
        item.submission = s || { text: text, link: link, status: "menunggu", attempt: (Number(prev.attempt) || 0) + 1, submittedAt: new Date().toISOString() };
        close(); if (typeof onChange === "function") onChange(item);
      }, function (ex) {
        btn.disabled = false; btn.textContent = label; showErr(ex.message || "Gagal mengirim. Coba lagi.");
      });
    });
    document.body.appendChild(ov);
    document.addEventListener("keydown", onKey, true);
    var first = readOnly ? form.querySelector("[data-x]") : form.elements.text; if (first) first.focus();
  }

  var pendingList = null;
  function fetchAll() {
    var token = ""; try { token = localStorage.getItem("authToken") || ""; } catch (e) {}
    if (!token) return Promise.resolve([]);
    return fetch("/api/ujian-kelulusan", { headers: { Authorization: "Bearer " + token }, cache: "no-store" }).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (d) {
        if (!res.ok || (d && d.ok === false)) return [];
        var l = Array.isArray(d) ? d : (d && (d.items || (d.data && (d.data.items || d.data)))) || [];
        return Array.isArray(l) ? l.filter(function (x) { return x && x.title && x.status !== "draft"; }) : [];
      });
    }, function () { return []; });
  }
  function all() {
    if (!pendingList) {
      pendingList = fetchAll();
      pendingList.catch(function () { pendingList = null; });
    }
    return pendingList;
  }
  function sameId(a, b) { return String(a) === String(b); }
  function matchPath(u, pid) {
    if (!u || !u.learningPathId || !pid) return false;
    return Array.isArray(pid) ? pid.some(function (v) { return v && sameId(u.learningPathId, v); }) : sameId(u.learningPathId, pid);
  }
  function forPath(opts) {
    opts = opts || {};
    return all().then(function (list) {
      var raw = list.filter(function (u) {
        if (opts.grade && u.grade && String(u.grade).toUpperCase() !== String(opts.grade).toUpperCase()) return false;
        return matchPath(u, opts.pathId);
      });
      var seen = {};
      var matched = [];
      raw.forEach(function (u) {
        var k = String(u.learningPathId || "") + "|" + String(u.title || "").trim().toLowerCase() + "|" + String(u.format || "");
        if (!seen[k]) { seen[k] = true; matched.push(u); }
      });
      if (opts.total != null && opts.selesai != null) {
        matched.forEach(function (u) {
          u._syarat = { selesai: Number(opts.selesai) || 0, total: Number(opts.total) || 0, terpenuhi: Number(opts.selesai) >= Number(opts.total), nama: u.learningPathName || "" };
        });
      }
      return matched;
    });
  }
  function fmtShort(s) {
    if (!valid(s)) return "";
    var BLN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    var p = s.slice(0, 10).split("-");
    return (+p[2]) + " " + BLN[+p[1] - 1] + " " + p[0];
  }
  function tesStatus(u) {
    var sy = syaratOf(u), w = windowState(u);
    if (u.nilai != null && u.nilai !== "") {
      var ok = Number(u.nilai) >= Number(u.kkm);
      return { key: ok ? "lulus" : "revisi", label: (ok ? "Lulus 🎉" : "Belum lulus") + " · nilai " + u.nilai + " (KKM " + u.kkm + ")", done: ok, locked: false };
    }
    if (sy && sy.terpenuhi === false) return { key: "locked", label: "Terkunci · selesaikan task " + sy.selesai + "/" + sy.total + " dulu", done: false, locked: true };
    if (w === "soon") return { key: "soon", label: "Segera dibuka" + (valid(u.buka) ? " · " + fmtShort(u.buka) : ""), done: false, locked: true };
    if (w === "closed") return { key: "closed", label: "Ditutup", done: false, locked: true };
    return { key: "belum", label: "Terbuka · dinilai instruktur", done: false, locked: false };
  }
  function nodesHtml(items) {
    ensureStyle();
    return (items || []).map(function (u) {
      var isTes = u.format === "tes";
      var metaParts = ["KKM " + esc(u.kkm)];
      if (u.durasi) metaParts.push(esc(u.durasi) + " menit");
      if (valid(u.buka) || valid(u.tutup)) metaParts.push((valid(u.buka) ? fmtShort(u.buka) : "…") + " – " + (valid(u.tutup) ? fmtShort(u.tutup) : "…"));
      if (isTes) {
        var ts = tesStatus(u);
        var cls = ["node", ts.done ? "done" : "", ts.locked ? "locked" : "", !ts.done && !ts.locked ? "current" : ""].join(" ");
        var circle = ts.locked ? "🔒" : ts.done ? "✓" : "📝";
        var tesCanStart = !ts.locked && (u.nilai == null || u.nilai === "");
        var durLbl = Number(u.durasi) > 0 ? Number(u.durasi) : 60;
        var tesBtn = tesCanStart
          ? '<button class="btn green" type="button" data-uj-tes-start="' + esc(u.id) + '">📝 Mulai Ujian (' + durLbl + ' menit)</button>'
          : (ts.locked ? '<button class="btn grey" type="button" disabled>🔒 Terkunci</button>' : '');
        return '<div class="' + cls + '"><div class="circle">' + circle + '</div><div class="ncard"><div>' +
          '<div class="nlabel">📝 UJIAN KELULUSAN • UJIAN TES' + (tesCanStart ? " • 👉 SIAP DIKERJAKAN" : "") + '</div>' +
          '<h3>' + esc(u.title) + '</h3>' +
          (u.description ? '<p>' + esc(u.description) + '</p>' : '') +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px">' +
            '<span class="dcuj-st dcuj-st-' + ts.key + '">' + esc(ts.label) + '</span>' +
            '<span class="badge">' + metaParts.join(" · ") + '</span>' +
          '</div></div><div class="nacts">' + tesBtn + '</div></div></div>';
      }
      if (document.querySelector(".node.trophy")) return "";
      var st = state(u), isDone = st === "lulus", isLocked = st === "locked" || st === "soon" || st === "closed", isCur = st === "belum" || st === "revisi";
      var nCls = ["node", isDone ? "done" : "", isLocked ? "locked" : "", isCur ? "current" : "", "trophy"].join(" ");
      var circ = isLocked ? "🔒" : isDone ? "✓" : "🏆";
      var actBtn = actionHtml(u, "btn " + (isCur ? "green" : "ghost"));
      var cdProyek = (!isDone && valid(u.tutup) && st !== "closed")
        ? '<span class="badge" data-uj-cd-proyek="' + esc(u.id) + '" style="background:#fff4d6;color:#8a5a00">⏳ Menghitung sisa waktu…</span>'
        : '';
      return '<div class="' + nCls + '"><div class="circle">' + circ + '</div><div class="ncard"><div>' +
        '<div class="nlabel">🏆 PROJEK AKHIR' + (isCur ? " • 👉 AYO MULAI!" : "") + '</div>' +
        '<h3>' + esc(u.title) + '</h3>' +
        (u.description ? '<p>' + esc(u.description) + '</p>' : '') +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px">' +
          statusHtml(u) +
          '<span class="badge">' + metaParts.join(" · ") + '</span>' +
          cdProyek +
        '</div>' +
        extraHtml(u) +
        '</div><div class="nacts">' + (actBtn || (isLocked ? '<button class="btn grey" type="button" disabled>🔒 Terkunci</button>' : '')) + '</div></div></div>';
    }).join("");
  }

  function fmtDur(ms) {
    if (ms <= 0) return "Waktu habis";
    var sec = Math.floor(ms / 1000);
    var d = Math.floor(sec / 86400);
    var h = Math.floor((sec % 86400) / 3600);
    var m = Math.floor((sec % 3600) / 60);
    var s = sec % 60;
    var pad = function (n) { return n < 10 ? "0" + n : String(n); };
    if (d > 0) return d + " hari " + h + " jam " + m + " menit " + pad(s) + " dtk";
    return pad(h) + ":" + pad(m) + ":" + pad(s);
  }
  function proyekDeadlineMs(u) {
    if (!valid(u.tutup)) return 0;
    return Date.parse(u.tutup.slice(0, 10) + "T23:59:59+07:00") || 0;
  }
  var cdTimer = null;
  function startCountdowns(container, items) {
    if (cdTimer) { clearInterval(cdTimer); cdTimer = null; }
    if (!container || !items || !items.length) return;
    var tick = function () {
      if (!container.isConnected) { clearInterval(cdTimer); cdTimer = null; return; }
      var now = Date.now();
      items.forEach(function (u) {
        var el = container.querySelector('[data-uj-cd-proyek="' + u.id + '"]');
        if (!el) return;
        var end = proyekDeadlineMs(u);
        if (!end) return;
        var diff = end - now;
        el.textContent = diff > 0 ? ("⏳ Sisa " + fmtDur(diff)) : "⏳ Batas waktu habis";
      });
    };
    tick();
    cdTimer = setInterval(tick, 1000);
  }

  function openTesExam(u, onChange) {
    ensureStyle();
    var durMin = Number(u.durasi) > 0 ? Number(u.durasi) : 60;
    var uname = ""; try { uname = localStorage.getItem("username") || "siswa"; } catch (e) {}
    var storeKey = "dc_tes_exam_" + uname + "_" + u.id;
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(storeKey) || "null"); } catch (e) {}
    if (!saved || !saved.endAt) {
      saved = { endAt: Date.now() + durMin * 60000, violations: 0, note: "", finished: false };
      try { localStorage.setItem(storeKey, JSON.stringify(saved)); } catch (e) {}
    }
    var saveState = function () { try { localStorage.setItem(storeKey, JSON.stringify(saved)); } catch (e) {} };

    try { if (document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {}); } catch (e) {}

    var ov = document.createElement("div");
    ov.className = "dcuj-ov";
    ov.style.cssText = "background:rgba(15,23,42,.96);padding:20px;";
    ov.innerHTML =
      '<div class="dcuj-box" role="dialog" aria-modal="true" style="max-width:720px;width:100%;max-height:94vh">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-bottom:10px;border-bottom:1px solid #e2e8f0">' +
          '<div><span style="font-size:11px;font-weight:700;color:#dc2626;text-transform:uppercase;letter-spacing:.05em">🔒 Mode Ujian Fokus Aktif</span>' +
          '<h3 style="margin:2px 0 0">' + esc(u.title) + '</h3></div>' +
          '<div style="text-align:right"><div style="font-size:11px;color:#64748b">Sisa waktu</div>' +
          '<b data-tes-cd style="font-size:20px;font-family:monospace;color:#0f172a">--:--:--</b></div>' +
        '</div>' +
        '<div data-tes-warn style="display:none;margin-top:10px;padding:10px 12px;border-radius:10px;background:#ffe4e6;color:#9f1239;font-size:13px;font-weight:700"></div>' +
        '<p class="dcuj-meta" style="margin-top:10px">KKM ' + esc(u.kkm) + ' · Durasi ' + esc(durMin) + ' menit · Jangan berpindah tab atau keluar layar penuh selama ujian berlangsung.</p>' +
        (u.description ? '<div class="dcuj-desc" style="margin-top:8px">' + esc(u.description) + '</div>' : '') +
        '<label for="dcTesAns" style="margin-top:12px">Catatan / Jawaban Ujian</label>' +
        '<textarea id="dcTesAns" rows="6" placeholder="Tulis jawaban atau catatan ujianmu di sini…"' + (saved.finished ? ' readonly' : '') + '>' + esc(saved.note || '') + '</textarea>' +
        '<div class="dcuj-foot" style="justify-content:space-between;align-items:center;margin-top:14px">' +
          '<span data-tes-viol style="font-size:12px;color:#64748b">Pelanggaran pindah tab/layar: <b>' + esc(saved.violations || 0) + '</b> / 3</span>' +
          '<div style="display:flex;gap:8px">' +
            '<button type="button" data-tes-exit style="background:#f1f5f9;color:#334155">Keluar</button>' +
            (saved.finished ? '' : '<button type="button" data-tes-done style="background:#059669;color:#fff">Selesai Ujian</button>') +
          '</div>' +
        '</div>' +
      '</div>';

    var cdEl = ov.querySelector("[data-tes-cd]");
    var warnEl = ov.querySelector("[data-tes-warn]");
    var violEl = ov.querySelector("[data-tes-viol]");
    var ta = ov.querySelector("#dcTesAns");
    var doneBtn = ov.querySelector("[data-tes-done]");
    var timer = null;

    var recordViolation = function (reason) {
      if (saved.finished || !ov.isConnected) return;
      saved.violations = (Number(saved.violations) || 0) + 1;
      saveState();
      if (violEl) violEl.innerHTML = 'Pelanggaran pindah tab/layar: <b>' + esc(saved.violations) + '</b> / 3';
      if (warnEl) {
        warnEl.style.display = "block";
        warnEl.textContent = "⚠️ Peringatan (" + saved.violations + "/3): " + reason + " Tetap berada di halaman ujian!";
      }
      if (saved.violations >= 3) {
        saved.finished = true; saveState();
        if (ta) ta.readOnly = true;
        if (doneBtn) doneBtn.remove();
        if (warnEl) warnEl.textContent = "⛔ Batas pelanggaran (3/3) tercapai. Ujian dikunci otomatis.";
      }
    };

    var onVis = function () { if (document.hidden) recordViolation("Kamu terdeteksi membuka tab/aplikasi lain."); };
    var onBlur = function () { recordViolation("Fokus jendela ujian berpindah."); };
    var onFs = function () { if (!document.fullscreenElement && !saved.finished) recordViolation("Kamu keluar dari mode layar penuh."); };
    var blockEvent = function (e) { e.preventDefault(); };
    var onKey = function (e) {
      if (e.key === "F12" || ((e.ctrlKey || e.metaKey) && ["c", "v", "x", "t", "n", "w"].indexOf(String(e.key || "").toLowerCase()) >= 0)) {
        e.preventDefault();
      }
    };

    var cleanup = function () {
      if (timer) clearInterval(timer);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("fullscreenchange", onFs);
      ov.removeEventListener("contextmenu", blockEvent);
      ov.removeEventListener("copy", blockEvent);
      ov.removeEventListener("paste", blockEvent);
      ov.removeEventListener("cut", blockEvent);
      document.removeEventListener("keydown", onKey, true);
      try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {}); } catch (e) {}
      ov.remove();
    };

    var tick = function () {
      var left = saved.endAt - Date.now();
      if (cdEl) {
        cdEl.textContent = left > 0 ? fmtDur(left) : "00:00:00";
        if (left <= 300000) cdEl.style.color = "#dc2626";
      }
      if (left <= 0 && !saved.finished) {
        saved.finished = true; saveState();
        if (ta) ta.readOnly = true;
        if (doneBtn) doneBtn.remove();
        if (warnEl) { warnEl.style.display = "block"; warnEl.textContent = "⏰ Waktu ujian sudah habis."; }
        clearInterval(timer);
      }
    };

    if (ta) ta.addEventListener("input", function () { saved.note = ta.value; saveState(); });
    if (doneBtn) doneBtn.addEventListener("click", function () {
      saved.finished = true; saveState(); cleanup();
      if (typeof onChange === "function") onChange(u);
    });
    ov.querySelector("[data-tes-exit]").addEventListener("click", function () { cleanup(); });

    document.body.appendChild(ov);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", onBlur);
    document.addEventListener("fullscreenchange", onFs);
    ov.addEventListener("contextmenu", blockEvent);
    ov.addEventListener("copy", blockEvent);
    ov.addEventListener("paste", blockEvent);
    ov.addEventListener("cut", blockEvent);
    document.addEventListener("keydown", onKey, true);
    tick();
    timer = setInterval(tick, 1000);
  }

  root.DCUjian = { RUBRIK: RUBRIK, prepare: prepare, state: state, statusHtml: statusHtml, actionHtml: actionHtml, extraHtml: extraHtml, handle: handle, openSubmit: openSubmit, forPath: forPath, nodesHtml: nodesHtml, startCountdowns: startCountdowns, openTesExam: openTesExam, reload: function () { pendingList = null; } };
})(window);
