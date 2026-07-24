import { loadEnvironmentFile, getConfig } from "../src/config.mjs";
import { createDatabase } from "../src/database.mjs";
import { hashPassword } from "../src/security.mjs";

loadEnvironmentFile(".env.bootstrap.local");

const email = process.env.AERO_BOOTSTRAP_EMAIL?.trim().toLowerCase();
const password = process.env.AERO_BOOTSTRAP_PASSWORD;

if (!email || !password || password.length < 12) {
  throw new Error(
    "AERO_BOOTSTRAP_EMAIL and a password of at least 12 characters " +
      "are required in server/.env.bootstrap.local"
  );
}

const database = createDatabase(getConfig().databaseUrl);

try {
  const passwordHash = await hashPassword(password);
  const result = await database.query(
    `
      INSERT INTO aero.account_password_credentials (
        account_id,
        password_hash
      )
      SELECT id, $2
      FROM aero.accounts
      WHERE lower(email) = $1
      ON CONFLICT (account_id) DO UPDATE
      SET
        password_hash = EXCLUDED.password_hash,
        failed_attempts = 0,
        locked_until = NULL,
        password_changed_at = now()
      RETURNING account_id
    `,
    [email, passwordHash]
  );

  if (result.rowCount !== 1) {
    throw new Error(`No account exists for ${email}`);
  }

  console.log(`Password initialized for ${email}`);
} finally {
  await database.close();
}
