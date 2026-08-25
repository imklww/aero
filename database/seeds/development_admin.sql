BEGIN;

INSERT INTO aero.accounts (
  username,
  email,
  display_name,
  identity_subject,
  status
)
VALUES (
  'admin01',
  'admin@aero.local',
  'Aero Administrator',
  'development:admin@aero.local',
  'active'
)
ON CONFLICT (lower(email)) DO UPDATE
SET
  username = EXCLUDED.username,
  display_name = EXCLUDED.display_name,
  identity_subject = EXCLUDED.identity_subject,
  status = EXCLUDED.status;

INSERT INTO aero.account_roles (account_id, role)
SELECT id, role
FROM aero.accounts
CROSS JOIN (VALUES ('owner'), ('admin')) AS desired_roles(role)
WHERE lower(email) = 'admin@aero.local'
ON CONFLICT (account_id, role) DO NOTHING;

INSERT INTO aero.accounts (
  username,
  email,
  display_name,
  identity_subject,
  status
)
VALUES (
  'student01',
  'student@aero.local',
  'Aero Student',
  'development:student@aero.local',
  'active'
)
ON CONFLICT (lower(email)) DO UPDATE
SET
  username = EXCLUDED.username,
  display_name = EXCLUDED.display_name,
  identity_subject = EXCLUDED.identity_subject,
  status = EXCLUDED.status;

DELETE FROM aero.account_roles
WHERE account_id = (
  SELECT id FROM aero.accounts WHERE lower(email) = 'student@aero.local'
)
  AND role IN ('owner', 'admin', 'operator');

INSERT INTO aero.account_roles (account_id, role)
SELECT id, 'viewer'
FROM aero.accounts
WHERE lower(email) = 'student@aero.local'
ON CONFLICT (account_id, role) DO NOTHING;

COMMIT;
