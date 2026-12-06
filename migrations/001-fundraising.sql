CREATE TABLE staff (
  user_id TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner','administrator','finance','content_manager','viewer')),
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1)),
  created_at INTEGER NOT NULL
);

CREATE TABLE audit_log (
  id TEXT PRIMARY KEY,
  actor_id TEXT REFERENCES "user"(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT,
  detail TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL
);
CREATE INDEX audit_time ON audit_log(created_at DESC);

CREATE TABLE request_limits (
  scope TEXT NOT NULL,
  subject TEXT NOT NULL,
  bucket INTEGER NOT NULL,
  hits INTEGER NOT NULL CHECK (hits > 0),
  PRIMARY KEY (scope, subject, bucket)
);
CREATE INDEX request_limits_cleanup ON request_limits(bucket);

CREATE TABLE donors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT COLLATE NOCASE UNIQUE,
  phone TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE subscribers (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  language TEXT NOT NULL CHECK (language IN ('en','so')),
  status TEXT NOT NULL CHECK (status IN ('pending','confirmed','unsubscribed','suppressed')),
  confirmed_at INTEGER,
  updated_at INTEGER NOT NULL
);
CREATE INDEX subscribers_segment ON subscribers(status, language);

CREATE TABLE subscription_preferences (
  subscriber_id TEXT NOT NULL REFERENCES subscribers(id) ON DELETE CASCADE,
  topic TEXT NOT NULL CHECK (topic IN ('monthly','sponsorship','emergency','impact','ramadan','eid','news')),
  PRIMARY KEY (subscriber_id, topic)
);
CREATE INDEX preferences_topic ON subscription_preferences(topic, subscriber_id);

CREATE TABLE consent_events (
  id TEXT PRIMARY KEY,
  subscriber_id TEXT NOT NULL REFERENCES subscribers(id) ON DELETE CASCADE,
  event TEXT NOT NULL CHECK (event IN ('requested','confirmed','preferences','unsubscribed','suppressed')),
  language TEXT NOT NULL CHECK (language IN ('en','so')),
  topics TEXT NOT NULL CHECK (json_valid(topics)),
  form_version TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX consent_history ON consent_events(subscriber_id, created_at DESC);

CREATE TABLE confirmation_requests (
  id TEXT PRIMARY KEY,
  subscriber_id TEXT NOT NULL REFERENCES subscribers(id) ON DELETE CASCADE,
  language TEXT NOT NULL CHECK (language IN ('en','so')),
  topics TEXT NOT NULL CHECK (json_valid(topics)),
  expires_at INTEGER NOT NULL,
  used_at INTEGER
);
CREATE INDEX confirmation_subscriber ON confirmation_requests(subscriber_id, expires_at);

CREATE TABLE email_suppression (
  email TEXT PRIMARY KEY COLLATE NOCASE,
  reason TEXT NOT NULL CHECK (reason IN ('unsubscribed','hard_bounce','complaint','blocked')),
  created_at INTEGER NOT NULL
);

CREATE TABLE campaigns (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  topic TEXT NOT NULL CHECK (topic IN ('monthly','sponsorship','emergency','impact','ramadan','eid','news')),
  language TEXT NOT NULL CHECK (language IN ('en','so')),
  template TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','approved','queued','complete','cancelled')),
  created_by TEXT REFERENCES "user"(id) ON DELETE SET NULL,
  approved_by TEXT REFERENCES "user"(id) ON DELETE SET NULL,
  scheduled_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX campaigns_schedule ON campaigns(status, scheduled_at);

CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_so TEXT NOT NULL,
  body_en TEXT NOT NULL,
  body_so TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  updated_at INTEGER NOT NULL
);

CREATE TABLE news_articles (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_so TEXT NOT NULL,
  body_en TEXT NOT NULL,
  body_so TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  updated_at INTEGER NOT NULL
);

CREATE TABLE media (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL CHECK (kind IN ('photo','video')),
  alt_en TEXT NOT NULL,
  alt_so TEXT NOT NULL,
  project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value_en TEXT NOT NULL,
  value_so TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE donations (
  id TEXT PRIMARY KEY,
  donor_id TEXT REFERENCES donors(id) ON DELETE RESTRICT,
  project_id TEXT REFERENCES projects(id) ON DELETE RESTRICT,
  amount_minor INTEGER NOT NULL CHECK (amount_minor BETWEEN 1 AND 100000000),
  currency TEXT NOT NULL CHECK (currency IN ('USD','KES','SOS')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','verified','rejected','refunded')),
  note TEXT,
  language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en','so')),
  verified_at INTEGER,
  verified_by TEXT REFERENCES "user"(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX donations_status_time ON donations(status, created_at DESC);
CREATE INDEX donations_donor ON donations(donor_id);

CREATE TABLE payment_transactions (
  id TEXT PRIMARY KEY,
  donation_id TEXT NOT NULL REFERENCES donations(id) ON DELETE RESTRICT,
  method TEXT NOT NULL CHECK (method IN ('evc','mpesa','zaad','sahal','edahab','salaam','cash','card')),
  external_reference TEXT NOT NULL,
  amount_minor INTEGER NOT NULL CHECK (amount_minor > 0),
  currency TEXT NOT NULL CHECK (currency IN ('USD','KES','SOS')),
  recorded_at INTEGER NOT NULL,
  UNIQUE (method, external_reference)
);
CREATE INDEX transactions_donation ON payment_transactions(donation_id);

CREATE TABLE giving_commitments (
  id TEXT PRIMARY KEY,
  donor_id TEXT NOT NULL REFERENCES donors(id) ON DELETE RESTRICT,
  amount_minor INTEGER NOT NULL CHECK (amount_minor BETWEEN 1 AND 100000000),
  currency TEXT NOT NULL CHECK (currency IN ('USD','KES','SOS')),
  day_of_month INTEGER NOT NULL CHECK (day_of_month BETWEEN 1 AND 31),
  status TEXT NOT NULL CHECK (status IN ('active','paused','ended')),
  created_at INTEGER NOT NULL
);
CREATE INDEX commitments_donor ON giving_commitments(donor_id);

CREATE TABLE sponsorship_packages (
  id TEXT PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_so TEXT NOT NULL,
  amount_minor INTEGER NOT NULL CHECK (amount_minor BETWEEN 1 AND 100000000),
  active INTEGER NOT NULL CHECK (active IN (0,1))
);

CREATE TABLE sponsorships (
  id TEXT PRIMARY KEY,
  donor_id TEXT NOT NULL REFERENCES donors(id) ON DELETE RESTRICT,
  package_id TEXT NOT NULL REFERENCES sponsorship_packages(id) ON DELETE RESTRICT,
  amount_minor INTEGER NOT NULL CHECK (amount_minor BETWEEN 1 AND 100000000),
  day_of_month INTEGER NOT NULL CHECK (day_of_month BETWEEN 1 AND 31),
  status TEXT NOT NULL CHECK (status IN ('active','paused','ended')),
  reminder_consent INTEGER NOT NULL DEFAULT 0 CHECK (reminder_consent IN (0,1)),
  language TEXT NOT NULL CHECK (language IN ('en','so')),
  created_at INTEGER NOT NULL
);
CREATE INDEX sponsors_schedule ON sponsorships(status, day_of_month);

CREATE TABLE sponsorship_payments (
  sponsorship_id TEXT NOT NULL REFERENCES sponsorships(id) ON DELETE RESTRICT,
  donation_id TEXT NOT NULL UNIQUE REFERENCES donations(id) ON DELETE RESTRICT,
  period TEXT NOT NULL,
  PRIMARY KEY (sponsorship_id, donation_id)
);

CREATE TABLE financial_reports (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  period_start TEXT NOT NULL,
  period_end TEXT NOT NULL CHECK (period_end >= period_start),
  generated_by TEXT REFERENCES "user"(id) ON DELETE SET NULL,
  snapshot TEXT NOT NULL CHECK (json_valid(snapshot)),
  created_at INTEGER NOT NULL
);

CREATE TABLE email_jobs (
  id TEXT PRIMARY KEY,
  dedupe_key TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('transactional','marketing','sync')),
  priority INTEGER NOT NULL,
  recipient TEXT NOT NULL COLLATE NOCASE,
  subscriber_id TEXT REFERENCES subscribers(id) ON DELETE SET NULL,
  campaign_id TEXT REFERENCES campaigns(id) ON DELETE SET NULL,
  language TEXT NOT NULL CHECK (language IN ('en','so')),
  payload TEXT NOT NULL CHECK (json_valid(payload)),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sending','sent','failed','suppressed','uncertain')),
  attempts INTEGER NOT NULL DEFAULT 0,
  scheduled_at INTEGER NOT NULL,
  lease_until INTEGER,
  lease_id TEXT,
  provider_id TEXT UNIQUE,
  failure_code TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX email_jobs_ready ON email_jobs(status, priority, scheduled_at);
CREATE INDEX email_jobs_recipient ON email_jobs(recipient, created_at DESC);

CREATE TABLE daily_email_usage (
  day TEXT PRIMARY KEY,
  reserved INTEGER NOT NULL CHECK (reserved >= 0)
);

CREATE TABLE email_events (
  id TEXT PRIMARY KEY,
  job_id TEXT REFERENCES email_jobs(id) ON DELETE SET NULL,
  email TEXT COLLATE NOCASE,
  event TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX email_events_time ON email_events(created_at DESC);

CREATE TABLE reminders (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('monthly','sponsorship')),
  recipient_id TEXT NOT NULL,
  period TEXT NOT NULL,
  job_id TEXT NOT NULL REFERENCES email_jobs(id),
  created_at INTEGER NOT NULL,
  UNIQUE(kind, recipient_id, period)
);

CREATE TABLE hosted_checkout (
  id TEXT PRIMARY KEY,
  donation_id TEXT NOT NULL UNIQUE REFERENCES donations(id),
  provider TEXT NOT NULL,
  provider_order TEXT UNIQUE,
  currency TEXT NOT NULL,
  amount_minor INTEGER NOT NULL CHECK (amount_minor > 0),
  status TEXT NOT NULL CHECK (status IN ('pending','verified','expired')),
  created_at INTEGER NOT NULL
);
CREATE TABLE gateway_events (
  provider TEXT NOT NULL,
  event_id TEXT NOT NULL,
  received_at INTEGER NOT NULL,
  PRIMARY KEY (provider, event_id)
);

INSERT INTO sponsorship_packages VALUES
 ('full','Full sponsorship','Kafaala-qaadka guud',7500,1),
 ('education','Education sponsorship','Kafaala-qaadka waxbarashada',2500,1);
