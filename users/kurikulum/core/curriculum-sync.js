// Sinkronisasi kurikulum dinamis dari /api/curriculum ke seluruh jenjang (SD, SMP, SMA/SMK).
// Mendukung materi baru pada jalur yang sudah ada maupun jalur/tahap baru yang ditambahkan lewat Admin.
(function () {
  let syncPromise = null;
  let lastPayload = null;

  const escapeRe = (s) => String(s || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  function computeExtraMaterials(moduleId, staticItems, publishedMateri) {
    const staticIdRe = new RegExp("^" + escapeRe(moduleId) + "-m(?:\\d+|project)$");
    const titleToIdx = new Map();
    staticItems.forEach((it, idx) => {
      const ttl = String(it && (it.title || it.judul) || "").trim().toLowerCase();
      if (ttl && !titleToIdx.has(ttl)) titleToIdx.set(ttl, idx);
    });

    const extras = [];
    let lastStaticIdx = -1;
    for (const m of publishedMateri) {
      const mId = String(m.id || "");
      const mTitle = String(m.judul || "").trim().toLowerCase();
      let matchedIdx = -1;
      const numMatch = mId.match(new RegExp("^" + escapeRe(moduleId) + "-m(\\d+)$"));
      if (numMatch) {
        const idxByNum = Number(numMatch[1]) - 1;
        if (idxByNum >= 0 && idxByNum < staticItems.length) matchedIdx = idxByNum;
      } else if (mId === moduleId + "-m-project") {
        matchedIdx = staticItems.length - 1;
      }
      if (matchedIdx === -1 && mTitle && titleToIdx.has(mTitle)) {
        matchedIdx = titleToIdx.get(mTitle);
      }

      if (matchedIdx !== -1 || staticIdRe.test(mId)) {
        if (matchedIdx > lastStaticIdx) lastStaticIdx = matchedIdx;
        continue;
      }
      extras.push(Object.assign({}, m, { _afterStaticIdx: lastStaticIdx }));
    }
    return extras;
  }

  function findMatchingNode(trackList, jal) {
    const jId = String(jal.id || "").trim();
    const jName = String(jal.nama || "").trim().toLowerCase();
    const jTahap = Number(jal.tahap || 0);
    for (let ti = 0; ti < trackList.length; ti++) {
      const tr = trackList[ti];
      if (!Array.isArray(tr.nodes)) continue;
      for (const node of tr.nodes) {
        if (node.id === jId) return node;
        if (Array.isArray(jal.materi) && jal.materi.some((m) => String(m.id || "").startsWith(node.id + "-m"))) {
          return node;
        }
      }
    }
    for (let ti = 0; ti < trackList.length; ti++) {
      const tr = trackList[ti];
      if (!Array.isArray(tr.nodes)) continue;
      const trTahap = Number(tr._no || (ti + 1));
      if (jTahap && trTahap !== jTahap) continue;
      for (const node of tr.nodes) {
        if (jName && String(node.title || "").trim().toLowerCase() === jName) return node;
      }
    }
    return null;
  }

  function ensureStage(trackList, metaMap, jenjangKey, tahapNo, tahapInfo) {
    const idx = Math.max(0, Number(tahapNo || 1) - 1);
    let stage = trackList.find((t) => Number(t._no) === Number(tahapNo)) || trackList[idx];
    if (!stage) {
      const id = jenjangKey.toLowerCase() + "-t" + tahapNo;
      const clsNum = ((Number(tahapNo) - 1) % 3) + (jenjangKey === "SMK" ? 4 : 1);
      const ikon = (tahapInfo && tahapInfo.ikon) || "fa-solid fa-layer-group";
      stage = {
        id,
        _no: Number(tahapNo),
        c: (tahapInfo && tahapInfo.warna) || "#0f766e",
        nama: (tahapInfo && tahapInfo.nama) || ("Tahap " + tahapNo),
        lencana: (tahapInfo && tahapInfo.lencana) || ("🏆 Lencana Tahap " + tahapNo),
        meta: (tahapInfo && tahapInfo.meta) || "Kurikulum terbaru",
        ringkas: (tahapInfo && tahapInfo.meta) || "Pelajari materi dan selesaikan setiap modul.",
        proyek: "",
        nodes: []
      };
      trackList.push(stage);
      if (metaMap) {
        metaMap[id] = {
          n: "Tahap " + tahapNo + " — " + stage.nama,
          e: '<i class="' + ikon + '" aria-hidden="true"></i>',
          cls: "s" + clsNum,
          usia: jenjangKey === "SMK" ? "15–18 tahun" : "12–15 tahun",
          slogan: stage.ringkas,
          em: ['<i class="' + ikon + '" aria-hidden="true"></i>']
        };
      }
    } else if (tahapInfo) {
      if (tahapInfo.nama && metaMap && metaMap[stage.id]) {
        metaMap[stage.id].n = "Tahap " + tahapNo + " — " + tahapInfo.nama;
      }
      if (tahapInfo.meta) stage.meta = tahapInfo.meta;
    }
    return stage;
  }

  function isAutoSeedStub(html) {
    const s = String(html || "").trim();
    if (!s) return true;
    if (s.includes("Buka Halaman Materi")) return true;
    return !/<(h[1-6]|pre|code|div|section|table|img|iframe|blockquote)\b/i.test(s) && !s.includes("section-title");
  }

  function findMateriForTask(moduleId, tk, mats) {
    if (!Array.isArray(mats) || !mats.length || !tk) return { m: null, mIdx: -1 };
    const tId = String(tk.id || "");
    const numMatch = tId.match(/-t(\d+)$/);
    if (numMatch) {
      const expectedId = moduleId + "-m" + numMatch[1];
      const byIdIdx = mats.findIndex((x) => x && x.id === expectedId);
      if (byIdIdx >= 0) return { m: mats[byIdIdx], mIdx: byIdIdx };
    }
    const titleLow = String(tk.title || tk.judul || "").trim().toLowerCase();
    if (titleLow) {
      const byTitleIdx = mats.findIndex((x) => x && String(x.judul || "").trim().toLowerCase() === titleLow);
      if (byTitleIdx >= 0) return { m: mats[byTitleIdx], mIdx: byTitleIdx };
    }
    return { m: null, mIdx: -1 };
  }

  function sortTasksByMateriOrder(moduleId, tasks, mats) {
    if (!Array.isArray(tasks) || tasks.length <= 1 || !Array.isArray(mats) || !mats.length) return tasks;
    const decorated = tasks.map((tk, origIdx) => {
      if (tk && (tk.project || tk.kumpul || tk.type === "project")) {
        return { tk, key: 2000000 + origIdx };
      }
      const { mIdx } = findMateriForTask(moduleId, tk, mats);
      return { tk, key: mIdx >= 0 ? mIdx * 1000 + origIdx : 1000000 + origIdx };
    });
    decorated.sort((a, b) => a.key - b.key);
    return decorated.map((d) => d.tk);
  }

  function syncTrackList(jenjangKey, trackList, metaMap, defaultEditor, curriculum) {
    if (!Array.isArray(trackList) || !curriculum) return;
    const tahapRows = Array.isArray(curriculum.tahap) ? curriculum.tahap.filter((t) => t && t.jenjang === jenjangKey) : [];
    const tahapByNo = new Map();
    tahapRows.forEach((t) => {
      tahapByNo.set(Number(t.no), t);
      ensureStage(trackList, metaMap, jenjangKey, Number(t.no), t);
    });

    const jalurList = Array.isArray(curriculum.jalur) ? curriculum.jalur.filter((j) => j && j.jenjang === jenjangKey) : [];
    const matchedNodeIds = new Set();
    for (const jalRaw of jalurList) {
      const webSeed = (typeof window !== "undefined" && window.DCSmpWebSeed && window.DCSmpWebSeed[jalRaw.id]) || null;
      const hasRawMat = Array.isArray(jalRaw.materi) && jalRaw.materi.length > 0;
      const hasRawTasks = Array.isArray(jalRaw.tasks) && jalRaw.tasks.length > 0;
      const jal = (webSeed && !hasRawMat && !hasRawTasks)
        ? Object.assign({}, jalRaw, { materi: webSeed.materi, tasks: webSeed.tasks })
        : jalRaw;
      const publishedMateri = (Array.isArray(jal.materi) ? jal.materi : []).filter((m) => m && m.status !== "draft");
      const existingNode = findMatchingNode(trackList, jal);

      if (existingNode) {
        matchedNodeIds.add(existingNode.id);
        existingNode._curriculumJalurId = jal.id || existingNode._curriculumJalurId || "";
        if (Array.isArray(jal.tasks) && jal.tasks.length >= (matchedPb.tasks || []).length) {
          const prevTasks = Array.isArray(existingNode.tasks) ? existingNode.tasks : [];
          const prevProject = prevTasks.find((x) => x && (x.project || x.kumpul));
          const hasProjInAdmin = jal.tasks.some((tk) => tk && (tk.project || tk.kumpul || tk.type === "project"));
          const mapped = jal.tasks.map((tk, idx) => {
            const prev = prevTasks.find((x) => (tk.id && x.id === tk.id) || (x.judul && tk.title && String(x.judul).trim().toLowerCase() === String(tk.title).trim().toLowerCase())) || prevTasks[idx];
            const goalSteps = Array.isArray(tk.goals) ? tk.goals.map((g) => g && g.text).filter(Boolean) : [];
            const steps = Array.isArray(tk.langkah) && tk.langkah.length ? tk.langkah : (goalSteps.length ? goalSteps : (tk.desc ? [tk.desc] : (prev && prev.langkah ? prev.langkah : ["Ikuti instruksi praktik"])));
            if (prev) {
              return Object.assign({}, prev, {
                id: tk.id || prev.id,
                judul: tk.judul || tk.title || prev.judul,
                poin: typeof tk.poin === "number" ? tk.poin : prev.poin,
                langkah: steps
              });
            }
            return {
              id: tk.id || (existingNode.id + "-t" + (idx + 1)),
              judul: tk.judul || tk.title || ("Task " + (idx + 1)),
              langkah: steps,
              halamanMateri: "",
              poin: typeof tk.poin === "number" ? tk.poin : 10,
              project: tk.type === "project" || !!tk.project,
              kumpul: !!tk.kumpul
            };
          });
          if (!hasProjInAdmin && prevProject) mapped.push(prevProject);
          existingNode.tasks = mapped;
        }
        if (Array.isArray(jal.materi) && Array.isArray(existingNode.tasks)) {
          const mats = jal.materi;
          existingNode.tasks = sortTasksByMateriOrder(existingNode.id, existingNode.tasks, mats);
          existingNode.tasks.forEach((tk) => {
            if (tk.project || tk.kumpul) return;
            const { m } = findMateriForTask(existingNode.id, tk, mats);
            if (!m || m.status === "draft") {
              tk.halamanMateri = "";
              tk._materiDeleted = true;
              tk._materiEdited = false;
            } else {
              tk._materiDeleted = false;
              if (m.judul && !tk.judul) tk.judul = m.judul;
              if (m.html && (!tk.halamanMateri || !isAutoSeedStub(m.html))) {
                tk._materiEdited = true;
                tk.halamanMateri = "/shared/materi.html?cid=" + encodeURIComponent(m.id) + "&jid=" + encodeURIComponent(jal.id);
              } else if (m.sourceUrl) {
                tk.halamanMateri = m.sourceUrl;
              }
            }
          });
        }
        existingNode.extraMaterials = computeExtraMaterials(existingNode.id, existingNode.tasks || [], publishedMateri);
        continue;
      }

      // Jalur/modul baru yang ditambahkan dari Admin
      const tNo = Number(jal.tahap) || 1;
      const stage = ensureStage(trackList, metaMap, jenjangKey, tNo, tahapByNo.get(tNo));
      if (!stage.nodes) stage.nodes = [];
      if (stage.nodes.some((n) => n.id === jal.id)) {
        matchedNodeIds.add(jal.id);
        continue;
      }

      let dynamicTasks = [];
      if (Array.isArray(jal.tasks) && jal.tasks.length) {
        dynamicTasks = jal.tasks.map((tk, idx) => {
          const isProj = tk.type === "project" || !!tk.project;
          const goalSteps = Array.isArray(tk.goals) ? tk.goals.map((g) => g && g.text).filter(Boolean) : [];
          const steps = Array.isArray(tk.langkah) && tk.langkah.length
            ? tk.langkah
            : (goalSteps.length ? goalSteps : (tk.desc ? [tk.desc] : ["Ikuti instruksi task"]));
          let matUrl = "";
          if (!isProj && publishedMateri.length) {
            const matched = findMateriForTask(jal.id, tk, publishedMateri).m || publishedMateri[idx];
            if (matched) {
              matUrl = "/shared/materi.html?cid=" + encodeURIComponent(matched.id) + "&jid=" + encodeURIComponent(jal.id);
            }
          }
          return {
            id: tk.id || (jal.id + "-t" + (idx + 1)),
            judul: tk.judul || tk.title || ("Task " + (idx + 1)),
            langkah: steps,
            halamanMateri: matUrl,
            poin: typeof tk.poin === "number" ? tk.poin : (isProj ? 50 : 10),
            project: isProj,
            kumpul: isProj || !!tk.kumpul
          };
        });
      } else {
        dynamicTasks = publishedMateri.map((m) => ({
          judul: m.judul || "Materi",
          langkah: Array.isArray(m.langkah) && m.langkah.length
            ? m.langkah
            : ["Baca materi sampai selesai", "Praktikkan konsep yang dipelajari"],
          halamanMateri: "/shared/materi.html?cid=" + encodeURIComponent(m.id) + "&jid=" + encodeURIComponent(jal.id),
          poin: 10,
          project: false
        }));
        if (jal.proyek && dynamicTasks.length) {
          dynamicTasks.push({
            judul: jal.proyek,
            langkah: ["Selesaikan seluruh materi pada modul ini", "Buat dan kumpulkan proyek akhirmu"],
            halamanMateri: "",
            poin: 50,
            project: true,
            kumpul: true
          });
        }
      }

      matchedNodeIds.add(jal.id);
      stage.nodes.push({
        id: jal.id,
        title: jal.nama || "Modul Baru",
        deskripsi: jal.ringkas || "Modul baru dari kurikulum.",
        pertemuan: jal.durasi || "Fleksibel",
        level: "Kurikulum",
        ringkasan: jal.ringkas || jal.meta || ("Pelajari " + (jal.nama || "modul ini") + "."),
        teori: jal.proyek ? ["Target proyek: " + jal.proyek] : ["Pelajari materi dan selesaikan setiap langkah praktik."],
        materi: Array.isArray(jal.tags) && jal.tags.length ? jal.tags : [jenjangKey === "SMK" ? "SMA/SMK" : "SMP"],
        urlEditor: jal.editorUrl || defaultEditor,
        ikon: jal.ikon || "fa-solid fa-book",
        _curriculumJalurId: jal.id,
        _isDynamic: true,
        extraMaterials: [],
        tasks: dynamicTasks
      });
    }

    // Pastikan daftar modul per tahap sesuai dengan Admin (tidak menyisakan modul lama yang sudah dihapus/diganti di Admin)
    if (jalurList.length > 0) {
      for (const stage of trackList) {
        if (Array.isArray(stage.nodes)) {
          stage.nodes = stage.nodes.filter((n) => matchedNodeIds.has(n.id));
        }
      }
    }
  }

  function syncSD(curriculum) {
    if (!window.LP || !Array.isArray(window.LP.tahap) || !curriculum) return;
    const sdTahap = Array.isArray(curriculum.tahap) ? curriculum.tahap.filter((t) => t && t.jenjang === "SD") : [];
    sdTahap.forEach((st) => {
      let match = window.LP.tahap.find((th) => Number(th.no) === Number(st.no));
      if (!match) {
        match = {
          id: "sd-tahap-" + st.no,
          no: Number(st.no),
          nama: "Tahap " + st.no + " — " + (st.nama || "Baru"),
          usia: "6–12 tahun",
          desc: st.meta || "Tahap pembelajaran baru dari kurikulum.",
          slogan: st.meta || "Belajar dan berkarya!",
          mode: false,
          pembelajaran: []
        };
        window.LP.tahap.push(match);
      } else {
        if (st.nama && match.nama.indexOf("—") > -1) {
          match.nama = "Tahap " + match.no + " — " + st.nama;
        }
        if (st.meta) match.desc = st.meta;
      }
    });

    const sdJalur = Array.isArray(curriculum.jalur) ? curriculum.jalur.filter((j) => j && j.jenjang === "SD") : [];
    for (const jal of sdJalur) {
      const publishedMateri = (Array.isArray(jal.materi) ? jal.materi : []).filter((m) => m && m.status !== "draft");
      let matchedPb = null;
      for (const th of window.LP.tahap) {
        for (const pb of th.pembelajaran || []) {
          if (
            pb.id === jal.id ||
            (jal.nama && String(pb.judul || "").trim().toLowerCase() === String(jal.nama).trim().toLowerCase()) ||
            publishedMateri.some((m) => String(m.id || "").startsWith(pb.id + "-m"))
          ) {
            matchedPb = pb;
            break;
          }
        }
        if (matchedPb) break;
      }

      if (matchedPb) {
        if (jal.nama) matchedPb.judul = jal.nama;
        if (jal.ringkas) matchedPb.desc = jal.ringkas;
        if (jal.warna) matchedPb.warna = jal.warna;
        if (jal.lencana && matchedPb.project) matchedPb.project.lencana = jal.lencana;
        matchedPb._curriculumJalurId = jal.id;

        if (Array.isArray(jal.tasks) && jal.tasks.length >= (matchedPb.tasks || []).length) {
          const oldTasksById = new Map((matchedPb.tasks || []).map((t, i) => [t.id || (matchedPb.id + "-t" + (i + 1)), t]));
          const templateTask = (matchedPb.tasks || [])[0] || {};
          const nonProj = jal.tasks.filter((t) => t && t.type !== "project");
          const projItem = jal.tasks.find((t) => t && t.type === "project");
          const bagian3d = (c) => (c && Array.isArray(c.parts) ? c.parts : []).filter((p) => p && p.shape !== "spawn");
          const compile3dGoals = (goals) => {
            const list = Array.isArray(goals) ? goals.filter((g) => g && g.rule && g.rule !== "step") : [];
            if (!list.length) return [{ teks: "Tambahkan minimal 1 benda di dunia 3D", uji: (c) => bagian3d(c).length >= 1 }];
            return list.map((g) => {
              const num = Math.max(1, Number(g.minBlocks ?? g.min) || 1);
              const shp = (Array.isArray(g.requireBlocks) && g.requireBlocks[0]) || g.shape || "box";
              let uji = () => true;
              if (g.rule === "minParts") uji = (c) => bagian3d(c).length >= num;
              else if (g.rule === "minShapes") uji = (c) => new Set(bagian3d(c).map((p) => p.shape)).size >= num;
              else if (g.rule === "hasShape") uji = (c) => shp === "spawn" ? (c.parts || []).some((p) => p.shape === "spawn") : bagian3d(c).some((p) => p.shape === shp);
              else if (g.rule === "minColors") uji = (c) => new Set(bagian3d(c).map((p) => p.color)).size >= num;
              else if (g.rule === "sizeChanged") uji = (c) => bagian3d(c).some((p) => Array.isArray(p.size) && p.size.some((v) => v !== 2));
              else if (g.rule === "orbited") uji = (c) => !!c.orbited;
              else if (g.rule === "played") uji = (c) => !!c.played;
              else if (g.rule === "walked") uji = (c) => !!c.walked;
              else if (g.rule === "jumped") uji = (c) => !!c.jumped;
              else if (g.rule === "unanchored") uji = (c) => bagian3d(c).some((p) => !p.anchored);
              return { teks: g.text || "Selesaikan syarat 3D", uji };
            });
          };
          const extract3dSteps = (t) => {
            if (Array.isArray(t.langkah) && t.langkah.length) return t.langkah;
            if (Array.isArray(t.steps) && t.steps.length) return t.steps;
            if (Array.isArray(t.goals)) {
              const fromGoals = t.goals.filter((g) => g && g.rule === "step" && g.text).map((g) => g.text);
              if (fromGoals.length) return fromGoals;
            }
            return [];
          };

          matchedPb.tasks = nonProj.map((t, idx) => {
            const prev = oldTasksById.get(t.id);
            if (prev) {
              const patched = Object.assign({}, prev, {
                id: t.id || prev.id || (matchedPb.id + "-t" + (idx + 1)),
                no: idx + 1,
                type: (prev.kind === "model3d" ? "interactive" : (t.type || prev.type)),
                label: t.label || prev.label,
                title: t.title || prev.title,
                desc: t.desc !== undefined ? t.desc : prev.desc,
                hint: t.hint !== undefined ? t.hint : prev.hint,
                poin: typeof t.poin === "number" ? t.poin : prev.poin,
                goals: Array.isArray(t.goals) && t.goals.length ? t.goals : prev.goals
              });
              const s3d = extract3dSteps(t);
              if (s3d.length) patched.langkah = s3d;
              if (prev.kind === "model3d" && Array.isArray(t.goals) && t.goals.some((g) => g && g.rule && g.rule !== "step")) {
                patched.cek = compile3dGoals(t.goals);
              }
              return patched;
            }
            const is3D = t.type === "3d" || templateTask.kind === "model3d";
            if (is3D) {
              const s3d = extract3dSteps(t);
              const steps3d = s3d.length ? s3d : [t.desc || "Ikuti langkah pada 3D Editor"];
              return {
                id: t.id || (matchedPb.id + "-t" + (idx + 1)),
                _isDynamic: true,
                no: idx + 1,
                type: "interactive",
                kind: "model3d",
                praktik: "model3d",
                label: t.label || "Berkreasi",
                title: t.title || ("Task " + (idx + 1)),
                desc: t.desc || "",
                hint: t.hint || "",
                poin: typeof t.poin === "number" ? t.poin : 15,
                materi: [t.title || "Praktik 3D"],
                langkah: steps3d,
                steps: steps3d,
                goals: Array.isArray(t.goals) ? t.goals : [],
                cek: compile3dGoals(t.goals),
                checklist: ["Sudah menyelesaikan tugas 3D ini"]
              };
            }
            const isScratch = templateTask.kind === "editor" || templateTask.praktik === "block" || (Array.isArray(t.goals) && t.goals.length > 0);
            const isKode = templateTask.kind === "kode" || templateTask.praktik === "text";
            const built = {
              id: t.id || (matchedPb.id + "-t" + (idx + 1)),
              _isDynamic: true,
              no: idx + 1,
              type: t.type || "interactive",
              kind: isScratch ? "editor" : isKode ? "kode" : "external",
              praktik: isScratch ? "block" : isKode ? "text" : "external",
              label: t.label || "Berkreasi",
              title: t.title || ("Task " + (idx + 1)),
              desc: t.desc || "",
              hint: t.hint || "",
              poin: typeof t.poin === "number" ? t.poin : 10,
              goals: Array.isArray(t.goals) ? t.goals : [],
              materi: [t.title || "Praktik"],
              steps: Array.isArray(t.langkah) && t.langkah.length ? t.langkah : [t.desc || "Ikuti petunjuk pada editor"],
              checklist: ["Sudah menyelesaikan tugas ini"]
            };
            if (templateTask.bahasa) built.bahasa = templateTask.bahasa;
            return built;
          });

          if (projItem && matchedPb.project) {
            matchedPb.project = Object.assign({}, matchedPb.project, {
              no: matchedPb.tasks.length + 1,
              label: projItem.label || matchedPb.project.label,
              title: projItem.title || matchedPb.project.title,
              desc: projItem.desc !== undefined ? projItem.desc : matchedPb.project.desc,
              hint: projItem.hint !== undefined ? projItem.hint : matchedPb.project.hint,
              poin: typeof projItem.poin === "number" ? projItem.poin : matchedPb.project.poin,
              goals: Array.isArray(projItem.goals) ? projItem.goals : matchedPb.project.goals
            });
          } else if (matchedPb.project) {
            matchedPb.project.no = matchedPb.tasks.length + 1;
          }
        }

        // Sinkronkan edit/hapus materi (sdSlide maupun WYSIWYG) dan ikuti urutan materi di Admin
        if (Array.isArray(jal.materi) && Array.isArray(matchedPb.tasks)) {
          const mats = jal.materi;
          matchedPb.tasks = sortTasksByMateriOrder(matchedPb.id, matchedPb.tasks, mats)
            .filter((tk) => !(tk._isDynamic && mats.length > 0 && !findMateriForTask(matchedPb.id, tk, mats).m));
          matchedPb.tasks.forEach((tk, idx) => {
            tk.no = idx + 1;
            const { m } = findMateriForTask(matchedPb.id, tk, mats);
            if (!m || m.status === "draft") {
              tk.halamanMateri = "";
              tk._materiDeleted = true;
              tk._materiEdited = false;
              return;
            }
            tk._materiDeleted = false;
            if (m.sdSlide) {
              const sd = m.sdSlide;
              tk._materiEdited = true;
              if (!tk.title && (sd.title || m.judul)) tk.title = sd.title || m.judul;
              if (!tk.desc && (sd.desc || m.subjudul)) tk.desc = sd.desc || m.subjudul;
              if (Array.isArray(sd.materi) && sd.materi.length) tk.materi = sd.materi;
              if (Array.isArray(sd.hint) && sd.hint.length) {
                tk.steps = sd.hint;
                tk._slideHint = sd.hint;
              }
              if (Array.isArray(sd.sukses) && sd.sukses.length) tk.sukses = sd.sukses;
              if (sd.emoji) tk._slideEmoji = sd.emoji;
              tk.halamanMateri = "/SD/materi/sd.html?task=" + encodeURIComponent(tk.id);
            } else if (m.html && !isAutoSeedStub(m.html)) {
              tk._materiEdited = true;
              if (!tk.title && m.judul) tk.title = m.judul;
              if (!tk.desc && m.subjudul) tk.desc = m.subjudul;
              tk.halamanMateri = "/shared/materi.html?cid=" + encodeURIComponent(m.id) + "&jid=" + encodeURIComponent(jal.id);
            } else if (m.html && !tk.halamanMateri) {
              const linkMatch = String(m.html).match(/href="([^"]+)"[^>]*>\s*Buka Halaman Materi/i);
              if (linkMatch && linkMatch[1]) {
                tk.halamanMateri = linkMatch[1].replace(/&amp;/g, "&");
              }
            }
          });
        }

        const sdStaticItems = (matchedPb.tasks || []).concat(matchedPb.project ? [matchedPb.project] : []);
        matchedPb.extraMaterials = computeExtraMaterials(matchedPb.id, sdStaticItems, publishedMateri);
        continue;
      }

      // Jalur SD baru dari Admin
      const tNo = Number(jal.tahap) || 1;
      const targetTahap = window.LP.tahap.find((th) => Number(th.no) === tNo) || window.LP.tahap[0];
      if (!targetTahap) continue;
      if (!Array.isArray(targetTahap.pembelajaran)) targetTahap.pembelajaran = [];
      if (targetTahap.pembelajaran.some((pb) => pb.id === jal.id)) continue;

      const tasks = publishedMateri.map((m, idx) => ({
        id: jal.id + "-t" + (idx + 1),
        no: idx + 1,
        type: "external",
        kind: "external",
        label: "Materi & Praktik",
        title: m.judul || ("Materi " + (idx + 1)),
        desc: m.subjudul || "Pelajari materi dan selesaikan langkah praktiknya.",
        materi: [m.judul || "Materi baru"],
        halamanMateri: "/shared/materi.html?cid=" + encodeURIComponent(m.id) + "&jid=" + encodeURIComponent(jal.id),
        steps: Array.isArray(m.langkah) && m.langkah.length ? m.langkah : ["Baca materi sampai selesai", "Praktikkan konsep yang dipelajari"],
        checklist: ["Sudah membaca materi sampai selesai", "Sudah mempraktikkan materinya"],
        poin: 10
      }));

      targetTahap.pembelajaran.push({
        id: jal.id,
        judul: jal.nama || "Jalur Baru",
        desc: jal.ringkas || "Jalur pembelajaran baru dari kurikulum.",
        warna: jal.warna || "#10b981",
        ikon: jal.ikon || "fa-solid fa-book",
        tagline: jal.ringkas || jal.nama || "Belajar hal baru!",
        topik: Array.isArray(jal.tags) && jal.tags.length ? jal.tags : ["Kurikulum Baru"],
        _curriculumJalurId: jal.id,
        _isDynamic: true,
        extraMaterials: [],
        tasks,
        project: {
          id: jal.id + "-proj",
          no: tasks.length + 1,
          type: "project",
          kind: "project",
          label: "Project Akhir",
          title: jal.proyek || ("Project Akhir: " + (jal.nama || "Karyamu")),
          desc: jal.ringkas || "Buat dan kumpulkan karyamu dari pembelajaran ini!",
          jenis: "external",
          aplikasi: "Karya Pilihan",
          steps: ["Siapkan hasil karyamu", "Unggah foto atau tempel link karyamu", "Klik Kumpulkan Project"],
          checklist: ["Karyaku sudah selesai dan siap dikumpulkan"],
          kumpul: ["Unggah foto atau tempel link hasil karyamu"],
          lencana: jal.lencana || ("🏆 Lencana " + (jal.nama || "Kreator")),
          poin: 50
        }
      });
    }
  }

  function applyCurriculum(curriculum) {
    if (!curriculum) return;
    syncSD(curriculum);
    if (window.LP_SMP) syncTrackList("SMP", window.LP_SMP, window.SMP_META, "/tools/TextEditor/index.html", curriculum);
    if (window.LP_SMAK) syncTrackList("SMK", window.LP_SMAK, window.SMAK_META, "/tools/TextEditor/index.html", curriculum);
  }

  window.DCCurriculumSync = {
    syncAll: function (force) {
      if (!force && syncPromise) return syncPromise;
      syncPromise = fetch("/api/curriculum")
        .then((r) => (r.ok ? r.json() : null))
        .then((body) => {
          const cur = body && body.curriculum;
          if (cur) {
            lastPayload = cur;
            applyCurriculum(cur);
          }
          return cur;
        })
        .catch(() => lastPayload);
      return syncPromise;
    },
    apply: applyCurriculum
  };
})();
