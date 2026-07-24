export function createAssetService(database) {
  async function catalog(accountId) {
    const result = await database.query(
      `
        SELECT
          package.slug AS package_slug,
          package.name AS package_name,
          asset.logical_key,
          asset.name,
          asset.license,
          version.version,
          version.mime_type,
          version.sha256,
          version.byte_size
        FROM aero.account_package_entitlements entitlement
        JOIN aero.content_packages package
          ON package.id = entitlement.package_id
        JOIN aero.assets asset
          ON asset.package_id = package.id
        JOIN aero.asset_versions version
          ON version.asset_id = asset.id
          AND version.is_current
        WHERE entitlement.account_id = $1
          AND entitlement.revoked_at IS NULL
          AND entitlement.starts_at <= now()
          AND (
            entitlement.expires_at IS NULL
            OR entitlement.expires_at > now()
          )
          AND package.status = 'active'
          AND asset.status = 'active'
        ORDER BY package.slug, asset.logical_key
      `,
      [accountId]
    );

    return result.rows.map((row) => ({
      package: {
        slug: row.package_slug,
        name: row.package_name
      },
      key: row.logical_key,
      name: row.name,
      license: row.license,
      version: row.version,
      mimeType: row.mime_type,
      sha256: row.sha256.trim(),
      byteSize: Number(row.byte_size)
    }));
  }

  async function accessRecord(accountId, logicalKey, includeBlob) {
    const result = await database.query(
      `
        SELECT
          asset.id,
          asset.logical_key,
          asset.name,
          asset.license,
          version.version,
          version.mime_type,
          version.sha256,
          version.byte_size,
          ${includeBlob ? "blob.data," : ""}
          EXISTS (
            SELECT 1
            FROM aero.account_package_entitlements entitlement
            WHERE entitlement.account_id = $1
              AND entitlement.package_id = asset.package_id
              AND entitlement.revoked_at IS NULL
              AND entitlement.starts_at <= now()
              AND (
                entitlement.expires_at IS NULL
                OR entitlement.expires_at > now()
              )
          ) AS allowed
        FROM aero.assets asset
        JOIN aero.content_packages package
          ON package.id = asset.package_id
        JOIN aero.asset_versions version
          ON version.asset_id = asset.id
          AND version.is_current
        ${includeBlob ? "JOIN aero.asset_blobs blob ON blob.id = version.blob_id" : ""}
        WHERE asset.logical_key = $2
          AND asset.status = 'active'
          AND package.status = 'active'
      `,
      [accountId, logicalKey]
    );

    return result.rows[0] ?? null;
  }

  function manifestValue(row) {
    return {
      key: row.logical_key,
      name: row.name,
      license: row.license,
      version: row.version,
      mimeType: row.mime_type,
      sha256: row.sha256.trim(),
      byteSize: Number(row.byte_size)
    };
  }

  async function manifest(accountId, logicalKey) {
    const row = await accessRecord(accountId, logicalKey, false);
    if (!row) return { status: 404 };
    if (!row.allowed) return { status: 403 };
    return { status: 200, value: manifestValue(row) };
  }

  async function content(accountId, sessionId, logicalKey) {
    const row = await accessRecord(accountId, logicalKey, true);
    if (!row) return { status: 404 };
    if (!row.allowed) return { status: 403 };

    await database.query(
      `
        INSERT INTO aero.audit_events (
          account_id,
          session_id,
          asset_id,
          action,
          metadata
        )
        VALUES (
          $1,
          $2,
          $3,
          'asset_download',
          jsonb_build_object(
            'logical_key', $4::text,
            'version', $5::integer,
            'byte_size', $6::bigint
          )
        )
      `,
      [
        accountId,
        sessionId,
        row.id,
        row.logical_key,
        row.version,
        row.byte_size
      ]
    );

    return {
      status: 200,
      manifest: manifestValue(row),
      data: row.data
    };
  }

  return { catalog, manifest, content };
}
