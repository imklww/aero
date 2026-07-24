BEGIN;

CREATE SCHEMA IF NOT EXISTS aero;

CREATE OR REPLACE FUNCTION aero.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TABLE IF NOT EXISTS aero.accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  display_name text,
  identity_subject text UNIQUE,
  status text NOT NULL DEFAULT 'invited'
    CHECK (status IN ('invited', 'active', 'suspended', 'revoked')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS accounts_email_lower_uq
  ON aero.accounts (lower(email));

CREATE TABLE IF NOT EXISTS aero.account_roles (
  account_id uuid NOT NULL REFERENCES aero.accounts(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('owner', 'admin', 'operator', 'viewer')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (account_id, role)
);

CREATE TABLE IF NOT EXISTS aero.content_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'active', 'retired')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS aero.assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id uuid NOT NULL
    REFERENCES aero.content_packages(id) ON DELETE RESTRICT,
  logical_key text NOT NULL UNIQUE,
  name text NOT NULL,
  license text,
  protected boolean NOT NULL DEFAULT true,
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'active', 'retired')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS assets_package_idx
  ON aero.assets(package_id);

CREATE TABLE IF NOT EXISTS aero.asset_blobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  data bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS aero.asset_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id uuid NOT NULL REFERENCES aero.assets(id) ON DELETE CASCADE,
  version integer NOT NULL CHECK (version > 0),
  blob_id uuid NOT NULL UNIQUE
    REFERENCES aero.asset_blobs(id) ON DELETE RESTRICT,
  mime_type text NOT NULL,
  sha256 char(64) NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  byte_size bigint NOT NULL CHECK (byte_size >= 0),
  is_current boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (asset_id, version)
);

CREATE UNIQUE INDEX IF NOT EXISTS asset_versions_one_current_uq
  ON aero.asset_versions(asset_id)
  WHERE is_current;

CREATE TABLE IF NOT EXISTS aero.account_package_entitlements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id uuid NOT NULL REFERENCES aero.accounts(id) ON DELETE CASCADE,
  package_id uuid NOT NULL
    REFERENCES aero.content_packages(id) ON DELETE CASCADE,
  starts_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (expires_at IS NULL OR expires_at > starts_at),
  UNIQUE (account_id, package_id)
);

CREATE INDEX IF NOT EXISTS entitlements_account_idx
  ON aero.account_package_entitlements(account_id);

CREATE TABLE IF NOT EXISTS aero.sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id uuid NOT NULL REFERENCES aero.accounts(id) ON DELETE CASCADE,
  refresh_token_hash char(64) NOT NULL UNIQUE
    CHECK (refresh_token_hash ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  last_used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS sessions_account_idx
  ON aero.sessions(account_id);

CREATE TABLE IF NOT EXISTS aero.audit_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  account_id uuid REFERENCES aero.accounts(id) ON DELETE SET NULL,
  session_id uuid REFERENCES aero.sessions(id) ON DELETE SET NULL,
  asset_id uuid REFERENCES aero.assets(id) ON DELETE SET NULL,
  action text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS audit_events_account_time_idx
  ON aero.audit_events(account_id, created_at DESC);

CREATE INDEX IF NOT EXISTS audit_events_asset_time_idx
  ON aero.audit_events(asset_id, created_at DESC);

DROP TRIGGER IF EXISTS accounts_set_updated_at ON aero.accounts;
CREATE TRIGGER accounts_set_updated_at
BEFORE UPDATE ON aero.accounts
FOR EACH ROW EXECUTE FUNCTION aero.set_updated_at();

DROP TRIGGER IF EXISTS content_packages_set_updated_at
  ON aero.content_packages;
CREATE TRIGGER content_packages_set_updated_at
BEFORE UPDATE ON aero.content_packages
FOR EACH ROW EXECUTE FUNCTION aero.set_updated_at();

DROP TRIGGER IF EXISTS assets_set_updated_at ON aero.assets;
CREATE TRIGGER assets_set_updated_at
BEFORE UPDATE ON aero.assets
FOR EACH ROW EXECUTE FUNCTION aero.set_updated_at();

COMMIT;
