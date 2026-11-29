CREATE TABLE IF NOT EXISTS shouts (
 id TEXT PRIMARY KEY, team TEXT NOT NULL CHECK(team IN ('uppies','doonies','neutral')),
 nickname TEXT NOT NULL, audio TEXT NOT NULL, mime TEXT NOT NULL, ext TEXT NOT NULL,
 version TEXT NOT NULL, state TEXT NOT NULL CHECK(state IN ('pending','approved','rejected')),
 created TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS shouts_state_created ON shouts(state,created);
