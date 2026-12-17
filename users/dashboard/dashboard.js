(async function () {

  const authToken = localStorage.getItem('authToken');
  const esc = window.DCUtils.esc;
  let authUser = null;

  if (!authToken) {
    window.location.replace('/index.html');
    return;
  }

  try {
    const response = await fetch('/api/auth/me', {
      headers: {
        Authorization: 'Bearer ' + authToken
      }
    });

    if (!response.ok) {
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('username');
      localStorage.removeItem('scratch_user');
      localStorage.removeItem('authToken');

      window.location.replace('/index.html');
      return;
    }

    const user = await response.json();
    authUser = user;

    // Sinkronkan username dari server
    localStorage.setItem('username', user.username);
    localStorage.setItem('scratch_user', user.username);
    localStorage.setItem('isLoggedIn', 'true');
    
    // progres + koin, jenjang yang diizinkan, dan profil diambil sekaligus dari server (masing-masing tidak melempar error)
    if (typeof LP !== "undefined") {
      await Promise.all([
        typeof LP.loadFromServer === "function" ? LP.loadFromServer() : null,
        typeof LP.loadAllowedGrades === "function" ? LP.loadAllowedGrades() : null,
        typeof LP.loadProfile === "function" ? LP.loadProfile() : null
      ]);
    }

  } catch (error) {
    console.error('Gagal memeriksa sesi:', error);

    window.location.replace('/index.html');
    return;
  }

  // ============================================================
  // KODE DASHBOARD LAMA MULAI DARI SINI
  // ============================================================

const $ = id => document.getElementById(id);
const currentUser = localStorage.getItem('username') || localStorage.getItem('scratch_user') || 'tamu';
const totalPoints = Number(localStorage.getItem('codingPoints_' + currentUser)) || 0;

const savedUser = localStorage.getItem('username');

// Profil dari halaman Pengaturan Profil (nama lengkap + foto), disimpan per akun di browser ini
let profile = {};
try { profile = JSON.parse(localStorage.getItem('profile_' + currentUser)) || {}; } catch (e) {}

const shownName = profile.fullName || (savedUser ? '@' + savedUser : '@' + currentUser);
$('displayUsername').textContent = shownName;

const avatarBox = $('avatarLetter');
// avatar robot lama (URL dicebear) diganti robot lokal karena CSP server memblokir gambar luar
const avatarSrc = window.DefaultAvatar ? DefaultAvatar.normalize(profile.avatar) : profile.avatar;
if (avatarSrc) {
  const img = document.createElement('img');
  img.src = avatarSrc;
  img.alt = 'Foto profil';
  // kalau gambar gagal dimuat, kembali ke huruf awal username supaya kotaknya tidak kosong
  img.onerror = () => { avatarBox.textContent = (savedUser || currentUser || 'A').charAt(0).toUpperCase(); };
  avatarBox.textContent = '';
  avatarBox.appendChild(img);

  // foto yang sama juga dipasang di tombol navbar (kalau gagal dimuat, kembali ke ikon burger)
  const navImg = $('menuAvatar');
  const navBox = $('menuAvatarBox');
  navImg.onerror = () => {
    const wrap = navBox.parentNode.classList.contains('af-wrap') ? navBox.parentNode : navBox;   // ikut sembunyikan bingkai
    wrap.hidden = true;
    $('menuIcon').hidden = false;
    $('menuBtn').classList.remove('has-avatar');
  };
  navImg.src = avatarSrc;
  navBox.hidden = false;
  $('menuIcon').hidden = true;
  $('menuBtn').classList.add('has-avatar');
} else {
  avatarBox.textContent = (savedUser || currentUser || 'A').charAt(0).toUpperCase();
}

if (LP.hadiahAktif) {
  const act = LP.hadiahAktif();
  if (act.bingkai && window.AvatarFrame) {
    AvatarFrame.apply(avatarBox, act.bingkai, { size: 44 });
    // bingkai yang sama untuk foto di tombol navbar (hanya kalau fotonya sedang tampil)
    if (!$('menuAvatarBox').hidden) AvatarFrame.apply($('menuAvatarBox'), act.bingkai, { size: 42 });
  }
  if (act.gelar) $('displayUsername').textContent += ' · ' + act.gelar.nama;
}

// ---------- Burger menu ----------
const menuBtn = $('menuBtn');
const menuIcon = $('menuIcon');
const userMenu = $('userMenu');
const ICON_BURGER = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
const ICON_CLOSE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
function setMenu(open) {
  userMenu.hidden = !open;
  menuBtn.setAttribute('aria-expanded', String(open));
  menuIcon.innerHTML = open ? ICON_CLOSE : ICON_BURGER;   // ikon hanya terlihat kalau belum ada foto profil
}
menuBtn.addEventListener('click', e => { e.stopPropagation(); setMenu(userMenu.hidden); });
document.addEventListener('click', e => { if (!userMenu.hidden && !userMenu.contains(e.target)) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !userMenu.hidden) { setMenu(false); menuBtn.focus(); } });
// Mode Gelap: saklar di menu (logika & penyimpanan ada di /shared/js/theme.js)
if (window.DCTheme) DCTheme.bind($('themeItem'));

// Samakan dengan halaman Koin: tampilkan saldo koin (total koin − hadiah yang sudah dibeli)
const refreshSaldo = () => { $('pointsValue').textContent = Number(LP.saldo ? LP.saldo() : totalPoints) || 0; };
refreshSaldo();
window.addEventListener('pageshow', e => { if (e.persisted) refreshSaldo(); });

// ---------- Tahap belajar (banner + kartu) ----------
// Tahap biasa (Tahap 1): kartu = semua pembelajaran.
// Tahap bermode "pilih-jalur" (Tahap 2): kartu = pilihan jalur, progres = jalur yang dipilih.
function tahapBlock(th) {
  const tp = LP.progressOfTahap(th);
  const pilih = th.mode === 'pilih-jalur';
  const pct = tp.total ? Math.round(tp.done / tp.total * 100) : 0;
  const chosenId = pilih && tp.chosen ? tp.chosen.id : null;

  const kartu = th.pembelajaran.filter(pb => !pb.induk);
  let text, btn;
  if (pilih && kartu.length > 1) {
    text = tp.chosen ? `Jalurmu: ${esc(tp.chosen.judul)} • ${tp.done} dari ${tp.total} langkah selesai` : 'Kamu belum memilih jalur';
    btn = !tp.chosen ? 'Pilih Jalurmu →' : tp.done === tp.total ? 'Lihat Lagi →' : 'Lanjutkan Belajar →';
  } else {
    text = `${tp.done} dari ${tp.total} langkah selesai`;
    btn = tp.done === 0 ? 'Mulai Petualangan →' : tp.done === tp.total ? 'Lihat Lagi →' : 'Lanjutkan Belajar →';
  }

  // Grid menyesuaikan jumlah kartu: <=4 kartu memenuhi satu baris (tidak ada kolom kosong),
  // <=3 kartu dibuat lebih besar. Lebih dari itu pakai grid otomatis.
  const n = kartu.length;
  const gridClass = n <= 4 ? `fit n${n}${n <= 3 ? ' big' : ''}` : '';
  const bannerTargetHref = (kartu.length === 1) ? `/belajar.html?p=${kartu[0].id}` : `/belajar.html?t=${th.id}`;

  const cards = kartu.map((pb, i) => {
    const anak = typeof LP.anakJalur === 'function' ? LP.anakJalur(pb) : [];
    const p = anak.length && typeof LP.progressOfGrup === 'function' ? LP.progressOfGrup(pb) : LP.progressOf(pb);
    const dotItems = anak.length
      ? [pb].concat(anak).map(x => { const xp = LP.progressOf(x); return `<i class="${xp.done === xp.total && xp.total > 0 ? 'on' : ''}"></i>`; }).join('')
      : pb.tasks.map(t => `<i class="${LP.isDone(t.id) ? 'on' : ''}"></i>`).join('');
    const dots = dotItems + `<i class="trophy ${p.projectDone ? 'on' : ''}"><i class="fa-solid fa-trophy" aria-hidden="true"></i></i>`;
    const status = p.done === 0 ? (pilih && kartu.length > 1 ? 'Ayo pilih!' : 'Belum mulai') : p.done === p.total ? '✓ Selesai!' : `${p.done}/${p.total} selesai`;
    const sdIcons = {
      p1: '<i class="fa-solid fa-clapperboard" aria-hidden="true"></i>',
      p2: '<i class="fa-solid fa-desktop" aria-hidden="true"></i>',
      p3: '<i class="fa-solid fa-shapes" aria-hidden="true"></i>',
      p4: '<i class="fa-solid fa-house" aria-hidden="true"></i>',
      p5: '<i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i>',
      g1: '<i class="fa-solid fa-gamepad" aria-hidden="true"></i>',
      g2: '<i class="fa-solid fa-cube" aria-hidden="true"></i>',
      g3: '<i class="fa-solid fa-globe" aria-hidden="true"></i>'
    };
    const isMine = chosenId === pb.id || kartu.length === 1;
    const ico = sdIcons[pb.id] || '<i class="fa-solid fa-code" aria-hidden="true"></i>';
    return `<a class="tg-card ${p.done === p.total ? 'complete' : ''} ${isMine ? 'mine' : ''}" href="/belajar.html?p=${pb.id}" style="--c:${pb.warna}; --d:${i * 0.07}s">
      ${isMine ? '<span class="tg-chip"><i class="fa-solid fa-star" aria-hidden="true"></i> Jalurmu</span>' : ''}
      <div class="tg-emoji">${ico}</div>
      <h3>${esc(pb.judul)}</h3>
      <p>${esc(pilih ? pb.tagline : pb.desc)}</p>
      <div class="tg-dots">${dots}</div>
      <span class="tg-status">${status}</span>
    </a>`;
  }).join('');

  return `<section class="tahap-section">
    <div class="tahap-banner ${pilih || th.no === 2 ? 't2' : ''}">
      <div class="tb-bubbles"><i></i><i></i><i></i><i></i></div>
      <div class="tb-left">
        <span class="tb-age">Untuk usia <b>${esc(th.usia)}</b></span>
        <h2>${esc(th.nama)}</h2>
        <p>${esc(th.slogan || th.desc)}</p>
        <div class="tb-track">
          <div class="tb-bar"><i style="width:${pct}%"></i></div>
          <span class="tb-rocket" style="left:calc(${pct}% * 0.94)"><i class="fa-solid fa-rocket" aria-hidden="true"></i></span>
        </div>
        <small>${text}</small>
      </div>
      <a class="tb-btn" href="${bannerTargetHref}">${btn}</a>
    </div>
    <div class="tahap-grid ${gridClass}" style="--n:${n}">${cards}</div>
  </section>`;
}

// Tahap 1 & 2 hanya tampil di jenjang SD. Jenjang lain menampilkan info "segera hadir".
const gradeNames = { smp: 'SMP', smak: 'SMA/SMK' };

function normalizeGrade(g) {
  if (!g) return '';
  const s = String(g).trim().toLowerCase();
  if (s === 'smk' || s === 'sma' || s === 'sma/smk') return 'smak';
  return s;
}

function renderGrade(grade) {
  const normGrade = normalizeGrade(grade) || 'sd';
  const area = $('tahapArea');
  if (!area) return;

  const rawUserTrack = localStorage.getItem('purchased_track_id') || localStorage.getItem('trial_track_id') || '';
  const userTrackId = String(rawUserTrack).toLowerCase();
  const rawUserPkg = localStorage.getItem('purchased_package_id') || '';
  const userPkgId = String(rawUserPkg).toLowerCase();
  let trackList = [];
  if (window.TrialGate && typeof window.TrialGate.getTrackIds === 'function') {
    trackList = window.TrialGate.getTrackIds();
  }
  if (!trackList.length && userTrackId) trackList = [userTrackId];
  const isAllTracks = trackList.some((t) => ['all_sd', 'sd_all', 'all_smp', 'smp_all', 'all_smak', 'smk_all', 'all_tracks'].includes(t));

  if (normGrade === 'sd') {
    if (typeof LP !== 'undefined' && Array.isArray(LP.tahap)) {
      if (!isAllTracks && trackList.length) {
        const blocks = [];
        if (trackList.includes('sd_basic')) {
          LP.tahap.filter(th => th.id === 'basic').forEach(th => blocks.push(th));
        }
        const sdExploreIds = [];
        if (trackList.includes('sd_explore_game')) sdExploreIds.push('g1');
        if (trackList.includes('sd_explore_3d')) sdExploreIds.push('g2');
        if (trackList.includes('sd_explore_web')) sdExploreIds.push('g3');
        if (sdExploreIds.length) {
          const th2 = LP.tahap.find(th => th.id === 'explore');
          if (th2) {
            blocks.push(Object.assign({}, th2, {
              mode: false,
              nama: sdExploreIds.length === 1
                ? (sdExploreIds[0] === 'g1' ? 'Tahap 2 — Explore: Game Development (2D Arcade)' : sdExploreIds[0] === 'g2' ? 'Tahap 2 — Explore: 3D Design & Roblox World' : 'Tahap 2 — Explore: Website Development (Web Kreatif)')
                : th2.nama,
              pembelajaran: th2.pembelajaran.filter(pb => sdExploreIds.includes(pb.id))
            }));
          }
        }
        area.innerHTML = (blocks.length ? blocks : LP.tahap).map(tahapBlock).join('');
      } else {
        area.innerHTML = LP.tahap.map(tahapBlock).join('');
      }
    }
  } else if (normGrade === 'smp' && window.renderSMP) {
    if (!isAllTracks && trackList.length === 1) {
      if (trackList[0] === 'smp_python' || userPkgId === 'smp_python') {
        window.renderSMP(area, 'python');
      } else if (trackList[0] === 'smp_ai' || userPkgId === 'smp_ai') {
        window.renderSMP(area, 'ai');
      } else if (trackList[0] === 'smp_gamedev3d' || userPkgId === 'smp_gamedev3d') {
        window.renderSMP(area, 'd3');
      } else {
        window.renderSMP(area);
      }
    } else {
      window.renderSMP(area);
    }
  } else if (normGrade === 'smak' && window.renderSMAK) {
    if (!isAllTracks && trackList.length === 1) {
      if (trackList[0] === 'smk_algo' || userPkgId === 'smk_algo') {
        window.renderSMAK(area, 'pl');
      } else if (trackList[0] === 'smk_web' || trackList[0] === 'smk_webdev' || userPkgId === 'smk_webdev') {
        window.renderSMAK(area, 'wb');
      } else if (trackList[0] === 'smk_data' || trackList[0] === 'smk_data_ai' || userPkgId === 'smk_data_ai') {
        window.renderSMAK(area, 'da');
      } else {
        window.renderSMAK(area);
      }
    } else {
      window.renderSMAK(area);
    }
  } else {
    area.innerHTML = `<section class="coming-soon">
      <div class="cs-emoji"><i class="fa-solid fa-compass-drafting" aria-hidden="true"></i></div>
      <h3>Materi ${gradeNames[normGrade] || normGrade.toUpperCase()} segera hadir!</h3>
      <p>Kami sedang menyiapkan petualangan seru untuk jenjang ini.</p>
    </section>`;
  }

  // Terapkan batasan jalur akun trial / subscription jika aktif
  if (window.TrialGate && typeof window.TrialGate.applyDashboardLocks === 'function') {
    window.TrialGate.applyDashboardLocks(normGrade);
  }
}

document.querySelectorAll('.grade-tab').forEach(tab => tab.addEventListener('click', () => {
  document.querySelectorAll('.grade-tab').forEach(item => item.classList.remove('active'));
  tab.classList.add('active');
  const g = normalizeGrade(tab.dataset.grade);
  try { localStorage.setItem('lastGrade', g); } catch (e) {}
  renderGrade(g);
}));

// ---------- Batasan jenjang per user ----------
const purchasedGrade = normalizeGrade(localStorage.getItem('purchased_package_grade'));
if (purchasedGrade) {
  // Akun berbayar resmi: bersihkan residu trial agar tidak terjadi kontaminasi jenjang
  try {
    localStorage.removeItem('trial_grade');
    localStorage.removeItem('trial_track_id');
    localStorage.removeItem('trial_course');
  } catch (_) {}
}

const rawUserGrade = purchasedGrade || normalizeGrade(localStorage.getItem('trial_grade'));
const userGrade = rawUserGrade;

const rawServerAllowed = (typeof LP !== 'undefined' && typeof LP.allowedGrades === 'function') ? LP.allowedGrades() : [];
const serverAllowed = (Array.isArray(rawServerAllowed) ? rawServerAllowed : []).map(normalizeGrade).filter(Boolean);

let allowed = [];
if (userGrade) {
  allowed = [userGrade];
} else if (serverAllowed.length) {
  allowed = serverAllowed;
} else {
  allowed = ['sd', 'smp', 'smak'];
}

document.querySelectorAll('.grade-tab').forEach(t => {
  const g = normalizeGrade(t.dataset.grade);
  if (!allowed.includes(g)) {
    t.remove();
  }
});

const tabsLeft = document.querySelectorAll('.grade-tab');
const gs = document.querySelector('.grade-section');
if (tabsLeft.length < 2) {
  if (gs) gs.style.display = 'none'; // Sembunyikan pemilih jika hanya 1 jenjang atau 0
} else {
  if (gs) gs.style.display = '';
  const gt = document.querySelector('.grade-tabs');
  if (gt) gt.style.gridTemplateColumns = 'repeat(' + tabsLeft.length + ', 1fr)';
}

const wantedQuery = normalizeGrade(new URLSearchParams(location.search).get('grade'));
const lastGrade = normalizeGrade(localStorage.getItem('lastGrade'));

let targetGrade = '';
if (userGrade && allowed.includes(userGrade)) {
  targetGrade = userGrade;
} else if (wantedQuery && allowed.includes(wantedQuery)) {
  targetGrade = wantedQuery;
} else if (lastGrade && allowed.includes(lastGrade)) {
  targetGrade = lastGrade;
} else if (tabsLeft.length) {
  targetGrade = normalizeGrade(tabsLeft[0].dataset.grade);
} else {
  targetGrade = allowed[0] || 'sd';
}

if (tabsLeft.length) {
  tabsLeft.forEach(t => {
    if (normalizeGrade(t.dataset.grade) === targetGrade) {
      t.classList.add('active');
    } else {
      t.classList.remove('active');
    }
  });
}

// WAJIB: Selalu jalankan renderGrade agar halaman belajar siswa selalu tampil
renderGrade(targetGrade);

if (window.DCCurriculumSync && typeof window.DCCurriculumSync.syncAll === 'function') {
  window.DCCurriculumSync.syncAll().then(() => {
    const activeTab = document.querySelector('.grade-tab.active');
    const currentG = activeTab ? normalizeGrade(activeTab.dataset.grade) : targetGrade;
    renderGrade(currentG);
  }).catch(() => {});
}

// ---------- Pengingat Masa Aktif Langganan (H-7, H-3, H-1, atau Berakhir) ----------
(async function initSubReminderBanner() {
  const banner = $('subReminderBanner');
  if (!banner || !authToken) return;
  try {
    const res = await fetch('/api/subscription', {
      headers: { Authorization: 'Bearer ' + authToken },
      cache: 'no-store'
    });
    if (!res.ok) return;
    const json = await res.json();
    const payload = json.data || json;
    if (window.TrialGate && typeof window.TrialGate.syncFromSubscription === 'function') {
      if (window.TrialGate.syncFromSubscription(payload)) {
        const activeTab = document.querySelector('.grade-tab.active');
        const currentG = activeTab ? normalizeGrade(activeTab.dataset.grade) : targetGrade;
        renderGrade(currentG);
      }
    }
    const sub = payload?.subscription;
    if (!sub || !sub.endsAt) return;

    const daysLeft = Number(sub.daysLeft || 0);
    const titleEl = $('subReminderTitle');
    const descEl = $('subReminderDesc');
    const ctaEl = $('subReminderCta');
    const iconEl = $('subReminderIcon');

    if (!sub.active) {
      banner.style.background = 'linear-gradient(135deg,#fef2f2 0%,#fee2e2 100%)';
      banner.style.borderColor = '#fca5a5';
      if (iconEl) iconEl.style.background = '#dc2626';
      if (titleEl) { titleEl.style.color = '#991b1b'; titleEl.textContent = 'Paket Belajarmu Sudah Berakhir'; }
      if (descEl) { descEl.style.color = '#b91c1c'; descEl.textContent = 'Perpanjang paket sekarang agar semua materi dan progres belajarmu tetap bisa diakses.'; }
      if (ctaEl) { ctaEl.style.background = '#dc2626'; ctaEl.href = '/paket/paket.html#perpanjang'; }
      banner.style.display = 'flex';
    } else if (daysLeft <= 7) {
      const urg = daysLeft <= 1 ? 'Besok berakhir (H-1)' : daysLeft <= 3 ? 'Segera berakhir (H-' + daysLeft + ')' : 'Akan berakhir dalam ' + daysLeft + ' hari';
      if (titleEl) titleEl.textContent = 'Pengingat Masa Aktif: ' + urg;
      if (descEl) descEl.textContent = 'Perpanjang paketmu sebelum masa aktif habis supaya belajar tidak terputus.';
      if (ctaEl) ctaEl.href = '/paket/paket.html#perpanjang';
      banner.style.display = 'flex';
    }
  } catch (_) {}
})();

['logoutBtn'].forEach(id => {
  $(id).addEventListener('click', async () => {

    const token = localStorage.getItem('authToken');

    try {
      if (token) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            Authorization: 'Bearer ' + token
          }
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    }

    // Bersihkan sesi dan seluruh residu data akun agar tidak mencemari akun lain saat login berikutnya
    [
      'isLoggedIn', 'username', 'scratch_user', 'authToken', 'email', 'role',
      'account_type', 'purchased_package', 'purchased_package_id', 'purchased_package_grade',
      'purchased_track_id', 'purchased_track_ids', 'purchased_track_name', 'payment_pending',
      'pending_invoice_code', 'pending_invoice_total', 'pending_invoice_expiry_ts',
      'trial_grade', 'trial_track_id', 'trial_course', 'trial_child_age',
      'trial_parent_name', 'trial_phone', 'trial_city', 'trial_source', 'trial_registered_at',
      'trial_active', 'lastGrade'
    ].forEach(k => {
      try { localStorage.removeItem(k); } catch (_) {}
    });

    window.location.replace('/index.html');
  });
});
})();