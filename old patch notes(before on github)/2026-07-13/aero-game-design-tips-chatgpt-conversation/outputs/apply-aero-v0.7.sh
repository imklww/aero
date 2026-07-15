#!/usr/bin/env bash

# Applies the cumulative Aero web viewer v0.7 update to the Android project.
# Run this script from macOS Terminal or Android Studio Terminal.

set -euo pipefail

PROJECT_ROOT="${AERO_PROJECT_ROOT:-/Users/komac./AndroidStudioProjects/Aero}"
PATCH_FILE="/Users/komac./Documents/Codex/2026-07-13/aero-game-design-tips-chatgpt-conversation/outputs/aero-web-v0.7.patch"
INDEX_FILE="$PROJECT_ROOT/app/src/main/assets/index.html"

if [[ ! -d "$PROJECT_ROOT/app/src/main/assets" ]]; then
  echo "Aero assets folder was not found: $PROJECT_ROOT/app/src/main/assets" >&2
  exit 1
fi

if grep -q 'Aero web UI v0.7' "$INDEX_FILE"; then
  echo "Aero web viewer v0.7 is already applied."
else
  patch --forward --batch -p1 -d "$PROJECT_ROOT" < "$PATCH_FILE"
fi

required_files=(
  "$PROJECT_ROOT/app/src/main/assets/data/spacecraft/tiangong-camera.json"
  "$PROJECT_ROOT/app/src/main/assets/data/spacecraft/tiangong-questions.json"
  "$PROJECT_ROOT/app/src/main/assets/WEB_CHANGELOG.md"
)

for file in "${required_files[@]}"; do
  if [[ ! -f "$file" ]]; then
    echo "Required v0.7 file is missing: $file" >&2
    exit 1
  fi
done

if ! grep -q 'id="qa-button"' "$INDEX_FILE"; then
  echo "Q&A button was not installed." >&2
  exit 1
fi

if ! grep -q 'id="reset-camera-button"' "$INDEX_FILE"; then
  echo "Reset button was not installed." >&2
  exit 1
fi

echo "Aero web viewer v0.7 applied successfully."
echo "Next: rebuild and reinstall the Android app so the updated assets are packaged."
