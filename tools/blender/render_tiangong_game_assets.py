import os

import bpy
from mathutils import Vector


SOURCE = "/Users/komac./Documents/Codex/blender/tiangong-assembly/tiangong-assembly-2.5d.blend"
OUTPUT_DIR = "/Users/komac./Documents/Codex/blender/tiangong-assembly/assets"
COMPONENT_DIR = os.path.join(OUTPUT_DIR, "components")
LAYER_DIR = os.path.join(OUTPUT_DIR, "layers")

PARTS = ("tianhe", "wentian", "mengtian", "tianzhou", "shenzhou")
FIRST_FRAME = 1
FINAL_FRAME = 250
REFERENCE_MARGIN = 1.12


def object_corners(objects):
    corners = []
    for obj in objects:
        if obj.type == "MESH":
            corners.extend(obj.matrix_world @ Vector(corner) for corner in obj.bound_box)
    return corners


def projected_bounds(camera, corners):
    inverse = camera.matrix_world.inverted()
    points = [inverse @ corner for corner in corners]
    xs = [point.x for point in points]
    ys = [point.y for point in points]
    return min(xs), max(xs), min(ys), max(ys)


def center_camera(camera, base_location, corners):
    camera.location = base_location
    bpy.context.view_layer.update()
    left, right, bottom, top = projected_bounds(camera, corners)
    local_right = camera.matrix_world.to_3x3() @ Vector((1.0, 0.0, 0.0))
    local_up = camera.matrix_world.to_3x3() @ Vector((0.0, 1.0, 0.0))
    camera.location += local_right * ((left + right) * 0.5)
    camera.location += local_up * ((bottom + top) * 0.5)
    bpy.context.view_layer.update()


def set_visible_parts(objects, selected_parts):
    for obj in objects:
        part = obj.get("aero_game_part")
        if part:
            obj.hide_render = part not in selected_parts


def configure_output(scene, width, height, filepath):
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.filepath = filepath
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.quality = 88


def render_reference(scene, camera, objects, frame, filepath):
    scene.frame_set(frame)
    bpy.context.view_layer.update()
    set_visible_parts(objects, set(PARTS))
    # Measure everything that will actually render so inherited meshes from the
    # source hierarchy are included in the wide reference framing.
    visible = [
        obj for obj in scene.objects
        if obj.type == "MESH" and not obj.hide_render and not obj.hide_get()
    ]
    corners = object_corners(visible)
    center_camera(camera, base_camera_location, corners)
    left, right, bottom, top = projected_bounds(camera, corners)
    aspect = 1600 / 1000
    # Blender's orthographic scale describes the horizontal camera span. The
    # vertical content therefore needs to be multiplied by the image aspect.
    camera.data.ortho_scale = max(right - left, (top - bottom) * aspect) * REFERENCE_MARGIN
    configure_output(scene, 1600, 1000, filepath)
    bpy.ops.render.render(write_still=True)


os.makedirs(COMPONENT_DIR, exist_ok=True)
os.makedirs(LAYER_DIR, exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=SOURCE)
scene = bpy.context.scene
camera = bpy.data.objects["AERO_2_5D_CAMERA"]
base_camera_location = camera.location.copy()
game_objects = [obj for obj in scene.objects if obj.get("aero_game_part")]

scene.frame_set(FIRST_FRAME)
bpy.context.view_layer.update()

# Measure every part from the same camera orientation and use the largest
# projected footprint for all five canvases, preserving their relative scale.
part_corners = {}
part_required_scales = {}
for part in PARTS:
    members = [obj for obj in game_objects if obj.get("aero_game_part") == part]
    corners = object_corners(members)
    part_corners[part] = corners
    left, right, bottom, top = projected_bounds(camera, corners)
    part_required_scales[part] = max(right - left, top - bottom)

shared_scale = max(part_required_scales.values()) * 1.14

for part in PARTS:
    set_visible_parts(game_objects, {part})
    center_camera(camera, base_camera_location, part_corners[part])
    camera.data.ortho_scale = shared_scale
    filepath = os.path.join(COMPONENT_DIR, f"{part}.webp")
    configure_output(scene, 1024, 1024, filepath)
    bpy.ops.render.render(write_still=True)
    print("AERO_COMPONENT", part, filepath, "source_scale", round(part_required_scales[part], 4))

render_reference(
    scene,
    camera,
    game_objects,
    FIRST_FRAME,
    os.path.join(OUTPUT_DIR, "tiangong-exploded.webp"),
)
render_reference(
    scene,
    camera,
    game_objects,
    FINAL_FRAME,
    os.path.join(OUTPUT_DIR, "tiangong-complete.webp"),
)

# The completed-frame layers share the exact camera and canvas used by the
# completion render. Stacking them in the browser reconstructs the station as
# each correctly docked component becomes visible.
for part in PARTS:
    set_visible_parts(game_objects, {part})
    filepath = os.path.join(LAYER_DIR, f"{part}.webp")
    configure_output(scene, 1600, 1000, filepath)
    bpy.ops.render.render(write_still=True)
    print("AERO_LAYER", part, filepath)

scene.frame_set(FIRST_FRAME)
set_visible_parts(game_objects, set(PARTS))
print("AERO_SHARED_COMPONENT_SCALE", round(shared_scale, 4))
print("AERO_ASSET_DIR", OUTPUT_DIR)
