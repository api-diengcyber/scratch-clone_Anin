// ============================================================
// NOTIF JADWAL MENTORING DI DASHBOARD
//
// Kalau hari ini (atau besok) ada jadwal mentoring Zoom yang belum selesai:
//   1. Banner di atas dashboard (judul, jam, tombol Gabung Zoom)
//   2. Titik merah di tombol burger menu
//   3. Badge LIVE / HARI INI / BESOK di samping menu "Jadwal Saya"
//
// Data dari GET /api/jadwal?bulan=YYYY-MM (sama dengan halaman Jadwal Saya).
// Gagal / kosong → tidak menampilkan apa-apa (tidak mengganggu dashboard).
//
// DATA CONTOH: selama USE_DEMO = true, dashboard memakai jadwal contoh
// (tidak memanggil backend). Ganti ke false kalau /api/jadwal sudah siap.
// Pilih skenario lewat URL:  ?demo=live | soon | besok | none
//                            ?demo=0  → paksa pakai data asli dari server
// ============================================================
(function () {
  "use strict";
  if (window.__jadwalBadge) return;
  window.__jadwalBadge = true;

  var USE_DEMO = false;   // ← GANTI ke false kalau endpoint /api/jadwal sudah siap

  // Konfigurasi. Dashboard siswa memakai bawaan di bawah. Halaman orang tua mengisi window.JADWAL_BADGE sebelum memuat file ini:
  //   { audience: "ortu", tokenFromHash: true, api: "/api/reports/{token}/jadwal", link: "/orangtua/jadwal.html", mount: "#laporan" }
  // tokenFromHash membaca token wali dari bagian #hash URL (bukan localStorage) dan mengisi {token} pada api.
  var CFG = window.JADWAL_BADGE || {};
  var ORTU = CFG.audience === "ortu";
  var TOKEN_KEY = CFG.tokenKey || "authToken";
  var hashToken = "";
  if (CFG.tokenFromHash) {
    var h = String(location.hash || "").replace(/^#/, "").trim();
    if (/^[A-Za-z0-9_-]{43}$/.test(h)) hashToken = h;
  }

  var esc = (window.DCUtils && window.DCUtils.esc) || function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var ymd = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  var hm = function (d) { return pad(d.getHours()) + ":" + pad(d.getMinutes()); };

  var m = location.search.match(/[?&]demo=?([a-z0-9]*)/), param = m ? (m[1] === "" ? "live" : m[1]) : null;
  var demo = USE_DEMO ? (param === "0" ? null : (param || "soon")) : (param && param !== "0" ? param : null);

  var token = hashToken; try { if (!token) token = localStorage.getItem(TOKEN_KEY) || ""; } catch (e) {}
  if (!token && !demo) return;

  var API = String(CFG.api || "/api/jadwal").replace("{token}", encodeURIComponent(token));
  var LINK = (CFG.link || "/jadwal/jadwal.html") + (hashToken ? "#" + hashToken : "");
  var MOUNT = CFG.mount || "main";

  function at(tanggal, jam) { var p = tanggal.split("-"), t = (jam || "00:00").split(":"); return new Date(+p[0], +p[1] - 1, +p[2], +t[0] || 0, +t[1] || 0); }
  function safeUrl(u) { try { var x = new URL(String(u)); return x.protocol === "https:" ? x.href : ""; } catch (e) { return ""; } }

  function demoEvents() {
    var now = new Date(), s, e;
    if (demo === "none") return [];
    if (demo === "besok") { s = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 15, 0); e = new Date(s.getTime() + 90 * 6e4); }
    else if (demo === "live") { s = new Date(now.getTime() - 10 * 6e4); e = new Date(now.getTime() + 60 * 6e4); }
    else { s = new Date(now.getTime() + 30 * 6e4); e = new Date(s.getTime() + 90 * 6e4); }   // soon (default)
    return [{ id: "demo", tanggal: ymd(s), mulai: hm(s), selesai: hm(e), judul: "Mentoring: Game Pertamaku", jenis: "Live Mentoring 1-on-1", level: "Scratch Level 1", keterangan: "Siapkan project animasi atau game yang sudah kamu buat sebelum gabung ya!", mentor: "Kak Mentor", zoomUrl: "https://zoom.us/j/1234567890" }];
  }
  function monthKey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1); }
  function fetchMonth(key) {
    var headers = {};
    if (!hashToken) headers.Authorization = "Bearer " + token;   // laporan wali tidak memakai header sesi
    return fetch(API + "?bulan=" + key, { headers: headers, cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { var l = Array.isArray(d) ? d : (d && (d.jadwal || d.schedules || d.events)) || []; return l.filter(function (x) { return x && /^\d{4}-\d{2}-\d{2}$/.test(x.tanggal || ""); }); })
      .catch(function () { return []; });
  }
  function fetchEvents() {
    if (demo) return Promise.resolve(demoEvents());
    var n = new Date(), t = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1), keys = [monthKey(n)];
    if (monthKey(t) !== keys[0]) keys.push(monthKey(t));   // besok bisa jatuh di bulan berikutnya
    return Promise.all(keys.map(fetchMonth)).then(function (r) { return [].concat.apply([], r); });
  }

  var ICON = {
    cam: '<svg viewBox="0 0 24 24" width="26" height="26" fill="#fff" aria-hidden="true"><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h8A2.5 2.5 0 0 1 16 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-8A2.5 2.5 0 0 1 3 16.5v-9Zm14 3.2 3.6-2.4c.7-.5 1.4 0 1.4.8v6.8c0 .8-.7 1.3-1.4.8L17 13.3v-2.6Z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    ext: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    cal: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16M8 14h2"/></svg>'
  };

  function css() {
    var s = document.createElement("style"); s.id = "zoomBadgeCss";
    s.textContent =
      ".zb{display:flex;align-items:center;gap:16px;flex-wrap:wrap;max-width:1100px;margin:14px auto 18px;padding:18px 22px;border:1.5px solid #cbd5e1;border-radius:18px;" +
        "background:#ffffff;box-shadow:0 2px 10px rgba(15,23,42,.05);font-family:'Plus Jakarta Sans','Trebuchet MS',Nunito,Arial,sans-serif;color:#182230}" +
      ".zb{--zr:220,38,38}.zb.live{border-color:#057a55;background:#ecfdf5;--zr:5,122,85}.zb.besok{border-color:#d97706;background:#fffbeb;--zr:217,119,6}" +
      ".zic{position:relative;flex:none;width:54px;height:54px;border-radius:14px;display:grid;place-items:center;background:#057a55}" +
      ".zal{position:absolute;top:-7px;right:-7px;width:20px;height:20px;border-radius:50%;background:#dc2626;color:#fff;border:2px solid #fff;font:800 11px/16px Arial,sans-serif;text-align:center}.zb.live .zal{background:#057a55}.zb.besok .zal{background:#d97706}" +
      ".zbody{flex:1;min-width:220px}.zrow{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px}" +
      ".zp{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:800;letter-spacing:.2px;padding:3px 10px;border-radius:999px;border:1px solid}" +
      ".zp-day{background:#fef2f2;color:#b91c1c;border-color:#fecaca}.zp-day i{width:7px;height:7px;border-radius:50%;background:#dc2626}" +
      ".zb.live .zp-day{background:#d1fae5;color:#065f46;border-color:#a7f3d0}.zb.live .zp-day i{background:#057a55}" +
      ".zb.besok .zp-day{background:#fef3c7;color:#92400e;border-color:#fde68a}.zb.besok .zp-day i{background:#d97706}" +
      ".zp-time{background:#fef3c7;color:#854d0e;border-color:#fde68a}" +
      ".zmeta{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:#526074}.zmeta i{width:5px;height:5px;border-radius:50%;background:#cbd5e1}" +
      ".ztitle{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.ztitle b{font-family:'Fredoka','Plus Jakarta Sans',sans-serif;font-size:20px;line-height:1.25;font-weight:700}" +
      ".ztag{font-size:12px;font-weight:700;color:#065f46;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:8px;padding:2px 9px}" +
      ".zdesc{margin:4px 0 0;font-size:14px;color:#526074;line-height:1.45}" +
      ".zact{display:flex;align-items:center;gap:18px;flex-wrap:wrap}" +
      ".zlink{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:#475569;text-decoration:none;padding:8px 4px}.zlink:hover{color:#057a55}" +
      ".zbtn{display:inline-flex;align-items:center;gap:7px;font-size:13px;font-weight:800;color:#fff;text-decoration:none;white-space:nowrap;padding:11px 18px;min-height:44px;border-radius:12px;background:#057a55}.zbtn:hover{background:#046345}" +
      ".zb a:focus-visible{outline:3px solid #057a55;outline-offset:2px}" +
      ".profile .zdot{margin:0;position:absolute;top:2px;right:2px;width:12px;height:12px;border-radius:50%;background:#dc2626;border:2px solid #fff}" +
      "#userMenu .um-item.zm-on{background:#ecfdf5;color:#065f46}" +
      "#userMenu .zbadge{margin:0 0 0 auto;font-size:10px;font-weight:800;letter-spacing:.4px;line-height:1.3;border-radius:999px;padding:3px 10px;background:#dc2626;color:#fff}#userMenu .zbadge.live{background:#057a55}#userMenu .zbadge.besok{background:#d97706}" +
      "html[data-dark='manual'][data-theme='dark'] .zb{background:#12201a;border-color:#253d32;color:#f1f5f9;box-shadow:0 8px 24px rgba(0,0,0,.4)}" +
      "html[data-dark='manual'][data-theme='dark'] .zdesc,html[data-dark='manual'][data-theme='dark'] .zmeta,html[data-dark='manual'][data-theme='dark'] .zlink{color:#94a3b8}" +
      "html[data-dark='manual'][data-theme='dark'] .ztag{background:rgba(16,185,129,.16);color:#6ee7b7;border-color:rgba(52,211,153,.35)}html[data-dark='manual'][data-theme='dark'] .zal{border-color:#12201a}" +
      "html[data-dark='manual'][data-theme='dark'] #userMenu .um-item.zm-on{background:rgba(16,185,129,.16);color:#6ee7b7}" +
      "@keyframes zbeat{0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(var(--zr),.55)}14%{transform:scale(1.28)}28%{transform:scale(1)}42%{transform:scale(1.2);box-shadow:0 0 0 0 rgba(var(--zr),.45)}70%{box-shadow:0 0 0 10px rgba(var(--zr),0)}}" +
      ".zal,.profile .zdot{--zr:239,68,68;animation:zbeat 1.6s ease-out infinite}.zb.live .zal{--zr:16,185,129}.zb.besok .zal{--zr:245,158,11}" +
      "@media(prefers-reduced-motion:reduce){.zal,.profile .zdot{animation:none}}" +
      ".zhint{font-size:13px;color:#7c6a2a}" +
      "@media(max-width:640px){.zb{margin:12px 12px 14px;padding:14px;gap:12px}.zic{width:48px;height:48px}.ztitle b{font-size:17px}.zact{width:100%;justify-content:space-between}.zbtn{flex:1;justify-content:center}}";
    document.head.appendChild(s);
  }

  function render(events) {
    var now = new Date(), tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    var today = ymd(now), besok = ymd(tomorrow);
    var list = events.filter(function (e) { return (e.tanggal === today || e.tanggal === besok) && at(e.tanggal, e.selesai || e.mulai || "23:59") >= now; })
      .sort(function (a, b) { return at(a.tanggal, a.mulai) - at(b.tanggal, b.mulai); });
    var old = document.getElementById("zoomBanner"); if (old) old.remove();
    ["zdot", "zbadge"].forEach(function (c) { document.querySelectorAll("." + c).forEach(function (n) { n.remove(); }); });
    document.querySelectorAll(".zm-on").forEach(function (n) { n.classList.remove("zm-on"); });
    if (!list.length) return;

    var ev = list[0], isToday = ev.tanggal === today, live = isToday && at(ev.tanggal, ev.mulai) <= now, url = safeUrl(ev.zoomUrl);
    var label = live ? "LIVE" : isToday ? "HARI INI" : "BESOK";
    if (!document.getElementById("zoomBadgeCss")) css();

    var main = document.querySelector(MOUNT);
    var judulBanner = ORTU ? (live ? "Mentoring ananda sedang berlangsung!" : isToday ? "Ananda ada jadwal mentoring hari ini" : "Besok ananda ada jadwal mentoring")
                           : (live ? "Mentoring sedang berlangsung!" : isToday ? "Ada jadwal mentoring hari ini" : "Besok ada jadwal mentoring");
    if (main) {
      var b = document.createElement("section");
      b.id = "zoomBanner"; b.className = "zb" + (live ? " live" : !isToday ? " besok" : ""); b.setAttribute("role", "status");
      b.setAttribute("aria-label", judulBanner + ": " + (ev.judul || "Mentoring Zoom"));
      b.innerHTML =
        '<div class="zic">' + ICON.cam + '<span class="zal" aria-hidden="true">!</span></div>' +
        '<div class="zbody"><div class="zrow">' +
          '<span class="zp zp-day"><i></i>' + label + "</span>" +
          '<span class="zp zp-time">' + ICON.clock + esc(ev.mulai || "") + " WIB</span>" +
          (ev.jenis ? '<span class="zmeta"><i></i>' + esc(ev.jenis) + "</span>" : "") +
          (list.length > 1 ? '<span class="zmeta"><i></i>+' + (list.length - 1) + " jadwal lain</span>" : "") +
        '</div><div class="ztitle"><b>' + esc(ev.judul || "Mentoring Zoom") + "</b>" + (ev.level ? '<span class="ztag">' + esc(ev.level) + "</span>" : "") + "</div>" +
        (ev.keterangan ? '<p class="zdesc">' + esc(ev.keterangan) + "</p>" : "") +
        (ORTU && isToday ? '<p class="zdesc zhint">👨‍👩‍👧 Tips: bantu ananda membuka Zoom 5 menit sebelum mulai, dan temani di dekatnya ya.</p>' : "") + "</div>" +
        '<div class="zact"><a class="zlink" href="' + esc(LINK) + '">' + ICON.cal + "Lihat Jadwal</a>" +
          (url && isToday ? '<a class="zbtn" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + ICON.ext + (live ? "Gabung Sekarang" : "Buka Link Zoom") + "</a>" : "") + "</div>";
      main.insertBefore(b, main.firstChild);
    }
    var btn = document.getElementById("menuBtn");
    if (btn) { btn.style.position = btn.style.position || "relative"; var d = document.createElement("span"); d.className = "zdot"; d.setAttribute("aria-hidden", "true"); btn.appendChild(d); }
    var link = document.querySelector('#userMenu a[href="/jadwal/jadwal.html"]');
    if (link) { link.classList.add("zm-on"); var g = document.createElement("span"); g.className = "zbadge" + (live ? " live" : !isToday ? " besok" : ""); g.textContent = label; link.appendChild(g); }
  }

  function start() { fetchEvents().then(render); setInterval(function () { fetchEvents().then(render); }, 60000); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
