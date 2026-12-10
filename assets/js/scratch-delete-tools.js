(function () {
  "use strict";

  const CORE_CATS = new Set([
    "motion", "looks", "sound", "events", "control",
    "sensing", "operators", "variables", "myblocks"
  ]);

  const undoHistory = [];
  let selectedStackElem = null;
  let ctxMenu = null;

  function injectStyles() {
    if (document.getElementById("scratch-delete-tools-style")) return;
    const st = document.createElement("style");
    st.id = "scratch-delete-tools-style";
    st.textContent = `
      .workspace-delete-controls {
        position: absolute;
        right: 14px;
        bottom: 132px;
        z-index: 5001;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .ws-tool-btn {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        border: 1px solid #cbd5e1;
        background: rgba(255, 255, 255, 0.94);
        color: #334155;
        font-size: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.12);
        transition: transform 0.14s ease, background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
      }
      .ws-tool-btn:hover:not(:disabled) {
        background: #f8fafc;
        transform: translateY(-1px);
      }
      .ws-tool-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .ws-tool-btn.ws-trash-btn:hover {
        background: #fef2f2;
        color: #dc2626;
        border-color: #fca5a5;
      }
      .ws-tool-btn.ws-trash-btn.drag-over {
        background: #ef4444;
        color: #ffffff;
        border-color: #b91c1c;
        transform: scale(1.18);
        box-shadow: 0 6px 18px rgba(239, 68, 68, 0.4);
      }
      .block-stack-container.ws-selected-stack {
        filter: drop-shadow(0 0 6px rgba(76, 151, 255, 0.75));
      }
      .scratch-ctx-menu {
        position: fixed;
        z-index: 9999;
        min-width: 195px;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        padding: 5px;
        box-shadow: 0 10px 28px rgba(15, 23, 42, 0.18);
        font-family: "Plus Jakarta Sans", "Segoe UI", sans-serif;
      }
      .scratch-ctx-item {
        width: 100%;
        border: none;
        background: transparent;
        text-align: left;
        padding: 8px 11px;
        border-radius: 7px;
        font-size: 13px;
        font-weight: 600;
        color: #1e293b;
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
      }
      .scratch-ctx-item:hover {
        background: #f1f5f9;
      }
      .scratch-ctx-item.danger {
        color: #dc2626;
      }
      .scratch-ctx-item.danger:hover {
        background: #fef2f2;
      }
      .cat-item {
        position: relative;
      }
      .ext-remove-x {
        position: absolute;
        top: 2px;
        right: 2px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        border: none;
        background: #ef4444;
        color: #ffffff;
        font-size: 11px;
        font-weight: 700;
        line-height: 1;
        display: none;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        z-index: 4;
      }
      .cat-item:hover .ext-remove-x,
      .cat-item.active .ext-remove-x {
        display: flex;
      }
    `;
    document.head.appendChild(st);
  }

  function saveUndoSnapshot() {
    try {
      if (typeof window.serializeProject !== "function") return;
      const snap = window.serializeProject();
      const json = JSON.stringify(snap);
      if (undoHistory.length && undoHistory[undoHistory.length - 1] === json) return;
      undoHistory.push(json);
      if (undoHistory.length > 25) undoHistory.shift();
      updateUndoBtn();
    } catch (_) {}
  }

  function performUndo() {
    if (!undoHistory.length || typeof window.deserializeProject !== "function") return;
    try {
      const json = undoHistory.pop();
      const snap = JSON.parse(json);
      window.deserializeProject(snap);
      selectedStackElem = null;
      updateUndoBtn();
      if (typeof window.showScratchToast === "function") {
        window.showScratchToast("Perubahan dibatalkan (Undo).", "↶");
      }
    } catch (e) {
      console.warn("Undo gagal:", e);
    }
  }

  function updateUndoBtn() {
    const btn = document.getElementById("workspace-undo-btn");
    if (btn) btn.disabled = undoHistory.length === 0;
  }

  function findStackForContainer(container) {
    if (!container || typeof state === "undefined" || !Array.isArray(state.stacks)) return null;
    return state.stacks.find((s) => s && s.containerElem === container) || null;
  }

  function removeStackElement(container) {
    if (!container) return;
    saveUndoSnapshot();
    const stack = findStackForContainer(container);
    if (stack && typeof deleteWorkspaceStack === "function") {
      deleteWorkspaceStack(stack);
    } else {
      if (stack && typeof state !== "undefined" && Array.isArray(state.stacks)) {
        const idx = state.stacks.indexOf(stack);
        if (idx >= 0) state.stacks.splice(idx, 1);
      }
      container.remove();
    }
    if (selectedStackElem === container) selectedStackElem = null;
    if (typeof window.showScratchToast === "function") {
      window.showScratchToast("Blok dihapus! Klik Undo jika salah hapus.", "🗑️");
    }
  }

  function removeSingleBlockFromStack(blockElem) {
    const container = blockElem && blockElem.closest(".block-stack-container");
    if (!container) return;
    const stack = findStackForContainer(container);
    if (!stack) {
      removeStackElement(container);
      return;
    }

    // Cek apakah blok berada di dalam rongga C-block
    const slot = blockElem.parentElement && blockElem.parentElement.classList.contains("control-slot")
      ? blockElem.parentElement
      : null;

    if (slot) {
      const parentCBlock = slot.closest(".scratch-block");
      const allSlots = parentCBlock ? Array.from(parentCBlock.querySelectorAll(":scope > .control-slot")) : [];
      const branchIdx = allSlots.indexOf(slot);
      const childIdx = Array.from(slot.children).indexOf(blockElem);

      const findInBlocks = (list) => {
        for (let i = 0; i < list.length; i++) {
          const b = list[i];
          if (b && b.element === parentCBlock) return b;
          if (b && Array.isArray(b.branches)) {
            for (const br of b.branches) {
              const found = findInBlocks(br);
              if (found) return found;
            }
          }
        }
        return null;
      };

      const cObj = findInBlocks(stack.blocks);
      if (cObj && branchIdx >= 0 && childIdx >= 0 && cObj.branches[branchIdx]) {
        saveUndoSnapshot();
        cObj.branches[branchIdx].splice(childIdx, 1);
        blockElem.remove();
        if (typeof updateControlBlockLayout === "function") {
          updateControlBlockLayout(parentCBlock);
        }
        if (typeof window.showScratchToast === "function") {
          window.showScratchToast("Blok di dalam perulangan dihapus.", "🗑️");
        }
        return;
      }
    }

    // Jika hanya 1 blok di stack atau blok paling atas, hapus seluruh stack
    const topBlocks = Array.from(container.children).filter((el) => el.classList.contains("scratch-block"));
    const topIdx = topBlocks.indexOf(blockElem);
    if (topBlocks.length <= 1 || topIdx <= 0) {
      removeStackElement(container);
      return;
    }

    // Hapus satu blok dari stack utama
    saveUndoSnapshot();
    const bIdx = stack.blocks.findIndex((b) => b && b.element === blockElem);
    if (bIdx >= 0) stack.blocks.splice(bIdx, 1);
    blockElem.remove();
    if (typeof window.showScratchToast === "function") {
      window.showScratchToast("Blok dihapus!", "🗑️");
    }
  }

  function closeCtxMenu() {
    if (ctxMenu) {
      ctxMenu.remove();
      ctxMenu = null;
    }
  }

  function openBlockCtxMenu(x, y, blockElem) {
    closeCtxMenu();
    const container = blockElem && blockElem.closest(".block-stack-container");
    if (!container) return;

    ctxMenu = document.createElement("div");
    ctxMenu.className = "scratch-ctx-menu";
    ctxMenu.innerHTML = `
      <button type="button" class="scratch-ctx-item danger" data-act="del-block">
        <i class="fa-solid fa-trash-can"></i> Hapus Blok Ini
      </button>
      <button type="button" class="scratch-ctx-item danger" data-act="del-stack">
        <i class="fa-solid fa-layer-group"></i> Hapus Susunan Blok
      </button>
      ${undoHistory.length ? `
      <button type="button" class="scratch-ctx-item" data-act="undo">
        <i class="fa-solid fa-rotate-left"></i> Urungkan (Undo)
      </button>` : ""}
    `;
    document.body.appendChild(ctxMenu);

    const rect = ctxMenu.getBoundingClientRect();
    ctxMenu.style.left = Math.min(x, window.innerWidth - rect.width - 10) + "px";
    ctxMenu.style.top = Math.min(y, window.innerHeight - rect.height - 10) + "px";

    ctxMenu.addEventListener("click", (ev) => {
      const act = ev.target.closest("[data-act]")?.dataset.act;
      closeCtxMenu();
      if (act === "del-block") removeSingleBlockFromStack(blockElem);
      else if (act === "del-stack") removeStackElement(container);
      else if (act === "undo") performUndo();
    });
  }

  function removeExtension(extId) {
    if (typeof state === "undefined" || !Array.isArray(state.activeExtensions)) return;
    const idx = state.activeExtensions.indexOf(extId);
    if (idx >= 0) state.activeExtensions.splice(idx, 1);
    const catItem = document.querySelector(`.sidebar-categories .cat-item[data-cat="${CSS.escape(extId)}"]`);
    if (catItem) catItem.remove();
    const firstCat = document.querySelector('.sidebar-categories .cat-item[data-cat="motion"]');
    if (firstCat) firstCat.click();
    if (typeof window.showScratchToast === "function") {
      window.showScratchToast("Ekstensi dihapus dari area kerja.", "🗑️");
    }
  }

  function enhanceExtensionSidebar() {
    const sidebar = document.querySelector(".sidebar-categories");
    if (!sidebar) return;
    const attachX = () => {
      sidebar.querySelectorAll(".cat-item[data-cat]").forEach((el) => {
        const cat = el.dataset.cat;
        if (!cat || CORE_CATS.has(cat) || el.querySelector(".ext-remove-x")) return;
        const xBtn = document.createElement("button");
        xBtn.type = "button";
        xBtn.className = "ext-remove-x";
        xBtn.title = "Hapus Ekstensi ini";
        xBtn.textContent = "×";
        xBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          removeExtension(cat);
        });
        el.appendChild(xBtn);
      });
    };
    attachX();
    new MutationObserver(attachX).observe(sidebar, { childList: true });
  }

  function init() {
    injectStyles();
    const scriptArea = document.getElementById("script-area");
    if (!scriptArea) return;

    // Tambah tombol Undo & Tong Sampah di atas kontrol zoom
    if (!document.getElementById("workspace-delete-controls")) {
      const box = document.createElement("div");
      box.id = "workspace-delete-controls";
      box.className = "workspace-delete-controls";
      box.innerHTML = `
        <button id="workspace-undo-btn" class="ws-tool-btn" type="button" title="Urungkan (Undo)" disabled>
          <i class="fa-solid fa-rotate-left"></i>
        </button>
        <button id="workspace-trash-btn" class="ws-tool-btn ws-trash-btn" type="button" title="Hapus Blok Terpilih / Seret Blok ke Sini">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      `;
      scriptArea.appendChild(box);

      document.getElementById("workspace-undo-btn").addEventListener("click", performUndo);
      document.getElementById("workspace-trash-btn").addEventListener("click", () => {
        if (selectedStackElem && document.body.contains(selectedStackElem)) {
          removeStackElement(selectedStackElem);
        } else if (typeof window.showScratchToast === "function") {
          window.showScratchToast("Klik blok lalu tekan Delete, seret ke sini, atau klik kanan blok.", "💡");
        }
      });
    }

    // Simpan snapshot sebelum pointerdown pada palette / stack baru
    const paletteScroll = document.getElementById("palette-scroll");
    if (paletteScroll) {
      paletteScroll.addEventListener("pointerdown", (e) => {
        if (e.target.closest(".scratch-block")) saveUndoSnapshot();
      }, true);
    }

    // Pilih stack saat diklik & dukung drag ke tombol tong sampah
    let draggingContainer = null;
    scriptArea.addEventListener("pointerdown", (e) => {
      const container = e.target.closest(".block-stack-container");
      if (selectedStackElem && selectedStackElem !== container) {
        selectedStackElem.classList.remove("ws-selected-stack");
      }
      if (container) {
        selectedStackElem = container;
        container.classList.add("ws-selected-stack");
        draggingContainer = container;
      } else {
        selectedStackElem = null;
      }
    }, true);

    document.addEventListener("pointermove", (e) => {
      if (!draggingContainer) return;
      const trashBtn = document.getElementById("workspace-trash-btn");
      if (!trashBtn) return;
      const r = trashBtn.getBoundingClientRect();
      const over = e.clientX >= r.left - 16 && e.clientX <= r.right + 16 &&
                   e.clientY >= r.top - 16 && e.clientY <= r.bottom + 16;
      trashBtn.classList.toggle("drag-over", over);
    }, true);

    document.addEventListener("pointerup", (e) => {
      if (!draggingContainer) return;
      const container = draggingContainer;
      draggingContainer = null;
      const trashBtn = document.getElementById("workspace-trash-btn");
      if (!trashBtn) return;
      const r = trashBtn.getBoundingClientRect();
      const over = e.clientX >= r.left - 16 && e.clientX <= r.right + 16 &&
                   e.clientY >= r.top - 16 && e.clientY <= r.bottom + 16;
      trashBtn.classList.remove("drag-over");
      if (over && document.body.contains(container)) {
        setTimeout(() => {
          if (document.body.contains(container)) removeStackElement(container);
        }, 10);
      }
    }, true);

    // Klik kanan blok untuk menu Hapus
    scriptArea.addEventListener("contextmenu", (e) => {
      const blk = e.target.closest(".block-stack-container .scratch-block");
      if (!blk) return;
      e.preventDefault();
      openBlockCtxMenu(e.clientX, e.clientY, blk);
    });

    // Tutup menu klik kanan saat klik di mana saja
    document.addEventListener("click", (e) => {
      if (ctxMenu && !ctxMenu.contains(e.target)) closeCtxMenu();
    });

    // Tombol Delete / Backspace menghapus stack terpilih
    document.addEventListener("keydown", (e) => {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.isContentEditable)) return;
      if ((e.key === "Delete" || e.key === "Backspace") && selectedStackElem && document.body.contains(selectedStackElem)) {
        e.preventDefault();
        removeStackElement(selectedStackElem);
      }
    });

    enhanceExtensionSidebar();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
