# G3OD discovery record 001

Historical snapshot. The founder subsequently approved the direction. [MVP](MVP.md), [validation](VALIDATION.md) and [technical evaluation](FEASIBILITY.md) supersede earlier assumptions on delivery, deadlines and benchmark scope.

## Status

Proposed direction, awaiting founder agreement. No code, user interviews, product trials or hardware benchmarks. The workspace was empty and Git reported no repository. The judging weights come from the founder. Official submission and evidence requirements remain unverified.

## Evidence from this session

The original conversation is the primary prompt record. The founder wrote “Do not begin coding yet. Let's understand the problem and agree on the product direction first.” The brief asks for an offline-first procedural workstation for independent developers and students on limited hardware.

Codex conducted web research and read-only workspace and Git checks, then wrote this note. The session identifies the model family as GPT-6. Exact model selection, reasoning effort, token use and cost were unavailable for this record. No subagents used.

## Alternatives reviewed

- [RockPaperTrees](https://chevifier.itch.io/rockpapertrees) advertises seeded variation, scene scattering, Godot and GLB exports at a listed minimum of US$19.99. This directly challenges the novelty of a nature generator.
- [Low Poly Forge](https://drrstudios.itch.io/lowpoly-forge) advertises broad asset and map kit generation. Competing on category count looks expensive for one developer.
- [Blender Geometry Nodes](https://docs.blender.org/manual/en/3.1/modeling/geometry_nodes/point/distribute_points_on_faces.html) provides surface scattering with selection controls. Compare against a reusable setup as well as first use.
- [Godot's import guide](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_3d_scenes/available_formats.html) supports choosing GLB for a first integration. The [Khronos validator](https://github.com/KhronosGroup/glTF-Validator) provides a CLI under Apache-2.0. Evaluate it as a development dependency and record version, license and notices before reuse.

These are published capabilities. No comparative performance or competitor feature gaps have been established.

## Proposed experiment

Ask five target users about the last environment they built. Request a walkthrough, the last change they made and what they had to redo. Record anonymized observations with consent. Proceed to a prototype if at least three independently describe recurring layout or revision problems and two will test on their own projects. Otherwise revisit the workflow.

Compare users' familiar tools and a ready-made free pack against G3OD. Alternate task order and use matched briefs. Time setup separately. Create a 40 × 40 m woodland clearing, leave a 3 m wide curved path clear, import into Godot, then change vegetation density while preserving the route and two chosen landmarks. Record time, manual fixes, blocked routes and visual preference from matched cameras. Aim for four of five completing unaided and a median revision time at least 30% lower than baseline. Treat this as formative feedback.

## Prototype gates if approved

Use Windows 11, Ryzen 5 5500U, 16 GB. Record GPU, driver, power mode, app and engine versions. Test offline with a cold launch and local save, reopen and export. Use 200 placements and at most 100,000 placed triangles at 1280 × 720. Count repeated geometry per placement.

- Target p95 frame time at most 33.3 ms over a 60 second orbit, p95 regeneration under one second over 30 seeds, peak app working set under 2 GiB. Record GPU memory separately.
- Require all 30 seeds to preserve locked transforms, keep prop footprints outside the corridor and reproduce placement and geometry data after reopening on the same build. Flag impossible constraints explicitly.
- Require zero validator errors, review warnings, import all 30 GLBs in a pinned Godot version, check scale, orientation, materials and missing dependencies. Inspect matched screenshots for clipping, repetition and silhouette quality. A clear geometric corridor alone does not prove navigation or collision works.
- Measure installed size, project recipes and exported assets separately against the pack workflow. Count shared resources once. Do not claim storage savings before measurement.

## Evidence practice

After agreement, preserve this proposal and record the decision in the first Git commit. For each milestone retain the original prompt or session reference, visible model and effort settings, rationale, changes, failures, raw test results and commit hash. Use deeper reasoning for design tradeoffs and difficult defects and lighter settings for routine edits when selectable. Record actual settings separately from plans. Keep private session material out of public submissions.
