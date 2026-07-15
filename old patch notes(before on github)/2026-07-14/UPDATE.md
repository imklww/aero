# Update — 2026-07-14

## Reconstructed changes

- Added offline compatibility work for Android System WebView 83.
- Investigated and preserved model-viewer 1.6.0, 1.9.2, and 1.12.1 packages
  and generated bundles for comparison.
- Added the legacy model-viewer 1.12.1 path used by older WebViews.
- Iterated on circular orbit timing, draggable debug behavior, loading, Home
  return behavior, hotspot panels, and model teardown.
- Captured VM verification states before and after the WebView fixes.

## Preserved evidence

- `cod/work/aero-webview83-fix/`
- `cod/work/model-viewer-compat/`
- `cod/work/aero-orbit-60s/`
- `cod/work/aero-debug-fix/`
- `cod/outputs/vm-test/`
- `cod/outputs/aero-debug-backup/`
