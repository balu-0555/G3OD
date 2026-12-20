# Product architecture proposal · 01

## Revision 04 · Build from the camera

The designer can alternate Build here and Direct shot without losing the viewpoint. A pointer drag turns the camera. A click intersects the ground plane in placement mode or finds the nearest double-sided triangle in selection mode. Move promotes a generated object to a locked override, retaining the existing orientation. The build tool works with the same temporary project records as the map. Manual placement can explicitly override the path guard. The procedural scatterer still observes the exclusions.

Walking uses time-based damping and a capped speed of 2.65 m/s. Axis-separated footprint checks slide past solid objects. No terrain solver or physics engine is involved. The renderer caches a directional depth map per static revision, filters depth comparisons and changes ambient, sun and fog colours between day and dusk. Animation retains a cheaper contact patch. Large edits still rebuild all static geometry. Measure any stalls before deciding whether to split that cache into chunks.

Prioritize a complete portable project round trip and export from the edited scene before expanding the asset catalogue. A real user should be able to place a tree from inside a scene, reload the project offline and import that exact tree and scene in Godot. The working experimental GLB files do not prove that workflow.

## Revision 03 · Edit the world, walk through it, direct a shot

The founder expected first-person navigation and could not locate the short firefly effect. Navigation and shot design now share one perspective viewport. Angled and Plan remain editing modes. Dusk and persistent firefly controls appear on the initial walk screen. The interactive mockup remains separate from production.

The composition uses the current map, a temporary camera track, one actor reference, two endpoints per track and a duration. Preview poses do not mutate placement records. The camera interpolates the shortest yaw and eases between poses. The selected fox gets an articulated walk cycle tied to distance. Other objects stay in a static vertex buffer. This prototype expands repeated meshes for simple rendering. Keep the production instancing proposal.

The WebGL 2 draw surface is limited to 960 × 640. Timed playback and walking request up to 20 updates per second. With only fireflies moving, the overlay updates at about 10 Hz without redrawing geometry. Hidden tabs pause. These are scheduling limits, not benchmark results.

Next decision to test with users: can one map serve a playable environment and a short animation without duplicating assets? Prioritize saveable takes, collision-aware movement and deterministic effects timing before a general animation editor. Test standalone game export and rendered video as separate deliverables. Neither is a new commitment for the competition.

## Revision 02 · Founder feedback

The charcoal and lime theme, two studios, project dashboard and expandable advanced settings were accepted. This update supersedes the first study's single-landmark and still-image interaction model. The rest of this document retains the production proposal.

- Start with a sample, an empty terrain or an asset. Keep navigation reversible and label temporary work. File-backed projects remain a production requirement.
- Use Shuffle as the primary action. Put the repeatable layout number and its explanation in Advanced. Keep direct colour picking visible. Only shape complexity should change topology.
- Separate camera view, active brush and placement records. Convert clicks through the inverse camera transform. Keep manual placements outside the generated streams. Selecting a generated object currently locks it. Test whether users expect explicit locking instead.
- The design study uses on-demand Canvas drawing with bounded sprite caching. Short effects request about 12 updates per second and stop when hidden. The production viewport still requires engine evaluation.
- Treat profile modelling, a procedural fox pose and fireflies as small experiments. Retain source parameters independently from generated triangles. Before accepting animation scope, test skeletal export, playback, runtime costs and game engine compatibility. General character creation and a VFX timeline are outside the agreed MVP.

Decision status is proposed for founder review. Scope follows [MVP 02](../MVP.md). The browser remains the first integration candidate. The use of HTML and Canvas in this mockup does not select the production renderer, application framework or delivery format.

## Interaction decisions

| Decision | Why | Consequence |
| --- | --- | --- |
| One open project, two tabs | Keep the world and standalone draft available through a handoff | Switching tabs preserves selection, viewport and drafts. No project conversion. |
| Fixed left collection, central viewport, right inspector | Keep spatial controls consistent as the task changes | The collection changes from recipes to layers. The inspector always names its editing target. |
| Place a locked copy by default | A layout should survive experiments on a source tree | Editing one placement creates a new recipe revision. Existing placements keep their original references. Bulk updates require a separate explicit action later. |
| Distinguish the source draft from a landmark edit | A world revision should never overwrite an unfinished standalone asset | Apply changes only the selected placement. Cancel discards the edit. Restore the draft after both. |
| Plan for precision, perspective for appearance | A trail width or protected radius is easier to inspect from above | Production views share one live scene. Still images are a prototype concession. |
| Contextual export with named targets | Prevent accidentally exporting an entire world when one tree is needed | Show filename, included objects, scale, triangle count and validation state before writing. |
| One project undo history | A placement crosses both studios | Each drag, placement, reroll or Apply is one reversible edit. Camera changes stay out of history. |

## Boundaries and data flow

```text
Asset inspector      World inspector / Plan
         \             /
      Project commands + undo
                |
     Versioned recipe document ---- local save / reopen
                |
        Change classification
       /                     \
  Mesh and material cache    Terrain and placement worker
       \                     /
       Resolved scene with stable IDs
        /                         \
Instanced preview             GLB export snapshot
```

The project owns recipes. A mesh is derived data and can be discarded. The viewport and exporter consume the same resolved transforms, materials and geometry. Keep renderer-specific objects out of saved recipes. Begin with local modules and a single worker only for measured blocking work. Avoid a backend, plugin system, external CDN or second rendering engine for the MVP.

| Record | Persist |
| --- | --- |
| Project | Schema version, generator versions, units in metres, referenced recipe revisions and optional world |
| Asset revision | ID, family, shape seed, dimensions, family parameters and appearance seed or palette |
| World | Bounds, terrain seed, independent layer seeds and counts, constraints, triangle budget |
| Placement override | Stable placement ID, pinned revision, transform, locked state and explicit removals |
| Session only | Draft edit target, selected layer, per-tab camera, undo history, pending jobs, GPU buffers |

A standalone project needs no world. Placing its first asset should offer an empty clearing or an existing local project. Production placement follows a cursor ghost, checks the footprint and requires a confirming click. Escape cancels. A project embeds the referenced recipe definitions so it remains portable when source files move. Deduplicate equivalent revisions on save.

## Update rules

- **Appearance** changes only colours or material data. **Shape** invalidates the affected mesh and bounds. Recheck clearance before accepting a larger crown.
- **Placement seed** changes only the selected unlocked layer. Use stable candidate IDs and per-layer streams independent of array order. Preserve unrelated transforms. Skip conflicts and report unmet density.
- **Terrain** updates ground geometry and elevation for affected unlocked props. If a locked transform would float, block Apply and offer to cancel or explicitly reproject. Never silently change a lock.
- **Constraints and budgets** validate before committing. Preview conflicts, preserve the previous valid scene, and provide Undo. Report partial generation with requested and achieved counts.
- **Save and export** use an immutable committed snapshot. Offer Apply or Cancel for pending edits. Asset GLBs use a local base pivot and visible scale. Scene GLBs retain named nodes and shared meshes. Exclude editor helpers. A write failure keeps the project and prior valid file intact.

## Resource discipline

Draw on change and pause when hidden. Default to 30 FPS during interaction on the reference laptop. Use instancing, bound preview resolution, defer optional tools and reclaim unused geometry. Coalesce slider input, tag worker results by project revision and discard stale responses. Keep essential generators and export available after offline setup. Prefer reduced shadows before sacrificing layout fidelity. Hardware profiling belongs in explicit tests. Browser access to system CPU and GPU counters is not assumed.

## Before implementation

Validate copy versus linked-edit expectations with users. Compare browser offline restart, export fidelity and peak memory against the existing fixtures. Select a wrapper only if file handling or offline recovery needs it. Preserve the existing [validation gates](../VALIDATION.md). No technology choice is finalized by the design study.
