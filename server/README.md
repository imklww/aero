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
4. Copy `.env.bootstrap.example` to `.env.bootstrap.local`, set a temporary
   administrator password, and run:

   ```sh
   npm install
   npm run bootstrap-admin
   npm start
   ```

The bootstrap file and local environment file are ignored by Git. Do not put
the PostgreSQL administrator account in `.env.local`.

## Endpoints

- `GET /health`
- `POST /v1/auth/login`
- `POST /v1/auth/refresh`
- `POST /v1/auth/logout`
- `GET /v1/me`
- `GET /v1/catalog`
- `GET /v1/assets/{logical-key}/manifest`
- `GET /v1/assets/{logical-key}/content`

The Android debug build connects to `http://10.0.2.2:8787`, which reaches the
host machine from the Android emulator. Release builds use the HTTPS endpoint
configured in `app/src/main/res/values/auth_config.xml` and prohibit cleartext
traffic.

Protected content is returned only to an active authenticated account with a
current package entitlement. See `../protected-assets/README.md` for importing
models and `DEPLOYMENT.md` for the production container and hosting checklist.

## Tests

Start the local server, then run:

```sh
npm test
```

The integration test verifies authentication, token rotation, logout,
entitlement denial, protected manifests, and full binary checksum delivery.
