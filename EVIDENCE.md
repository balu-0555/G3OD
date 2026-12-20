# Codex evidence log

[Official challenge page](https://www.geeksforgeeks.org/build-with-codex-access-code) · [Public repository](https://github.com/balu-0555/G3OD)

Workshop 20 December 2026 per founder. Expected deadline 20 January 2027, exact cutoff and zone unconfirmed. Submission needs a public repository with history and AGENTS.md, a Codex Evidence Pack covering stages and models, and a live URL or runnable release. Delivery choice pending evaluation. The separate submission form has not been verified.

## 01 · Discovery

Founder prompt excerpt — “Do not begin coding yet. Let's understand the problem and agree on the product direction first.”

Codex reviewed competing products and export documentation and inspected the empty workspace. [Discovery record](DISCOVERY.md) captures the initial proposal. Existing scene generators led us to focus on preserving layout during revisions. No users or benchmarks yet.

## 02 · Scope decision

Founder prompt excerpt — “Let's go with B and a polished stylized low-poly aesthetic. I also want users to be able to generate and export individual assets.”

Codex checked the official challenge page, GitHub metadata and remote HEAD. The repository was public with no advertised HEAD. Initialized local main and connected origin. Drafted [requirements](MVP.md), [validation](VALIDATION.md) and [contributor guidance](AGENTS.md). The founder approved the direction. The detailed targets remain proposals.

Both entries used Codex with a GPT-6 family identifier in session context. Exact selectable model, effort, token totals and cost were unavailable. No subagents. Original prompts remain in the conversation. These excerpts are not complete transcripts.

## 03 · Technical feasibility

Founder excerpt — “Use focused experiments where necessary rather than excessive theoretical research.”

Baseline 81e7073. Codex, GPT-6 family in context, exact model and effort unavailable. No subagents. GitHub connector confirmed repositories but file reads failed. Read public trees and pinned source via GitHub API and raw files. Reviewed competition page and platform documentation. Ran independent Node assertions and a local Chrome probe. See [results and limitations](FEASIBILITY.md). No upstream code installed, copied into the project or executed. No production implementation or benchmark claims.

## 04 · Grove experiment and submission requirements

20 December 2026. Founder prompt excerpt — “Generate a polished stylized low-poly tree, test 200 instances on our hardware and verify both individual asset and scene exports in Godot. Keep it separate from production code.”

The founder supplied the submission form text. Prepare one evidence file under 10 MB, a public repository with source, Git history, AGENTS.md and tests, and a live URL or runnable release with setup instructions. Include the release link prominently in the repository. Enter personal account fields only in the submission form. No submission performed. The supplied text does not expressly resolve third-party reuse.

### Session record correction

Local Codex turn context and event counters became available during the experiment. These supersede earlier availability notes. All four turns recorded gpt-6.3-astra with low reasoning effort. No evidence of deliberate model switching. No subagents. Values below are cumulative snapshots, including cached inputs. Do not sum rows or infer cost.

| Turn on 20 Dec 2026 | UTC start to finish | Input | Cached input | Output | Total |
| --- | --- | ---: | ---: | ---: | ---: |
| Discovery | 08:44:14–08:46:44 | 119226 | 111316 | 3878 | 123104 |
| Planning | 08:55:50–08:59:03 | 340243 | 323626 | 8826 | 349069 |
| Source review | 09:02:25–09:08:10 | 1286545 | 1251061 | 18661 | 1305206 |
| Grove | 09:14:12–09:27:00 | 3119626 | 3063138 | 30686 | 3150312 |

Keep the redacted transcript snapshot outside Git. Refresh after the current response and before submission. Distinguish actual model settings from proposed future effort choices. Keep public prompts, responses, timestamps, usage, capability evidence and result links. Exclude system instructions, private reasoning, raw tool payloads and identifiers. Check redactions and file size manually before upload.

### Lifecycle coverage

| Stage | Evidence | Outstanding |
| --- | --- | --- |
| Understand | DISCOVERY.md, competing tool review | Observe actual target users |
| Plan | MVP.md, VALIDATION.md, scope decision | Confirm remaining assumptions |
| Build | [Isolated tree and GLB experiment](experiments/grove/README.md) | Production workstation |
| Test | Node geometry assertions, Chrome WebGL probe, Godot checks | Full product matrix |
| Review | Detected tilted base and overexposed preview, corrected both | Production review and regression checks |
| Document | Reproduction steps and original prompt records | Release instructions |
| Ship | Pending | Publish reviewed source, runnable release and test fresh setup |
| Automate | Repeatable local checks | Establish and demonstrate repeatable release checks or CI |

## 05 · Woodland, review and automation

20 December 2026, started 09:32:16 UTC. Founder excerpt — “Focus on visual quality, natural scattering, independent regeneration and performance on our hardware.” Model gpt-6.3-astra, low effort per local session context. No delegated agents. Final counters pending. Codex used local source inspection, generation, Node regression checks, Godot rendering, image inspection, PowerShell performance counters and Git. See [report, raw records and limitations](experiments/woodland/README.md).

The founder identified GPU saturation during the original run. Verified exit, documented the 99% peak and added a guarded 30 FPS test. A subsequent short run peaked at 20% for Godot’s busiest engine. The CPU-only check command automates replay, rerolls, clearance and repeated export. Product shipping and user trials remain open.

The public history uses a GitHub no-reply address. Original local commits 81e7073, 704688d and 7497285 map to 95c9809, d5fc37c and 1427fb6 with identical trees, subjects and timestamps. The original history and private evidence transcript stay local.

## 06 · Product architecture and interaction study

20 December 2026, started 09:46:01 UTC. Founder excerpt — “I want to see how Asset Studio and World Studio will look and work together before we start production coding.” Local turn context recorded gpt-6.3-astra with low effort. No model switch or delegated agents. Previous woodland turn ended at 09:43:00 UTC with cumulative totals of 5,965,428 input tokens including 5,882,570 cached, 47,869 output and 6,013,297 total.

Codex inspected existing geometry and placement fixtures, prepared a [clickable study](design/README.md), captured both screens in software-rendered Chrome and inspected the screenshots. Corrected a wrapped viewport label, grid cutoff and restoration of the standalone draft after editing a landmark. The browser test passed 18 assertions at each of three viewport sizes. No hardware benchmark, user study or production implementation. [Decisions and open questions](design/ARCHITECTURE.md).

## 07 · Founder usability feedback and design iteration

20 December 2026, started 10:00:10 UTC. Local session records show gpt-6.3-astra, low effort. Founder feedback included “i dont understand what placement seed is” and a request to move around and place objects. This is one founder review, separate from independent user validation.

Replaced the seed-first interface with Shuffle and a repeatable layout number. Added dashboard choices, multiple placements, navigation, colour picking and a profile editor. Explored a fox walk and fireflies without committing to production animation scope. Used existing mesh fixtures, code editing, local browser automation, software-rendered screenshot inspection and 36 checks at each of three sizes. See [design notes](design/README.md) and [scope decisions](design/ARCHITECTURE.md). No production engine or hardware benchmark ran.

## 08 · First-person review and shot direction

20 December 2026, started 10:17:55 UTC. Session context recorded gpt-6.3-astra with low effort. Founder feedback clarified “we move around inside the world like a pov thing” and reported difficulty finding fireflies. The first navigation design missed that need.

Added a separate perspective camera, persistent fireflies at dusk and a temporary camera and actor timeline in the design study. Inspected a local Chrome screenshot. The initial synthetic keyboard test failed because its document target was not an element. Corrected the target and event handling, then verified forward movement and playback progression. Final software-rendered Chrome checks passed 52 assertions at each of three viewport sizes. See [walkthrough](design/README.md) and [limitations](design/ARCHITECTURE.md). No hardware benchmark or production release.

## 09 · Editing in first person

20 December 2026, started 10:29:59 UTC. Codex session context gpt-6.3-astra with low effort. Founder request excerpt — “let me place and move assets directly in POV without going back to the map”. Added Build here, motion damping, collision checks and cached directional shadows. A visual review showed that the opening clearing blocked placement. Added explicit manual override. The first test script failed from a duplicate local name. Corrected it and ran 68 assertions at each of 1366 × 768, 1024 × 720 and 420 × 800 with hardware acceleration disabled. [System samples during checks](design/pov-checks.csv) peaked at 54% CPU, 59.2% RAM and 55% busiest GPU engine.

The short isolated headless Chrome run with default graphics settings completed the six-second shot at 960 × 458 internal resolution, reporting progress 1 and WebGL error 0. [Playback samples](design/pov-playback.csv) peaked at 53% CPU, 58.3% RAM and 9% busiest GPU engine, with at least 6,537 MiB free. These are whole-machine readings, not application-only, FPS or thermal measurements. Sampling around once per second can miss peaks. The browser editor does not continuously monitor hardware on its own.

Reproduce on Windows with PowerShell 7 using `./design/guard.ps1 -Mode check` or `-Mode sample`. This creates an isolated Chrome profile and ends only that test tree. The guard stops at 80% sampled CPU, physical memory or busiest GPU engine, below 2,560 MiB available RAM, or on missing counters. This is a short smoke test. No sustained performance or user comfort claim follows from it.

## Future entries

Record date, stage, task, prompt reference, visible model and effort, reason for choice, tools, decision, actual checks and outcomes, unresolved issues, artifact links and tested commit. Capture settings at the time of use. Keep plans separate from observed results. Redact private information before publication.
