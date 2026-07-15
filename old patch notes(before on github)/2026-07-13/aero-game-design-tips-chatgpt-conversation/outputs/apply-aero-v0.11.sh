#!/bin/bash
set -euo pipefail

# Aero v0.11 installer: legacy Android-board WebView layout fallbacks.
PROJECT_ROOT="${PROJECT_ROOT:-/Users/komac./AndroidStudioProjects/Aero}"
PATCH_FILE="$(cd "$(dirname "$0")" && pwd)/aero-web-v0.11.patch"
INDEX_FILE="$PROJECT_ROOT/app/src/main/assets/index.html"

if [[ ! -f "$INDEX_FILE" ]]; then
  echo "Aero project not found at: $PROJECT_ROOT" >&2
  echo "Use: PROJECT_ROOT=/path/to/Aero $0" >&2
  exit 1
fi

if grep -q "Aero web UI v0.11" "$INDEX_FILE"; then
  echo "Aero v0.11 is already applied."
  exit 0
fi

if ! grep -q "Aero web UI v0.10" "$INDEX_FILE"; then
  echo "Expected Aero v0.10 before applying v0.11; no files changed." >&2
  exit 1
fi

patch --dry-run --batch -p1 -d "$PROJECT_ROOT" < "$PATCH_FILE" >/dev/null
patch --forward --batch -p1 -d "$PROJECT_ROOT" < "$PATCH_FILE"

grep -q 'Aero web UI v0.11' "$INDEX_FILE"
grep -q 'width: 100%' "$PROJECT_ROOT/app/src/main/assets/assets/css/aero.css"
grep -q 'background: rgba(96, 165, 250, 0.28)' "$PROJECT_ROOT/app/src/main/assets/assets/css/aero.css"
grep -q 'setWebContentsDebuggingEnabled(true)' \
  "$PROJECT_ROOT/app/src/main/java/com/example/aero/viewer/ModelViewerScreen.kt"

echo "Aero v0.11 applied successfully."
echo "Next: rebuild and reinstall the debug APK on the target board."
echo "Build: cd \"$PROJECT_ROOT\" && ./gradlew --no-watch-fs :app:assembleDebug"
