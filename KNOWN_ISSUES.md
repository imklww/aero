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

- The active protected ISS model is 36,385,992 bytes (34.7 MiB), compared with
  6,656,420 bytes (6.35 MiB) for Tiangong. On the first open in each app
  process, the protected-asset path downloads the complete ISS blob, verifies
  its SHA-256 digest, encrypts it into the process cache, and decrypts it again
  while serving it to the WebView. `model-viewer` must then parse and upload
  the full GLB. The process cache is deleted after restart, so this setup cost
  repeats.
- A much smaller local ISS derivative exists, but the supplied ISS asset is
  licensed CC BY-ND 4.0. The derivative must not replace the served model
  without permission or a replacement asset whose licence permits adaptation.

### ISS loading reduction path

1. The largest improvement is to obtain permission for a mobile derivative or
   replace the source with an asset whose licence permits adaptation. The
   tested WebP candidate is 5,855,248 bytes, about 84% smaller than the active
   36,385,992-byte model, and reduces geometry to 167,833 triangles and 29 draw
   calls.
2. Independently of the model licence, replace the process-only encrypted
   cache with an account-scoped persistent encrypted cache backed by Android
   Keystore. Store the asset version, byte size, and SHA-256 beside it and
   re-check entitlement before reuse. This removes the complete download,
   hashing, and encryption phase on later app launches, although WebGL parsing
   still remains.
3. Prefetch `iss-model` on an I/O coroutine after authentication and an idle
   delay. This moves the first download off the user's click path, but should
   be optional or network-aware because it consumes 34.7 MiB.
4. After device-memory testing, raise `model-viewer`'s current cache size from
   zero to one so reopening the same station does not immediately repeat model
   parsing. This improves repeat visits rather than the first visit.

## Deferred

- Back-facing hotspot hiding remains opt-in and requires accurate normals per
  hotspot before it should be enabled broadly.
