extends SceneTree

func _initialize():
    call_deferred("run")

func run():
    var cam = Camera3D.new()
    root.add_child(cam)
    cam.projection = Camera3D.PROJECTION_ORTHOGONAL
    var env = Environment.new()
    env.background_mode = Environment.BG_COLOR
    env.background_color = Color("dbe8dc")
    env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
    env.ambient_light_color = Color("fffbf5")
    env.ambient_light_energy = 0.56
    cam.environment = env
    var sun = DirectionalLight3D.new()
    root.add_child(sun)
    sun.rotation_degrees = Vector3(-51,-36,0)
    sun.light_energy = 0.24
    sun.shadow_enabled = true
    sun.shadow_blur = 2
    var floor_mesh = MeshInstance3D.new()
    floor_mesh.mesh = PlaneMesh.new()
    floor_mesh.mesh.size = Vector2(150,150)
    floor_mesh.material_override = StandardMaterial3D.new()
    floor_mesh.material_override.albedo_color = Color("a9baa7")
    root.add_child(floor_mesh)
    for label in ["Linden","Grove"]:
        var scene = load("res://"+label+".glb").instantiate()
        root.add_child(scene)
        var single = label=="Linden"
        cam.size = 5.3 if single else 42.0
        cam.position = Vector3(4,4,9) if single else Vector3(21,43,52)
        cam.look_at(Vector3(0,1.97 if single else 0,0))
        for i in 10:
            await RenderingServer.frame_post_draw
        root.get_texture().get_image().save_png("res://"+label+".png")
        root.remove_child(scene)
        scene.free()
    quit()
