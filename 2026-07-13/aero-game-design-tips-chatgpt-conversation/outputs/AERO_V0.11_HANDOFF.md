# Aero v0.11 Handoff

## Status

The live Aero project has been upgraded from the verified v0.10 baseline to v0.11. The patch changed only the four intended files and did not delete or overwrite unrelated user files. All eight audited live files now match the completed v0.11 workspace snapshot byte-for-byte.

v0.11 addresses the target-board symptom where the Earth video renders but the centered Tiangong selector/hotspot layer is missing. It replaces critical CSS `inset` declarations with legacy-compatible explicit edges, gives the main/home layers explicit dimensions, preserves fallback values before newer CSS functions, and enables WebView inspection in debug APKs.

## Reapply or transfer

From a normal macOS Terminal:

```bash
chmod +x "/Users/komac./Documents/Codex/2026-07-13/aero-game-design-tips-chatgpt-conversation/outputs/apply-aero-v0.11.sh"
"/Users/komac./Documents/Codex/2026-07-13/aero-game-design-tips-chatgpt-conversation/outputs/apply-aero-v0.11.sh"
```

The live project is already updated. The installer is retained for transfer/recovery: it requires v0.10, performs a dry run before writing, is safe to rerun, and refuses an unknown baseline.

Then rebuild and reinstall the debug APK on the digital board. If normal Gradle execution is blocked by the AI sandbox, use the existing `build-aero-debug.sh` helper from a normal Terminal.

## Conversation requirements reconstructed from the project changelog

- Build a data-driven Tiangong museum viewer with JSON part content, configurable hotspots, media, camera focus, and reset.
- Use the looping Earth video as the home screen and load the large GLB only after selecting Tiangong.
- Keep the information panel closed until a part is selected; animate the home/detail and panel transitions.
- Show GLB loading progress, use cache-version query strings, and pause the Earth video around interactive controls and after selection.
- Remove model-viewer's initial interaction-prompt animation.
- Centralize default, limit, and per-part camera values in `tiangong-camera.json`.
- Add a persistent collapse/expand control and swipe-to-close behavior for the information panel.
- Add Q&A with Easy/Medium/Hard levels, nine questions, linked camera focus, and result-only answer handling.
- Add browser wheel zoom and Android WebView trackpad/mouse-wheel forwarding while preserving panel scrolling.
- Add Home navigation that clears selection/Q&A, removes hotspots, unloads the GLB, and resumes the Earth video.
- Add contextual Back navigation through Q&A; restore the prior part or a spacecraft overview.
- Make Reset non-destructive: reset/collapse without deleting available panel content; reserve full teardown for Home.
- Center the complete Tiangong selector at 50%/50% for all viewport sizes.
- Add legacy WebView layout fallbacks for boards that show the video but not the hotspot layer, plus debug WebView inspection.
- Inspect and document Tiangong GLB optimization; preserve the original model and recommend a Blender/gltfpack mobile pipeline.
- Diagnose the sandbox-only Android debug-signing/Kotlin/Gradle build failure without deleting or replacing the user's valid keystore.
- Re-check current progress, preserve user changes, identify dead/useless code, verify findings, and provide a complete handoff.

## Dead or unused code/assets found (not deleted)

Confirmed unreferenced runtime assets:

- `models/tiangong-2.glb` — about 84 MB.
- `models/tiangong_scaletest3x.glb` — about 94 MB.
- `models/tiangong_scaletest.glb` — 256 bytes (4 KB allocated on disk).
- `icons.svg` — no source/config reference.
- `data/catalog.json` — the current single-spacecraft page fetches Tiangong data directly and never loads the catalog.

Confirmed dead production code:

- `AeroTestScreen()` in `MainActivity.kt` is never called.

Development-only code that is live but not user-facing:

- `setupHotspotDevTools()` and `window.hotspotTools` are registered in every build. They are useful for console calibration, but can be debug-gated or removed from release builds.

Generated/local clutter:

- `.DS_Store` files under the project/assets tree.
- `build/`, `app/build/`, `.gradle/`, and `.kotlin/` are generated build state, not source. `app/build/` was about 1.1 GB during this audit.
- Workspace staging snapshots v0.8–v0.11 contain an accidental empty `assets/work/...` directory tree with symlinks back to four live assets. These links are not in the live project, patch, or v0.11 ZIP; avoid copying an entire staging snapshot into an Android assets directory.

The three unreferenced GLBs alone add roughly 178 MB to packaged assets. Remove them only after confirming they are not intentionally retained as manual comparison fixtures.

## Verification completed

- Confirmed the pre-change live eight-file baseline byte-for-byte matched the captured v0.10 snapshot.
- Confirmed v0.11 changes only four files: changelog, CSS, HTML, and `ModelViewerScreen.kt`.
- Confirmed every critical CSS `inset` declaration was replaced; newer `max()` and `color-mix()` declarations have earlier fallback declarations.
- Confirmed all three JSON files parse successfully.
- Confirmed the patch dry-runs and applies cleanly to a fresh v0.10 test copy.
- Confirmed the installer is idempotent and refuses a non-v0.10 baseline.
- Confirmed JavaScript syntax with the bundled Node.js runtime.
- Confirmed `:app:assembleDebug` succeeds both for an isolated v0.11 project copy and the live project (36 tasks; Kotlin compilation, resource/asset packaging, debug signing, DEX, and APK packaging all passed).
- Confirmed the rebuilt live APK embeds the v0.11 HTML and cache-version markers. APK SHA-1: `a0c13f72abbc0bf41016beabae03a6589862904a`.
- Confirmed all eight audited live files match the v0.11 snapshot after application.
- Target-board visual confirmation remains a deployment check: no ADB device was connected, and the browser-control runtime could not connect in this session.

## Recommended cleanup order

1. Install the rebuilt v0.11 APK and visually test it on the target board.
2. Remove the three unreferenced GLBs from packaged assets after owner confirmation; this is the largest immediate size reduction.
3. Remove `AeroTestScreen()`, `icons.svg`, and `catalog.json` if no planned catalog/icon work depends on them.
4. Debug-gate `hotspotTools` for release builds.
5. Delete generated build caches only when disk cleanup is desired; Gradle will recreate them.
