import { loadEnvironmentFile, getConfig } from "../src/config.mjs";
import { createDatabase } from "../src/database.mjs";
import { hashPassword } from "../src/security.mjs";
import {
  normalizeUsername,
  passwordPolicyDescription,
  usernamePolicyDescription,
  validPassword,
  validUsername
} from "../src/credential-policy.mjs";

loadEnvironmentFile(".env.bootstrap.local");

const config = getConfig();
const email = process.env.AERO_BOOTSTRAP_EMAIL?.trim().toLowerCase();
const username = normalizeUsername(process.env.AERO_BOOTSTRAP_USERNAME ?? "");
const studentEmail = (
  process.env.AERO_BOOTSTRAP_STUDENT_EMAIL ?? "student@aero.local"
).trim().toLowerCase();
const studentUsername = normalizeUsername(
  process.env.AERO_BOOTSTRAP_STUDENT_USERNAME ?? "student01"
);
const password = process.env.AERO_BOOTSTRAP_PASSWORD;

if (!email) {
  throw new Error(
    "AERO_BOOTSTRAP_EMAIL is required in server/.env.bootstrap.local"
  );
}
if (!validUsername(username)) throw new Error(usernamePolicyDescription());
if (!studentEmail) {
  throw new Error("AERO_BOOTSTRAP_STUDENT_EMAIL cannot be empty");
}
if (!validUsername(studentUsername)) throw new Error(usernamePolicyDescription());
if (studentEmail === email || studentUsername === username) {
  throw new Error("The administrator and student accounts must be different");
}
if (!validPassword(password)) throw new Error(passwordPolicyDescription());

const database = createDatabase(config.databaseUrl);

try {
  const passwordHash = await hashPassword(password);
  const result = await database.transaction(async (client) => {
    const administrator = await client.query(
      `
        INSERT INTO aero.accounts (
          username,
          email,
          display_name,
          identity_subject,
          status
        )
        VALUES ($2, $1, 'Aero Administrator', $3, 'active')
        ON CONFLICT (lower(email)) DO UPDATE
        SET
          username = EXCLUDED.username,
          display_name = EXCLUDED.display_name,
          identity_subject = EXCLUDED.identity_subject,
          status = EXCLUDED.status
        RETURNING id
      `,
      [email, username, `development:${email}`]
    );

    await client.query(
      `
        INSERT INTO aero.account_roles (account_id, role)
        VALUES ($1, 'admin'), ($1, 'owner')
        ON CONFLICT (account_id, role) DO NOTHING
      `,
      [administrator.rows[0].id]
    );

    const student = await client.query(
      `
        INSERT INTO aero.accounts (
          username,
          email,
          display_name,
          identity_subject,
          status
        )
        VALUES ($1, $2, 'Aero Student', $3, 'active')
        ON CONFLICT (lower(email)) DO UPDATE
        SET
          username = EXCLUDED.username,
          display_name = EXCLUDED.display_name,
          identity_subject = EXCLUDED.identity_subject,
          status = EXCLUDED.status
        RETURNING id
      `,
      [studentUsername, studentEmail, `development:${studentEmail}`]
    );

    await client.query(
      `
        DELETE FROM aero.account_roles
        WHERE account_id = $1
          AND role IN ('owner', 'admin', 'operator')
      `,
      [student.rows[0].id]
    );

    await client.query(
      `
        INSERT INTO aero.account_roles (account_id, role)
        VALUES ($1, 'viewer')
        ON CONFLICT (account_id, role) DO NOTHING
      `,
      [student.rows[0].id]
    );

    const credentials = await client.query(
      `
        INSERT INTO aero.account_password_credentials (
          account_id,
          password_hash
        )
        VALUES ($1, $3), ($2, $3)
        ON CONFLICT (account_id) DO UPDATE
        SET
          password_hash = EXCLUDED.password_hash,
          failed_attempts = 0,
          locked_until = NULL,
          password_changed_at = now()
        RETURNING account_id
      `,
      [administrator.rows[0].id, student.rows[0].id, passwordHash]
    );

    await client.query(
      `
        INSERT INTO aero.account_package_entitlements (
          account_id,
          package_id,
          starts_at,
          expires_at,
          revoked_at
        )
        SELECT $2, package_id, now(), expires_at, NULL
        FROM aero.account_package_entitlements
        WHERE account_id = $1
          AND revoked_at IS NULL
          AND (expires_at IS NULL OR expires_at > now())
        ON CONFLICT (account_id, package_id) DO UPDATE
        SET
          starts_at = now(),
          expires_at = EXCLUDED.expires_at,
          revoked_at = NULL
      `,
      [administrator.rows[0].id, student.rows[0].id]
    );

    return credentials;
  });

  if (result.rowCount !== 2) {
    throw new Error("Could not initialize both Aero accounts");
  }

  console.log(`Password initialized for ${username} and ${studentUsername}`);
} finally {
  await database.close();
}
