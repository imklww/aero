#!/usr/bin/env bash

# Aero debug build helper for writable Android/Kotlin build state.
#
# Why this exists:
# - Android Gradle Plugin normally writes the debug keystore under ~/.android.
# - Kotlin normally writes daemon markers under ~/Library/Application Support.
# - AI/sandbox sessions may read those locations but cannot write to them.
#
# This redirects only the affected build state. It does not modify app signing,
# source code, the user's valid ~/.android/debug.keystore, or release builds.
# Run it in a normal Terminal when an AI sandbox also blocks Gradle's local
# file-lock communication socket.

set -euo pipefail

DEFAULT_PROJECT="/Users/komac./AndroidStudioProjects/Aero"
DEFAULT_BUILD_HOME="/Users/komac./Documents/Codex/2026-07-13/aero-game-design-tips-chatgpt-conversation/work/android-build-home"

PROJECT_ROOT="${AERO_PROJECT_ROOT:-$DEFAULT_PROJECT}"
BUILD_HOME="${AERO_BUILD_HOME:-$DEFAULT_BUILD_HOME}"

mkdir -p \
  "$BUILD_HOME/android" \
  "$BUILD_HOME/gradle" \
  "$BUILD_HOME/kotlin-daemon" \
  "$BUILD_HOME/tmp"

# Reuse the existing valid debug identity when available. AGP can also create a
# new debug keystore here if the source file is absent.
if [[ -f "$HOME/.android/debug.keystore" && ! -f "$BUILD_HOME/android/debug.keystore" ]]; then
  cp "$HOME/.android/debug.keystore" "$BUILD_HOME/android/debug.keystore"
fi

export ANDROID_USER_HOME="$BUILD_HOME/android"
export KOTLIN_DAEMON_RUNFILES_PATH="$BUILD_HOME/kotlin-daemon"
export TMPDIR="$BUILD_HOME/tmp"

cd "$PROJECT_ROOT"

GRADLE_COMMAND=("./gradlew")

# Restricted AI sessions cannot create wrapper/cache lock files in ~/.gradle.
# In that case, use the already-installed Gradle binary, keep new locks and
# transforms in the writable build home, and reuse downloaded dependencies via
# Gradle's supported read-only dependency-cache mechanism.
if [[ ! -w "$HOME/.gradle" ]]; then
  INSTALLED_GRADLE="$(find "$HOME/.gradle/wrapper/dists" \
    -type f -path '*/gradle-*/bin/gradle' -perm -u+x 2>/dev/null \
    | sort -V | tail -n 1)"

  if [[ -z "$INSTALLED_GRADLE" ]]; then
    echo "No installed Gradle binary was found under ~/.gradle/wrapper/dists." >&2
    exit 2
  fi

  export GRADLE_USER_HOME="$BUILD_HOME/gradle"
  # GRADLE_RO_DEP_CACHE points to the directory containing modules-2.
  export GRADLE_RO_DEP_CACHE="$HOME/.gradle/caches"
  GRADLE_COMMAND=("$INSTALLED_GRADLE" "--offline")
fi

# In-process Kotlin compilation prevents daemon marker writes under the user's
# protected Library/Application Support directory.
exec "${GRADLE_COMMAND[@]}" \
  --no-daemon \
  -Pkotlin.compiler.execution.strategy=in-process \
  :app:assembleDebug \
  "$@"
