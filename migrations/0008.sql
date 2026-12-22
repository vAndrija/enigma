CREATE TABLE game_reports(
 id TEXT PRIMARY KEY, player TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
 mode TEXT NOT NULL,day TEXT NOT NULL,issue TEXT NOT NULL,note TEXT NOT NULL,
 created INTEGER NOT NULL,resolved INTEGER NOT NULL DEFAULT 0, UNIQUE(player,mode,day)
);
CREATE INDEX game_reports_queue ON game_reports(resolved,created DESC);
