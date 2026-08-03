# space-explorer

space-explorer is an offline-first Android space museum and viewer. The home screen
places spacecraft in orbit around Earth and opens interactive 3D detail views
for Tiangong and the International Space Station.

## Repository layout

- `app/` contains the complete current Android application, web viewer, data,
  media, and 3D assets.
- `gradle/`, `gradlew`, and the root Gradle files make the project buildable
  from this repository root.
- `KNOWN_ISSUES.md` records current limitations.
- `old patch notes(before on github)/` preserves the pre-GitHub dated work,
  test captures, patches, intermediate snapshots, and a reconstructed daily
  timeline.

The current project and the historical patch-notes archive intentionally live
beside each other at the repository root.

## Build

Open the repository root in Android Studio, or build a debug APK with:

```sh
./gradlew assembleDebug
```

Generated build output, IDE state, local SDK paths, caches, and signing files
are excluded from Git.

## Local model loading

The GLB files are protected assets and are not packaged in the APK. A debug
build expects the local API at `http://10.0.2.2:8787`, the Android emulator
alias for the host machine.

Downloaded models are stored in an account-scoped encrypted Android cache and
revalidated against the protected-asset manifest before reuse.

Before opening a spacecraft in the emulator:

```sh
cd server
npm install
npm start
```

In another terminal, confirm the API before launching Android:

```sh
curl http://127.0.0.1:8787/health
```

If that returns `{"status":"ok"}`, the server is already ready. Do not start a
second copy: it will fail with `EADDRINUSE` because port 8787 is correctly in
use by the first server.

The local PostgreSQL database must contain the imported `iss-model` and
`tiangong-model` assets, and the signed-in account must have both package
entitlements. See `server/README.md` and `protected-assets/README.md` for the
one-time database, import, and grant steps.

Sign-in is username-only. Usernames are 6-64 letters or numbers. Passwords are
8-256 characters and require at least one letter, one number, and one symbol,
with no whitespace.

### Android connection modes

- Android emulator: build normally. Debug builds default to
  `http://10.0.2.2:8787`.
- Physical Android device over USB: run
  `adb reverse tcp:8787 tcp:8787`, then build with
  `./gradlew assembleDebug -PAERO_DEBUG_API_BASE_URL=http://127.0.0.1:8787`.
- Device on the same LAN: build with
  `-PAERO_DEBUG_API_BASE_URL=http://HOST_LAN_IP:8787` and allow inbound TCP 8787
  through the host firewall.
- Production: deploy the API behind HTTPS, then build with
  `./gradlew assembleRelease -PAERO_API_BASE_URL=https://api.yourdomain.com`.
  Release builds reject a missing, placeholder, or non-HTTPS endpoint.

`AERO_DEBUG_API_BASE_URL` and `AERO_API_BASE_URL` may also be supplied as
environment variables instead of Gradle properties. The API base URL is build
configuration, not a password; database and bootstrap credentials remain only
in the server environment files or production secret manager.

## Change history

The current viewer change log is at
`app/src/main/assets/WEB_CHANGELOG.md`. Historical material from before the
project was first uploaded to GitHub is indexed in
`old patch notes(before on github)/README.md`.
