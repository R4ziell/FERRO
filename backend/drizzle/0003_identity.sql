CREATE TABLE preservation21 (athlete TEXT PRIMARY KEY REFERENCES athletes(code) ON DELETE CASCADE, rev INTEGER NOT NULL, payload TEXT);
--> statement-breakpoint
CREATE TABLE identities (athlete TEXT PRIMARY KEY REFERENCES athletes(code) ON DELETE CASCADE, mail TEXT UNIQUE, salt TEXT, verifier TEXT, rescue TEXT, principal INTEGER NOT NULL DEFAULT 0, suspended INTEGER NOT NULL DEFAULT 0, seen INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE TABLE tickets (id TEXT PRIMARY KEY, mail TEXT NOT NULL, proof TEXT NOT NULL UNIQUE, pin TEXT NOT NULL, deadline INTEGER NOT NULL, used INTEGER, canceled INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE TABLE logins (secret TEXT PRIMARY KEY, athlete TEXT NOT NULL REFERENCES athletes(code) ON DELETE CASCADE, device TEXT NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE throttle (bucket TEXT PRIMARY KEY, attempts INTEGER NOT NULL, until_ms INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE owner_signal (slot INTEGER PRIMARY KEY CHECK(slot=1), start_day TEXT NOT NULL, alerts TEXT NOT NULL, wait_until INTEGER NOT NULL, tone TEXT NOT NULL, quiet_from INTEGER NOT NULL, quiet_to INTEGER NOT NULL);
