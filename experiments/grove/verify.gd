extends SceneTree

func _initialize():
    for name in ["Linden","Grove"]:
        if not check(name):
            printerr("Failed ", name)
            quit(1)
            return
    quit(0)

func check(label):
    var path = "res://" + label + ".glb"
    var file = FileAccess.open(path,FileAccess.READ)
    file.seek(12)
    var size = file.get_32()
    file.seek(20)
    var doc = JSON.parse_string(file.get_buffer(size).get_string_from_utf8())
    var packed = load(path)
    if not packed is PackedScene:
        return false
    var scene = packed.instantiate()
    var nodes = scene.find_children("*","MeshInstance3D",true,false)
    if scene is MeshInstance3D:
        nodes.push_front(scene)
    var count = 1 if label == "Linden" else 200
    if nodes.size() != count or doc.nodes.size() != count:
        return false
    var mesh = nodes[0].mesh
    var box = mesh.get_aabb()
    var arrays = mesh.surface_get_arrays(0)
    var material = mesh.surface_get_material(0)
    var triangles = mesh.get_faces().size()/3
    print(label, " nodes=",nodes.size()," mesh bounds=",box," triangles=",triangles," material=",material," colors=",arrays[Mesh.ARRAY_COLOR].size())
    if abs(box.position.y)>0.001 or abs(box.size.y-4)>0.001 or triangles!=472:
        return false
    if not material.vertex_color_use_as_albedo or arrays[Mesh.ARRAY_COLOR].size()==0:
        return false
    var by_name = {}
    for node in nodes:
        by_name[str(node.name)] = node
    for item in doc.nodes:
        if not by_name.has(item.name):
            print("Unexpected node ",nodes[0].name)
            return false
        var node = by_name[item.name]
        var t = item.get("translation",[0,0,0])
        var q = item.get("rotation",[0,0,0,1])
        var s = item.get("scale",[1,1,1])
        var expected = Basis(Quaternion(q[0],q[1],q[2],q[3])).scaled(Vector3(s[0],s[1],s[2]))
        if node.mesh!=mesh or not node.position.is_equal_approx(Vector3(t[0],t[1],t[2])) or not node.basis.is_equal_approx(expected):
            print("Mismatch ",item.name)
            return false
    if count>1:
        var other = nodes[1].transform
        nodes[0].position.x+=1
        if nodes[1].transform!=other:
            return false
    scene.free()
    print("PASS ",label)
    return true
