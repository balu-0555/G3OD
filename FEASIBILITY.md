# Technical evaluation 01 | Platform decision open

## Recommendation

Test a browser-first Three.js workflow before selecting a delivery target. Most reviewed generators use JavaScript or TypeScript and several already output Three geometry. A native engine adds porting work if we adopt those components. This is a fit argument, not measured superiority.

| Candidate | Why evaluate | Decision test |
| --- | --- | --- |
| Browser with Three.js and WebGL 2 | Direct candidate fit and [binary glTF exporter](https://threejs.org/docs/pages/GLTFExporter.html). | Install or cache explicitly, restart offline and exercise a previously unused export. [Service worker caching](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation) needs a recovery path. A local file probe does not verify this. |
| Cross-platform webview with same renderer | Reuse generation and viewport work if offline installation or file access proves unreliable. | Measure package plus runtime prerequisites, startup, GPU backend and file recovery on a clean account. Do not assume a wrapper improves rendering. |
| Godot native | [GLTFDocument](https://docs.godotengine.org/en/stable/classes/class_gltfdocument.html) supports writing scenes. Strong independent comparison if the web renderer or export fails. | Compare the same fixture, materials, pivots, named nodes and peak RAM. Account for generator port cost. [Web export](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html) adds WebAssembly and uses WebGL 2. |
| Babylon.js or custom native | Alternate renderer if a specific Three limitation emerges. | Require a reproducible blocker before spending time adapting Three-specific generators or building a native editor. Neither has been benchmarked. |

Next experiment after reuse clearance is one faceted tree, one shared mesh repeated 200 times and two GLBs. Check whether shared mesh references with independent named transforms survive Godot import. Compare instanced preview with explicit export nodes. Avoid baking repeated geometry unless necessary. A browser win requires offline restart, portable local recipes, reliable export and the reference performance gates. If first launch must work without ever connecting, prioritize a fully packaged alternative. Keep generator inputs and outputs independent of UI state.

## Source review

All seven pinned root licence files say MIT. Source links point to representative files and revision links to licence texts. Review was static and selective. No builds, dependency audits or integrated compatibility tests yet.

| Source | MIT revision | Finding and disposition |
| --- | --- | --- |
| [sly-codes/terrain-forge](https://github.com/sly-codes/terrain-forge/blob/fb2e3ea52114ec56a8f4ef5bd61b108696137c50/js/scatter.js) | [fb2e3ea5](https://github.com/sly-codes/terrain-forge/blob/fb2e3ea52114ec56a8f4ef5bd61b108696137c50/LICENSE) | Inspected noise, terrain, scatter, world-config, main and index. Seeded fields, instanced props and explicit disposal are relevant. Trees and rocks consume shared draws. Split streams before adaptation. The sample loads Three 0.160.0 from a CDN, incompatible as-is with offline use and below both vegetation peers. |
| [dgreenheck/ez-tree](https://github.com/dgreenheck/ez-tree/blob/dcf309bd86bd521083d9c70f01f2de45fdc7c457/src/lib/tree.js) | [dcf309bd](https://github.com/dgreenheck/ez-tree/blob/dcf309bd86bd521083d9c70f01f2de45fdc7c457/LICENSE) | 1.1.0 requires Three >=0.167. Tree geometry uses seeded RNG. Evaluate branch generation against a simplified faceted crown before accepting triangle cost. Demo texture notice identifies CC0 bark and project-licensed leaves. Verify exact shipped files separately. Start with procedural colours. |
| [jwagner/simplex-noise.js](https://github.com/jwagner/simplex-noise.js/blob/6bfff874f5f0efed6375a9bf27fbd39b3cec6b4e/simplex-noise.ts) | [6bfff874](https://github.com/jwagner/simplex-noise.js/blob/6bfff874f5f0efed6375a9bf27fbd39b3cec6b4e/LICENSE) | 4.0.3 has no declared runtime dependencies. First candidate for terrain. Pass a fresh seeded generator into createNoise2D because the default is Math.random. Pin algorithm and version in recipe metadata. |
| [ZyFou/ProceduralTerrains](https://github.com/ZyFou/ProceduralTerrains/blob/7eb6223a4301aab3342796f53631479d02a9e155/src/runtime/export/TerrainExport.js) | [7eb6223a](https://github.com/ZyFou/ProceduralTerrains/blob/7eb6223a4301aab3342796f53631479d02a9e155/LICENSE) | Package 2.1.0 and root both MIT. Export routes accept GLB or OBJ and expose ZIP support. Package declares fflate and Three ~0.185.1. Inspected generation, water and cloud entry points only for those subsystems. Defer terrain graphs and effects. Terrain export alone does not establish whole-scene fidelity. |
| [yomotsu/vegetation](https://github.com/yomotsu/vegetation/blob/aade61cb2eec00aa8297df683ebe2cd10d085504/src/core/generators/rock.ts) | [aade61cb](https://github.com/yomotsu/vegetation/blob/aade61cb2eec00aa8297df683ebe2cd10d085504/LICENSE) | 0.1.0 declares Three >=0.170.0. Procedural rocks include weathering and textures. Core random.ts forks streams by salt. Best candidate for a rock quality comparison. Check burial offsets against standalone pivots and measure texture cost. |
| [m-w-marker/heightmap-level-generator](https://github.com/m-w-marker/heightmap-level-generator/blob/3c4f100f6310cf2ef345d0efae99736760ac892d/app/src/roadgen.js) | [3c4f100f](https://github.com/m-w-marker/heightmap-level-generator/blob/3c4f100f6310cf2ef345d0efae99736760ac892d/LICENSE) | Seeded CPU road generation is useful for later route tools. erosion.js allocates WebGPU storage buffers. App requests Three ^0.186.0, outside the preceding terrain package range. Keep manual paths independent of WebGPU. Settlement behaviour untested. |
| [ArkBird451/Terrain-Generator](https://github.com/ArkBird451/Terrain-Generator/blob/8a6ee4dc37129a190acdfccc391dbd421d83bf4b/src/workers/terrainWorker.js) | [8a6ee4dc](https://github.com/ArkBird451/Terrain-Generator/blob/8a6ee4dc37129a190acdfccc391dbd421d83bf4b/LICENSE) | Worker transfers position, normal, UV and index buffers and reports progress. ScatterService includes mask and Poisson placement. ErosionWorkerService exposes pause and resume. Evaluate this boundary if generation blocks interaction. Avoid importing the full React stack and Three ^0.171.0. |

Three 0.185.1 is a possible shared version for EZ Tree, vegetation and ProceduralTerrains based on manifests only. Do not combine entire demos. Test one candidate at a time against the same fixture. Prefer a proven small module when it passes quality, cost and permission checks.

The [challenge page](https://www.geeksforgeeks.org/build-with-codex-access-code) specifies deliverables and timing but does not settle third-party reuse. The linked form could not be verified. Before importing or adapting code, retain the applicable competition rule or organizer clarification, inventory exact code and assets, check transitive licences and include required copyright and permission notices. Document original contributions separately. No candidate cleared for inclusion yet.

## Experiments on the reference machine

1. Run `node experiments/layers.mjs`. [Raw report](experiments/layers-result.json). Four synthetic streams, 50 draws each. One extra tree draw shifts rock values under a shared stream. Separate streams preserve rocks. Changing only the bush seed preserved all other arrays. JSON replay passed. The seed-only fixture was 68 bytes versus 83 gzip. This says nothing about full recipe size. CPU counters returned zero for this short run, so timing is inconclusive. Peak RSS includes Node. This test covers random draws, not spatial conflicts.
2. Open [probe.html](experiments/probe.html) locally. Recorded with Chrome headless, a fresh profile, background networking and sync disabled, using --dump-dom. [Raw report](experiments/browser-result.json). Ryzen 5 5500U, AMD Radeon via ANGLE D3D11. WebGL 2 context creation succeeded. API presence alone does not verify service worker registration, GPU compute, file permissions or working offline installation.

| Synthetic triangle equivalent | One unindexed buffer | Median allocate, fill and transfer over five trials |
| ---: | ---: | ---: |
| 100,000 | 9.6 MB | 2.2 ms |
| 500,000 | 48 MB | 13.1 ms |
| 2,000,000 | 192 MB | 56.2 ms |

Each vertex assumes eight float32 values. The probe fills bytes and transfers ownership via structuredClone in the same thread. It measures neither worker latency nor mesh generation, GPU upload, rendering or export. These bytes are buffer lengths, not observed peak memory. Large allocations alone can exceed the 33.3 ms frame budget. Test reuse and chunking before expanding large scenes. Product application size, startup, CPU, GPU load, RAM and frame timings remain unmeasured. See [measurement plan](VALIDATION.md).
