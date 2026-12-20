# Validation plan | Product tests pending

Isolated feasibility checks are recorded in [FEASIBILITY.md](FEASIBILITY.md). They do not satisfy the release gates.

## Before coding

Recruit five people working on small 3D games, including students and independent developers. Include people with constrained hardware. Ask permission to record anonymized notes. Ask them to show the last environment or prop they revised before introducing G3OD.

1. What did you change and what else needed fixing?
2. How did you find or create a matching individual prop?
3. What happened after importing it? Show any manual corrections.
4. When did storage, hardware or connectivity last stop you working?

Record participant ID, hardware, workflow, demonstrated pain, time or files where available, workarounds and willingness to test. Separate observed facts from opinions. If fewer than three report recurring layout or revision friction or fewer than two volunteer to test, reconsider the central workflow. Track standalone prop demand separately. A sample of five guides design and cannot establish market size.

## Usability trial

Compare with each participant's usual tools and an available matching asset pack. Record setup time separately. Alternate tool order and use comparable layouts to reduce practice effects. Give goals without click instructions.

- **Asset task A1–A3**. Make a 4 m tree, compare shapes, save a favourite, export and place it in a clean Godot project.
- **Scene task E1–E5**. Include that tree in a 40 m square woodland. Leave a curved 3 m wide path and a 5 m radius clearing. Protect two landmarks. Increase bush density, reopen and import the result. Export one selected rock separately.

Time each task through successful import. Time the revision separately from the density request through reimport. Count interventions, retries and cleanup. Target at least four of five unaided completions per task and a median paired revision time reduction of 30% or more. Report failures alongside timings. Do not treat failed trials as fast completions.

## Release checks

Pin app, validator and Godot versions. Use seeds 0 through 29 and preserve failing recipes. All thresholds below are proposed.

| Check | Procedure and pass condition |
| --- | --- |
| A1–A3, E5 export | For each seed export all four families individually, one selected scene prop and one scene. Run the [Khronos validator](https://github.com/KhronosGroup/glTF-Validator) and import all 180 files into clean Godot projects. Require zero errors and review warnings. Check bounds within 1 cm, upright orientation, base pivot for props, named scene nodes, material assignments and no missing dependencies. |
| E2–E4 layout | Across all seeds check footprint distance to every path segment including endpoints and the clearing centre against exclusion radius plus footprint radius. Verify locks, unchanged families, undo and triangle cap. Try a route through a lock, a fully excluded map and a cap below terrain cost. Require bounded completion and a clear explanation. This tests geometric clearance only. |
| P1–P2 persistence | Restart offline and compare canonical geometry, transforms and material values for all fixtures on the same build. Try corrupted recipes, unsupported versions and a read-only export destination. Preserve the open project and any prior valid file. |
| Visual review | Capture seeds 0, 7 and 29 from ground level, overhead and close up in both viewers. Inspect detached parts, buried or floating bases, broken faces, repetition and colour drift. Ask participants to rate cohesion and readiness separately on a 1–5 scale. Target a median of 4 on each with no major defects. |
| P3 layer isolation | For each seed vary one family count, reroll one shape, edit palette, reorder generation and replay after save. Compare unaffected IDs, candidate positions, transforms, geometry and colours as applicable. Force a terrain conflict and check explicit reporting. |
| Delivery | On a clean Windows account follow the README without development tools. Record setup and prerequisites. Disconnect and cold restart. First use of a previously unopened generator and exporter must work. For a browser build also test cache loss, recovery and recipe portability outside browser storage. |

## Benchmark protocol

Windows 11, Ryzen 5 5500U, 16 GB RAM. Record GPU, driver, power mode, resolution, build hash and background workload. Use a release build, one cold launch and three warmed runs. Target 200 props plus terrain within 100,000 placed triangles at 1280 × 720. Record actual counts so a sparse scene cannot pass as the reference workload.

- Orbit for 60 seconds per run. Target p95 frame time at most 33.3 ms.
- Regenerate across 30 seeds per run. Measure request to displayed result. Target p95 below 1 second and peak app working set below 2 GiB. Record GPU memory separately.
- Report cold start, individual and scene export times, installed bytes, recipe bytes, GLB bytes and downstream imported bytes. Compare with a matched pack workflow, counting shared files once. Report tradeoffs even if recipes save little overall.

| Fixture | Area | Placements | Placed triangles |
| --- | --- | ---: | ---: |
| Reference | 40 × 40 m | 200 | 100,000 |
| Large | 100 × 100 m | 1,000 | 500,000 |
| Stress | 200 × 200 m | 4,000 | 2,000,000 |

These are workloads, never product ceilings. Apply the initial performance gates to Reference. For larger fixtures report the first slowdown, graceful degradation, cancellation and save recovery. Stop before memory exhaustion. Compare shared versus unique mesh counts and peak export memory. Never extrapolate frame rate from buffer timings.

For each platform record download bytes, expanded app or offline cache bytes, prerequisites separately, recipe bytes with and without overrides, and GLB size. Measure setup separately from cold and warm launch to first editable frame. Sample idle, orbit, regenerate and export at one-second intervals, recording process-tree CPU % normalized to the machine, peak and mean GPU engine utilization, shared and dedicated GPU memory, peak private working set and total system RAM pressure. Use an isolated browser profile and record idle baseline plus process totals. Record tool, interval and missing counters. Use higher resolution process peaks for short events where available.

Retain raw measurements, screenshots, issue IDs, fixes and repeat results against the corresponding commit. Mark missing checks untested.
