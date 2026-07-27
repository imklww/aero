BEGIN;

ALTER TABLE aero.accounts
  ADD COLUMN IF NOT EXISTS username text;

CREATE UNIQUE INDEX IF NOT EXISTS accounts_username_lower_uq
  ON aero.accounts (lower(username))
  WHERE username IS NOT NULL;

UPDATE aero.accounts
SET username = 'admin'
WHERE lower(email) = 'admin@aero.local'
  AND username IS NULL;

COMMIT;
