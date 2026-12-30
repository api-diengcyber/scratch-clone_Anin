"use strict";

// Migrasi Cabang (cabang_kka) & sinkronisasi kolom Afiliasi sesuai API-UNTUK-BACKEND.md
module.exports.up = (db) => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS cabang_kka (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nama_cabang TEXT NOT NULL,
      penanggung_jawab TEXT NOT NULL,
      alamat TEXT NOT NULL,
      kecamatan TEXT NOT NULL,
      kota TEXT NOT NULL,
      provinsi TEXT NOT NULL,
      no_wa TEXT NOT NULL,
      email TEXT NOT NULL,
      foto TEXT NOT NULL DEFAULT '',
      setuju_pernyataan INTEGER NOT NULL DEFAULT 1,
      tampil_beranda INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_cabang_kka_status ON cabang_kka(status, tampil_beranda, id);
  `);

  const affCols = db.prepare("PRAGMA table_info(affiliates)").all().map((c) => c.name);
  if (!affCols.includes("kategori")) db.exec("ALTER TABLE affiliates ADD COLUMN kategori TEXT NOT NULL DEFAULT 'Umum'");
  if (!affCols.includes("kota")) db.exec("ALTER TABLE affiliates ADD COLUMN kota TEXT NOT NULL DEFAULT ''");
  if (!affCols.includes("rekening")) db.exec("ALTER TABLE affiliates ADD COLUMN rekening TEXT NOT NULL DEFAULT ''");
  if (!affCols.includes("approval_status")) db.exec("ALTER TABLE affiliates ADD COLUMN approval_status TEXT NOT NULL DEFAULT 'approved'");
  if (!affCols.includes("reject_reason")) db.exec("ALTER TABLE affiliates ADD COLUMN reject_reason TEXT NOT NULL DEFAULT ''");
  if (!affCols.includes("profile_completed")) db.exec("ALTER TABLE affiliates ADD COLUMN profile_completed INTEGER NOT NULL DEFAULT 0");
  if (!affCols.includes("total_klik")) db.exec("ALTER TABLE affiliates ADD COLUMN total_klik INTEGER NOT NULL DEFAULT 0");

  db.exec(`
    UPDATE affiliates
    SET profile_completed = 1
    WHERE profile_completed = 0
      AND (bank_account <> '' OR rekening <> '');
  `);
};

module.exports.down = (db) => {
  db.exec("DROP INDEX IF EXISTS idx_cabang_kka_status");
  db.exec("DROP TABLE IF EXISTS cabang_kka");
};
