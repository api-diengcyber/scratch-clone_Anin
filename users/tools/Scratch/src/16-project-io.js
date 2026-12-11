// ============================================================
// FITUR PROYEK: EXPORT (SAVE) & IMPORT (LOAD), UI ALA SCRATCH 3.0
// ============================================================

(function initProjectIO() {

  // ---------- TOAST NOTIFIKASI ALA SCRATCH ----------
  function showScratchToast(msg, icon = "✅") {
    let toast = document.getElementById("scratch-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "scratch-toast";
      toast.className = "scratch-toast";
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<span class="toast-icon">${icon}</span> <span class="toast-msg">${msg}</span>`;
    toast.classList.remove("show");
    void toast.offsetWidth; // trigger reflow
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.remove("show");
    }, 3200);
  }
  window.showScratchToast = showScratchToast;

  function audioBufferToWavDataUrl(buffer) {
    if (!buffer) return "";
    try {
      const numCh = Math.min(2, buffer.numberOfChannels || 1);
      const sr = buffer.sampleRate || 44100;
      const len = buffer.length;
      const dataSize = len * numCh * 2;
      const ab = new ArrayBuffer(44 + dataSize);
      const view = new DataView(ab);
      const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
      writeStr(0, "RIFF");
      view.setUint32(4, 36 + dataSize, true);
      writeStr(8, "WAVE");
      writeStr(12, "fmt ");
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, numCh, true);
      view.setUint32(24, sr, true);
      view.setUint32(28, sr * numCh * 2, true);
      view.setUint16(32, numCh * 2, true);
      view.setUint16(34, 16, true);
      writeStr(36, "data");
      view.setUint32(40, dataSize, true);
      let off = 44;
      for (let i = 0; i < len; i++) {
        for (let ch = 0; ch < numCh; ch++) {
          const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i] || 0));
          view.setInt16(off, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
          off += 2;
        }
      }
      const bytes = new Uint8Array(ab);
      let bin = "";
      for (let i = 0; i < bytes.length; i += 8192) {
        bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
      }
      return "data:audio/wav;base64," + btoa(bin);
    } catch (e) {
      return "";
    }
  }

  // ---------- SERIALISASI PROJEK (EXPORT) ----------
  function serializeProject() {
    const titleInput = document.getElementById("project-title-input");
    const projectTitle = titleInput ? (titleInput.value.trim() || "Projek Scratch KKA") : "Projek Scratch KKA";

    function serializeBlock(block) {
      if (!block) return null;
      const bData = {
        type: block.type,
        customName: block.customName || null,
        customInputs: block.customInputs || [],
        customParts: block.customParts || [],
        runWithoutRefresh: !!block.runWithoutRefresh,
        inputs: [],
        dropdowns: [],
        branches: []
      };

      if (block.element) {
        // Ambil nilai dropdown
        const ownDropdowns = Array.from(block.element.querySelectorAll(".custom-dropdown"))
          .filter(dd => dd.closest(".scratch-block") === block.element);
        bData.dropdowns = ownDropdowns.map(dd => ({
          value: dd.dataset.value || dd.querySelector(".custom-dropdown-selected")?.textContent?.trim() || "",
          text: dd.querySelector(".custom-dropdown-selected")?.textContent?.trim() || ""
        }));

        // Ambil nilai input atau reporter bersarang
        const ownInputs = Array.from(block.element.querySelectorAll(".block-input"))
          .filter(inp => inp.closest(".scratch-block") === block.element);
        bData.inputs = ownInputs.map(inp => {
          if (inp._reporterData) {
            return {
              isReporter: true,
              reporter: serializeBlock(inp._reporterData)
            };
          } else {
            return {
              isReporter: false,
              value: inp.value
            };
          }
        });
      }

      // Ambil percabangan (C-blocks seperti repeat, forever, if)
      if (Array.isArray(block.branches)) {
        bData.branches = block.branches.map(branch => {
          if (!Array.isArray(branch)) return [];
          return branch.map(child => serializeBlock(child)).filter(Boolean);
        });
      }

      return bData;
    }

    const serializedStacks = (state.stacks || []).map(stack => {
      const container = stack.containerElem;
      let x = 20, y = 20;
      if (container) {
        x = parseFloat(container.style.left) || 20;
        y = parseFloat(container.style.top) || 20;
      }
      return {
        x,
        y,
        blocks: (stack.blocks || []).map(b => serializeBlock(b)).filter(Boolean)
      };
    });

    const customCostumes = (typeof COSTUME_DEFINITIONS !== "undefined" && Array.isArray(COSTUME_DEFINITIONS))
      ? COSTUME_DEFINITIONS.map(c => {
          const item = { name: c.name, color: c.color || "#FFAB19", detail: c.detail || "none" };
          if (c.canvas && (c.isEdited || (!c.svg && !c.url && !c.dataUrl))) {
            try { item.dataUrl = c.canvas.toDataURL("image/png"); item.isEdited = true; } catch (e) {}
          }
          if (c.svg) item.svg = c.svg;
          return item;
        })
      : [];

    const activeBdName = state.backdrop?.current || "backdrop1";
    const activeBdObj = (typeof BACKDROP_DEFINITIONS !== "undefined" && Array.isArray(BACKDROP_DEFINITIONS))
      ? BACKDROP_DEFINITIONS.find(b => b && b.name === activeBdName)
      : null;
    const customBackdrop = (activeBdObj && activeBdObj.svg)
      ? { name: activeBdObj.name, svg: activeBdObj.svg }
      : null;

    const customSounds = (typeof soundLibrary !== "undefined" && Array.isArray(soundLibrary))
      ? soundLibrary
          .filter(s => s && !s.builtin && s.buffer)
          .map(s => ({ id: s.id, name: s.name, duration: s.duration || s.buffer.duration, dataUrl: audioBufferToWavDataUrl(s.buffer) }))
          .filter(s => s.dataUrl)
      : [];

    return {
      kka_scratch_format: "1.0",
      app: "Ruang KKA Scratch Studio",
      title: projectTitle,
      savedAt: new Date().toISOString(),
      sprite: {
        name: state.sprite?.name || "Kucing",
        x: state.sprite?.x ?? 0,
        y: state.sprite?.y ?? 0,
        direction: state.sprite?.direction ?? 90,
        size: state.sprite?.size ?? 100,
        visible: state.sprite?.visible !== false,
        costume: state.sprite?.costume || "costume1",
        rotationStyle: state.sprite?.rotationStyle || "all-around",
        graphicEffects: Object.assign({}, state.sprite?.graphicEffects),
        layer: state.sprite?.layer ?? 0
      },
      customCostumes,
      customBackdrop,
      customSounds,
      backdrop: {
        current: activeBdName
      },
      variables: Object.assign({}, state.variables),
      variableMeta: Object.assign({}, state.variableMeta),
      lists: Object.assign({}, state.lists),
      listMeta: Object.assign({}, state.listMeta),
      myBlocks: Object.assign({}, state.myBlocks),
      activeExtensions: Array.from(state.activeExtensions || []),
      broadcastMessages: Array.from(state.broadcastMessages || []),
      soundState: Object.assign({}, state.soundState),
      music: Object.assign({}, state.music || { tempo: 60, instrument: 1 }),
      tts: Object.assign({}, state.tts || { voice: "alto", lang: "id" }),
      stacks: serializedStacks
    };
  }
  window.serializeProject = serializeProject;

  // ---------- DESERIALISASI PROJEK (IMPORT) ----------
  function deserializeProject(projectData) {
    if (!projectData || !Array.isArray(projectData.stacks)) {
      throw new Error("Berkas proyek tidak memiliki struktur stacks yang sesuai.");
    }

    // 1. Simpan salinan cadangan sebelum ditimpa (bisa dipulihkan)
    try {
      window._lastSavedBackup = serializeProject();
    } catch (e) {}

    // 2. Reset keadaan proyek saat ini
    resetProjectState();

    // 3. Pulihkan judul proyek
    if (projectData.title) {
      const titleInput = document.getElementById("project-title-input");
      if (titleInput) {
        titleInput.value = projectData.title;
        localStorage.setItem("kka_scratch_project_title", projectData.title);
      }
    }

    // 4. Pulihkan data Sprite & Kostum
    if (Array.isArray(projectData.customCostumes) && projectData.customCostumes.length > 0 && typeof COSTUME_DEFINITIONS !== "undefined") {
      COSTUME_DEFINITIONS.length = 0;
      if (typeof costumeList !== "undefined" && Array.isArray(costumeList)) costumeList.length = 0;
      projectData.customCostumes.forEach(c => {
        if (!c || !c.name) return;
        const entry = { name: c.name, color: c.color || "#FFAB19", detail: c.detail || "none" };
        if (c.svg) entry.svg = c.svg;
        if (c.dataUrl) {
          const cv = document.createElement("canvas");
          cv.width = 480;
          cv.height = 360;
          const cctx = cv.getContext("2d");
          const img = new Image();
          img.onload = () => {
            cctx.clearRect(0, 0, cv.width, cv.height);
            cctx.drawImage(img, 0, 0, cv.width, cv.height);
            if (typeof renderStage === "function") renderStage();
            if (typeof window.renderCostumesList === "function") window.renderCostumesList();
            if (typeof window.loadCostumeToEditor === "function") window.loadCostumeToEditor();
          };
          img.src = c.dataUrl;
          entry.canvas = cv;
          entry.isEdited = !!c.isEdited;
        }
        COSTUME_DEFINITIONS.push(entry);
        if (typeof costumeList !== "undefined" && Array.isArray(costumeList)) costumeList.push(c.name);
      });
      if (typeof refreshAssetBlockOptions === "function") refreshAssetBlockOptions();
    }

    if (projectData.sprite) {
      Object.assign(state.sprite, projectData.sprite);
    }

    // 5. Pulihkan Backdrop
    if (projectData.customBackdrop && projectData.customBackdrop.name && projectData.customBackdrop.svg && typeof BACKDROP_DEFINITIONS !== "undefined") {
      if (!BACKDROP_DEFINITIONS.some(b => b.name === projectData.customBackdrop.name)) {
        BACKDROP_DEFINITIONS.push({
          name: projectData.customBackdrop.name,
          type: "custom",
          svg: projectData.customBackdrop.svg
        });
        if (typeof backdropList !== "undefined" && Array.isArray(backdropList)) {
          backdropList.push(projectData.customBackdrop.name);
        }
      }
      if (typeof refreshAssetBlockOptions === "function") refreshAssetBlockOptions();
    }
    if (projectData.backdrop) {
      state.backdrop.current = projectData.backdrop.current || "backdrop1";
    }

    // 6. Pulihkan Variabel, List, Suara
    if (projectData.variables) {
      state.variables = Object.assign({}, projectData.variables);
    }
    if (projectData.variableMeta) {
      state.variableMeta = Object.assign({}, projectData.variableMeta);
    }
    if (projectData.lists) {
      state.lists = Object.assign({}, projectData.lists);
    }
    if (projectData.listMeta) {
      state.listMeta = Object.assign({}, projectData.listMeta);
    }
    if (projectData.myBlocks) {
      state.myBlocks = Object.assign({}, projectData.myBlocks);
    }
    if (Array.isArray(projectData.broadcastMessages)) {
      state.broadcastMessages = [...projectData.broadcastMessages];
    }
    if (Array.isArray(projectData.activeExtensions) && typeof window.addExtension === "function") {
      projectData.activeExtensions.forEach(extId => {
        if (extId) window.addExtension(extId, true);
      });
    }
    if (typeof renderVariablePaletteAndMonitors === "function") {
      renderVariablePaletteAndMonitors();
    }
    if (projectData.soundState) {
      state.soundState = Object.assign({}, projectData.soundState);
    }
    if (projectData.music) {
      state.music = Object.assign({ tempo: 60, instrument: 1 }, projectData.music);
    }
    if (projectData.tts) {
      state.tts = Object.assign({ voice: "alto", lang: "id" }, projectData.tts);
    }
    if (Array.isArray(projectData.customSounds) && typeof soundLibrary !== "undefined") {
      // Hapus suara rekaman lama lalu muat dari proyek
      for (let i = soundLibrary.length - 1; i >= 0; i--) {
        if (!soundLibrary[i].builtin) soundLibrary.splice(i, 1);
      }
      projectData.customSounds.forEach(cs => {
        if (!cs || !cs.name || !cs.dataUrl) return;
        const entry = { id: cs.id || ("snd-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6)), name: cs.name, builtin: false, buffer: null, undoBuffer: null, undoStack: [], redoStack: [], duration: cs.duration || 0.5 };
        soundLibrary.push(entry);
        try {
          if (typeof audioCtx !== "undefined" && audioCtx) {
            fetch(cs.dataUrl).then(r => r.arrayBuffer()).then(ab => audioCtx.decodeAudioData(ab)).then(buf => {
              entry.buffer = buf;
              entry.duration = buf.duration;
              if (typeof renderSoundsList === "function") renderSoundsList();
            }).catch(() => {});
          }
        } catch (e) {}
      });
      if (typeof renderSoundsList === "function") renderSoundsList();
      if (typeof refreshAssetBlockOptions === "function") refreshAssetBlockOptions();
    }

    // 7. Rekonstruksi Stacks dan Blok di Workspace
    const targetCanvas = workspaceCanvas || scriptArea;

    function reconstructBlock(bData) {
      if (!bData || !bData.type) return null;

      // Cari definisi blok
      let def = (typeof blockDefinitions !== "undefined" && Array.isArray(blockDefinitions))
        ? blockDefinitions.find(d => d.type === bData.type)
        : null;

      if (!def) {
        if (bData.type === "call_myblock" || bData.type.startsWith("call_myblock_") || bData.type === "define_myblock") {
          const info = (bData.customName && state.myBlocks && state.myBlocks[bData.customName]) || {};
          const inputs = bData.customInputs || info.inputs || [];
          const parts = bData.customParts || info.customParts || inputs.map(x => ({ kind: x.kind || "input-text", name: x.name || "input" }));
          const inputTokens = inputs.map(x => `{${x.name}}`).join(" ");
          const text = bData.type === "define_myblock"
            ? `define ${bData.customName || "block"}${inputTokens ? " " + inputTokens : ""}`
            : `${bData.customName || "block"}${inputTokens ? " " + inputTokens : ""}`;
          def = {
            cat: "myblocks",
            type: bData.type,
            customName: bData.customName,
            customInputs: inputs,
            customParts: parts,
            runWithoutRefresh: bData.runWithoutRefresh ?? info.runWithoutRefresh,
            text
          };
        } else if (bData.type === "var_reporter") {
          def = {
            cat: "variables",
            type: "var_reporter",
            text: bData.customName || "variabel",
            isReporter: true,
            customName: bData.customName
          };
        } else if (bData.type === "list_reporter") {
          def = {
            cat: "variables",
            type: "list_reporter",
            text: bData.customName || "daftar",
            isReporter: true,
            customName: bData.customName
          };
        } else {
          def = {
            cat: "motion",
            type: bData.type,
            text: bData.type
          };
        }
      }

      // Buat UI Blok
      const wrapper = createBlockUI(def, false);
      const blockElem = wrapper.querySelector(".scratch-block");

      const blockObj = {
        type: bData.type,
        element: blockElem,
        customName: bData.customName || null,
        customInputs: bData.customInputs || [],
        customParts: bData.customParts || [],
        runWithoutRefresh: !!bData.runWithoutRefresh,
        branches: isControlCBlock(bData.type)
          ? Array.from({ length: getControlBranchCount(bData.type) }, () => [])
          : []
      };

      // Pulihkan dropdown
      if (Array.isArray(bData.dropdowns) && bData.dropdowns.length > 0) {
        const ownDropdowns = Array.from(blockElem.querySelectorAll(".custom-dropdown"))
          .filter(dd => dd.closest(".scratch-block") === blockElem);
        ownDropdowns.forEach((dd, idx) => {
          const saved = bData.dropdowns[idx];
          if (saved) {
            dd.dataset.value = saved.value;
            const label = dd.querySelector(".custom-dropdown-selected");
            if (label) label.textContent = saved.text || saved.value;
          }
        });
      }

      // Pulihkan input dan reporter bersarang
      if (Array.isArray(bData.inputs) && bData.inputs.length > 0) {
        const ownInputs = Array.from(blockElem.querySelectorAll(".block-input"))
          .filter(inp => inp.closest(".scratch-block") === blockElem);
        ownInputs.forEach((inp, idx) => {
          const saved = bData.inputs[idx];
          if (saved) {
            if (saved.isReporter && saved.reporter) {
              const nested = reconstructBlock(saved.reporter);
              if (nested) {
                attachReporterToInput(inp, nested.element, nested.blockData);
              }
            } else {
              inp.value = saved.value ?? "";
            }
          }
        });
      }

      // Pulihkan cabang C-block
      if (Array.isArray(bData.branches) && bData.branches.length > 0 && isControlCBlock(bData.type)) {
        const slots = Array.from(blockElem.querySelectorAll(":scope > .control-slot"));
        bData.branches.forEach((branchBlocks, bIdx) => {
          const slot = slots[bIdx];
          if (!slot) return;
          (branchBlocks || []).forEach(childBData => {
            const childObj = reconstructBlock(childBData);
            if (childObj) {
              slot.appendChild(childObj.element);
              blockObj.branches[bIdx].push(childObj.blockData);
            }
          });
        });
        if (typeof updateControlBlockLayout === "function") {
          updateControlBlockLayout(blockElem);
        }
      }

      return {
        element: blockElem,
        blockData: blockObj
      };
    }

    projectData.stacks.forEach(sData => {
      if (!sData || !Array.isArray(sData.blocks) || sData.blocks.length === 0) return;

      const container = document.createElement("div");
      container.className = "block-stack-container";
      container.style.position = "absolute";
      container.style.left = `${Math.max(4, sData.x || 20)}px`;
      container.style.top = `${Math.max(4, sData.y || 20)}px`;
      container.draggable = false;

      const restoredStack = {
        containerElem: container,
        blocks: []
      };

      sData.blocks.forEach(bData => {
        const res = reconstructBlock(bData);
        if (res) {
          container.appendChild(res.element);
          restoredStack.blocks.push(res.blockData);
          protectWorkspaceControls(res.element, container);
        }
      });

      if (restoredStack.blocks.length > 0) {
        targetCanvas.appendChild(container);
        state.stacks.push(restoredStack);
        setupWorkspacePointerDrag(container);
      }
    });

    // 8. Segarkan Stage, Kostum, Backdrop, dan Monitor
    if (typeof renderStage === "function") renderStage();
    if (typeof updateSpriteInfo === "function") updateSpriteInfo();
    if (typeof renderReporterMonitors === "function") renderReporterMonitors();
    if (typeof window.renderCostumesList === "function") window.renderCostumesList();
    if (typeof window.loadCostumeToEditor === "function") window.loadCostumeToEditor();
    if (typeof window.renderSpriteList === "function") window.renderSpriteList();
    if (typeof window.renderBackdropList === "function") window.renderBackdropList();
  }
  window.deserializeProject = deserializeProject;

  // ---------- EXPORT / CONVERT TO STANDALONE HTML PLAYER ----------
  function collectPlayerAssets(projectData) {
    const costumes = {};
    const canvasFlags = {};
    try {
      if (projectData && Array.isArray(projectData.customCostumes) && projectData.customCostumes.length > 0) {
        projectData.customCostumes.forEach(c => {
          if (!c || !c.name) return;
          if (c.dataUrl && c.isEdited) {
            costumes[c.name] = c.dataUrl;
            canvasFlags[c.name] = true;
          } else if (c.svg) {
            costumes[c.name] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(c.svg);
          } else if (c.dataUrl) {
            costumes[c.name] = c.dataUrl;
            canvasFlags[c.name] = true;
          }
        });
      }
      if (!Object.keys(costumes).length && typeof COSTUME_DEFINITIONS !== "undefined" && Array.isArray(COSTUME_DEFINITIONS)) {
        COSTUME_DEFINITIONS.forEach(c => {
          if (!c || !c.name) return;
          if (c.canvas && (c.isEdited || (!c.svg && !c.url && !c.dataUrl))) {
            try {
              costumes[c.name] = c.canvas.toDataURL("image/png");
              canvasFlags[c.name] = true;
              return;
            } catch (e) {}
          }
          if (c.svg) {
            costumes[c.name] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(c.svg);
          }
        });
      }
    } catch (e) {}

    if (!Object.keys(costumes).length && typeof getScratchCatSvg === "function") {
      const c1 = getScratchCatSvg("costume1");
      const c2 = getScratchCatSvg("costume2");
      if (c1) costumes.costume1 = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(c1);
      if (c2) costumes.costume2 = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(c2);
    }

    const backdrops = {};
    const backdropOrder = [];
    try {
      if (typeof BACKDROP_DEFINITIONS !== "undefined" && Array.isArray(BACKDROP_DEFINITIONS)) {
        BACKDROP_DEFINITIONS.forEach(b => {
          if (!b || !b.name) return;
          if (!backdropOrder.includes(b.name)) backdropOrder.push(b.name);
          if (b.svg) {
            backdrops[b.name] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(b.svg);
          }
        });
      }
      if (projectData && projectData.customBackdrop && projectData.customBackdrop.name) {
        const cn = projectData.customBackdrop.name;
        if (!backdropOrder.includes(cn)) backdropOrder.push(cn);
        if (projectData.customBackdrop.svg && !backdrops[cn]) {
          backdrops[cn] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(projectData.customBackdrop.svg);
        }
      }
    } catch (e) {}

    if (!backdropOrder.length) {
      backdropOrder.push("backdrop1", "backdrop2", "backdrop3");
    }

    const sounds = {};
    try {
      if (projectData && Array.isArray(projectData.customSounds)) {
        projectData.customSounds.forEach(s => {
          if (s && s.name && s.dataUrl) sounds[s.name] = s.dataUrl;
        });
      }
      if (typeof soundLibrary !== "undefined" && Array.isArray(soundLibrary)) {
        soundLibrary.forEach(s => {
          if (s && !s.builtin && s.buffer && !sounds[s.name]) {
            const url = audioBufferToWavDataUrl(s.buffer);
            if (url) sounds[s.name] = url;
          }
        });
      }
    } catch (e) {}

    return { costumes, canvasFlags, backdrops, backdropOrder, sounds };
  }

  function generateHTMLPlayer(projectData) {
    const title = projectData.title || "Proyek Scratch";
    const projectJson = JSON.stringify(projectData).replace(/</g, "\\u003c").replace(/>/g, "\\u003e");
    const assetsJson = JSON.stringify(collectPlayerAssets(projectData)).replace(/</g, "\\u003c").replace(/>/g, "\\u003e");

    return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} - Ruang KKA Scratch Player</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #0f172a;
      color: #ffffff;
      font-family: "Helvetica Neue", Arial, sans-serif;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .player-card {
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 16px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      width: 480px;
      max-width: 100%;
    }
    .player-header {
      background: #059669;
      color: #ffffff;
      padding: 12px 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .player-title {
      font-size: 15px;
      font-weight: 800;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .player-stage-wrap {
      position: relative;
      width: 100%;
      aspect-ratio: 480 / 360;
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    canvas#stageCanvas {
      width: 100%;
      height: 100%;
      display: block;
    }
    .player-card.is-fullscreen,
    .player-card:fullscreen {
      position: fixed;
      inset: 0;
      z-index: 9999;
      width: 100vw !important;
      height: 100vh !important;
      max-width: 100vw !important;
      border-radius: 0;
      border: none;
      background: #0f172a;
    }
    .player-card.is-fullscreen .player-stage-wrap,
    .player-card:fullscreen .player-stage-wrap {
      flex: 1;
      min-height: 0;
      width: 100%;
      aspect-ratio: auto;
      background: #0f172a;
    }
    .player-card.is-fullscreen canvas#stageCanvas,
    .player-card:fullscreen canvas#stageCanvas {
      width: min(100vw, calc((100vh - 108px) * 4 / 3));
      height: min(calc(100vh - 108px), calc(100vw * 3 / 4));
      background: #ffffff;
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.55);
    }
    .player-card.is-fullscreen .player-footer,
    .player-card:fullscreen .player-footer {
      display: none;
    }
    .player-controls {
      background: #1e293b;
      padding: 12px 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid #334155;
    }
    .ctrl-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .btn-action {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: 1px solid #475569;
      background: #334155;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .btn-action:hover {
      transform: scale(1.08);
      filter: brightness(1.15);
    }
    .btn-action:active { transform: scale(0.95); }
    .status-text {
      font-size: 12px;
      color: #94a3b8;
      font-weight: 600;
    }
    .player-footer {
      padding: 10px 18px;
      background: #0f172a;
      border-top: 1px solid #1e293b;
      font-size: 11.5px;
      color: #64748b;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .btn-open-editor {
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: #ffffff;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 700;
      text-decoration: none;
      cursor: pointer;
    }
    .btn-open-editor:hover { background: rgba(255, 255, 255, 0.2); }
    .ai-vision-widget {
      position: absolute;
      right: 8px;
      bottom: 8px;
      z-index: 20;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 6px;
      pointer-events: none;
    }
    .ai-cam-box {
      pointer-events: auto;
      background: rgba(15, 23, 42, 0.9);
      border: 1.5px solid #38bdf8;
      border-radius: 10px;
      padding: 6px;
      display: none;
      flex-direction: column;
      gap: 4px;
      width: 146px;
      box-shadow: 0 8px 20px rgba(0,0,0,0.4);
    }
    .ai-cam-box video {
      width: 100%;
      height: 84px;
      border-radius: 6px;
      background: #020617;
      object-fit: cover;
      transform: scaleX(-1);
    }
    .ai-cam-gestures {
      display: flex;
      justify-content: space-between;
      gap: 4px;
    }
    .ai-cam-gestures button {
      flex: 1;
      border: 1px solid #334155;
      background: #1e293b;
      color: #fff;
      border-radius: 5px;
      padding: 3px 0;
      font-size: 13px;
      cursor: pointer;
    }
    .ai-cam-gestures button:hover { background: #0284c7; }
    .ai-voice-box {
      pointer-events: auto;
      display: none;
      align-items: center;
      gap: 6px;
      background: rgba(15, 23, 42, 0.9);
      border: 1px solid #a855f7;
      color: #f3e8ff;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
    }
    .ai-voice-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #ef4444;
    }
    .mb-widget {
      position: absolute;
      left: 8px;
      bottom: 8px;
      z-index: 20;
      display: none;
      align-items: center;
      gap: 6px;
      background: rgba(15, 23, 42, 0.92);
      border: 1.5px solid #0fbd8c;
      border-radius: 10px;
      padding: 5px 8px;
      color: #fff;
      font-size: 11px;
      font-weight: 700;
      box-shadow: 0 6px 16px rgba(0,0,0,0.35);
    }
    .mb-btn {
      background: #1e293b;
      border: 1px solid #475569;
      color: #fff;
      border-radius: 6px;
      padding: 3px 8px;
      font-size: 11px;
      font-weight: 800;
      cursor: pointer;
    }
    .mb-btn:hover { background: #0fbd8c; border-color: #0fbd8c; }
    .mb-led {
      min-width: 68px;
      max-width: 140px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      padding: 3px 7px;
      border-radius: 6px;
      background: #020617;
      border: 1px solid #334155;
      color: #ff4d4d;
      font-family: monospace;
      letter-spacing: 0.5px;
    }
  </style>
</head>
<body>

  <div class="player-card">
    <div class="player-header">
      <div class="player-title">
        <span>🐱</span>
        <span id="pTitle">${title}</span>
      </div>
      <span style="font-size: 11px; opacity: 0.85; font-weight: 700;">Ruang KKA Player</span>
    </div>

    <div class="player-stage-wrap">
      <video id="videoSensingEl" autoplay playsinline muted style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none;pointer-events:none;z-index:0;"></video>
      <canvas id="stageCanvas" width="480" height="360" style="position:relative;z-index:1;background:transparent;"></canvas>
      <div class="ai-vision-widget" id="aiVisionWidget">
        <div class="ai-cam-box" id="aiCamBox">
          <video id="aiCamVideo" autoplay playsinline muted></video>
          <div class="ai-cam-gestures">
            <button type="button" data-g="open" title="Open Palm">✋</button>
            <button type="button" data-g="fist" title="Fist">✊</button>
            <button type="button" data-g="peace" title="Peace">✌️</button>
            <button type="button" data-g="thumbs" title="Thumbs Up">👍</button>
          </div>
        </div>
        <div class="ai-voice-box" id="aiVoiceBox">
          <span class="ai-voice-dot"></span>
          <span id="aiVoiceStatus">Listening...</span>
        </div>
      </div>
      <div class="mb-widget" id="mbWidget">
        <button type="button" class="mb-btn" data-mb="A" title="Tombol A (atau tekan A)">A</button>
        <span class="mb-led" id="mbLedDisplay">micro:bit</span>
        <button type="button" class="mb-btn" data-mb="B" title="Tombol B (atau tekan B)">B</button>
      </div>
    </div>

    <div class="player-controls">
      <div class="ctrl-left">
        <button id="flagBtn" class="btn-action" title="Jalankan (Bendera Hijau)">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M4 3v18M4 4h12l-2 5 2 5H4" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="#10b981"/>
          </svg>
        </button>
        <button id="stopBtn" class="btn-action" title="Hentikan">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="#ef4444">
            <rect x="4" y="4" width="16" height="16" rx="3" stroke="#ef4444" stroke-width="2"/>
          </svg>
        </button>
        <span id="runStatus" class="status-text">Siap dimainkan</span>
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <button id="restartBtn" class="btn-action" title="Ulangi dari Awal" style="border-radius: 8px; width: auto; padding: 0 10px; font-size: 11.5px; font-weight: 700; color: #cbd5e1;">
          ↺ Reset
        </button>
        <button id="fullscreenBtn" class="btn-action" title="Layar Penuh" style="border-radius: 8px; width: 36px; color: #cbd5e1;">
          <svg id="fsIconExpand" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 3 21 3 21 9"></polyline>
            <polyline points="9 21 3 21 3 15"></polyline>
            <line x1="21" y1="3" x2="14" y2="10"></line>
            <line x1="3" y1="21" x2="10" y2="14"></line>
          </svg>
          <svg id="fsIconCompress" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:none;">
            <polyline points="4 14 10 14 10 20"></polyline>
            <polyline points="20 10 14 10 14 4"></polyline>
            <line x1="14" y1="10" x2="21" y2="3"></line>
            <line x1="3" y1="21" x2="10" y2="14"></line>
          </svg>
        </button>
      </div>
    </div>

    <div class="player-footer">
      <span>Dibuat dengan <strong>Scratch Studio Ruang KKA</strong></span>
      <button type="button" class="btn-open-editor" id="btnDownloadJson">Unduh .json</button>
    </div>
  </div>

  <script>
    const PROJECT = ${projectJson};
    const ASSETS = ${assetsJson};

    const canvas = document.getElementById("stageCanvas");
    const ctx = canvas.getContext("2d");
    const flagBtn = document.getElementById("flagBtn");
    const stopBtn = document.getElementById("stopBtn");
    const restartBtn = document.getElementById("restartBtn");
    const fullscreenBtn = document.getElementById("fullscreenBtn");
    const playerCard = document.querySelector(".player-card");
    const fsIconExpand = document.getElementById("fsIconExpand");
    const fsIconCompress = document.getElementById("fsIconCompress");
    const runStatus = document.getElementById("runStatus");
    const btnDownloadJson = document.getElementById("btnDownloadJson");

    let isRunning = false;
    let audioCtx = null;
    const activeSoundNodes = new Set();
    let soundState = Object.assign({ volume: 100, pitch: 0, pan: 0 }, PROJECT.soundState || {});
    let mouseStage = { x: 0, y: 0 };
    let isMouseDown = false;
    let isDraggingSprite = false;
    const pressedKeys = new Set();
    canvas.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mouseStage.x = ((e.clientX - rect.left) / rect.width) * 480 - 240;
      mouseStage.y = 180 - ((e.clientY - rect.top) / rect.height) * 360;
      if (isDraggingSprite && state.dragMode === "draggable") {
        state.sprite.x = Math.round(mouseStage.x);
        state.sprite.y = Math.round(mouseStage.y);
        drawStage();
      }
    });
    canvas.addEventListener("mousedown", (e) => {
      isMouseDown = true;
      if (state.dragMode === "draggable" && state.sprite.visible !== false) {
        const rect = canvas.getBoundingClientRect();
        if (rect.width && rect.height) {
          const sx = ((e.clientX - rect.left) / rect.width) * 480 - 240;
          const sy = 180 - ((e.clientY - rect.top) / rect.height) * 360;
          const hitRadius = 46 * ((state.sprite.size || 100) / 100);
          if (Math.hypot(sx - state.sprite.x, sy - state.sprite.y) <= hitRadius) {
            isDraggingSprite = true;
          }
        }
      }
    });
    window.addEventListener("mouseup", () => {
      isMouseDown = false;
      isDraggingSprite = false;
    });
    window.addEventListener("keyup", (e) => {
      const k = e.key === " " ? "space" : e.key;
      pressedKeys.delete(k);
      pressedKeys.delete(String(k || "").toLowerCase());
    });
    let state = {
      sprite: Object.assign({ x: 0, y: 0, direction: 90, size: 100, visible: true, costume: "costume1", rotationStyle: "all-around", sayText: "", bubbleType: "say" }, PROJECT.sprite || {}),
      backdrop: Object.assign({ current: "backdrop1" }, PROJECT.backdrop || {}),
      variables: Object.assign({}, PROJECT.variables || {}),
      variableMeta: JSON.parse(JSON.stringify(PROJECT.variableMeta || {})),
      lists: JSON.parse(JSON.stringify(PROJECT.lists || {})),
      listMeta: JSON.parse(JSON.stringify(PROJECT.listMeta || {})),
      answer: "",
      dragMode: PROJECT.dragMode || "not-draggable",
      lastClone: null,
      physics: { enabled: false, gravity: 1, vx: 0, vy: 0, bounce: 0.4, groundY: -120 },
      aiVision: { cameraOn: false, voiceOn: false, gesture: "none", handX: 0, handY: 0, lastSpeech: "" },
      music: Object.assign({ tempo: 60, instrument: 1 }, PROJECT.music || {}),
      pen: { isDown: false, color: "#0000ff", size: 1 },
      tts: Object.assign({ voice: "alto", lang: "id" }, PROJECT.tts || {}),
      videoSensing: { on: false, flipped: false, transparency: 50, motion: 0 }
    };

    function speakText(text) {
      return new Promise(resolve => {
        if (!window.speechSynthesis) { resolve(); return; }
        try {
          window.speechSynthesis.cancel();
          const utt = new SpeechSynthesisUtterance(String(text || ""));
          const langMap = { en: "en-US", id: "id-ID", ja: "ja-JP", es: "es-ES", fr: "fr-FR", de: "de-DE", ar: "ar-SA" };
          utt.lang = langMap[state.tts.lang] || state.tts.lang || "id-ID";
          if (state.tts.voice === "squeak") { utt.pitch = 1.8; utt.rate = 1.2; }
          else if (state.tts.voice === "giant") { utt.pitch = 0.5; utt.rate = 0.8; }
          else if (state.tts.voice === "kitten") { utt.pitch = 2.0; utt.rate = 1.4; }
          else if (state.tts.voice === "tenor") { utt.pitch = 0.9; }
          else { utt.pitch = 1.2; }
          utt.volume = Math.max(0, Math.min(1, (soundState.volume ?? 100) / 100));
          let settled = false;
          const done = () => { if (!settled) { settled = true; resolve(); } };
          utt.onend = done;
          utt.onerror = done;
          setTimeout(done, Math.max(1500, String(text || "").length * 140));
          window.speechSynthesis.speak(utt);
        } catch (e) { resolve(); }
      });
    }

    const penCanvas = document.createElement("canvas");
    penCanvas.width = 480;
    penCanvas.height = 360;
    const penCtx = penCanvas.getContext("2d");
    penCtx.lineCap = "round";
    penCtx.lineJoin = "round";

    function drawPenLine(x1, y1, x2, y2) {
      penCtx.save();
      penCtx.strokeStyle = state.pen.color || "#0000ff";
      penCtx.lineWidth = Math.max(1, state.pen.size || 1);
      penCtx.beginPath();
      penCtx.moveTo(240 + x1, 180 - y1);
      penCtx.lineTo(240 + x2, 180 - y2);
      penCtx.stroke();
      penCtx.restore();
    }

    function penClear() {
      penCtx.clearRect(0, 0, 480, 360);
    }

    function penStamp() {
      penCtx.save();
      penCtx.translate(240 + state.sprite.x, 180 - state.sprite.y);
      const rotStyle = state.sprite.rotationStyle || "all-around";
      const dir = state.sprite.direction ?? 90;
      if (rotStyle === "all-around") {
        penCtx.rotate((dir - 90) * Math.PI / 180);
      } else if (rotStyle === "left-right") {
        const normDir = ((dir % 360) + 360) % 360;
        if (normDir > 180 || normDir < 0) penCtx.scale(-1, 1);
      }
      const scale = (state.sprite.size || 100) / 100;
      penCtx.scale(scale, scale);
      const cImg = costumeImages[state.sprite.costume];
      if (cImg && cImg.complete && cImg.naturalWidth) {
        penCtx.drawImage(cImg, -46, -46, 92, 92);
      } else {
        drawCatFallback(penCtx);
      }
      penCtx.restore();
    }

    function playMidiNote(note, beats) {
      try {
        initAudio();
        const freq = 440 * Math.pow(2, (note - 69) / 12);
        const dur = Math.max(0.05, (beats * 60) / Math.max(20, state.music.tempo || 60));
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = state.music.instrument === 4 ? "sawtooth" : state.music.instrument === 5 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.3 * Math.max(0, Math.min(1, (soundState.volume ?? 100) / 100)), audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        activeSoundNodes.add(osc);
        osc.onended = () => activeSoundNodes.delete(osc);
        osc.start();
        osc.stop(audioCtx.currentTime + dur);
      } catch (e) {}
    }

    function playDrumBeat(drum, beats) {
      try {
        initAudio();
        const vol = Math.max(0, Math.min(1, (soundState.volume ?? 100) / 100));
        if (String(drum) === "2") {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.frequency.setValueAtTime(150, audioCtx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
          gain.gain.setValueAtTime(0.8 * vol, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          activeSoundNodes.add(osc);
          osc.onended = () => activeSoundNodes.delete(osc);
          osc.start();
          osc.stop(audioCtx.currentTime + 0.2);
        } else {
          const bufferSize = Math.floor((audioCtx.sampleRate || 44100) * 0.15);
          const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate || 44100);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
          const noise = audioCtx.createBufferSource();
          noise.buffer = buffer;
          const gain = audioCtx.createGain();
          gain.gain.setValueAtTime(0.4 * vol, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
          noise.connect(gain);
          gain.connect(audioCtx.destination);
          activeSoundNodes.add(noise);
          noise.onended = () => activeSoundNodes.delete(noise);
          noise.start();
        }
      } catch (e) {}
    }

    let physicsTimer = null;
    function startPhysicsLoop() {
      state.physics.enabled = true;
      if (physicsTimer) return;
      physicsTimer = setInterval(() => {
        if (!state.physics || !state.physics.enabled) return;
        const p = state.physics;
        p.vy -= (Number(p.gravity) || 0);
        state.sprite.x += (Number(p.vx) || 0);
        state.sprite.y += p.vy;
        const gy = typeof p.groundY === "number" ? p.groundY : -120;
        if (state.sprite.y <= gy) {
          state.sprite.y = gy;
          p.vy = (Math.abs(p.vy) > 1.5 && p.bounce > 0) ? Math.abs(p.vy) * p.bounce : 0;
        }
        if (state.sprite.y > 165) {
          state.sprite.y = 165;
          if (p.vy > 0) p.vy = 0;
        }
        if (state.sprite.x < -220) {
          state.sprite.x = -220;
          if (p.vx < 0) p.vx = -p.vx * (p.bounce || 0);
        } else if (state.sprite.x > 220) {
          state.sprite.x = 220;
          if (p.vx > 0) p.vx = -p.vx * (p.bounce || 0);
        }
        drawStage();
      }, 33);
    }
    function stopPhysicsLoop() {
      if (state.physics) {
        state.physics.enabled = false;
        state.physics.vx = 0;
        state.physics.vy = 0;
      }
      if (physicsTimer) { clearInterval(physicsTimer); physicsTimer = null; }
    }

    let videoStream = null;
    const videoSensingEl = document.getElementById("videoSensingEl");
    async function setVideoSensingMode(mode) {
      if (mode === "off") {
        state.videoSensing.on = false;
        if (videoStream) { videoStream.getTracks().forEach(t => t.stop()); videoStream = null; }
        if (videoSensingEl) videoSensingEl.style.display = "none";
        return;
      }
      state.videoSensing.on = true;
      state.videoSensing.flipped = (mode === "on-flipped");
      if (videoSensingEl) {
        videoSensingEl.style.display = "block";
        videoSensingEl.style.transform = state.videoSensing.flipped ? "scaleX(-1)" : "none";
        videoSensingEl.style.opacity = String(Math.max(0, Math.min(1, 1 - (state.videoSensing.transparency ?? 50) / 100)));
        if (!videoStream && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          try {
            videoStream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 }, audio: false });
            videoSensingEl.srcObject = videoStream;
          } catch (e) {}
        }
      }
    }
    let aiStream = null;
    let aiSpeechRec = null;
    const aiCamBox = document.getElementById("aiCamBox");
    const aiCamVideo = document.getElementById("aiCamVideo");
    const aiVoiceBox = document.getElementById("aiVoiceBox");
    const aiVoiceStatus = document.getElementById("aiVoiceStatus");
    const mbWidget = document.getElementById("mbWidget");
    const mbLedDisplay = document.getElementById("mbLedDisplay");

    function triggerMicrobitButton(btnName) {
      const btnLow = String(btnName || "A").toLowerCase();
      const stacks = (PROJECT.stacks || []).filter(s => Array.isArray(s.blocks) && s.blocks[0] && s.blocks[0].type === "microbit_when_btn");
      stacks.forEach(s => {
        const expected = ((s.blocks[0].dropdowns && s.blocks[0].dropdowns[0] && s.blocks[0].dropdowns[0].value) || "A").toLowerCase();
        if (expected === "any" || expected === btnLow) {
          initAudio();
          runStackBlocks(s.blocks, 1, runEpoch);
        }
      });
    }

    const hasMicrobit = (Array.isArray(PROJECT.activeExtensions) && PROJECT.activeExtensions.includes("microbit")) ||
      (PROJECT.stacks || []).some(s => Array.isArray(s.blocks) && s.blocks.some(b => b && b.type && b.type.startsWith("microbit_")));
    if (mbWidget && hasMicrobit) {
      mbWidget.style.display = "flex";
      mbWidget.querySelectorAll(".mb-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          triggerMicrobitButton(btn.dataset.mb);
        });
      });
    }

    if (aiCamBox) {
      aiCamBox.querySelectorAll(".ai-cam-gestures button").forEach(btn => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const g = btn.dataset.g;
          state.aiVision.gesture = g;
          const stacks = (PROJECT.stacks || []).filter(s => Array.isArray(s.blocks) && s.blocks[0] && s.blocks[0].type === "ai_when_gesture");
          stacks.forEach(s => {
            const expected = (s.blocks[0].dropdowns && s.blocks[0].dropdowns[0] && s.blocks[0].dropdowns[0].value) || "open";
            if (expected === g) { initAudio(); runStackBlocks(s.blocks, 1, runEpoch); }
          });
        });
      });
      aiCamBox.addEventListener("pointermove", (e) => {
        const r = aiCamBox.getBoundingClientRect();
        if (!r.width || !r.height) return;
        state.aiVision.handX = Math.round(((e.clientX - r.left) / r.width) * 480 - 240);
        state.aiVision.handY = Math.round(180 - ((e.clientY - r.top) / r.height) * 360);
      });
    }

    async function startAiCamera() {
      state.aiVision.cameraOn = true;
      if (aiCamBox) aiCamBox.style.display = "flex";
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && aiCamVideo) {
        try {
          aiStream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 }, audio: false });
          aiCamVideo.srcObject = aiStream;
        } catch (err) {}
      }
    }
    function stopAiCamera() {
      state.aiVision.cameraOn = false;
      if (aiStream) { aiStream.getTracks().forEach(t => t.stop()); aiStream = null; }
      if (aiCamBox) aiCamBox.style.display = "none";
    }
    function startAiVoice() {
      state.aiVision.voiceOn = true;
      if (aiVoiceBox) aiVoiceBox.style.display = "flex";
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRec || aiSpeechRec) return;
      try {
        aiSpeechRec = new SpeechRec();
        aiSpeechRec.lang = "id-ID";
        aiSpeechRec.continuous = true;
        aiSpeechRec.interimResults = false;
        aiSpeechRec.onresult = (ev) => {
          const res = ev.results[ev.results.length - 1];
          if (res && res[0]) {
            const spoken = String(res[0].transcript || "").trim().toLowerCase();
            if (!spoken) return;
            state.aiVision.lastSpeech = spoken;
            if (aiVoiceStatus) aiVoiceStatus.textContent = '"' + spoken + '"';
            const stacks = (PROJECT.stacks || []).filter(s => Array.isArray(s.blocks) && s.blocks[0] && s.blocks[0].type === "ai_when_hear");
            stacks.forEach(s => {
              const target = String(evalValue(s.blocks[0].inputs && s.blocks[0].inputs[0]) || "").trim().toLowerCase();
              if (target && spoken.includes(target)) { initAudio(); runStackBlocks(s.blocks, 1, runEpoch); }
            });
          }
        };
        aiSpeechRec.onerror = () => {};
        aiSpeechRec.onend = () => {
          if (state.aiVision.voiceOn && aiSpeechRec) { try { aiSpeechRec.start(); } catch (e) {} }
        };
        aiSpeechRec.start();
      } catch (e) {}
    }
    function stopAiVoice() {
      state.aiVision.voiceOn = false;
      if (aiSpeechRec) { try { aiSpeechRec.stop(); } catch (e) {} aiSpeechRec = null; }
      if (aiVoiceBox) aiVoiceBox.style.display = "none";
    }

    const costumeImages = {};
    if (ASSETS && ASSETS.costumes) {
      Object.keys(ASSETS.costumes).forEach(name => {
        const img = new Image();
        img.onload = () => drawStage();
        img.src = ASSETS.costumes[name];
        costumeImages[name] = img;
      });
    }
    const backdropImages = {};
    const backdropOrder = (ASSETS && Array.isArray(ASSETS.backdropOrder) && ASSETS.backdropOrder.length)
      ? ASSETS.backdropOrder.slice()
      : ["backdrop1", "backdrop2", "backdrop3"];
    if (ASSETS && ASSETS.backdrops) {
      Object.keys(ASSETS.backdrops).forEach(name => {
        const img = new Image();
        img.onload = () => drawStage();
        img.src = ASSETS.backdrops[name];
        backdropImages[name] = img;
      });
    }

    function initAudio() {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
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
        const f = p < 0.35 ? 420 + (680 - 420) * (p / 0.35) : 680 - (680 - 360) * ((p - 0.35) / 0.65);
        const amp = p < 0.08 ? p / 0.08 : (p < 0.65 ? 1.0 - 0.25 * ((p - 0.08) / 0.57) : 0.75 * Math.pow(Math.max(0, 1.0 - (p - 0.65) / 0.35), 1.8));
        const phase = 2 * Math.PI * f * t;
        data[i] = (Math.sin(phase) + 0.38 * Math.sin(2 * phase) + 0.18 * Math.sin(3 * phase) + 0.08 * Math.sin(4 * phase)) * amp * 0.45;
      }
      return buf;
    }

    let meowBuffer = null;
    const customSoundBuffers = {};
    async function resolveSoundBuffer(soundName) {
      initAudio();
      if (soundName && soundName !== "Meow" && ASSETS && ASSETS.sounds && ASSETS.sounds[soundName]) {
        if (!customSoundBuffers[soundName]) {
          try {
            const resp = await fetch(ASSETS.sounds[soundName]);
            const ab = await resp.arrayBuffer();
            customSoundBuffers[soundName] = await audioCtx.decodeAudioData(ab);
          } catch (e) { customSoundBuffers[soundName] = null; }
        }
        if (customSoundBuffers[soundName]) return customSoundBuffers[soundName];
      }
      if (!meowBuffer) meowBuffer = createMeowBuffer();
      return meowBuffer;
    }

    async function playSoundEffect(waitDone, soundName) {
      try {
        const buf = await resolveSoundBuffer(soundName);
        if (!buf) return;
        await new Promise(resolve => {
          const src = audioCtx.createBufferSource();
          src.buffer = buf;
          src.playbackRate.value = Math.max(0.25, Math.min(4, Math.pow(2, (soundState.pitch || 0) / 100)));
          const gain = audioCtx.createGain();
          gain.gain.value = Math.max(0, Math.min(1, (soundState.volume ?? 100) / 100));
          src.connect(gain);
          let last = gain;
          if (audioCtx.createStereoPanner) {
            const panner = audioCtx.createStereoPanner();
            panner.pan.value = Math.max(-1, Math.min(1, (soundState.pan || 0) / 100));
            gain.connect(panner);
            last = panner;
          }
          last.connect(audioCtx.destination);
          activeSoundNodes.add(src);
          src.addEventListener("ended", () => {
            activeSoundNodes.delete(src);
            if (waitDone) resolve();
          });
          src.start();
          if (!waitDone) resolve();
        });
      } catch (e) {}
    }

    function stopAllPlayerSounds() {
      Array.from(activeSoundNodes).forEach(s => { try { s.stop(); } catch (e) {} });
      activeSoundNodes.clear();
    }

    function drawStage() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Gambar Latar
      const bdImg = backdropImages[state.backdrop.current];
      if (state.videoSensing && state.videoSensing.on) {
        ctx.clearRect(0, 0, 480, 360);
      } else if (bdImg && bdImg.complete && bdImg.naturalWidth) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, 480, 360);
        ctx.drawImage(bdImg, 0, 0, 480, 360);
      } else if (state.backdrop.current === "backdrop_grid") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, 480, 360);
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1;
        for (let x = 0; x < 480; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 360); ctx.stroke(); }
        for (let y = 0; y < 360; y += 20) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(480, y); ctx.stroke(); }
        ctx.strokeStyle = "#cbd5e1";
        ctx.beginPath(); ctx.moveTo(240, 0); ctx.lineTo(240, 360); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, 180); ctx.lineTo(480, 180); ctx.stroke();
      } else if (state.backdrop.current === "backdrop_blue_sky" || state.backdrop.current === "backdrop2") {
        ctx.fillStyle = "#dff4ff"; ctx.fillRect(0, 0, 480, 360);
        ctx.fillStyle = "#b8e986"; ctx.fillRect(0, 260, 480, 100);
        ctx.fillStyle = "#ffd93d"; ctx.beginPath(); ctx.arc(420, 60, 28, 0, Math.PI * 2); ctx.fill();
      } else if (state.backdrop.current === "backdrop3") {
        ctx.fillStyle = "#162447"; ctx.fillRect(0, 0, 480, 360);
        ctx.fillStyle = "#fff4bd"; ctx.beginPath(); ctx.arc(410, 65, 30, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#162447"; ctx.beginPath(); ctx.arc(422, 55, 28, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, 480, 360);
      }

      // 1b. Gambar Lapisan Pen
      ctx.drawImage(penCanvas, 0, 0);

      // 2. Gambar Sprite
      if (state.sprite.visible !== false) {
        ctx.save();
        const screenX = 240 + state.sprite.x;
        const screenY = 180 - state.sprite.y;
        ctx.translate(screenX, screenY);

        const rotStyle = state.sprite.rotationStyle || "all-around";
        const dir = state.sprite.direction ?? 90;
        if (rotStyle === "all-around") {
          ctx.rotate((dir - 90) * Math.PI / 180);
        } else if (rotStyle === "left-right") {
          const normDir = ((dir % 360) + 360) % 360;
          if (normDir > 180 || normDir < 0) ctx.scale(-1, 1);
        }

        const scale = (state.sprite.size || 100) / 100;
        ctx.scale(scale, scale);

        const effects = state.sprite.graphicEffects || {};
        const ghost = Math.max(0, Math.min(100, Number(effects.ghost) || 0));
        const colorEff = Number(effects.color) || 0;
        const brightEff = Math.max(-100, Math.min(100, Number(effects.brightness) || 0));
        const fisheye = Math.max(-50, Math.min(200, Number(effects.fisheye) || 0));
        const whirl = Number(effects.whirl) || 0;

        ctx.globalAlpha = 1 - ghost / 100;
        const filters = [];
        if (colorEff !== 0) filters.push("hue-rotate(" + (colorEff * 1.8) + "deg)");
        if (brightEff !== 0) filters.push("brightness(" + Math.max(0, 1 + brightEff / 100) + ")");
        ctx.filter = filters.length ? filters.join(" ") : "none";
        if (fisheye !== 0) {
          const fs = 1 + fisheye / 500;
          ctx.scale(fs, 1 / Math.max(0.5, fs));
        }
        if (whirl !== 0) {
          ctx.rotate((whirl * Math.PI) / 360);
        }

        const costumeKey = state.sprite.costume || "costume1";
        const cImg = costumeImages[costumeKey] || Object.values(costumeImages)[0];
        if (cImg && cImg.complete && cImg.naturalWidth) {
          if (ASSETS && ASSETS.canvasFlags && ASSETS.canvasFlags[costumeKey]) {
            const w = cImg.naturalWidth || 480;
            const h = cImg.naturalHeight || 360;
            const baseRef = Math.min(w, h) - 80;
            const drawScale = 84 / (baseRef > 0 ? baseRef : 280);
            const dw = w * drawScale;
            const dh = h * drawScale;
            ctx.drawImage(cImg, -dw / 2, -dh / 2, dw, dh);
          } else {
            ctx.drawImage(cImg, -42, -42, 84, 84);
          }
        } else {
          // Fallback jika gambar kostum belum termuat
          let catColor = "#FFAB19";
          if (costumeKey === "costume2") catColor = "#FF4C4C";
          if (costumeKey === "costume3") catColor = "#4C97FF";

          ctx.fillStyle = catColor;
          ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.moveTo(-14, -14); ctx.lineTo(-24, -32); ctx.lineTo(-4, -22); ctx.fill();
          ctx.beginPath(); ctx.moveTo(14, -14); ctx.lineTo(24, -32); ctx.lineTo(4, -22); ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.arc(-8, -4, 5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(8, -4, 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#1e293b";
          ctx.beginPath(); ctx.arc(-7, -4, 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(7, -4, 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(0, 3, 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(-10, 2); ctx.lineTo(-24, 0); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-10, 6); ctx.lineTo(-24, 8); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(10, 2); ctx.lineTo(24, 0); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(10, 6); ctx.lineTo(24, 8); ctx.stroke();
        }
        ctx.restore();

        // Gelembung Bicara / Pikir
        if (state.sprite.sayText) {
          ctx.save();
          ctx.font = "bold 13px sans-serif";
          const textStr = String(state.sprite.sayText);
          const tw = ctx.measureText(textStr).width;
          const bw = Math.max(tw + 24, 64);
          const bh = 30;
          const bx = Math.max(8, Math.min(480 - bw - 8, screenX - bw / 2));
          const by = Math.max(8, screenY - 68);
          const isThink = state.sprite.bubbleType === "think";

          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = isThink ? "#64748b" : "#334155";
          ctx.lineWidth = 2;
          if (isThink) ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.roundRect(bx, by, bw, bh, isThink ? 14 : 10);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);

          if (isThink) {
            ctx.fillStyle = "#ffffff";
            ctx.beginPath(); ctx.arc(screenX - 4, by + bh + 6, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.arc(screenX - 10, by + bh + 13, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          } else {
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.moveTo(screenX - 6, by + bh - 1);
            ctx.lineTo(screenX - 10, by + bh + 8);
            ctx.lineTo(screenX + 4, by + bh - 1);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(screenX - 6, by + bh);
            ctx.lineTo(screenX - 10, by + bh + 8);
            ctx.lineTo(screenX + 4, by + bh);
            ctx.stroke();
          }

          ctx.fillStyle = "#0f172a";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(textStr, bx + bw / 2, by + bh / 2);
          ctx.restore();
        }
      }

      // 3. Monitor Variabel & Daftar di pojok kiri atas
      const varMeta = state.variableMeta || {};
      const visibleVars = Object.keys(state.variables || {}).filter(k => !varMeta[k] || varMeta[k].visible !== false);
      let vy = 10;
      if (visibleVars.length > 0) {
        ctx.save();
        ctx.font = "bold 11px sans-serif";
        visibleVars.slice(0, 5).forEach(k => {
          const valStr = String(state.variables[k] ?? 0);
          const lbl = k + ":";
          const lw = ctx.measureText(lbl).width;
          const vw = Math.max(ctx.measureText(valStr).width + 12, 24);
          const boxW = lw + vw + 18;
          ctx.fillStyle = "rgba(255,255,255,0.92)";
          ctx.strokeStyle = "#cbd5e1";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(10, vy, boxW, 22, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#334155";
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(lbl, 16, vy + 11);
          ctx.fillStyle = "#ff8c1a";
          ctx.beginPath();
          ctx.roundRect(16 + lw + 6, vy + 3, vw, 16, 4);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.fillText(valStr, 16 + lw + 6 + vw / 2, vy + 11);
          vy += 26;
        });
        ctx.restore();
      }

      const lMeta = state.listMeta || {};
      const visibleLists = Object.keys(state.lists || {}).filter(k => !lMeta[k] || lMeta[k].visible !== false);
      if (visibleLists.length > 0) {
        ctx.save();
        ctx.font = "bold 11px sans-serif";
        let lx = 10;
        visibleLists.slice(0, 2).forEach(k => {
          const arr = state.lists[k] || [];
          const shown = arr.slice(0, 5);
          const boxW = 124;
          const boxH = 24 + Math.max(1, shown.length) * 18 + 8;
          ctx.fillStyle = "rgba(255,255,255,0.94)";
          ctx.strokeStyle = "#cbd5e1";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(lx, vy, boxW, boxH, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#334155";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(k + " (" + arr.length + ")", lx + boxW / 2, vy + 12);
          ctx.font = "11px sans-serif";
          if (shown.length === 0) {
            ctx.fillStyle = "#94a3b8";
            ctx.fillText("(kosong)", lx + boxW / 2, vy + 32);
          } else {
            shown.forEach((item, idx) => {
              const iy = vy + 24 + idx * 18;
              ctx.fillStyle = "#ff661a";
              ctx.beginPath();
              ctx.roundRect(lx + 6, iy, boxW - 12, 15, 3);
              ctx.fill();
              ctx.fillStyle = "#ffffff";
              ctx.textAlign = "left";
              const txt = String(idx + 1) + ". " + String(item);
              ctx.fillText(txt.length > 16 ? txt.slice(0, 15) + "…" : txt, lx + 11, iy + 8);
            });
          }
          ctx.font = "bold 11px sans-serif";
          lx += boxW + 8;
        });
        ctx.restore();
      }
    }

    // Evaluasi Nilai Input
    function evalValue(inp) {
      if (!inp) return "";
      if (inp.isReporter && inp.reporter) {
        return evalBlock(inp.reporter);
      }
      return inp.value !== undefined ? inp.value : "";
    }

    function truthyScratch(v) {
      if (typeof v === "boolean") return v;
      if (typeof v === "number") return v !== 0 && !Number.isNaN(v);
      const s = String(v ?? "").trim().toLowerCase();
      return s !== "" && s !== "false" && s !== "0";
    }

    function evalBlock(b) {
      if (!b) return "";
      const val0 = evalValue(b.inputs && b.inputs[0]);
      const val1 = evalValue(b.inputs && b.inputs[1]);
      const dd0 = (b.dropdowns && b.dropdowns[0] && b.dropdowns[0].value) || "";
      switch (b.type) {
        case "op_add":
        case "operator_add": return (parseFloat(val0) || 0) + (parseFloat(val1) || 0);
        case "op_subtract":
        case "operator_subtract": return (parseFloat(val0) || 0) - (parseFloat(val1) || 0);
        case "op_multiply":
        case "operator_multiply": return (parseFloat(val0) || 0) * (parseFloat(val1) || 0);
        case "op_divide":
        case "operator_divide": return (parseFloat(val1) !== 0) ? (parseFloat(val0) || 0) / (parseFloat(val1) || 0) : "Infinity";
        case "op_random":
        case "operator_random": {
          const n0 = parseFloat(val0), n1 = parseFloat(val1);
          const lo = Number.isNaN(n0) ? 1 : n0;
          const hi = Number.isNaN(n1) ? 10 : n1;
          return Number.isInteger(lo) && Number.isInteger(hi)
            ? Math.floor(Math.random() * (Math.abs(hi - lo) + 1)) + Math.min(lo, hi)
            : Math.random() * (hi - lo) + lo;
        }
        case "op_join":
        case "operator_join": return String(val0) + String(val1);
        case "op_letter":
        case "operator_letter_of": return String(val1).charAt(Math.max(0, (parseInt(val0, 10) || 1) - 1)) || "";
        case "op_length":
        case "operator_length": return String(val0).length;
        case "op_contains":
        case "operator_contains": return String(val0).toLowerCase().includes(String(val1).toLowerCase());
        case "op_mod": return (parseFloat(val1) !== 0) ? (parseFloat(val0) || 0) % (parseFloat(val1) || 1) : 0;
        case "op_round": return Math.round(parseFloat(val0) || 0);
        case "op_math": {
          const n = parseFloat(val0) || 0;
          const rad = n * Math.PI / 180;
          switch (dd0) {
            case "abs": return Math.abs(n);
            case "floor": return Math.floor(n);
            case "ceil": return Math.ceil(n);
            case "sqrt": return Math.sqrt(n);
            case "sin": return Math.sin(rad);
            case "cos": return Math.cos(rad);
            case "tan": return Math.tan(rad);
            case "asin": return Math.asin(n) * 180 / Math.PI;
            case "acos": return Math.acos(n) * 180 / Math.PI;
            case "atan": return Math.atan(n) * 180 / Math.PI;
            case "ln": return Math.log(n);
            case "log": return Math.log10 ? Math.log10(n) : Math.log(n) / Math.LN10;
            case "e": return Math.exp(n);
            case "10pow": return Math.pow(10, n);
            default: return n;
          }
        }
        case "op_gt":
        case "operator_gt": {
          const n0 = Number(val0), n1 = Number(val1);
          return (String(val0).trim() !== "" && String(val1).trim() !== "" && Number.isFinite(n0) && Number.isFinite(n1))
            ? n0 > n1
            : String(val0).toLowerCase() > String(val1).toLowerCase();
        }
        case "op_lt":
        case "operator_lt": {
          const n0 = Number(val0), n1 = Number(val1);
          return (String(val0).trim() !== "" && String(val1).trim() !== "" && Number.isFinite(n0) && Number.isFinite(n1))
            ? n0 < n1
            : String(val0).toLowerCase() < String(val1).toLowerCase();
        }
        case "op_eq":
        case "operator_equals": return String(val0).toLowerCase() === String(val1).toLowerCase();
        case "op_and":
        case "operator_and": return truthyScratch(val0) && truthyScratch(val1);
        case "op_or":
        case "operator_or": return truthyScratch(val0) || truthyScratch(val1);
        case "op_not":
        case "operator_not": return !truthyScratch(val0);
        case "reporter_x":
        case "x_position": return Math.round(state.sprite.x);
        case "reporter_y":
        case "y_position": return Math.round(state.sprite.y);
        case "reporter_direction":
        case "direction": return Math.round(state.sprite.direction);
        case "reporter_size": return Math.round(state.sprite.size || 100);
        case "reporter_costume": {
          const keys = Object.keys(costumeImages);
          return dd0 === "number" ? (keys.indexOf(state.sprite.costume) + 1 || 1) : state.sprite.costume;
        }
        case "reporter_backdrop": {
          return dd0 === "number" ? (backdropOrder.indexOf(state.backdrop.current) + 1 || 1) : state.backdrop.current;
        }
        case "reporter_volume": return soundState.volume ?? 100;
        case "touching": {
          if (dd0 === "edge") return Math.abs(state.sprite.x) >= 220 || Math.abs(state.sprite.y) >= 160;
          if (dd0 === "mouse") return Math.hypot(mouseStage.x - state.sprite.x, mouseStage.y - state.sprite.y) < 35 * ((state.sprite.size || 100) / 100);
          return false;
        }
        case "touching_color":
        case "color_touching_color": return false;
        case "distance_to": return Math.round(Math.hypot(mouseStage.x - state.sprite.x, mouseStage.y - state.sprite.y));
        case "answer": return state.answer ?? "";
        case "key_pressed": {
          if (dd0 === "any") return pressedKeys.size > 0;
          return pressedKeys.has(dd0) || pressedKeys.has(String(dd0 || "").toLowerCase());
        }
        case "mouse_down": return isMouseDown;
        case "mouse_x": return Math.round(mouseStage.x);
        case "mouse_y": return Math.round(mouseStage.y);
        case "loudness": return 0;
        case "timer": return Math.round(((performance.now() - timerStart) / 1000) * 100) / 100;
        case "current": {
          const d = new Date();
          const map = { year: d.getFullYear(), month: d.getMonth() + 1, date: d.getDate(), day: d.getDay() + 1, hour: d.getHours(), minute: d.getMinutes(), second: d.getSeconds() };
          return map[dd0] ?? d.getFullYear();
        }
        case "days_since_2000": return (Date.now() - Date.UTC(2000, 0, 1)) / 86400000;
        case "online": return navigator.onLine;
        case "username": return PROJECT.username || "";
        case "backdrop_of": {
          if (dd0 === "number") return backdropOrder.indexOf(state.backdrop.current) + 1 || 1;
          if (dd0 === "volume") return soundState.volume ?? 100;
          if (dd0 === "my variable") return state.variables["my variable"] ?? "";
          return state.backdrop.current;
        }
        case "var_reporter": return state.variables[b.customName || dd0 || val0] ?? 0;
        case "list_reporter": return (state.lists[b.customName || dd0 || Object.keys(state.lists)[0]] || []).join(" ");
        case "list_length": return (state.lists[dd0 || Object.keys(state.lists)[0]] || []).length;
        case "list_item": {
          const arr = state.lists[dd0 || Object.keys(state.lists)[0]] || [];
          const idx = Math.floor(Number(val0)) - 1;
          return (idx >= 0 && idx < arr.length) ? arr[idx] : "";
        }
        case "list_contains": return (state.lists[dd0 || Object.keys(state.lists)[0]] || []).some(v => String(v).toLowerCase() === String(val0).toLowerCase());
        case "phys_vy": return Math.round(((state.physics && state.physics.vy) || 0) * 10) / 10;
        case "phys_on_ground": {
          const gy = (state.physics && typeof state.physics.groundY === "number") ? state.physics.groundY : -120;
          return !!(state.sprite && state.sprite.y <= gy + 1);
        }
        case "ai_gesture_is": return !!(state.aiVision && state.aiVision.gesture === (dd0 || "open"));
        case "ai_hand_x": return (state.aiVision && state.aiVision.handX) || 0;
        case "ai_hand_y": return (state.aiVision && state.aiVision.handY) || 0;
        case "ai_last_speech": return (state.aiVision && state.aiVision.lastSpeech) || "";
        case "music_get_tempo": return (state.music && state.music.tempo) || 60;
        case "translate_text": return "[" + String(dd0 || "sv").toUpperCase() + "] " + String(val0 || "hello");
        case "translate_lang": return (state.tts && state.tts.lang) || "Indonesian";
        case "video_motion": return (state.videoSensing && state.videoSensing.motion) || 0;
        case "face_is_detected": return false;
        case "face_tilt": return 0;
        case "face_size": return 100;
        case "godirect_force":
        case "godirect_tilt":
        case "godirect_accel": return 0;
        case "godirect_is_tilted":
        case "godirect_is_falling": return false;
        default: return "";
      }
    }

    const wait = (ms) => new Promise(res => setTimeout(res, ms));
    let runEpoch = 0;
    let timerStart = performance.now();
    const triggeredTimers = new Set();

    async function runStackBlocks(blocks, startIndex, epoch) {
      for (let i = startIndex; i < blocks.length; i++) {
        if (epoch !== runEpoch) break;
        const res = await executeBlock(blocks[i], epoch);
        if (res === "__STOP_SCRIPT__") break;
        await wait(25);
      }
    }

    async function triggerBroadcast(msg, waitForEnd, epoch) {
      const target = String(msg || "").trim();
      const stacks = (PROJECT.stacks || []).filter(s => Array.isArray(s.blocks) && s.blocks.length > 0);
      const matched = stacks.filter(s => {
        const first = s.blocks[0];
        if (!first || first.type !== "when_receive") return false;
        const m = (first.dropdowns && first.dropdowns[0] && first.dropdowns[0].value) || (first.inputs && first.inputs[0] && first.inputs[0].value) || "";
        return m === target;
      });
      const jobs = matched.map(s => runStackBlocks(s.blocks, 1, epoch));
      if (waitForEnd) await Promise.all(jobs);
    }

    function triggerBackdropSwitch(bdName, epoch) {
      const stacks = (PROJECT.stacks || []).filter(s => Array.isArray(s.blocks) && s.blocks.length > 0);
      stacks.forEach(s => {
        const first = s.blocks[0];
        if (!first || first.type !== "when_backdrop_switches") return;
        const targetBd = (first.dropdowns && first.dropdowns[0] && first.dropdowns[0].value) || "";
        if (targetBd === bdName) runStackBlocks(s.blocks, 1, epoch);
      });
    }

    async function executeBlock(b, epoch) {
      const activeEpoch = epoch !== undefined ? epoch : runEpoch;
      if (!b || activeEpoch !== runEpoch) return;
      const val0 = evalValue(b.inputs && b.inputs[0]);
      const val1 = evalValue(b.inputs && b.inputs[1]);
      const val2 = evalValue(b.inputs && b.inputs[2]);
      const dd0 = (b.dropdowns && b.dropdowns[0] && b.dropdowns[0].value) || "";
      const prevX = state.sprite.x;
      const prevY = state.sprite.y;

      switch (b.type) {
        case "move_steps": {
          const steps = parseFloat(val0) || 0;
          const rad = (state.sprite.direction ?? 90) * Math.PI / 180;
          state.sprite.x += Math.sin(rad) * steps;
          state.sprite.y += Math.cos(rad) * steps;
          break;
        }
        case "turn_right": {
          state.sprite.direction = ((state.sprite.direction ?? 90) + (parseFloat(val0) || 15)) % 360;
          break;
        }
        case "turn_left": {
          state.sprite.direction = ((state.sprite.direction ?? 90) - (parseFloat(val0) || 15)) % 360;
          break;
        }
        case "goto_random": {
          if (dd0 === "mouse") {
            state.sprite.x = Math.round(mouseStage.x);
            state.sprite.y = Math.round(mouseStage.y);
          } else {
            state.sprite.x = Math.round(Math.random() * 400 - 200);
            state.sprite.y = Math.round(Math.random() * 280 - 140);
          }
          break;
        }
        case "goto_xy": {
          state.sprite.x = parseFloat(val0) || 0;
          state.sprite.y = parseFloat(val1) || 0;
          break;
        }
        case "glide_random":
        case "glide_xy": {
          const secs = Math.max(0.05, parseFloat(val0) || 1);
          let tx, ty;
          if (b.type === "glide_random") {
            if (dd0 === "mouse") {
              tx = Math.round(mouseStage.x);
              ty = Math.round(mouseStage.y);
            } else {
              tx = Math.round(Math.random() * 400 - 200);
              ty = Math.round(Math.random() * 280 - 140);
            }
          } else {
            tx = parseFloat(val1) || 0;
            ty = parseFloat(val2) || 0;
          }
          const sx = state.sprite.x, sy = state.sprite.y;
          const steps = Math.max(1, Math.round(secs * 30));
          for (let s = 1; s <= steps; s++) {
            if (activeEpoch !== runEpoch) break;
            const p = s / steps;
            const gx = state.sprite.x;
            const gy = state.sprite.y;
            state.sprite.x = sx + (tx - sx) * p;
            state.sprite.y = sy + (ty - sy) * p;
            if (state.pen.isDown) drawPenLine(gx, gy, state.sprite.x, state.sprite.y);
            drawStage();
            await wait((secs * 1000) / steps);
          }
          break;
        }
        case "set_x": state.sprite.x = parseFloat(val0) || 0; break;
        case "change_x": state.sprite.x += parseFloat(val0) || 0; break;
        case "set_y": state.sprite.y = parseFloat(val0) || 0; break;
        case "change_y": state.sprite.y += parseFloat(val0) || 0; break;
        case "point_direction": state.sprite.direction = parseFloat(val0) || 90; break;
        case "point_towards": {
          if (dd0 === "random") {
            state.sprite.direction = Math.round(Math.random() * 360 - 180);
          } else {
            const dx = mouseStage.x - state.sprite.x;
            const dy = mouseStage.y - state.sprite.y;
            if (dx !== 0 || dy !== 0) {
              state.sprite.direction = Math.round(Math.atan2(dx, dy) * 180 / Math.PI);
            }
          }
          break;
        }
        case "if_edge": {
          let hitX = false, hitY = false;
          if (state.sprite.x > 215) { state.sprite.x = 215; hitX = true; }
          if (state.sprite.x < -215) { state.sprite.x = -215; hitX = true; }
          if (state.sprite.y > 155) { state.sprite.y = 155; hitY = true; }
          if (state.sprite.y < -155) { state.sprite.y = -155; hitY = true; }
          if (hitX) state.sprite.direction = (360 - (state.sprite.direction ?? 90)) % 360;
          if (hitY) state.sprite.direction = (180 - (state.sprite.direction ?? 90) + 360) % 360;
          break;
        }
        case "set_rotation_style": {
          state.sprite.rotationStyle = dd0 || "all-around";
          break;
        }
        case "say_for_secs": {
          state.sprite.bubbleType = "say";
          state.sprite.sayText = String(val0);
          drawStage();
          await wait((parseFloat(val1) || 2) * 1000);
          if (epoch === undefined || epoch === runEpoch) state.sprite.sayText = "";
          break;
        }
        case "say": {
          state.sprite.bubbleType = "say";
          state.sprite.sayText = String(val0);
          break;
        }
        case "think_for_secs": {
          state.sprite.bubbleType = "think";
          state.sprite.sayText = String(val0);
          drawStage();
          await wait((parseFloat(val1) || 2) * 1000);
          if (epoch === undefined || epoch === runEpoch) state.sprite.sayText = "";
          break;
        }
        case "think": {
          state.sprite.bubbleType = "think";
          state.sprite.sayText = String(val0);
          break;
        }
        case "switch_costume": state.sprite.costume = dd0 || val0 || "costume1"; break;
        case "next_costume": {
          const keys = Object.keys(costumeImages);
          const costumes = keys.length ? keys : ["costume1", "costume2"];
          const idx = costumes.indexOf(state.sprite.costume);
          state.sprite.costume = costumes[(idx + 1) % costumes.length];
          break;
        }
        case "switch_backdrop": {
          state.backdrop.current = dd0 || val0 || "backdrop1";
          triggerBackdropSwitch(state.backdrop.current, activeEpoch);
          break;
        }
        case "next_backdrop": {
          const idx = backdropOrder.indexOf(state.backdrop.current);
          state.backdrop.current = backdropOrder[(idx + 1) % backdropOrder.length];
          triggerBackdropSwitch(state.backdrop.current, activeEpoch);
          break;
        }
        case "change_size": state.sprite.size = Math.max(10, (state.sprite.size || 100) + (parseFloat(val0) || 10)); break;
        case "set_size": state.sprite.size = Math.max(10, parseFloat(val0) || 100); break;
        case "show": state.sprite.visible = true; break;
        case "hide": state.sprite.visible = false; break;
        case "change_graphic_effect": {
          const eff = dd0 || "color";
          state.sprite.graphicEffects = state.sprite.graphicEffects || {};
          state.sprite.graphicEffects[eff] = (Number(state.sprite.graphicEffects[eff]) || 0) + (parseFloat(val0) || 0);
          break;
        }
        case "set_graphic_effect": {
          const eff = dd0 || "color";
          state.sprite.graphicEffects = state.sprite.graphicEffects || {};
          state.sprite.graphicEffects[eff] = parseFloat(val0) || 0;
          break;
        }
        case "clear_graphic_effects":
          state.sprite.graphicEffects = {};
          break;
        case "go_to_front":
          state.sprite.layer = 999;
          break;
        case "go_back_layers":
          state.sprite.layer = Math.max(0, (state.sprite.layer || 0) - (parseInt(val0, 10) || 1));
          break;
        case "play_sound_until_done":
          await playSoundEffect(true, dd0 || "Meow");
          break;
        case "start_sound":
        case "play_sound":
          playSoundEffect(false, dd0 || "Meow");
          break;
        case "stop_all_sounds":
          stopAllPlayerSounds();
          break;
        case "change_volume":
          soundState.volume = Math.max(0, Math.min(100, (soundState.volume ?? 100) + (parseFloat(val0) || 0)));
          break;
        case "set_volume": {
          const v = parseFloat(val0);
          soundState.volume = Math.max(0, Math.min(100, Number.isNaN(v) ? 100 : v));
          break;
        }
        case "change_sound_effect":
          if ((dd0 || "pitch") === "pitch") soundState.pitch = (soundState.pitch || 0) + (parseFloat(val0) || 0);
          else soundState.pan = Math.max(-100, Math.min(100, (soundState.pan || 0) + (parseFloat(val0) || 0)));
          break;
        case "set_sound_effect":
          if ((dd0 || "pitch") === "pitch") soundState.pitch = parseFloat(val0) || 0;
          else soundState.pan = Math.max(-100, Math.min(100, parseFloat(val0) || 0));
          break;
        case "clear_sound_effects":
          soundState.pitch = 0;
          soundState.pan = 0;
          break;
        case "wait_secs":
        case "wait_seconds": {
          const sec = parseFloat(val0);
          await wait((Number.isNaN(sec) ? 1 : Math.max(0, sec)) * 1000);
          break;
        }
        case "repeat": {
          const parsed = parseInt(val0, 10);
          const times = Math.max(0, Number.isNaN(parsed) ? 1 : parsed);
          const innerBlocks = (b.branches && b.branches[0]) || [];
          for (let r = 0; r < times; r++) {
            if (activeEpoch !== runEpoch) break;
            for (const child of innerBlocks) {
              const res = await executeBlock(child, activeEpoch);
              if (res === "__STOP_SCRIPT__") return "__STOP_SCRIPT__";
            }
            await wait(16);
          }
          break;
        }
        case "forever": {
          const innerBlocks = (b.branches && b.branches[0]) || [];
          while (activeEpoch === runEpoch) {
            for (const child of innerBlocks) {
              const res = await executeBlock(child, activeEpoch);
              if (res === "__STOP_SCRIPT__") return "__STOP_SCRIPT__";
            }
            await wait(16);
          }
          break;
        }
        case "if": {
          const cond = truthyScratch(evalValue(b.inputs && b.inputs[0]));
          if (cond) {
            const innerBlocks = (b.branches && b.branches[0]) || [];
            for (const child of innerBlocks) {
              const res = await executeBlock(child, activeEpoch);
              if (res === "__STOP_SCRIPT__") return "__STOP_SCRIPT__";
            }
          }
          break;
        }
        case "if_else": {
          const cond = truthyScratch(evalValue(b.inputs && b.inputs[0]));
          const ifBlocks = (b.branches && b.branches[0]) || [];
          const elseBlocks = (b.branches && b.branches[1]) || [];
          const target = cond ? ifBlocks : elseBlocks;
          for (const child of target) {
            const res = await executeBlock(child, activeEpoch);
            if (res === "__STOP_SCRIPT__") return "__STOP_SCRIPT__";
          }
          break;
        }
        case "wait_until": {
          while (activeEpoch === runEpoch && !truthyScratch(evalValue(b.inputs && b.inputs[0]))) {
            await wait(40);
          }
          break;
        }
        case "repeat_until": {
          const innerBlocks = (b.branches && b.branches[0]) || [];
          while (activeEpoch === runEpoch && !truthyScratch(evalValue(b.inputs && b.inputs[0]))) {
            for (const child of innerBlocks) {
              const res = await executeBlock(child, activeEpoch);
              if (res === "__STOP_SCRIPT__") return "__STOP_SCRIPT__";
            }
            await wait(16);
          }
          break;
        }
        case "create_clone": {
          state.lastClone = Object.assign({}, state.sprite);
          break;
        }
        case "delete_clone": {
          state.sprite.visible = false;
          break;
        }
        case "ask_wait": {
          const ans = await new Promise((resolve) => {
            const bd = document.createElement("div");
            bd.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.5);display:flex;align-items:center;justify-content:center;padding:16px;";
            const card = document.createElement("div");
            card.style.cssText = "width:100%;max-width:360px;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 18px 40px rgba(0,0,0,0.28);font-family:inherit;";
            card.innerHTML = '<div style="background:#8b4bd6;color:#fff;padding:12px 16px;font-weight:700;font-size:15px;">Pertanyaan</div><div style="padding:16px;"><div style="font-size:14px;color:#334155;margin-bottom:10px;" class="qtxt"></div><input type="text" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1.5px solid #cbd5e1;border-radius:8px;font-size:14px;margin-bottom:12px;"><div style="display:flex;justify-content:flex-end;gap:8px;"><button type="button" class="qcancel" style="padding:8px 14px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;font-weight:600;">Batal</button><button type="button" class="qok" style="padding:8px 16px;border-radius:8px;border:none;background:#8b4bd6;color:#fff;cursor:pointer;font-weight:700;">OK</button></div></div>';
            card.querySelector(".qtxt").textContent = String(val0 || "Masukkan jawabanmu:");
            const inp = card.querySelector("input");
            const done = (v) => { bd.remove(); resolve(v); };
            card.querySelector(".qcancel").onclick = () => done("");
            card.querySelector(".qok").onclick = () => done(inp.value);
            inp.addEventListener("keydown", (e) => { if (e.key === "Enter") done(inp.value); });
            bd.appendChild(card);
            document.body.appendChild(bd);
            setTimeout(() => inp.focus(), 10);
          });
          state.answer = ans ?? "";
          break;
        }
        case "reset_timer": {
          timerStart = performance.now();
          triggeredTimers.clear();
          break;
        }
        case "set_drag_mode": {
          state.dragMode = dd0 === "draggable" ? "draggable" : "not-draggable";
          break;
        }
        case "broadcast":
          triggerBroadcast(dd0 || val0, false, activeEpoch);
          break;
        case "broadcast_wait":
          await triggerBroadcast(dd0 || val0, true, activeEpoch);
          break;
        case "set_var":
        case "set_variable": {
          const vName = dd0 || b.customName || val0;
          state.variables[vName] = (b.inputs && b.inputs.length > 1) ? val1 : val0;
          if (!state.variableMeta[vName]) state.variableMeta[vName] = { visible: true };
          break;
        }
        case "change_var":
        case "change_variable": {
          const vName = dd0 || b.customName || val0;
          const delta = (b.inputs && b.inputs.length > 1) ? val1 : val0;
          state.variables[vName] = (parseFloat(state.variables[vName]) || 0) + (parseFloat(delta) || 1);
          if (!state.variableMeta[vName]) state.variableMeta[vName] = { visible: true };
          break;
        }
        case "show_var": {
          const vName = dd0 || "my variable";
          state.variableMeta[vName] = Object.assign({}, state.variableMeta[vName], { visible: true });
          break;
        }
        case "hide_var": {
          const vName = dd0 || "my variable";
          state.variableMeta[vName] = Object.assign({}, state.variableMeta[vName], { visible: false });
          break;
        }
        case "delete_list_all": {
          const lName = dd0 || Object.keys(state.lists)[0];
          if (lName && state.lists[lName]) state.lists[lName] = [];
          break;
        }
        case "list_add": {
          const lName = dd0 || Object.keys(state.lists)[0];
          if (lName) {
            if (!state.lists[lName]) state.lists[lName] = [];
            state.lists[lName].push(val0 ?? "");
          }
          break;
        }
        case "list_delete_item": {
          const lName = dd0 || Object.keys(state.lists)[0];
          const idx = Math.floor(Number(val0));
          if (lName && state.lists[lName] && Number.isFinite(idx) && idx >= 1 && idx <= state.lists[lName].length) {
            state.lists[lName].splice(idx - 1, 1);
          }
          break;
        }
        case "list_insert": {
          const lName = dd0 || Object.keys(state.lists)[0];
          const idx = Math.max(1, Math.floor(Number(val1) || 1));
          if (lName && state.lists[lName]) {
            state.lists[lName].splice(Math.min(idx - 1, state.lists[lName].length), 0, val0 ?? "");
          }
          break;
        }
        case "list_replace": {
          const lName = dd0 || Object.keys(state.lists)[0];
          const idx = Math.floor(Number(val0));
          if (lName && state.lists[lName] && Number.isFinite(idx) && idx >= 1 && idx <= state.lists[lName].length) {
            state.lists[lName][idx - 1] = val1 ?? "";
          }
          break;
        }
        case "show_list": {
          const lName = dd0 || Object.keys(state.lists)[0];
          if (lName) state.listMeta[lName] = Object.assign({}, state.listMeta[lName], { visible: true });
          break;
        }
        case "hide_list": {
          const lName = dd0 || Object.keys(state.lists)[0];
          if (lName) state.listMeta[lName] = Object.assign({}, state.listMeta[lName], { visible: false });
          break;
        }
        case "define_myblock":
          break;
        case "call_myblock": {
          const mbName = b.customName || dd0 || "";
          const defStack = (PROJECT.stacks || []).find(st =>
            Array.isArray(st.blocks) && st.blocks[0] &&
            st.blocks[0].type === "define_myblock" &&
            st.blocks[0].customName === mbName
          );
          if (defStack) {
            const defHat = defStack.blocks[0];
            const paramDefs = defHat.customInputs || (PROJECT.myBlocks && PROJECT.myBlocks[mbName] && PROJECT.myBlocks[mbName].inputs) || [];
            const prevParams = {};
            const hasParamKey = {};
            paramDefs.forEach((p, idx) => {
              if (!p || !p.name) return;
              hasParamKey[p.name] = Object.prototype.hasOwnProperty.call(state.variables, p.name);
              prevParams[p.name] = state.variables[p.name];
              state.variables[p.name] = evalValue(b.inputs && b.inputs[idx]);
            });
            try {
              for (let mi = 1; mi < defStack.blocks.length; mi++) {
                if (activeEpoch !== runEpoch) break;
                const res = await executeBlock(defStack.blocks[mi], activeEpoch);
                if (res === "__STOP_SCRIPT__") break;
              }
            } finally {
              paramDefs.forEach(p => {
                if (!p || !p.name) return;
                if (hasParamKey[p.name]) state.variables[p.name] = prevParams[p.name];
                else delete state.variables[p.name];
              });
            }
          }
          break;
        }
        case "phys_enable": {
          const g = parseFloat(val0);
          state.physics.gravity = Number.isFinite(g) ? g : 1;
          startPhysicsLoop();
          break;
        }
        case "phys_disable":
          stopPhysicsLoop();
          break;
        case "phys_jump": {
          const pwr = parseFloat(val0);
          state.physics.vy = Number.isFinite(pwr) ? pwr : 12;
          if (!state.physics.enabled) startPhysicsLoop();
          break;
        }
        case "phys_set_vx": {
          const vx = parseFloat(val0);
          const vy = parseFloat(val1);
          state.physics.vx = Number.isFinite(vx) ? vx : 0;
          if (Number.isFinite(vy)) state.physics.vy = vy;
          if (!state.physics.enabled) startPhysicsLoop();
          break;
        }
        case "phys_set_bounce": {
          const bc = parseFloat(val0);
          state.physics.bounce = Number.isFinite(bc) ? Math.max(0, Math.min(1, bc)) : 0.4;
          break;
        }
        case "phys_set_floor": {
          const gy = parseFloat(val0);
          state.physics.groundY = Number.isFinite(gy) ? gy : -120;
          break;
        }
        case "ai_start_camera":
          startAiCamera();
          break;
        case "ai_stop_camera":
          stopAiCamera();
          break;
        case "ai_start_voice":
          startAiVoice();
          break;
        case "ai_stop_voice":
          stopAiVoice();
          break;
        case "music_play_drum": {
          const beats = Math.max(0.01, parseFloat(val0) || 0.25);
          playDrumBeat(dd0 || "1", beats);
          await wait((beats * 60000) / Math.max(20, state.music.tempo || 60));
          break;
        }
        case "music_rest": {
          const beats = Math.max(0.01, parseFloat(val0) || 0.25);
          await wait((beats * 60000) / Math.max(20, state.music.tempo || 60));
          break;
        }
        case "music_play_note": {
          const note = parseFloat(val0);
          const beats = Math.max(0.01, parseFloat(val1) || 0.25);
          playMidiNote(Number.isNaN(note) ? 60 : note, beats);
          await wait((beats * 60000) / Math.max(20, state.music.tempo || 60));
          break;
        }
        case "music_set_instrument":
          state.music.instrument = parseInt(dd0 || val0, 10) || 1;
          break;
        case "music_set_tempo": {
          const t = parseFloat(val0);
          state.music.tempo = Math.max(20, Math.min(500, Number.isNaN(t) ? 60 : t));
          break;
        }
        case "music_change_tempo": {
          const dt = parseFloat(val0);
          state.music.tempo = Math.max(20, Math.min(500, (state.music.tempo || 60) + (Number.isNaN(dt) ? 20 : dt)));
          break;
        }
        case "pen_clear":
          penClear();
          break;
        case "pen_stamp":
          penStamp();
          break;
        case "pen_down":
          state.pen.isDown = true;
          drawPenLine(state.sprite.x, state.sprite.y, state.sprite.x, state.sprite.y);
          break;
        case "pen_up":
          state.pen.isDown = false;
          break;
        case "pen_set_color":
          state.pen.color = String(val0 || "#8cb830");
          break;
        case "pen_change_color":
        case "pen_change_param":
          state.pen.color = "#" + Math.floor(Math.random() * 16777215).toString(16).padStart(6, "0");
          break;
        case "pen_set_param":
          state.pen.color = "#4c97ff";
          break;
        case "pen_set_size":
          state.pen.size = Math.max(1, parseFloat(val0) || 1);
          break;
        case "pen_change_size":
          state.pen.size = Math.max(1, (state.pen.size || 1) + (parseFloat(val0) || 1));
          break;
        case "tts_speak":
          await speakText(val0 || "hello");
          break;
        case "tts_set_voice":
          state.tts.voice = dd0 || val0 || "alto";
          break;
        case "tts_set_language":
          state.tts.lang = dd0 || val0 || "id";
          break;
        case "video_toggle":
          setVideoSensingMode(dd0 || "on");
          break;
        case "video_transparency": {
          const tr = parseFloat(val0);
          state.videoSensing.transparency = Math.max(0, Math.min(100, Number.isNaN(tr) ? 50 : tr));
          if (videoSensingEl) {
            videoSensingEl.style.opacity = String(Math.max(0, Math.min(1, 1 - state.videoSensing.transparency / 100)));
          }
          break;
        }
        case "face_goto_part": {
          const targetMap = {
            nose: { x: 0, y: 0 },
            mouth: { x: 0, y: -35 },
            left_eye: { x: -35, y: 30 },
            right_eye: { x: 35, y: 30 },
            between_eyes: { x: 0, y: 30 },
            left_ear: { x: -65, y: 15 },
            right_ear: { x: 65, y: 15 },
            top_head: { x: 0, y: 70 }
          };
          const pos = targetMap[dd0 || "nose"] || { x: 0, y: 0 };
          state.sprite.x = pos.x;
          state.sprite.y = pos.y;
          break;
        }
        case "face_point_tilt":
          state.sprite.direction = 90;
          break;
        case "face_set_size":
          state.sprite.size = 100;
          break;
        case "microbit_display": {
          const msg = String(val0 || "Hello!");
          if (mbWidget) mbWidget.style.display = "flex";
          if (mbLedDisplay) mbLedDisplay.textContent = msg;
          break;
        }
        case "ev3_motor":
        case "boost_motor":
        case "wedo_motor": {
          const rawS = parseFloat(val0);
          const secs = Math.max(0, Number.isNaN(rawS) ? 1 : rawS);
          if (secs > 0) await wait(secs * 1000);
          break;
        }
        case "stop":
        case "stop_all": {
          if (dd0 === "this-script") return "__STOP_SCRIPT__";
          if (dd0 === "other-scripts") break;
          stopExecution();
          break;
        }
        default: {
          if (b.type && b.type.startsWith("call_myblock_")) {
            const mbName = b.customName || dd0 || b.type.replace("call_myblock_", "");
            await executeBlock(Object.assign({}, b, { type: "call_myblock", customName: mbName }), activeEpoch);
          }
          break;
        }
      }
      if (state.pen && state.pen.isDown && (state.sprite.x !== prevX || state.sprite.y !== prevY)) {
        drawPenLine(prevX, prevY, state.sprite.x, state.sprite.y);
      }
      drawStage();
    }

    async function runProgram() {
      if (isRunning) stopExecution();
      initAudio();
      runEpoch++;
      timerStart = performance.now();
      triggeredTimers.clear();
      const myEpoch = runEpoch;
      isRunning = true;
      runStatus.textContent = "🟢 Berjalan...";
      drawStage();

      const stacks = (PROJECT.stacks || []).filter(s => Array.isArray(s.blocks) && s.blocks.length > 0);
      const flagStacks = stacks.filter(s => {
        const first = s.blocks[0];
        if (first && (first.type === "define_myblock" || first.type === "video_when_motion" || first.type === "microbit_when_btn" || (first.type && (first.type.startsWith("face_when_") || first.type.startsWith("makey_when_") || first.type.startsWith("godirect_when"))))) return false;
        return !first || !first.type || first.type === "when_flag_clicked" || (!first.type.startsWith("when_") && !first.type.startsWith("ai_when_"));
      });
      try {
        await Promise.all(flagStacks.map(s => {
          const first = s.blocks[0];
          const startIndex = (first && first.type && first.type.startsWith("when_")) ? 1 : 0;
          return runStackBlocks(s.blocks, startIndex, myEpoch);
        }));
      } catch (err) {
        console.error("Kesalahan eksekusi:", err);
      } finally {
        if (isRunning && myEpoch === runEpoch) {
          runStatus.textContent = "✓ Selesai";
          isRunning = false;
        }
      }
    }

    setInterval(() => {
      const elapsed = (performance.now() - timerStart) / 1000;
      const stacks = (PROJECT.stacks || []).filter(s => Array.isArray(s.blocks) && s.blocks[0] && s.blocks[0].type === "when_loudness_gt");
      stacks.forEach((s, idx) => {
        if (triggeredTimers.has(idx)) return;
        const first = s.blocks[0];
        const metric = (first.dropdowns && first.dropdowns[0] && first.dropdowns[0].value) || "loudness";
        const threshold = parseFloat(evalValue(first.inputs && first.inputs[0])) || 10;
        if (metric === "timer" && elapsed > threshold) {
          triggeredTimers.add(idx);
          initAudio();
          runStackBlocks(s.blocks, 1, runEpoch);
        }
      });
    }, 150);

    let makeyHistory = [];
    let makeyLastTs = 0;
    const makeyOrderMap = {
      "left up right": ["left", "up", "right"],
      "up down left right": ["up", "down", "left", "right"],
      "konami": ["up", "up", "down", "down", "left", "right", "left", "right"],
      "left right": ["left", "right"],
      "up down": ["up", "down"]
    };

    window.addEventListener("keydown", (e) => {
      const k = e.key === " " ? "space" : e.key;
      pressedKeys.add(k);
      pressedKeys.add(String(k || "").toLowerCase());
      const kLow = e.key === " " ? "space" : String(e.key || "").toLowerCase();
      const stacks = (PROJECT.stacks || []).filter(s => Array.isArray(s.blocks) && s.blocks[0] && (s.blocks[0].type === "when_key_pressed" || s.blocks[0].type === "makey_when_key"));
      let matchedAny = false;
      stacks.forEach(s => {
        const targetKey = ((s.blocks[0].dropdowns && s.blocks[0].dropdowns[0] && s.blocks[0].dropdowns[0].value) || "space").toLowerCase();
        if (targetKey === "any" || targetKey === kLow) {
          matchedAny = true;
          initAudio();
          runStackBlocks(s.blocks, 1, runEpoch);
        }
      });

      if (kLow === "a" || kLow === "b") {
        triggerMicrobitButton(kLow);
      }

      const dirMap = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
      const dirToken = dirMap[e.key] || kLow;
      const nowTs = Date.now();
      if (nowTs - makeyLastTs > 2000) makeyHistory = [];
      makeyLastTs = nowTs;
      makeyHistory.push(dirToken);
      if (makeyHistory.length > 12) makeyHistory.shift();

      const orderStacks = (PROJECT.stacks || []).filter(s => Array.isArray(s.blocks) && s.blocks[0] && s.blocks[0].type === "makey_when_order");
      orderStacks.forEach(s => {
        const seqKey = (s.blocks[0].dropdowns && s.blocks[0].dropdowns[0] && s.blocks[0].dropdowns[0].value) || "left up right";
        const seq = makeyOrderMap[seqKey] || seqKey.split(" ");
        if (makeyHistory.length >= seq.length) {
          const tail = makeyHistory.slice(makeyHistory.length - seq.length);
          if (seq.every((tok, idx) => tail[idx] === tok)) {
            matchedAny = true;
            initAudio();
            runStackBlocks(s.blocks, 1, runEpoch);
          }
        }
      });

      if (matchedAny && [" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
      }
    });

    canvas.addEventListener("click", (e) => {
      if (state.sprite.visible === false) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const sx = ((e.clientX - rect.left) / rect.width) * 480 - 240;
      const sy = 180 - ((e.clientY - rect.top) / rect.height) * 360;
      const hitRadius = 46 * ((state.sprite.size || 100) / 100);
      if (Math.hypot(sx - state.sprite.x, sy - state.sprite.y) > hitRadius) return;
      const stacks = (PROJECT.stacks || []).filter(s => Array.isArray(s.blocks) && s.blocks[0] && s.blocks[0].type === "when_sprite_clicked");
      stacks.forEach(s => {
        initAudio();
        runStackBlocks(s.blocks, 1, runEpoch);
      });
    });

    function stopExecution() {
      runEpoch++;
      isRunning = false;
      stopPhysicsLoop();
      stopAiCamera();
      stopAiVoice();
      setVideoSensingMode("off");
      stopAllPlayerSounds();
      if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (e) {} }
      state.sprite.sayText = "";
      runStatus.textContent = "🛑 Berhenti";
      drawStage();
    }

    function resetProject() {
      stopExecution();
      timerStart = performance.now();
      triggeredTimers.clear();
      if (mbLedDisplay) mbLedDisplay.textContent = "micro:bit";
      const baseSprite = PROJECT.sprite || {};
      state = {
        sprite: Object.assign({ x: 0, y: 0, direction: 90, size: 100, visible: true, costume: "costume1", rotationStyle: "all-around", sayText: "", bubbleType: "say" }, baseSprite, { graphicEffects: Object.assign({}, baseSprite.graphicEffects || {}) }),
        backdrop: Object.assign({ current: "backdrop1" }, PROJECT.backdrop || {}),
        variables: Object.assign({}, PROJECT.variables || {}),
        variableMeta: JSON.parse(JSON.stringify(PROJECT.variableMeta || {})),
        lists: JSON.parse(JSON.stringify(PROJECT.lists || {})),
        listMeta: JSON.parse(JSON.stringify(PROJECT.listMeta || {})),
        answer: "",
        dragMode: PROJECT.dragMode || "not-draggable",
        lastClone: null,
        physics: { enabled: false, gravity: 1, vx: 0, vy: 0, bounce: 0.4, groundY: -120 },
        aiVision: { cameraOn: false, voiceOn: false, gesture: "none", handX: 0, handY: 0, lastSpeech: "" },
        music: Object.assign({ tempo: 60, instrument: 1 }, PROJECT.music || {}),
        pen: { isDown: false, color: "#0000ff", size: 1 },
        tts: Object.assign({ voice: "alto", lang: "id" }, PROJECT.tts || {}),
        videoSensing: { on: false, flipped: false, transparency: 50, motion: 0 }
      };
      penClear();
      soundState = Object.assign({ volume: 100, pitch: 0, pan: 0 }, PROJECT.soundState || {});
      runStatus.textContent = "Siap dimainkan";
      drawStage();
    }

    flagBtn.addEventListener("click", runProgram);
    stopBtn.addEventListener("click", stopExecution);
    restartBtn.addEventListener("click", resetProject);

    function syncFullscreenUI(isFs) {
      if (playerCard) playerCard.classList.toggle("is-fullscreen", isFs);
      if (fsIconExpand) fsIconExpand.style.display = isFs ? "none" : "block";
      if (fsIconCompress) fsIconCompress.style.display = isFs ? "block" : "none";
      if (fullscreenBtn) fullscreenBtn.title = isFs ? "Keluar Layar Penuh (Esc)" : "Layar Penuh";
    }

    if (fullscreenBtn && playerCard) {
      fullscreenBtn.addEventListener("click", async () => {
        const nativeFs = document.fullscreenElement || document.webkitFullscreenElement;
        const isCurrentlyFs = !!nativeFs || playerCard.classList.contains("is-fullscreen");
        if (!isCurrentlyFs) {
          syncFullscreenUI(true);
          try {
            if (playerCard.requestFullscreen) await playerCard.requestFullscreen();
            else if (playerCard.webkitRequestFullscreen) playerCard.webkitRequestFullscreen();
          } catch (e) {}
        } else {
          syncFullscreenUI(false);
          try {
            if (document.fullscreenElement && document.exitFullscreen) await document.exitFullscreen();
            else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen();
          } catch (e) {}
        }
      });
      document.addEventListener("fullscreenchange", () => {
        syncFullscreenUI(!!document.fullscreenElement);
      });
      document.addEventListener("webkitfullscreenchange", () => {
        syncFullscreenUI(!!document.webkitFullscreenElement);
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && playerCard.classList.contains("is-fullscreen") && !document.fullscreenElement) {
          syncFullscreenUI(false);
        }
      });
    }

    btnDownloadJson.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(PROJECT, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = (PROJECT.title || "proyek").replace(/\\s+/g, "-") + ".kka.json";
      a.click();
      URL.revokeObjectURL(url);
    });

    // Inisialisasi awal
    drawStage();
  </script>
</body>
</html>`;
  }
  window.generateHTMLPlayer = generateHTMLPlayer;

  // Ekspor proyek langsung menjadi file .html player standalone
  function exportProjectToHTML(customData) {
    try {
      const data = customData || serializeProject();
      const htmlContent = generateHTMLPlayer(data);
      const cleanTitle = (data.title || "proyek-scratch").replace(/[^\w\s-]/gi, "").trim().replace(/\s+/g, "-");
      const filename = `${cleanTitle || "proyek-scratch"}.html`;

      const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showScratchToast(`HTML Player berhasil diekspor: <strong>${filename}</strong>`, "🌐");
    } catch (err) {
      console.error("Gagal export HTML player:", err);
      scratchDialogAlert("Terjadi kesalahan saat mengekspor ke HTML: " + err.message, "Gagal Ekspor HTML");
    }
  }
  window.exportProjectToHTML = exportProjectToHTML;

  // Konversi file .kka.json dari komputer menjadi .html player
  function convertFileToHTML(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        const parsed = JSON.parse(e.target.result);
        if (!parsed || !Array.isArray(parsed.stacks)) {
          throw new Error("Format file Scratch tidak valid.");
        }
        exportProjectToHTML(parsed);
      } catch (err) {
        console.error("Gagal konversi berkas ke HTML:", err);
        scratchDialogAlert("Gagal mengonversi file ke HTML: " + err.message, "Gagal Konversi");
      }
    };
    reader.readAsText(file);
  }
  window.convertFileToHTML = convertFileToHTML;

  // ---------- EXPORT BERKAS (.json / .kka) ----------
  function exportProjectToFile() {
    try {
      const data = serializeProject();
      const jsonStr = JSON.stringify(data, null, 2);
      const cleanTitle = (data.title || "proyek-scratch").replace(/[^\w\s-]/gi, "").trim().replace(/\s+/g, "-");
      const filename = `${cleanTitle || "proyek-scratch"}.kka.json`;

      const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showScratchToast(`Proyek disimpan ke komputer: <strong>${filename}</strong>`, "💾");
    } catch (err) {
      console.error("Gagal export proyek:", err);
      scratchDialogAlert("Terjadi kesalahan saat menyimpan proyek: " + err.message, "Gagal Menyimpan");
    }
  }
  window.exportProjectToFile = exportProjectToFile;

  // ---------- IMPORT BERKAS DARI KOMPUTER ----------
  function importProjectFromFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        const content = e.target.result;
        const parsed = JSON.parse(content);
        deserializeProject(parsed);
        showScratchToast(`Proyek <strong>${parsed.title || file.name}</strong> berhasil dimuat!`, "📂");
      } catch (err) {
        console.error("Gagal membaca berkas projek:", err);
        scratchDialogAlert("Gagal memuat berkas proyek Scratch: " + err.message, "Gagal Memuat Berkas");
      }
    };
    reader.onerror = function() {
      scratchDialogAlert("Gagal membaca berkas dari komputermu.", "Gagal Membaca Berkas");
    };
    reader.readAsText(file);
  }
  window.importProjectFromFile = importProjectFromFile;

  // ---------- PROYEK BARU ----------
  async function createNewProject() {
    const hasBlocks = state.stacks && state.stacks.length > 0;
    if (hasBlocks) {
      const ok = await scratchDialogConfirm(
        "Ganti isi proyek saat ini?\nSemua blok yang belum disimpan ke komputer akan dibersihkan.",
        "Buat Proyek Baru?",
        "Ya, Buat Baru",
        "Batal",
        true
      );
      if (!ok) return;
    }
    resetProjectState();
    const titleInput = document.getElementById("project-title-input");
    if (titleInput) {
      titleInput.value = "Projek Scratch KKA";
      localStorage.setItem("kka_scratch_project_title", "Projek Scratch KKA");
    }
    showScratchToast("Proyek baru siap! Area kerja bersih.", "✨");
  }
  window.createNewProject = createNewProject;

  // ---------- MODE TURBO ----------
  function toggleTurboMode() {
    state.turboMode = !state.turboMode;
    const turboBadge = document.getElementById("turbo-badge");
    const turboMenuText = document.getElementById("menu-turbo-text");

    if (turboBadge) {
      turboBadge.style.display = state.turboMode ? "inline-flex" : "none";
    }
    if (turboMenuText) {
      turboMenuText.textContent = state.turboMode ? "Matikan Mode Turbo" : "Nyalakan Mode Turbo";
    }

    if (state.turboMode) {
      showScratchToast("Mode Turbo DIAKTIFKAN! Eksekusi super cepat.", "⚡");
    } else {
      showScratchToast("Mode Turbo dinonaktifkan.", "🐢");
    }
  }
  window.toggleTurboMode = toggleTurboMode;

  // ---------- INLINE TAB KOSTUM ALA SCRATCH 3.0 (PAINT EDITOR) ----------
  function initCostumesTab() {
    const tabCostumes = document.getElementById("tab-costumes");
    const tabCode = document.getElementById("tab-code");
    const tabSounds = document.getElementById("tab-sounds");
    const codeArea = document.getElementById("script-area");
    const soundsPanel = document.getElementById("sounds-panel");
    const costumesPanel = document.getElementById("costumes-panel");
    const categoriesSidebar = document.querySelector(".sidebar-categories");
    const palettePanel = document.getElementById("palette-scroll");

    if (!tabCostumes || !costumesPanel) return;

    // Paint Editor State
    let currentTool = "select";
    let fillColor = "#855cd6";
    let outlineColor = "#000000";
    let strokeWidth = 4;
    let zoomLevel = 1.0;
    let isDrawing = false;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    let historyStack = [];
    let redoStack = [];
    let clipboardData = null;

    // Vector Objects & Selection / Reshape State
    let selectedObj = null;
    let selectedObjs = [];
    let selectedNodeIdx = -1;
    let isDraggingSelected = false;
    let pendingSingleSelectHit = null;
    let isMarqueeSelecting = false;
    let marqueeStart = null;
    let isResizing = false;
    let isRotating = false;
    let isDraggingNode = false;
    let activeHandle = null;
    let dragStartPos = { x: 0, y: 0 };
    let initialObjState = null;
    let initialBox = null;

    // Generator Objek Kucing Scratch Vektor
// Vector Cat Costume generator
function getCatCostumeObjects(costumeName = "costume1") {
  const isWalk = costumeName === "costume2";
  const scale = 1.95;
  const offX = Math.round(240 - (96 * scale) / 2);
  const offY = Math.round(180 - (101 * scale) / 2);
  const S = (x, y) => ({ x: Math.round(offX + x * scale), y: Math.round(offY + y * scale) });
  const objects = [];

  // 1. Ekor
  const tailPts = isWalk ? [
    S(22, 62), S(15, 50), S(5, 45), S(2, 52), S(0, 58), S(10, 70), S(18, 72)
  ] : [
    S(22, 62), S(14, 52), S(4, 48), S(2, 55), S(0, 62), S(10, 72), S(18, 73)
  ];
  objects.push({
    name: "Ekor",
    type: "path",
    isClosed: true,
    fill: "#FFAB19",
    stroke: "#231F20",
    strokeWidth: 3,
    points: tailPts
  });

  // 2. Kaki & Sepatu
  if (!isWalk) {
    objects.push({
      name: "Kaki Belakang Kiri",
      type: "path",
      isClosed: true,
      fill: "#FFAB19",
      stroke: "#231F20",
      strokeWidth: 3,
      points: [S(28, 70), S(27, 80), S(26, 88), S(22, 94), S(18, 92), S(14, 90), S(15, 85), S(18, 82), S(24, 68)]
    });
    objects.push({
      name: "Sepatu Kiri",
      type: "circle",
      isClosed: true,
      fill: "#FFFFFF",
      stroke: "#231F20",
      strokeWidth: 2,
      points: [S(12, 89), S(14, 86), S(20, 85), S(26, 86), S(28, 89), S(26, 92), S(20, 93), S(14, 92)]
    });
    objects.push({
      name: "Kaki Belakang Kanan",
      type: "path",
      isClosed: true,
      fill: "#FFAB19",
      stroke: "#231F20",
      strokeWidth: 3,
      points: [S(46, 70), S(48, 80), S(50, 88), S(55, 94), S(59, 92), S(63, 90), S(62, 85), S(59, 82), S(52, 68)]
    });
    objects.push({
      name: "Sepatu Kanan",
      type: "circle",
      isClosed: true,
      fill: "#FFFFFF",
      stroke: "#231F20",
      strokeWidth: 2,
      points: [S(49, 89), S(51, 86), S(57, 85), S(63, 86), S(65, 89), S(63, 92), S(57, 93), S(51, 92)]
    });
  } else {
    objects.push({
      name: "Kaki Belakang",
      type: "path",
      isClosed: true,
      fill: "#FFAB19",
      stroke: "#231F20",
      strokeWidth: 3,
      points: [S(28, 72), S(22, 80), S(16, 88), S(10, 92), S(7, 89), S(6, 82), S(10, 80), S(22, 68)]
    });
    objects.push({
      name: "Sepatu Kiri",
      type: "circle",
      isClosed: true,
      fill: "#FFFFFF",
      stroke: "#231F20",
      strokeWidth: 2,
      points: [S(3, 87), S(5, 84), S(10, 83), S(15, 85), S(16, 88), S(14, 91), S(8, 91), S(4, 90)]
    });
    objects.push({
      name: "Kaki Depan",
      type: "path",
      isClosed: true,
      fill: "#FFAB19",
      stroke: "#231F20",
      strokeWidth: 3,
      points: [S(46, 70), S(54, 78), S(62, 86), S(69, 89), S(72, 85), S(74, 82), S(72, 78), S(67, 76), S(52, 65)]
    });
    objects.push({
      name: "Sepatu Kanan",
      type: "circle",
      isClosed: true,
      fill: "#FFFFFF",
      stroke: "#231F20",
      strokeWidth: 2,
      points: [S(62, 84), S(64, 81), S(69, 80), S(74, 82), S(75, 85), S(73, 88), S(67, 88), S(63, 86)]
    });
  }

  // 3. Badan
  objects.push({
    name: "Badan",
    type: "path",
    isClosed: true,
    fill: "#FFAB19",
    stroke: "#231F20",
    strokeWidth: 3,
    points: [S(30, 45), S(25, 52), S(24, 62), S(27, 72), S(38, 76), S(48, 78), S(56, 74), S(58, 65), S(57, 54), S(54, 46), S(42, 40)]
  });

  // 4. Perut Putih
  objects.push({
    name: "Perut",
    type: "path",
    isClosed: true,
    fill: "#FFF2CA",
    stroke: "none",
    strokeWidth: 0,
    points: [S(36, 52), S(33, 58), S(34, 66), S(38, 72), S(44, 73), S(49, 74), S(52, 68), S(51, 58), S(48, 52), S(42, 49)]
  });

  // 5. Tangan
  if (!isWalk) {
    objects.push({
      name: "Tangan Kiri",
      type: "path",
      isClosed: true,
      fill: "#FFAB19",
      stroke: "#231F20",
      strokeWidth: 3,
      points: [S(32, 50), S(27, 56), S(22, 62), S(19, 66), S(21, 70), S(25, 71), S(28, 68), S(34, 60), S(38, 55)]
    });
    objects.push({
      name: "Tangan Kanan",
      type: "path",
      isClosed: true,
      fill: "#FFAB19",
      stroke: "#231F20",
      strokeWidth: 3,
      points: [S(48, 50), S(52, 56), S(56, 62), S(60, 66), S(64, 65), S(67, 63), S(67, 59), S(62, 54), S(54, 48)]
    });
  } else {
    objects.push({
      name: "Tangan Kiri",
      type: "path",
      isClosed: true,
      fill: "#FFAB19",
      stroke: "#231F20",
      strokeWidth: 3,
      points: [S(34, 50), S(27, 55), S(20, 60), S(17, 64), S(18, 68), S(21, 70), S(25, 69), S(32, 61), S(38, 56)]
    });
    objects.push({
      name: "Tangan Kanan",
      type: "path",
      isClosed: true,
      fill: "#FFAB19",
      stroke: "#231F20",
      strokeWidth: 3,
      points: [S(50, 50), S(57, 54), S(64, 58), S(69, 60), S(72, 56), S(73, 53), S(70, 49), S(63, 46), S(52, 44)]
    });
  }

  // 6. Kepala Kucing beserta Telinga (Satu kesatuan kurva seperti gambar referensi)
  objects.push({
    name: "Kepala",
    type: "path",
    isClosed: true,
    fill: "#FFAB19",
    stroke: "#231F20",
    strokeWidth: 3,
    points: [
      { ...S(28, 14), pointed: true },
      { ...S(20, 1), pointed: true },
      S(16, 2),
      { ...S(19, 22), pointed: true },
      S(21, 28),
      S(22, 34),
      S(26, 44),
      S(36, 50),
      S(48, 52),
      S(60, 50),
      S(68, 44),
      S(72, 34),
      S(70, 26),
      { ...S(69, 22), pointed: true },
      S(72, 2),
      { ...S(68, 1), pointed: true },
      { ...S(60, 14), pointed: true },
      S(54, 9),
      S(46, 8),
      S(38, 9)
    ]
  });

  // 7. Telinga Dalam Putih
  objects.push({
    name: "Telinga Dalam Kiri",
    type: "path",
    isClosed: true,
    fill: "#FFFFFF",
    stroke: "none",
    strokeWidth: 0,
    points: [{ ...S(23, 14), pointed: true }, { ...S(19, 5), pointed: true }, { ...S(20, 18), pointed: true }]
  });
  objects.push({
    name: "Telinga Dalam Kanan",
    type: "path",
    isClosed: true,
    fill: "#FFFFFF",
    stroke: "none",
    strokeWidth: 0,
    points: [{ ...S(63, 14), pointed: true }, { ...S(67, 5), pointed: true }, { ...S(66, 18), pointed: true }]
  });

  // 8. Pipi Krem
  const snoutLeft = [], snoutRight = [];
  for (let k = 0; k < 8; k++) {
    const a = (k * 2 * Math.PI) / 8;
    snoutLeft.push(S(44 + 14 * Math.cos(a), 38 + 10 * Math.sin(a)));
    snoutRight.push(S(56 + 12 * Math.cos(a), 38 + 9 * Math.sin(a)));
  }
  objects.push({ name: "Pipi Kiri", type: "circle", isClosed: true, fill: "#FFF2CA", stroke: "#231F20", strokeWidth: 2, points: snoutLeft });
  objects.push({ name: "Pipi Kanan", type: "circle", isClosed: true, fill: "#FFF2CA", stroke: "#231F20", strokeWidth: 2, points: snoutRight });

  // 9. Mata
  const eyeL = [], pupilL = [], shineL = [], eyeR = [], pupilR = [], shineR = [];
  for (let k = 0; k < 8; k++) {
    const a = (k * 2 * Math.PI) / 8;
    eyeL.push(S(38 + 7 * Math.cos(a), 24 + 10 * Math.sin(a)));
    pupilL.push(S(40 + 3.5 * Math.cos(a), 24 + 6 * Math.sin(a)));
    shineL.push(S(41 + 1.5 * Math.cos(a), 22 + 2.5 * Math.sin(a)));
    eyeR.push(S(58 + 7 * Math.cos(a), 24 + 10 * Math.sin(a)));
    pupilR.push(S(56 + 3.5 * Math.cos(a), 24 + 6 * Math.sin(a)));
    shineR.push(S(55 + 1.5 * Math.cos(a), 22 + 2.5 * Math.sin(a)));
  }
  objects.push({ name: "Mata Kiri", type: "circle", isClosed: true, fill: "#FFFFFF", stroke: "#231F20", strokeWidth: 2, points: eyeL });
  objects.push({ name: "Pupil Kiri", type: "circle", isClosed: true, fill: "#231F20", stroke: "none", strokeWidth: 0, points: pupilL });
  objects.push({ name: "Kilau Kiri", type: "circle", isClosed: true, fill: "#FFFFFF", stroke: "none", strokeWidth: 0, points: shineL });
  objects.push({ name: "Mata Kanan", type: "circle", isClosed: true, fill: "#FFFFFF", stroke: "#231F20", strokeWidth: 2, points: eyeR });
  objects.push({ name: "Pupil Kanan", type: "circle", isClosed: true, fill: "#231F20", stroke: "none", strokeWidth: 0, points: pupilR });
  objects.push({ name: "Kilau Kanan", type: "circle", isClosed: true, fill: "#FFFFFF", stroke: "none", strokeWidth: 0, points: shineR });

  // 10. Hidung
  objects.push({ name: "Hidung", type: "path", isClosed: true, fill: "#231F20", stroke: "none", strokeWidth: 0, points: [{ ...S(48, 32), pointed: true }, { ...S(52, 32), pointed: true }, { ...S(50, 35), pointed: true }] });

  // 11. Mulut
  objects.push({ name: "Mulut", type: "line", isClosed: false, fill: "none", stroke: "#231F20", strokeWidth: 2.5, points: [S(46, 36), S(50, 39), S(54, 36)] });

  // 12. Kumis
  const whiskers = [
    [S(20, 32), S(32, 34)], [S(18, 38), S(31, 38)], [S(22, 44), S(33, 42)],
    [S(64, 34), S(76, 32)], [S(65, 38), S(78, 38)], [S(63, 42), S(74, 44)]
  ];
  whiskers.forEach((pts, i) => {
    objects.push({ name: "Kumis " + (i + 1), type: "line", isClosed: false, fill: "none", stroke: "#231F20", strokeWidth: 2.5, points: pts });
  });

  return objects;
}



    // DOM Elements
    const listEl = document.getElementById("costumes-list");
    const mainCanvas = document.getElementById("paint-main-canvas");
    const overlayCanvas = document.getElementById("paint-overlay-canvas");
    const canvasStage = document.getElementById("paint-canvas-stage");
    const selectionBox = document.getElementById("paint-selection-box");
    const reshapeContainer = document.getElementById("paint-reshape-container");
    const reshapeOpts = document.getElementById("paint-reshape-opts");
    const btnCurved = document.getElementById("paint-btn-curved");
    const btnPointed = document.getElementById("paint-btn-pointed");
    const btnDelNode = document.getElementById("paint-btn-del-node");
    const costumeNameInput = document.getElementById("costume-name-input");
    const btnUndo = document.getElementById("paint-btn-undo");
    const btnRedo = document.getElementById("paint-btn-redo");
    const btnCopy = document.getElementById("paint-btn-copy");
    const btnPaste = document.getElementById("paint-btn-paste");
    const btnDelete = document.getElementById("paint-btn-delete");
    const btnFlipH = document.getElementById("paint-btn-fliph");
    const btnFlipV = document.getElementById("paint-btn-flipv");
    const btnGroup = document.getElementById("paint-btn-group");
    const btnUngroup = document.getElementById("paint-btn-ungroup");
    const btnForward = document.getElementById("paint-btn-forward");
    const btnBackward = document.getElementById("paint-btn-backward");
    const btnFront = document.getElementById("paint-btn-front");
    const btnBack = document.getElementById("paint-btn-back");

    function updateGroupButtons() {
      if (btnGroup) btnGroup.disabled = selectedObjs.length < 2;
      if (btnUngroup) btnUngroup.disabled = !selectedObjs.some(o => o && o.type === "group");
      const hasSel = selectedObjs.length > 0;
      if (btnForward) btnForward.disabled = !hasSel;
      if (btnBackward) btnBackward.disabled = !hasSel;
      if (btnFront) btnFront.disabled = !hasSel;
      if (btnBack) btnBack.disabled = !hasSel;
    }

    function syncSelectedGroup() {
      selectedObjs = selectedObjs.filter(Boolean);
      if (selectedObjs.length === 0) {
        selectedObj = null;
      } else if (selectedObjs.length === 1) {
        selectedObj = selectedObjs[0];
      } else {
        selectedObj = { type: "group", items: selectedObjs, _isTempMulti: true };
      }
      updateGroupButtons();
    }

    function clearSelectionState() {
      selectedObjs = [];
      selectedObj = null;
      selectedNodeIdx = -1;
      updateGroupButtons();
    }

    updateGroupButtons();
    const fillBox = document.getElementById("paint-fill-box");
    const fillSwatch = document.getElementById("paint-fill-swatch");
    const fillColorInput = document.getElementById("paint-fill-color-input");
    const fillPopover = document.getElementById("paint-fill-popover");
    let fillConfig = { mode: "solid", c1: "#855cd6", c2: "#ffffff", activeStop: 1 };
    let isEyedropperActive = false;

    function getActiveFillValue() {
      if (fillConfig.mode === "solid") return fillConfig.c1;
      return { mode: fillConfig.mode, c1: fillConfig.c1, c2: fillConfig.c2 };
    }
    const outlineBox = document.getElementById("paint-outline-box");
    const outlineSwatch = document.getElementById("paint-outline-swatch");
    const outlineColorInput = document.getElementById("paint-outline-color-input");
    const strokeWidthInput = document.getElementById("paint-stroke-width");
    const btnConvert = document.getElementById("paint-btn-convert");
    const zoomInBtn = document.getElementById("paint-zoom-in");
    const zoomOutBtn = document.getElementById("paint-zoom-out");
    const zoomResetBtn = document.getElementById("paint-zoom-reset");
    const addCostumeBtn = document.getElementById("add-costume-btn");
    const costumePopover = document.getElementById("costume-add-popover");
    const btnFromLib = document.getElementById("btn-costume-from-lib");
    const btnSurprise = document.getElementById("btn-costume-surprise");
    const btnPaint = document.getElementById("btn-costume-paint");
    const btnDuplicate = document.getElementById("btn-costume-duplicate");
    const btnUpload = document.getElementById("btn-costume-upload");
    const fileInput = document.getElementById("costume-file-input");

    const mainCtx = mainCanvas ? mainCanvas.getContext("2d") : null;
    const overlayCtx = overlayCanvas ? overlayCanvas.getContext("2d") : null;

    function getActiveCostumeDef() {
      return COSTUME_DEFINITIONS.find(c => c.name === state.sprite.costume) || COSTUME_DEFINITIONS[0];
    }

    function getHistorySnapshot() {
      const def = getActiveCostumeDef();
      return {
        baseData: def && def.baseCanvas ? def.baseCanvas.toDataURL() : (mainCanvas ? mainCanvas.toDataURL() : null),
        objects: def && def.objects ? JSON.parse(JSON.stringify(def.objects)) : []
      };
    }

    function pushHistory() {
      if (!mainCanvas) return;
      try {
        const snap = getHistorySnapshot();
        historyStack.push(snap);
        if (historyStack.length > 25) historyStack.shift();
        redoStack = [];
        updateHistoryButtons();
      } catch (e) {}
    }

    function updateHistoryButtons() {
      if (btnUndo) btnUndo.disabled = historyStack.length <= 1;
      if (btnRedo) btnRedo.disabled = redoStack.length === 0;
    }

    function saveCurrentCanvasToCostume(markEdited = true) {
      const def = getActiveCostumeDef();
      if (!def || !mainCanvas) return;
      if (markEdited) def.isEdited = true;
      if (!def.canvas) {
        def.canvas = document.createElement("canvas");
        def.canvas.width = mainCanvas.width;
        def.canvas.height = mainCanvas.height;
      }
      const ctx = def.canvas.getContext("2d");
      ctx.clearRect(0, 0, def.canvas.width, def.canvas.height);
      ctx.drawImage(mainCanvas, 0, 0);

      // Sinkronisasi ke Stage & Thumbnail
      if (typeof renderStage === "function") renderStage();
      renderCostumesList();
      if (typeof window.renderSpriteList === "function") window.renderSpriteList();
    }

    function renderCostumesList() {
      if (!listEl) return;
      listEl.innerHTML = "";

      COSTUME_DEFINITIONS.forEach((c, idx) => {
        const isActive = (c.name === state.sprite.costume);
        const item = document.createElement("div");
        item.className = "costume-list-item" + (isActive ? " active" : "");

        const widthStr = c.width || (idx === 1 ? 96 : 95);
        const heightStr = c.height || 101;

        item.innerHTML = `
          <div class="costume-item-header">
            <span class="costume-num">${idx + 1}</span>
          </div>
          <div class="costume-thumb-card">
            <canvas class="costume-thumb" width="66" height="66"></canvas>
            ${COSTUME_DEFINITIONS.length > 1 ? `
              <button type="button" class="costume-trash-btn" title="Hapus Kostum">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            ` : ""}
          </div>
          <div class="costume-label">${c.name}</div>
          <div class="costume-dimens">${widthStr}x${heightStr}</div>
        `;

        const cv = item.querySelector("canvas");
        if (cv) {
          const ctx = cv.getContext("2d");
          ctx.clearRect(0, 0, cv.width, cv.height);
          if (c.canvas && (c.isEdited || (!c.svg && !c.url && !c.dataUrl))) {
            const cw = c.canvas.width || 480;
            const ch = c.canvas.height || 360;
            const scale = Math.min(cv.width / cw, cv.height / ch) * 1.15;
            const dw = cw * scale;
            const dh = ch * scale;
            ctx.drawImage(c.canvas, (cv.width - dw) / 2, (cv.height - dh) / 2, dw, dh);
          } else if (c.svg && typeof getArtImage === "function") {
            const img = getArtImage(c.svg);
            if (img && img.complete && img.naturalWidth) {
              ctx.drawImage(img, 6, 6, cv.width - 12, cv.height - 12);
            } else if (img) {
              img.addEventListener("load", () => {
                ctx.clearRect(0, 0, cv.width, cv.height);
                ctx.drawImage(img, 6, 6, cv.width - 12, cv.height - 12);
              }, { once: true });
            }
          } else if (typeof drawCatThumb === "function") {
            drawCatThumb(cv, c.name);
          }
        }

        // Event Hapus Kostum
        const trashBtn = item.querySelector(".costume-trash-btn");
        if (trashBtn) {
          trashBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (COSTUME_DEFINITIONS.length <= 1) return;
            const delIdx = COSTUME_DEFINITIONS.indexOf(c);
            if (delIdx !== -1) {
              COSTUME_DEFINITIONS.splice(delIdx, 1);
              if (state.sprite.costume === c.name) {
                state.sprite.costume = COSTUME_DEFINITIONS[Math.max(0, delIdx - 1)].name;
              }
              if (typeof refreshAssetBlockOptions === "function") refreshAssetBlockOptions();
              if (typeof renderStage === "function") renderStage();
              renderCostumesList();
              loadCostumeToEditor();
              showScratchToast(`Kostum "${c.name}" telah dihapus.`, "🗑️");
            }
          });
        }

        // Event Pilih Kostum
        item.addEventListener("click", () => {
          if (state.sprite.costume !== c.name) {
            state.sprite.costume = c.name;
            if (typeof renderStage === "function") renderStage();
            renderCostumesList();
            loadCostumeToEditor();
          }
        });

        listEl.appendChild(item);
      });
    }

    function getBox(obj) {
      if (!obj) return null;
      if (obj.type === "group") {
        if (!Array.isArray(obj.items) || !obj.items.length) return null;
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        obj.items.forEach(child => {
          const cb = getBox(child);
          if (!cb) return;
          if (cb.x < minX) minX = cb.x;
          if (cb.y < minY) minY = cb.y;
          if (cb.x + cb.w > maxX) maxX = cb.x + cb.w;
          if (cb.y + cb.h > maxY) maxY = cb.y + cb.h;
        });
        if (!Number.isFinite(minX)) return null;
        return {
          x: Math.round(minX),
          y: Math.round(minY),
          w: Math.max(Math.round(maxX - minX), 12),
          h: Math.max(Math.round(maxY - minY), 12),
          minX, minY, maxX, maxY
        };
      }
      if (obj.type === "text") {
        return {
          x: obj.x,
          y: obj.y,
          w: Math.max(obj.w || 30, 24),
          h: Math.max(obj.h || 24, 20)
        };
      }
      if (!obj.points || !obj.points.length) return null;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      obj.points.forEach(p => {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      });
      const pad = Math.max((obj.strokeWidth || 4) / 2, 2);
      return {
        x: Math.round(minX - pad),
        y: Math.round(minY - pad),
        w: Math.max(Math.round(maxX - minX + pad * 2), 12),
        h: Math.max(Math.round(maxY - minY + pad * 2), 12),
        minX, minY, maxX, maxY
      };
    }

    function distToSegment(p, v, w) {
      const l2 = (v.x - w.x) ** 2 + (v.y - w.y) ** 2;
      if (l2 === 0) return Math.hypot(p.x - v.x, p.y - v.y);
      let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
      t = Math.max(0, Math.min(1, t));
      return Math.hypot(p.x - (v.x + t * (w.x - v.x)), p.y - (v.y + t * (w.y - v.y)));
    }

    function pointInPoly(pt, poly) {
      if (!poly || poly.length < 3) return false;
      let inside = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const xi = poly[i].x, yi = poly[i].y;
        const xj = poly[j].x, yj = poly[j].y;
        const intersect = ((yi > pt.y) !== (yj > pt.y)) && (pt.x < (xj - xi) * (pt.y - yi) / (yj - yi) + xi);
        if (intersect) inside = !inside;
      }
      return inside;
    }

    function hitTestSingleObject(obj, pos) {
      if (!obj) return false;
      if (obj.type === "group") {
        return Array.isArray(obj.items) && obj.items.some(child => hitTestSingleObject(child, pos));
      }
      const box = getBox(obj);
      if (!box) return false;
      if (pos.x >= box.x && pos.x <= box.x + box.w && pos.y >= box.y && pos.y <= box.y + box.h) {
        if (obj.type === "text") return true;
        if (obj.type === "line" || obj.isClosed === false) {
          for (let j = 0; j < obj.points.length - 1; j++) {
            if (distToSegment(pos, obj.points[j], obj.points[j + 1]) <= Math.max(obj.strokeWidth || 4, 10)) {
              return true;
            }
          }
        } else if (obj.points && obj.points.length >= 3) {
          if (pointInPoly(pos, obj.points)) return true;
          for (let j = 0; j < obj.points.length; j++) {
            const next = obj.points[(j + 1) % obj.points.length];
            if (distToSegment(pos, obj.points[j], next) <= Math.max(obj.strokeWidth || 4, 10)) {
              return true;
            }
          }
        }
      }
      return false;
    }

    function hitTestObject(pos) {
      const def = getActiveCostumeDef();
      if (!def || !def.objects || !def.objects.length) return null;
      for (let i = def.objects.length - 1; i >= 0; i--) {
        const obj = def.objects[i];
        if (hitTestSingleObject(obj, pos)) return obj;
      }
      return null;
    }

    function moveVectorObject(obj, initObj, dx, dy) {
      if (!obj || !initObj) return;
      if (obj.type === "group") {
        (obj.items || []).forEach((child, idx) => {
          if (initObj.items && initObj.items[idx]) moveVectorObject(child, initObj.items[idx], dx, dy);
        });
      } else if (obj.type === "text") {
        obj.x = Math.round(initObj.x + dx);
        obj.y = Math.round(initObj.y + dy);
      } else if (obj.points && initObj.points) {
        obj.points.forEach((p, i) => {
          p.x = Math.round(initObj.points[i].x + dx);
          p.y = Math.round(initObj.points[i].y + dy);
        });
      }
    }

    function resizeVectorObject(obj, initObj, initialBox, newX, newY, newW, newH) {
      if (!obj || !initObj) return;
      if (obj.type === "group") {
        (obj.items || []).forEach((child, idx) => {
          if (initObj.items && initObj.items[idx]) resizeVectorObject(child, initObj.items[idx], initialBox, newX, newY, newW, newH);
        });
      } else if (obj.type === "text") {
        const relX = (initObj.x - initialBox.x) / initialBox.w;
        const relY = (initObj.y - initialBox.y) / initialBox.h;
        obj.x = Math.round(newX + relX * newW);
        obj.y = Math.round(newY + relY * newH);
        obj.fontSize = Math.max(10, Math.round(initObj.fontSize * (newH / initialBox.h)));
        obj.w = Math.max(12, Math.round((initObj.w || 30) * (newW / initialBox.w)));
        obj.h = Math.max(12, Math.round((initObj.h || 24) * (newH / initialBox.h)));
      } else if (obj.points && initObj.points) {
        obj.points.forEach((p, i) => {
          const relX = (initObj.points[i].x - initialBox.x) / initialBox.w;
          const relY = (initObj.points[i].y - initialBox.y) / initialBox.h;
          p.x = Math.round(newX + relX * newW);
          p.y = Math.round(newY + relY * newH);
        });
      }
    }

    function rotateVectorObject(obj, initObj, cx, cy, diff) {
      if (!obj || !initObj) return;
      if (obj.type === "group") {
        (obj.items || []).forEach((child, idx) => {
          if (initObj.items && initObj.items[idx]) rotateVectorObject(child, initObj.items[idx], cx, cy, diff);
        });
      } else if (obj.points && initObj.points) {
        obj.points.forEach((p, i) => {
          const ox = initObj.points[i].x - cx;
          const oy = initObj.points[i].y - cy;
          p.x = Math.round(cx + ox * Math.cos(diff) - oy * Math.sin(diff));
          p.y = Math.round(cy + ox * Math.sin(diff) + oy * Math.cos(diff));
        });
      }
    }

    function flipVectorObject(obj, cx, cy, axis) {
      if (!obj) return;
      if (obj.type === "group") {
        (obj.items || []).forEach(child => flipVectorObject(child, cx, cy, axis));
      } else if (obj.type === "text") {
        if (axis === "h") obj.x = Math.round(cx - (obj.x + (obj.w || 30) - cx));
        else obj.y = Math.round(cy - (obj.y + (obj.h || 24) - cy));
      } else if (obj.points) {
        obj.points.forEach(p => {
          if (axis === "h") p.x = Math.round(cx - (p.x - cx));
          else p.y = Math.round(cy - (p.y - cy));
        });
      }
    }

    function nudgeVectorObject(obj, dx, dy) {
      if (!obj) return;
      if (obj.type === "group") {
        (obj.items || []).forEach(child => nudgeVectorObject(child, dx, dy));
      } else if (obj.type === "text") {
        obj.x += dx;
        obj.y += dy;
      } else if (obj.points) {
        obj.points.forEach(p => { p.x += dx; p.y += dy; });
      }
    }

    function applyStyleToVectorObject(obj, prop, val) {
      if (!obj) return;
      if (obj.type === "group") {
        (obj.items || []).forEach(child => applyStyleToVectorObject(child, prop, val));
      } else {
        obj[prop] = val;
      }
    }

    // Render Kurva Halus (Catmull-Rom Spline Interpolation) untuk Reshape
    function drawSmoothPath(ctx, points, isClosed = true, isRect = false) {
      if (!points || points.length < 2) return;
      const n = points.length;
      ctx.moveTo(points[0].x, points[0].y);

      if (isRect || points.length <= 2) {
        for (let i = 1; i < n; i++) ctx.lineTo(points[i].x, points[i].y);
        if (isClosed) ctx.closePath();
        return;
      }

      if (!isClosed) {
        for (let i = 0; i < n - 1; i++) {
          const p0 = points[Math.max(0, i - 1)];
          const p1 = points[i];
          const p2 = points[i + 1];
          const p3 = points[Math.min(n - 1, i + 2)];

          if (p1.pointed || p2.pointed) {
            ctx.lineTo(p2.x, p2.y);
          } else {
            const cp1x = p1.x + (p2.x - p0.x) / 6;
            const cp1y = p1.y + (p2.y - p0.y) / 6;
            const cp2x = p2.x - (p3.x - p1.x) / 6;
            const cp2y = p2.y - (p3.y - p1.y) / 6;
            ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
          }
        }
      } else {
        for (let i = 0; i < n; i++) {
          const p0 = points[(i - 1 + n) % n];
          const p1 = points[i];
          const p2 = points[(i + 1) % n];
          const p3 = points[(i + 2) % n];

          if (p1.pointed || p2.pointed) {
            ctx.lineTo(p2.x, p2.y);
          } else {
            const cp1x = p1.x + (p2.x - p0.x) / 6;
            const cp1y = p1.y + (p2.y - p0.y) / 6;
            const cp2x = p2.x - (p3.x - p1.x) / 6;
            const cp2y = p2.y - (p3.y - p1.y) / 6;
            ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y);
          }
        }
        ctx.closePath();
      }
    }

    function resolveCanvasFillStyle(ctx, fillVal, obj) {
      if (!fillVal || fillVal === "none") return "transparent";
      if (typeof fillVal === "string") return fillVal;
      if (typeof fillVal === "object" && fillVal.mode) {
        const box = getBox(obj) || { x: 0, y: 0, w: 100, h: 100 };
        const w = Math.max(1, box.w);
        const h = Math.max(1, box.h);
        let grad;
        if (fillVal.mode === "horizontal") {
          grad = ctx.createLinearGradient(box.x, box.y, box.x + w, box.y);
        } else if (fillVal.mode === "vertical") {
          grad = ctx.createLinearGradient(box.x, box.y, box.x, box.y + h);
        } else if (fillVal.mode === "radial") {
          const cx = box.x + w / 2;
          const cy = box.y + h / 2;
          const r = Math.max(w, h) / 2;
          grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        } else {
          return fillVal.c1 || "#855cd6";
        }
        grad.addColorStop(0, fillVal.c1 === "none" ? "rgba(0,0,0,0)" : (fillVal.c1 || "#855cd6"));
        grad.addColorStop(1, fillVal.c2 === "none" ? "rgba(0,0,0,0)" : (fillVal.c2 || "#ffffff"));
        return grad;
      }
      return "#855cd6";
    }

    function renderAll(clearOverlay = true) {
      const def = getActiveCostumeDef();
      if (!def || !mainCanvas || !mainCtx) return;
      mainCtx.clearRect(0, 0, mainCanvas.width, mainCanvas.height);

      // 1. Gambar Base Canvas (coretan kuas manual)
      if (def.baseCanvas) {
        mainCtx.drawImage(def.baseCanvas, 0, 0);
      }

      // 2. Gambar Seluruh Objek Vektor (Kucing Scratch / Bentuk yang digambar)
      function drawVectorObject(targetCtx, obj) {
        if (!obj) return;
        if (obj.type === "group") {
          (obj.items || []).forEach(child => drawVectorObject(targetCtx, child));
          return;
        }
        targetCtx.save();
        if (obj.type === "text") {
          targetCtx.font = `bold ${obj.fontSize || 28}px 'Plus Jakarta Sans', Arial, sans-serif`;
          targetCtx.fillStyle = resolveCanvasFillStyle(targetCtx, obj.fill || fillColor, obj);
          targetCtx.textBaseline = "top";
          targetCtx.fillText(obj.text, obj.x, obj.y);
        } else if (obj.points && obj.points.length >= 2) {
          targetCtx.beginPath();
          const isClosed = (obj.isClosed !== false && obj.type !== "line");
          const isRect = (obj.type === "rectangle");
          drawSmoothPath(targetCtx, obj.points, isClosed, isRect);

          if (isClosed && obj.fill && obj.fill !== "none") {
            targetCtx.fillStyle = resolveCanvasFillStyle(targetCtx, obj.fill, obj);
            targetCtx.fill();
          }
          if (obj.strokeWidth > 0 && obj.stroke && obj.stroke !== "none") {
            targetCtx.strokeStyle = obj.stroke;
            targetCtx.lineWidth = obj.strokeWidth;
            targetCtx.lineCap = "round";
            targetCtx.lineJoin = "round";
            targetCtx.stroke();
          }
        }
        targetCtx.restore();
      }
      if (def.objects && def.objects.length) {
        def.objects.forEach(obj => drawVectorObject(mainCtx, obj));
      }

      if (clearOverlay && overlayCtx) {
        overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
      }

      // 3. Sinkronkan Kontrol Seleksi / Reshape
      if (selectedObj) {
        if (currentTool === "select") {
          updateSelectionBox();
          if (reshapeContainer) reshapeContainer.style.display = "none";
          if (reshapeOpts) reshapeOpts.style.display = "none";
        } else if (currentTool === "reshape") {
          if (selectionBox) selectionBox.style.display = "none";
          renderReshapeNodes();
          if (reshapeOpts) reshapeOpts.style.display = "flex";
        } else {
          if (selectionBox) selectionBox.style.display = "none";
          if (reshapeContainer) reshapeContainer.style.display = "none";
          if (reshapeOpts) reshapeOpts.style.display = "none";
        }
      } else {
        if (selectionBox) selectionBox.style.display = "none";
        if (reshapeContainer) reshapeContainer.style.display = "none";
        if (reshapeOpts) reshapeOpts.style.display = (currentTool === "reshape" ? "flex" : "none");
      }
    }

    function parseSvgToVectorObjects(svgStr, canvasW, canvasH) {
      if (!svgStr || typeof DOMParser === "undefined") return [];
      try {
        const doc = new DOMParser().parseFromString(svgStr, "image/svg+xml");
        const svgEl = doc.querySelector("svg");
        if (!svgEl) return [];

        let minX = 0, minY = 0, vbW = 100, vbH = 100;
        const vbAttr = svgEl.getAttribute("viewBox");
        if (vbAttr) {
          const nums = vbAttr.trim().split(/[\s,]+/).map(Number);
          if (nums.length === 4 && nums.every(Number.isFinite)) {
            [minX, minY, vbW, vbH] = nums;
          }
        } else {
          const wAttr = parseFloat(svgEl.getAttribute("width"));
          const hAttr = parseFloat(svgEl.getAttribute("height"));
          if (Number.isFinite(wAttr) && wAttr > 0) vbW = wAttr;
          if (Number.isFinite(hAttr) && hAttr > 0) vbH = hAttr;
        }

        const targetSize = Math.min(canvasW, canvasH) - 80;
        const scale = targetSize / Math.max(vbW || 100, vbH || 100);
        const offsetX = (canvasW - vbW * scale) / 2;
        const offsetY = (canvasH - vbH * scale) / 2;

        const mulMat = (m1, m2) => [
          m1[0] * m2[0] + m1[2] * m2[1],
          m1[1] * m2[0] + m1[3] * m2[1],
          m1[0] * m2[2] + m1[2] * m2[3],
          m1[1] * m2[2] + m1[3] * m2[3],
          m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
          m1[1] * m2[4] + m1[3] * m2[5] + m1[5]
        ];

        const parseTransform = (str) => {
          let m = [1, 0, 0, 1, 0, 0];
          if (!str) return m;
          const re = /([a-zA-Z]+)\s*\(([^)]*)\)/g;
          let match;
          while ((match = re.exec(str)) !== null) {
            const fn = match[1].toLowerCase();
            const args = match[2].trim().split(/[\s,]+/).map(Number).filter(Number.isFinite);
            if (fn === "translate") {
              m = mulMat(m, [1, 0, 0, 1, args[0] || 0, args[1] || 0]);
            } else if (fn === "scale") {
              const sx = args[0] ?? 1;
              const sy = args[1] ?? sx;
              m = mulMat(m, [sx, 0, 0, sy, 0, 0]);
            } else if (fn === "rotate") {
              const rad = ((args[0] || 0) * Math.PI) / 180;
              const cos = Math.cos(rad), sin = Math.sin(rad);
              const cx = args[1] || 0, cy = args[2] || 0;
              let r = [cos, sin, -sin, cos, 0, 0];
              if (cx || cy) {
                r = mulMat([1, 0, 0, 1, cx, cy], mulMat(r, [1, 0, 0, 1, -cx, -cy]));
              }
              m = mulMat(m, r);
            } else if (fn === "matrix" && args.length >= 6) {
              m = mulMat(m, args.slice(0, 6));
            }
          }
          return m;
        };

        const toCanvasPt = (x, y, mat, pointed = false) => {
          const tx = mat[0] * x + mat[2] * y + mat[4];
          const ty = mat[1] * x + mat[3] * y + mat[5];
          const pt = {
            x: Math.round((offsetX + (tx - minX) * scale) * 10) / 10,
            y: Math.round((offsetY + (ty - minY) * scale) * 10) / 10
          };
          if (pointed) pt.pointed = true;
          return pt;
        };

        const resolvePaint = (val, fallback) => {
          if (!val) return fallback;
          const v = val.trim();
          if (v === "none" || v === "transparent") return "none";
          const urlMatch = v.match(/^url\(#([^)]+)\)$/);
          if (urlMatch) {
            const grad = doc.getElementById(urlMatch[1]);
            const stop = grad && grad.querySelector("stop");
            const sc = stop && stop.getAttribute("stop-color");
            return sc || fallback || "#cccccc";
          }
          return v;
        };

        const objects = [];

        const walk = (el, parentMat, parentStyle) => {
          const tag = (el.tagName || "").toLowerCase();
          if (tag === "defs" || tag === "clippath" || tag === "radialgradient" || tag === "lineargradient" || tag === "stop") {
            return;
          }

          const mat = mulMat(parentMat, parseTransform(el.getAttribute("transform")));
          const style = {
            fill: el.hasAttribute("fill") ? resolvePaint(el.getAttribute("fill"), parentStyle.fill) : parentStyle.fill,
            stroke: el.hasAttribute("stroke") ? resolvePaint(el.getAttribute("stroke"), parentStyle.stroke) : parentStyle.stroke,
            strokeWidth: el.hasAttribute("stroke-width") ? parseFloat(el.getAttribute("stroke-width")) : parentStyle.strokeWidth
          };

          const strokeWidthScaled = style.stroke && style.stroke !== "none"
            ? Math.max(1, Math.round((Number.isFinite(style.strokeWidth) ? style.strokeWidth : 1) * scale * 10) / 10)
            : 0;

          if (tag === "circle" || tag === "ellipse") {
            const cx = parseFloat(el.getAttribute("cx")) || 0;
            const cy = parseFloat(el.getAttribute("cy")) || 0;
            const rx = tag === "circle" ? (parseFloat(el.getAttribute("r")) || 0) : (parseFloat(el.getAttribute("rx")) || 0);
            const ry = tag === "circle" ? rx : (parseFloat(el.getAttribute("ry")) || 0);
            if (rx > 0 && ry > 0) {
              const pts = [];
              for (let i = 0; i < 8; i++) {
                const a = (i * Math.PI * 2) / 8;
                pts.push(toCanvasPt(cx + rx * Math.cos(a), cy + ry * Math.sin(a), mat));
              }
              objects.push({
                type: "circle",
                isClosed: true,
                fill: style.fill === undefined ? "#000000" : style.fill,
                stroke: style.stroke || "none",
                strokeWidth: strokeWidthScaled,
                points: pts
              });
            }
          } else if (tag === "rect") {
            const x = parseFloat(el.getAttribute("x")) || 0;
            const y = parseFloat(el.getAttribute("y")) || 0;
            const w = parseFloat(el.getAttribute("width")) || 0;
            const h = parseFloat(el.getAttribute("height")) || 0;
            if (w > 0 && h > 0) {
              objects.push({
                type: "rectangle",
                isClosed: true,
                fill: style.fill === undefined ? "#000000" : style.fill,
                stroke: style.stroke || "none",
                strokeWidth: strokeWidthScaled,
                points: [
                  toCanvasPt(x, y, mat, true),
                  toCanvasPt(x + w, y, mat, true),
                  toCanvasPt(x + w, y + h, mat, true),
                  toCanvasPt(x, y + h, mat, true)
                ]
              });
            }
          } else if (tag === "polygon") {
            const raw = (el.getAttribute("points") || "").trim().split(/[\s,]+/).map(Number).filter(Number.isFinite);
            const pts = [];
            for (let i = 0; i + 1 < raw.length; i += 2) {
              pts.push(toCanvasPt(raw[i], raw[i + 1], mat, true));
            }
            if (pts.length >= 2) {
              objects.push({
                type: "path",
                isClosed: true,
                fill: style.fill === undefined ? "#000000" : style.fill,
                stroke: style.stroke || "none",
                strokeWidth: strokeWidthScaled,
                points: pts
              });
            }
          } else if (tag === "path") {
            const d = el.getAttribute("d") || "";
            const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?/g) || [];
            let i = 0;
            let cmd = "";
            let curX = 0, curY = 0, startX = 0, startY = 0;
            let subPts = [];
            let hasZ = false;

            const flushSubpath = () => {
              if (subPts.length >= 2) {
                const closed = hasZ || (style.fill && style.fill !== "none");
                objects.push({
                  type: "path",
                  isClosed: !!closed,
                  fill: style.fill === undefined ? "#000000" : style.fill,
                  stroke: style.stroke || "none",
                  strokeWidth: strokeWidthScaled,
                  points: subPts
                });
              }
              subPts = [];
              hasZ = false;
            };

            const nextNum = () => parseFloat(tokens[i++]) || 0;
            while (i < tokens.length) {
              if (/^[a-zA-Z]$/.test(tokens[i])) {
                cmd = tokens[i++];
                if (cmd === "Z" || cmd === "z") {
                  hasZ = true;
                  curX = startX;
                  curY = startY;
                  flushSubpath();
                }
                continue;
              }
              const isRel = cmd === cmd.toLowerCase();
              const C = cmd.toUpperCase();
              if (C === "M") {
                const nx = nextNum() + (isRel ? curX : 0);
                const ny = nextNum() + (isRel ? curY : 0);
                if (subPts.length) flushSubpath();
                curX = startX = nx;
                curY = startY = ny;
                subPts.push(toCanvasPt(curX, curY, mat, true));
                cmd = isRel ? "l" : "L";
              } else if (C === "L") {
                curX = nextNum() + (isRel ? curX : 0);
                curY = nextNum() + (isRel ? curY : 0);
                subPts.push(toCanvasPt(curX, curY, mat, true));
              } else if (C === "H") {
                curX = nextNum() + (isRel ? curX : 0);
                subPts.push(toCanvasPt(curX, curY, mat, true));
              } else if (C === "V") {
                curY = nextNum() + (isRel ? curY : 0);
                subPts.push(toCanvasPt(curX, curY, mat, true));
              } else if (C === "Q") {
                const qx = nextNum() + (isRel ? curX : 0);
                const qy = nextNum() + (isRel ? curY : 0);
                const ex = nextNum() + (isRel ? curX : 0);
                const ey = nextNum() + (isRel ? curY : 0);
                if (subPts.length) subPts[subPts.length - 1].pointed = false;
                const mx = 0.25 * curX + 0.5 * qx + 0.25 * ex;
                const my = 0.25 * curY + 0.5 * qy + 0.25 * ey;
                subPts.push(toCanvasPt(mx, my, mat, false));
                curX = ex; curY = ey;
                subPts.push(toCanvasPt(curX, curY, mat, false));
              } else if (C === "C") {
                const x1 = nextNum() + (isRel ? curX : 0);
                const y1 = nextNum() + (isRel ? curY : 0);
                const x2 = nextNum() + (isRel ? curX : 0);
                const y2 = nextNum() + (isRel ? curY : 0);
                const ex = nextNum() + (isRel ? curX : 0);
                const ey = nextNum() + (isRel ? curY : 0);
                if (subPts.length) subPts[subPts.length - 1].pointed = false;
                const mx = 0.125 * curX + 0.375 * x1 + 0.375 * x2 + 0.125 * ex;
                const my = 0.125 * curY + 0.375 * y1 + 0.375 * y2 + 0.125 * ey;
                subPts.push(toCanvasPt(mx, my, mat, false));
                curX = ex; curY = ey;
                subPts.push(toCanvasPt(curX, curY, mat, false));
              } else if (C === "S" || C === "T") {
                if (C === "S") { nextNum(); nextNum(); }
                const ex = nextNum() + (isRel ? curX : 0);
                const ey = nextNum() + (isRel ? curY : 0);
                if (subPts.length) subPts[subPts.length - 1].pointed = false;
                curX = ex; curY = ey;
                subPts.push(toCanvasPt(curX, curY, mat, false));
              } else if (C === "A") {
                nextNum(); nextNum(); nextNum(); nextNum(); nextNum();
                const ex = nextNum() + (isRel ? curX : 0);
                const ey = nextNum() + (isRel ? curY : 0);
                curX = ex; curY = ey;
                subPts.push(toCanvasPt(curX, curY, mat, false));
              } else {
                i++;
              }
            }
            flushSubpath();
          }

          if (el.children) {
            Array.from(el.children).forEach(child => walk(child, mat, style));
          }
        };

        walk(svgEl, [1, 0, 0, 1, 0, 0], { fill: undefined, stroke: "none", strokeWidth: 0 });
        return objects;
      } catch (e) {
        return [];
      }
    }

    function loadCostumeToEditor() {
      const def = getActiveCostumeDef();
      if (!def || !mainCanvas || !mainCtx) return;

      if (costumeNameInput) {
        costumeNameInput.value = def.name;
      }

      // Inisialisasi objek vektor utuh (Kucing Scratch maupun sprite SVG dari library) jika belum ada
      if (!def.objects || def.objects.length === 0) {
        if (!def.isBlank && !def.svg && (def.name === "costume1" || def.name === "costume2")) {
          def.objects = getCatCostumeObjects(def.name);
        } else if (!def.isBlank && def.svg) {
          def.objects = parseSvgToVectorObjects(def.svg, mainCanvas.width, mainCanvas.height);
        } else {
          def.objects = [];
        }
      }

      let waitingSvgLoad = false;
      if (!def.baseCanvas) {
        def.baseCanvas = document.createElement("canvas");
        def.baseCanvas.width = mainCanvas.width;
        def.baseCanvas.height = mainCanvas.height;

        // Fallback raster hanya jika SVG tidak menghasilkan objek vektor atau kostum berupa URL/DataURL
        const rasterSrc = def.url || def.dataUrl;
        if ((!def.objects || def.objects.length === 0) && rasterSrc) {
          window.__artCache = window.__artCache || new Map();
          let img = window.__artCache.get(rasterSrc);
          if (!img) {
            img = new Image();
            img.src = rasterSrc;
            window.__artCache.set(rasterSrc, img);
          }
          const drawRasterToBase = () => {
            const bctx = def.baseCanvas.getContext("2d");
            bctx.clearRect(0, 0, def.baseCanvas.width, def.baseCanvas.height);
            const maxDim = Math.min(def.baseCanvas.width, def.baseCanvas.height) - 80;
            const aspect = (img.naturalWidth || 1) / (img.naturalHeight || 1);
            const dw = aspect >= 1 ? maxDim : maxDim * aspect;
            const dh = aspect >= 1 ? maxDim / aspect : maxDim;
            bctx.drawImage(img, (def.baseCanvas.width - dw) / 2, (def.baseCanvas.height - dh) / 2, dw, dh);
            if (getActiveCostumeDef() === def) {
              renderAll();
              saveCurrentCanvasToCostume(false);
              historyStack = [getHistorySnapshot()];
              redoStack = [];
              updateHistoryButtons();
            }
          };
          if (img.complete && img.naturalWidth) {
            drawRasterToBase();
          } else {
            waitingSvgLoad = true;
            img.addEventListener("load", drawRasterToBase, { once: true });
          }
        } else if ((!def.objects || def.objects.length === 0) && def.svg && def.name !== "costume1" && def.name !== "costume2" && typeof getArtImage === "function") {
          const img = getArtImage(def.svg);
          const drawSvgToBase = () => {
            const bctx = def.baseCanvas.getContext("2d");
            bctx.clearRect(0, 0, def.baseCanvas.width, def.baseCanvas.height);
            const size = Math.min(def.baseCanvas.width, def.baseCanvas.height) - 80;
            const x = (def.baseCanvas.width - size) / 2;
            const y = (def.baseCanvas.height - size) / 2;
            bctx.drawImage(img, x, y, size, size);
            if (getActiveCostumeDef() === def) {
              renderAll();
              saveCurrentCanvasToCostume(false);
              historyStack = [getHistorySnapshot()];
              redoStack = [];
              updateHistoryButtons();
            }
          };
          if (img && img.complete && img.naturalWidth) {
            drawSvgToBase();
          } else if (img) {
            waitingSvgLoad = true;
            img.addEventListener("load", drawSvgToBase, { once: true });
          }
        }
      }

      clearSelectionState();
      renderAll();
      if (!waitingSvgLoad) {
        saveCurrentCanvasToCostume(false);
      }
      if (typeof syncPaintModeUI === "function") syncPaintModeUI(def);
      historyStack = [getHistorySnapshot()];
      redoStack = [];
      updateHistoryButtons();
    }

    function updateSelectionBox() {
      if (!selectionBox) return;
      if (currentTool !== "select" || !selectedObj) {
        selectionBox.style.display = "none";
        return;
      }
      const box = getBox(selectedObj);
      if (!box) {
        selectionBox.style.display = "none";
        return;
      }
      selectionBox.style.display = "block";
      selectionBox.style.left = box.x + "px";
      selectionBox.style.top = box.y + "px";
      selectionBox.style.width = box.w + "px";
      selectionBox.style.height = box.h + "px";
    }

    function renderReshapeNodes() {
      if (!reshapeContainer) return;
      if (currentTool !== "reshape" || !selectedObj || !selectedObj.points) {
        reshapeContainer.style.display = "none";
        reshapeContainer.innerHTML = "";
        return;
      }
      reshapeContainer.style.display = "block";
      reshapeContainer.innerHTML = "";

      // Garis kontur putus-putus biru (#4C97FF) mengelilingi objek yang dipilih
      if (overlayCtx) {
        overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
        overlayCtx.save();
        overlayCtx.strokeStyle = "#4C97FF";
        overlayCtx.lineWidth = 1.8;
        overlayCtx.setLineDash([4, 4]);
        overlayCtx.beginPath();
        const isClosed = (selectedObj.isClosed !== false && selectedObj.type !== "line");
        const isRect = (selectedObj.type === "rectangle");
        drawSmoothPath(overlayCtx, selectedObj.points, isClosed, isRect);
        overlayCtx.stroke();
        overlayCtx.restore();
      }

      // Titik sudut (node) interaktif lingkaran putih berbingkai biru
      selectedObj.points.forEach((pt, idx) => {
        const nodeEl = document.createElement("div");
        nodeEl.className = "paint-reshape-node" + (idx === selectedNodeIdx ? " active" : "");
        nodeEl.style.left = pt.x + "px";
        nodeEl.style.top = pt.y + "px";
        nodeEl.title = `Titik Sudut #${idx + 1} (Tarik untuk ubah bentuk, klik ganda untuk hapus)`;

        nodeEl.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          if (e.button !== 0) return;
          selectedNodeIdx = idx;
          isDraggingNode = true;
          document.querySelectorAll(".paint-reshape-node").forEach(n => n.classList.remove("active"));
          nodeEl.classList.add("active");
        });

        nodeEl.addEventListener("dblclick", (e) => {
          e.stopPropagation();
          if (selectedObj && selectedObj.points && selectedObj.points.length > 2) {
            selectedObj.points.splice(idx, 1);
            selectedNodeIdx = -1;
            renderAll();
            pushHistory();
            saveCurrentCanvasToCostume();
            showScratchToast("Titik sudut dihapus dari bentuk.", "✂️");
          }
        });

        reshapeContainer.appendChild(nodeEl);
      });
    }

    function tryInsertReshapePoint(pos) {
      if (!selectedObj || !selectedObj.points || selectedObj.points.length < 2) return false;
      const pts = selectedObj.points;
      const isClosed = (selectedObj.isClosed !== false && selectedObj.type !== "line");
      const maxSeg = isClosed ? pts.length : pts.length - 1;
      let bestDist = Infinity;
      let bestIdx = -1;

      for (let i = 0; i < maxSeg; i++) {
        const p1 = pts[i];
        const p2 = pts[(i + 1) % pts.length];
        const d = distToSegment(pos, p1, p2);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }

      if (bestDist <= 12 && bestIdx !== -1) {
        const newPt = { x: Math.round(pos.x), y: Math.round(pos.y) };
        pts.splice(bestIdx + 1, 0, newPt);
        selectedNodeIdx = bestIdx + 1;
        renderAll();
        pushHistory();
        saveCurrentCanvasToCostume();
        showScratchToast("Titik baru ditambahkan ke bentuk!", "✨");
        return true;
      }
      return false;
    }

    function setActiveToolButton(toolName) {
      currentTool = toolName;
      document.querySelectorAll(".paint-tool-btn").forEach(b => {
        b.classList.toggle("active", b.dataset.tool === toolName);
      });
      if (canvasStage) {
        if (currentTool === "select") canvasStage.style.cursor = "default";
        else if (currentTool === "reshape") canvasStage.style.cursor = "pointer";
        else if (currentTool === "text") canvasStage.style.cursor = "text";
        else canvasStage.style.cursor = "crosshair";
      }
      if (currentTool === "select") {
        updateSelectionBox();
        if (reshapeContainer) reshapeContainer.style.display = "none";
        if (reshapeOpts) reshapeOpts.style.display = "none";
      } else if (currentTool === "reshape") {
        if (selectionBox) selectionBox.style.display = "none";
        renderReshapeNodes();
        if (reshapeOpts) reshapeOpts.style.display = "flex";
      } else {
        if (selectionBox) selectionBox.style.display = "none";
        if (reshapeContainer) reshapeContainer.style.display = "none";
        if (reshapeOpts) reshapeOpts.style.display = "none";
      }
    }

    // Tombol Opsi Reshape: Curved, Pointed, Delete
    if (btnCurved) {
      btnCurved.addEventListener("click", () => {
        if (selectedObj && selectedObj.points && selectedNodeIdx >= 0) {
          selectedObj.points[selectedNodeIdx].pointed = false;
          renderAll();
          pushHistory();
          saveCurrentCanvasToCostume();
          showScratchToast("Titik diubah menjadi kurva melengkung (Curved).", "〰️");
        }
      });
    }

    if (btnPointed) {
      btnPointed.addEventListener("click", () => {
        if (selectedObj && selectedObj.points && selectedNodeIdx >= 0) {
          selectedObj.points[selectedNodeIdx].pointed = true;
          renderAll();
          pushHistory();
          saveCurrentCanvasToCostume();
          showScratchToast("Titik diubah menjadi sudut lancip (Pointed).", "📐");
        }
      });
    }

    if (btnDelNode) {
      btnDelNode.addEventListener("click", () => {
        if (selectedObj && selectedObj.points && selectedNodeIdx >= 0 && selectedObj.points.length > 2) {
          selectedObj.points.splice(selectedNodeIdx, 1);
          selectedNodeIdx = -1;
          renderAll();
          pushHistory();
          saveCurrentCanvasToCostume();
          showScratchToast("Titik sudut berhasil dihapus.", "✂️");
        }
      });
    }

    // Canvas Position Calculation with Zoom
    function getCanvasPos(e) {
      const rect = mainCanvas.getBoundingClientRect();
      const scaleX = mainCanvas.width / rect.width;
      const scaleY = mainCanvas.height / rect.height;
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
      };
    }

    // Pointer Events on Canvas for Interactive Drawing & Selection
    if (mainCanvas && overlayCanvas) {
      const handlePointerDown = (e) => {
        if (e.button !== 0) return;
        const pos = getCanvasPos(e);
        startX = pos.x;
        startY = pos.y;
        lastX = pos.x;
        lastY = pos.y;

        // Mode EYEDROPPER: ambil warna piksel dari kanvas
        if (isEyedropperActive) {
          isEyedropperActive = false;
          mainCanvas.style.cursor = "";
          const eyeBtn = document.getElementById("csb-eyedropper-btn");
          if (eyeBtn) eyeBtn.classList.remove("active");
          const px = Math.max(0, Math.min(mainCanvas.width - 1, Math.round(pos.x)));
          const py = Math.max(0, Math.min(mainCanvas.height - 1, Math.round(pos.y)));
          const d = mainCtx.getImageData(px, py, 1, 1).data;
          if (d[3] > 0) {
            const hex = "#" + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, "0")).join("");
            if (typeof window.__applyPickedFillHex === "function") {
              window.__applyPickedFillHex(hex);
            }
          }
          return;
        }

        // Mode SELECT: klik pada kanvas untuk memilih objek (mendukung Shift+Klik & Marquee multi-select)
        if (currentTool === "select") {
          const hit = hitTestObject(pos);
          if (hit) {
            pendingSingleSelectHit = null;
            if (e.shiftKey) {
              const idx = selectedObjs.indexOf(hit);
              if (idx >= 0) selectedObjs.splice(idx, 1);
              else selectedObjs.push(hit);
              syncSelectedGroup();
            } else if (!selectedObjs.includes(hit)) {
              selectedObjs = [hit];
              syncSelectedGroup();
            } else if (selectedObjs.length > 1) {
              pendingSingleSelectHit = hit;
            }
            if (selectedObj) {
              isDraggingSelected = true;
              dragStartPos = pos;
              initialObjState = JSON.parse(JSON.stringify(selectedObj));
            }
            updateSelectionBox();
            renderAll();
          } else {
            pendingSingleSelectHit = null;
            if (!e.shiftKey) {
              clearSelectionState();
            }
            isMarqueeSelecting = true;
            marqueeStart = pos;
            updateSelectionBox();
            renderAll();
          }
          return;
        }

        // Mode RESHAPE: klik untuk pilih objek, tambah titik sudut, atau geser bentuk
        if (currentTool === "reshape") {
          const hit = hitTestObject(pos);
          if (hit && hit.type !== "group") {
            selectedObjs = [hit];
            syncSelectedGroup();
            // Jika klik pada sisi kurva yang dipilih, sisipkan titik baru
            if (tryInsertReshapePoint(pos)) {
              return;
            }
            isDraggingSelected = true;
            dragStartPos = pos;
            initialObjState = JSON.parse(JSON.stringify(selectedObj));
            renderReshapeNodes();
            renderAll();
          } else {
            clearSelectionState();
            renderReshapeNodes();
            renderAll();
          }
          return;
        }

        // Mode Menggambar
        isDrawing = true;
        const def = getActiveCostumeDef();
        if (!def.baseCanvas) {
          def.baseCanvas = document.createElement("canvas");
          def.baseCanvas.width = mainCanvas.width;
          def.baseCanvas.height = mainCanvas.height;
        }
        const baseCtx = def.baseCanvas.getContext("2d");

        if (currentTool === "brush") {
          baseCtx.save();
          baseCtx.beginPath();
          baseCtx.strokeStyle = fillColor;
          baseCtx.lineWidth = strokeWidth;
          baseCtx.lineCap = "round";
          baseCtx.lineJoin = "round";
          baseCtx.moveTo(startX, startY);
          baseCtx.lineTo(startX, startY);
          baseCtx.stroke();
          baseCtx.restore();
          renderAll();
        } else if (currentTool === "eraser") {
          baseCtx.save();
          baseCtx.globalCompositeOperation = "destination-out";
          baseCtx.beginPath();
          baseCtx.strokeStyle = "rgba(0,0,0,1)";
          baseCtx.lineWidth = Math.max(strokeWidth * 2.5, 12);
          baseCtx.lineCap = "round";
          baseCtx.lineJoin = "round";
          baseCtx.moveTo(startX, startY);
          baseCtx.lineTo(startX, startY);
          baseCtx.stroke();
          baseCtx.restore();
          renderAll();
        } else if (currentTool === "fill") {
          isDrawing = false;
          const activeFill = getActiveFillValue();
          if (!def.isBitmap && def.objects && def.objects.length) {
            const hit = hitTestObject(pos);
            if (hit) {
              hit.fill = activeFill;
              renderAll();
              pushHistory();
              saveCurrentCanvasToCostume();
              return;
            }
          }
          // Flood fill pada piksel kanvas (mode Bitmap atau area raster)
          floodFillCanvas(def.baseCanvas, startX, startY, activeFill);
          renderAll();
          pushHistory();
          saveCurrentCanvasToCostume();
        } else if (currentTool === "text") {
          isDrawing = false;
          scratchDialogPrompt("Tuliskan teks untuk ditambahkan ke kostum:", "Dieng Cyber", "Tambah Teks Kostum").then((userText) => {
            if (userText && userText.trim()) {
              const fSize = Math.max(strokeWidth * 6, 28);
              mainCtx.font = `bold ${fSize}px 'Plus Jakarta Sans', Arial, sans-serif`;
              const m = mainCtx.measureText(userText.trim());
              const newObj = {
                type: "text",
                text: userText.trim(),
                x: Math.round(startX),
                y: Math.round(startY),
                w: Math.max(m.width, 24),
                h: fSize,
                fontSize: fSize,
                fill: fillColor
              };
              if (!def.objects) def.objects = [];
              def.objects.push(newObj);
              selectedObjs = [newObj];
              syncSelectedGroup();
              setActiveToolButton("select");
              renderAll();
              pushHistory();
              saveCurrentCanvasToCostume();
            }
          });
        }
      };

      const handlePointerMove = (e) => {
        const pos = getCanvasPos(e);
        const curX = pos.x;
        const curY = pos.y;
        // PENTING: Perbarui lastX dan lastY untuk semua pergerakan mouse agar bentuk tidak mengecil!
        lastX = curX;
        lastY = curY;

        // Marquee multi-select di mode SELECT
        if (isMarqueeSelecting && marqueeStart && overlayCtx) {
          overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
          const rx = Math.min(marqueeStart.x, curX);
          const ry = Math.min(marqueeStart.y, curY);
          const rw = Math.abs(curX - marqueeStart.x);
          const rh = Math.abs(curY - marqueeStart.y);
          overlayCtx.save();
          overlayCtx.fillStyle = "rgba(59, 130, 246, 0.12)";
          overlayCtx.strokeStyle = "#3b82f6";
          overlayCtx.lineWidth = 1.5;
          overlayCtx.setLineDash([4, 3]);
          overlayCtx.fillRect(rx, ry, rw, rh);
          overlayCtx.strokeRect(rx, ry, rw, rh);
          overlayCtx.restore();
          return;
        }

        // Geser seluruh objek yang dipilih (Select atau Reshape drag)
        if (isDraggingSelected && selectedObj && initialObjState) {
          const dx = curX - dragStartPos.x;
          const dy = curY - dragStartPos.y;
          moveVectorObject(selectedObj, initialObjState, dx, dy);
          if (currentTool === "select") updateSelectionBox();
          else if (currentTool === "reshape") renderReshapeNodes();
          renderAll(false);
          return;
        }

        // Geser titik sudut Reshape
        if (isDraggingNode && selectedObj && selectedNodeIdx >= 0 && selectedObj.points) {
          selectedObj.points[selectedNodeIdx].x = Math.round(curX);
          selectedObj.points[selectedNodeIdx].y = Math.round(curY);
          renderReshapeNodes();
          renderAll(false);
          return;
        }

        // Resize objek menggunakan handle
        if (isResizing && selectedObj && initialBox && initialObjState) {
          const dx = curX - dragStartPos.x;
          const dy = curY - dragStartPos.y;
          let newX = initialBox.x;
          let newY = initialBox.y;
          let newW = initialBox.w;
          let newH = initialBox.h;

          if (activeHandle === "tl") { newX += dx; newY += dy; newW -= dx; newH -= dy; }
          else if (activeHandle === "tm") { newY += dy; newH -= dy; }
          else if (activeHandle === "tr") { newY += dy; newW += dx; newH -= dy; }
          else if (activeHandle === "mr") { newW += dx; }
          else if (activeHandle === "br") { newW += dx; newH += dy; }
          else if (activeHandle === "bm") { newH += dy; }
          else if (activeHandle === "bl") { newX += dx; newW -= dx; newH += dy; }
          else if (activeHandle === "ml") { newX += dx; newW -= dx; }

          newW = Math.max(newW, 10);
          newH = Math.max(newH, 10);

          resizeVectorObject(selectedObj, initialObjState, initialBox, newX, newY, newW, newH);
          updateSelectionBox();
          renderAll(false);
          return;
        }

        // Rotasi objek
        if (isRotating && selectedObj && initialBox && initialObjState) {
          const cx = initialBox.x + initialBox.w / 2;
          const cy = initialBox.y + initialBox.h / 2;
          const currentAngle = Math.atan2(curY - cy, curX - cx);
          const startAngle = Math.atan2(dragStartPos.y - cy, dragStartPos.x - cx);
          const diff = currentAngle - startAngle;

          rotateVectorObject(selectedObj, initialObjState, cx, cy, diff);
          updateSelectionBox();
          renderAll(false);
          return;
        }

        if (!isDrawing) return;
        const def = getActiveCostumeDef();
        const baseCtx = def.baseCanvas ? def.baseCanvas.getContext("2d") : null;

        if (currentTool === "brush" && baseCtx) {
          baseCtx.save();
          baseCtx.beginPath();
          baseCtx.strokeStyle = fillColor;
          baseCtx.lineWidth = strokeWidth;
          baseCtx.lineCap = "round";
          baseCtx.lineJoin = "round";
          baseCtx.moveTo(startX, startY);
          baseCtx.lineTo(curX, curY);
          baseCtx.stroke();
          baseCtx.restore();
          renderAll();
        } else if (currentTool === "eraser" && baseCtx) {
          baseCtx.save();
          baseCtx.globalCompositeOperation = "destination-out";
          baseCtx.beginPath();
          baseCtx.strokeStyle = "rgba(0,0,0,1)";
          baseCtx.lineWidth = Math.max(strokeWidth * 2.5, 12);
          baseCtx.lineCap = "round";
          baseCtx.lineJoin = "round";
          baseCtx.moveTo(startX, startY);
          baseCtx.lineTo(curX, curY);
          baseCtx.stroke();
          baseCtx.restore();
          renderAll();
        } else if (currentTool === "line") {
          overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
          overlayCtx.beginPath();
          overlayCtx.strokeStyle = outlineColor || fillColor;
          overlayCtx.lineWidth = strokeWidth;
          overlayCtx.lineCap = "round";
          overlayCtx.moveTo(startX, startY);
          overlayCtx.lineTo(curX, curY);
          overlayCtx.stroke();
        } else if (currentTool === "rectangle") {
          overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
          const rx = Math.min(startX, curX);
          const ry = Math.min(startY, curY);
          const rw = Math.abs(curX - startX);
          const rh = Math.abs(curY - startY);
          overlayCtx.fillStyle = fillColor;
          overlayCtx.fillRect(rx, ry, rw, rh);
          if (strokeWidth > 0) {
            overlayCtx.strokeStyle = outlineColor;
            overlayCtx.lineWidth = strokeWidth;
            overlayCtx.strokeRect(rx, ry, rw, rh);
          }
        } else if (currentTool === "circle") {
          overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
          const cx = (startX + curX) / 2;
          const cy = (startY + curY) / 2;
          const rx = Math.abs(curX - startX) / 2;
          const ry = Math.abs(curY - startY) / 2;
          overlayCtx.beginPath();
          overlayCtx.ellipse(cx, cy, Math.max(rx, 1), Math.max(ry, 1), 0, 0, Math.PI * 2);
          overlayCtx.fillStyle = fillColor;
          overlayCtx.fill();
          if (strokeWidth > 0) {
            overlayCtx.strokeStyle = outlineColor;
            overlayCtx.lineWidth = strokeWidth;
            overlayCtx.stroke();
          }
        }
      };

      const handlePointerUp = () => {
        if (isMarqueeSelecting) {
          isMarqueeSelecting = false;
          if (marqueeStart && overlayCtx) {
            overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
            const rx = Math.min(marqueeStart.x, lastX);
            const ry = Math.min(marqueeStart.y, lastY);
            const rw = Math.abs(lastX - marqueeStart.x);
            const rh = Math.abs(lastY - marqueeStart.y);
            if (rw > 4 || rh > 4) {
              const def = getActiveCostumeDef();
              if (def && def.objects) {
                def.objects.forEach(o => {
                  const b = getBox(o);
                  if (!b) return;
                  const overlaps = !(b.x + b.w < rx || b.x > rx + rw || b.y + b.h < ry || b.y > ry + rh);
                  if (overlaps && !selectedObjs.includes(o)) {
                    selectedObjs.push(o);
                  }
                });
                syncSelectedGroup();
                updateSelectionBox();
                renderAll();
              }
            }
          }
          marqueeStart = null;
          return;
        }
        if (isDraggingSelected) {
          isDraggingSelected = false;
          const movedDist = Math.hypot(lastX - dragStartPos.x, lastY - dragStartPos.y);
          if (pendingSingleSelectHit && movedDist < 3) {
            selectedObjs = [pendingSingleSelectHit];
            syncSelectedGroup();
            pendingSingleSelectHit = null;
            updateSelectionBox();
            renderAll();
            return;
          }
          pendingSingleSelectHit = null;
          pushHistory();
          saveCurrentCanvasToCostume();
          return;
        }
        if (isDraggingNode) {
          isDraggingNode = false;
          pushHistory();
          saveCurrentCanvasToCostume();
          return;
        }
        if (isResizing) {
          isResizing = false;
          pushHistory();
          saveCurrentCanvasToCostume();
          return;
        }
        if (isRotating) {
          isRotating = false;
          pushHistory();
          saveCurrentCanvasToCostume();
          return;
        }

        if (!isDrawing) return;
        isDrawing = false;
        const def = getActiveCostumeDef();
        if (!def.objects) def.objects = [];

        if (currentTool === "line") {
          overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
          const newObj = {
            type: "line",
            isClosed: false,
            fill: "none",
            stroke: outlineColor || fillColor,
            strokeWidth: Math.max(strokeWidth, 2),
            points: [
              { x: Math.round(startX), y: Math.round(startY), pointed: true },
              { x: Math.round(lastX), y: Math.round(lastY), pointed: true }
            ]
          };
          def.objects.push(newObj);
          selectedObjs = [newObj];
          syncSelectedGroup();
          setActiveToolButton("select");
          renderAll();
          pushHistory();
          saveCurrentCanvasToCostume();
        } else if (currentTool === "rectangle") {
          overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
          const rx = Math.min(startX, lastX);
          const ry = Math.min(startY, lastY);
          const rw = Math.max(Math.abs(lastX - startX), 6);
          const rh = Math.max(Math.abs(lastY - startY), 6);
          const newObj = {
            type: "rectangle",
            isClosed: true,
            fill: fillColor,
            stroke: outlineColor,
            strokeWidth: strokeWidth,
            points: [
              { x: rx, y: ry, pointed: true },
              { x: rx + rw, y: ry, pointed: true },
              { x: rx + rw, y: ry + rh, pointed: true },
              { x: rx, y: ry + rh, pointed: true }
            ]
          };
          def.objects.push(newObj);
          selectedObjs = [newObj];
          syncSelectedGroup();
          setActiveToolButton("select");
          renderAll();
          pushHistory();
          saveCurrentCanvasToCostume();
        } else if (currentTool === "circle") {
          overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
          const cx = (startX + lastX) / 2;
          const cy = (startY + lastY) / 2;
          const rx = Math.max(Math.abs(lastX - startX) / 2, 4);
          const ry = Math.max(Math.abs(lastY - startY) / 2, 4);
          const angles = [0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4, Math.PI, (5 * Math.PI) / 4, (3 * Math.PI) / 2, (7 * Math.PI) / 4];
          const newObj = {
            type: "circle",
            isClosed: true,
            fill: fillColor,
            stroke: outlineColor,
            strokeWidth: strokeWidth,
            points: angles.map(a => ({
              x: Math.round(cx + rx * Math.cos(a)),
              y: Math.round(cy + ry * Math.sin(a)),
              pointed: false
            }))
          };
          def.objects.push(newObj);
          selectedObjs = [newObj];
          syncSelectedGroup();
          setActiveToolButton("select");
          renderAll();
          pushHistory();
          saveCurrentCanvasToCostume();
        } else if (currentTool === "brush" || currentTool === "eraser") {
          renderAll();
          pushHistory();
          saveCurrentCanvasToCostume();
        }
      };

      mainCanvas.addEventListener("pointerdown", handlePointerDown);
      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
    }

    // Interaksi Drag Box Seleksi & Handle Resize
    if (selectionBox) {
      selectionBox.addEventListener("pointerdown", (e) => {
        if (e.target !== selectionBox) return;
        if (e.button !== 0 || !selectedObj) return;
        e.stopPropagation();
        isDraggingSelected = true;
        const pos = getCanvasPos(e);
        dragStartPos = pos;
        initialObjState = JSON.parse(JSON.stringify(selectedObj));
      });

      selectionBox.querySelectorAll(".paint-sel-handle").forEach(handle => {
        handle.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          if (e.button !== 0 || !selectedObj) return;
          isResizing = true;
          activeHandle = Array.from(handle.classList).find(c => c.startsWith("handle-")).replace("handle-", "");
          dragStartPos = getCanvasPos(e);
          initialBox = getBox(selectedObj);
          initialObjState = JSON.parse(JSON.stringify(selectedObj));
        });
      });

      const rotator = selectionBox.querySelector(".paint-sel-rotator");
      if (rotator) {
        rotator.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          if (e.button !== 0 || !selectedObj) return;
          isRotating = true;
          dragStartPos = getCanvasPos(e);
          initialBox = getBox(selectedObj);
          initialObjState = JSON.parse(JSON.stringify(selectedObj));
        });
      }
    }

    // Tool Buttons Switching
    const toolBtns = document.querySelectorAll(".paint-tool-btn");
    toolBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const toolName = btn.dataset.tool || "select";
        setActiveToolButton(toolName);
        renderAll();
      });
    });

    // Rename Costume
    if (costumeNameInput) {
      costumeNameInput.addEventListener("change", () => {
        const newName = costumeNameInput.value.trim();
        if (!newName) {
          costumeNameInput.value = state.sprite.costume;
          return;
        }
        const def = getActiveCostumeDef();
        if (def) {
          def.name = newName;
          state.sprite.costume = newName;
          if (typeof refreshAssetBlockOptions === "function") refreshAssetBlockOptions();
          renderCostumesList();
          showScratchToast(`Nama kostum diubah menjadi "${newName}".`, "✏️");
        }
      });
    }

    // Undo & Redo Handlers
    function restoreHistorySnapshot(snap) {
      const def = getActiveCostumeDef();
      if (!def || !snap) return;
      if (typeof snap === "string") {
        const img = new Image();
        img.onload = () => {
          if (!def.baseCanvas) {
            def.baseCanvas = document.createElement("canvas");
            def.baseCanvas.width = mainCanvas.width;
            def.baseCanvas.height = mainCanvas.height;
          }
          def.baseCanvas.getContext("2d").clearRect(0, 0, 480, 360);
          def.baseCanvas.getContext("2d").drawImage(img, 0, 0);
          def.objects = [];
          clearSelectionState();
          renderAll();
          saveCurrentCanvasToCostume();
          updateHistoryButtons();
        };
        img.src = snap;
      } else {
        def.objects = JSON.parse(JSON.stringify(snap.objects || []));
        clearSelectionState();
        if (snap.baseData) {
          const img = new Image();
          img.onload = () => {
            if (!def.baseCanvas) {
              def.baseCanvas = document.createElement("canvas");
              def.baseCanvas.width = mainCanvas.width;
              def.baseCanvas.height = mainCanvas.height;
            }
            def.baseCanvas.getContext("2d").clearRect(0, 0, 480, 360);
            def.baseCanvas.getContext("2d").drawImage(img, 0, 0);
            renderAll();
            saveCurrentCanvasToCostume();
            updateHistoryButtons();
          };
          img.src = snap.baseData;
        } else {
          renderAll();
          saveCurrentCanvasToCostume();
          updateHistoryButtons();
        }
      }
    }

    if (btnUndo) {
      btnUndo.addEventListener("click", () => {
        if (historyStack.length <= 1) return;
        const currentSnap = historyStack.pop();
        redoStack.push(currentSnap);
        const prevSnap = historyStack[historyStack.length - 1];
        restoreHistorySnapshot(prevSnap);
      });
    }

    if (btnRedo) {
      btnRedo.addEventListener("click", () => {
        if (!redoStack.length) return;
        const nextSnap = redoStack.pop();
        historyStack.push(nextSnap);
        restoreHistorySnapshot(nextSnap);
      });
    }

    // Group & Ungroup Objek Vektor
    if (btnGroup) {
      btnGroup.addEventListener("click", () => {
        const def = getActiveCostumeDef();
        if (!def || !Array.isArray(def.objects) || selectedObjs.length < 2) return;
        const orderedItems = [];
        let insertIdx = -1;
        for (let i = def.objects.length - 1; i >= 0; i--) {
          if (selectedObjs.includes(def.objects[i])) {
            if (insertIdx === -1) insertIdx = i;
            orderedItems.unshift(def.objects[i]);
            def.objects.splice(i, 1);
          }
        }
        if (orderedItems.length < 2) return;
        const groupObj = { type: "group", items: orderedItems };
        const targetIdx = Math.max(0, Math.min(def.objects.length, insertIdx - (orderedItems.length - 1)));
        def.objects.splice(targetIdx, 0, groupObj);
        selectedObjs = [groupObj];
        syncSelectedGroup();
        renderAll();
        pushHistory();
        saveCurrentCanvasToCostume();
        showScratchToast("Objek digabungkan menjadi Grup (Group)!", "🧩");
      });
    }

    if (btnUngroup) {
      btnUngroup.addEventListener("click", () => {
        const def = getActiveCostumeDef();
        if (!def || !Array.isArray(def.objects)) return;
        const hasGroup = selectedObjs.some(o => o && o.type === "group");
        if (!hasGroup) return;
        for (let i = 0; i < def.objects.length; i++) {
          const obj = def.objects[i];
          if (selectedObjs.includes(obj) && obj.type === "group") {
            const children = Array.isArray(obj.items) ? obj.items : [];
            def.objects.splice(i, 1, ...children);
            i += Math.max(0, children.length - 1);
          }
        }
        clearSelectionState();
        renderAll();
        pushHistory();
        saveCurrentCanvasToCostume();
        showScratchToast("Grup dipisahkan kembali (Ungroup)!", "✂️");
      });
    }

    function moveSelectedLayer(mode) {
      const def = getActiveCostumeDef();
      if (!def || !Array.isArray(def.objects) || !selectedObjs.length) return;
      const objs = def.objects;
      if (mode === "forward") {
        for (let i = objs.length - 2; i >= 0; i--) {
          if (selectedObjs.includes(objs[i]) && !selectedObjs.includes(objs[i + 1])) {
            const tmp = objs[i];
            objs[i] = objs[i + 1];
            objs[i + 1] = tmp;
          }
        }
      } else if (mode === "backward") {
        for (let i = 1; i < objs.length; i++) {
          if (selectedObjs.includes(objs[i]) && !selectedObjs.includes(objs[i - 1])) {
            const tmp = objs[i];
            objs[i] = objs[i - 1];
            objs[i - 1] = tmp;
          }
        }
      } else if (mode === "front") {
        const rest = objs.filter(o => !selectedObjs.includes(o));
        const sel = objs.filter(o => selectedObjs.includes(o));
        def.objects = rest.concat(sel);
      } else if (mode === "back") {
        const sel = objs.filter(o => selectedObjs.includes(o));
        const rest = objs.filter(o => !selectedObjs.includes(o));
        def.objects = sel.concat(rest);
      }
      renderAll();
      pushHistory();
      saveCurrentCanvasToCostume();
    }

    if (btnForward) btnForward.addEventListener("click", () => moveSelectedLayer("forward"));
    if (btnBackward) btnBackward.addEventListener("click", () => moveSelectedLayer("backward"));
    if (btnFront) btnFront.addEventListener("click", () => moveSelectedLayer("front"));
    if (btnBack) btnBack.addEventListener("click", () => moveSelectedLayer("back"));

    // Flip Horizontal & Flip Vertical
    if (btnFlipH) {
      btnFlipH.addEventListener("click", () => {
        const def = getActiveCostumeDef();
        if (selectedObj) {
          const box = getBox(selectedObj);
          if (box) {
            const cx = box.x + box.w / 2;
            flipVectorObject(selectedObj, cx, 0, "h");
            renderAll();
            pushHistory();
            saveCurrentCanvasToCostume();
            showScratchToast("Objek terpilih dibalik horizontal (Flip Horizontal)", "↔️");
            return;
          }
        }
        if (!mainCanvas || !mainCtx || !def) return;
        if (def.baseCanvas) {
          const temp = document.createElement("canvas");
          temp.width = mainCanvas.width;
          temp.height = mainCanvas.height;
          temp.getContext("2d").drawImage(def.baseCanvas, 0, 0);
          const bCtx = def.baseCanvas.getContext("2d");
          bCtx.clearRect(0, 0, mainCanvas.width, mainCanvas.height);
          bCtx.save();
          bCtx.translate(mainCanvas.width, 0);
          bCtx.scale(-1, 1);
          bCtx.drawImage(temp, 0, 0);
          bCtx.restore();
        }
        if (def.objects) {
          def.objects.forEach(obj => {
            if (obj.points) {
              obj.points.forEach(p => { p.x = mainCanvas.width - p.x; });
            } else if (obj.type === "text") {
              obj.x = mainCanvas.width - obj.x - (obj.w || 30);
            }
          });
        }
        renderAll();
        pushHistory();
        saveCurrentCanvasToCostume();
        showScratchToast("Kostum dibalik secara horizontal (Flip Horizontal)", "↔️");
      });
    }

    if (btnFlipV) {
      btnFlipV.addEventListener("click", () => {
        const def = getActiveCostumeDef();
        if (selectedObj) {
          const box = getBox(selectedObj);
          if (box) {
            const cy = box.y + box.h / 2;
            flipVectorObject(selectedObj, 0, cy, "v");
            renderAll();
            pushHistory();
            saveCurrentCanvasToCostume();
            showScratchToast("Objek terpilih dibalik vertikal (Flip Vertical)", "↕️");
            return;
          }
        }
        if (!mainCanvas || !mainCtx || !def) return;
        if (def.baseCanvas) {
          const temp = document.createElement("canvas");
          temp.width = mainCanvas.width;
          temp.height = mainCanvas.height;
          temp.getContext("2d").drawImage(def.baseCanvas, 0, 0);
          const bCtx = def.baseCanvas.getContext("2d");
          bCtx.clearRect(0, 0, mainCanvas.width, mainCanvas.height);
          bCtx.save();
          bCtx.translate(0, mainCanvas.height);
          bCtx.scale(1, -1);
          bCtx.drawImage(temp, 0, 0);
          bCtx.restore();
        }
        if (def.objects) {
          def.objects.forEach(obj => {
            if (obj.points) {
              obj.points.forEach(p => { p.y = mainCanvas.height - p.y; });
            } else if (obj.type === "text") {
              obj.y = mainCanvas.height - obj.y - (obj.h || 30);
            }
          });
        }
        renderAll();
        pushHistory();
        saveCurrentCanvasToCostume();
        showScratchToast("Kostum dibalik secara vertikal (Flip Vertical)", "↕️");
      });
    }

    // Delete (Hapus Objek Terpilih atau Bersihkan Kanvas)
    function deleteSelectedOrClear() {
      const def = getActiveCostumeDef();
      if (selectedObjs.length > 0 && def && def.objects) {
        let removed = 0;
        for (let i = def.objects.length - 1; i >= 0; i--) {
          if (selectedObjs.includes(def.objects[i])) {
            def.objects.splice(i, 1);
            removed++;
          }
        }
        if (removed > 0) {
          clearSelectionState();
          renderAll();
          pushHistory();
          saveCurrentCanvasToCostume();
          showScratchToast("Objek berhasil dihapus.", "🗑️");
          return;
        }
      }
      scratchDialogConfirm("Bersihkan seluruh isi gambar pada kostum ini?", "Bersihkan Kostum", "Ya, Bersihkan", "Batal", true).then((ok) => {
        if (!ok) return;
        if (def) {
          if (def.baseCanvas) def.baseCanvas.getContext("2d").clearRect(0, 0, 480, 360);
          def.objects = [];
        }
        selectedObj = null;
        selectedNodeIdx = -1;
        renderAll();
        pushHistory();
        saveCurrentCanvasToCostume();
        showScratchToast("Isi gambar kostum telah dibersihkan.", "🧹");
      });
    }

    if (btnDelete) {
      btnDelete.addEventListener("click", deleteSelectedOrClear);
    }

    // Keyboard Shortcuts: Delete/Backspace & Arrow Nudge
    window.addEventListener("keydown", (e) => {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      if (!selectedObj) return;

      if (e.key === "Delete" || e.key === "Backspace") {
        if (currentTool === "reshape" && selectedNodeIdx >= 0 && selectedObj.points && selectedObj.points.length > 2) {
          selectedObj.points.splice(selectedNodeIdx, 1);
          selectedNodeIdx = -1;
          renderAll();
          pushHistory();
          saveCurrentCanvasToCostume();
          showScratchToast("Titik sudut dihapus.", "✂️");
        } else {
          deleteSelectedOrClear();
        }
      } else if (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "ArrowRight") {
        const step = e.shiftKey ? 10 : 2;
        const dx = (e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0);
        const dy = (e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0);
        nudgeVectorObject(selectedObj, dx, dy);
        updateSelectionBox();
        if (currentTool === "reshape") renderReshapeNodes();
        renderAll(false);
        saveCurrentCanvasToCostume();
      }
    });

    // Copy & Paste
    if (btnCopy) {
      btnCopy.addEventListener("click", () => {
        if (selectedObj) {
          const copyData = JSON.parse(JSON.stringify(selectedObj));
          if (copyData._isTempMulti) delete copyData._isTempMulti;
          clipboardData = { isObject: true, data: copyData };
          showScratchToast("Objek terpilih disalin ke clipboard.", "📋");
        } else if (mainCanvas) {
          clipboardData = { isObject: false, data: mainCanvas.toDataURL() };
          showScratchToast("Gambar kostum disalin ke clipboard.", "📋");
        }
      });
    }

    if (btnPaste) {
      btnPaste.addEventListener("click", () => {
        if (!clipboardData) return;
        const def = getActiveCostumeDef();
        if (clipboardData.isObject && clipboardData.data) {
          const clone = JSON.parse(JSON.stringify(clipboardData.data));
          nudgeVectorObject(clone, 16, 16);
          if (!def.objects) def.objects = [];
          def.objects.push(clone);
          selectedObjs = [clone];
          syncSelectedGroup();
          setActiveToolButton("select");
          renderAll();
          pushHistory();
          saveCurrentCanvasToCostume();
          showScratchToast("Objek berhasil ditempel.", "📥");
        } else if (clipboardData.data && typeof clipboardData.data === "string") {
          const img = new Image();
          img.onload = () => {
            if (def && def.baseCanvas) {
              def.baseCanvas.getContext("2d").drawImage(img, 10, 10);
            }
            renderAll();
            pushHistory();
            saveCurrentCanvasToCostume();
            showScratchToast("Gambar kostum berhasil ditempel.", "📥");
          };
          img.src = clipboardData.data;
        }
      });
    }

    function hexToRgbaArr(hex) {
      if (!hex || hex === "none" || hex === "transparent") return [0, 0, 0, 0];
      const h = hex.replace("#", "");
      if (h.length === 3) {
        return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16), 255];
      }
      return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0, 255];
    }

    function floodFillCanvas(canvas, sx, sy, fillVal) {
      if (!canvas) return;
      const w = canvas.width;
      const h = canvas.height;
      const x0 = Math.max(0, Math.min(w - 1, Math.round(sx)));
      const y0 = Math.max(0, Math.min(h - 1, Math.round(sy)));
      const ctx = canvas.getContext("2d");
      const img = ctx.getImageData(0, 0, w, h);
      const data = img.data;
      const idx0 = (y0 * w + x0) * 4;
      const sr = data[idx0], sg = data[idx0 + 1], sb = data[idx0 + 2], sa = data[idx0 + 3];

      const isObjFill = typeof fillVal === "object" && fillVal && fillVal.mode;
      const c1Arr = hexToRgbaArr(isObjFill ? fillVal.c1 : fillVal);
      const c2Arr = hexToRgbaArr(isObjFill ? fillVal.c2 : fillVal);
      if (!isObjFill && sr === c1Arr[0] && sg === c1Arr[1] && sb === c1Arr[2] && sa === c1Arr[3]) return;

      const tol = 36;
      const matchStart = (p) => {
        const dr = Math.abs(data[p] - sr);
        const dg = Math.abs(data[p + 1] - sg);
        const db = Math.abs(data[p + 2] - sb);
        const da = Math.abs(data[p + 3] - sa);
        return dr <= tol && dg <= tol && db <= tol && da <= tol;
      };

      const visited = new Uint8Array(w * h);
      const filled = [];
      let minX = x0, maxX = x0, minY = y0, maxY = y0;
      const stack = [x0, y0];
      while (stack.length) {
        const y = stack.pop();
        const x = stack.pop();
        const off = y * w + x;
        if (visited[off]) continue;
        if (!matchStart(off * 4)) continue;
        visited[off] = 1;
        filled.push(off);
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (x > 0) stack.push(x - 1, y);
        if (x < w - 1) stack.push(x + 1, y);
        if (y > 0) stack.push(x, y - 1);
        if (y < h - 1) stack.push(x, y + 1);
      }

      const bw = Math.max(1, maxX - minX);
      const bh = Math.max(1, maxY - minY);
      for (let i = 0; i < filled.length; i++) {
        const off = filled[i];
        const px = off % w;
        const py = (off - px) / w;
        let t = 0;
        if (isObjFill) {
          if (fillVal.mode === "horizontal") t = (px - minX) / bw;
          else if (fillVal.mode === "vertical") t = (py - minY) / bh;
          else if (fillVal.mode === "radial") {
            const dx = px - (minX + bw / 2);
            const dy = py - (minY + bh / 2);
            t = Math.min(1, Math.hypot(dx, dy) / (Math.max(bw, bh) / 2 || 1));
          }
        }
        const p = off * 4;
        data[p] = Math.round(c1Arr[0] + (c2Arr[0] - c1Arr[0]) * t);
        data[p + 1] = Math.round(c1Arr[1] + (c2Arr[1] - c1Arr[1]) * t);
        data[p + 2] = Math.round(c1Arr[2] + (c2Arr[2] - c1Arr[2]) * t);
        data[p + 3] = Math.round(c1Arr[3] + (c2Arr[3] - c1Arr[3]) * t);
      }
      ctx.putImageData(img, 0, 0);
    }

    // Fill Color Picker (Scratch 3.0 CSB + Gradient Popover)
    (function initCsbFillPicker() {
      if (!fillBox || !fillPopover) return;
      const rangeC = document.getElementById("csb-range-c");
      const rangeS = document.getElementById("csb-range-s");
      const rangeB = document.getElementById("csb-range-b");
      const valC = document.getElementById("csb-val-c");
      const valS = document.getElementById("csb-val-s");
      const valB = document.getElementById("csb-val-b");
      const swapRow = document.getElementById("csb-swap-row");
      const stop1El = document.getElementById("csb-stop-1");
      const stop2El = document.getElementById("csb-stop-2");
      const swapBtn = document.getElementById("csb-swap-btn");
      const noFillBtn = document.getElementById("csb-no-fill-btn");
      const eyeBtn = document.getElementById("csb-eyedropper-btn");
      const modeBtns = fillPopover.querySelectorAll(".csb-mode-btn");
      const prevSolid = document.getElementById("csb-prev-solid");
      const prevHoriz = document.getElementById("csb-prev-horiz");
      const prevVert = document.getElementById("csb-prev-vert");
      const prevRad = document.getElementById("csb-prev-rad");

      const hsbToHex = (c, s, b) => {
        const h = (c / 100) * 360;
        const sat = s / 100;
        const val = b / 100;
        const k = (n) => (n + h / 60) % 6;
        const f = (n) => val * (1 - sat * Math.max(0, Math.min(k(n), 4 - k(n), 1)));
        const r = Math.round(f(5) * 255);
        const g = Math.round(f(3) * 255);
        const bl = Math.round(f(1) * 255);
        return "#" + [r, g, bl].map(v => v.toString(16).padStart(2, "0")).join("");
      };

      const hexToHsb = (hex) => {
        if (!hex || hex === "none") return { c: 0, s: 0, b: 100 };
        const [r0, g0, b0] = hexToRgbaArr(hex);
        const r = r0 / 255, g = g0 / 255, b = b0 / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        const d = max - min;
        let h = 0;
        if (d !== 0) {
          if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
          else if (max === g) h = ((b - r) / d + 2) / 6;
          else h = ((r - g) / d + 4) / 6;
        }
        return {
          c: Math.round(h * 100),
          s: Math.round((max === 0 ? 0 : d / max) * 100),
          b: Math.round(max * 100)
        };
      };

      const syncSlidersFromHex = (hex) => {
        const { c, s, b } = hexToHsb(hex);
        if (rangeC) rangeC.value = c;
        if (rangeS) rangeS.value = s;
        if (rangeB) rangeB.value = b;
        updateSliderTracks(c, s, b);
      };

      const updateSliderTracks = (c, s, b) => {
        if (valC) valC.textContent = c;
        if (valS) valS.textContent = s;
        if (valB) valB.textContent = b;
        if (rangeC) {
          rangeC.style.background = `linear-gradient(to right,
            ${hsbToHex(0, s, b)}, ${hsbToHex(17, s, b)}, ${hsbToHex(33, s, b)},
            ${hsbToHex(50, s, b)}, ${hsbToHex(67, s, b)}, ${hsbToHex(83, s, b)}, ${hsbToHex(100, s, b)})`;
        }
        if (rangeS) {
          rangeS.style.background = `linear-gradient(to right, ${hsbToHex(c, 0, b)}, ${hsbToHex(c, 100, b)})`;
        }
        if (rangeB) {
          rangeB.style.background = `linear-gradient(to right, #000000, ${hsbToHex(c, s, 100)})`;
        }
      };

      const applyVisualPreviews = () => {
        const c1 = fillConfig.c1 === "none" ? "transparent" : fillConfig.c1;
        const c2 = fillConfig.c2 === "none" ? "transparent" : fillConfig.c2;
        if (stop1El) stop1El.style.background = fillConfig.c1 === "none" ? "#fff" : fillConfig.c1;
        if (stop2El) stop2El.style.background = fillConfig.c2 === "none" ? "#fff" : fillConfig.c2;
        if (prevSolid) prevSolid.style.background = c1;
        if (prevHoriz) prevHoriz.style.background = `linear-gradient(to right, ${c1}, ${c2})`;
        if (prevVert) prevVert.style.background = `linear-gradient(to bottom, ${c1}, ${c2})`;
        if (prevRad) prevRad.style.background = `radial-gradient(circle, ${c1} 0%, ${c2} 75%)`;

        if (fillSwatch) {
          fillSwatch.classList.toggle("is-none", fillConfig.mode === "solid" && fillConfig.c1 === "none");
          if (fillConfig.mode === "solid") {
            fillSwatch.style.background = fillConfig.c1 === "none" ? "#ffffff" : fillConfig.c1;
          } else if (fillConfig.mode === "horizontal") {
            fillSwatch.style.background = `linear-gradient(to right, ${c1}, ${c2})`;
          } else if (fillConfig.mode === "vertical") {
            fillSwatch.style.background = `linear-gradient(to bottom, ${c1}, ${c2})`;
          } else if (fillConfig.mode === "radial") {
            fillSwatch.style.background = `radial-gradient(circle, ${c1} 0%, ${c2} 75%)`;
          }
        }
        fillColor = fillConfig.c1 === "none" ? "#ffffff" : fillConfig.c1;
      };

      const commitFillToSelected = () => {
        applyVisualPreviews();
        if (selectedObj) {
          applyStyleToVectorObject(selectedObj, "fill", getActiveFillValue());
          renderAll();
          saveCurrentCanvasToCostume();
        }
      };

      const onSliderInput = () => {
        const c = parseInt(rangeC.value, 10) || 0;
        const s = parseInt(rangeS.value, 10) || 0;
        const b = parseInt(rangeB.value, 10) || 0;
        updateSliderTracks(c, s, b);
        const hex = hsbToHex(c, s, b);
        if (fillConfig.activeStop === 2 && fillConfig.mode !== "solid") {
          fillConfig.c2 = hex;
        } else {
          fillConfig.c1 = hex;
        }
        commitFillToSelected();
      };

      [rangeC, rangeS, rangeB].forEach(r => r && r.addEventListener("input", onSliderInput));

      modeBtns.forEach(btn => {
        btn.addEventListener("click", () => {
          fillConfig.mode = btn.dataset.mode || "solid";
          modeBtns.forEach(b => b.classList.toggle("active", b === btn));
          if (swapRow) swapRow.classList.toggle("visible", fillConfig.mode !== "solid");
          if (fillConfig.mode === "solid") fillConfig.activeStop = 1;
          commitFillToSelected();
        });
      });

      if (stop1El) {
        stop1El.addEventListener("click", () => {
          fillConfig.activeStop = 1;
          stop1El.classList.add("active");
          if (stop2El) stop2El.classList.remove("active");
          syncSlidersFromHex(fillConfig.c1);
        });
      }
      if (stop2El) {
        stop2El.addEventListener("click", () => {
          fillConfig.activeStop = 2;
          stop2El.classList.add("active");
          if (stop1El) stop1El.classList.remove("active");
          syncSlidersFromHex(fillConfig.c2);
        });
      }
      if (swapBtn) {
        swapBtn.addEventListener("click", () => {
          const tmp = fillConfig.c1;
          fillConfig.c1 = fillConfig.c2;
          fillConfig.c2 = tmp;
          syncSlidersFromHex(fillConfig.activeStop === 2 ? fillConfig.c2 : fillConfig.c1);
          commitFillToSelected();
        });
      }
      if (noFillBtn) {
        noFillBtn.addEventListener("click", () => {
          if (fillConfig.activeStop === 2 && fillConfig.mode !== "solid") {
            fillConfig.c2 = "none";
          } else {
            fillConfig.c1 = "none";
          }
          commitFillToSelected();
        });
      }
      if (eyeBtn) {
        eyeBtn.addEventListener("click", () => {
          isEyedropperActive = !isEyedropperActive;
          eyeBtn.classList.toggle("active", isEyedropperActive);
          if (mainCanvas) mainCanvas.style.cursor = isEyedropperActive ? "crosshair" : "";
          fillPopover.classList.remove("open");
        });
      }

      window.__applyPickedFillHex = (hex) => {
        if (fillConfig.activeStop === 2 && fillConfig.mode !== "solid") {
          fillConfig.c2 = hex;
        } else {
          fillConfig.c1 = hex;
        }
        syncSlidersFromHex(hex);
        commitFillToSelected();
      };

      fillBox.addEventListener("click", (e) => {
        e.stopPropagation();
        const willOpen = !fillPopover.classList.contains("open");
        fillPopover.classList.toggle("open", willOpen);
        if (willOpen) {
          syncSlidersFromHex(fillConfig.activeStop === 2 ? fillConfig.c2 : fillConfig.c1);
          applyVisualPreviews();
        }
      });

      document.addEventListener("click", (e) => {
        if (!fillPopover.contains(e.target) && !fillBox.contains(e.target)) {
          fillPopover.classList.remove("open");
        }
      });

      syncSlidersFromHex(fillConfig.c1);
      applyVisualPreviews();
    })();

    // Outline Color Picker & Stroke Width
    if (outlineBox && outlineColorInput) {
      outlineBox.addEventListener("click", () => outlineColorInput.click());
      outlineColorInput.addEventListener("input", (e) => {
        outlineColor = e.target.value;
        if (outlineSwatch) outlineSwatch.style.backgroundColor = outlineColor;
        if (selectedObj) {
          applyStyleToVectorObject(selectedObj, "stroke", outlineColor);
          renderAll();
          saveCurrentCanvasToCostume();
        }
      });
    }

    if (strokeWidthInput) {
      strokeWidthInput.addEventListener("input", (e) => {
        strokeWidth = Math.max(1, parseInt(e.target.value, 10) || 4);
        if (selectedObj) {
          applyStyleToVectorObject(selectedObj, "strokeWidth", strokeWidth);
          renderAll();
          saveCurrentCanvasToCostume();
        }
      });
    }
    // Zoom Controls
    function applyZoom() {
      if (canvasStage) {
        canvasStage.style.transform = `scale(${zoomLevel})`;
      }
    }
    if (zoomInBtn) {
      zoomInBtn.addEventListener("click", () => {
        zoomLevel = Math.min(3.0, +(zoomLevel + 0.2).toFixed(1));
        applyZoom();
      });
    }
    if (zoomOutBtn) {
      zoomOutBtn.addEventListener("click", () => {
        zoomLevel = Math.max(0.5, +(zoomLevel - 0.2).toFixed(1));
        applyZoom();
      });
    }
    if (zoomResetBtn) {
      zoomResetBtn.addEventListener("click", () => {
        zoomLevel = 1.0;
        applyZoom();
      });
    }

    function syncPaintModeUI(def) {
      const isBitmap = !!(def && def.isBitmap);
      const panel = document.getElementById("costumes-panel");
      if (panel) {
        panel.classList.toggle("bitmap-mode", isBitmap);
      }
      if (btnConvert) {
        btnConvert.innerHTML = isBitmap
          ? `<i class="fa-regular fa-image"></i> <span>Convert to Vector</span>`
          : `<span>Convert to Bitmap</span>`;
      }
      if (isBitmap && currentTool === "reshape") {
        const brushBtn = document.querySelector('.paint-tool-btn[data-tool="brush"]');
        if (brushBtn) brushBtn.click();
      }
    }

    // Convert to Bitmap / Vector
    if (btnConvert) {
      btnConvert.addEventListener("click", () => {
        const def = getActiveCostumeDef();
        if (!def || !mainCanvas) return;

        if (!def.isBitmap) {
          // Vector -> Bitmap: ratakan seluruh objek vektor ke piksel nyata (pixelated ala Scratch 3.0)
          renderAll();
          if (!def.baseCanvas) {
            def.baseCanvas = document.createElement("canvas");
            def.baseCanvas.width = mainCanvas.width;
            def.baseCanvas.height = mainCanvas.height;
          }
          const lowW = Math.max(1, Math.round(mainCanvas.width / 2));
          const lowH = Math.max(1, Math.round(mainCanvas.height / 2));
          const tmpCanvas = document.createElement("canvas");
          tmpCanvas.width = lowW;
          tmpCanvas.height = lowH;
          const tctx = tmpCanvas.getContext("2d");
          tctx.imageSmoothingEnabled = false;
          tctx.drawImage(mainCanvas, 0, 0, lowW, lowH);

          const bctx = def.baseCanvas.getContext("2d");
          bctx.clearRect(0, 0, def.baseCanvas.width, def.baseCanvas.height);
          bctx.imageSmoothingEnabled = false;
          bctx.drawImage(tmpCanvas, 0, 0, def.baseCanvas.width, def.baseCanvas.height);
          bctx.imageSmoothingEnabled = true;

          def.objects = [];
          def.isBitmap = true;
          selectedObj = null;
          selectedNodeIdx = -1;
          updateSelectionBox();
          renderReshapeNodes();
          renderAll();
          saveCurrentCanvasToCostume();
          pushHistory();
          syncPaintModeUI(def);
          showScratchToast("Kostum dikonversi ke mode Bitmap!", "🖼️");
        } else {
          // Bitmap -> Vector: aktifkan kembali lapisan vektor di atas kanvas
          def.isBitmap = false;
          renderAll();
          saveCurrentCanvasToCostume();
          pushHistory();
          syncPaintModeUI(def);
          showScratchToast("Kostum dikonversi ke mode Vector!", "🎨");
        }
      });
    }

    // FAB & Popover: Tambah Kostum Baru
    if (addCostumeBtn && costumePopover) {
      addCostumeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        costumePopover.classList.toggle("open");
      });

      document.addEventListener("click", (e) => {
        if (!costumePopover.contains(e.target) && e.target !== addCostumeBtn) {
          costumePopover.classList.remove("open");
        }
      });
    }

    window.onCostumeAddedFromPicker = () => {
      renderCostumesList();
      loadCostumeToEditor();
    };

    // Popover: Pilih Kostum dari Pustaka
    if (btnFromLib) {
      btnFromLib.addEventListener("click", () => {
        if (costumePopover) costumePopover.classList.remove("open");
        if (typeof window.openCostumePicker === "function") window.openCostumePicker();
        else if (typeof window.openSpritePicker === "function") window.openSpritePicker();
        else { const addSpriteBtn = document.getElementById("add-sprite-btn"); if (addSpriteBtn) addSpriteBtn.click(); }
      });
    }

    // Popover: Kejutan (Kostum Acak dari Pustaka)
    if (btnSurprise) {
      btnSurprise.addEventListener("click", () => {
        if (costumePopover) costumePopover.classList.remove("open");
        const pool = [];
        if (typeof ASSET_LIBRARY !== "undefined" && Array.isArray(ASSET_LIBRARY.sprites)) {
          ASSET_LIBRARY.sprites.forEach(sp => {
            (sp.costumes || []).forEach(c => {
              if (c && c.svg) pool.push({ name: c.name || sp.name || "kejutan", svg: c.svg });
            });
          });
        }
        if (!pool.length) {
          showScratchToast("Pustaka kostum acak tidak tersedia.", "⚠️");
          return;
        }
        const filtered = pool.filter(p => p.name !== state.sprite.costume);
        const candidates = filtered.length ? filtered : pool;
        const pick = candidates[Math.floor(Math.random() * candidates.length)];

        let uniqueName = pick.name;
        let suffix = 2;
        while (COSTUME_DEFINITIONS.some(c => c.name === uniqueName)) {
          uniqueName = `${pick.name}${suffix++}`;
        }

        const newCostume = {
          name: uniqueName,
          color: "#FFAB19",
          width: 95,
          height: 101,
          svg: pick.svg
        };

        COSTUME_DEFINITIONS.push(newCostume);
        if (typeof costumeList !== "undefined" && !costumeList.includes(uniqueName)) {
          costumeList.push(uniqueName);
        }
        state.sprite.costume = uniqueName;
        if (typeof refreshAssetBlockOptions === "function") refreshAssetBlockOptions();
        if (typeof renderStage === "function") renderStage();
        renderCostumesList();
        loadCostumeToEditor();
        showScratchToast(`Kostum kejutan "${uniqueName}" ditambahkan!`, "✨");
      });
    }

    // Popover: Lukis Baru (Kostum Kosong)
    if (btnPaint) {
      btnPaint.addEventListener("click", () => {
        if (costumePopover) costumePopover.classList.remove("open");
        let newIdx = COSTUME_DEFINITIONS.length + 1;
        let newName = `costume${newIdx}`;
        while (COSTUME_DEFINITIONS.some(c => c.name === newName)) {
          newIdx++;
          newName = `costume${newIdx}`;
        }
        const newCostume = {
          name: newName,
          isBlank: true,
          color: "#855cd6",
          width: 95,
          height: 101,
          canvas: document.createElement("canvas")
        };
        newCostume.canvas.width = 480;
        newCostume.canvas.height = 360;

        COSTUME_DEFINITIONS.push(newCostume);
        if (typeof costumeList !== "undefined" && !costumeList.includes(newName)) {
          costumeList.push(newName);
        }
        state.sprite.costume = newName;
        if (typeof refreshAssetBlockOptions === "function") refreshAssetBlockOptions();
        if (typeof renderStage === "function") renderStage();
        renderCostumesList();
        loadCostumeToEditor();
        showScratchToast(`Kostum baru "${newName}" siap dilukis!`, "✨");
      });
    }

    // Popover: Duplikasi Kostum Aktif
    if (btnDuplicate) {
      btnDuplicate.addEventListener("click", () => {
        if (costumePopover) costumePopover.classList.remove("open");
        const activeDef = getActiveCostumeDef();
        if (!activeDef) return;

        const dupName = `${activeDef.name}_copy`;
        const dupCostume = {
          name: dupName,
          color: activeDef.color || "#FFAB19",
          width: activeDef.width || 95,
          height: activeDef.height || 101,
          svg: activeDef.svg
        };

        if (mainCanvas) {
          dupCostume.canvas = document.createElement("canvas");
          dupCostume.canvas.width = mainCanvas.width;
          dupCostume.canvas.height = mainCanvas.height;
          dupCostume.canvas.getContext("2d").drawImage(mainCanvas, 0, 0);
        }

        COSTUME_DEFINITIONS.push(dupCostume);
        state.sprite.costume = dupName;
        if (typeof refreshAssetBlockOptions === "function") refreshAssetBlockOptions();
        if (typeof renderStage === "function") renderStage();
        renderCostumesList();
        loadCostumeToEditor();
        showScratchToast(`Kostum berhasil diduplikat sebagai "${dupName}".`, "📋");
      });
    }

    // Popover: Unggah Berkas Gambar
    if (btnUpload && fileInput) {
      btnUpload.addEventListener("click", () => {
        if (costumePopover) costumePopover.classList.remove("open");
        fileInput.click();
      });

      fileInput.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (loadEvent) => {
          const img = new Image();
          img.onload = () => {
            const rawName = file.name.replace(/\.[^/.]+$/, "").replace(/\s+/g, "_");
            const newName = rawName || `costume${COSTUME_DEFINITIONS.length + 1}`;
            const cv = document.createElement("canvas");
            cv.width = 480;
            cv.height = 360;
            const ctx = cv.getContext("2d");
            const posX = (480 - Math.min(img.width, 240)) / 2;
            const posY = (360 - Math.min(img.height, 240)) / 2;
            ctx.drawImage(img, posX, posY, Math.min(img.width, 240), Math.min(img.height, 240));

            const newCostume = {
              name: newName,
              color: "#FFAB19",
              width: img.width || 100,
              height: img.height || 100,
              canvas: cv
            };

            COSTUME_DEFINITIONS.push(newCostume);
            state.sprite.costume = newName;
            if (typeof refreshAssetBlockOptions === "function") refreshAssetBlockOptions();
            if (typeof renderStage === "function") renderStage();
            renderCostumesList();
            loadCostumeToEditor();
            showScratchToast(`Kostum "${newName}" berhasil diunggah!`, "🖼️");
          };
          img.src = loadEvent.target.result;
        };
        reader.readAsDataURL(file);
        fileInput.value = "";
      });
    }

    // Switch Editor Tab (Code, Costumes, Sounds)
    window.switchEditorTab = function(tab) {
      const isCode = tab === "code";
      const isCostumes = tab === "costumes";
      const isSounds = tab === "sounds";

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
        if (typeof renderCostumesList === "function") renderCostumesList();
        if (typeof loadCostumeToEditor === "function") loadCostumeToEditor();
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

    window.renderCostumesList = renderCostumesList;
    window.loadCostumeToEditor = loadCostumeToEditor;

    function bindTabButtons() {
      const tc = document.getElementById("tab-code");
      const tcos = document.getElementById("tab-costumes");
      const ts = document.getElementById("tab-sounds");
      if (tc && !tc._boundTab) {
        tc._boundTab = true;
        tc.addEventListener("click", () => switchEditorTab("code"));
      }
      if (tcos && !tcos._boundTab) {
        tcos._boundTab = true;
        tcos.addEventListener("click", () => switchEditorTab("costumes"));
      }
      if (ts && !ts._boundTab) {
        ts._boundTab = true;
        ts.addEventListener("click", () => switchEditorTab("sounds"));
      }
    }
    bindTabButtons();
    window.bindTabButtons = bindTabButtons;
  }

  // ---------- SISTEM MULTI-BAHASA (I18N), THEME & COLOR MODE ----------
  const I18N_DATA = {
    id: {
      settings: "Pengaturan",
      language: "Bahasa (Language)",
      color_mode: "Mode Warna Blok",
      color_original: "Original (Bawaan)",
      color_contrast: "Kontras Tinggi (High Contrast)",
      theme: "Tema Tampilan",
      theme_purple: "Scratch Purple",
      theme_emerald: "Ruang KKA Emerald",
      theme_dark: "Mode Gelap (Dark)",
      file: "Berkas",
      new_project: "Baru",
      load_project: "Muat dari komputermu",
      save_project: "Simpan ke komputermu",
      export_html: "Ekspor ke HTML Player",
      convert_html: "Konversi File ke HTML...",
      edit: "Edit",
      restore: "Pulihkan Area Kerja",
      turbo_on: "Nyalakan Mode Turbo",
      turbo_off: "Matikan Mode Turbo",
      tutorials: "Tutorial",
      debug: "Debug & Misi",
      code: "Kode",
      costumes: "Kostum",
      sounds: "Suara",
      workspace_hint: "Seret & tempatkan blok di tab Kode",
      join: "Gabung Scratch",
      sign_in: "Masuk",
      cat_motion: "Gerakan",
      cat_looks: "Tampilan",
      cat_sound: "Suara",
      cat_events: "Kejadian",
      cat_control: "Kontrol",
      cat_sensing: "Sensor",
      cat_operators: "Operator",
      cat_variables: "Variabel",
      cat_myblocks: "Balok Saya",
      already_home: "Kamu sedang berada di Scratch Studio Ruang KKA! 🐱",
      toast_save: "Proyek disimpan ke komputer",
      toast_load: "Proyek berhasil dimuat!",
      toast_turbo: "Mode Turbo"
    },
    en: {
      settings: "Settings",
      language: "Language",
      color_mode: "Color Mode",
      color_original: "Original",
      color_contrast: "High Contrast",
      theme: "Theme",
      theme_purple: "Scratch Purple",
      theme_emerald: "Ruang KKA Emerald",
      theme_dark: "Dark Mode",
      file: "File",
      new_project: "New",
      load_project: "Load from your computer",
      save_project: "Save to your computer",
      export_html: "Export to HTML Player",
      convert_html: "Convert File to HTML...",
      edit: "Edit",
      restore: "Restore",
      turbo_on: "Turn on Turbo Mode",
      turbo_off: "Turn off Turbo Mode",
      tutorials: "Tutorials",
      debug: "Debug",
      code: "Code",
      costumes: "Costumes",
      sounds: "Sounds",
      workspace_hint: "Drag and drop blocks to code",
      join: "Join Scratch",
      sign_in: "Sign in",
      cat_motion: "Motion",
      cat_looks: "Looks",
      cat_sound: "Sound",
      cat_events: "Events",
      cat_control: "Control",
      cat_sensing: "Sensing",
      cat_operators: "Operators",
      cat_variables: "Variables",
      cat_myblocks: "My Blocks",
      already_home: "You are currently in Ruang KKA Scratch Studio! 🐱",
      toast_save: "Project saved to your computer",
      toast_load: "Project loaded successfully!",
      toast_turbo: "Turbo Mode"
    },
    ms: {
      settings: "Tetapan",
      language: "Bahasa",
      color_mode: "Mod Warna",
      color_original: "Asal",
      color_contrast: "Kontras Tinggi",
      theme: "Tema",
      theme_purple: "Scratch Ungu",
      theme_emerald: "Ruang KKA Zamrud",
      theme_dark: "Mod Gelap",
      file: "Fail",
      new_project: "Baharu",
      load_project: "Muat naik dari komputer",
      save_project: "Simpan ke komputer",
      edit: "Sunting",
      restore: "Pulihkan",
      turbo_on: "Hidupkan Mod Turbo",
      turbo_off: "Matikan Mod Turbo",
      tutorials: "Tutorial",
      debug: "Nyahpepijat",
      code: "Kod",
      costumes: "Kostum",
      sounds: "Bunyi",
      workspace_hint: "Seret dan lepas blok untuk mengekod",
      join: "Sertai Scratch",
      sign_in: "Log masuk",
      cat_motion: "Gerakan",
      cat_looks: "Rupa",
      cat_sound: "Bunyi",
      cat_events: "Peristiwa",
      cat_control: "Kawalan",
      cat_sensing: "Deria",
      cat_operators: "Pengendali",
      cat_variables: "Pemboleh ubah",
      cat_myblocks: "Blok Saya",
      already_home: "Anda sedang berada di Scratch Studio Ruang KKA! 🐱",
      toast_save: "Projek disimpan ke komputer",
      toast_load: "Projek berjaya dimuatkan!",
      toast_turbo: "Mod Turbo"
    },
    es: {
      settings: "Ajustes",
      language: "Idioma",
      color_mode: "Modo de Color",
      color_original: "Original",
      color_contrast: "Alto Contraste",
      theme: "Tema",
      theme_purple: "Scratch Morado",
      theme_emerald: "Ruang KKA Esmeralda",
      theme_dark: "Modo Oscuro",
      file: "Archivo",
      new_project: "Nuevo",
      load_project: "Cargar desde tu ordenador",
      save_project: "Guardar en tu ordenador",
      edit: "Editar",
      restore: "Restaurar",
      turbo_on: "Activar modo turbo",
      turbo_off: "Desactivar modo turbo",
      tutorials: "Tutoriales",
      debug: "Depurar",
      code: "Código",
      costumes: "Disfraces",
      sounds: "Sonidos",
      workspace_hint: "Arrastra y suelta bloques para programar",
      join: "Únete a Scratch",
      sign_in: "Iniciar sesión",
      cat_motion: "Movimiento",
      cat_looks: "Apariencia",
      cat_sound: "Sonido",
      cat_events: "Eventos",
      cat_control: "Control",
      cat_sensing: "Sensores",
      cat_operators: "Operadores",
      cat_variables: "Variables",
      cat_myblocks: "Mis bloques",
      already_home: "¡Estás en Ruang KKA Scratch Studio! 🐱",
      toast_save: "Proyecto guardado",
      toast_load: "¡Proyecto cargado con éxito!",
      toast_turbo: "Modo Turbo"
    },
    fr: {
      settings: "Paramètres",
      language: "Langue",
      color_mode: "Mode de couleur",
      color_original: "Original",
      color_contrast: "Contraste élevé",
      theme: "Thème",
      theme_purple: "Scratch Violet",
      theme_emerald: "Ruang KKA Émeraude",
      theme_dark: "Mode Sombre",
      file: "Fichier",
      new_project: "Nouveau",
      load_project: "Importer depuis votre ordinateur",
      save_project: "Sauvegarder sur votre ordinateur",
      edit: "Éditer",
      restore: "Restaurer",
      turbo_on: "Activer le mode turbo",
      turbo_off: "Désactiver le mode turbo",
      tutorials: "Tutoriels",
      debug: "Déboguer",
      code: "Code",
      costumes: "Costumes",
      sounds: "Sons",
      workspace_hint: "Glissez et déposez des blocs pour coder",
      join: "Rejoindre Scratch",
      sign_in: "Se connecter",
      cat_motion: "Mouvement",
      cat_looks: "Apparence",
      cat_sound: "Sons",
      cat_events: "Événements",
      cat_control: "Contrôle",
      cat_sensing: "Capteurs",
      cat_operators: "Opérateurs",
      cat_variables: "Variables",
      cat_myblocks: "Mes Blocs",
      already_home: "Vous êtes déjà dans le studio Ruang KKA Scratch ! 🐱",
      toast_save: "Projet enregistré",
      toast_load: "Projet chargé avec succès !",
      toast_turbo: "Mode Turbo"
    },
    de: {
      settings: "Einstellungen",
      language: "Sprache",
      color_mode: "Farbmodus",
      color_original: "Original",
      color_contrast: "Hoher Kontrast",
      theme: "Design",
      theme_purple: "Scratch Lila",
      theme_emerald: "Ruang KKA Smaragd",
      theme_dark: "Dunkelmodus",
      file: "Datei",
      new_project: "Neu",
      load_project: "Hochladen von deinem Computer",
      save_project: "Auf deinem Computer speichern",
      edit: "Bearbeiten",
      restore: "Wiederherstellen",
      turbo_on: "Turbo-Modus einschalten",
      turbo_off: "Turbo-Modus ausschalten",
      tutorials: "Tutorials",
      debug: "Fehler suchen",
      code: "Skripte",
      costumes: "Kostüme",
      sounds: "Klänge",
      workspace_hint: "Blöcke zum Programmieren ziehen",
      join: "Scratch beitreten",
      sign_in: "Anmelden",
      cat_motion: "Bewegung",
      cat_looks: "Aussehen",
      cat_sound: "Klang",
      cat_events: "Ereignisse",
      cat_control: "Steuerung",
      cat_sensing: "Fühlen",
      cat_operators: "Operatoren",
      cat_variables: "Variablen",
      cat_myblocks: "Meine Blöcke",
      already_home: "Du bist bereits im Ruang KKA Scratch Studio! 🐱",
      toast_save: "Projekt gespeichert",
      toast_load: "Projekt erfolgreich geladen!",
      toast_turbo: "Turbo-Modus"
    },
    ja: {
      settings: "設定",
      language: "言語",
      color_mode: "カラーモード",
      color_original: "オリジナル",
      color_contrast: "ハイコントラスト",
      theme: "テーマ",
      theme_purple: "Scratchパープル",
      theme_emerald: "Ruang KKAエメラルド",
      theme_dark: "ダークモード",
      file: "ファイル",
      new_project: "新規",
      load_project: "手元のコンピューターから読み込む",
      save_project: "手元のコンピューターに保存する",
      edit: "編集",
      restore: "復元",
      turbo_on: "ターボモードにする",
      turbo_off: "ターボモードをオフにする",
      tutorials: "チュートリアル",
      debug: "デバッグ",
      code: "コード",
      costumes: "コスチューム",
      sounds: "音",
      workspace_hint: "ブロックを配置してプログラミング",
      join: "Scratchに参加しよう",
      sign_in: "サインイン",
      cat_motion: "動き",
      cat_looks: "見た目",
      cat_sound: "音",
      cat_events: "イベント",
      cat_control: "制御",
      cat_sensing: "調べる",
      cat_operators: "演算",
      cat_variables: "変数",
      cat_myblocks: "定義",
      already_home: "Ruang KKA Scratchスタジオにいます！🐱",
      toast_save: "プロジェクトを保存しました",
      toast_load: "プロジェクトを読み込みました！",
      toast_turbo: "ターボモード"
    },
    ko: {
      settings: "설정",
      language: "언어",
      color_mode: "색상 모드",
      color_original: "기본값",
      color_contrast: "고대비",
      theme: "테마",
      theme_purple: "스크래치 퍼플",
      theme_emerald: "Ruang KKA 에메랄드",
      theme_dark: "다크 모드",
      file: "파일",
      new_project: "새로 만들기",
      load_project: "내 컴퓨터에서 로드",
      save_project: "내 컴퓨터에 저장",
      edit: "편집",
      restore: "실행 취소/복원",
      turbo_on: "터보 모드 켜기",
      turbo_off: "터보 모드 끄기",
      tutorials: "튜토리얼",
      debug: "디버그",
      code: "코드",
      costumes: "모양",
      sounds: "소리",
      workspace_hint: "블록을 끌어다 놓아 코딩하세요",
      join: "Scratch 가입",
      sign_in: "로그인",
      cat_motion: "동작",
      cat_looks: "형태",
      cat_sound: "소리",
      cat_events: "이벤트",
      cat_control: "제어",
      cat_sensing: "감지",
      cat_operators: "연산",
      cat_variables: "변수",
      cat_myblocks: "내 블록",
      already_home: "현재 Ruang KKA Scratch 스튜디오에 있습니다! 🐱",
      toast_save: "프로젝트가 저장되었습니다",
      toast_load: "프로젝트를 불러왔습니다!",
      toast_turbo: "터보 모드"
    },
    zh: {
      settings: "设置",
      language: "语言",
      color_mode: "色彩模式",
      color_original: "原始",
      color_contrast: "高对比度",
      theme: "主题",
      theme_purple: "Scratch经典紫",
      theme_emerald: "Ruang KKA翡翠绿",
      theme_dark: "深色模式",
      file: "文件",
      new_project: "新建",
      load_project: "从电脑中加载",
      save_project: "保存到电脑",
      edit: "编辑",
      restore: "恢复",
      turbo_on: "开启加速模式",
      turbo_off: "关闭加速模式",
      tutorials: "教程",
      debug: "调试",
      code: "代码",
      costumes: "造型",
      sounds: "声音",
      workspace_hint: "拖拽积木进行编程",
      join: "加入Scratch",
      sign_in: "登录",
      cat_motion: "运动",
      cat_looks: "外观",
      cat_sound: "声音",
      cat_events: "事件",
      cat_control: "控制",
      cat_sensing: "侦测",
      cat_operators: "运算",
      cat_variables: "变量",
      cat_myblocks: "自制积木",
      already_home: "您已在Ruang KKA Scratch编程工作室！🐱",
      toast_save: "项目已保存到电脑",
      toast_load: "项目加载成功！",
      toast_turbo: "加速模式"
    },
    zht: {
      settings: "設定",
      language: "語言",
      color_mode: "顏色模式",
      color_original: "原始",
      color_contrast: "高對比",
      theme: "主題",
      theme_purple: "Scratch紫",
      theme_emerald: "Ruang KKA翡翠綠",
      theme_dark: "深色模式",
      file: "檔案",
      new_project: "新建",
      load_project: "從電腦上傳",
      save_project: "下載到電腦",
      edit: "編輯",
      restore: "復原",
      turbo_on: "開啟加速模式",
      turbo_off: "關閉加速模式",
      tutorials: "教學",
      debug: "除錯",
      code: "程式碼",
      costumes: "造型",
      sounds: "音效",
      workspace_hint: "拖曳積木編寫程式",
      join: "加入Scratch",
      sign_in: "登入",
      cat_motion: "動作",
      cat_looks: "外觀",
      cat_sound: "音效",
      cat_events: "事件",
      cat_control: "控制",
      cat_sensing: "偵測",
      cat_operators: "運算",
      cat_variables: "變數",
      cat_myblocks: "更多積木",
      already_home: "您正在Ruang KKA Scratch工作坊！🐱",
      toast_save: "專案已儲存",
      toast_load: "專案載入成功！",
      toast_turbo: "加速模式"
    },
    ar: {
      settings: "الإعدادات",
      language: "اللغة",
      color_mode: "وضع الألوان",
      color_original: "الأصلي",
      color_contrast: "تباين عالي",
      theme: "المظهر",
      theme_purple: "سكراتش البنفسجي",
      theme_emerald: "رقة الزمرد Ruang KKA",
      theme_dark: "الوضع الداكن",
      file: "ملف",
      new_project: "جديد",
      load_project: "التحميل من حاسوبك",
      save_project: "الحفظ إلى حاسوبك",
      edit: "تحرير",
      restore: "استعادة",
      turbo_on: "تشغيل الوضع السريع",
      turbo_off: "إيقاف الوضع السريع",
      tutorials: "دروس",
      debug: "تصحيح",
      code: "المقاطع البرمجية",
      costumes: "المظاهر",
      sounds: "الأصوات",
      workspace_hint: "اسحب اللبنات هنا للبرمجة",
      join: "انضم إلى سكراتش",
      sign_in: "تسجيل الدخول",
      cat_motion: "الحركة",
      cat_looks: "الهيئة",
      cat_sound: "الصوت",
      cat_events: "الأحداث",
      cat_control: "التحكم",
      cat_sensing: "الاستشعار",
      cat_operators: "العمليات",
      cat_variables: "المتغيرات",
      cat_myblocks: "لبناتي",
      already_home: "أنت الآن في استوديو سكراتش Ruang KKA! 🐱",
      toast_save: "تم حفظ المشروع",
      toast_load: "تم تحميل المشروع بنجاح!",
      toast_turbo: "الوضع السريع"
    },
    ru: {
      settings: "Настройки",
      language: "Язык",
      color_mode: "Цветовой режим",
      color_original: "Оригинальный",
      color_contrast: "Высокий контраст",
      theme: "Тема",
      theme_purple: "Scratch Фиолетовый",
      theme_emerald: "Ruang KKA Изумрудный",
      theme_dark: "Тёмная тема",
      file: "Файл",
      new_project: "Новый",
      load_project: "Загрузить с компьютера",
      save_project: "Сохранить на компьютер",
      edit: "Редактировать",
      restore: "Восстановить",
      turbo_on: "Включить турбо-режим",
      turbo_off: "Выключить турбо-режим",
      tutorials: "Руководства",
      debug: "Отладка",
      code: "Код",
      costumes: "Костюмы",
      sounds: "Звуки",
      workspace_hint: "Перетаскивайте блоки для кодинга",
      join: "Присоединиться к Scratch",
      sign_in: "Войти",
      cat_motion: "Движение",
      cat_looks: "Внешний вид",
      cat_sound: "Звук",
      cat_events: "События",
      cat_control: "Управление",
      cat_sensing: "Сенсоры",
      cat_operators: "Операторы",
      cat_variables: "Переменные",
      cat_myblocks: "Другие блоки",
      already_home: "Вы находитесь в Scratch Studio Ruang KKA! 🐱",
      toast_save: "Проект сохранён",
      toast_load: "Проект загружен!",
      toast_turbo: "Турбо-режим"
    },
    pt: {
      settings: "Configurações",
      language: "Idioma",
      color_mode: "Modo de Cor",
      color_original: "Original",
      color_contrast: "Alto Contraste",
      theme: "Tema",
      theme_purple: "Scratch Roxo",
      theme_emerald: "Ruang KKA Esmeralda",
      theme_dark: "Modo Escuro",
      file: "Arquivo",
      new_project: "Novo",
      load_project: "Carregar do computador",
      save_project: "Baixar para o computador",
      edit: "Editar",
      restore: "Restaurar",
      turbo_on: "Ligar Modo Turbo",
      turbo_off: "Desligar Modo Turbo",
      tutorials: "Tutoriais",
      debug: "Depurar",
      code: "Código",
      costumes: "Fantasias",
      sounds: "Sons",
      workspace_hint: "Arraste e solte blocos para programar",
      join: "Participe do Scratch",
      sign_in: "Entrar",
      cat_motion: "Movimento",
      cat_looks: "Aparência",
      cat_sound: "Som",
      cat_events: "Eventos",
      cat_control: "Controle",
      cat_sensing: "Sensores",
      cat_operators: "Operadores",
      cat_variables: "Variáveis",
      cat_myblocks: "Meus Blocos",
      already_home: "Você está no Scratch Studio Ruang KKA! 🐱",
      toast_save: "Projeto salvo",
      toast_load: "Projeto carregado com sucesso!",
      toast_turbo: "Modo Turbo"
    },
    it: {
      settings: "Impostazioni",
      language: "Lingua",
      color_mode: "Modalità colore",
      color_original: "Originale",
      color_contrast: "Alto contrasto",
      theme: "Tema",
      theme_purple: "Scratch Viola",
      theme_emerald: "Ruang KKA Smeraldo",
      theme_dark: "Modalità Scura",
      file: "File",
      new_project: "Nuovo",
      load_project: "Carica dal tuo computer",
      save_project: "Salva sul tuo computer",
      edit: "Modifica",
      restore: "Ripristina",
      turbo_on: "Attiva modalità turbo",
      turbo_off: "Disattiva modalità turbo",
      tutorials: "Tutorial",
      debug: "Debug",
      code: "Codice",
      costumes: "Costumi",
      sounds: "Suoni",
      workspace_hint: "Trascina e rilascia i blocchi per programmare",
      join: "Unisciti a Scratch",
      sign_in: "Accedi",
      cat_motion: "Movimento",
      cat_looks: "Aspetto",
      cat_sound: "Suono",
      cat_events: "Situazioni",
      cat_control: "Controllo",
      cat_sensing: "Sensori",
      cat_operators: "Operatori",
      cat_variables: "Variabili",
      cat_myblocks: "I Miei Blocchi",
      already_home: "Sei nello Scratch Studio Ruang KKA! 🐱",
      toast_save: "Progetto salvato",
      toast_load: "Progetto caricato con successo!",
      toast_turbo: "Modalità Turbo"
    },
    nl: {
      settings: "Instellingen",
      language: "Taal",
      color_mode: "Kleurmodus",
      color_original: "Origineel",
      color_contrast: "Hoog contrast",
      theme: "Thema",
      theme_purple: "Scratch Paars",
      theme_emerald: "Ruang KKA Smaragd",
      theme_dark: "Donkere modus",
      file: "Bestand",
      new_project: "Nieuw",
      load_project: "Uploaden vanaf je computer",
      save_project: "Opslaan op je computer",
      edit: "Bewerken",
      restore: "Herstellen",
      turbo_on: "Turbomodus aanzetten",
      turbo_off: "Turbomodus uitzetten",
      tutorials: "Lessen",
      debug: "Debuggen",
      code: "Code",
      costumes: "Uiterlijken",
      sounds: "Geluiden",
      workspace_hint: "Sleep blokken om te programmeren",
      join: "Word Scratch-lid",
      sign_in: "Inloggen",
      cat_motion: "Beweging",
      cat_looks: "Uiterlijk",
      cat_sound: "Geluid",
      cat_events: "Gebeurtenissen",
      cat_control: "Besturen",
      cat_sensing: "Waarnemen",
      cat_operators: "Functies",
      cat_variables: "Variabelen",
      cat_myblocks: "Mijn blokken",
      already_home: "Je bent al in Ruang KKA Scratch Studio! 🐱",
      toast_save: "Project opgeslagen",
      toast_load: "Project succesvol geladen!",
      toast_turbo: "Turbomodus"
    },
    tr: {
      settings: "Ayarlar",
      language: "Dil",
      color_mode: "Renk Modu",
      color_original: "Orijinal",
      color_contrast: "Yüksek Kontrast",
      theme: "Tema",
      theme_purple: "Scratch Mor",
      theme_emerald: "Ruang KKA Zümrüt",
      theme_dark: "Koyu Mod",
      file: "Dosya",
      new_project: "Yeni",
      load_project: "Bilgisayarından yükle",
      save_project: "Bilgisayarına kaydet",
      edit: "Düzenle",
      restore: "Geri yükle",
      turbo_on: "Turbo Modunu Aç",
      turbo_off: "Turbo Modunu Kapat",
      tutorials: "Eğiticiler",
      debug: "Hata Ayıkla",
      code: "Kod",
      costumes: "Kostümler",
      sounds: "Sesler",
      workspace_hint: "Kodlamak için blokları sürükleyip bırakın",
      join: "Scratch'e Katıl",
      sign_in: "Giriş Yap",
      cat_motion: "Hareket",
      cat_looks: "Görünüm",
      cat_sound: "Ses",
      cat_events: "Olaylar",
      cat_control: "Kontrol",
      cat_sensing: "Algılama",
      cat_operators: "Operatörler",
      cat_variables: "Değişkenler",
      cat_myblocks: "Özel Bloklar",
      already_home: "Ruang KKA Scratch Stüdyosundasınız! 🐱",
      toast_save: "Proje kaydedildi",
      toast_load: "Proje başarıyla yüklendi!",
      toast_turbo: "Turbo Modu"
    },
    pl: {
      settings: "Ustawienia",
      language: "Język",
      color_mode: "Tryb kolorów",
      color_original: "Oryginalny",
      color_contrast: "Wysoki kontrast",
      theme: "Motyw",
      theme_purple: "Scratch Fioletowy",
      theme_emerald: "Ruang KKA Szmaragd",
      theme_dark: "Tryb ciemny",
      file: "Plik",
      new_project: "Nowy",
      load_project: "Wczytaj ze swojego komputera",
      save_project: "Zapisz na swoim komputerze",
      edit: "Edycja",
      restore: "Przywróć",
      turbo_on: "Włącz tryb turbo",
      turbo_off: "Wyłącz tryb turbo",
      tutorials: "Samouczki",
      debug: "Debuguj",
      code: "Kod",
      costumes: "Kostiumy",
      sounds: "Dźwięki",
      workspace_hint: "Przeciągnij bloki, aby kodować",
      join: "Dołącz do Scratch",
      sign_in: "Zaloguj się",
      cat_motion: "Ruch",
      cat_looks: "Wygląd",
      cat_sound: "Dźwięk",
      cat_events: "Zdarzenia",
      cat_control: "Kontrola",
      cat_sensing: "Czujniki",
      cat_operators: "Wyrażenia",
      cat_variables: "Zmienne",
      cat_myblocks: "Moje bloki",
      already_home: "Jesteś w Scratch Studio Ruang KKA! 🐱",
      toast_save: "Projekt zapisany",
      toast_load: "Projekt wczytany pomyślnie!",
      toast_turbo: "Tryb Turbo"
    },
    vi: {
      settings: "Cài đặt",
      language: "Ngôn ngữ",
      color_mode: "Chế độ màu",
      color_original: "Gốc",
      color_contrast: "Tương phản cao",
      theme: "Giao diện",
      theme_purple: "Scratch Tím",
      theme_emerald: "Ruang KKA Ngọc lục bảo",
      theme_dark: "Chế độ tối",
      file: "Tập tin",
      new_project: "Mới",
      load_project: "Mở từ máy tính",
      save_project: "Lưu về máy tính",
      edit: "Chỉnh sửa",
      restore: "Khôi phục",
      turbo_on: "Bật chế độ Turbo",
      turbo_off: "Tắt chế độ Turbo",
      tutorials: "Hướng dẫn",
      debug: "Gỡ lỗi",
      code: "Mã",
      costumes: "Trang phục",
      sounds: "Âm thanh",
      workspace_hint: "Kéo thả khối để lập trình",
      join: "Tham gia Scratch",
      sign_in: "Đăng nhập",
      cat_motion: "Chuyển động",
      cat_looks: "Hiển thị",
      cat_sound: "Âm thanh",
      cat_events: "Sự kiện",
      cat_control: "Điều khiển",
      cat_sensing: "Cảm biến",
      cat_operators: "Các phép toán",
      cat_variables: "Các biến số",
      cat_myblocks: "Khối của tôi",
      already_home: "Bạn đang ở trong Ruang KKA Scratch Studio! 🐱",
      toast_save: "Đã lưu dự án",
      toast_load: "Đã tải dự án thành công!",
      toast_turbo: "Chế độ Turbo"
    },
    hi: {
      settings: "सेटिंग्स",
      language: "भाषा",
      color_mode: "रंग मोड",
      color_original: "मूल",
      color_contrast: "उच्च कंट्रास्ट",
      theme: "थीम",
      theme_purple: "स्क्रैच बैंगनी",
      theme_emerald: "Ruang KKA पन्ना",
      theme_dark: "डार्क मोड",
      file: "फ़ाइल",
      new_project: "नया",
      load_project: "कंप्यूटर से लोड करें",
      save_project: "कंप्यूटर में सहेजें",
      edit: "संपादन",
      restore: "पुनर्स्थापित करें",
      turbo_on: "टर्बो मोड चालू करें",
      turbo_off: "टर्बो मोड बंद करें",
      tutorials: "ट्यूटोरियल",
      debug: "डिबग",
      code: "कोड",
      costumes: "वेशभूषा",
      sounds: "ध्वनियाँ",
      workspace_hint: "कोडिंग के लिए ब्लॉक खींचें",
      join: "स्क्रैच से जुड़ें",
      sign_in: "साइन इन करें",
      cat_motion: "गति",
      cat_looks: "दिखावट",
      cat_sound: "ध्वनि",
      cat_events: "घटनाएं",
      cat_control: "नियंत्रण",
      cat_sensing: "सेंसर",
      cat_operators: "ऑपरेटर्स",
      cat_variables: "चर",
      cat_myblocks: "मेरे ब्लॉक",
      already_home: "आप Ruang KKA स्क्रैच स्टूडियो में हैं! 🐱",
      toast_save: "प्रोजेक्ट सहेजा गया",
      toast_load: "प्रोजेक्ट लोड हो गया!",
      toast_turbo: "टर्बो मोड"
    },
    th: {
      settings: "การตั้งค่า",
      language: "ภาษา",
      color_mode: "โหมดสี",
      color_original: "ดั้งเดิม",
      color_contrast: "คอนทราสต์สูง",
      theme: "ธีม",
      theme_purple: "Scratch สีม่วง",
      theme_emerald: "Ruang KKA มรกต",
      theme_dark: "โหมดมืด",
      file: "ไฟล์",
      new_project: "ใหม่",
      load_project: "โหลดจากคอมพิวเตอร์",
      save_project: "บันทึกลงคอมพิวเตอร์",
      edit: "แก้ไข",
      restore: "กู้คืน",
      turbo_on: "เปิดโหมดเทอร์โบ",
      turbo_off: "ปิดโหมดเทอร์โบ",
      tutorials: "บทเรียน",
      debug: "ดีบัก",
      code: "โค้ด",
      costumes: "คอสตูม",
      sounds: "เสียง",
      workspace_hint: "ลากบล็อกเพื่อเขียนโปรแกรม",
      join: "เข้าร่วม Scratch",
      sign_in: "เข้าสู่ระบบ",
      cat_motion: "การเคลื่อนที่",
      cat_looks: "รูปลักษณ์",
      cat_sound: "เสียง",
      cat_events: "เหตุการณ์",
      cat_control: "ควบคุม",
      cat_sensing: "ตรวจจับ",
      cat_operators: "ตัวดำเนินการ",
      cat_variables: "ตัวแปร",
      cat_myblocks: "บล็อกของฉัน",
      already_home: "คุณอยู่ในสตูดิโอ Ruang KKA Scratch แล้ว! 🐱",
      toast_save: "บันทึกโปรเจกต์แล้ว",
      toast_load: "โหลดโปรเจกต์สำเร็จ!",
      toast_turbo: "โหมดเทอร์โบ"
    }
  };

  let currentLang = localStorage.getItem("scratch_ui_lang") || "id";
  let currentColorMode = localStorage.getItem("scratch_color_mode") || "original";
  let currentTheme = localStorage.getItem("scratch_theme") || "emerald";
  if (currentTheme === "purple") {
    currentTheme = "emerald";
    localStorage.setItem("scratch_theme", "emerald");
  }

  function getI18nText(key) {
    const dict = I18N_DATA[currentLang] || I18N_DATA.id;
    return dict[key] || I18N_DATA.en[key] || key;
  }
  window.getI18nText = getI18nText;

  function applyLanguage(lang, showToast = true) {
    if (!I18N_DATA[lang]) lang = "en";
    const isChanged = currentLang !== lang;
    currentLang = lang;
    localStorage.setItem("scratch_ui_lang", lang);

    const dict = I18N_DATA[lang] || I18N_DATA.en;

    // 1. Update elemen ber-data-i18n
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    // 2. Update teks kategori di sidebar
    document.querySelectorAll("[data-i18n-cat]").forEach(el => {
      const cat = el.getAttribute("data-i18n-cat");
      const key = "cat_" + cat;
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    // 3. Update tombol turbo text sesuai status
    const turboTextEl = document.getElementById("menu-turbo-text");
    if (turboTextEl) {
      turboTextEl.textContent = state.turboMode ? dict.turbo_off : dict.turbo_on;
    }

    // 4. Update status tombol aktif di dropdown bahasa
    document.querySelectorAll(".lang-opt-btn").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
    });

    if (showToast && isChanged) {
      showScratchToast(`${dict.language}: <strong>${lang.toUpperCase()}</strong>`, "🌐");
    }
  }
  window.applyLanguage = applyLanguage;

  function applyColorMode(mode, showToast = true) {
    const isChanged = currentColorMode !== mode;
    currentColorMode = mode;
    localStorage.setItem("scratch_color_mode", mode);
    document.documentElement.setAttribute("data-color-mode", mode);

    document.querySelectorAll("#menu-settings-dropdown [data-color-mode]").forEach(el => {
      const m = el.getAttribute("data-color-mode");
      el.classList.toggle("active-check", m === mode);
    });

    if (showToast && isChanged) {
      showScratchToast(`${getI18nText("color_mode")}: <strong>${mode === "high-contrast" ? getI18nText("color_contrast") : getI18nText("color_original")}</strong>`, "🎨");
    }
  }
  window.applyColorMode = applyColorMode;

  function applyTheme(theme, showToast = true) {
    if (theme === "purple") theme = "emerald";
    const isChanged = currentTheme !== theme;
    currentTheme = theme;
    localStorage.setItem("scratch_theme", theme);
    document.documentElement.setAttribute("data-theme", theme);

    document.querySelectorAll("#menu-settings-dropdown [data-theme-name]").forEach(el => {
      const t = el.getAttribute("data-theme-name");
      el.classList.toggle("active-check", t === theme);
    });

    if (showToast && isChanged) {
      showScratchToast(`${getI18nText("theme")}: <strong>${theme.toUpperCase()}</strong>`, "✨");
    }
  }
  window.applyTheme = applyTheme;

  // ---------- INISIALISASI UI & EVENT LISTENERS ----------
  let projectUIInitialized = false;
  function initProjectUI() {
    if (projectUIInitialized) return;
    projectUIInitialized = true;

    // 0. Terapkan preferensi awal secara hening tanpa toast
    applyLanguage(currentLang, false);
    applyColorMode(currentColorMode, false);
    applyTheme(currentTheme, false);

    // 1. Logo Brand Ruang KKA (Klik Tetap di Halaman Scratch)
    const brandLogoBtn = document.getElementById("brand-logo-btn");
    if (brandLogoBtn) {
      brandLogoBtn.addEventListener("click", (e) => {
        e.preventDefault();
        showScratchToast(getI18nText("already_home"), "🐱");
      });
    }

    // 2. Dropdown Settings (Bahasa, Color Mode, Theme)
    const menuSettingsBtn = document.getElementById("menu-settings-btn");
    const menuSettingsDropdown = document.getElementById("menu-settings-dropdown");
    if (menuSettingsBtn && menuSettingsDropdown) {
      menuSettingsBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = menuSettingsDropdown.classList.contains("show");
        document.querySelectorAll(".nav-dropdown-menu").forEach(m => m.classList.remove("show"));
        if (!isOpen) menuSettingsDropdown.classList.add("show");
      });
    }

    // Filter pencarian bahasa di menu settings
    const langSearchInput = document.getElementById("lang-search-input");
    if (langSearchInput) {
      langSearchInput.addEventListener("input", (e) => {
        const query = e.target.value.toLowerCase().trim();
        document.querySelectorAll("#settings-lang-list .lang-opt-btn").forEach(btn => {
          const text = btn.textContent.toLowerCase();
          btn.style.display = text.includes(query) ? "" : "none";
        });
      });
    }

    // Tombol pilihan bahasa
    document.querySelectorAll("#settings-lang-list .lang-opt-btn, .lang-opt-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const lang = btn.getAttribute("data-lang");
        if (lang) applyLanguage(lang);
        if (menuSettingsDropdown) menuSettingsDropdown.classList.remove("show");
      });
    });

    // Pilihan Color Mode (Pastikan hanya tombol dropdown di dalam menu-settings-dropdown, bukan root html)
    document.querySelectorAll("#menu-settings-dropdown button[data-color-mode], #menu-settings-dropdown [data-color-mode]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const mode = btn.getAttribute("data-color-mode");
        if (mode) applyColorMode(mode);
        if (menuSettingsDropdown) menuSettingsDropdown.classList.remove("show");
      });
    });

    // Pilihan Theme
    document.querySelectorAll("#menu-settings-dropdown button[data-theme-name], #menu-settings-dropdown [data-theme-name]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const theme = btn.getAttribute("data-theme-name");
        if (theme) applyTheme(theme);
        if (menuSettingsDropdown) menuSettingsDropdown.classList.remove("show");
      });
    });

    // 3. Judul Projek
    const titleInput = document.getElementById("project-title-input");
    if (titleInput) {
      const savedTitle = localStorage.getItem("kka_scratch_project_title");
      if (savedTitle) titleInput.value = savedTitle;
      titleInput.addEventListener("input", (e) => {
        localStorage.setItem("kka_scratch_project_title", e.target.value);
      });
    }

    // 4. Dropdown Berkas
    const menuFileBtn = document.getElementById("menu-file-btn");
    const menuFileDropdown = document.getElementById("menu-file-dropdown");
    if (menuFileBtn && menuFileDropdown) {
      menuFileBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = menuFileDropdown.classList.contains("show");
        document.querySelectorAll(".nav-dropdown-menu").forEach(m => m.classList.remove("show"));
        if (!isOpen) menuFileDropdown.classList.add("show");
      });
    }

    // 5. Dropdown Edit
    const menuEditBtn = document.getElementById("menu-edit-btn");
    const menuEditDropdown = document.getElementById("menu-edit-dropdown");
    if (menuEditBtn && menuEditDropdown) {
      menuEditBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = menuEditDropdown.classList.contains("show");
        document.querySelectorAll(".nav-dropdown-menu").forEach(m => m.classList.remove("show"));
        if (!isOpen) menuEditDropdown.classList.add("show");
      });
    }

    // Tutup dropdown saat klik di luar
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".nav-dropdown-wrap")) {
        document.querySelectorAll(".nav-dropdown-menu").forEach(m => m.classList.remove("show"));
      }
    });

    // 6. Menu Actions
    const itemNew = document.getElementById("menu-item-new");
    if (itemNew) itemNew.addEventListener("click", () => {
      document.querySelectorAll(".nav-dropdown-menu").forEach(m => m.classList.remove("show"));
      createNewProject();
    });

    const itemSave = document.getElementById("menu-item-save");
    if (itemSave) itemSave.addEventListener("click", () => {
      document.querySelectorAll(".nav-dropdown-menu").forEach(m => m.classList.remove("show"));
      exportProjectToFile();
    });

    // Ekspor langsung ke Standalone HTML Player
    const itemExportHTML = document.getElementById("menu-item-export-html");
    if (itemExportHTML) itemExportHTML.addEventListener("click", () => {
      document.querySelectorAll(".nav-dropdown-menu").forEach(m => m.classList.remove("show"));
      exportProjectToHTML();
    });

    // Konversi file .kka.json / .json yang sudah diunduh ke HTML
    const convertFileInput = document.getElementById("convert-file-input");
    const itemConvertHTML = document.getElementById("menu-item-convert-html");
    if (itemConvertHTML && convertFileInput) {
      itemConvertHTML.addEventListener("click", () => {
        document.querySelectorAll(".nav-dropdown-menu").forEach(m => m.classList.remove("show"));
        convertFileInput.value = "";
        convertFileInput.click();
      });
      convertFileInput.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) convertFileToHTML(file);
      });
    }

    const fileInput = document.getElementById("project-file-input");
    const itemLoad = document.getElementById("menu-item-load");
    if (itemLoad && fileInput) {
      itemLoad.addEventListener("click", () => {
        document.querySelectorAll(".nav-dropdown-menu").forEach(m => m.classList.remove("show"));
        fileInput.value = "";
        fileInput.click();
      });
      fileInput.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) importProjectFromFile(file);
      });
    }

    const itemTurbo = document.getElementById("menu-item-turbo");
    if (itemTurbo) itemTurbo.addEventListener("click", () => {
      document.querySelectorAll(".nav-dropdown-menu").forEach(m => m.classList.remove("show"));
      toggleTurboMode();
    });

    const itemRestore = document.getElementById("menu-item-restore");
    if (itemRestore) itemRestore.addEventListener("click", () => {
      document.querySelectorAll(".nav-dropdown-menu").forEach(m => m.classList.remove("show"));
      if (window._lastSavedBackup) {
        deserializeProject(window._lastSavedBackup);
        showScratchToast(getI18nText("restore"), "↩️");
      } else {
        scratchDialogAlert("Belum ada riwayat cadangan area kerja yang dapat dipulihkan.", "Cadangan Kosong");
      }
    });

    // 7. Tombol Tutorials & Scratch 3.0 Tutorial Card (Getting Started)
    const tutorialCard = document.getElementById("scratch-tutorial-card");
    const btnTutorials = document.getElementById("btn-tutorials");
    const btnCloseTutorial = document.getElementById("tutorial-btn-close");
    const btnMinTutorial = document.getElementById("tutorial-btn-minimize");
    const btnPrevStep = document.getElementById("tutorial-prev-btn");
    const btnNextStep = document.getElementById("tutorial-next-btn");
    let currentStep = 1;
    const totalSteps = 5;

    function showTutorialStep(step) {
      currentStep = Math.max(1, Math.min(totalSteps, step));
      document.querySelectorAll(".tutorial-step-slide").forEach(slide => {
        slide.classList.toggle("active", parseInt(slide.dataset.step) === currentStep);
      });
      document.querySelectorAll("#tutorial-dots .t-dot").forEach((dot, idx) => {
        dot.classList.toggle("active", idx + 1 === currentStep);
      });
      if (btnPrevStep) btnPrevStep.disabled = currentStep === 1;
      if (btnNextStep) {
        btnNextStep.textContent = (currentStep === totalSteps) ? "Selesai ✓" : "Lanjut ▶";
      }
    }

    function openTutorialCard() {
      if (!tutorialCard) return;
      tutorialCard.style.display = "flex";
      tutorialCard.classList.remove("minimized");
      showTutorialStep(1);
    }

    if (btnTutorials) {
      btnTutorials.addEventListener("click", () => {
        if (typeof window.openTutorialLibrary === "function") {
          window.openTutorialLibrary();
          return;
        }
        if (!tutorialCard) return;
        if (tutorialCard.style.display === "none") {
          openTutorialCard();
        } else {
          tutorialCard.style.display = "none";
        }
      });
    }

    // Handler tombol close/minimize/prev/next pada #scratch-tutorial-card dikelola oleh 18-tutorials.js
    // agar tidak terjadi double-toggle atau menimpa ikon SVG Shrink/Expand.

    // Auto-open tutorial jika URL mengandung '?tutorial=all' atau '?tutorial=<id>'
    const urlParams = new URLSearchParams(window.location.search);
    const tutParam = urlParams.get("tutorial");
    if (tutParam === "all") {
      setTimeout(() => {
        if (typeof window.openTutorialLibrary === "function") window.openTutorialLibrary();
      }, 250);
    } else if (urlParams.has("tutorial")) {
      setTimeout(() => {
        const targetId = (!tutParam || tutParam === "getStarted") ? "getting-started" : tutParam;
        if (typeof window.openTutorialById === "function" && window.openTutorialById(targetId)) {
          return;
        }
        openTutorialCard();
      }, 300);
    }

    const addExtBtn = document.getElementById("add-extension-btn");
    if (addExtBtn) {
      addExtBtn.addEventListener("click", () => {
        if (typeof window.openExtensionLibrary === "function") {
          window.openExtensionLibrary();
        } else {
          showScratchToast("Fitur Ekstensi Scratch sedang dimuat...", "🧩");
        }
      });
    }

    // 8. Stage Size Toggles (Small, Normal, Fullscreen)
    const stagePanel = document.querySelector(".stage-panel");
    const btnSmall = document.getElementById("stage-size-small");
    const btnNormal = document.getElementById("stage-size-normal");
    const btnFull = document.getElementById("stage-size-full");

    if (btnSmall && stagePanel) {
      btnSmall.addEventListener("click", () => {
        stagePanel.classList.add("stage-small");
        stagePanel.classList.remove("stage-normal");
        btnSmall.classList.add("active");
        btnNormal.classList.remove("active");
        if (typeof renderStage === "function") renderStage();
      });
    }
    if (btnNormal && stagePanel) {
      btnNormal.addEventListener("click", () => {
        stagePanel.classList.remove("stage-small");
        stagePanel.classList.add("stage-normal");
        btnNormal.classList.add("active");
        btnSmall.classList.remove("active");
        if (typeof renderStage === "function") renderStage();
      });
    }
    if (btnFull) {
      btnFull.addEventListener("click", () => {
        const stageWrapper = document.querySelector(".stage-wrapper");
        if (!stageWrapper) return;
        if (!document.fullscreenElement) {
          stageWrapper.requestFullscreen().catch(err => {
            scratchDialogAlert("Layar penuh tidak didukung di peramban ini.", "Layar Penuh");
          });
        } else {
          document.exitFullscreen();
        }
      });
    }

    // 8b. Virtual Gamepad (Mobile Controller) & Arcade Fullscreen Mode
    const btnGamepad = document.getElementById("stage-gamepad-toggle");
    const btnArcade = document.getElementById("stage-arcade-btn");
    const stageWrapperEl = document.querySelector(".stage-wrapper");
    const vpadOverlay = document.getElementById("virtual-gamepad-overlay");

    if (btnGamepad && stageWrapperEl) {
      btnGamepad.addEventListener("click", () => {
        const active = stageWrapperEl.classList.toggle("show-gamepad");
        btnGamepad.classList.toggle("active", active);
      });
    }

    if (vpadOverlay) {
      const keyAlias = (k) => {
        if (k === " ") return [" ", "space"];
        if (k === "ArrowUp") return ["ArrowUp", "up arrow"];
        if (k === "ArrowDown") return ["ArrowDown", "down arrow"];
        if (k === "ArrowLeft") return ["ArrowLeft", "left arrow"];
        if (k === "ArrowRight") return ["ArrowRight", "right arrow"];
        return [k];
      };

      vpadOverlay.querySelectorAll(".vpad-btn").forEach(btn => {
        const key = btn.dataset.key || " ";
        const code = btn.dataset.code || "Space";
        let isHeld = false;

        const press = (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (isHeld) return;
          isHeld = true;
          btn.classList.add("pressed");
          if (window.__keys && typeof window.__keys.add === "function") {
            keyAlias(key).forEach(a => window.__keys.add(a));
          }
          window.dispatchEvent(new KeyboardEvent("keydown", { key, code, bubbles: true }));
        };

        const release = (e) => {
          if (!isHeld) return;
          if (e) e.stopPropagation();
          isHeld = false;
          btn.classList.remove("pressed");
          if (window.__keys && typeof window.__keys.delete === "function") {
            keyAlias(key).forEach(a => window.__keys.delete(a));
          }
          window.dispatchEvent(new KeyboardEvent("keyup", { key, code, bubbles: true }));
        };

        btn.addEventListener("pointerdown", press);
        btn.addEventListener("pointerup", release);
        btn.addEventListener("pointerleave", release);
        btn.addEventListener("pointercancel", release);
      });
    }

    if (btnArcade && stagePanel) {
      const syncArcadeUI = (on) => {
        stagePanel.classList.toggle("arcade-mode", on);
        btnArcade.classList.toggle("active", on);
        btnArcade.innerHTML = on
          ? `<i class="fa-solid fa-compress"></i>`
          : `<i class="fa-solid fa-expand"></i>`;
        btnArcade.title = on ? "Keluar Layar Penuh (Esc)" : "Layar Penuh Monitor";
        if (on && window.matchMedia && window.matchMedia("(pointer: coarse)").matches && stageWrapperEl) {
          stageWrapperEl.classList.add("show-gamepad");
          if (btnGamepad) btnGamepad.classList.add("active");
        }
        if (typeof renderStage === "function") renderStage();
      };

      const setArcadeMode = async (on) => {
        syncArcadeUI(on);
        try {
          if (on) {
            if (!document.fullscreenElement && !document.webkitFullscreenElement) {
              if (stagePanel.requestFullscreen) await stagePanel.requestFullscreen();
              else if (stagePanel.webkitRequestFullscreen) await stagePanel.webkitRequestFullscreen();
            }
          } else {
            if (document.fullscreenElement && document.exitFullscreen) await document.exitFullscreen();
            else if (document.webkitFullscreenElement && document.webkitExitFullscreen) await document.webkitExitFullscreen();
          }
        } catch (err) {}
      };

      btnArcade.addEventListener("click", () => {
        setArcadeMode(!stagePanel.classList.contains("arcade-mode"));
      });

      const onFsChange = () => {
        const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
        if (!fsEl && stagePanel.classList.contains("arcade-mode")) {
          syncArcadeUI(false);
        }
      };
      document.addEventListener("fullscreenchange", onFsChange);
      document.addEventListener("webkitfullscreenchange", onFsChange);

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && stagePanel.classList.contains("arcade-mode")) {
          setArcadeMode(false);
        }
      });
    }

    // 9. Tab Kostum
    initCostumesTab();
  }

  // Jalankan segera bila elemen tab dan editor sudah ada di DOM (script di akhir body),
  // sekaligus pasang listener DOMContentLoaded dan load sebagai jaring pengaman.
  if (document.getElementById("tab-costumes")) {
    initProjectUI();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initProjectUI);
  } else {
    initProjectUI();
  }
  window.addEventListener("load", () => {
    initProjectUI();
    if (typeof window.bindTabButtons === "function") window.bindTabButtons();
  });

})();
