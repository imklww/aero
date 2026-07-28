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
const password = process.env.AERO_BOOTSTRAP_PASSWORD;

if (!email) {
  throw new Error(
    "AERO_BOOTSTRAP_EMAIL is required in server/.env.bootstrap.local"
  );
}
if (!validUsername(username)) throw new Error(usernamePolicyDescription());
if (!validPassword(password)) throw new Error(passwordPolicyDescription());

const database = createDatabase(config.databaseUrl);

try {
  const passwordHash = await hashPassword(password);
  const result = await database.transaction(async (client) => {
    const account = await client.query(
      `
        UPDATE aero.accounts
        SET username = $2
        WHERE lower(email) = $1
        RETURNING id
      `,
      [email, username]
    );
    if (account.rowCount !== 1) return account;

    return client.query(
      `
        INSERT INTO aero.account_password_credentials (
          account_id,
          password_hash
        )
        VALUES ($1, $2)
        ON CONFLICT (account_id) DO UPDATE
        SET
          password_hash = EXCLUDED.password_hash,
          failed_attempts = 0,
          locked_until = NULL,
          password_changed_at = now()
        RETURNING account_id
      `,
      [account.rows[0].id, passwordHash]
    );
  });

  if (result.rowCount !== 1) {
    throw new Error(`No account exists for ${email}`);
  }

  console.log(`Password initialized for ${username}`);
} finally {
  await database.close();
}
