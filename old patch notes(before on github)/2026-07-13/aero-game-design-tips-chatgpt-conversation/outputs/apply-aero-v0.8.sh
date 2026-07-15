#!/bin/bash
set -euo pipefail

# Aero v0.8 installer: wheel/trackpad zoom + Home navigation.
PROJECT_ROOT="${PROJECT_ROOT:-/Users/komac./AndroidStudioProjects/Aero}"
PATCH_FILE="$(cd "$(dirname "$0")" && pwd)/aero-web-v0.8.patch"

if [[ ! -f "$PROJECT_ROOT/app/src/main/assets/index.html" ]]; then
  echo "Aero project not found at: $PROJECT_ROOT" >&2
  echo "Use: PROJECT_ROOT=/path/to/Aero $0" >&2
  exit 1
fi

if grep -q "Aero web UI v0.8" "$PROJECT_ROOT/app/src/main/assets/index.html"; then
  echo "Aero v0.8 is already applied."
  exit 0
fi

if ! grep -q "Aero web UI v0.7" "$PROJECT_ROOT/app/src/main/assets/index.html"; then
  echo "Expected Aero v0.7 before applying v0.8; no files changed." >&2
  exit 1
fi

patch --dry-run --batch -p1 -d "$PROJECT_ROOT" < "$PATCH_FILE" >/dev/null
patch --forward --batch -p1 -d "$PROJECT_ROOT" < "$PATCH_FILE"

grep -q 'id="home-button"' "$PROJECT_ROOT/app/src/main/assets/index.html"
grep -q 'function setupWheelZoom' "$PROJECT_ROOT/app/src/main/assets/assets/js/aero.js"
grep -q '"wheel_zoom"' "$PROJECT_ROOT/app/src/main/assets/data/spacecraft/tiangong-camera.json"
grep -q 'onGenericMotionEvent' "$PROJECT_ROOT/app/src/main/java/com/example/aero/viewer/ModelViewerScreen.kt"

echo "Aero v0.8 applied successfully."
echo "Next: cd \"$PROJECT_ROOT\" && ./gradlew --no-watch-fs :app:assembleDebug"
