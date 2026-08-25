import fs from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { getConfig } from "../src/config.mjs";
import { createDatabase } from "../src/database.mjs";

const roleName = process.env.AERO_API_DATABASE_ROLE ?? "aero_api";
const outputPath = process.env.AERO_RUNTIME_ENV_OUTPUT;

if (!/^[a-z_][a-z0-9_]{0,62}$/u.test(roleName)) {
  throw new Error("AERO_API_DATABASE_ROLE is not a safe PostgreSQL role name");
}
if (!outputPath) {
  throw new Error("AERO_RUNTIME_ENV_OUTPUT is required");
}

const ownerUrl = new URL(getConfig().databaseUrl);
const databaseName = decodeURIComponent(ownerUrl.pathname.slice(1));
if (!databaseName) throw new Error("The owner database URL has no database name");

const apiPassword = randomBytes(32).toString("base64url");
const resolvedOutputPath = path.resolve(outputPath);
await fs.mkdir(path.dirname(resolvedOutputPath), { recursive: true });
const outputFile = await fs.open(resolvedOutputPath, "wx", 0o600);
let outputReady = false;
const database = createDatabase(ownerUrl.toString());

try {
  const quotedPassword = (
    await database.query("SELECT quote_literal($1) AS value", [apiPassword])
  ).rows[0].value;
  const roleExists = (
    await database.query("SELECT 1 FROM pg_roles WHERE rolname = $1", [roleName])
  ).rowCount === 1;

  if (roleExists) {
    await database.query(`ALTER ROLE ${roleName} LOGIN PASSWORD ${quotedPassword}`);
  } else {
    await database.query(`CREATE ROLE ${roleName} LOGIN PASSWORD ${quotedPassword}`);
  }

  await database.query(`GRANT CONNECT ON DATABASE "${databaseName.replaceAll('"', '""')}" TO ${roleName}`);
  await database.query(`GRANT USAGE ON SCHEMA aero TO ${roleName}`);
  await database.query(
    `GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA aero TO ${roleName}`
  );
  await database.query(
    `GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA aero TO ${roleName}`
  );
  await database.query(
    `ALTER DEFAULT PRIVILEGES IN SCHEMA aero GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ${roleName}`
  );
  await database.query(
    `ALTER DEFAULT PRIVILEGES IN SCHEMA aero GRANT USAGE, SELECT ON SEQUENCES TO ${roleName}`
  );

  ownerUrl.username = roleName;
  ownerUrl.password = apiPassword;
  ownerUrl.searchParams.set("sslmode", "verify-full");
  const runtimeEnvironment = [
    `AERO_DATABASE_URL=${ownerUrl.toString()}`,
    "AERO_SERVER_HOST=0.0.0.0",
    "AERO_SERVER_PORT=8787",
    "AERO_ACCESS_TOKEN_MINUTES=15",
    "AERO_REFRESH_TOKEN_DAYS=30",
    ""
  ].join("\n");

  await outputFile.writeFile(runtimeEnvironment, "utf8");
  outputReady = true;
  console.log(
    `Restricted API role ready; runtime environment saved to ${resolvedOutputPath}`
  );
} finally {
  await outputFile.close();
  if (!outputReady) await fs.rm(resolvedOutputPath, { force: true });
  await database.close();
}
