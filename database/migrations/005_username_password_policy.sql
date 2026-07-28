BEGIN;

UPDATE aero.accounts
SET username = 'admin01'
WHERE lower(email) = 'admin@aero.local'
  AND (username IS NULL OR lower(username) = 'admin');

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM aero.accounts
    WHERE username IS NULL
       OR username !~ '^[A-Za-z0-9]{6,64}$'
  ) THEN
    RAISE EXCEPTION
      'Every Aero account needs a 6-64 character alphanumeric username before applying migration 005';
  END IF;
END;
$$;

ALTER TABLE aero.accounts
  ALTER COLUMN username SET NOT NULL;

ALTER TABLE aero.accounts
  DROP CONSTRAINT IF EXISTS accounts_username_format_ck;

ALTER TABLE aero.accounts
  ADD CONSTRAINT accounts_username_format_ck
  CHECK (username ~ '^[A-Za-z0-9]{6,64}$');

COMMIT;
