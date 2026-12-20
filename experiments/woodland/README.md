# Fern Hollow | Woodland feasibility 03

![Trail in Godot](trail.png)

This isolated 40 m square experiment uses deterministic terrain, one prior linden fixture, two new tree profiles, granite, hazel, grass and daisies. The 114-byte [recipe](recipe.json) requires the generator and that fixture. It is not a self-contained world. The generated GLB is 1,831,684 bytes. It contains 1,440 placements plus ground and 80,295 triangles. Godot 4.5.1 read 1,441 mesh nodes and grouped them into eight MultiMeshes for preview. The [validator](validator.json) reported zero errors or warnings.

## Reproduce

From the repository root use Node 24. No npm installation is required.

- Run `node experiments/woodland/check.mjs` for CPU-only tests and two independent exports. The resulting experiments/woodland/Woodland.glb is ignored by Git. Open it in a glTF viewer or import into Godot.
- For edited recipes use `node experiments/woodland/make.mjs`. The regression suite and Godot count checks assume the original fixture. Change one layer seed at a time. Restore the original recipe before comparing results.
- For the two stills use `godot --path experiments/woodland --script lab.gd` with Godot 4.5.1. Screenshots include preview fog, sunlight and shadows. These are outside the GLB.
- Optional Windows GPU probe from PowerShell 7 in a fresh session, using the full path to the non-console executable. Run `./experiments/woodland/profile.ps1 -Godot 'C:\path\Godot_v4.5.1-stable_win64.exe'`. Local results use the local- prefix. Close other demanding apps first. Skip on low battery or if the computer is hot. No thermal telemetry was collected.

## Layout and review

Tree selection depends on position, with more fir on the back and left. A continuous mask separates rocky outcrops from tree candidates. Rejection sampling controls spacing inside each family. Patch masks cluster ground cover. Each family owns its stream. Changing terrain projects unchanged horizontal positions onto the new triangle surface. Rerolls rebuild the exported scene, so stable results do not imply incremental computational cost.

The first render showed a stepped path edge. Warping the terrain grid to follow the trail resolved it. An obstructing canopy exposed insufficient trunk-only clearance. The final exclusion test uses conservative whole-mesh horizontal bounds against all segments of a 3 m corridor and a 5 m radius clearing. The visual dirt strip is narrower. This is geometric clearance, not navigation testing. Crowns and undergrowth can overlap outside exclusions. The current species transition is abrupt, the map boundary is exposed and the scene has no interactive editor.

![Upper view](canopy.png)

[CPU checks](checks.txt) cover recipe replay, unique IDs, mesh radii, 12,800 triangle centroids, 30 rerolls per family for exclusions, one full unaffected-layer comparison per family, density reductions, terrain reprojection and byte-identical GLB output. The tests do not cover all possible seeds or cross-version reproduction.

## Measured on 20 December 2026

Windows 11, Ryzen 5 5500U, Radeon integrated graphics, 16 GB, Godot 4.5.1 Compatibility renderer, 1280 × 720 hidden window, directional shadows, fog and 4× MSAA. Frame intervals use frame_post_draw wall time. No comparison to Chrome FPS is implied.

| Test | Mean FPS | P95 interval | Mean / peak busiest Godot GPU engine | Peak process working set |
| --- | ---: | ---: | ---: | ---: |
| Original three 60 s orbits | 225.7 / 221.7 / 215.5 | 5.07 / 5.23 / 5.56 ms | 97.1% / 99% | 194.4 MiB |
| Guarded 10 s orbit | 30.00 | 33.962 ms | 14.6% / 20% | 210.4 MiB |

The original uncapped run at 81b1c49 saturated the GPU. Do not repeat it. [Original frame data](timing.json) and [130 resource samples](profile.csv) are retained for audit. After the founder raised the load issue, the runner was capped at 30 FPS and shortened. [Guarded timing](guarded.json) and [eight samples](guarded.csv) showed mean Godot CPU of 1.76% normalized to the machine, peak system CPU of 53%, peak system GPU engine of 24% and minimum available memory of 6,962 MiB. The 33.3 ms p95 target was missed by 0.662 ms under the cap. Run durations differ. The second run is a smoke test only.

The profiler checks system load before launch and samples during the orbit, stopping on missing counters, CPU or GPU at 80%, available RAM below 2,560 MiB or Godot working set above 1 GiB. Counters are sampled about every 1.6 seconds and can miss spikes. Process working set includes shared pages. GPU percentages use the busiest engine, not a temperature or total power reading. The CPU checks ran separately from the guarded run. This is a custom fixture outside the planned large and stress configurations.
