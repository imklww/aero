# Tiangong 2.5D assembly assets

Prepared from the original `tiangong-space-station.blend` source without modifying it.

## Blender setup

- Working file: `tiangong-assembly-2.5d.blend`
- Editable archive: retained outside Git; restore `tiangong-assembly-2.5d.blend.zip` from private project storage before editing
- Camera: fixed orthographic 2.5D view
- Background: transparent
- Lighting: one shared three-area-light setup for every render
- Animation: frame 1 is exploded; frame 250 is assembled
- Game modules: Tianhe, Wentian, Mengtian, Tianzhou, and Shenzhou
- The source model's second Shenzhou craft is excluded from the five-part game setup.

## Exported assets

- `assets/components/*.webp`: 1024 × 1024 RGBA component renders using a shared camera scale
- `assets/tiangong-exploded.webp`: 1600 × 1000 RGBA first-frame reference
- `assets/tiangong-complete.webp`: 1600 × 1000 RGBA completion reference

The renders contain no text, glow, ground plane, or UI interaction effects. Hover, selection, snapping, and success effects should be applied in the game layer.

## Regeneration

The scripts in `tools/blender` prepare and render the assets:

- `prepare_tiangong_2_5d.py`
- `render_tiangong_game_assets.py`
- `inspect_tiangong.py`

The uncompressed working file, Blender's automatic `.blend1` backup, and the
lossless ZIP remain outside Git because the editable files exceed GitHub's
per-file limit.
