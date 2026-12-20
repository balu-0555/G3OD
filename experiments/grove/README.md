# Summer linden | Feasibility 02

20 December 2026. Isolated experiment on Ryzen 5 5500U and Radeon integrated graphics, Windows 11 reference laptop. No production dependencies. Original geometry and a purpose-built GLB writer keep this probe independent of any decision on the seven candidate libraries. Use a maintained exporter for the product if it passes the same checks.

![Single tree imported into Godot](Linden.png)
![Repeated tree imported into Godot](Grove.png)

## Repeat the checks

From this directory with Node 24, Chrome and Godot 4.5.1 on PATH (substitute your Godot executable for godot). The Chrome runner defaults to the Windows install path. Set CHROME to override it. Run only in a trusted local environment.

1. Run `node make.mjs` to assert bounds, triangle budget and finite coordinates and write the fixtures. Shape, colour and placement use separate seeded streams.
2. Run `godot --headless --editor --import` then `godot --headless --script verify.gd`. Expect two PASS lines and exit code zero. See [recorded output](verification.txt).
3. Run `godot --script render.gd` on a graphics-capable machine to regenerate the images. Preview lighting, shadows and floor exist only in this script.
4. Run `node bench.mjs` to serve the fixture over loopback and launch a clean headless Chrome profile. Allow approximately three minutes. The runner replaces webgl.json. Temporary browser profile is outside Git.
5. Independently validate both binaries with Khronos gltf-validator 2.0.0-dev.3.10 using validateBytes. Recorded [tree](Linden.glb.report.json) and [grove](Grove.glb.report.json) reports have zero errors, warnings, hints and informational messages.

## Findings

[Linden.glb](Linden.glb) is 51,944 bytes and 472 triangles. [Grove.glb](Grove.glb) is 94,476 bytes and 94,400 placed triangles. The scene references one mesh from 200 named nodes. Positions, yaw and uniform scales vary. The arrangement is a deliberately regular test stand with some crown overlap. It does not test collision-free placement or species diversity.

Godot 4.5.1 stable f62fdbde1 imported both as PackedScenes. Tests compared all names and transforms with GLB data, checked 4 m height, base Y, colour data, material use and mesh sharing, then moved one node independently. The initial geometry assertion found the tilted trunk ring 39 mm below ground. Flattening the first ring fixed it. Preview exposure was lowered after inspecting Godot captures.

| WebGL 2 run | Frames | Mean FPS | p95 interval |
| --- | ---: | ---: | ---: |
| 1 | 3599 | 59.98 | 18.5 ms |
| 2 | 3601 | 60.01 | 18.5 ms |
| 3 | 3601 | 60.01 | 17.2 ms |

[Raw intervals](webgl.json) measured by performance.now around requestAnimationFrame after 60 warmup frames. Chrome 159 headless, ANGLE D3D11, 1280 × 720, four samples, one instanced draw per frame, simple directional shading. A pixel readback checked for a nonempty frame before timing. Each orbit lasted 60 seconds. Performance meets the reference frame interval target for this isolated workload. This measures browser frame scheduling, not GPU execution time or Godot FPS. No terrain, shadows, editor UI, live regeneration or CPU/GPU/RAM profiling in the timed run. No Three.js or browser offline install tested. Keep explicit export nodes and preview instancing as the next integration candidates.
