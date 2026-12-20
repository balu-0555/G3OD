# G3OD · Two studios, one project

**Design review 01 · 20 December 2026.** This is an offline interaction study. Open [index.html](index.html) locally after downloading the repository. No installation, local server, account or package manager required. Keep the repository folders together for the two reference images.

## Try the handoff

1. Choose Silver Fir. Drag across the preview to rotate, change height or foliage, and choose **Place in world**.
2. Find the numbered marker in **Plan**. Click to move it away from the trail. Clicking the clearing or edge should explain why the move was blocked.
3. Select **Shrubs** and reroll. Compare the marker and trees before and after. Use Undo or Ctrl+Z.
4. Choose **Edit this tree**. Try another shape and **Apply to landmark**, then return to Asset Studio. Your standalone draft should still be there.
5. Open **Export** in each studio. Check which object, pivot and surroundings you expect. Close the preview without writing a file.

![Asset Studio](asset.png)
![World Studio](world.png)

## Fidelity and limits

Asset Studio draws a small 2D projection of three existing experiment meshes. Dragging, zoom, seed variation, size, palette and placement are interactive approximations. Species-specific shape controls, orbit elevation and real materials are future work. World Studio opens with reference Godot renders. **Canopy** and **Trail** always show the original woodland. **Plan** sketches changes using a subset of real placement data plus illustrative ground cover. It uses a conservative placement guard and a single landmark. It does not resolve collisions with existing trees. The mock reroll moves symbols and does not invoke the terrain generator. Counts are labelled as original values.

There is no file persistence, geometry export, live 3D viewport or production code here. Reset or reload discards changes. The earlier [woodland experiment](../experiments/woodland/README.md) produces actual GLB output. See [architecture](ARCHITECTURE.md) for the proposed implementation.

## Review protocol

Use this prototype with five prospective users before finalizing workflow. Give them the goal of placing a custom tree, changing surrounding shrubs, revising only that tree and identifying both export choices. Avoid pointing out the tabs or Plan. Record errors, time until first placement, accidental replacements, misunderstood locks and whether users expect the stills to update. Ask what they believe will change before pressing Apply. Provisional goal is four of five completing unaided and zero unintended edits to other trees. No user study has been conducted.

Open index.html with `?check` appended to the local URL for the automated smoke test. The page title reports the result. Checks exercise temporary state only. Chrome headless with GPU disabled passed 18 assertions at each of 1366 × 768, 1024 × 720 and 420 × 800. This covers sidebar overflow and key state transitions. It does not establish touch usability, keyboard completeness, accessibility conformance or GPU performance. Rebuild the small geometry snapshot only when needed with `node design/fixtures.mjs` from repository root.
