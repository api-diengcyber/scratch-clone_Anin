/* Helper bersama: modal kredensial (bisa disalin), Esc menutup modal, aria-label otomatis. */
(function () {
  'use strict';
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.dcEsc = window.dcEsc || esc;

  // Modal "akun dibuat" dengan tombol Salin; ditutup lewat tombol, klik latar, atau Esc.
  window.dcShowCredentials = function (username, password) {
    const prev = document.activeElement;
    const wrap = document.createElement('div');
    wrap.className = 'fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'Akun siswa dibuat');
    wrap.innerHTML = `<div class="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-xl text-sm text-slate-800 dark:text-slate-100">
      <h3 class="font-bold text-base mb-1">Siswa berhasil dibuat</h3>
      <p class="text-slate-500 text-xs mb-3">Catat sekarang: password ini tidak ditampilkan lagi. Minta siswa menggantinya setelah login.</p>
      <div class="rounded-xl bg-slate-100 dark:bg-slate-800 p-3 font-mono text-xs space-y-1">
        <div>Username: <b>${esc(username)}</b></div><div>Password: <b>${esc(password)}</b></div></div>
      <div class="flex justify-end gap-2 mt-4">
        <button type="button" data-copy class="dc-btn dc-btn-pri dc-btn-sm">Salin</button>
        <button type="button" data-close class="dc-btn dc-btn-ghost dc-btn-sm">Tutup</button></div></div>`;
    const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey, true); if (prev && prev.focus) prev.focus(); };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
    wrap.querySelector('[data-copy]').addEventListener('click', async (e) => {
      const text = `Username: ${username}\nPassword: ${password}`;
      try { await navigator.clipboard.writeText(text); e.target.textContent = 'Tersalin ✓'; }
      catch (_) { e.target.textContent = 'Salin manual'; }
    });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(wrap);
    wrap.querySelector('[data-copy]').focus();
  };

  window.toggleModal = function (modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.toggle('hidden');
  };

  // Esc menutup modal #modal* yang sedang terbuka.
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = Array.from(document.querySelectorAll('[id^="modal"]:not(.hidden)')).pop();
    if (open && typeof toggleModal === 'function') toggleModal(open.id);
  });

  // Pagination ringkas seragam: << < [input] / [total] > >>
  window.dcPagerHtml = function (page, pages) {
    const total = Math.max(1, parseInt(pages, 10) || 1);
    const cur = Math.min(Math.max(1, parseInt(page, 10) || 1), total);
    const disPrev = cur <= 1 ? 'disabled' : '';
    const disNext = cur >= total ? 'disabled' : '';
    return `<div class="dc-pager" data-dc-pager data-dc-total="${total}">
      <button type="button" class="dc-pager-btn" data-dc-page="1" ${disPrev} title="Halaman pertama" aria-label="Halaman pertama"><i class="fa-solid fa-angles-left"></i></button>
      <button type="button" class="dc-pager-btn" data-dc-page="${cur - 1}" ${disPrev} title="Halaman sebelumnya" aria-label="Halaman sebelumnya"><i class="fa-solid fa-angle-left"></i></button>
      <span class="dc-pager-jump">
        <input type="number" class="dc-pager-input" data-dc-jump min="1" max="${total}" value="${cur}" aria-label="Nomor halaman">
        <span>/</span>
        <span>${total}</span>
      </span>
      <button type="button" class="dc-pager-btn" data-dc-page="${cur + 1}" ${disNext} title="Halaman berikutnya" aria-label="Halaman berikutnya"><i class="fa-solid fa-angle-right"></i></button>
      <button type="button" class="dc-pager-btn" data-dc-page="${total}" ${disNext} title="Halaman terakhir" aria-label="Halaman terakhir"><i class="fa-solid fa-angles-right"></i></button>
    </div>`;
  };

  // Info kiri pagination: "Menampilkan X–Y dari Z [noun]  Per halaman [select]"
  window.dcPagerInfoHtml = function (total, page, size, noun, sizes) {
    const n = Math.max(0, parseInt(total, 10) || 0);
    const sz = Math.max(1, parseInt(size, 10) || 10);
    const pages = Math.max(1, Math.ceil(n / sz));
    const cur = Math.min(Math.max(1, parseInt(page, 10) || 1), pages);
    const from = n ? (cur - 1) * sz + 1 : 0;
    const to = Math.min(n, cur * sz);
    const opts = Array.from(new Set([...(Array.isArray(sizes) && sizes.length ? sizes : [10, 25, 50, 100]), sz])).sort((a, b) => a - b);
    const label = n ? `Menampilkan ${from.toLocaleString('id-ID')}–${to.toLocaleString('id-ID')} dari ${n.toLocaleString('id-ID')} ${esc(noun || 'data')}` : `Belum ada ${esc(noun || 'data')}`;
    return `<div class="dc-pager-left">
      <span>${label}</span>
      <label class="dc-pager-size">Per halaman
        <select class="dc-pager-select" data-dc-size aria-label="Jumlah data per halaman">${opts.map((v) => `<option value="${v}"${v === sz ? ' selected' : ''}>${v}</option>`).join('')}</select>
      </label>
    </div>`;
  };

  window.dcBindPager = function (root, onPage, onSize) {
    if (!root) return;
    const pager = root.matches('[data-dc-pager]') ? root : root.querySelector('[data-dc-pager]');
    if (pager && typeof onPage === 'function') {
      const total = Math.max(1, parseInt(pager.getAttribute('data-dc-total'), 10) || 1);
      pager.querySelectorAll('[data-dc-page]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (btn.disabled) return;
          const target = Math.min(Math.max(1, parseInt(btn.getAttribute('data-dc-page'), 10) || 1), total);
          onPage(target);
        });
      });
      const inp = pager.querySelector('[data-dc-jump]');
      if (inp) {
        const go = () => {
          const target = Math.min(Math.max(1, parseInt(inp.value, 10) || 1), total);
          inp.value = String(target);
          onPage(target);
        };
        inp.addEventListener('change', go);
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
      }
    }
    const sel = root.querySelector('[data-dc-size]');
    if (sel && typeof onSize === 'function') {
      sel.addEventListener('change', () => onSize(Math.max(1, parseInt(sel.value, 10) || 10)));
    }
  };

  // Tombol berikon tanpa teks: pakai title sebagai aria-label.
  const label = (root) => root.querySelectorAll('button:not([aria-label]), a[title]:not([aria-label])').forEach((b) => {
    const t = (b.getAttribute('title') || b.getAttribute('data-tip') || '').trim();
    if (t) b.setAttribute('aria-label', t);
  });
  const start = () => { label(document); new MutationObserver((m) => m.forEach((r) => r.addedNodes.forEach((n) => n.nodeType === 1 && label(n)))).observe(document.body, { childList: true, subtree: true }); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
