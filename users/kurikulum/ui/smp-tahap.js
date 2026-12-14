// Tampilan SMP bergaya dashboard SD: banner tahap + kartu modul. Data: jalur-data-smp.js. Status task disimpan lewat LP._get/_set ("smpTasks").
// KHUSUS SMP. Jenjang SMA/SMK ada di file terpisah: smak-tahap.js.
// Dipakai: dashboard.html (tab SMP) dan belajar-smp.html.
(function () {
  const T = window.LP_SMP, LP = window.LP; if (!T || !LP) return;
  const META = {
    python: { n: "Tahap 1 — Python Start", e: '<i class="fa-brands fa-python" aria-hidden="true"></i>', cls: "s1", slogan: "Dari print() pertama sampai game 2D dan Hackathon!", em: ['<i class="fa-brands fa-python" aria-hidden="true"></i>', '<i class="fa-solid fa-code-branch" aria-hidden="true"></i>', '<i class="fa-solid fa-calculator" aria-hidden="true"></i>', '<i class="fa-solid fa-cubes" aria-hidden="true"></i>', '<i class="fa-solid fa-gamepad" aria-hidden="true"></i>', '<i class="fa-solid fa-trophy" aria-hidden="true"></i>'] },
    ai: { n: "Tahap 2 — AI & Creative Tech", e: '<i class="fa-solid fa-robot" aria-hidden="true"></i>', cls: "s2", slogan: "Kuasai prompt, tools AI, dan buat portofolio webmu!", em: ['<i class="fa-solid fa-comments" aria-hidden="true"></i>', '<i class="fa-solid fa-globe" aria-hidden="true"></i>', '<i class="fa-solid fa-toolbox" aria-hidden="true"></i>', '<i class="fa-solid fa-palette" aria-hidden="true"></i>', '<i class="fa-solid fa-book-open" aria-hidden="true"></i>', '<i class="fa-solid fa-folder-open" aria-hidden="true"></i>'] },
    d3: { n: "Tahap 3 — Game Dev 3D Lanjutan", e: '<i class="fa-solid fa-cube" aria-hidden="true"></i>', cls: "s3", slogan: "Bangun dunia 3D, karakter, fisika, dan game utuh!", em: ['<i class="fa-solid fa-earth-americas" aria-hidden="true"></i>', '<i class="fa-solid fa-gamepad" aria-hidden="true"></i>', '<i class="fa-solid fa-gear" aria-hidden="true"></i>', '<i class="fa-solid fa-ghost" aria-hidden="true"></i>', '<i class="fa-solid fa-bolt" aria-hidden="true"></i>', '<i class="fa-solid fa-clapperboard" aria-hidden="true"></i>'] } };
  const esc = window.DCUtils.esc;
  const S = { map: () => LP._get("smpTasks", {}), isDone: (n, i) => !!S.map()[n + ":" + i],
    // selesai → beri koin (sekali per task) lewat LP.completeSmp; batal → LP.undoSmp
    toggle(n, i) {
      if (S.isDone(n, i)) return LP.undoSmp(n, i);
      const nd = T.reduce((a, t) => a || t.nodes.find((x) => x.id === n), null), k = nd && nd.tasks[i];
      return LP.completeSmp(n, i, { judul: nd ? nd.title + " — " + (k.judul || "Task " + (i + 1)) : n, project: !!(k && (k.project || k.kumpul)), poin: k && k.poin });
    },
    prog(node) { const d = node.tasks.filter((_, i) => S.isDone(node.id, i)).length; return { done: d, total: node.tasks.length }; },
    track(t) { return t.nodes.reduce((a, n) => { const p = S.prog(n); return { done: a.done + p.done, total: a.total + p.total }; }, { done: 0, total: 0 }); } };
  window.SMP = S; window.SMP_META = META;
  const st = document.createElement("style");
  st.textContent = ".tahap-banner.s1{background:#057a55;border-color:#046345;box-shadow:0 6px 18px rgba(5,122,85,.18)}.tahap-banner.s2{background:#0f766e;border-color:#115e59;box-shadow:0 6px 18px rgba(15,118,110,.18)}.tahap-banner.s3{background:#1e3a5f;border-color:#172e4c;box-shadow:0 6px 18px rgba(30,58,95,.18)}";
  document.head.appendChild(st);
  function sec(t) {
    const m = META[t.id], tp = S.track(t), pct = tp.total ? Math.round(tp.done / tp.total * 100) : 0;
    const btn = tp.done === 0 ? "Mulai Petualangan →" : tp.done === tp.total ? "Lihat Lagi →" : "Lanjutkan Belajar →";
    const cards = t.nodes.map((n, i) => { const p = S.prog(n), complete = p.total > 0 && p.done === p.total;
      const iconHtml = n.ikon ? '<i class="' + esc(n.ikon) + '" aria-hidden="true"></i>' : (m.em[i] || m.em[i % m.em.length] || '<i class="fa-solid fa-book" aria-hidden="true"></i>');
      const dots = n.tasks.map((_, k) => '<i class="' + (S.isDone(n.id, k) ? "on" : "") + '"></i>').join("") + '<i class="trophy ' + (complete ? "on" : "") + '"><i class="fa-solid fa-trophy" aria-hidden="true"></i></i>';
      return '<a class="tg-card ' + (complete ? "complete" : "") + '" href="/belajar-smp.html?p=' + encodeURIComponent(n.id) + '" style="--c:' + t.c + "; --d:" + i * 0.07 + 's"><div class="tg-emoji">' + iconHtml + "</div><h3>" + esc(n.title) + "</h3><p>" + esc(n.deskripsi) + "</p>" +
        '<div class="tg-dots">' + dots + '</div><span class="tg-status">' + (p.done === 0 ? "Belum mulai" : complete ? "✓ Selesai!" : p.done + "/" + p.total + " selesai") + "</span></a>"; }).join("");
    return '<section class="tahap-section"><div class="tahap-banner ' + m.cls + '"><div class="tb-bubbles"><i></i><i></i><i></i><i></i></div><div class="tb-left"><span class="tb-age">Untuk usia <b>' + (m.usia || "12–15 tahun") + '</b></span>' +
      "<h2>" + m.n + "</h2><p>" + m.slogan + " " + esc(t.meta) + '.</p><div class="tb-track"><div class="tb-bar"><i style="width:' + pct + '%"></i></div><span class="tb-rocket" style="left:calc(' + pct + '% * 0.94)"><i class="fa-solid fa-rocket" aria-hidden="true"></i></span></div>' +
      "<small>" + tp.done + " dari " + tp.total + ' langkah selesai</small></div><a class="tb-btn" href="/belajar-smp.html?t=' + t.id + '">' + btn + '</a></div><div class="tahap-grid smp-fit" style="--n:' + t.nodes.length + '; --cols:' + (t.nodes.length <= 4 ? t.nodes.length : t.nodes.length % 3 === 0 ? 3 : 4) + '">' + cards + "</div></section>";
  }
  window.renderSMPTahap = function (box, only) { box.innerHTML = T.filter((t) => !only || t.id === only).map(sec).join(""); };
  window.renderSMP = window.renderSMPTahap;   // dashboard memanggil window.renderSMP(area)
})();
