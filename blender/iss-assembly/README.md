# ISS 2.5D assembly prototype

Prepared from the packaged `app/src/main/assets/models/ISS/ISS 2.glb`.

## Prototype grouping

- Russian segment: PMA-1, Zarya, Zvezda, Pirs, Poisk, and Rassvet
- Central core: Unity, Destiny, Z1/S0, robotics, Quest, Tranquility, Cupola,
  PMA-3, and the permanent logistics module
- International labs: Harmony/PMA-2, Columbus, Kibo, and attached experiments
- Port truss: P1/P3/P4/P5/P6, related carriers, hinges, and solar arrays
- Starboard truss: S1/S3/S4/S5/S6, related carriers, hinges, and solar arrays

The imported source hierarchy remains hidden and untouched. The visible game
geometry is duplicated into five independently animated roots. Frame 1 is
exploded and frame 250 is assembled.

The full-size assembled layers retain one common camera and physical scale.
Each draggable component card is framed independently so the much smaller
pressurized segments remain usable beside the long solar-array trusses.

## Regeneration

```sh
/Applications/Blender.app/Contents/MacOS/Blender \
  --factory-startup --background \
  --python tools/blender/prepare_iss_2_5d.py

/Applications/Blender.app/Contents/MacOS/Blender \
  --factory-startup --background \
  --python tools/blender/render_iss_game_assets.py
```

## Licence limitation

The source model is credited as CC BY-ND 4.0. These separated and exploded
renders are a local technical prototype only. Do not publish or package them
without permission from the model creator or replacement with a model whose
licence permits adaptations.
