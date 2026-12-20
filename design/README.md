# G3OD · Interactive design study 04

Open [index.html](index.html) locally from the downloaded repository. Refresh any already open tab. No install, network connection or server required. Start from the sample, a blank 40 m square map or an asset draft. Projects returns to this screen. This prototype keeps one temporary project at a time. Reload clears it.

![Projects](home.png)

## Place and move objects at eye level

Choose **Walk inside → Build here**. The demo actor disappears while you edit. Placed actors are regular selectable objects. Changes go into the same temporary document as the map. Do not reload if you want to keep edits.

1. Walk with WASD or the arrows. Drag to look around. Choose a brush or Use Asset Studio draft, then point at the ground. Green permits placement. Red means blocked. The opening viewpoint faces the protected clearing. Clear **Protect trail and clearing** to place manually there, or walk beyond it. This override applies to first-person editing only.
2. Click for each copy. Press Escape once to return to selection, or choose Select an object. Click a visible mesh, choose Move and click its destination. Copy, Delete and Undo edit also work here. Undo edit covers changes in the current walk session. The regular map Undo can reach earlier project changes.
3. Switch to Direct shot to preview your edited world. The timeline uses its own transforms. Choosing a different placed fox reframes the shot. Exit to Edit map to change layer settings or the source asset.

![POV building](build.png)

## Walk inside and direct a shot

Choose **Walk inside** on the dashboard or in World Studio. This opens a WebGL 2 perspective view at 1.6 m with fireflies and dusk on. Drag to look around, use WASD or the arrows to move, and Q/E to turn. Touch controls support movement and drag look. Press H for a clean view, Esc to show controls again or return to the map.

![Walking through Fern Hollow](walk.png)

1. Try Play shot. Scrub the timeline or pause to examine the camera and fox. Use the top buttons to toggle fireflies or daylight. Enabling fireflies also enables dusk.
2. Walk to a viewpoint and use Camera → Set start. Move and look elsewhere, then set the camera end. Use Actor → Set start and Set end to put each actor point four metres ahead of your viewpoint, clamped to the map. These actor controls leave the camera endpoints alone.
3. Choose three, six or ten seconds and play. The camera eases between poses and the actor follows a straight segment. Press Space to play or pause outside input fields. Restore demo shot resets the temporary take.
4. For a custom actor, return to Edit map, place a fox and leave it selected. Choose Walk inside. Select a placed fox from the actor menu to frame it automatically. Choosing a new actor resets its route and camera defaults. The demo fox is a temporary actor, separate from your layout.
5. The preview never writes back animated transforms. Only one temporary take is supported. Switching projects or reloading can discard it. There is no video, rig or animation export.

## Edit the map

1. Open Blank terrain. Choose Granite in the left panel. Click several times on the map to add copies. Try placing trees, grass, daisies and shrubs. Escape or Select stops painting.
2. Drag to pan, scroll to zoom and turn with Q/E or the curved arrows. WASD pans. Plan gives an overhead view. Angled returns to an angled view. The frame icon resets the camera.
3. Click an object to lock it against shuffles. Choose Move object, then click a destination. Duplicate arms a brush. Editing in Asset Studio changes only the chosen object on Apply. Cancel restores your draft. Use Undo or Ctrl+Z to reverse changes.
4. In Asset Studio click the colour square for a custom tint. For Custom form adjust the three radii and open Advanced controls to change the number of sides. Three rings with side walls and caps give six triangles per side. Existing species have fixed mesh topology. Resizing or recolouring them preserves their triangle count.
5. Choose Red fox, try a different coat, change Tail length under Advanced and preview the walk. Place a copy in the world and try directing it in Walk inside.
6. Return to Projects, enter Fern Hollow and click Edit map. Choose a layer and Shuffle. Layout number is the seed for that layer. Enter its previous number under Advanced to recover the previous generated arrangement with the same project settings. Locked copies remain. The sample protects the path and clearing. Blank terrain has no internal restrictions.

![Asset Studio](asset.png)
![World Studio](world.png)
![Fox study](fox.png)

## Limits and testing

The angled view uses projected mesh sprites, sorted by depth on a flat map. Plan uses circles. There is no free-flight camera, terrain picking, automatic collision avoidance or exact occlusion. The preview uses coordinates from the woodland experiment and approximate per-layer offsets. A click on a generated prop promotes it to a locked copy. Selecting a placement brush changes the current draft. A custom form is a revolved profile, not a general mesh editor. The walk preview uses the same placement coordinates and actual triangles on flat ground. Walking uses acceleration, braking, subtle distance-based head motion and horizontal sliding around trunks, rocks and custom forms. Reduced-motion settings suppress the bob. The ground remains level. Actor paths and camera playback do not avoid obstacles. Mesh picking tests the triangles on click. Placement tests the ground plane with approximate radii and allows overlap with some props. Scene edits rebuild static geometry and a 1024² directional shadow map. The moving fox retains a contact shadow. The distant ridge is decorative. Fireflies are projected from world positions onto a separate overlay, so glows may show through objects and run independently of the timeline. The map remains usable without WebGL 2. Export is a preview dialog only. Use the [woodland experiment](../experiments/woodland/README.md) for a real GLB.

Open the local URL with `?check` appended for a temporary smoke test. The title reports pass or failure. Chrome with GPU acceleration disabled passed 68 checks at each of 1366 × 768, 1024 × 720 and 420 × 800. Checks include controls, coordinate inversion, multi-placement, layer isolation, palette data, custom geometry, editing, undo, pose generation, visible glow pixels, movement, the dashboard entry point, shot controls and map preservation. They do not certify accessibility, touch support, animation timing or sustained performance. The full check also covers first-person floor projection, picking, shifting a rock, undo, protection and stopping on an obstacle. Rebuild the mesh snapshot with `node design/fixtures.mjs` from repository root.

For the next usability review ask participants to place two rocks, change only one, explain Shuffle and recover an earlier layout without help. Record mistaken clicks and whether the distinction between generated and locked items is clear. The founder's first review is recorded in [EVIDENCE.md](../EVIDENCE.md).
