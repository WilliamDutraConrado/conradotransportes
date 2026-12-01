BEGIN;

CREATE TABLE IF NOT EXISTS app.issue_treatments (
    event_id text PRIMARY KEY REFERENCES app.delivery_events(id) ON DELETE CASCADE,
    state text NOT NULL CHECK (state IN ('pending', 'in_progress', 'completed')),
    note text NOT NULL DEFAULT '' CHECK (char_length(note) <= 1000),
    updated_at timestamptz NOT NULL DEFAULT now(),
    updated_by text NOT NULL
);

ALTER TABLE app.issue_treatments ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON app.issue_treatments FROM anon, authenticated;

CREATE INDEX IF NOT EXISTS issue_treatments_by_state
    ON app.issue_treatments(state, updated_at DESC);

COMMIT;
