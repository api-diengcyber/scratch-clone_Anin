"use strict";

// Migrasi sistem Affiliator & Referral:
// - affiliates: akun affiliator terpisah dari akun siswa (siswa tidak bisa jadi affiliator).
// - affiliate_sessions: sesi login affiliator.
// - referrals: tracker hubungan affiliator <-> siswa (registered -> converted saat bayar).
// - affiliate_withdrawals: pengajuan pencairan komisi (minimal 2 siswa converted / Rp 100.000).
module.exports.up = (db) => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS affiliates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      full_name TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      referral_code TEXT NOT NULL UNIQUE,
      bank_name TEXT NOT NULL DEFAULT '',
      bank_account TEXT NOT NULL DEFAULT '',
      bank_holder TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS affiliate_sessions (
      token_hash TEXT PRIMARY KEY,
      affiliate_id INTEGER NOT NULL,
      expires_at DATETIME NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(affiliate_id) REFERENCES affiliates(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS referrals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      affiliate_id INTEGER NOT NULL,
      student_user_id INTEGER NOT NULL UNIQUE,
      referral_code TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'registered' CHECK (status IN ('registered', 'converted', 'rejected')),
      commission_amount INTEGER NOT NULL DEFAULT 50000 CHECK (commission_amount >= 0),
      subscription_payment_id INTEGER,
      converted_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(affiliate_id) REFERENCES affiliates(id) ON DELETE CASCADE,
      FOREIGN KEY(student_user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(subscription_payment_id) REFERENCES subscription_payments(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS affiliate_withdrawals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      affiliate_id INTEGER NOT NULL,
      amount INTEGER NOT NULL CHECK (amount > 0),
      bank_name TEXT NOT NULL,
      bank_account TEXT NOT NULL,
      bank_holder TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'rejected')),
      note TEXT NOT NULL DEFAULT '',
      processed_by INTEGER,
      processed_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(affiliate_id) REFERENCES affiliates(id) ON DELETE CASCADE,
      FOREIGN KEY(processed_by) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_affiliate_sessions_affiliate
      ON affiliate_sessions(affiliate_id, expires_at);
    CREATE INDEX IF NOT EXISTS idx_referrals_affiliate_status
      ON referrals(affiliate_id, status, id);
    CREATE INDEX IF NOT EXISTS idx_affiliate_withdrawals_affiliate_status
      ON affiliate_withdrawals(affiliate_id, status, id);
  `);
};

module.exports.down = (db) => {
  db.exec(`
    DROP INDEX IF EXISTS idx_affiliate_withdrawals_affiliate_status;
    DROP INDEX IF EXISTS idx_referrals_affiliate_status;
    DROP INDEX IF EXISTS idx_affiliate_sessions_affiliate;
    DROP TABLE IF EXISTS affiliate_withdrawals;
    DROP TABLE IF EXISTS referrals;
    DROP TABLE IF EXISTS affiliate_sessions;
    DROP TABLE IF EXISTS affiliates;
  `);
};
