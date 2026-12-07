CREATE TABLE sadaqah_email_reminders (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  language TEXT NOT NULL CHECK (language IN ('en','so','ar')),
  schedule TEXT NOT NULL CHECK (schedule IN ('daily','weekly','friday','monthly','monday-thursday')),
  start_date TEXT NOT NULL,
  next_date TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending','active','stopped'))
);
CREATE UNIQUE INDEX sadaqah_email_active ON sadaqah_email_reminders(email) WHERE status='active';
CREATE INDEX sadaqah_email_due ON sadaqah_email_reminders(status,next_date);
