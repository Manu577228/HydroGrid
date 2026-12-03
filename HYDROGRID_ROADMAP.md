# HydroGrid 3.0 engineering roadmap

Active branch `codex/hydrogrid-3-roadmap`, based on `main` at
`e49639cb96ad4d568fb51f65abb594b5fb00fe92`. Local verification uses
isolated synthetic exercise sessions. Field and agency fixture data are
disposable and separate from production.

## Phase status

| Phase | Status | Evidence and remaining work |
| --- | --- | --- |
| 0. Repository reconciliation | Reconciled | Both UI branches are ancestors of `main`. The frontend build, all 40 backend tests and the combined release health probe passed at baseline. Browser verification continues in Linux Chromium. |
| 1. UI and workflows | In progress | Exercise shell, Command, Copilot, responder, SOS, shelter, incident, simulation and analytics gaps are under review. Verify with local Chromium at desktop, tablet and mobile widths. |
| 2. Copilot | Pending | Extend workspace-scoped deterministic explanations and structured reference links. Bound provider latency and retain the validated Groq review selection. |
| 3. Observability | Pending | Add protected Actuator metrics, structured request logging and a local telemetry stack. Verify application, persistence and exercise metrics. |
| 4. Distributed systems | Pending | Replace process-local event delivery with durable, scoped invalidation. Verify multiple instances, concurrency and recovery before tuning. |
| 5. Performance | Pending | Run an isolated load profile for the exercise flows and record measured throughput, latency, errors and failure recovery. |
| 6. Security and quality | Pending | Review authorization, browser storage, dependency advisories, concurrency, inputs and AI payloads. Add focused regression coverage. |
| 7. Showcase | Pending | Update setup, diagrams, API and data documentation, benchmark evidence, screenshots and case study to match this branch. |

## Repository reconciliation

- `hydrogrid-3.0-responder-ui` at `b29323540710e5587a5d06f9f09954e9decf5a17` was merged in PR [#39](https://github.com/Manu577228/HydroGrid/pull/39).
- `hydrogrid-3.0-analytics-ui` at `7e0c40f7eac116126d2ebde8e685ee09086c9f18` was merged in PR [#40](https://github.com/Manu577228/HydroGrid/pull/40).
- Both branch ancestry checks passed locally. Both GitHub comparisons found zero commits ahead of `main`. No integration commit was needed.
- Reviewed repository instructions, setup, testing and architecture guides, CI, existing test suites and the six Flyway migrations. The exercise uses coordinator-confirmed dispatch, per-unit assignment rows, transactional capacity updates and workspace-scoped offline receipts. Existing benchmark documentation still describes the historical two-policy study while current simulation code runs three policies.
- `(cd backend && mvn -B -ntp verify)` passed 40 tests with Docker running and PostGIS supplied by Testcontainers. An initial run passed 25 and skipped 15 before Docker was available.
- `(cd frontend && npm ci && npm run build)` passed. The baseline generated 73 PWA precache entries.
- `docker compose -p hydrogrid-roadmap config -q` passed. The initial build reached the Docker daemon but the default Buildx state path could not be written from the session. Verification uses a workspace-owned `BUILDX_CONFIG` directory.
- An archived copy of `main` built in Compose with PostgreSQL 16 and PostGIS. The loopback health endpoint returned `UP`.
- The nine seeded policy replays ran against the archived baseline. FIFO reached 92 of 141 critical reports and 670 of 930 reports overall. HydroGrid 2.0 reached 135 and 659, respectively. HydroGrid 3.0 reached 138 and 648. The trace verifier reported zero invalid assignments for all three policies. These are simulated policy outcomes.
- macOS Chromium's multiprocess launch failed with an OS-level Mach port permission error. A single-process retry ran browser cases but remained unstable across contexts. Local browser evidence uses Linux Chromium in Docker.

## Implementation boundaries

Keep REST same-origin, STOMP workspace-scoped and migrations forward-only.
Preserve the current Vercel, Render Singapore and Neon production topology.
Groq receives bounded review choices with deterministic numeric facts.
The AI has read-only access to the exercise and a coordinator confirms
dispatch in the existing workflow.
