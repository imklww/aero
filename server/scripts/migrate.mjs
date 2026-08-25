import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getConfig } from "../src/config.mjs";
import { createDatabase } from "../src/database.mjs";

const migrationsDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../database/migrations"
);
const migrations = (await fs.readdir(migrationsDirectory))
  .filter((name) => /^\d+_.+\.sql$/u.test(name))
  .sort((left, right) => left.localeCompare(right));

if (migrations.length === 0) {
  throw new Error(`No database migrations found in ${migrationsDirectory}`);
}

const database = createDatabase(getConfig().databaseUrl);

try {
  for (const migration of migrations) {
    const sql = await fs.readFile(path.join(migrationsDirectory, migration), "utf8");
    await database.query(sql);
    console.log(`Applied ${migration}`);
  }
} finally {
  await database.close();
}
