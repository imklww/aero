# Tiangong GLB Optimization Report

Inspected source:

`app/src/main/assets/models/tiangong-1.glb`

## Current composition

| Metric | Current value |
|---|---:|
| GLB size | 83.45 MB |
| Embedded images | 61.37 MB |
| Non-image buffers | 21.16 MB |
| Images/textures | 41 |
| Materials | 20 |
| Meshes/nodes | 1,217 / 1,217 |
| Triangles | 909,882 |
| Animations | 0 |

Largest embedded textures:

- `GoldTricotFoilFabric_normal`: 10.01 MB PNG
- `ModernSpaceSuitFabric_normal`: 9.09 MB PNG
- `ModernSpaceSuitFabric` metallic/roughness: 5.64 MB PNG
- `Poliigon_MetalPaintedMatte_7037_Normal`: 5.10 MB PNG
- `GoldTricotFoilFabric` base color/opacity: 4.16 MB PNG

Textures are approximately 74% of the GLB, so texture work should come first.

## Recommended pipeline

1. Keep `tiangong-1.glb` unchanged as the master.
2. In Blender, remove hidden internal/tiny geometry that is not part of the museum experience.
3. Resize most textures to 1K or 2K. Reserve 2K for the main hull, solar panels, and close-view interior surfaces.
4. Reduce the two 9–10 MB normal maps first; they are the single largest easy win.
5. Reduce geometry from about 910K triangles toward:
   - 450K for a conservative first pass (`-si 0.5`).
   - 270K for a mobile-focused pass (`-si 0.3`).
6. Merge static objects/material regions where practical. Hotspots use coordinates, so they do not require all 1,217 meshes to remain separately selectable.
7. Convert textures to KTX2/Basis and compress geometry with meshopt.
8. Test the resulting GLB on the weakest intended Android device before replacing the current model.

## gltfpack commands

Compression without deliberate triangle reduction:

```bash
gltfpack \
  -i tiangong-1.glb \
  -o tiangong-web-compressed.glb \
  -cc \
  -tc
```

Conservative mobile simplification:

```bash
gltfpack \
  -i tiangong-1.glb \
  -o tiangong-web-50.glb \
  -cc \
  -tc \
  -si 0.5
```

More aggressive mobile simplification:

```bash
gltfpack \
  -i tiangong-1.glb \
  -o tiangong-web-30.glb \
  -cc \
  -tc \
  -si 0.3
```

Use `-tw` instead of `-tc` only if KTX2 causes compatibility problems. Do not use both as the primary texture path.

## Architecture improvement

If the model includes a detailed interior, split it into separately loaded assets:

```text
tiangong-exterior.glb
tiangong-interior.glb
```

Load the exterior for the normal detail screen. Load the interior only when the visitor selects an interior tour. This reduces initial download, parsing time, and GPU memory.

## Target

A reasonable first target is 15–30 MB for the exterior/detail GLB. This is an estimate; final size depends on texture resolution and simplification quality.

The current bundled model-viewer runtime contains KTX2, `KHR_texture_basisu`, and `EXT_meshopt_compression` support, but the optimized file must still be tested in the Android WebView.
