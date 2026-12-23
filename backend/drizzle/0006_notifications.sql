CREATE TABLE push_devices (
  athlete TEXT NOT NULL,
  device TEXT NOT NULL,
  endpoint TEXT NOT NULL UNIQUE,
  keys_json TEXT NOT NULL,
  zone TEXT NOT NULL,
  prefs TEXT NOT NULL,
  independent INTEGER NOT NULL,
  deadline INTEGER NOT NULL,
  proof TEXT UNIQUE,
  tested INTEGER NOT NULL,
  verified INTEGER NOT NULL DEFAULT 0,
  last_sent INTEGER NOT NULL DEFAULT 0,
  last_fail INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (athlete, device),
  FOREIGN KEY (athlete,device) REFERENCES installs(athlete,device) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE INDEX push_deadline ON push_devices(deadline);
--> statement-breakpoint
CREATE INDEX events_actor_time ON events(actor,created);
--> statement-breakpoint
CREATE INDEX replies_cursor ON replies(post,created DESC,id DESC);
--> statement-breakpoint
CREATE INDEX flags_queue ON club_flags(closed,created);
--> statement-breakpoint
CREATE INDEX links_incoming ON links(dst,src);
