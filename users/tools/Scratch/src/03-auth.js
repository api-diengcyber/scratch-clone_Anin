// ============================================================
// AUTHENTICATION
// ============================================================

const loginOverlay =
  document.getElementById("login-overlay");

const loginForm =
  document.getElementById("login-form");

const loginError =
  document.getElementById("login-error");

const userBadge =
  document.getElementById("user-badge");

const userDisplayName =
  document.getElementById("user-display-name");

// Lokasi dashboard dari tools/Scratch/. Ubah di sini kalau letak dashboard.html berbeda.
const DASHBOARD_URL = "../../dashboard/dashboard.html";

const logoutBtn =
  document.getElementById("logout-btn");


function checkAuth() {

  // Sesi dibuat oleh halaman login (../index.html)
  const isLoggedIn =
    localStorage.getItem("isLoggedIn") === "true";

  const savedUser =
    localStorage.getItem("username") ||
    localStorage.getItem("scratch_user");

  const guestNavActions = document.getElementById("guest-nav-actions");

  if (!isLoggedIn || !savedUser) {
    // Mode Bebas / Free Lab: Siapa saja boleh masuk dan berkreasi tanpa wajib login
    state.currentUser = "Tamu";

    if (userDisplayName) {
      userDisplayName.innerText = "Tamu";
    }

    if (userBadge) {
      userBadge.style.display = "none";
    }

    if (guestNavActions) {
      guestNavActions.style.display = "flex";
    }

    if (loginOverlay) {
      loginOverlay.classList.add("hidden");
    }
    return;
  }

  state.currentUser = savedUser;

  if (userDisplayName) {
    userDisplayName.innerText = savedUser;
  }

  if (userBadge) {
    userBadge.style.display = "flex";
  }

  if (guestNavActions) {
    guestNavActions.style.display = "none";
  }

  if (loginOverlay) {
    loginOverlay.classList.add("hidden");
  }
}


if (loginForm) {

  loginForm.addEventListener(
    "submit",
    (e) => {

      e.preventDefault();

      const username =
        document.getElementById("username");

      const password =
        document.getElementById("password");

      const usernameInput =
        username
          ? username.value.trim()
          : "";

      const passwordInput =
        password
          ? password.value.trim()
          : "";

      if (
        !usernameInput ||
        !passwordInput
      ) {

        if (loginError) {
          loginError.style.display =
            "block";
        }

        return;
      }

      localStorage.setItem(
        "scratch_user",
        usernameInput
      );

      state.currentUser =
        usernameInput;

      if (userDisplayName) {
        userDisplayName.innerText =
          usernameInput;
      }

      if (userBadge) {
        userBadge.style.display =
          "flex";
      }

      if (loginError) {
        loginError.style.display =
          "none";
      }

      if (loginOverlay) {
        loginOverlay.classList.add("hidden");
      }

      loginForm.reset();
    }
  );
}
if (logoutBtn) {

  const qs = new URLSearchParams(window.location.search);
  const isGuest = !localStorage.getItem("isLoggedIn") || localStorage.getItem("isLoggedIn") !== "true";

  if (qs.get("project")) logoutBtn.textContent = "← Project Akhir";
  else if (qs.get("task") || qs.get("dari")) logoutBtn.textContent = "← Jalur Belajar";
  else if (isGuest) logoutBtn.textContent = "← Galeri Karya";

  logoutBtn.addEventListener(
    "click",
    async () => {
      // Kembali ke dashboard atau galeri, sesi login tetap dipertahankan
      const pj = qs.get("task") || qs.get("project") || qs.get("dari");
      if (pj && typeof state !== "undefined" && state.stacks.some(s => s && s.blocks && s.blocks.length)) {
        const ok = await scratchDialogConfirm(
          "Blok yang kamu susun belum tersimpan dan akan hilang kalau kamu kembali.\n\nSudah ambil foto atau screenshot hasilmu?",
          "Keluar dari Studio?",
          "Ya, Kembali",
          "Tetap di Sini"
        );
        if (!ok) return;
      }
      if (pj && typeof LP !== "undefined" && LP.find(pj)) {
        window.location.href = "/SD/belajar.html?task=" + pj;
      } else if (isGuest) {
        window.location.href = "/galeri-scratch.html";
      } else {
        window.location.href = DASHBOARD_URL;
      }
    }
  );
}

