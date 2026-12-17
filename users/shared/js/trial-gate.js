// ============================================================
// TRIAL GATE & PATH LOCKING SYSTEM — Dieng Cyber Coding Academy
// Membatasi akses akun Trial Gratis agar HANYA dapat membuka
// 1 jalur belajar yang dipilih saat pendaftaran.
// Jalur lain akan terkunci secara visual dan interaktif dengan
// modal ajakan upgrade ke paket belajar resmi.
// ============================================================

(function () {
  // 1. Injeksi Style UI untuk Kartu Terkunci, Banner Trial, dan Modal Upgrade
  const styleEl = document.createElement("style");
  styleEl.textContent = `
    /* Banner Informasi Trial di Dashboard */
    .trial-dashboard-banner {
      background: linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 100%);
      border: 1.5px solid #a7f3d0;
      border-radius: 16px;
      padding: 16px 22px;
      margin: 18px 0 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
      box-shadow: 0 4px 16px rgba(5, 150, 105, 0.08);
      animation: tbSlideDown 0.3s ease-out;
    }
    .tdb-left {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .tdb-icon {
      width: 46px;
      height: 46px;
      border-radius: 12px;
      background: #059669;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.35rem;
      flex-shrink: 0;
      box-shadow: 0 4px 10px rgba(5, 150, 105, 0.25);
    }
    .tdb-title {
      font-size: 0.98rem;
      font-weight: 800;
      color: #065f46;
      line-height: 1.25;
    }
    .tdb-desc {
      font-size: 0.84rem;
      color: #047857;
      margin-top: 3px;
    }
    .tdb-btn {
      background: #059669;
      color: #ffffff !important;
      padding: 9px 20px;
      border-radius: 9999px;
      font-size: 0.85rem;
      font-weight: 700;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s ease;
      white-space: nowrap;
      box-shadow: 0 4px 12px rgba(5, 150, 105, 0.2);
    }
    .tdb-btn:hover {
      background: #047857;
      transform: translateY(-1px);
      box-shadow: 0 6px 18px rgba(5, 150, 105, 0.3);
    }

    /* Badge Jalur Trial Aktif */
    .tg-trial-active-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: #059669;
      color: #ffffff;
      font-size: 0.68rem;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: 9999px;
      position: absolute;
      top: 10px;
      right: 10px;
      z-index: 2;
      box-shadow: 0 2px 6px rgba(5, 150, 105, 0.3);
      letter-spacing: 0.02em;
    }

    /* Kartu Jalur Terkunci (Locked Cards) */
    .tg-card.trial-locked,
    .jcard.trial-locked,
    .pcard.trial-locked {
      opacity: 0.58 !important;
      filter: grayscale(45%) !important;
      position: relative !important;
      cursor: pointer !important;
      border: 1.5px dashed #cbd5e1 !important;
      background: #f8fafc !important;
      transition: all 0.22s ease !important;
    }
    .tg-card.trial-locked:hover,
    .jcard.trial-locked:hover,
    .pcard.trial-locked:hover {
      opacity: 0.88 !important;
      border-color: #059669 !important;
      transform: translateY(-2px) !important;
      box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08) !important;
    }
    .tg-card.trial-locked .tg-status,
    .jcard.trial-locked .go,
    .pcard.trial-locked .go {
      background: #f1f5f9 !important;
      color: #64748b !important;
      font-weight: 700 !important;
    }
    .trial-lock-badge {
      position: absolute;
      top: 10px;
      right: 10px;
      background: #334155;
      color: #ffffff;
      font-size: 0.68rem;
      font-weight: 800;
      padding: 3px 8px;
      border-radius: 6px;
      z-index: 2;
      letter-spacing: 0.02em;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    /* Tombol Banner Terkunci */
    .tb-btn.trial-locked-banner-btn {
      background: #64748b !important;
      color: #f1f5f9 !important;
      cursor: pointer !important;
      border: 1px dashed #cbd5e1 !important;
      box-shadow: none !important;
    }
    .tb-btn.trial-locked-banner-btn:hover {
      background: #475569 !important;
      transform: none !important;
    }

    /* Modal Ajakan Upgrade yang Elegan */
    .trial-modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.65);
      backdrop-filter: blur(4px);
      z-index: 99999;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      animation: tmFadeIn 0.2s ease;
    }
    .trial-modal-box {
      background: #ffffff;
      border-radius: 20px;
      max-width: 480px;
      width: 100%;
      padding: 32px 28px;
      text-align: center;
      box-shadow: 0 20px 45px rgba(0, 0, 0, 0.22);
      animation: tmScaleUp 0.25s ease;
      position: relative;
    }
    .trial-modal-close-x {
      position: absolute;
      top: 16px;
      right: 18px;
      background: transparent;
      border: none;
      font-size: 1.4rem;
      color: #94a3b8;
      cursor: pointer;
      line-height: 1;
    }
    .trial-modal-close-x:hover {
      color: #334155;
    }
    .tmb-icon {
      width: 68px;
      height: 68px;
      border-radius: 50%;
      background: #ecfdf5;
      color: #059669;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2rem;
      margin: 0 auto 18px;
      border: 2px solid #a7f3d0;
    }
    .tmb-title {
      font-size: 1.25rem;
      font-weight: 800;
      color: #0f172a;
      margin-bottom: 10px;
    }
    .tmb-text {
      font-size: 0.92rem;
      color: #475569;
      line-height: 1.6;
      margin-bottom: 24px;
    }
    .tmb-highlight {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 10px 14px;
      margin: 12px 0;
      font-size: 0.88rem;
      color: #065f46;
      font-weight: 700;
    }
    .tmb-actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .tmb-btn-upgrade {
      background: #059669;
      color: #ffffff !important;
      padding: 13px 20px;
      border-radius: 10px;
      font-weight: 700;
      font-size: 0.96rem;
      text-decoration: none;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: background 0.2s, transform 0.15s;
      box-shadow: 0 4px 14px rgba(5, 150, 105, 0.28);
    }
    .tmb-btn-upgrade:hover {
      background: #047857;
      transform: translateY(-1px);
    }
    .tmb-btn-wa {
      background: #f8fafc;
      color: #334155 !important;
      padding: 11px 20px;
      border-radius: 10px;
      font-weight: 600;
      font-size: 0.88rem;
      text-decoration: none;
      border: 1px solid #cbd5e1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: background 0.15s;
    }
    .tmb-btn-wa:hover {
      background: #e2e8f0;
    }
    .tmb-btn-close {
      background: transparent;
      color: #64748b;
      padding: 8px 12px;
      border: none;
      font-size: 0.84rem;
      cursor: pointer;
      font-weight: 600;
    }
    .tmb-btn-close:hover {
      color: #0f172a;
    }

    @keyframes tbSlideDown {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes tmFadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes tmScaleUp {
      from { transform: scale(0.92); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
  `;
  document.head.appendChild(styleEl);

  // 2. Definisi Modul TrialGate
  const TrialGate = {
    // Cek apakah akun adalah paket berbayar resmi
    isPaid: function () {
      const accType = localStorage.getItem("account_type");
      return accType === "paid_subscription" || !!localStorage.getItem("purchased_package_id") || !!localStorage.getItem("purchased_package");
    },

    // Cek apakah user saat ini berstatus siswa Trial Gratis
    isActive: function () {
      if (this.isPaid()) return false;
      return localStorage.getItem("trial_active") === "true";
    },

    // Cek apakah akun memiliki pembatasan jalur (Trial ATAU Paid single track)
    isRestricted: function () {
      return this.isPaid() || this.isActive();
    },

    getCourse: function () {
      if (this.isPaid()) {
        return localStorage.getItem("purchased_track_name") || localStorage.getItem("purchased_package") || "Paket Belajar Siswa";
      }
      return localStorage.getItem("trial_course") || "Kelas Trial Gratis";
    },

    getTrackId: function () {
      if (this.isPaid()) {
        return (localStorage.getItem("purchased_track_id") || localStorage.getItem("purchased_package_id") || "").toLowerCase();
      }
      return (localStorage.getItem("trial_track_id") || "").toLowerCase();
    },

    getTrackIds: function () {
      if (this.isPaid()) {
        try {
          const raw = JSON.parse(localStorage.getItem("purchased_track_ids") || "[]");
          if (Array.isArray(raw) && raw.length) {
            return [...new Set(raw.map((x) => String(x || "").trim().toLowerCase()).filter(Boolean))];
          }
        } catch (_) {}
      }
      const single = this.getTrackId();
      return single ? [single] : [];
    },

    pathKeyToTrackId: function (pathKey, grade) {
      const pk = String(pathKey || "").trim();
      const lower = pk.toLowerCase();
      let g = String(grade || (pk.includes("|") ? pk.split("|")[0] : "") || "").trim().toLowerCase();
      if (g === "smk" || g === "sma" || g === "sma/smk") g = "smak";
      if (!lower || lower === "|semua jalur" || lower.endsWith("|semua jalur") || lower.includes("semua jalur") || lower.includes("all")) {
        if (g === "sd") return "sd_all";
        if (g === "smp") return "smp_all";
        if (g === "smak") return "smk_all";
        return "all_tracks";
      }
      if (lower.includes("basic") || lower === "sd_basic") return "sd_basic";
      if ((g === "sd" || lower.startsWith("sd|")) && (lower.includes("game") || lower.includes("2d"))) return "sd_explore_game";
      if ((g === "sd" || lower.startsWith("sd|")) && (lower.includes("3d") || lower.includes("roblox"))) return "sd_explore_3d";
      if ((g === "sd" || lower.startsWith("sd|")) && lower.includes("web")) return "sd_explore_web";
      if (lower.includes("python") || lower === "smp_python") return "smp_python";
      if ((g === "smp" || lower.startsWith("smp|")) && (lower.includes("ai") || lower.includes("creative"))) return "smp_ai";
      if ((g === "smp" || lower.startsWith("smp|")) && (lower.includes("3d") || lower.includes("game"))) return "smp_gamedev3d";
      if (lower.includes("pemrograman") || lower.includes("algo") || lower === "smk_algo") return "smk_algo";
      if ((g === "smak" || lower.startsWith("smk|")) && lower.includes("web")) return "smk_webdev";
      if (lower.includes("data") || lower === "smk_data" || lower === "smk_data_ai") return "smk_data_ai";
      return "";
    },

    syncFromSubscription: function (subOverview) {
      if (!subOverview || typeof subOverview !== "object") return false;
      const payments = Array.isArray(subOverview.payments) ? subOverview.payments : [];
      const confirmed = payments.filter((p) => p && String(p.status || "").toLowerCase() === "confirmed");
      const sub = subOverview.subscription || {};
      const explicitPaths = Array.isArray(subOverview.allowedPaths) ? subOverview.allowedPaths : [];
      const entries = [];

      explicitPaths.forEach((pk) => {
        const g = String(pk || "").split("|")[0] || "";
        const tid = this.pathKeyToTrackId(pk, g);
        if (tid) entries.push({ tid, grade: g, name: String(pk || "").split("|")[1] || pk });
      });
      confirmed.forEach((p) => {
        const tid = this.pathKeyToTrackId(p.pathKey || p.pathName, p.grade);
        if (tid) entries.push({ tid, grade: p.grade, name: p.pathName || p.pathKey });
      });

      if (!entries.length && sub.active && sub.grade) {
        const tid = this.pathKeyToTrackId("|Semua jalur", sub.grade);
        if (tid) entries.push({ tid, grade: sub.grade, name: "Semua Jalur " + String(sub.grade).toUpperCase() });
      }
      if (!entries.length) return false;

      const trackIds = [...new Set(entries.map((e) => e.tid))];
      const names = [...new Set(entries.map((e) => e.name).filter(Boolean))];
      const normGrades = [...new Set(entries.map((e) => {
        const s = String(e.grade || "").trim().toLowerCase();
        return (s === "smk" || s === "sma" || s === "sma/smk") ? "smak" : s;
      }).filter(Boolean))];

      try {
        localStorage.setItem("account_type", "paid_subscription");
        localStorage.setItem("purchased_track_ids", JSON.stringify(trackIds));
        localStorage.setItem("purchased_track_id", trackIds[0]);
        if (names.length) {
          localStorage.setItem("purchased_track_name", names.join(", "));
          localStorage.setItem("purchased_package", names.join(", "));
        }
        if (normGrades.length) {
          localStorage.setItem("purchased_package_grade", normGrades[0]);
          const uname = localStorage.getItem("username");
          if (uname) localStorage.setItem("allowedGrades_" + uname, JSON.stringify(normGrades));
        }
        localStorage.removeItem("trial_grade");
        localStorage.removeItem("trial_track_id");
        localStorage.removeItem("trial_course");
      } catch (_) {}
      return true;
    },

    getGrade: function () {
      let g = "";
      if (this.isPaid()) {
        g = localStorage.getItem("purchased_package_grade") || "";
      } else {
        g = localStorage.getItem("trial_grade") || "";
      }
      g = String(g).trim().toLowerCase();
      if (g === "smk" || g === "sma" || g === "sma/smk") return "smak";
      return g;
    },

    // Evaluasi apakah jalur / tahap tertentu boleh diakses siswa
    isPathAllowed: function (grade, pathOrTahapId) {
      if (!this.isRestricted()) return true; // Akun tanpa restriksi

      let currentGrade = String(grade || "").toLowerCase();
      if (currentGrade === "smk") currentGrade = "smak";

      const myGrade = this.getGrade();
      const myTracks = this.getTrackIds();

      // Jika jenjang berbeda dari jenjang yang didaftarkan / dibeli -> Terkunci
      if (currentGrade && myGrade && currentGrade !== myGrade) {
        return false;
      }

      if (!myTracks.length) return true;

      // Jika paket All-in-One (seluruh jalur pada jenjang terbuka)
      if (myTracks.some((t) => ["all_sd", "sd_all", "all_smp", "smp_all", "all_smak", "smk_all", "all_tracks"].includes(t))) {
        return true;
      }

      const pId = String(pathOrTahapId || "").toLowerCase();

      return myTracks.some((myTrack) => {
        // 🎒 Jenjang SD
        if (myTrack === "sd_basic") {
          return pId === "basic" || ["p1", "p2", "p3", "p4", "p5"].includes(pId);
        }
        if (myTrack === "sd_explore_game") {
          return pId === "g1" || pId.startsWith("g1-") || pId === "explore" || ["p6", "p7"].includes(pId);
        }
        if (myTrack === "sd_explore_3d") {
          return pId === "g2" || pId.startsWith("g2-") || pId === "explore" || pId === "p8";
        }
        if (myTrack === "sd_explore_web") {
          return pId === "g3" || pId.startsWith("g3-") || pId === "explore" || pId === "p9";
        }

        // 🎮 Jenjang SMP
        if (myTrack === "smp_python") {
          return pId === "python" || pId.startsWith("py");
        }
        if (myTrack === "smp_ai") {
          return pId === "ai" || pId.startsWith("ai");
        }
        if (myTrack === "smp_gamedev3d") {
          return pId === "d3" || pId.startsWith("d");
        }

        // 💻 Jenjang SMA / SMK
        if (myTrack === "smk_algo") {
          return pId === "pl" || pId.startsWith("pl");
        }
        if (myTrack === "smk_web" || myTrack === "smk_webdev") {
          return pId === "wb" || pId.startsWith("wb");
        }
        if (myTrack === "smk_data" || myTrack === "smk_data_ai") {
          return pId === "da" || pId.startsWith("da");
        }
        return false;
      });
    },

    // Tampilkan Popup Modal Ajakan Upgrade / Buka Jalur
    showLockModal: function (lockedName) {
      const existing = document.querySelector(".trial-modal-overlay");
      if (existing) existing.remove();

      const currentCourse = this.getCourse();
      const isPaidUser = this.isPaid();
      const modal = document.createElement("div");
      modal.className = "trial-modal-overlay";
      modal.innerHTML = `
        <div class="trial-modal-box">
          <button type="button" class="trial-modal-close-x" id="btnTrialX" title="Tutup">×</button>
          <div class="tmb-icon">🔒</div>
          <h3 class="tmb-title">${isPaidUser ? 'Jalur di Luar Paket Langganan' : 'Jalur Belajar Terkunci'}</h3>
          <p class="tmb-text">
            Saat ini kamu terdaftar pada paket:
          </p>
          <div class="tmb-highlight">
            ⭐ ${currentCourse}
          </div>
          <p class="tmb-text" style="font-size: 0.88rem; margin-top: 6px;">
            Jalur <strong>${lockedName || "ini"}</strong> dapat kamu buka dengan menambahkan paket belajar atau beralih ke paket All-in-One Dieng Cyber.
          </p>
          <div class="tmb-actions">
            <a href="/users/checkout.html" class="tmb-btn-upgrade">
              <span>Buka Jalur Ini Sekarang</span>
              <span>→</span>
            </a>
            <a href="javascript:void(0)" class="tmb-btn-wa" id="btnTrialWaNotice">
              <span>💬 Hubungi Admin via WhatsApp</span>
            </a>
            <button type="button" class="tmb-btn-close" id="btnTrialClose">Kembali Belajar di Jalur Pilihan</button>
          </div>
        </div>
      `;

      const closeModal = () => modal.remove();
      modal.querySelector("#btnTrialX").addEventListener("click", closeModal);
      modal.querySelector("#btnTrialClose").addEventListener("click", closeModal);
      const waBtn = modal.querySelector("#btnTrialWaNotice");
      if (waBtn) {
        waBtn.addEventListener("click", () => {
          closeModal();
          if (typeof window.dcShowWaNotice === "function") {
            window.dcShowWaNotice();
          } else {
            const toast = document.createElement("div");
            toast.style.cssText = "position:fixed;bottom:24px;right:24px;z-index:10050;max-width:340px;background:#0f172a;color:#f8fafc;padding:14px 18px;border-radius:14px;box-shadow:0 16px 36px rgba(15,23,42,0.28);display:flex;align-items:flex-start;gap:12px;font-family:inherit;font-size:0.86rem;line-height:1.45;border:1px solid rgba(255,255,255,0.12);";
            toast.innerHTML = '<span style="font-size:1.2rem;flex-shrink:0;">💬</span><div style="flex:1;"><strong style="display:block;margin-bottom:2px;color:#34d399;">Layanan WhatsApp Resmi</strong><span>Sedang dipersiapkan. Anda dapat melanjutkan pilihan paket langsung melalui halaman Checkout.</span></div><button type="button" style="background:none;border:none;color:#94a3b8;font-size:1.1rem;cursor:pointer;line-height:1;" aria-label="Tutup">&times;</button>';
            toast.querySelector("button").addEventListener("click", () => toast.remove());
            document.body.appendChild(toast);
            setTimeout(() => toast.remove(), 4500);
          }
        });
      }
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
      });

      document.body.appendChild(modal);
    },

    // Terapkan pembatasan & kuncian pada halaman Dashboard
    applyDashboardLocks: function (currentGrade) {
      const gradeArea = document.getElementById("tahapArea");
      if (!gradeArea) return;

      // Jika akun merupakan pembeli paket resmi yang menunggu pembayaran / verifikasi
      if (localStorage.getItem("account_type") === "paid_subscription" && localStorage.getItem("payment_pending") === "true") {
        if (localStorage.getItem("dc_pending_checkout_order") && !window.location.pathname.includes("checkout.html")) {
          window.location.replace("/users/checkout.html");
          return;
        }
        let subBanner = document.getElementById("subPendingBanner");
        if (!subBanner) {
          subBanner = document.createElement("div");
          subBanner.id = "subPendingBanner";
          subBanner.className = "trial-dashboard-banner";
          subBanner.style.background = "linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%)";
          subBanner.style.borderColor = "#93c5fd";
          const pkgName = localStorage.getItem("purchased_package") || "Paket Belajar Siswa";
          const invCode = localStorage.getItem("pending_invoice_code") || "";
          subBanner.innerHTML = `
            <div class="tdb-left">
              <div class="tdb-icon" style="background: #dbeafe; color: #1d4ed8;">💳</div>
              <div>
                <div class="tdb-title" style="color: #1e3a8a;">⭐ Pendaftaran Paket Belajar: <b>${pkgName}</b></div>
                <div class="tdb-desc" style="color: #3b82f6;">Status: <strong>Menunggu Pembayaran (Batas Waktu: 24 Jam)</strong> ${invCode ? '• Invoice: <b>' + invCode + '</b>' : ''}. Selesaikan pembayaran agar akun aktif otomatis.</div>
              </div>
            </div>
            <div class="tdb-right">
              <a href="/users/checkout.html" class="tdb-btn" style="background: #2563eb; color: #ffffff;">Lihat Tagihan & Cek Status 📄</a>
            </div>
          `;
          gradeArea.parentNode.insertBefore(subBanner, gradeArea);
        }
        return; // Jangan kunci modul atau anggap sebagai akun trial
      }

      // Tampilkan Banner Paket Aktif untuk Siswa Berbayar Lunas
      if (this.isPaid() && localStorage.getItem("payment_pending") !== "true") {
        let activeBanner = document.getElementById("paidActiveBanner");
        if (!activeBanner) {
          activeBanner = document.createElement("div");
          activeBanner.id = "paidActiveBanner";
          activeBanner.className = "trial-dashboard-banner";
          activeBanner.style.background = "linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)";
          activeBanner.style.borderColor = "#86efac";
          activeBanner.innerHTML = `
            <div class="tdb-left">
              <div class="tdb-icon" style="background: #dcfce7; color: #16a34a;">🌟</div>
              <div>
                <div class="tdb-title" style="color: #14532d;">⭐ Paket Belajar Aktif: <b>${this.getCourse()}</b></div>
                <div class="tdb-desc" style="color: #166534;">Selamat belajar! Kamu memiliki akses penuh ke seluruh modul pada jalur pilihanmu.</div>
              </div>
            </div>
            <div class="tdb-right">
              <a href="/users/checkout.html" class="tdb-btn" style="background: #16a34a; color: #ffffff;">Tambah Jalur Belajar 🚀</a>
            </div>
          `;
          gradeArea.parentNode.insertBefore(activeBanner, gradeArea);
        }
      }

      // Tampilkan Banner Trial untuk Siswa Akun Trial
      if (this.isActive()) {
        let banner = document.getElementById("trialDashboardBanner");
        if (!banner) {
          banner = document.createElement("div");
          banner.id = "trialDashboardBanner";
          banner.className = "trial-dashboard-banner";
          banner.innerHTML = `
            <div class="tdb-left">
              <div class="tdb-icon">🎓</div>
              <div>
                <div class="tdb-title">⭐ Akun Kelas Trial Gratis: <b>${this.getCourse()}</b></div>
                <div class="tdb-desc">Kamu memiliki akses penuh ke 1 jalur belajar ini. Jalur lainnya terkunci selama masa trial.</div>
              </div>
            </div>
            <div class="tdb-right">
              <a href="/#paket" class="tdb-btn">Buka Semua Jalur Belajar 🚀</a>
            </div>
          `;
          gradeArea.parentNode.insertBefore(banner, gradeArea);
        }
      }

      if (!this.isRestricted()) return;

      // Periksa semua kartu jalur di dalam tahapArea
      const cards = gradeArea.querySelectorAll(".tg-card, .jcard, .pcard");
      cards.forEach((card) => {
        let pathId = "";
        const href = card.getAttribute("href") || "";
        const matchP = href.match(/[?&]p=([^&]+)/);
        if (matchP) pathId = matchP[1];
        if (!pathId && card.dataset.p) pathId = card.dataset.p;

        const isAllowed = this.isPathAllowed(currentGrade, pathId);
        const cardTitle = card.querySelector("h3") ? card.querySelector("h3").textContent : "Jalur ini";

        if (isAllowed) {
          if (!card.querySelector(".tg-trial-active-badge")) {
            const badge = document.createElement("span");
            badge.className = "tg-trial-active-badge";
            badge.innerHTML = '<i class="fa-solid fa-star" aria-hidden="true"></i> Jalur Pilihanmu';
            card.style.position = "relative";
            card.appendChild(badge);
          }
        } else {
          // Kunci kartu
          card.classList.add("trial-locked");
          if (!card.querySelector(".trial-lock-badge")) {
            const lockBadge = document.createElement("span");
            lockBadge.className = "trial-lock-badge";
            lockBadge.innerHTML = "🔒 Terkunci";
            card.appendChild(lockBadge);
          }

          // Override interaksi klik untuk menampilkan modal upgrade
          card.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            TrialGate.showLockModal(cardTitle);
          }, true);
        }
      });

      // Periksa tombol banner tahap (misal: "Mulai Petualangan →")
      const bannerBtns = gradeArea.querySelectorAll(".tb-btn");
      bannerBtns.forEach((btn) => {
        const href = btn.getAttribute("href") || "";
        const matchT = href.match(/[?&]t=([^&]+)/);
        const tahapId = matchT ? matchT[1] : "";

        if (tahapId) {
          const isAllowed = this.isPathAllowed(currentGrade, tahapId);
          if (!isAllowed) {
            btn.classList.add("trial-locked-banner-btn");
            btn.innerHTML = "🔒 Terkunci";
            btn.addEventListener("click", (e) => {
              e.preventDefault();
              e.stopPropagation();
              TrialGate.showLockModal("Tahap Belajar Ini");
            }, true);
          }
        }
      });
    },

    // Guard untuk halaman belajar (SD/belajar.html, SMP/belajar-smp.html, SMK/belajar-smk.html)
    guardStudyPage: function (pageGrade) {
      if (!this.isRestricted()) return;

      let normalizedPageGrade = String(pageGrade || "").toLowerCase();
      if (normalizedPageGrade === "smk") normalizedPageGrade = "smak";

      const myGrade = this.getGrade();
      const myTrack = this.getTrackId();
      const params = new URLSearchParams(window.location.search);
      const pathParam = params.get("p") || "";
      const tahapParam = params.get("t") || "";
      const queryId = pathParam || tahapParam;

      // 1. Cek kesesuaian jenjang
      if (myGrade && normalizedPageGrade !== myGrade) {
        this.renderBlockedScreen(`Jenjang Belajar Tidak Sesuai`, `Paket belajar Anda terdaftar untuk <strong>Jenjang ${myGrade.toUpperCase()}</strong>.`);
        return false;
      }

      // 2. Jika ada query path / tahap, evaluasi izin aksesnya
      if (queryId) {
        // Khusus Tahap 2 Explore SD
        if (normalizedPageGrade === "sd" && queryId === "explore" && ["sd_explore_game", "sd_explore_3d", "sd_explore_web"].includes(myTrack)) {
          // Arahkan otomatis ke jalur peminatannya agar langsung belajar
          const targetP = myTrack === "sd_explore_game" ? "g1" : myTrack === "sd_explore_3d" ? "g2" : "g3";
          window.location.replace(`/belajar.html?p=${targetP}`);
          return false;
        }

        const isAllowed = this.isPathAllowed(normalizedPageGrade, queryId);
        if (!isAllowed) {
          this.renderBlockedScreen(`Jalur Belajar di Luar Paket`, `Materi ini berada di luar paket belajar aktif Anda: <br><strong style="color: #059669; font-size: 1rem;">${this.getCourse()}</strong>`);
          return false;
        }
      } else {
        // 3. Jika membuka halaman belajar tanpa parameter query (misal langsung /belajar.html)
        if (normalizedPageGrade === "sd") {
          if (myTrack === "sd_explore_game") {
            window.location.replace("/belajar.html?p=g1");
            return false;
          } else if (myTrack === "sd_explore_3d") {
            window.location.replace("/belajar.html?p=g2");
            return false;
          } else if (myTrack === "sd_explore_web") {
            window.location.replace("/belajar.html?p=g3");
            return false;
          }
        } else if (normalizedPageGrade === "smp") {
          if (myTrack === "smp_python") {
            window.location.replace("/belajar-smp.html?t=python");
            return false;
          } else if (myTrack === "smp_ai") {
            window.location.replace("/belajar-smp.html?t=ai");
            return false;
          } else if (myTrack === "smp_gamedev3d") {
            window.location.replace("/belajar-smp.html?t=d3");
            return false;
          }
        } else if (normalizedPageGrade === "smak") {
          if (myTrack === "smk_algo") {
            window.location.replace("/belajar-smk.html?t=pl");
            return false;
          } else if (myTrack === "smk_web" || myTrack === "smk_webdev") {
            window.location.replace("/belajar-smk.html?t=wb");
            return false;
          } else if (myTrack === "smk_data" || myTrack === "smk_data_ai") {
            window.location.replace("/belajar-smk.html?t=da");
            return false;
          }
        }
      }
      return true;
    },

    // Render layar penolakan akses (Blocking Screen)
    renderBlockedScreen: function (title, reasonHtml) {
      document.body.innerHTML = `
        <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #f8fafc; font-family: sans-serif; padding: 24px;">
          <div style="background: #ffffff; border-radius: 18px; max-width: 480px; width: 100%; padding: 36px 28px; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,0.08); border: 1px solid #e2e8f0;">
            <div style="font-size: 3rem; margin-bottom: 14px;">🔒</div>
            <h2 style="font-size: 1.35rem; color: #0f172a; margin-bottom: 10px; font-weight: 800;">${title}</h2>
            <p style="font-size: 0.92rem; color: #64748b; line-height: 1.6; margin-bottom: 22px;">
              ${reasonHtml}
            </p>
            <div style="display: flex; flex-direction: column; gap: 10px;">
              <a href="/dashboard.html" style="background: #059669; color: #ffffff; padding: 12px 20px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 0.92rem;">
                ← Kembali ke Ruang Belajar Saya
              </a>
              <a href="/users/checkout.html" style="background: #f1f5f9; color: #334155; padding: 12px 20px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 0.92rem;">
                Buka Paket Belajar Lainnya
              </a>
            </div>
          </div>
        </div>
      `;
    }
  };

  window.TrialGate = TrialGate;
})();
