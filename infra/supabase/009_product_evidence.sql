ALTER TABLE app.evidence ADD COLUMN IF NOT EXISTS item_index integer;
ALTER TABLE app.delivery_events ALTER COLUMN affected_item TYPE text;
