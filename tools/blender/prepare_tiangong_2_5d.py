import math
import os

import bpy
from mathutils import Vector


SOURCE = "/Users/komac./Downloads/13614/tiangong-space-station.blend"
OUTPUT_DIR = "/Users/komac./Documents/Codex/blender/tiangong-assembly"
PREVIEW_DIR = os.path.join(OUTPUT_DIR, "previews")
WORKING_BLEND = os.path.join(OUTPUT_DIR, "tiangong-assembly-2.5d.blend")

FIRST_FRAME = 1
FINAL_FRAME = 250
RESOLUTION = 1024


def descendants_including(root):
    return {root, *root.children_recursive}


def prefixed_hierarchies(objects, prefix):
    members = set()
    for obj in objects:
        if obj.name.startswith(prefix):
            members.update(descendants_including(obj))
    return members


def aim_at(obj, target):
    obj.rotation_euler = (target - obj.location).to_track_quat("-Z", "Y").to_euler()


def mesh_corners(objects):
    corners = []
    for obj in objects:
        if obj.type != "MESH" or obj.hide_render:
            continue
        corners.extend(obj.matrix_world @ Vector(corner) for corner in obj.bound_box)
    return corners


def projected_bounds(camera, corners):
    inverse = camera.matrix_world.inverted()
    local = [inverse @ corner for corner in corners]
    xs = [point.x for point in local]
    ys = [point.y for point in local]
    return min(xs), max(xs), min(ys), max(ys)


def create_area_light(collection, name, location, energy, size, target):
    data = bpy.data.lights.new(name=name, type="AREA")
    data.energy = energy
    data.shape = "DISK"
    data.size = size
    obj = bpy.data.objects.new(name, data)
    collection.objects.link(obj)
    obj.location = location
    aim_at(obj, target)
    return obj


os.makedirs(PREVIEW_DIR, exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=SOURCE)
scene = bpy.context.scene
station_root = bpy.data.objects["Tiangong Space Station"]

roots = {
    "mengtian": bpy.data.objects["mengtian main axis_265"],
    "shenzhou": bpy.data.objects["shenzhou main axis_318"],
    "shenzhou2": bpy.data.objects["shenzhou2 main axis_387"],
    "tianzhou": bpy.data.objects["tianzhou main axis_869"],
    "wentian": bpy.data.objects["wentian main axis_1129"],
}

members = {
    "tianhe": prefixed_hierarchies(scene.objects, "tianhe"),
    "mengtian": descendants_including(roots["mengtian"]),
    "wentian": descendants_including(roots["wentian"]),
    "tianzhou": descendants_including(roots["tianzhou"])
    | prefixed_hierarchies(scene.objects, "tianzhou"),
    "shenzhou": descendants_including(roots["shenzhou"])
    | prefixed_hierarchies(scene.objects, "shenzhou solar plate"),
}

# The source contains a second Shenzhou vehicle. The game uses one crew craft,
# so keep that alternate vehicle in the file but exclude it from game renders.
excluded = descendants_including(roots["shenzhou2"])

for obj in scene.objects:
    part = None
    if obj in excluded or obj.name.startswith("shenzhou2"):
        obj.hide_render = True
        obj.hide_viewport = True
        obj["aero_game_excluded"] = True
        continue
    if obj in members["tianhe"]:
        part = "tianhe"
    elif obj in members["mengtian"]:
        part = "mengtian"
    elif obj in members["wentian"]:
        part = "wentian"
    elif obj in members["tianzhou"] or obj.name.startswith("tianzhou"):
        part = "tianzhou"
    elif obj in members["shenzhou"] or obj.name.startswith("shenzhou solar plate"):
        part = "shenzhou"
    if part:
        obj["aero_game_part"] = part

# Remove any previous generated setup when the script is rerun.
old_collection = bpy.data.collections.get("AERO_2_5D_SETUP")
if old_collection:
    for obj in list(old_collection.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    bpy.data.collections.remove(old_collection)

setup = bpy.data.collections.new("AERO_2_5D_SETUP")
scene.collection.children.link(setup)

renderable = [
    obj
    for obj in scene.objects
    if obj.type == "MESH" and obj.get("aero_game_part") and not obj.hide_render
]

# Collect both ends of the source animation so one camera fits every frame.
all_corners = []
for frame in (FIRST_FRAME, FINAL_FRAME):
    scene.frame_set(frame)
    bpy.context.view_layer.update()
    all_corners.extend(mesh_corners(renderable))

minimum = Vector((
    min(point.x for point in all_corners),
    min(point.y for point in all_corners),
    min(point.z for point in all_corners),
))
maximum = Vector((
    max(point.x for point in all_corners),
    max(point.y for point in all_corners),
    max(point.z for point in all_corners),
))
center = (minimum + maximum) * 0.5
diagonal = (maximum - minimum).length

camera_data = bpy.data.cameras.new("AERO_2_5D_CAMERA")
camera_data.type = "ORTHO"
camera = bpy.data.objects.new("AERO_2_5D_CAMERA", camera_data)
setup.objects.link(camera)
camera.location = center + Vector((1.0, -1.0, 0.72)).normalized() * max(20.0, diagonal * 1.8)
aim_at(camera, center)
scene.camera = camera

# Center the projected union precisely, then choose an orthographic scale with
# enough transparent margin for glow and snap effects in the game.
left, right, bottom, top = projected_bounds(camera, all_corners)
local_right = camera.matrix_world.to_3x3() @ Vector((1.0, 0.0, 0.0))
local_up = camera.matrix_world.to_3x3() @ Vector((0.0, 1.0, 0.0))
camera.location += local_right * ((left + right) * 0.5)
camera.location += local_up * ((bottom + top) * 0.5)
left, right, bottom, top = projected_bounds(camera, all_corners)
camera_data.ortho_scale = max(top - bottom, right - left) * 1.12

create_area_light(
    setup,
    "AERO_KEY",
    center + Vector((8.0, -10.0, 12.0)),
    1500.0,
    10.0,
    center,
)
create_area_light(
    setup,
    "AERO_FILL",
    center + Vector((-10.0, -2.0, 5.0)),
    850.0,
    12.0,
    center,
)
create_area_light(
    setup,
    "AERO_RIM",
    center + Vector((2.0, 10.0, 8.0)),
    1100.0,
    9.0,
    center,
)

scene.frame_start = FIRST_FRAME
scene.frame_end = FINAL_FRAME
scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x = RESOLUTION
scene.render.resolution_y = RESOLUTION
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.color_depth = "8"
scene.render.image_settings.compression = 35
scene.render.use_file_extension = True

if scene.world:
    scene.world.use_nodes = True
    background = scene.world.node_tree.nodes.get("Background")
    if background:
        background.inputs["Color"].default_value = (0.012, 0.02, 0.04, 1.0)
        background.inputs["Strength"].default_value = 0.18

scene["aero_source"] = SOURCE
scene["aero_game_first_frame"] = FIRST_FRAME
scene["aero_game_final_frame"] = FINAL_FRAME
scene["aero_game_parts"] = "tianhe,wentian,mengtian,tianzhou,shenzhou"
scene["aero_camera_perspective"] = "fixed orthographic 2.5D"

scene.frame_set(FIRST_FRAME)
bpy.ops.wm.save_as_mainfile(filepath=WORKING_BLEND)

for frame, filename in (
    (FIRST_FRAME, "exploded-frame-001.png"),
    (FINAL_FRAME, "assembled-frame-250.png"),
):
    scene.frame_set(frame)
    scene.render.filepath = os.path.join(PREVIEW_DIR, filename)
    bpy.ops.render.render(write_still=True)

scene.frame_set(FIRST_FRAME)
bpy.ops.wm.save_as_mainfile(filepath=WORKING_BLEND)
print("AERO_WORKING_BLEND", WORKING_BLEND)
print("AERO_PREVIEW_DIR", PREVIEW_DIR)
print("AERO_RENDERABLE_MESHES", len(renderable))
print("AERO_CAMERA_ORTHO_SCALE", round(camera_data.ortho_scale, 4))
