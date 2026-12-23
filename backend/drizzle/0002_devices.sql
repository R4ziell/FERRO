CREATE TABLE installs (
  athlete TEXT NOT NULL REFERENCES athletes(code) ON DELETE CASCADE,
  device TEXT NOT NULL,
  label TEXT NOT NULL,
  touched INTEGER NOT NULL,
  revoked INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(athlete,device)
);
--> statement-breakpoint
CREATE TABLE snapshots (
  athlete TEXT NOT NULL REFERENCES athletes(code) ON DELETE CASCADE,
  id TEXT NOT NULL,
  stamp TEXT NOT NULL,
  picture TEXT NOT NULL,
  PRIMARY KEY(athlete,id)
);
--> statement-breakpoint
CREATE TABLE consent_log (
  athlete TEXT PRIMARY KEY REFERENCES athletes(code) ON DELETE CASCADE,
  accepted INTEGER NOT NULL,
  edition TEXT NOT NULL
);
