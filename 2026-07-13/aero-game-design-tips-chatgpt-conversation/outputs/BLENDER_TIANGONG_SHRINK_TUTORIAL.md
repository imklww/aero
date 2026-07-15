# Tiangong: Blender Mobile-Optimization Tutorial

This tutorial is tailored to the current `tiangong-1.glb`:

- 83.45 MB total
- 61.37 MB embedded PNG textures
- 21.16 MB non-image buffers
- approximately 909,882 triangles
- 1,217 meshes/nodes
- 41 textures and 20 materials

The first target should be a 15–30 MB model with roughly 300K–450K triangles.

## 1. Protect the source and coordinate system

1. Duplicate `tiangong-1.glb` and keep the original unchanged.
2. Open Blender.
3. Select **File → Import → glTF 2.0 (.glb/.gltf)**.
4. Import the duplicate.
5. Immediately select **File → Save As** and save `tiangong-web-working.blend`.
6. Do not recenter the complete model, use **Set Origin → Geometry to Origin**, or scale/move the full model.

The web hotspots and camera targets use the GLB's local coordinates. Global origin, position, rotation, and scale changes can move every hotspot.

## 2. Record a baseline

1. In the 3D Viewport, open **Overlays**.
2. Enable **Statistics**.
3. Record the object, vertex, face, and triangle counts.
4. Take screenshots of the exterior from the same angles used by the app.

## 3. Separate exterior and interior when possible

The best architecture is:

```text
tiangong-exterior.glb
tiangong-interior.glb
```

Keep the exterior in the normal detail viewer. Load the interior only when a visitor starts an interior tour.

In Blender:

1. Create collections named `EXTERIOR` and `INTERIOR`.
2. Move internal walls, equipment, seats, screens, and hidden cabin details into `INTERIOR`.
3. Hide `INTERIOR` before exporting the exterior version.
4. Keep docking ports, solar arrays, station modules, antennas, radiators, and the major silhouette in `EXTERIOR`.

## 4. Remove invisible and tiny geometry

Delete only details that are not needed for a hotspot, silhouette, close-up, or future interior tour:

- hidden internal faces;
- duplicate objects;
- tiny screws, bolts, cable clips, and labels;
- excessive bevel segments;
- unseen backs of permanently closed assemblies;
- unused cameras and lights.

Use **Numpad /** for Local View while checking a part. Use Wireframe view to find hidden layers.

## 5. Reduce geometry with Decimate

Work on a few high-poly objects at a time, not the entire scene blindly.

1. Select a high-detail mesh.
2. Open **Modifier Properties**.
3. Choose **Add Modifier → Generate → Decimate**.
4. Use **Collapse** mode.
5. Start with **Ratio 0.70**.
6. Inspect silhouette edges, docking rings, solar panels, and UV seams.
7. If acceptable, try **0.50**.
8. Apply the modifier only after checking the result.

Suggested ratios:

| Part | Starting ratio |
|---|---:|
| Main cylindrical modules | 0.55–0.70 |
| Docking rings and large mechanical parts | 0.65–0.80 |
| Flat solar-panel supports | 0.35–0.55 |
| Interior equipment | 0.30–0.50 |
| Tiny background details | delete or 0.15–0.30 |

For mostly flat hard-surface pieces, try **Decimate → Planar** with a small angle limit. Preserve material, seam, sharp, and UV boundaries where necessary.

Aim first for 450K triangles. If quality remains good, create a second version near 300K.

## 6. Clean individual meshes

For safe candidates only:

1. Enter Edit Mode.
2. Select all.
3. Use **Mesh → Clean Up → Merge by Distance** to remove true duplicate vertices.
4. Use **Limited Dissolve** on flat panels when it does not damage UV/material boundaries.
5. Check shading and UVs immediately afterward.

Do not merge everything into one mesh. Keep major logical modules manageable, but reduce the current 1,217-object count by joining static objects that share a material and do not need separate animation or mesh picking.

The current hotspot system uses coordinates, so it does not require each tiny object to remain separately clickable.

## 7. Reduce texture size—the largest win

Textures account for about 74% of the current GLB.

In Blender's Image Editor:

1. Select an image from the image dropdown.
2. Use **Image → Resize**.
3. Resize according to its role.
4. Use **Image → Save As** if working with external images, or ensure the resized packed image is saved into the `.blend`.

Recommended limits:

| Texture | Target |
|---|---:|
| Main body/base color | 2048×2048 |
| Solar-panel base color | 2048×2048 |
| Important close-up normal map | 2048×2048 |
| Secondary normal maps | 1024×1024 |
| Metallic/roughness maps | 1024×1024 |
| Interior/background equipment | 512–1024 |
| Small emissive screens | 512–1024 |

Prioritize these current images:

- `GoldTricotFoilFabric_normal` — 10.01 MB
- `ModernSpaceSuitFabric_normal` — 9.09 MB
- `ModernSpaceSuitFabric` metallic/roughness — 5.64 MB
- `Poliigon_MetalPaintedMatte_7037_Normal` — 5.10 MB
- `GoldTricotFoilFabric` base color/opacity — 4.16 MB

Do not save normal, roughness, metallic, or opacity maps as lossy JPEG. Keep them lossless during Blender editing, then convert the exported GLB to KTX2.

## 8. Simplify materials

1. Remove unused material slots.
2. Replace visually identical materials with one shared material.
3. Reuse the same white hull, dark metal, solar, and foil materials where possible.
4. Keep transparency only where visually necessary.
5. Verify that normal-map Image Texture nodes use **Non-Color** color space.

Twenty materials is reasonable, so texture size and object count are higher priorities than aggressive material reduction.

## 9. Export a clean GLB

1. Hide any collection that should not be exported.
2. Select **File → Export → glTF 2.0**.
3. Set **Format: glTF Binary (.glb)**.
4. Enable **Visible Objects** or **Selected Objects**, depending on the collection workflow.
5. Enable **Apply Modifiers**.
6. Keep **Y Up** enabled.
7. Disable cameras, lights, and animation export when unused.
8. Export as `tiangong-clean.glb`.

Do not overwrite the current app model yet.

## 10. Apply web/mobile compression

Use native `gltfpack` after Blender export.

Compression-only test:

```bash
gltfpack -i tiangong-clean.glb -o tiangong-web.glb -cc -tc
```

If Blender geometry was not simplified enough:

```bash
gltfpack -i tiangong-clean.glb -o tiangong-web-50.glb -cc -tc -si 0.5
```

`-cc` applies meshopt compression, `-tc` converts textures to KTX2/Basis, and `-si 0.5` targets half the input triangle count.

## 11. Test without replacing the production model

1. Copy the candidate into `app/src/main/assets/models/` under a new name.
2. Temporarily change the model `src` in `tiangong.json`.
3. Verify all five hotspots.
4. Verify every camera target and zoom limit.
5. Inspect solar-panel edges, docking rings, normal maps, transparency, and interior media.
6. Test browser and Android WebView.
7. Compare loading time, APK size, memory use, and appearance.

Only replace `tiangong-1.glb` after this comparison passes.
