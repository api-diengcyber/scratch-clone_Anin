// Pakai: node scripts/unduh-sb3.js 1440318254 [id lain...]
// Butuh Node 18+ dan: npm install jszip
const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');

const OUT = path.join(__dirname, '..', 'data', 'sb3');

async function ambil(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r;
}

async function unduh(id) {
  const file = path.join(OUT, `${id}.sb3`);
  if (fs.existsSync(file)) return console.log('sudah ada', id);

  const info = await (await ambil(`https://api.scratch.mit.edu/projects/${id}`)).json();
  const res = await ambil(`https://projects.scratch.mit.edu/${id}?token=${info.project_token}`);
  const teks = await res.text();
  const project = JSON.parse(teks);
  if (!project.targets) throw new Error('format lama (bukan sb3), dilewati');

  const zip = new JSZip();
  zip.file('project.json', teks);

  const aset = new Set();
  for (const t of project.targets) {
    for (const a of [...t.costumes, ...t.sounds]) {
      aset.add(a.md5ext || `${a.assetId}.${a.dataFormat}`);
    }
  }
  for (const nama of aset) {
    const r = await ambil(`https://assets.scratch.mit.edu/internalapi/asset/${nama}/get/`);
    zip.file(nama, Buffer.from(await r.arrayBuffer()));
  }

  fs.writeFileSync(file, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
  console.log('OK', id, `(${aset.size} aset)`);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const ids = process.argv.slice(2).filter((x) => /^\d+$/.test(x));
  if (!ids.length) return console.log('Tulis minimal satu ID project.');
  for (const id of ids) {
    try { await unduh(id); } catch (e) { console.log('GAGAL', id, e.message); }
  }
})();
