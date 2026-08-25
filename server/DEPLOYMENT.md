# Production deployment

The API is provider-neutral and ships as a container. It requires a persistent
PostgreSQL database and an HTTPS public hostname.

## 1. Provision PostgreSQL

Create a production database and run, in order:

```sh
psql "$ADMIN_DATABASE_URL" -v ON_ERROR_STOP=1 \
  -f ../database/migrations/001_initial_schema.sql
psql "$ADMIN_DATABASE_URL" -v ON_ERROR_STOP=1 \
  -f ../database/migrations/002_seed_content_packages.sql
psql "$ADMIN_DATABASE_URL" -v ON_ERROR_STOP=1 \
  -f ../database/migrations/003_authentication_credentials.sql
psql "$ADMIN_DATABASE_URL" -v ON_ERROR_STOP=1 \
  -f ../database/migrations/004_account_usernames.sql
psql "$ADMIN_DATABASE_URL" -v ON_ERROR_STOP=1 \
  -f ../database/migrations/005_username_password_policy.sql
psql "$ADMIN_DATABASE_URL" -v ON_ERROR_STOP=1 \
  -f ../database/migrations/006_account_learning_progress.sql
```

Create a separate restricted login for the API. It needs:

- `CONNECT` on the Aero database;
- `USAGE` on schema `aero`;
- `SELECT`, `INSERT`, `UPDATE`, and `DELETE` on tables in `aero`;
- `USAGE` and `SELECT` on sequences in `aero`.

Do not give the running API the database-owner credential.

## 2. Deploy the container

Build from the `server` directory:

```sh
docker build -t aero-api .
```

Set these runtime variables in the hosting provider's secret manager:

```text
AERO_DATABASE_URL=postgresql://restricted-user:password@db-host:5432/aero?sslmode=require
AERO_SERVER_HOST=0.0.0.0
AERO_SERVER_PORT=8787
AERO_ACCESS_TOKEN_MINUTES=15
AERO_REFRESH_TOKEN_DAYS=30
```

Expose container port `8787`, enable HTTPS at the provider/load balancer, and
configure its health check as `GET /health`. Never commit production
credentials or place them in the image.

## 3. Bootstrap content from a trusted machine

With the production database URL supplied temporarily to the administration
shell, create the administrator and student accounts, set their 6-64 character
alphanumeric usernames and shared 8-256 character password containing a
letter, number, and symbol, then import each `.glb` and grant packages:

```sh
npm ci
npm run bootstrap-admin
npm run import-glb -- \
  tiangong \
  tiangong-model \
  "Tiangong Space Station" \
  "Source licence not supplied" \
  ../protected-assets/source/TG/TG_opt.glb
npm run grant-package -- tiangong
```

Repeat the import and grant commands for other packages. The original files
remain on the trusted machine; the API stores and serves the current database
version only after authentication and entitlement checks. `grant-package`
uses `AERO_BOOTSTRAP_EMAIL` and `AERO_BOOTSTRAP_STUDENT_EMAIL` from
`.env.bootstrap.local`, granting each package to both accounts.

## 4. Point the release app at HTTPS

From the repository root, inject the deployed HTTPS API origin while building:

```sh
./gradlew assembleRelease \
  -PAERO_API_BASE_URL=https://api.yourdomain.com
```

The same value may be supplied through the `AERO_API_BASE_URL` environment
variable. Release builds fail when the URL is missing, uses HTTP, or still
contains a placeholder domain.

Build a release APK and verify that login, catalog access, model loading,
logout/revocation, and a cold-process re-download all work against production.

## Operational minimum

- managed TLS and automatic certificate renewal;
- encrypted PostgreSQL storage, backups, and restore testing;
- secret rotation for the restricted database login;
- monitoring for `/health`, 5xx responses, login throttling, and download
  failures;
- account/entitlement revocation procedures;
- confirmation that each model's licence permits this distribution method.

The current database-backed binary store is suitable for this small initial
catalog. If model count, size, or download traffic grows substantially, keep
metadata and entitlements in PostgreSQL but move encrypted blobs to private
object storage behind the same authenticated API.
