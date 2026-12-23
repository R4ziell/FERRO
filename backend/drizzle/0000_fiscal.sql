CREATE TABLE fiscal_alerts (
  owner_id TEXT PRIMARY KEY NOT NULL,
  device TEXT NOT NULL,
  start_day TEXT NOT NULL,
  alerts TEXT NOT NULL,
  tone TEXT NOT NULL,
  wait_until INTEGER NOT NULL DEFAULT 0
);
