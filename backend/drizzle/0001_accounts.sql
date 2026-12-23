CREATE TABLE athletes (owner TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, rev INTEGER DEFAULT 0, payload TEXT, tier TEXT DEFAULT 'free');
--> statement-breakpoint
CREATE TABLE links (src TEXT NOT NULL, dst TEXT NOT NULL, card TEXT, PRIMARY KEY(src,dst));
--> statement-breakpoint
CREATE TABLE circles (invite TEXT PRIMARY KEY, captain TEXT NOT NULL, title TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE members (invite TEXT NOT NULL REFERENCES circles(invite) ON DELETE CASCADE, athlete TEXT NOT NULL, alias TEXT NOT NULL, summary TEXT, PRIMARY KEY(invite,athlete));
