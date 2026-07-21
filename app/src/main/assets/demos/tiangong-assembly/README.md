# Tiangong Assembly Lab demo

Standalone, single-file 2.5D interaction prototype for a hardware-conscious
spacecraft assembly game.

## Open locally

Serve `app/src/main/assets` and open:

`http://127.0.0.1:5173/demos/tiangong-assembly/`

The demo uses transparent WebP renders prepared from the original Blender
model. Every module shares one fixed orthographic camera, lighting rig and
physical scale. Completed-frame layer renders align on the same 1600 × 1000
canvas, allowing the station to assemble without shipping a second realtime
3D renderer or physics engine. It tests the core product loop:

- tap a component and then its socket;
- drag a component into a socket with generous snap tolerance;
- use real spacecraft thumbnails, a selected-module preview and exploded connection paths;
- switch between Guided labels/targets and an Expert view;
- install Tianhe before dependent modules;
- receive incorrect-port feedback and hints;
- track completion, mistakes, time and score;
- reset and replay entirely offline.

This route is isolated from the main Aero navigation and can be removed or
iterated without changing the production viewer.

The production viewer now opens this route inside its full-screen assembly
layer. When embedded, the lab reserves top-right header space for the parent
viewer's Back control while keeping its standalone layout unchanged.

## Render assets

`assets/components` contains centered 1024 × 1024 draggable pieces.
`assets/layers` contains aligned 1600 × 1000 completed-position layers.
`assets/tiangong-exploded.webp` is the opening guide and
`assets/tiangong-complete.webp` is the completion comparison.
