# Aero

Aero is an offline-first Android space museum and viewer. The home screen
places spacecraft in orbit around Earth and opens interactive 3D detail views
for Tiangong, the International Space Station, and the James Webb Space
Telescope.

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

## Change history

The current viewer change log is at
`app/src/main/assets/WEB_CHANGELOG.md`. Historical material from before the
project was first uploaded to GitHub is indexed in
`old patch notes(before on github)/README.md`.
