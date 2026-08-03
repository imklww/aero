# Known issues

## Viewer controls

- Two-finger pinch zoom for the 3D model works in the standalone web viewer,
  but not in the embedded Android WebView, regardless of Android/API version.
- The model inspection page therefore provides a vertical zoom bar as the
  consistent touch fallback on Android.
- Trackpad/two-finger wheel zoom in the Android emulator is not working.
- These controls work in the standalone browser, so the unresolved problem is
  specific to Android WebView/emulator input handling.
- The old JavaScript wheel fallback was removed during the home/detail cleanup
  because it was being registered more than once and was not solving the issue.

## Performance

- The approved mobile ISS derivative is now the active protected asset at
  8,619,196 bytes (8.2 MiB), down from 36,385,992 bytes (34.7 MiB). It contains
  129,958 triangles across 29 meshes and uses WebP textures compatible with
  the bundled Chrome 83-era viewer.
- Protected GLBs now use an account-scoped persistent AES-GCM cache whose
  non-exportable key is stored in Android Keystore. The app rechecks live
  entitlement, version, byte size, and SHA-256 before reuse; an already
  authorized account may use its own cached copy while the service is
  temporarily unavailable.
- `model-viewer` still parses and uploads the GLB again after its own
  in-memory model is released. Raising its internal cache above zero remains
  deferred until device-memory testing confirms that retaining a model does
  not destabilize the Android 11 board.

## Deferred

- Back-facing hotspot hiding remains opt-in and requires accurate normals per
  hotspot before it should be enabled broadly.
