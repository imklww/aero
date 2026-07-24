# Protected source assets

Place original `.glb` files under `protected-assets/source/`. This directory is
ignored by Git and is never packaged into the Android app.

Import a source file into PostgreSQL with:

```sh
cd server
npm run import-glb -- \
  --file ../protected-assets/source/path/model.glb \
  --package package-slug \
  --package-name "Package name" \
  --key asset-key \
  --name "Asset name" \
  --license "License identifier"
```

After import, grant its package to an account:

```sh
npm run grant-package -- \
  --email account@example.com \
  --package package-slug
```

Production imports should run from a trusted administration environment, not
from the Android client.
