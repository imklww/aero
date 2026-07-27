# Aero

Aero is an offline-first Android space museum and viewer. The home screen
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

Before opening a spacecraft in the emulator:

```sh
cd server
npm install
npm start
```

The local PostgreSQL database must contain the imported `iss-model` and
`tiangong-model` assets, and the signed-in account must have both package
entitlements. See `server/README.md` and `protected-assets/README.md` for the
one-time database, import, and grant steps.

## Change history

The current viewer change log is at
`app/src/main/assets/WEB_CHANGELOG.md`. Historical material from before the
project was first uploaded to GitHub is indexed in
`old patch notes(before on github)/README.md`.
