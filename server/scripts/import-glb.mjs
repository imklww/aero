import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { getConfig } from "../src/config.mjs";
import { createDatabase } from "../src/database.mjs";

const [
  packageSlug,
  logicalKey,
  displayName,
  license,
  sourcePath
] = process.argv.slice(2);

if (!packageSlug || !logicalKey || !displayName || !license || !sourcePath) {
  throw new Error(
    "Usage: npm run import-glb -- " +
      "<package-slug> <logical-key> <display-name> <license> <source-path>"
  );
}

const absolutePath = path.resolve(sourcePath);
if (path.extname(absolutePath).toLowerCase() !== ".glb") {
  throw new Error("Only .glb files can be imported by this command");
}

const data = await fs.readFile(absolutePath);
const sha256 = createHash("sha256").update(data).digest("hex");
const database = createDatabase(getConfig().databaseUrl);

try {
  const result = await database.transaction(async (client) => {
    const packageResult = await client.query(
      `
        UPDATE aero.content_packages
        SET status = 'active'
        WHERE slug = $1
        RETURNING id
      `,
      [packageSlug]
    );
    const packageId = packageResult.rows[0]?.id;
    if (!packageId) throw new Error(`Unknown package: ${packageSlug}`);

    const assetResult = await client.query(
      `
        INSERT INTO aero.assets (
          package_id,
          logical_key,
          name,
          license,
          protected,
          status
        )
        VALUES ($1, $2, $3, $4, true, 'active')
        ON CONFLICT (logical_key) DO UPDATE
        SET
          package_id = EXCLUDED.package_id,
          name = EXCLUDED.name,
          license = EXCLUDED.license,
          protected = true,
          status = 'active'
        RETURNING id
      `,
      [packageId, logicalKey, displayName, license]
    );
    const assetId = assetResult.rows[0].id;

    const existingResult = await client.query(
      `
        SELECT id, version
        FROM aero.asset_versions
        WHERE asset_id = $1 AND sha256 = $2
      `,
      [assetId, sha256]
    );

    if (existingResult.rowCount > 0) {
      await client.query(
        "UPDATE aero.asset_versions SET is_current = false WHERE asset_id = $1",
        [assetId]
      );
      await client.query(
        "UPDATE aero.asset_versions SET is_current = true WHERE id = $1",
        [existingResult.rows[0].id]
      );
      return {
        version: existingResult.rows[0].version,
        reused: true
      };
    }

    const versionResult = await client.query(
      `
        SELECT COALESCE(max(version), 0) + 1 AS next_version
        FROM aero.asset_versions
        WHERE asset_id = $1
      `,
      [assetId]
    );
    const version = versionResult.rows[0].next_version;

    const blobResult = await client.query(
      `
        INSERT INTO aero.asset_blobs (data)
        VALUES ($1)
        RETURNING id
      `,
      [data]
    );

    await client.query(
      "UPDATE aero.asset_versions SET is_current = false WHERE asset_id = $1",
      [assetId]
    );
    await client.query(
      `
        INSERT INTO aero.asset_versions (
          asset_id,
          version,
          blob_id,
          mime_type,
          sha256,
          byte_size,
          is_current
        )
        VALUES (
          $1,
          $2,
          $3,
          'model/gltf-binary',
          $4,
          $5,
          true
        )
      `,
      [assetId, version, blobResult.rows[0].id, sha256, data.length]
    );

    return { version, reused: false };
  });

  console.log(
    `${result.reused ? "Reused" : "Imported"} ${logicalKey} ` +
      `version ${result.version}: ${data.length} bytes, sha256 ${sha256}`
  );
} finally {
  await database.close();
}
