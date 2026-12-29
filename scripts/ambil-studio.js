const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const STUDIO_IDS = [52120563, 52193873, 52208325, 52228406, 52195717];
const OUTPUT_STUDIOS = path.join(__dirname, "..", "users", "data", "studios.json");
const OUTPUT_PROJECTS = path.join(__dirname, "..", "users", "data", "projects.json");
const OUTPUT_SB3_DIR = path.join(__dirname, "..", "users", "data", "sb3");
const PAGE_SIZE = 40;
const DELAY_MS = 200;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  const res = await fetch(url, { headers: { "User-Agent": "ruangkka-ambil-studio" } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} - ${url}`);
  return res.json();
}

async function getBuffer(url) {
  const res = await fetch(url, { headers: { "User-Agent": "ruangkka-ambil-studio" } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} - ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

async function unduhSb3(pid, token) {
  const sb3Path = path.join(OUTPUT_SB3_DIR, `${pid}.sb3`);
  if (fs.existsSync(sb3Path)) return;

  const projectJson = await getJson(`https://projects.scratch.mit.edu/${pid}?token=${encodeURIComponent(token)}`);
  const tmpDir = path.join(OUTPUT_SB3_DIR, `_tmp_${pid}`);
  fs.mkdirSync(tmpDir, { recursive: true });
  fs.writeFileSync(path.join(tmpDir, "project.json"), JSON.stringify(projectJson), "utf8");

  const assets = new Set();
  for (const target of projectJson.targets || []) {
    for (const c of target.costumes || []) {
      if (c.md5ext) assets.add(c.md5ext);
    }
    for (const s of target.sounds || []) {
      if (s.md5ext) assets.add(s.md5ext);
    }
  }

  for (const md5ext of assets) {
    const buf = await getBuffer(`https://assets.internalapi.scratch.mit.edu/internalapi/asset/${md5ext}/get/`);
    fs.writeFileSync(path.join(tmpDir, md5ext), buf);
  }

  const zipTmp = path.join(OUTPUT_SB3_DIR, `${pid}.zip`);
  execFileSync("powershell", [
    "-NoProfile",
    "-Command",
    `Compress-Archive -Path '${tmpDir}\\*' -DestinationPath '${zipTmp}' -Force`,
  ]);
  fs.renameSync(zipTmp, sb3Path);
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

async function ambilProjectStudio(id) {
  const semua = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const batch = await getJson(
      `https://api.scratch.mit.edu/studios/${id}/projects?limit=${PAGE_SIZE}&offset=${offset}`
    );
    semua.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }
  return semua.map((p) => ({
    id: String(p.id),
    title: p.title || "",
    creator: p.username || (p.author && p.author.username) || (p.actor && p.actor.username) || "",
    avatar:
      (p.avatar && (p.avatar["90x90"] || p.avatar["50x50"])) ||
      (p.author && p.author.profile && p.author.profile.images && p.author.profile.images["90x90"]) ||
      "",
    thumbnail: `https://cdn2.scratch.mit.edu/get_image/project/${p.id}_480x360.png`,
  }));
}

async function main() {
  const studios = {};
  const projectsMap = {};

  for (const id of STUDIO_IDS) {
    const info = await getJson(`https://api.scratch.mit.edu/studios/${id}`);
    const projects = await ambilProjectStudio(id);
    studios[id] = {
      id: String(id),
      title: info.title || "",
      description: info.description || "",
      banner: `https://cdn2.scratch.mit.edu/get_image/gallery/${id}_540x200.png`,
      stats: info.stats || {},
      projects,
    };
    console.log(`Studio ${id}: ${info.title} (${projects.length} project)`);
  }

  fs.mkdirSync(path.dirname(OUTPUT_STUDIOS), { recursive: true });
  fs.writeFileSync(OUTPUT_STUDIOS, JSON.stringify(studios, null, 2), "utf8");

  fs.mkdirSync(OUTPUT_SB3_DIR, { recursive: true });
  const uniqueIds = [...new Set(Object.values(studios).flatMap((s) => s.projects.map((p) => p.id)))];
  for (const pid of uniqueIds) {
    try {
      const detail = await getJson(`https://api.scratch.mit.edu/projects/${pid}`);
      projectsMap[pid] = {
        id: String(detail.id),
        title: detail.title || "",
        instructions: detail.instructions || "",
        description: detail.description || "",
        author: {
          username: (detail.author && detail.author.username) || "",
          avatar:
            (detail.author &&
              detail.author.profile &&
              detail.author.profile.images &&
              detail.author.profile.images["90x90"]) ||
            "",
        },
        stats: detail.stats || {},
        history: {
          shared: (detail.history && detail.history.shared) || "",
        },
      };
      if (detail.project_token) {
        await unduhSb3(pid, detail.project_token);
      }
    } catch (err) {
      console.error(`Gagal project ${pid}:`, err.message);
    }
    await sleep(DELAY_MS);
  }

  fs.writeFileSync(OUTPUT_PROJECTS, JSON.stringify(projectsMap, null, 2), "utf8");
  console.log(`Tersimpan: ${OUTPUT_STUDIOS} & ${OUTPUT_PROJECTS} (${Object.keys(projectsMap).length} project)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
