# Tiangong Assembly Lab demo

Standalone, single-file 2.5D interaction prototype for a hardware-conscious
spacecraft assembly game.

## Open locally

Serve `app/src/main/assets` and open:

`http://127.0.0.1:4173/demos/tiangong-assembly/`

The demo deliberately uses CSS-rendered station components rather than the
large GLB model. A fixed orbital perspective, raised surfaces, depth edges,
layered shadows and depth-based docking motion give it a 3D appearance without
adding another renderer or physics engine. It tests the core product loop:

- tap a component and then its socket;
- drag a component into a socket with generous snap tolerance;
- use a live selected-module preview and exploded connection paths;
- switch between Guided labels/targets and an Expert view;
- install Tianhe before dependent modules;
- receive incorrect-port feedback and hints;
- track completion, mistakes, time and score;
- reset and replay entirely offline.

This route is isolated from the main Aero navigation and can be removed or
iterated without changing the production viewer.

## Photo decision

A single disassembled-photo collage is not needed for the game pieces. It would
mix different scales, lighting and camera angles, making docking targets harder
to compare. The unified 2.5D schematic is clearer for assembly. If more visual
authenticity is needed later, add one licensed real photograph per module to the
information panel after selection or placement, not to the draggable pieces.
