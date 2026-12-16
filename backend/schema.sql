CREATE TABLE challenges (
  id             INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title          TEXT NOT NULL,
  description    TEXT NOT NULL,
  start_date     DATE NOT NULL,
  duration_days  INTEGER NOT NULL CHECK (duration_days > 0),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);


INSERT INTO challenges (title, description, start_date, duration_days) VALUES ('Backend learning', '1 hour learning', '2026-11-24', 10) RETURNING *;

INSERT INTO challenges (title, description, start_date, duration_days) VALUES ('Wake up 8 am', 'wake up early', '2026-11-24', 0) RETURNING *;

UPDATE challenges SET description = '1 hour full focus' WHERE id = 1 RETURNING *;

DELETE FROM challenges WHERE id = 2 RETURNING *;