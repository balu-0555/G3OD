# G3OD | MVP 02

Workshop 20 December 2026. Plan for 20 January 2027 pending exact cutoff and time zone. Aim to have a submission candidate by 17 January. See [technical evaluation](FEASIBILITY.md).

The founder cites Voidstruck (299 KB procedural space exploration) and Saltline (approximately 1.4 MB, procedural 3D browser game). These are founder-supplied references for engineering efficiency only. Generate geometry and materials programmatically, share resources, load optional capabilities on demand and justify dependencies by measurable benefit. Keep the default experience usable and visually polished on modest hardware. There is no 1 MB target. Cache essential resources before declaring offline readiness.

The founder approved an environment workstation with polished stylized low-poly visuals and standalone asset creation. The following scope and thresholds are proposed for review. No implementation stack has been selected.

## What the user should be able to do

An indie developer needs a woodland clearing and a matching tree for another level. Generate the tree once, export it on its own, use it in the clearing and change the surrounding forest without losing the chosen tree.

| ID | Required behaviour | Acceptance example |
| --- | --- | --- |
| A1 | Start with a tree, rock, bush or grass clump without opening a world. Orbit, zoom, frame, set seed, size and palette, and reroll shape independently. | Change the silhouette without changing height or palette. Re-enter the prior seed to recover the shape. |
| A2 | Give each family a meaningful shape control. | Adjust crown width, rock angularity, bush fullness or grass spread. Show dimensions in metres and triangle count. |
| A3 | Export the preview or one selected environment prop as a self-contained GLB. Reuse a saved asset in a scene. | The selected tree retains its visible scale, shape and colours. Its base is centred at the origin, upright, free of scene translation and yaw. No neighbours, camera or ground are included. |
| E1 | Generate a configurable woodland with a ground mesh, mild adjustable relief, consistent palette and per-family densities. | A flat setting and a gently rolling setting both support grounded props. A density of zero removes unlocked instances of that family. |
| E2 | Draw a constant-width polyline route and a circular clearing. Move points and adjust width or radius. | Prop footprints remain outside both zones. A conflicting lock is identified before applying changes. |
| E3 | Select, place, move and lock a prop. Reroll one family independently and undo the last regeneration. | Rerolling bushes leaves trees, rocks and grass unchanged. Locked props retain shape, material and transform. Undo restores the prior scene. |
| E4 | Display placed triangles and object counts. Respect a configurable triangle cap. | Count repeated meshes per placement and include terrain. Report reduced density or an impossible cap. Never silently remove locks or leave the generator running indefinitely. |
| E5 | Export the whole environment as one GLB with named, individually selectable props and ground. | A user can move one tree in Godot. Materials travel with the file. Editor overlays are excluded. |
| P1 | Save and reopen versioned local asset and scene recipes with all required generation inputs, overrides and embedded asset definitions. | Moving the recipe to a clean offline installation of the same build reproduces the result without a source folder. Invalid versions show a useful error and leave current work intact. |
| P2 | Run offline after explicit setup on the Windows 11 reference machine. Delivery format remains open. | With networking disabled restart, generate, edit, save, reload and export both workflows including a previously unused family. Report write failures without losing edits. |
| P3 | Store versioned independent seeds for terrain, placement by family, individual shape and appearance. Allow explicit layer rerolls. | A palette edit leaves geometry intact. Changing tree count leaves rock candidates unchanged. Preserve locked overrides through reload. |

Derive streams from stable identifiers, never iteration order. Preserve existing placements when they remain valid. If a terrain edit requires reprojection, update affected heights and flag conflicts with locks. A reroll must respect unchanged objects and the remaining budget. Report unsatisfied density instead of moving unrelated objects. The reference scene, object count and triangle count are benchmark inputs only.

## Art direction

Start with a sunlit woodland. Use broad, readable crown masses, tapered trunks, faceted stone, clustered grass and restrained colour variation. Keep the darkest values under canopies and reserve bright accents for new growth. Check the result under ordinary engine lighting. Avoid relying on a viewport filter to make the export look finished.

## Scope and flexibility

The founder cited Voidstruck and Saltline as inspirations for compact creation. Measure what each recipe can regenerate. Record application, recipe, GLB and imported project sizes separately. No executable size promise.

Keep asset definitions independent of placement. Both workflows should share geometry, material and export rules. Keep new presets and asset families additive. Defer a plugin system, additional biomes, physics, navigation baking, animated foliage, AI inference and additional export formats.

| Share of remaining time | Exit condition |
| --- | --- |
| First 15% | Interview users, choose a baseline and approve a visual reference brief |
| Next 25% | One tree survives standalone export, scene placement and Godot reimport |
| Next 30% | Complete remaining families, constrained layout, editing and recipe round trips |
| Next 15% | Test on reference hardware, observe users and fix failures |
| Final 15% | Protect a runnable release, prepare evidence and rehearse submission |

Keep one optional addition active at a time. Record its user benefit, time estimate, test and rollback plan. A palette preset or a seed comparison sheet is a candidate once both export paths pass. Defer anything that jeopardizes the release reserve. If behind, cut optional work first, then discuss reducing families before compromising either workflow.

See [validation](VALIDATION.md) and [evidence](EVIDENCE.md).
