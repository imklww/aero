import { loadEnvironmentFile, getConfig } from "../src/config.mjs";
import { createDatabase } from "../src/database.mjs";

loadEnvironmentFile(".env.bootstrap.local");

const adminUsername = process.env.AERO_BOOTSTRAP_USERNAME?.trim().toLowerCase();
const studentUsername = (
  process.env.AERO_BOOTSTRAP_STUDENT_USERNAME ?? "student01"
).trim().toLowerCase();
if (!adminUsername) {
  throw new Error("AERO_BOOTSTRAP_USERNAME is required for verification");
}

const database = createDatabase(getConfig().databaseUrl);

try {
  const accounts = await database.query(
    `
      SELECT
        lower(account.username) AS username,
        account.status,
        array_agg(role.role ORDER BY role.role) AS roles,
        credential.password_hash
      FROM aero.accounts account
      JOIN aero.account_roles role ON role.account_id = account.id
      JOIN aero.account_password_credentials credential
        ON credential.account_id = account.id
      WHERE lower(account.username) = ANY($1::text[])
      GROUP BY account.id, credential.password_hash
      ORDER BY username
    `,
    [[adminUsername, studentUsername]]
  );
  if (accounts.rowCount !== 2) throw new Error("Expected both deployment accounts");

  const byUsername = new Map(accounts.rows.map((account) => [account.username, account]));
  const administrator = byUsername.get(adminUsername);
  const student = byUsername.get(studentUsername);
  if (!administrator?.roles.includes("admin") || !administrator.roles.includes("owner")) {
    throw new Error("Administrator roles are incomplete");
  }
  if (student?.roles.join(",") !== "viewer") {
    throw new Error("Student must have only the viewer role");
  }
  if (administrator.status !== "active" || student.status !== "active") {
    throw new Error("Both deployment accounts must be active");
  }
  if (administrator.password_hash !== student.password_hash) {
    throw new Error("Deployment accounts do not share the configured password");
  }

  const assets = await database.query(
    `
      SELECT
        package.slug AS package_slug,
        asset.logical_key,
        version.version,
        version.byte_size,
        count(DISTINCT entitlement.account_id)::integer AS entitled_accounts
      FROM aero.assets asset
      JOIN aero.content_packages package ON package.id = asset.package_id
      JOIN aero.asset_versions version
        ON version.asset_id = asset.id AND version.is_current
      LEFT JOIN aero.account_package_entitlements entitlement
        ON entitlement.package_id = package.id
        AND entitlement.revoked_at IS NULL
        AND (entitlement.expires_at IS NULL OR entitlement.expires_at > now())
      WHERE asset.logical_key = ANY($1::text[])
      GROUP BY package.slug, asset.logical_key, version.version, version.byte_size
      ORDER BY asset.logical_key
    `,
    [["iss-model", "tiangong-model"]]
  );
  if (assets.rowCount !== 2) throw new Error("Expected both current station models");
  for (const asset of assets.rows) {
    if (asset.entitled_accounts < 2) {
      throw new Error(`${asset.logical_key} is not granted to both accounts`);
    }
  }

  console.log("Deployment database verification passed");
  for (const account of accounts.rows) {
    console.log(`- ${account.username}: ${account.status}; roles=${account.roles.join(",")}`);
  }
  for (const asset of assets.rows) {
    console.log(
      `- ${asset.logical_key}: version=${asset.version}; bytes=${asset.byte_size}; entitled=${asset.entitled_accounts}`
    );
  }
} finally {
  await database.close();
}
