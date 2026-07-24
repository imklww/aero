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

- The active `models/TG/TG_opt.glb` is approximately 23 MB. Its 41 embedded
  textures and roughly 910,000 triangles still expand well beyond the
  compressed file size at runtime, so it remains heavy for the intended
  low-performance digital-whiteboard target.

## Deferred

- Back-facing hotspot hiding remains opt-in and requires accurate normals per
  hotspot before it should be enabled broadly.
