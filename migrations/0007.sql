CREATE TABLE editions(month TEXT PRIMARY KEY, doc TEXT NOT NULL, approved INTEGER DEFAULT 0, verdict TEXT, revision TEXT NOT NULL);
CREATE TABLE repairs(original TEXT PRIMARY KEY, correction TEXT, started INTEGER NOT NULL);
CREATE INDEX runs_by_finish ON runs(finished) WHERE finished IS NOT NULL;
