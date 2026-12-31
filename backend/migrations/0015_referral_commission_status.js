"use strict";

// Migrasi status komisi per referral siswa (pending -> paid saat admin menandai komisi dibayar)
module.exports.up = (db) => {
  const cols = db.prepare("PRAGMA table_info(referrals)").all().map((c) => c.name);
  if (!cols.includes("commission_status")) {
    db.exec("ALTER TABLE referrals ADD COLUMN commission_status TEXT NOT NULL DEFAULT 'pending'");
  }
  if (!cols.includes("commission_paid_at")) {
    db.exec("ALTER TABLE referrals ADD COLUMN commission_paid_at DATETIME");
  }
  db.exec(`
    UPDATE referrals
    SET commission_status = 'paid'
    WHERE status = 'converted'
      AND commission_status <> 'paid'
      AND EXISTS (
        SELECT 1 FROM affiliate_withdrawals w
        WHERE w.affiliate_id = referrals.affiliate_id
          AND w.status = 'paid'
          AND w.note = 'Komisi siswa #' || referrals.student_user_id
      );
  `);
};

module.exports.down = (db) => {
  // SQLite versi lama tidak mendukung DROP COLUMN; biarkan kolom tetap ada.
  void db;
};
