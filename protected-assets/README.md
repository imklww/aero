# Protected source assets

Place original `.glb` files under `protected-assets/source/`. This directory is
ignored by Git and is never packaged into the Android app.

Import a source file into PostgreSQL with:

```sh
cd server
npm run import-glb -- \
  package-slug \
  asset-key \
  "Asset name" \
  "License identifier" \
  ../protected-assets/source/path/model.glb
```

After import, grant its package to an account:

```sh
npm run grant-package -- package-slug
```

`grant-package` grants packages to the account named by
`AERO_BOOTSTRAP_EMAIL` in `server/.env.bootstrap.local`.

Production imports should run from a trusted administration environment, not
from the Android client.

## Mobile model optimization

Use the native `gltfpack` build from meshoptimizer for release candidates. The
current Tiangong mobile build was produced from the untouched source with:

```sh
gltfpack \
  -i source/TG/tiangong-1.glb \
  -o source/TG/TG_opt.glb \
  -si 0.4 \
  -se 0.01 \
  -tw \
  -tl 512 \
  -tq 7 \
  -r source/TG/TG_opt.report.json \
  -v
```

This profile targets 40% of the source triangles, merges compatible meshes and
materials, limits textures to 512 px, and stores them as WebP. It deliberately
does not use meshopt buffer compression or KTX2 so the offline Chrome 83 viewer
does not need an additional runtime decoder.

The validated Tiangong result is 6,656,420 bytes, 364,438 triangles, and 20 draw
calls, down from 87,507,220 bytes, 909,882 triangles, and 1,217 draw calls. Its
world bounds differ by less than 0.00025 model units, so the existing hotspot
coordinates remain valid.

KTX2 plus meshopt can reduce the same model to about 3.4 MB, but do not deploy
that profile until the matching Basis transcoder is packaged locally and both
viewer builds are tested offline.

The ISS source is licensed CC BY-ND 4.0. The project owner has confirmed
permission to distribute the approved mobile derivative. The active protected
version is 8,619,196 bytes, 129,958 triangles, and 29 meshes, with WebP
textures compatible with the bundled viewer. Preserve the recorded
attribution and permission evidence when promoting it to another environment.
