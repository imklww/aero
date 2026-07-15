#!/bin/bash
set -euo pipefail

# Aero v0.9 installer: contextual Q&A Back + non-destructive Reset.
PROJECT_ROOT="${PROJECT_ROOT:-/Users/komac./AndroidStudioProjects/Aero}"
PATCH_FILE="$(cd "$(dirname "$0")" && pwd)/aero-web-v0.9.patch"

if [[ ! -f "$PROJECT_ROOT/app/src/main/assets/index.html" ]]; then
  echo "Aero project not found at: $PROJECT_ROOT" >&2
  echo "Use: PROJECT_ROOT=/path/to/Aero $0" >&2
  exit 1
fi

if grep -q "Aero web UI v0.9" "$PROJECT_ROOT/app/src/main/assets/index.html"; then
  echo "Aero v0.9 is already applied."
  exit 0
fi

if ! grep -q "Aero web UI v0.8" "$PROJECT_ROOT/app/src/main/assets/index.html"; then
  echo "Expected Aero v0.8 before applying v0.9; no files changed." >&2
  exit 1
fi

patch --dry-run --batch -p1 -d "$PROJECT_ROOT" < "$PATCH_FILE" >/dev/null
patch --forward --batch -p1 -d "$PROJECT_ROOT" < "$PATCH_FILE"

grep -q 'Aero web UI v0.9' "$PROJECT_ROOT/app/src/main/assets/index.html"
grep -q 'returnFromQuizToSpacecraftDetails' "$PROJECT_ROOT/app/src/main/assets/assets/js/aero.js"
grep -q 'data-qa-back="details"' "$PROJECT_ROOT/app/src/main/assets/assets/js/aero.js"
grep -q 'Reset changes the camera and collapses' "$PROJECT_ROOT/app/src/main/assets/assets/js/aero.js"

echo "Aero v0.9 applied successfully."
echo "Next: cd \"$PROJECT_ROOT\" && ./gradlew --no-watch-fs :app:assembleDebug"
