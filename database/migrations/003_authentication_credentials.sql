BEGIN;

CREATE TABLE IF NOT EXISTS aero.account_password_credentials (
  account_id uuid PRIMARY KEY
    REFERENCES aero.accounts(id) ON DELETE CASCADE,
  password_hash text NOT NULL,
  failed_attempts integer NOT NULL DEFAULT 0
    CHECK (failed_attempts >= 0),
  locked_until timestamptz,
  password_changed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS aero.access_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES aero.sessions(id) ON DELETE CASCADE,
  token_hash char(64) NOT NULL UNIQUE
    CHECK (token_hash ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  last_used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS access_tokens_session_idx
  ON aero.access_tokens(session_id);

CREATE INDEX IF NOT EXISTS access_tokens_expiry_idx
  ON aero.access_tokens(expires_at)
  WHERE revoked_at IS NULL;

DROP TRIGGER IF EXISTS account_password_credentials_set_updated_at
  ON aero.account_password_credentials;
CREATE TRIGGER account_password_credentials_set_updated_at
BEFORE UPDATE ON aero.account_password_credentials
FOR EACH ROW EXECUTE FUNCTION aero.set_updated_at();

COMMIT;
