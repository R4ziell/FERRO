CREATE TABLE community_profile (owner TEXT PRIMARY KEY REFERENCES athletes(code) ON DELETE CASCADE, handle TEXT UNIQUE NOT NULL, private INTEGER NOT NULL, bio TEXT NOT NULL, avatar TEXT, banner TEXT, created INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE relations (src TEXT NOT NULL REFERENCES community_profile(owner) ON DELETE CASCADE,dst TEXT NOT NULL REFERENCES community_profile(owner) ON DELETE CASCADE,kind TEXT NOT NULL, created INTEGER NOT NULL, PRIMARY KEY(src,dst,kind));
--> statement-breakpoint
CREATE INDEX rel_in ON relations(dst,kind,created);
--> statement-breakpoint
CREATE TABLE posts (id TEXT PRIMARY KEY,author TEXT NOT NULL REFERENCES community_profile(owner) ON DELETE CASCADE,kind TEXT NOT NULL,caption TEXT NOT NULL,body TEXT NOT NULL,picture TEXT,visibility TEXT NOT NULL,comments INTEGER NOT NULL,created INTEGER NOT NULL,pinned INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE INDEX feed_time ON posts(created DESC,id);
--> statement-breakpoint
CREATE INDEX feed_person ON posts(author,pinned,created DESC);
--> statement-breakpoint
CREATE TABLE interactions (post TEXT REFERENCES posts(id) ON DELETE CASCADE,author TEXT REFERENCES community_profile(owner) ON DELETE CASCADE,kind TEXT NOT NULL,created INTEGER NOT NULL,PRIMARY KEY(post,author,kind));
--> statement-breakpoint
CREATE TABLE replies (id TEXT PRIMARY KEY,post TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,author TEXT NOT NULL REFERENCES community_profile(owner) ON DELETE CASCADE,parent TEXT REFERENCES replies(id) ON DELETE CASCADE,body TEXT NOT NULL,created INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX reply_time ON replies(post,created);
--> statement-breakpoint
CREATE TABLE moderation (id INTEGER PRIMARY KEY,reporter TEXT REFERENCES community_profile(owner) ON DELETE CASCADE,post TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,reply TEXT NOT NULL,reason TEXT NOT NULL,created INTEGER NOT NULL,closed INTEGER DEFAULT 0,UNIQUE(reporter,post,reply));
--> statement-breakpoint
CREATE TABLE events (recipient TEXT REFERENCES athletes(code) ON DELETE CASCADE,actor TEXT REFERENCES athletes(code) ON DELETE CASCADE,kind TEXT NOT NULL,item TEXT NOT NULL,created INTEGER NOT NULL,PRIMARY KEY(recipient,actor,kind,item));
--> statement-breakpoint
CREATE INDEX event_time ON events(recipient,created DESC);
--> statement-breakpoint
CREATE TABLE contests (id TEXT PRIMARY KEY,owner TEXT NOT NULL REFERENCES athletes(code) ON DELETE CASCADE,name TEXT NOT NULL,kind TEXT NOT NULL,goal REAL NOT NULL,start TEXT NOT NULL,finish TEXT NOT NULL,scope TEXT NOT NULL,room TEXT,created INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE entries (contest TEXT REFERENCES contests(id) ON DELETE CASCADE,athlete TEXT REFERENCES athletes(code) ON DELETE CASCADE,progress REAL DEFAULT 0,ranked INTEGER DEFAULT 0,PRIMARY KEY(contest,athlete));
--> statement-breakpoint
CREATE INDEX contest_person ON entries(athlete,contest);
--> statement-breakpoint
CREATE TABLE admin_history (id INTEGER PRIMARY KEY,actor TEXT REFERENCES athletes(code) ON DELETE SET NULL,action TEXT NOT NULL,created INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE settings3 (name TEXT PRIMARY KEY,value TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE app_errors (day TEXT,category TEXT,n INTEGER NOT NULL,PRIMARY KEY(day,category));
