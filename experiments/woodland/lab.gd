extends SceneTree

var camera = Camera3D.new()
var sun = DirectionalLight3D.new()
var environment = Environment.new()
var groups = {}
var startup = Time.get_ticks_msec()

func _initialize():
    Engine.max_fps = 30
    call_deferred("run")

func load_scene():
    var gltf = GLTFDocument.new()
    var state = GLTFState.new()
    if gltf.append_from_file("res://Woodland.glb",state) != OK:
        return false
    var scene = gltf.generate_scene(state)
    if not scene:
        return false
    var nodes = scene.find_children("*","MeshInstance3D",true,false)
    for node in nodes:
        if not groups.has(node.mesh):
            groups[node.mesh] = []
        groups[node.mesh].append(node.transform)
    for mesh in groups:
        var batch = MultiMeshInstance3D.new()
        var data = MultiMesh.new()
        data.transform_format = MultiMesh.TRANSFORM_3D
        data.mesh = mesh
        data.instance_count = groups[mesh].size()
        for i in data.instance_count:
            data.set_instance_transform(i,groups[mesh][i])
        batch.multimesh = data
        root.add_child(batch)
    print("Imported nodes ",nodes.size()," batches ",groups.size())
    scene.free()
    return nodes.size()==1441 and groups.size()==8

func pose(at, target, fov):
    camera.position=at
    camera.look_at(target)
    camera.fov=fov

func run():
    if not load_scene():
        quit(1)
        return
    root.add_child(camera)
    root.add_child(sun)
    sun.rotation_degrees=Vector3(-44,-48,0)
    sun.light_color=Color("ffe5bb")
    sun.light_energy=0.32
    sun.shadow_enabled=true
    sun.directional_shadow_max_distance=85
    sun.shadow_bias=0.04
    environment.background_mode=Environment.BG_COLOR
    environment.background_color=Color("b3d9df")
    environment.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
    environment.ambient_light_color=Color("d5e6ff")
    environment.ambient_light_energy=0.63
    environment.fog_enabled=true
    environment.fog_light_color=Color("afcfc7")
    environment.fog_density=.009
    camera.environment=environment
    if "--bench" in OS.get_cmdline_user_args():
        await benchmark()
    else:
        pose(Vector3(3.9,2.1,6),Vector3(-2,1.55,-5),54)
        await capture("trail")
        pose(Vector3(14,19,24),Vector3(0,0,0),48)
        await capture("canopy")
    quit()

func capture(label):
    for i in 12:
        await RenderingServer.frame_post_draw
    root.get_texture().get_image().save_png("res://"+label+".png")

func orbit(t):
    camera.position=Vector3(23*sin(t),13,23*cos(t))
    camera.look_at(Vector3(0,1,0))
    camera.fov=55

func benchmark():
    orbit(0)
    await RenderingServer.frame_post_draw
    var report={"gpu":RenderingServer.get_video_adapter_name(),"first_frame_ms":Time.get_ticks_msec()-startup,
        "resolution":str(root.size),"runs":[]}
    for i in 12:
        await RenderingServer.frame_post_draw
    for k in 1:
        var samples=[]
        var start=Time.get_ticks_usec()
        var prev=start
        while prev-start<10000000:
            orbit(TAU*(prev-start)/10000000.0)
            await RenderingServer.frame_post_draw
            var now=Time.get_ticks_usec()
            samples.append(now-prev)
            prev=now
        var sorted=samples.duplicate()
        sorted.sort()
        var stats={"fps":samples.size()*1000000.0/(prev-start),"p95_ms":sorted[ceili(samples.size()*0.95)-1]/1000.0,
            "max_ms":sorted.back()/1000.0,"frame_count":samples.size(),"frame_us":samples,
            "render_memory_bytes":RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_VIDEO_MEM_USED)}
        print("FPS ",stats.fps," p95 ",stats.p95_ms)
        report.runs.append(stats)
        FileAccess.open("res://local-timing.json",FileAccess.WRITE).store_string(JSON.stringify(report))
