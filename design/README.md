# G3OD · Interactive design study 02

Open [index.html](index.html) locally from the downloaded repository. Refresh any already open tab. No install, network connection or server required. Start from the sample, a blank 40 m square map or an asset draft. Projects returns to this screen. This prototype keeps one temporary project at a time. Reload clears it.

![Projects](home.png)

## Try it

1. Open Blank terrain. Choose Granite in the left panel. Click several times on the map to add copies. Try placing trees, grass, daisies and shrubs. Escape or Select stops painting.
2. Drag to pan, scroll to zoom and turn with Q/E or the curved arrows. WASD pans. Plan gives an overhead view. Explore returns to an angled view. The frame icon resets the camera.
3. Click an object to lock it against shuffles. Choose Move object, then click a destination. Duplicate arms a brush. Editing in Asset Studio changes only the chosen object on Apply. Cancel restores your draft. Use Undo or Ctrl+Z to reverse changes.
4. In Asset Studio click the colour square for a custom tint. For Custom form adjust the three radii and open Advanced controls to change the number of sides. Three rings with side walls and caps give six triangles per side. Existing species have fixed mesh topology. Resizing or recolouring them preserves their triangle count.
5. Choose Red fox, try a different coat, change Tail length under Advanced and preview the walk. Place a static copy in the world. Try the five-second firefly overlay in World Studio.
6. Return to Projects and open Fern Hollow. Choose a layer and Shuffle. Layout number is the seed for that layer. Enter its previous number under Advanced to recover the previous generated arrangement with the same project settings. Locked copies remain. The sample protects the path and clearing. Blank terrain has no internal restrictions.

![Asset Studio](asset.png)
![World Studio](world.png)
![Fox study](fox.png)

## Limits and testing

The angled view uses projected mesh sprites, sorted by depth on a flat map. Plan uses circles. There is no free-flight camera, terrain picking, automatic collision avoidance or exact occlusion. The preview uses coordinates from the woodland experiment and approximate per-layer offsets. A click on a generated prop promotes it to a locked copy. Selecting a placement brush changes the current draft. A custom form is a revolved profile, not a general mesh editor. Fox motion is a pose preview. Fireflies are an overlay. Neither is a rig, path controller or animation export. Export is a preview dialog only. Use the [woodland experiment](../experiments/woodland/README.md) for a real GLB.

Open the local URL with `?check` appended for a temporary smoke test. The title reports pass or failure. Chrome with GPU acceleration disabled passed 36 checks at each of 1366 × 768, 1024 × 720 and 420 × 800. Checks include controls, coordinate inversion, multi-placement, layer isolation, palette data, custom geometry, editing, undo, pose generation and effects toggles. They do not certify accessibility, touch support, animation timing or sustained performance. Rebuild the mesh snapshot with `node design/fixtures.mjs` from repository root.

For the next usability review ask participants to place two rocks, change only one, explain Shuffle and recover an earlier layout without help. Record mistaken clicks and whether the distinction between generated and locked items is clear. The founder's first review is recorded in [EVIDENCE.md](../EVIDENCE.md).
