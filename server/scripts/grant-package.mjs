import { loadEnvironmentFile, getConfig } from "../src/config.mjs";
import { createDatabase } from "../src/database.mjs";

loadEnvironmentFile(".env.bootstrap.local");

const email = process.env.AERO_BOOTSTRAP_EMAIL?.trim().toLowerCase();
const packageSlugs = process.argv.slice(2);

if (!email || packageSlugs.length === 0) {
  throw new Error(
    "Usage: npm run grant-package -- <package-slug> [package-slug ...]"
  );
}

const database = createDatabase(getConfig().databaseUrl);

try {
  for (const packageSlug of packageSlugs) {
    const result = await database.query(
      `
        INSERT INTO aero.account_package_entitlements (
          account_id,
          package_id,
          starts_at,
          expires_at,
          revoked_at
        )
        SELECT account.id, package.id, now(), NULL, NULL
        FROM aero.accounts account
        CROSS JOIN aero.content_packages package
        WHERE lower(account.email) = $1
          AND package.slug = $2
        ON CONFLICT (account_id, package_id) DO UPDATE
        SET
          starts_at = now(),
          expires_at = NULL,
          revoked_at = NULL
        RETURNING id
      `,
      [email, packageSlug]
    );

    if (result.rowCount !== 1) {
      throw new Error(`Could not grant ${packageSlug} to ${email}`);
    }
    console.log(`Granted ${packageSlug} to ${email}`);
  }
} finally {
  await database.close();
}
