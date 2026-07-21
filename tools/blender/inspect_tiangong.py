import bpy


SOURCE = "/Users/komac./Downloads/13614/tiangong-space-station.blend"


bpy.ops.wm.open_mainfile(filepath=SOURCE)
scene = bpy.context.scene
root = bpy.data.objects.get("Tiangong Space Station")
module_names = (
    "mengtian main axis_265",
    "shenzhou main axis_318",
    "shenzhou2 main axis_387",
    "tianzhou main axis_869",
    "wentian main axis_1129",
)
modules = [bpy.data.objects[name] for name in module_names]

print("AERO_TOP_ROOT", root.name if root else None)
print("AERO_DIRECT_TIANHE_OBJECTS", len([obj for obj in root.children if obj.name.startswith("tianhe")]))
for obj in modules:
    descendants = list(obj.children_recursive)
    meshes = [child for child in descendants if child.type == "MESH"]
    action = obj.animation_data.action if obj.animation_data else None
    print(
        "AERO_MODULE",
        obj.name,
        "descendants",
        len(descendants),
        "meshes",
        len(meshes),
        "action",
        action.name if action else "-",
        "range",
        tuple(round(value, 2) for value in action.frame_range) if action else "-",
    )

for frame in (1, 30, 60, 120, 180, 250):
    scene.frame_set(frame)
    print("AERO_FRAME", frame)
    for obj in modules:
        location = obj.matrix_world.translation
        print(
            obj.name,
            "location",
            tuple(round(value, 3) for value in location),
            "rotation",
            tuple(round(value, 3) for value in obj.rotation_euler),
        )
