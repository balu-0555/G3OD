# G3OD contributor guidance

Read MVP.md, VALIDATION.md and EVIDENCE.md before changing scope. Product planning is in progress. Wait for the founder to approve implementation before writing application code.

- Preserve offline use, standalone asset generation and scene export. Use the same asset definitions in both workflows.
- Read FEASIBILITY.md before choosing dependencies. Keep experiments separate from application code. Verify competition permission, pinned licences and asset provenance before reuse. Preserve independent layer seeds. Treat benchmark fixtures as workloads.
- Keep changes small and reversible. Document new dependencies, versions, licences and attribution requirements before adoption.
- Run relevant checks from VALIDATION.md and report what actually ran. Include a failing seed or reproduction steps for defects.
- Record meaningful decisions, prompts, model and effort settings when visible, outcomes and limitations. Never infer hidden settings. Keep credentials, redemption links and participant identities out of public files.
- Before release, verify the packaged workflow on the reference machine and attach evidence to the tested revision.
- Keep hardware tests brief and capped at 30 FPS on this laptop. Check CPU, GPU and available RAM before and during benchmarks. Stop early on resource pressure or missing counters. Prefer CPU-only regression checks.
