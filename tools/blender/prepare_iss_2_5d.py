import os
import re

import bpy
from mathutils import Vector


PROJECT_ROOT = "/Users/komac./Documents/Codex"
SOURCE = os.path.join(
    PROJECT_ROOT,
    "app/src/main/assets/models/ISS/ISS 2.glb",
)
OUTPUT_DIR = os.path.join(PROJECT_ROOT, "blender/iss-assembly")
WORKING_BLEND = os.path.join(OUTPUT_DIR, "iss-assembly-2.5d.blend")

FIRST_FRAME = 1
FINAL_FRAME = 250
REFERENCE_ASPECT = 1600 / 1000
REFERENCE_MARGIN = 1.12

PARTS = (
    "russian_segment",
    "central_core",
    "international_labs",
    "port_truss",
    "starboard_truss",
)

PORT_PATTERNS = (
    r"\bP1 Truss(?:_|$)",
    r"\bP3 Truss(?:_|$)",
    r"\bP4 Truss(?:_|$)",
    r"\bP5 Truss(?:_|$)",
    r"\bP6 Truss(?:_|$)",
    r"External Stowage Platform 2",
    r"Logistics Carrier \(ELC\) 1",
    r"Logistics Carrier \(ELC\) 3",
)

STARBOARD_PATTERNS = (
    r"\bS1 Truss(?:_|$)",
    r"\bS3 Truss(?:_|$)",
    r"\bS4 Truss(?:_|$)",
    r"\bS5 Truss(?:_|$)",
    r"\bS6 Truss(?:_|$)",
    r"External Stowage Platform 3",
    r"Logistics Carrier \(ELC\) 2",
    r"Logistics Carrier \(ELC\) 4",
    r"Alpha Magnetic Spectrometer",
    r"Enhanced ISS Boom Assembly",
)

RUSSIAN_PATTERNS = (
    r"Zarya",
    r"Zvezda",
    r"Pirs",
    r"Poisk",
    r"Rassvet",
    r"Pressurized Mating Adapter 1",
)

LAB_PATTERNS = (
    r"Harmony",
    r"Pressurized Mating Adapter 2",
    r"Columbus",
    r"RapidScat",
    r"Kibo",
    r"Robotic Arm",
    r"Exposed Platform",
    r"\bCATS\b",
    r"\bOCO3\b",
    r"\bECOStress\b",
)


def matches_any(text, patterns):
    return any(re.search(pattern, text, flags=re.IGNORECASE) for pattern in patterns)


def ancestor_names(obj):
    names = []
    current = obj
    while current is not None:
        names.append(current.name)
        current = current.parent
    return names


def classify_mesh(obj):
    names = ancestor_names(obj)
    joined = " | ".join(names)
    direct_group_name = obj.parent.name.lower() if obj.parent else ""

    if "_p_" in direct_group_name or direct_group_name.endswith("_p"):
        return "port_truss"
    if "_s_" in direct_group_name or direct_group_name.endswith("_s"):
        return "starboard_truss"
    if matches_any(joined, PORT_PATTERNS):
        return "port_truss"
    if matches_any(joined, STARBOARD_PATTERNS):
        return "starboard_truss"
    if matches_any(joined, RUSSIAN_PATTERNS):
        return "russian_segment"
    if matches_any(joined, LAB_PATTERNS):
        return "international_labs"
    return "central_core"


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


def center_camera(camera, base_location, corners):
    camera.location = base_location
    bpy.context.view_layer.update()
    left, right, bottom, top = projected_bounds(camera, corners)
    local_right = camera.matrix_world.to_3x3() @ Vector((1.0, 0.0, 0.0))
    local_up = camera.matrix_world.to_3x3() @ Vector((0.0, 1.0, 0.0))
    camera.location += local_right * ((left + right) * 0.5)
    camera.location += local_up * ((bottom + top) * 0.5)
    bpy.context.view_layer.update()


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


def remove_factory_objects():
    for obj in list(bpy.context.scene.objects):
        bpy.data.objects.remove(obj, do_unlink=True)


os.makedirs(OUTPUT_DIR, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
remove_factory_objects()
bpy.ops.import_scene.gltf(filepath=SOURCE)

scene = bpy.context.scene
source_meshes = [obj for obj in scene.objects if obj.type == "MESH"]
if not source_meshes:
    raise RuntimeError("The ISS GLB imported without any mesh objects.")

source_collection = bpy.data.collections.new("AERO_ISS_SOURCE")
scene.collection.children.link(source_collection)
for obj in list(scene.objects):
    for collection in list(obj.users_collection):
        collection.objects.unlink(obj)
    source_collection.objects.link(obj)

game_collection = bpy.data.collections.new("AERO_ISS_GAME_PARTS")
scene.collection.children.link(game_collection)
setup_collection = bpy.data.collections.new("AERO_2_5D_SETUP")
scene.collection.children.link(setup_collection)

part_roots = {}
for part in PARTS:
    root = bpy.data.objects.new(f"AERO_PART_{part.upper()}", None)
    root["aero_game_part"] = part
    game_collection.objects.link(root)
    part_roots[part] = root

game_meshes = []
part_counts = {part: 0 for part in PARTS}
for source_obj in source_meshes:
    part = classify_mesh(source_obj)
    duplicate = source_obj.copy()
    duplicate.data = source_obj.data
    duplicate.name = f"AERO_{part}_{source_obj.name}"
    duplicate["aero_game_part"] = part
    duplicate["aero_source_object"] = source_obj.name
    duplicate.hide_render = False
    duplicate.hide_viewport = False
    game_collection.objects.link(duplicate)
    world_matrix = source_obj.matrix_world.copy()
    duplicate.parent = part_roots[part]
    duplicate.matrix_world = world_matrix
    game_meshes.append(duplicate)
    part_counts[part] += 1

for obj in source_collection.objects:
    obj.hide_render = True
    obj.hide_viewport = True

bpy.context.view_layer.update()
assembled_corners = mesh_corners(game_meshes)
minimum = Vector((
    min(point.x for point in assembled_corners),
    min(point.y for point in assembled_corners),
    min(point.z for point in assembled_corners),
))
maximum = Vector((
    max(point.x for point in assembled_corners),
    max(point.y for point in assembled_corners),
    max(point.z for point in assembled_corners),
))
center = (minimum + maximum) * 0.5
diagonal = (maximum - minimum).length

camera_data = bpy.data.cameras.new("AERO_2_5D_CAMERA")
camera_data.type = "ORTHO"
camera = bpy.data.objects.new("AERO_2_5D_CAMERA", camera_data)
setup_collection.objects.link(camera)
camera.location = center + Vector((1.0, -1.0, 0.72)).normalized() * max(20.0, diagonal * 1.8)
aim_at(camera, center)
scene.camera = camera
bpy.context.view_layer.update()

screen_right = camera.matrix_world.to_3x3() @ Vector((1.0, 0.0, 0.0))
screen_up = camera.matrix_world.to_3x3() @ Vector((0.0, 1.0, 0.0))
exploded_offsets = {
    "russian_segment": (-screen_right * 0.30 - screen_up * 0.24) * diagonal,
    "central_core": Vector((0.0, 0.0, 0.0)),
    "international_labs": (screen_right * 0.30 - screen_up * 0.24) * diagonal,
    "port_truss": (-screen_right * 0.36 + screen_up * 0.24) * diagonal,
    "starboard_truss": (screen_right * 0.36 + screen_up * 0.24) * diagonal,
}

for part, root in part_roots.items():
    root.location = exploded_offsets[part]
    root.keyframe_insert(data_path="location", frame=FIRST_FRAME)
    root.location = Vector((0.0, 0.0, 0.0))
    root.keyframe_insert(data_path="location", frame=FINAL_FRAME)

all_corners = []
for frame in (FIRST_FRAME, FINAL_FRAME):
    scene.frame_set(frame)
    bpy.context.view_layer.update()
    all_corners.extend(mesh_corners(game_meshes))

base_camera_location = camera.location.copy()
center_camera(camera, base_camera_location, all_corners)
left, right, bottom, top = projected_bounds(camera, all_corners)
camera_data.ortho_scale = max(
    right - left,
    (top - bottom) * REFERENCE_ASPECT,
) * REFERENCE_MARGIN

create_area_light(
    setup_collection,
    "AERO_KEY",
    center + Vector((8.0, -10.0, 12.0)).normalized() * diagonal,
    1800.0,
    max(4.0, diagonal * 0.55),
    center,
)
create_area_light(
    setup_collection,
    "AERO_FILL",
    center + Vector((-10.0, -2.0, 5.0)).normalized() * diagonal,
    1050.0,
    max(5.0, diagonal * 0.68),
    center,
)
create_area_light(
    setup_collection,
    "AERO_RIM",
    center + Vector((2.0, 10.0, 8.0)).normalized() * diagonal,
    1350.0,
    max(4.0, diagonal * 0.6),
    center,
)

scene.frame_start = FIRST_FRAME
scene.frame_end = FINAL_FRAME
scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x = 1600
scene.render.resolution_y = 1000
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.file_format = "WEBP"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.quality = 88

if scene.world:
    scene.world.use_nodes = True
    background = scene.world.node_tree.nodes.get("Background")
    if background:
        background.inputs["Color"].default_value = (0.012, 0.02, 0.04, 1.0)
        background.inputs["Strength"].default_value = 0.16

scene["aero_source"] = SOURCE
scene["aero_source_license"] = "CC BY-ND 4.0; local prototype only"
scene["aero_game_first_frame"] = FIRST_FRAME
scene["aero_game_final_frame"] = FINAL_FRAME
scene["aero_game_parts"] = ",".join(PARTS)
scene["aero_camera_perspective"] = "fixed orthographic 2.5D"

scene.frame_set(FIRST_FRAME)
bpy.ops.wm.save_as_mainfile(filepath=WORKING_BLEND)

print("AERO_ISS_WORKING_BLEND", WORKING_BLEND)
print("AERO_ISS_SOURCE_MESHES", len(source_meshes))
print("AERO_ISS_GAME_MESHES", len(game_meshes))
print("AERO_ISS_PART_COUNTS", part_counts)
print("AERO_ISS_CAMERA_ORTHO_SCALE", round(camera_data.ortho_scale, 4))
