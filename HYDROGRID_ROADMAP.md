# HydroGrid 3.0 engineering roadmap

Current integrated baseline: `41200c7` (PR #56, CI #322 passed). Local verification uses isolated synthetic exercise sessions. Field and agency fixture data are disposable and separate from production. See [3.0 release evidence](docs/3.0-release-evidence.md) for measured results and limitations.

## Phase status

| Phase | Status | Evidence and remaining work |
| --- | --- | --- |
| 0. Repository reconciliation | Verified | Both UI branches are ancestors of `main`. The frontend build, 40 backend tests, 17 Linux Chromium tests, and combined release health passed at baseline. |
| 1. UI and workflows | Verified | The combined image passed 24 browser tests and 160 Chromium/axe scans at 320–1920 px across both themes. Desktop, tablet and handset screenshots informed field layout corrections. |
| 2. Copilot | Verified within test scope | Global fleet coverage, scoped references and follow-ups are integrated; main CI #315 passed. Global fleet calculations remain local and read-only. |
| 3. Observability | Local stack verified | Prometheus, Grafana and Jaeger started locally. Management access checks pass; dashboard screenshots and end-to-end trace evidence remain pending. |
| 4. Distributed systems | Verified within test scope | PostgreSQL outbox, independent receipts, rollback/retry and two-container SIGKILL recovery passed. REST reconciliation remains authoritative; database failover is not tested. |
| 5. Performance | Verified within test scope | 76,209 local HTTP requests, zero observed failures; 100 VUs reached 219.64 requests/s at 28.17 ms p95. Read-only synthetic workload, not production capacity. |
| 6. Security and quality | Pending | Review authorization, browser storage, dependency advisories, concurrency, inputs and AI payloads. Add focused regression coverage. |
| 7. Showcase | In progress | Release evidence and recovery procedure merged in PR #56. Final documentation, screenshots and authorized deployment verification remain. |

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
Groq receives a fixed topic and two approved review choices. Workspace
facts and calculations stay inside the deterministic backend.
The AI has read-only access to the exercise and a coordinator confirms
dispatch in the existing workflow.
