# G3OD · Generative 3D On Demand

An offline-first procedural asset and environment workstation in development for independent game developers and students. This repository currently contains feasibility experiments and research. The editor and release are pending.

![Fern Hollow woodland experiment](experiments/woodland/trail.png)

## Explore the studio design

![First-person shot preview](design/walk.png)

Choose **Walk inside** to enter Fern Hollow at dusk. Drag to look, move with WASD and choose **Build here** to place and move assets at eye level. Switch to **Direct shot** to play the camera and fox animation. WebGL 2 is required for this view. Edit map returns to the layout tools.

Open [design/index.html](design/index.html) locally from a downloaded copy of this repository. Follow the [walkthrough](design/README.md) to navigate and paint a map, shape and tint assets, or preview the fox and fireflies. The offline mockup uses illustrative previews and has no file export. Read the [architecture proposal](design/ARCHITECTURE.md).

## Try the woodland experiment

With Node 24 installed, run `node experiments/woodland/check.mjs` from the repository root. This runs CPU checks and generates `experiments/woodland/Woodland.glb` locally. Import the file into Godot 4.5.1 or open it in a GLB viewer. No dependency installation or GPU benchmark is needed to generate it.

Read the [woodland report](experiments/woodland/README.md), [single tree and grove tests](experiments/grove/README.md), [technical evaluation](FEASIBILITY.md), [requirements](MVP.md), [validation plan](VALIDATION.md) and [development evidence](EVIDENCE.md).
