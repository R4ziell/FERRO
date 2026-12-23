CREATE TABLE contest_choices (
 contest TEXT NOT NULL, athlete TEXT NOT NULL, preference TEXT NOT NULL,
 PRIMARY KEY(contest,athlete),
 FOREIGN KEY(contest,athlete) REFERENCES entries(contest,athlete) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE INDEX contest_feed ON contests(created DESC,id DESC);
--> statement-breakpoint
CREATE INDEX team_members ON members(athlete,invite);
--> statement-breakpoint
CREATE INDEX activity_by_author ON interactions(author,kind,post);
--> statement-breakpoint
CREATE INDEX moderation_open ON moderation(closed,created);
--> statement-breakpoint
CREATE INDEX reply_thread ON replies(post,created,id);
--> statement-breakpoint
CREATE TABLE small_pictures (post TEXT PRIMARY KEY REFERENCES posts(id) ON DELETE CASCADE, thumbnail TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE club_flags (id INTEGER PRIMARY KEY, reporter TEXT NOT NULL REFERENCES community_profile(owner) ON DELETE CASCADE, category TEXT NOT NULL, subject TEXT NOT NULL, reason TEXT NOT NULL, created INTEGER NOT NULL, closed INTEGER NOT NULL DEFAULT 0, UNIQUE(reporter,category,subject));
