-- =============================================================================
-- shalasahayak.in — Contributor-cum-Reviewer Portal (Cloudflare D1 / SQLite)
-- Migration: schema.sql
-- Run: npx wrangler d1 execute shalasahayak-contributors --remote --file=./schema.sql
-- =============================================================================

PRAGMA foreign_keys = ON;

-- 1. Applicants & Approved Contributors (single role: Contributor-cum-Reviewer)
CREATE TABLE IF NOT EXISTS contributors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contributor_id TEXT NOT NULL UNIQUE,          -- e.g. SS-CNTR-2026-0042
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone_whatsapp TEXT NOT NULL,
  city_state TEXT NOT NULL,
  background TEXT NOT NULL CHECK (
    background IN ('Teacher', 'Principal', 'Developer', 'UI-UX', 'Other')
  ),
  portal_experience TEXT NOT NULL DEFAULT '[]', -- JSON array: ["ShalaDarpan","UDISE+","PEEO","Exam Tools"]
  portfolio_url TEXT DEFAULT '',
  weekly_hours INTEGER NOT NULL DEFAULT 5 CHECK (weekly_hours BETWEEN 1 AND 80),
  proposed_tool_name TEXT NOT NULL,
  proposed_tool_desc TEXT NOT NULL,
  app_downloaded INTEGER NOT NULL DEFAULT 0 CHECK (app_downloaded IN (0, 1)),
  app_download_channel TEXT DEFAULT '' CHECK (
    app_download_channel IN ('', 'PWA', 'APK', 'Web', 'WEB')
  ),
  status TEXT NOT NULL DEFAULT 'APPLIED' CHECK (
    status IN (
      'APPLIED',
      'APP_DOWNLOADED',
      'REVIEW_SUBMITTED',
      'AGREEMENT_SIGNED',
      'APPROVED',
      'REJECTED',
      'SUSPENDED'
    )
  ),
  admin_notes TEXT DEFAULT '',
  telegram_invite_sent INTEGER NOT NULL DEFAULT 0 CHECK (telegram_invite_sent IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  approved_at TEXT DEFAULT NULL
);

CREATE INDEX IF NOT EXISTS idx_contributors_status ON contributors(status);
CREATE INDEX IF NOT EXISTS idx_contributors_email ON contributors(email);
CREATE INDEX IF NOT EXISTS idx_contributors_cid ON contributors(contributor_id);

-- 2. Step 3 Structured Portal Reviews
CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contributor_id TEXT NOT NULL,
  rating_ui INTEGER NOT NULL CHECK (rating_ui BETWEEN 1 AND 5),
  rating_mobile INTEGER NOT NULL CHECK (rating_mobile BETWEEN 1 AND 5),
  rating_speed INTEGER NOT NULL CHECK (rating_speed BETWEEN 1 AND 5),
  rating_accuracy INTEGER NOT NULL CHECK (rating_accuracy BETWEEN 1 AND 5),
  rating_language INTEGER NOT NULL CHECK (rating_language BETWEEN 1 AND 5),
  avg_rating REAL NOT NULL,
  biggest_gap TEXT NOT NULL,
  top_tool_idea TEXT NOT NULL,
  checklist_json TEXT NOT NULL DEFAULT '{}',
  submitted_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (contributor_id) REFERENCES contributors(contributor_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_reviews_cid ON reviews(contributor_id);

-- 3. Step 4 Signed Contributor Agreements & Encrypted Payout Details
CREATE TABLE IF NOT EXISTS agreements_and_payouts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contributor_id TEXT NOT NULL UNIQUE,
  agreement_version TEXT NOT NULL DEFAULT '2026-v1',
  digital_signature TEXT NOT NULL,
  signed_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ip_hash TEXT NOT NULL,                        -- SHA-256 salted hash of client IP
  payout_method TEXT NOT NULL CHECK (payout_method IN ('UPI', 'BANK')),
  upi_id TEXT DEFAULT '',
  account_holder TEXT DEFAULT '',
  bank_name TEXT DEFAULT '',
  account_number_encrypted TEXT DEFAULT '',     -- AES-256-GCM (base64 iv:ciphertext)
  ifsc_code TEXT DEFAULT '',
  verified_by_admin INTEGER NOT NULL DEFAULT 0 CHECK (verified_by_admin IN (0, 1)),
  FOREIGN KEY (contributor_id) REFERENCES contributors(contributor_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_agreements_cid ON agreements_and_payouts(contributor_id);

-- 4. Tool Attribution & Special Mention Credit Badges
CREATE TABLE IF NOT EXISTS tools_attribution (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tool_slug TEXT NOT NULL UNIQUE,
  tool_name TEXT NOT NULL,
  tool_url TEXT NOT NULL,
  contributor_id TEXT NOT NULL,
  share_percent REAL NOT NULL DEFAULT 100 CHECK (share_percent BETWEEN 0 AND 100),
  mention_badge_text TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (contributor_id) REFERENCES contributors(contributor_id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_tools_cid ON tools_attribution(contributor_id);
CREATE INDEX IF NOT EXISTS idx_tools_slug ON tools_attribution(tool_slug);

-- 5. Monthly Traffic & 100% Net Revenue Ledger
CREATE TABLE IF NOT EXISTS revenue_ledger (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contributor_id TEXT NOT NULL,
  tool_slug TEXT NOT NULL,
  month_year TEXT NOT NULL,                     -- e.g. 2026-12
  visits INTEGER NOT NULL DEFAULT 0 CHECK (visits >= 0),
  clicks INTEGER NOT NULL DEFAULT 0 CHECK (clicks >= 0),
  gross_revenue_inr REAL NOT NULL DEFAULT 0 CHECK (gross_revenue_inr >= 0),
  deductions_inr REAL NOT NULL DEFAULT 0 CHECK (deductions_inr >= 0),
  net_revenue_inr REAL NOT NULL DEFAULT 0,      -- auto-calculated: max(0, gross - deductions)
  payout_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (
    payout_status IN ('PENDING', 'LOCKED', 'PAID', 'HOLD')
  ),
  payout_ref_utr TEXT DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (contributor_id, tool_slug, month_year),
  FOREIGN KEY (contributor_id) REFERENCES contributors(contributor_id) ON DELETE RESTRICT,
  FOREIGN KEY (tool_slug) REFERENCES tools_attribution(tool_slug) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_revenue_cid ON revenue_ledger(contributor_id);
CREATE INDEX IF NOT EXISTS idx_revenue_month ON revenue_ledger(month_year);

-- 6. Immutable Admin Audit Trail
CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_action TEXT NOT NULL,
  target_contributor_id TEXT DEFAULT '',
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_audit_target ON admin_audit_logs(target_contributor_id);
CREATE INDEX IF NOT EXISTS idx_audit_created ON admin_audit_logs(created_at);
