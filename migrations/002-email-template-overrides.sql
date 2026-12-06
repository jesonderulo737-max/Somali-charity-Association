CREATE TABLE email_template_overrides (
  kind TEXT NOT NULL,
  language TEXT NOT NULL CHECK (language IN ('en','so')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (kind, language)
);
