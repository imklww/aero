# Known issues

## Viewer controls

- Pinch zoom in the Android WebView is not working reliably.
- Trackpad/two-finger wheel zoom in the Android emulator is not working.
- These controls work in the standalone browser, so the unresolved problem is
  specific to Android WebView/emulator input handling.
- The old JavaScript wheel fallback was removed during the home/detail cleanup
  because it was being registered more than once and was not solving the issue.

## Performance

- `models/tiangong-1.glb` is approximately 83 MB and remains too heavy for the
  intended low-performance digital-whiteboard target.

## Deferred

- Back-facing hotspot hiding remains opt-in and requires accurate normals per
  hotspot before it should be enabled broadly.
