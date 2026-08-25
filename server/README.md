# Aero authentication API

Local authentication service for approved Aero usernames or email addresses. It uses PostgreSQL
for account state and sessions, Node's `scrypt` implementation for password
hashing, and opaque random access and refresh tokens. Only token hashes are
stored in the database.

## Local setup

1. Apply the database migrations in numeric order.
2. Create a restricted PostgreSQL login for the API. Grant it:
   - `CONNECT` on the `aero` database;
   - `USAGE` on the `aero` schema;
   - `SELECT`, `INSERT`, `UPDATE`, and `DELETE` on the schema's tables;
   - `USAGE` and `SELECT` on the schema's sequences.
3. Copy `.env.example` to `.env.local` and set the restricted database URL.
4. Copy `.env.bootstrap.example` to `.env.bootstrap.local`, set the
   administrator and student usernames plus their shared temporary password,
   and run:

   ```sh
   npm install
   npm run bootstrap-admin
   npm start
   ```

The bootstrap file and local environment file are ignored by Git. Do not put
the PostgreSQL administrator account in `.env.local`.

Bootstrap creates or updates `admin01` with the `admin` role and `student01`
with the non-privileged `viewer` role. Both credentials use the one configured
bootstrap password hash; the plaintext password is never duplicated. Active
content entitlements held by the administrator are also granted to the student.
`npm run grant-package` grants each requested package to both accounts.

User authentication is username-only:

- usernames contain ASCII letters and numbers only and are 6-64 characters;
- passwords are 8-256 characters, contain at least one letter, one number, and
  one symbol, and contain no whitespace;
- email addresses remain administrative account metadata but are not accepted
  by `POST /v1/auth/login`.

The login request body is:

```json
{
  "username": "admin01",
  "password": "your-policy-compliant-password"
}
```

## Endpoints

- `GET /health`
- `POST /v1/auth/login`
- `POST /v1/auth/refresh`
- `POST /v1/auth/logout`
- `GET /v1/me`
- `GET /v1/catalog`
- `GET /v1/assets/{logical-key}/manifest`
- `GET /v1/assets/{logical-key}/content`
- `GET /v1/learning`
- `POST /v1/learning/activity`
- `POST /v1/learning/revision`

The Android debug build connects to `http://10.0.2.2:8787`, which reaches the
host machine from the Android emulator. Override a debug endpoint with
`-PAERO_DEBUG_API_BASE_URL=http://host:port`. Release builds use
`-PAERO_API_BASE_URL=https://api.yourdomain.com`, require HTTPS, and prohibit
cleartext traffic.

Protected content is returned only to an active authenticated account with a
current package entitlement. See `../protected-assets/README.md` for importing
models and `DEPLOYMENT.md` for the production container and hosting checklist.

Learning progress and revision items are also bound to the authenticated
account. Apply migration `006_account_learning_progress.sql` before using the
learning routes.

If `npm start` reports `EADDRINUSE` for port 8787, check the existing process:

```sh
curl http://127.0.0.1:8787/health
```

An `ok` response means the API is already running and should be reused.

## Tests

Start the local server, then run:

```sh
npm test
```

The integration test verifies authentication, token rotation, logout,
entitlement denial, protected manifests, and full binary checksum delivery.
