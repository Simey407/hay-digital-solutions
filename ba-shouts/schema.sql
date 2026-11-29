CREATE TABLE IF NOT EXISTS shouts (
 id TEXT PRIMARY KEY, team TEXT NOT NULL CHECK(team IN ('uppies','doonies','neutral')),
 nickname TEXT NOT NULL, audio TEXT NOT NULL, mime TEXT NOT NULL, ext TEXT NOT NULL,
 version TEXT NOT NULL, state TEXT NOT NULL CHECK(state IN ('pending','approved','rejected')),
 created TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS shouts_state_created ON shouts(state,created);
CREATE TABLE IF NOT EXISTS campaign (
 id INTEGER PRIMARY KEY CHECK(id=1), open INTEGER NOT NULL CHECK(open IN (0,1))
);
INSERT OR IGNORE INTO campaign(id,open) VALUES (1,0);
CREATE TABLE IF NOT EXISTS shout_rate (
 bucket TEXT PRIMARY KEY, day TEXT NOT NULL, count INTEGER NOT NULL
);
