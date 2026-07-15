#!/bin/bash
set -euo pipefail

# Aero v0.10 installer: center the Tiangong home selector.
PROJECT_ROOT="${PROJECT_ROOT:-/Users/komac./AndroidStudioProjects/Aero}"
PATCH_FILE="$(cd "$(dirname "$0")" && pwd)/aero-web-v0.10.patch"

if [[ ! -f "$PROJECT_ROOT/app/src/main/assets/index.html" ]]; then
  echo "Aero project not found at: $PROJECT_ROOT" >&2
  exit 1
fi

if grep -q "Aero web UI v0.10" "$PROJECT_ROOT/app/src/main/assets/index.html"; then
  echo "Aero v0.10 is already applied."
  exit 0
fi

if ! grep -q "Aero web UI v0.9" "$PROJECT_ROOT/app/src/main/assets/index.html"; then
  echo "Expected Aero v0.9 before applying v0.10; no files changed." >&2
  exit 1
fi

patch --dry-run --batch -p1 -d "$PROJECT_ROOT" < "$PATCH_FILE" >/dev/null
patch --forward --batch -p1 -d "$PROJECT_ROOT" < "$PATCH_FILE"

grep -q 'Aero web UI v0.10' "$PROJECT_ROOT/app/src/main/assets/index.html"
grep -q 'left: 50%' "$PROJECT_ROOT/app/src/main/assets/assets/css/aero.css"
grep -q 'top: 50%' "$PROJECT_ROOT/app/src/main/assets/assets/css/aero.css"

echo "Aero v0.10 applied successfully."
echo "Next: cd \"$PROJECT_ROOT\" && ./gradlew --no-watch-fs :app:assembleDebug"
