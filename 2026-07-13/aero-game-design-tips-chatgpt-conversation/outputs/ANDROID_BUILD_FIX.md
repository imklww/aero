# Android debug signing fix

## Cause

The existing `~/.android/debug.keystore` is valid. The build is failing because the restricted AI environment cannot write to:

- `~/.android`, used by Android Gradle Plugin for debug signing state;
- `~/Library/Application Support/kotlin/daemon`, used by the Kotlin compiler daemon;
- potentially Gradle cache lock files under `~/.gradle`.

Deleting the valid debug keystore or changing release signing is unnecessary.

## Run the safe build wrapper

Run this from the macOS Terminal or Android Studio terminal, outside the restricted AI runner:

```bash
chmod +x "/Users/komac./Documents/Codex/2026-07-13/aero-game-design-tips-chatgpt-conversation/outputs/build-aero-debug.sh"
"/Users/komac./Documents/Codex/2026-07-13/aero-game-design-tips-chatgpt-conversation/outputs/build-aero-debug.sh"
```

The script:

1. creates a writable build home under the Codex workspace;
2. copies the existing debug keystore there without altering the original;
3. sets `ANDROID_USER_HOME` to that writable directory;
4. redirects Kotlin daemon run files and temporary files;
5. compiles Kotlin in-process;
6. uses the installed Gradle binary and read-only dependency cache when `~/.gradle` is sandboxed;
7. runs `:app:assembleDebug` without changing app code.

## Android Studio

An ordinary Android Studio build launched outside the AI sandbox should continue using the existing valid `~/.android/debug.keystore`. If Android Studio itself reports the same error, add this environment variable to the Gradle run configuration:

```text
ANDROID_USER_HOME=/Users/komac./Documents/Codex/2026-07-13/aero-game-design-tips-chatgpt-conversation/work/android-build-home/android
```

Also add this Gradle argument:

```text
-Pkotlin.compiler.execution.strategy=in-process
```

The helper keeps new Gradle locks and transforms under the writable build home. It does not modify the user's existing Gradle cache.

## AI-runner limitation confirmed

The signing and Kotlin write errors are resolved by the redirected directories. This particular AI sandbox then blocks the local UDP socket Gradle uses for file-lock contention handling, causing:

```text
Could not create service of type FileLockContentionHandler
java.net.SocketException: Operation not permitted
```

Gradle creates that listener even for a single-use/no-daemon build. Run the helper in the normal macOS Terminal, or grant the AI runner local socket/network permission. This is an execution-sandbox limitation, not an Aero source or signing defect.
