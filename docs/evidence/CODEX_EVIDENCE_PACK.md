# HydroGrid 3.0 Codex evidence pack

**Latest media supplement:** [December 4 media delivery and README integration audit](#december-4-media-delivery-and-readme-integration-audit).

**Earlier engineering supplement:** 4 December 2026 · Streaming, measured optimization, merged implementation, frontend hosting inspection, final visual documentation and reproducible setup. [Jump to the final audit](#final-december-4-engineering-and-documentation-audit--main).

## December 4 media delivery and README integration audit

**Scope:** 4 December 2026 IST; ChatGPT-assisted documentation and media workflow, culminating in [README commit 27ba06c](https://github.com/Manu577228/HydroGrid/commit/27ba06ccaf02711cb084aa03bd5623e4acfe7ed9). This supplement complements the historical Codex records; it is not a new Codex CLI session or proof of model switching. The participant supplied the video files and attachment URLs, approved the repository changes and reviewed the resulting presentation.

### End-to-end interaction and engineering decisions

| Step | Participant requirement / observed interaction | Action, outcome and evidence boundary |
| --- | --- | --- |
| 1 | Improve the original README before committing | ChatGPT reviewed the supplied README and proposed competition-first ordering: product, measured outcomes, demo, evidence, architecture and setup. A draft was produced; no claim that this draft was committed. The actual remote README was subsequently retrieved and used as the source of truth. |
| 2 | Explore Vimeo, YouTube, 4K and 8K delivery | Evaluated external hosting versus native GitHub attachment playback. External iframe players were rejected for README inline playback. Native attachments and a full-video external link were chosen. No Vimeo or YouTube upload occurred in this workflow. |
| 3 | Preserve the complete video under the participant's free GitHub 10 MB attachment constraint | Original product video reported as 3840 × 2160, 30 fps, H.264, approximately 124.88 MB and 5:13. The earlier 1 GB estimate was not the reported size of the uploaded file. Lossless compression to 10 MB was not established. |
| 4 | Attempt a single 4K file below 10 MB | The conversation reports a higher-frame-rate processing attempt exceeding its limit, followed by a 4.98 MB, 1 fps, mono, 4K-dimension version. This preserved duration and dimensions but not motion or original fidelity. Rejected as unsuitable for the demo. |
| 5 | Compress normally | The conversation reports a 9.31 MB MP4 at 360p, 24 fps, mono, full 5:13 duration. This improved smoothness relative to the 1 fps version but sacrificed resolution. Not selected as the final primary edition. |
| 6 | Preserve original quality with native playback | A GitHub Releases original-file download was considered, but not uploaded; release download was not guaranteed inline playback. The participant preferred segmented native playback. The original was reportedly stream-copied into 21 MP4 clips, largest 8.27 MB, with H.264/AAC and 4K/30 fps retained. The historical chat reports these measurements; raw ffprobe logs, exact commands and checksums are not preserved here, so independent byte/packet verification is outstanding. |
| 7 | Add the second Nova presentation | Participant supplied five pre-split files (Nova-1.mp4 through nova-5.mp4). Earlier assistant reported 9.49, 9.17, 9.46, 5.01 and 9.12 MB, approximately 88 seconds total, 4K/25 fps. Treat these as conversation-reported rather than independently replicated measurements. No new compression was requested. |
| 8 | Upload directly to HydroGrid | Connected GitHub actions could fetch and replace UTF-8 README text but did not expose a binary attachment upload action. Participant manually uploaded the clips and supplied the generated URLs. No fictitious upload or placeholder attachment was committed. |
| 9 | Integrate Nova | Five URLs inserted in supplied order, preserving the earlier presentation and Internet Archive link. [0b6dc1a](https://github.com/Manu577228/HydroGrid/commit/0b6dc1aed75be11f3728da122281a2b0f98d7b0a). |
| 10 | Integrate the complete product demo | Twenty-one URLs inserted in supplied order, with an expandable section, preserving existing content. Read-back matched the intended README and all 21 links were found. [97c45a2](https://github.com/Manu577228/HydroGrid/commit/97c45a2cdd349eee26bd20f99f4eb0ac49404549). |
| 11 | Replace the Google Drive link | Changed only the existing product-demo destination to the participant-provided URL; read-back matched. [ff3f8a7](https://github.com/Manu577228/HydroGrid/commit/ff3f8a76c92163a250da977b8acacecaa490120f). |
| 12 | Correct old demo still appearing as primary | Promoted the new 5:13 edition and moved the older 2:55 video to an archival disclosure. Removed the outdated Full HD label rather than attributing unverified quality to the new external file. [c09ffe8](https://github.com/Manu577228/HydroGrid/commit/c09ffe88f41b210ad5229686933288acfb39fc65). |
| 13 | Match Nova collapsible layout | Wrapped Nova parts 2–5 in a disclosure; retained first clip and external link. [19b3057](https://github.com/Manu577228/HydroGrid/commit/19b3057c4373e4ea403987eada79455239f26f42). |
| 14 | Collapse both complete collections and promote uninterrupted viewing | Both 4K sets now use closed-by-default details blocks including part 1. Google Drive and Internet Archive links appear above the respective clip collections. Both historical videos remain in separate archival disclosures. Read-back confirmed all 28 attachments (26 new plus two archival) preserved. [5c944f9](https://github.com/Manu577228/HydroGrid/commit/5c944f9c6920c11a4f40da6d6ca539c2a135bd5c). |
| 15 | Correct playback sequence after participant review | Participant reported actual content order was reversed despite ascending labels. Reversed each group's URL mapping independently, keeping labels 1–21 and 1–5, with read-back equality and 26 numbered attachments. [27ba06c](https://github.com/Manu577228/HydroGrid/commit/27ba06ccaf02711cb084aa03bd5623e4acfe7ed9). Actual chronological playback remains to be confirmed by the participant. |
| 16 | Capture complete evidence | Add this dated supplement and model decision log cross-reference; retain the existing lifecycle, model records and engineering evidence rather than replacing them. |

### Final deliverable and reproducibility

- [Immutable README at final media revision](https://github.com/Manu577228/HydroGrid/blob/27ba06ccaf02711cb084aa03bd5623e4acfe7ed9/README.md#product-demo--video-showcase) contains every numbered attachment URL, the final mapping, both original archive URLs and the external full-video destinations.
- [Current video showcase](../../README.md#product-demo--video-showcase).
- [Uninterrupted product demo](https://drive.google.com/file/d/1jJ8GMaX2-H7PTDvZ0NfsGTn9CX2Muchb/view?usp=drive_link) and [Nova presentation](https://archive.org/details/nova-hydro-grid). External permissions, availability and actual streaming resolution have not been independently checked.
- Reproducible repository procedure: fetch current README and blob SHA; locate exact section; verify expected counts and unique anchors; edit only intended text; commit with current SHA to main; fetch again and compare complete content. The GitHub connector returned commit and content SHAs. No application code, hosting configuration or database was changed by these README commits.
- For a future media audit, use ffprobe to record duration, dimensions, frame rates, codecs and file sizes; split at keyframes using stream copy rather than re-encoding; check each output against the actual upload limit; compare decoded frame/audio continuity and record SHA-256 checksums for unchanged originals. These are recommended reproducibility steps, not a claim that these exact commands or checks were executed in the historical session.
- Final acceptance gates: signed-out access to both external links; expand each collection; inspect first and last frames of each clip and adjacency of all 26 clips; confirm audio, native playback and effective resolution in a supported browser. No browser playback test, CI run or codec-level quality comparison was established by the README read-back.

### Capability use, model discipline and scoring relevance

| Dimension | Evidence and task fit |
| --- | --- |
| Understand / Plan | Participant iteratively clarified free hosting, inline playback, quality, uninterrupted viewing and competition presentation. Alternatives were evaluated against conflicting constraints rather than pretending all could be satisfied simultaneously. |
| Build / Document / Ship | ChatGPT used connected GitHub file reads and SHA-guarded writes; participant performed binary upload; seven linked README commits establish a public change trail. |
| Test / Review | Source equality checks, unique anchor and count guards, preservation of attachment links and participant-reported ordering defect followed by corrective commit. Source checks do not prove browser playback. |
| Automate | Repeated connector operations performed bounded, deterministic text transformations and read-back checks. No new CI automation was added for this media workflow. |
| Model and reasoning | The final evidence-writing interaction is ChatGPT GPT-6.2; exact effort and earlier per-turn model IDs are not independently available. No deliberate multi-model comparison or switch was established in this media workflow. See [actual historical Codex model metadata and decision log](MODEL_DECISION_LOG.md). |
| Risk-based task fit | Routine link substitution and Markdown wrapping need limited complexity; video size/quality trade-offs and chronological verification warrant additional checking. This is a retrospective task-fit rationale, not a claim of measured model or effort changes. |
| Human oversight | Participant chose GitHub Free, supplied the media and URLs, approved direct commits, requested archival preservation/layout revisions and identified the ordering regression. |
| Integrity and confidentiality | Publish evidence-bearing prompts/requirements, public artifact links, commit SHAs, measured outcomes with provenance and known failures. Exclude credentials, tokens, cookies, private identifiers, internal reasoning and raw sensitive logs. Do not fabricate model diversity to obtain marks. |

The competition's Codex capability and model discipline marks should be assessed against actual Codex session metadata, not inferred from this ChatGPT/GitHub workflow. To extend the existing historical model evidence, the participant should supply sanitized post-November-27 Codex records containing actual model/effort fields, task labels, overrides, recorded rationale and verification artifacts. No new Codex CLI session logs were available to this interaction.

---

## HydroGrid 3.0 — competition evidence and engineering audit

**Evidence snapshot:** 4 December 2026 IST · integrated repository baseline [`f25b1a4`](https://github.com/Manu577228/HydroGrid/commit/f25b1a449e15ce639ad118d1f862be6d870a4dd3) · [CI 47228526230](https://github.com/Manu577228/HydroGrid/actions/runs/47228526230) successful. This is a source and development evidence snapshot, not a certification of the deployed application. The original 26–27 November evidence is retained below with its historical anchors, exact prompts and source references.

### Start here: judge's reading route

- **Two-minute overview:** HydroGrid is an offline-capable disaster-response decision-support prototype. A resident queues an SOS, a coordinator reviews incidents and confirms assignments, responders record progress, and a shelter admits arrivals. Each action is scoped to an exercise workspace.
- **Try it:** [judge walkthrough](../demo.md), [live Vercel exercise](https://hydrogrid-response.vercel.app/), [local setup](../setup.md). Hosted revision and availability need a fresh release check; never infer a deployed SHA from GitHub alone.
- **Understand the implementation:** [architecture](../architecture/README.md), [engineering](../engineering.md), [3.0 release evidence](../3.0-release-evidence.md), [roadmap](../../HYDROGRID_ROADMAP.md).
- **Audit the engineering:** [testing](../testing.md), [review findings](REVIEW_FINDINGS.md), [requirement traceability](TRACEABILITY_MATRIX.md).
- **Audit Codex itself:** [capability matrix](CAPABILITY_MATRIX.md), [actual model/effort records](MODEL_DECISION_LOG.md), [persistent instructions](../../AGENTS.md). The documented 2.0 session records are evidence of Codex use; 3.0 Git/CI artifacts are evidence of engineering outcomes, not independent proof of particular prompts or models.
- **Before submitting:** [checklist](../submission-checklist.md), [deployment guide](../deployment.md). Eligibility, final publication, official form, and permission for disclosure remain participant decisions.

### What changed from 2.0 to 3.0

| Area | Historical 2.0 | Integrated 3.0 development evidence |
| --- | --- | --- |
| Offline response | IndexedDB SOS and mission replay, scoped idempotency | Additional offline/responder workflow and UI work ([PR #14](https://github.com/Manu577228/HydroGrid/pull/14), [PR #15](https://github.com/Manu577228/HydroGrid/pull/15), [PR #16](https://github.com/Manu577228/HydroGrid/pull/16)) |
| Allocation | Capacity, equipment and reachability checks, ranked single units | Multi-unit planning, replay comparison and experimental bounded beam search ([PR #49](https://github.com/Manu577228/HydroGrid/pull/49), [PR #51](https://github.com/Manu577228/HydroGrid/pull/51), [PR #52](https://github.com/Manu577228/HydroGrid/pull/52)) |
| Advisory | Deterministic dispatch ranking | Coordinator-scoped fleet advisory, read-only operational Copilot, scoped references and follow-ups ([PR #21](https://github.com/Manu577228/HydroGrid/pull/21), [PR #53](https://github.com/Manu577228/HydroGrid/pull/53), [PR #54](https://github.com/Manu577228/HydroGrid/pull/54), [PR #55](https://github.com/Manu577228/HydroGrid/pull/55)) |
| Realtime | Scoped STOMP invalidation after commit | PostgreSQL transactional outbox, replica receipts, retries, local two-process failure recovery ([PR #44](https://github.com/Manu577228/HydroGrid/pull/44), [PR #50](https://github.com/Manu577228/HydroGrid/pull/50), [PR #56](https://github.com/Manu577228/HydroGrid/pull/56)) |
| Operations | Health, build and release checks | Local observability stack, management exposure check, bounded k6 smoke test, on-demand audit, Node 24 action migration ([PR #46](https://github.com/Manu577228/HydroGrid/pull/46), [PR #47](https://github.com/Manu577228/HydroGrid/pull/47), [PR #48](https://github.com/Manu577228/HydroGrid/pull/48), [PR #58](https://github.com/Manu577228/HydroGrid/pull/58), [PR #60](https://github.com/Manu577228/HydroGrid/pull/60)) |
| Verification | 25 backend / 17 local browser/API / 120 scans (split release) | 54 backend / 28 browser/API at [CI 47225483839](https://github.com/Manu577228/HydroGrid/actions/runs/47225483839); 160 accessibility scans at [CI 47225519517](https://github.com/Manu577228/HydroGrid/actions/runs/47225519517) |

### 3.0 architecture in plain language

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#111111","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#555555","signalColor":"#111111","signalTextColor":"#111111","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart TD
    C["Citizen / responder browser"] --> Q["IndexedDB pending actions"]
    Q --> A["Scoped REST and security checks"]
    O["Coordinator"] --> A
    A --> E["Deterministic route / fleet advisory"]
    A --> T["Transactional state change"]
    T --> P["PostgreSQL + PostGIS"]
    T --> X["Transactional event outbox"]
    X --> R1["Replica relay + receipt"]
    X --> R2["Other replica relay + receipt"]
    R1 --> S["Scoped STOMP invalidations"]
    R2 --> S
    S --> C
    C -->|"Reconnect: authoritative snapshot"| A
    E --> AI["Read-only Copilot explanation"]
    AI --> O
```

This logical view shows the local replicated implementation, not a claim that production runs two replicas. Advisory and Copilot do not independently dispatch units. The database transaction is the state boundary; broker receipt is not client acknowledgement. A reconnect fetches authoritative REST state.

### Measured outcomes: what the evidence actually supports

**Paired synthetic policy evaluation** (nine runs, 930 reports including 141 critical, 120-minute horizon; [method and limits](../3.0-release-evidence.md)):

| Policy | Critical reached | Overall reached | Unserved |
| --- | ---: | ---: | ---: |
| FIFO | 92/141 (65.2%) | 670/930 | 260 |
| HydroGrid 2.0 | 135/141 (95.7%) | 659/930 | 271 |
| Initial multi-unit 3.0 | 138/141 (97.9%) | 648/930 | 282 |
| Experimental beam advisory | 138/141 (97.9%) | 654/930 | 276 |

- The 3.0 strategies reach 46 more critical reports than FIFO, but beam reaches 16 fewer reports overall than FIFO. Against 2.0, beam reaches three more critical and five fewer overall.
- Beam reaches six more reports than initial multi-unit with the same critical coverage. Some individual runs worsen; one scenario gained seven reports while mean response rose from 35.28 to 37.41 minutes.
- This is controlled synthetic replay, not lives saved, a guarantee of optimal scheduling, or a field trial. The current fleet advisory is read-only; the dispatch operator remains responsible.
- [Beam verification](https://github.com/Manu577228/HydroGrid/actions/runs/47217642093) recorded 53 backend and 28 browser tests. The integrated audit later recorded 54/28.

**Bounded local HTTP performance** ([recorded workload and caveats](../3.0-release-evidence.md)):

| VUs | Requests | Requests/s | Mean ms | p95 ms | p99 ms |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 25 public | 3,158 | 29.91 | 4.55 | 8.76 | 15.00 |
| 50 authenticated | 18,865 | 117.78 | 5.25 | 17.73 | 29.23 |
| 100 authenticated | 35,217 | 219.64 | 8.05 | 28.17 | 40.73 |
| 50 repeat | 18,969 | 117.95 | 3.81 | 11.24 | 18.44 |

- 76,209 requests and 152,412 checks; zero observed request/check failures in the supplied local runs; configured thresholds passed.
- Authenticated traffic was read-only within a synthetic workspace. VUs are not simultaneous in-flight requests. The exact running SHA, CPU/memory utilization and production capacity were not independently captured.
- Do not present these figures as hosted latency, maximum throughput, a write-heavy stress test or an SLA.

**Reliability and engineering quality**

- Outbox transaction rollback, independent replica receipts, failed broker handoff and retry semantics are covered by [PR #44](https://github.com/Manu577228/HydroGrid/pull/44) and [PR #50](https://github.com/Manu577228/HydroGrid/pull/50).
- Developer-recorded two-container SIGKILL recovery passed with a surviving replica, durable handoff receipt, REST reconciliation, resumed live delivery and disposable resource cleanup. [Recovery script](../../deploy/check-replica-recovery.mjs) · [PR #56](https://github.com/Manu577228/HydroGrid/pull/56). Exact local SHA was not independently captured.
- Final integrated checks at [CI 47225483839](https://github.com/Manu577228/HydroGrid/actions/runs/47225483839): 54 backend tests and 28 browser/API checks. The separate [release audit](https://github.com/Manu577228/HydroGrid/actions/runs/47225519517) reported 160 axe/layout scans with no detected issues in the sampled states, zero frontend runtime/Playwright advisories, three Java packages with advisory matches and six full frontend dependency-tree findings (including one critical).
- The checks were not universally green: [run 47226455074](https://github.com/Manu577228/HydroGrid/actions/runs/47226455074) had successful backend and failed release job at Docker Compose startup. Later [main checks](https://github.com/Manu577228/HydroGrid/actions/runs/47228526230) passed after the Node 24 workflow maintenance. Do not infer root cause or claim the maintenance fixed that particular failure.
- Local Prometheus, Grafana and Jaeger startup is recorded; dashboard captures and end-to-end tracing remain unrecorded. Neither database failover nor exactly-once client delivery has been established.

### 3.0 development chronology (merged PR records)

| Engineering milestone | Public audit trail |
| --- | --- |
| Initial 3.0 UI, responder, offline, verification | [PR #11](https://github.com/Manu577228/HydroGrid/pull/11)–[PR #16](https://github.com/Manu577228/HydroGrid/pull/16) |
| Simulation UI, regression and three-policy benchmark | [PR #17](https://github.com/Manu577228/HydroGrid/pull/17)–[PR #20](https://github.com/Manu577228/HydroGrid/pull/20) |
| Read-only Copilot, authorization and provider debugging | [PR #21](https://github.com/Manu577228/HydroGrid/pull/21)–[PR #32](https://github.com/Manu577228/HydroGrid/pull/32) |
| AI resilience, provider integration, Copilot intelligence and UI | [PR #33](https://github.com/Manu577228/HydroGrid/pull/33)–[PR #40](https://github.com/Manu577228/HydroGrid/pull/40) |
| Roadmap, distributed implementation checkpoint and correction | [PR #41](https://github.com/Manu577228/HydroGrid/pull/41), [PR #42](https://github.com/Manu577228/HydroGrid/pull/42), [PR #43](https://github.com/Manu577228/HydroGrid/pull/43) |
| Outbox rollback/replica receipts, management security, observability, load smoke | [PR #44](https://github.com/Manu577228/HydroGrid/pull/44)–[PR #48](https://github.com/Manu577228/HydroGrid/pull/48) |
| Fleet planner, outbox retry, replay, beam, advisory and fleet UI/Copilot | [PR #49](https://github.com/Manu577228/HydroGrid/pull/49)–[PR #55](https://github.com/Manu577228/HydroGrid/pull/55) |
| Physical failure recovery, documentation, final audit and README | [PR #56](https://github.com/Manu577228/HydroGrid/pull/56)–[PR #59](https://github.com/Manu577228/HydroGrid/pull/59) |
| CI action-runtime maintenance | [PR #60](https://github.com/Manu577228/HydroGrid/pull/60) · [CI 47228526230](https://github.com/Manu577228/HydroGrid/actions/runs/47228526230) |

PR chronology establishes the engineering sequence. It does not establish private conversation contents, exact local execution environments or who performed each subtask. See the individual PRs for timestamps, files and review history.

### Lifecycle: eight stages, now covering both generations

| Stage | 3.0 extension | Where to verify |
| --- | --- | --- |
| Understand | Need for coordinated multi-unit advice, outage recovery, performance and operational visibility | [01](lifecycle/01-understand.md), [roadmap](../../HYDROGRID_ROADMAP.md) |
| Plan | Keep existing topology and safety boundaries; isolate advisory, replay, outbox and telemetry | [02](lifecycle/02-plan.md), [PR #41](https://github.com/Manu577228/HydroGrid/pull/41) |
| Build | Implement offline/role UI, Copilot, distributed events and fleet planning in scoped changes | [03](lifecycle/03-build.md), [PR #21](https://github.com/Manu577228/HydroGrid/pull/21), [PR #44](https://github.com/Manu577228/HydroGrid/pull/44), [PR #49](https://github.com/Manu577228/HydroGrid/pull/49), [PR #55](https://github.com/Manu577228/HydroGrid/pull/55) |
| Test | Pair seeded workloads, inspect CI, test security, physical recovery and load | [04](lifecycle/04-test.md), [CI 47225483839](https://github.com/Manu577228/HydroGrid/actions/runs/47225483839), [CI 47225519517](https://github.com/Manu577228/HydroGrid/actions/runs/47225519517) |
| Review | Record failed jobs, security residuals, benchmark trade-offs and proof boundaries | [05](lifecycle/05-review.md), [findings](REVIEW_FINDINGS.md) |
| Document | Preserve the original prompt/model evidence; reconcile all evidence pages with 3.0 source | [06](lifecycle/06-document.md), [PR #57](https://github.com/Manu577228/HydroGrid/pull/57), [PR #59](https://github.com/Manu577228/HydroGrid/pull/59) |
| Ship | Separate merged, tested, locally verified and actually deployed revisions | [07](lifecycle/07-ship.md), [deployment](../deployment.md) |
| Automate | CI, audit, smoke, recovery script and runtime retry | [08](lifecycle/08-automate.md), [PR #47](https://github.com/Manu577228/HydroGrid/pull/47), [PR #48](https://github.com/Manu577228/HydroGrid/pull/48), [PR #58](https://github.com/Manu577228/HydroGrid/pull/58), [PR #60](https://github.com/Manu577228/HydroGrid/pull/60) |

### Competition scoring: evidence, not self-awarded marks

- **Lifecycle coverage (30):** every stage has a historical record, a current extension, a public artifact and a limitation.
- **Codex capability fit (25):** historical session metadata, agent scopes, repository instructions, tools, and reviewed artifacts establish actual recorded use. New PRs alone cannot prove new Codex capabilities.
- **Model and reasoning discipline (20):** actual historic model/effort values and inherited settings are preserved. No fabricated model switching, prompts, cost comparison, chain-of-thought or new metadata. [Decision log](MODEL_DECISION_LOG.md)
- **Working result (15):** code, tests, reproducible setup, load, recovery and advisory comparisons. Explicit unresolved security and deployment gates.
- **Originality (10):** offline coordination across roles, explainable spatial and allocation algorithms, and paired policy evaluation with unfavorable as well as favorable outcomes.

### Evidence integrity and remaining gates

- **Publicly inspectable:** source and PR history, CI outcomes, workflow definitions, reproducible commands and checked-in documentation.
- **Developer-reported:** local k6 measurements, physical recovery terminal output, local telemetry stack startup. Retain the original limitations instead of upgrading them to independently replicated results.
- **Participant-only:** actual post-27-November Codex prompt snippets, tool/subagent events, model/effort fields, approval history and any unrecorded session evidence. Extract credential-safe facts from local records before claiming them.
- **Production:** custom domain `hydrogrid.is-pro.dev` was reported by the participant; provider deployment ID, exact SHA, domain health, route and WebSocket checks have not been independently verified in this documentation pass. Existing URLs and 2.0 records remain historical, not a current deployment assertion.
- **Final approval:** inspect the proposed documentation diff, link validity, CI, remaining security findings, signed-out demo and exact deployment revision; participant approval is required before merging or submitting.

---

## Final December 4 engineering and documentation audit — main

> **Scope and evidence rules.** This dated supplement tracks the completed post-snapshot work through main commit [`5e22877`](https://github.com/Manu577228/HydroGrid/commit/5e22877042f69e05d95ffff77970cd9291bf93a3). All repository changes below are source-backed; CI links show the result for their exact commit. **The 26–27 November Codex prompts, models, effort levels, subagent events and historic evidence remain an archive** below, not a claim that the same model/settings were used for these December actions. We do not publish private reasoning, credentials or unsupported deployment assertions.

### One-page executive overview

- **Creator and accountability:** [Manu Bharadwaj](https://github.com/Manu577228), solo builder, responsible for approving feature scope, integrations and the public-facing README.
- **Product:** HydroGrid 3.0 links a synthetic offline SOS, explainable triage, coordinator-approved dispatch, responder status changes, shelter reservations/admission, maps, analytics and fixed-seed policy replay.
- **Role and data boundaries:** Browser-owned practice workspaces, citizen accounts, scoped private field GPS and independently enrolled agency operations remain separate. The Bengaluru view provides attributed public context; simulated incidents are not emergency alerts.
- **Stack:** React 19, TypeScript, Vite, Tailwind, Leaflet, TanStack Query, IndexedDB/Dexie, Workbox, Java 21, Spring Boot 3.5, Spring Security, PostgreSQL/PostGIS, Flyway, WebSocket/STOMP, Docker, GitHub Actions, Playwright, Testcontainers, Vercel, Render and Neon. Kafka and Redis are **optional**, default-off integrations.
- **Auditable outcomes:** [Main CI after final README/stack changes](https://github.com/Manu577228/HydroGrid/actions/runs/47298031866) succeeded. The optional streaming path passed dedicated CI smoke/benchmark tests; a separate 200-event CI measurement produced 81.71 event receipts per second of observed burst drain and 1.73 seconds p95 receipt latency.
- **No unsupported claims:** Synthetic policy results do not establish lives saved; CI measurements are not production SLOs; Redis cache acceleration has not been measured; production Kafka/Redis is not configured by this repository change; and final public deployment end-to-end health is not established by GitHub CI.

### Architecture changes after the earlier 3.0 snapshot

| Component | Implementation | Concrete source / proof | Truth boundary |
| --- | --- | --- | --- |
| Transactional publication | New nullable `kafka_published_at` column and partial pending index; relay reads committed `realtime_outbox` rows using `FOR UPDATE SKIP LOCKED`, sends to the `hydrogrid.realtime.v1` topic, and marks **only acknowledged** records published | [Relay](../../backend/src/main/java/com/hydrogrid/config/KafkaOutboxRelay.java) · [Migration 0404](../../backend/src/main/resources/db/migration/V2026120404__kafka_outbox.sql) · [Kafka/Redis PR #64](https://github.com/Manu577228/HydroGrid/pull/64) | At-least-once; uncertain sends may be replayed; not globally exactly-once |
| Faster bounded relay | Batch size increased to 100, polling delay reduced to 250 ms, concurrent send submissions with a shared bounded acknowledgment deadline | [Optimization commit](https://github.com/Manu577228/HydroGrid/commit/c5f9b2b3df0a074e3ff9e1c6b20d3ac3073a5210) · [optimized CI](https://github.com/Manu577228/HydroGrid/actions/runs/47291816563) | Pipelined publishing improves this synthetic burst, not proof of sustained or strict per-session ordering |
| Kafka audit consumer | JSON event validation; idempotent `kafka_event_receipts` insertion; accepted/duplicate counters; retry and DLT on failure | [Consumer](../../backend/src/main/java/com/hydrogrid/config/KafkaEventConsumer.java) · [Recovery configuration](../../backend/src/main/java/com/hydrogrid/config/KafkaRecoveryConfiguration.java) · [Migration 0405](../../backend/src/main/resources/db/migration/V2026120405__kafka_event_receipts.sql) | Audit consumer, not the dispatcher or source of truth; DLT access/retention needed |
| Redis | Five-minute shared cache for **public Bengaluru traffic snapshots**, with local/provider fallback and read/write failure counters | [PublicTrafficCache](../../backend/src/main/java/com/hydrogrid/api/PublicTrafficCache.java) · [TrafficFeed](../../backend/src/main/java/com/hydrogrid/api/TrafficFeed.java) | No SOS, private GPS or credentials stored; Redis speed and full provider-outage fallback were not independently benchmarked |
| Existing real-time delivery | PostgreSQL-backed per-instance receipt/outbox and scoped STOMP remain separate from Kafka | [LiveUpdates](../../backend/src/main/java/com/hydrogrid/config/LiveUpdates.java) · [architecture](../architecture/README.md) | STOMP events trigger refresh; delivery to the browser is not exactly-once guaranteed |
| Security boundary | `AccountRateLimiter` remains PostgreSQL-based and private writes retain server-side scopes | [Rate limiter](../../backend/src/main/java/com/hydrogrid/api/AccountRateLimiter.java) · [security](../security.md) | Redis failure cannot silently relax account limits |
| Local deployment | Opt-in single-broker Apache Kafka 4 and Redis 7.4 Compose overlay, plus optional replica overlay | [Compose streaming](../../compose.streaming.yaml) · [scaling](../../compose.streaming.scaling.yaml) · [guide](../streaming.md) | No broker TLS/auth or HA in the local example; disabled in ordinary hosting unless explicitly configured |
| Verification | Synthetic outbox injection, Kafka failure/restart and replay, Redis availability/offline application health, CI benchmark of a 200-event burst | [Smoke script](../../deploy/check-streaming.sh) · [benchmark script](../../deploy/benchmark-streaming.sh) · [CI workflow](../../.github/workflows/ci.yml) | These are bounded, disposable CI conditions, not exhaustive chaos tests |

### Streaming development sequence and corrective review

1. **Understand the boundary:** Keep PostgreSQL authoritative, preserve the existing scoped STOMP path, and avoid turning a prototype into a multi-service production dependency. [`AGENTS.md`](../../AGENTS.md) defines the invariant that all publications follow committed writes.
2. **Plan optional infrastructure:** Introduce Kafka as an audit/event fan-out extension and Redis only for public feed snapshots, both behind configuration flags. No real SOS or private location was to be shared in cache.
3. **Build initial relay and consumer:** Add Kafka/Redis dependencies, schema migrations, relay, validation, dead-letter recovery, metrics, and focused unit tests. [Initial commit](https://github.com/Manu577228/HydroGrid/commit/0d05b531d8932df958973ecab09b252f54574592) · [supporting commit](https://github.com/Manu577228/HydroGrid/commit/dade5104be7ca02949501a2dde6d33bcd777d32a).
4. **Fix a real integration regression:** The first CI attempt exposed a duplicated Flyway migration version (`2026120403`). The newly introduced migrations were renumbered to `2026120404` and `2026120405` without rewriting released history. [Correction](https://github.com/Manu577228/HydroGrid/commit/5a6b7018b3269c03fe23a77dc7426562327b9217) · [subsequent successful CI](https://github.com/Manu577228/HydroGrid/actions/runs/47288164063).
5. **Add failure-oriented checks:** Extend CI with a disposable streaming Compose job that tests pending events during a Kafka outage, recovery after restart, duplicate-eligible replay and application health after Redis stops. [Streaming CI addition](https://github.com/Manu577228/HydroGrid/commit/6b49f8ee6c42d9a02ec5b1ca9a51d3fb7edb93fe). Early CI attempts encountered Maven Central HTTP 429; a rerun completed all three jobs.
6. **Measure the initial design:** Add same-run 200-request sequential health probes for enabled/disabled operation and a 200-event receipt benchmark. [Benchmark introduction](https://github.com/Manu577228/HydroGrid/commit/a13c6f8506f23d09b3f23409a213bc0df3d0c078) · [successful baseline CI](https://github.com/Manu577228/HydroGrid/actions/runs/47291219432).
7. **Optimize based on observed bottlenecks:** Replace serial send-and-wait with pipelined submissions and a bounded total acknowledgment deadline; increase batch size and reduce polling interval. [Relay change](https://github.com/Manu577228/HydroGrid/commit/c5f9b2b3df0a074e3ff9e1c6b20d3ac3073a5210) · [successful tuned CI](https://github.com/Manu577228/HydroGrid/actions/runs/47291816563).
8. **Document limits and merge:** Publish observed results and known weaknesses in [docs/streaming.md](../streaming.md) and [architecture](../architecture/README.md); feature changes merged through [PR #64](https://github.com/Manu577228/HydroGrid/pull/64). [Successful post-merge main CI](https://github.com/Manu577228/HydroGrid/actions/runs/47293114852).
9. **Review late validation accurately:** A documentation-stage run initially had intermittent Maven HTTP 429 and a release Playwright signed-out/login expectation failure; rerun of failed jobs succeeded. Do not describe the first attempt as green or silently suppress the transient failures. [Run and rerun history](https://github.com/Manu577228/HydroGrid/actions/runs/47292988761).

### Streaming CI — observed measurements (4 December 2026)

| Metric | Initial relay | Tuned relay | Interpretation |
| --- | ---: | ---: | --- |
| Synthetic events with Kafka audit receipts | 200/200 | 200/200 | Complete receipt coverage for this injected burst |
| Observed end-to-end drain | 11.52 s | 2.45 s | Includes poll overhead, not just broker time |
| Observed drain throughput | 17.37 receipts/s | 81.71 receipts/s | **4.70×** ratio between separate CI runner observations |
| Mean receipt latency | 5.57 s | 1.12 s | From synthetic event creation to receipt |
| p95 receipt latency | 10.27 s | 1.73 s | **83.1% reduction** in the observed sample |
| Health requests, feature off | 200 | 200 | Sequential probe, not high-load concurrency |
| Health p95, feature off | 3.678 ms | 3.410 ms | Different job executions |
| Health p95, feature on | 4.311 ms | 3.461 ms | Tuned observed delta: +0.051 ms |

- **Reproduction:** Run [deploy/benchmark-streaming.sh](../../deploy/benchmark-streaming.sh) in the CI-defined disposable streaming environment, or inspect the [initial](https://github.com/Manu577228/HydroGrid/actions/runs/47291219432) and [tuned](https://github.com/Manu577228/HydroGrid/actions/runs/47291816563) run artifacts.
- **Reasoning boundary:** Ratios are arithmetic comparisons of two observed runs, not isolated proof of causal effect. Neither 100% receipts in a synthetic batch nor at-least-once Kafka acknowledgment means exactly-once client delivery, permanent availability, real rescue outcome, or production capacity.
- **Redis note:** The cache code and fault-tolerance paths are implemented and unit-tested, but a cache hit-rate/performance benchmark is not on record.

### Final interface, documentation and release work

| Date / milestone | Public artifact | What it establishes |
| --- | --- | --- |
| 4 Dec · Elaborated 3.0 README and replaced legacy 2.0 top banner | [README expansion](https://github.com/Manu577228/HydroGrid/commit/41d3c07daef1ce68a256df30548283e33e0961eb) | 806-line README at that revision, new correctly labeled SVG hero and explicit role/workflow walkthroughs |
| 4 Dec · Color-coded architecture diagrams | [Diagram revision](https://github.com/Manu577228/HydroGrid/commit/a3b2b538ac9299bf25569a5d59d2f64897f40908) | Colored Mermaid class definitions and an optional Kafka/Redis flow; source change, not a pixel-verified browser screenshot |
| 4 Dec · Monochrome cartoon rescue banner | [Illustrated SVG](https://github.com/Manu577228/HydroGrid/commit/f9066909121654794fcd94d10f1aa9047a210391) | Reproducible image asset in source; not a claim that a generated binary PNG was uploaded |
| 4 Dec · Colorful illustrated hero and full stack / setup | [Documentation revision](https://github.com/Manu577228/HydroGrid/commit/5e22877042f69e05d95ffff77970cd9291bf93a3) · [successful CI](https://github.com/Manu577228/HydroGrid/actions/runs/47298031866) | 1,046-line README at that revision, versioned tech categories, Docker/native/optional streaming setup and a corrected `docs/setup.md` branch command |
| 4 Dec · Full-width creator credit and updated evidence | Current README + current document | Improves attribution and traceability; does not change runtime behavior |

**Deployment chronology, not an end-to-end guarantee:** [Vercel](https://hydrogrid-response.vercel.app/) is the preferred frontend domain; `frontend/vercel.json` routes `/api/:path*` to Render and the Java service uses Neon PostgreSQL/PostGIS. Vercel's earlier production deployment was built from `submission-final-audit` (a 2.0-era revision) even while `main` generated ready previews. A new Vercel production build from `main` revision `41d3c07` reached **READY**, according to the connected deployment records. That check confirms a successful production frontend build, **not** a fresh complete API/WebSocket/database acceptance pass or that subsequent README-only commits were redeployed. Optional Kafka/Redis was **not** verified live in production.

### Requirement-to-evidence map for the final revision

| Lifecycle stage | Concrete final-stage work | Reproducible / reviewable anchor |
| --- | --- | --- |
| **Understand** | Identify dated 2.0 production and 3.0 preview mismatch; preserve source-of-truth and exercise boundaries | [Deployment guide](../deployment.md) · [Vercel config](../../frontend/vercel.json) |
| **Plan** | Opt-in Kafka/Redis overlay, keep existing PostgreSQL/STOMP and role scopes; organize evidence by measured scope | [docs/streaming.md](../streaming.md) · [AGENTS](../../AGENTS.md) |
| **Build** | Kafka relay, idempotent consumer, DLT, Redis public cache, Compose overlays, colorful README banner | [PR #64](https://github.com/Manu577228/HydroGrid/pull/64) · [banner asset](../../docs/assets/hydrogrid-3-banner.svg) |
| **Test** | New unit checks, broker/cache resilience smoke, synthetic event burst and health probes | [test sources](../../backend/src/test/java/com/hydrogrid) · [streaming CI](https://github.com/Manu577228/HydroGrid/actions/runs/47291816563) |
| **Review** | Flyway version collision correction, transient CI reruns, explicit security/performance caveats | [Flyway fix](https://github.com/Manu577228/HydroGrid/commit/5a6b7018b3269c03fe23a77dc7426562327b9217) · [review findings](REVIEW_FINDINGS.md) |
| **Document** | Full stack, setup, differentiated environments, measured before/after metrics and refreshed evidence pack | [README](../../README.md) · [setup](../setup.md) · [streaming guide](../streaming.md) |
| **Ship** | Feature branch merged via PR #64, main CI passes, Vercel production build inspection | [PR #64](https://github.com/Manu577228/HydroGrid/pull/64) · [main CI](https://github.com/Manu577228/HydroGrid/actions/runs/47293114852) |
| **Automate** | Disposable streaming smoke job, benchmark artifact, normal backend and release CI | [workflow](../../.github/workflows/ci.yml) · [benchmark](../../deploy/benchmark-streaming.sh) |

### Codex capability and model record: what can actually be attributed

- **Confirmed by existing archived session records:** The historical 2.0 Codex work has inspected prompts, tooling, model/effort settings and agent notes in [the original archive](#original-20-evidence-archive--preserved-for-provenance), [the capability matrix](CAPABILITY_MATRIX.md) and [the model decision log](MODEL_DECISION_LOG.md).
- **Confirmed by repository/connected workflow audit:** This final engineering phase used repository inspection, structured source edits, Git branches/commits/PR history, automated CI, tool-based release checks, documentation reviews and multiple evidence-driven corrections. These events are source/workflow evidence, not automatically evidence of a specific Codex binary, agent topology or model.
- **Not asserted:** A new historical `gpt-6.2-sol/ultra` run; a measured model comparison; secret production token setup; unseen private conversation content; final judging or submission status; complete production deployment verification.
- **Human decision record:** The participant explicitly approved implementation of Kafka/Redis, later approved merge, and requested README and visual documentation improvements. [Merged implementation](https://github.com/Manu577228/HydroGrid/pull/64) and this documentation are the checkable artifacts; conversation authorization is not independently recorded as a repository artifact.
- **Evidence hygiene:** Do not relabel generated artwork as operational imagery, change a 2.0 data point into a 3.0 measurement, promote one synthetic burst into a load rating, or describe future work as completed.

### Open issues and limitations retained after the final changes

- Optional Kafka/Redis runs locally with a single unauthenticated broker and cache; production requires authenticated and encrypted service connections, DLT/receipt retention, authorization, monitoring and an HA design.
- Current relay holds PostgreSQL row locks while awaiting Kafka acknowledgments; concurrent instances do not guarantee strict in-session order, and uncertain sends may be retried.
- Mixed enabled/disabled replicas can violate pending event retention expectations. Configure replicas consistently before using the optional overlay.
- Redis public cache read/write errors are handled, but a fully observed provider-outage fallback and Redis speedup benchmark are not recorded.
- The Vercel/Render/Neon split is documented and a Vercel 3.0 frontend production build reached READY; fresh end-to-end public SOS, private-role access, session security, WebSocket upgrade and exact deployed commit validation remain unverified by this documentation change.
- Browser accessibility scans cover sampled states, not all WCAG criteria. Earlier dependency audit results still matter and should not be described as completely vulnerability-free.
- The 3.0 seeded dispatch results include unfavorable overall coverage and some response-time trade-offs. No field-validated life-safety performance is claimed.

[Current README](../../README.md) · [Streaming guide](../streaming.md) · [Main CI after final README](https://github.com/Manu577228/HydroGrid/actions/runs/47298031866) · [Original competition checklist](../submission-checklist.md)

---

## Original 2.0 evidence archive — preserved for provenance

The following sections retain the original recorded prompts, model metadata, historical deployment checks and 2.0 timelines. Interpret dates, release URLs and test counts in that historical context, not as current 3.0 results.

**Creator and solo participant** · [Manu Bharadwaj](https://github.com/Manu577228)

HydroGrid lets a judge rehearse how a citizen report travels through a flood-response system with unreliable connectivity. A browser-owned workspace links a queued SOS, a confirmed dispatch, a responder journey and shelter admission to an audit trail. Its separate Bengaluru view displays sourced geographic and environmental data. All rescue outcomes in the exercise are simulated.

[Public repository](https://github.com/Manu577228/HydroGrid) · [Live Vercel exercise](https://hydrogrid-response.vercel.app/) · [Render fallback](https://hydrogrid-demo-7v9f.onrender.com/) · [Judge walkthrough](../demo.md) · [Persistent Codex instructions](../../AGENTS.md) · [Capability matrix](CAPABILITY_MATRIX.md) · [Model decision log](MODEL_DECISION_LOG.md) · [Review findings](REVIEW_FINDINGS.md) · [Traceability matrix](TRACEABILITY_MATRIX.md)

## Competition scope

The participant's *1-Month Build Challenge — Build with Codex* submission brief specifies a new, solo project, complete public source and meaningful Git history, persistent `AGENTS.md`, automated tests, a runnable release, reproducible setup and a credential-safe Evidence Pack. The brief requires real Codex capability use and actual model and reasoning records covering **Understand**, **Plan**, **Build**, **Test**, **Review**, **Document**, **Ship**, and **Automate**. It gives the following rubric.

| Criterion | Points available | Audit entry point |
| --- | ---: | --- |
| Lifecycle Coverage and Depth | 30 | [Eight stages](#lifecycle-records) and [traceability](TRACEABILITY_MATRIX.md) |
| Codex Capability Use and Fit | 25 | [Capability matrix](CAPABILITY_MATRIX.md) |
| Model and Reasoning Discipline | 20 | [Decision log](MODEL_DECISION_LOG.md) |
| Working Result and Engineering Craft | 15 | [Test](lifecycle/04-test.md), [Review](lifecycle/05-review.md) and [live exercise](https://hydrogrid-response.vercel.app/) |
| Problem Worth Solving and Originality | 10 | [Understand](#understand), [Plan](#plan) and [controlled comparisons](../benchmarks.md) |

The supplied brief is the source of the stage names and rubric used here. Organizer eligibility and solo-participant status require the participant's attestation. Public source, history, tests and release remain directly inspectable.

## Lifecycle records

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#111111","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#555555","signalColor":"#111111","signalTextColor":"#111111","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart LR
    U["Understand"] --> P["Plan"] --> B["Build"] --> T["Test"]
    T --> R["Review"] --> D["Document"] --> S["Ship"] --> A["Automate"]
    A -->|Observed outcomes and failures inform the next scope| U
```

| Stage | Evidence to inspect |
| --- | --- |
| [Understand](lifecycle/01-understand.md) | Stakeholders, problem, sourced data and privacy boundaries, and acceptance criteria. |
| [Plan](lifecycle/02-plan.md) | Decisions, alternatives documented in the original brief, architecture indexes and constraints. |
| [Build](lifecycle/03-build.md) | Subsystem implementation paths and real Codex workstream separation. |
| [Test](lifecycle/04-test.md) | Offline and concurrency sequences, requirement-to-test evidence and exact revision outcomes. |
| [Review](lifecycle/05-review.md) | Discovery, corrections, scoped independent review and remaining risks. |
| [Document](lifecycle/06-document.md) | Documentation map, real captures, and evidence verification. |
| [Ship](lifecycle/07-ship.md) | Combined and split releases, exact providers, health and rollback verification. |
| [Automate](lifecycle/08-automate.md) | CI, provider deployment, runtime retries, cleanup and reproducible on-demand tooling. |

[Architecture diagram suite](../architecture/README.md) · [Operational workflow diagram suite](../workflows/README.md) · [Documentation index](../README.md)

## Development timeline

Dates and times use Bengaluru time (IST). The commit links preserve the original chronology. This pack organizes the historical artifacts under the stage names requested for submission.

| When | Milestone | Durable evidence |
| --- | --- | --- |
| 26 Nov 2026, 23:11 | Original build request and scope | [P1](#recorded-prompt-excerpts) · [D1](MODEL_DECISION_LOG.md) |
| 26 Nov, 23:20–23:32 | Scaffold, engine, spatial API, offline browser, tests, benchmarks and startup probe correction | [Scaffold](https://github.com/Manu577228/HydroGrid/commit/8214ee577bec0b8b5e1c247532d055749d398d08) · [test automation](https://github.com/Manu577228/HydroGrid/commit/64b7d16ba3e392f80990eef7d9e810278106a79d) · [probe fix](https://github.com/Manu577228/HydroGrid/commit/8df1d6a61e8f6337c480c38211baec1a0a4d00f3) |
| 27 Nov, 00:16–00:57 | Neon skills and hosted switch, visual polish, offline responder coverage and first evidence map | [Neon cutover](https://github.com/Manu577228/HydroGrid/commit/ea9a2df98013966656fb65918270227a144e763d) · [offline responder release](https://github.com/Manu577228/HydroGrid/commit/dbd75625263bb1d5e0bfb37417b3e0ebbedf426a) · [first evidence map](https://github.com/Manu577228/HydroGrid/commit/7dd5c064e41a7030b8167eb7dcab2f33b07d7645) |
| 27 Nov, 01:08–01:44 | Public Bengaluru source layer and privately scoped workflows | [Sourced geography](https://github.com/Manu577228/HydroGrid/commit/9fc76a0f84045d2ec656ac3801b9384fc2de96c3) · [agency and traffic integration](https://github.com/Manu577228/HydroGrid/commit/920716d1c524f55fd8e5af2d416bb48a7152e2af) |
| 27 Nov, 02:01–02:36 | 2.0 brief, citizen auth, owner proof, dashboard and first reviewed merge | [2.0 PR](https://github.com/Manu577228/HydroGrid/pull/1) · [release notes](../release-2.0.md) |
| 27 Nov, 09:42 | Keyboard regression correction merged after release verification | [Fix PR](https://github.com/Manu577228/HydroGrid/pull/2) · [deployed SHA](https://github.com/Manu577228/HydroGrid/commit/940edb064d90053414370addb871f6b33e997e93) · [release CI](https://github.com/Manu577228/HydroGrid/actions/runs/45938609328) |
| 27 Nov, from 10:00 | Final competition audit and evidence consolidation | [P6](#recorded-prompt-excerpts) · [D6](MODEL_DECISION_LOG.md) · [findings](REVIEW_FINDINGS.md) |
| 27 Nov, 14:35–14:43 | Deploy and document dedicated Vercel frontend, Render API/fallback and existing Neon | [Integration commit](https://github.com/Manu577228/HydroGrid/commit/5d08129b5e08847322d509318c9fd637c7f0c883) · [provider evidence](../deployment.md) · [split CI](https://github.com/Manu577228/HydroGrid/actions/runs/45970866151) |
| 27 Nov, from 14:51 | Expand each lifecycle record and check architecture and workflow diagrams against existing code | [P7](#recorded-prompt-excerpts) · [D8](MODEL_DECISION_LOG.md) · [Stage records](#lifecycle-records) |

## Recorded prompt excerpts

These excerpts come from participant-supplied briefs or messages. IDs below refer to prompts that were actually received. The pack omits private access details and unrelated portions of the session.

| ID and context | Exact excerpt |
| --- | --- |
| P1 · Original supplied design brief, 26 Nov | “Remember our constraint: 4 hours to build, 24 hours to submit.” “Rather than building another emergency reporting dashboard, we should build a disaster response decision-support system that continues functioning under degraded network conditions.” |
| P2 · Original architecture and test brief, 26 Nov | “Clustering: Nearby SOS reports do not necessarily represent the same victims. Never automatically merge their headcounts without confirmation.” “Prove offline reliability, safe dispatch and routing behavior.” |
| P3 · Database tooling request, 27 Nov | “Check whether Neon agent skills and the Neon MCP server are already installed for this project, install anything missing, preserve my existing configuration, and summarize every change you make.” |
| P4 · 2.0 brief, sections 9 and 25, 27 Nov | “Publish events only after successful database transactions.” “Scope events to authorized workspaces.” “Run baseline tests before changes.” |
| P5 · 2.0 brief, section 28, 27 Nov | “You are NOT authorized to weaken security or workspace isolation.” “Work incrementally using focused Git commits.” |
| P6 · Final competition brief, sections 28, 32 and 48, 27 Nov | “Use real session records and existing documentation.” “Perform a fresh review of the completed application.” “Do not push or merge without human approval.” |
| P7 · Lifecycle and architecture brief, sections 1 and 2, 27 Nov | “Every architectural diagram must reflect the actual implemented system.” “Each stage must demonstrate actual engineering work rather than theoretical explanations.” |

The participant also approved the earlier deployment and raised the data-quality requirement for current Bengaluru conditions. The [release notes](../release-2.0.md) and [operations guide](../operations.md) explain how those requests affected the implementation and deployment. The captured [ImageGen prompt](CAPABILITY_MATRIX.md#original-landing-artwork) is separate from the product prompts.

## Understand

- **Objective and inputs.** Identify the gaps between receiving a flood report, deciding whether a unit can reach it, and tracking a handoff. The brief named residents, dispatch coordinators, responders and shelter operators. It required a short implementation window, free hosting, unreliable-network behavior and synthetic exercise data. [P1](#recorded-prompt-excerpts) · [P2](#recorded-prompt-excerpts)
- **Codex and configuration.** Repository and requirements inspection used `gpt-6.2-sol` at `ultra`. Comparing a planned workflow to code was appropriate because routing, reporting and shelter coordination have intersecting data requirements. [D1/D3](MODEL_DECISION_LOG.md)
- **Result and human decision.** The participant selected HydroGrid and later asked for real public context. The exercise boundaries and bounded geography let judges rehearse transitions involving several roles, offline capture and limited resources. A separate view handles sourced streets and weather plus private tests. [Initial scope](https://github.com/Manu577228/HydroGrid/blob/8214ee577bec0b8b5e1c247532d055749d398d08/AGENTS.md) · [Sourced geography commit](https://github.com/Manu577228/HydroGrid/commit/9fc76a0f84045d2ec656ac3801b9384fc2de96c3)
- **Verification, limits and lesson.** The checked-in [walkthrough](../demo.md) and [operations guide](../operations.md) document the resulting boundaries. Stakeholder roles come from the brief and the software. Field research and adoption by emergency agencies remain outside the evidence. Provenance and permission scope belong in the product itself.

## Plan

- **Objective and inputs.** Fit the agreed lifecycle in one modular Spring application, same-origin React UI and PostGIS store. Compare the original brief's multi-service architecture, Redis, full pgRouting and AI triage alternatives against a bounded Dijkstra graph, deterministic rules and durable database operations. Use one scenario stream for both dispatch policies. [P1](#recorded-prompt-excerpts) · [P2](#recorded-prompt-excerpts) · [P4](#recorded-prompt-excerpts)
- **Codex and configuration.** The root used `gpt-6.2-sol` at `ultra` to plan the data model, role-specific API, idempotency and acceptance checks. It separated the deterministic engine, spatial/API contracts and browser so parallel teams could work against testable boundaries. [D1/D2/D4](MODEL_DECISION_LOG.md)
- **Result and human decision.** The participant retained the original architecture in the redesign and prioritized same-origin access, simulated vs sourced data, deterministic triage, transactional capacity, scoped live events, and release compatibility. Milestones moved from the core rescue workflow to replay/security and UI polish. [Design notes](../engineering.md) · [Compose](../../compose.yaml) · [routing design commit](https://github.com/Manu577228/HydroGrid/commit/8c5323abe1261cd152f90cee6a0c03940980d6d8)
- **Verification, limits and lesson.** [Integration cases](../../backend/src/test/java/com/hydrogrid/HydroGridIntegrationTest.java) and [acceptance journeys](../../e2e/tests) connect design decisions to executable outcomes. The proof is a bounded exercise environment. Define how each uncertain action will be tested before expanding the product surface.

## Build

- **Objective and inputs.** Build the browser flows, spatial API, deterministic engines and additive data model, then evolve the exercise dashboard, account sessions and scoped event flow. [P2](#recorded-prompt-excerpts) · [P4](#recorded-prompt-excerpts) · [P5](#recorded-prompt-excerpts)
- **Codex and configuration.** Scoped engine, backend and frontend subagents worked in parallel. Accounts, dashboard and shell formed a second split for 2.0. Root and each listed subagent inherited `gpt-6.2-sol` at `ultra`. Separation helped identify explicit integration contracts and reduce concurrent edits to the same files. [D2/D4](MODEL_DECISION_LOG.md) · [Capability matrix](CAPABILITY_MATRIX.md)
- **Result and human decision.** Implemented IndexedDB replay with durable operation identity, scope-specific STOMP, route/incident/mission workflows, row-locked shelter updates, independent citizen sessions and a workspace owner proof. The participant required persistent public demo access and preserved the Exercise, Live Bengaluru and private operator boundaries. [PostGIS API](https://github.com/Manu577228/HydroGrid/commit/093ab9b255a686e6eb4763c00121cbec370023bb) · [PWA](https://github.com/Manu577228/HydroGrid/commit/1b22225305cbdf5493e3913eabc4767bfe7dc310) · [workspace owner proof](https://github.com/Manu577228/HydroGrid/commit/fbf57f792f3ca88a8cea9e2178fba77a2b6214ea) · [2.0 PR](https://github.com/Manu577228/HydroGrid/pull/1)
- **Verification, limits and lesson.** Follow code from [migrations](../../backend/src/main/resources/db/migration), [server source](../../backend/src/main/java/com/hydrogrid) and [frontend source](../../frontend/src) through [release CI](https://github.com/Manu577228/HydroGrid/actions/runs/45938609328). Email recovery and external agencies remain scoped separately. Shared integration checks matter where independently built features meet.

## Test

- **Objective and inputs.** Exercise routing and simulation with fixed inputs, PostGIS authorization and races, real-browser reconnect and reload, responsive interaction and accessibility, and repeatable benchmarks. [P2](#recorded-prompt-excerpts) · [P4](#recorded-prompt-excerpts)
- **Codex and configuration.** The root used `gpt-6.2-sol` at `ultra` to drive Maven, Playwright and Docker. A live PostGIS process checked locks and spatial behavior. Chromium reproduced offline queue recovery and WebSocket delivery. [D2/D4/D5](MODEL_DECISION_LOG.md)
- **Result and human decision.** Release verification recorded 24 passing Maven tests, 17 local Playwright passes including three fixture-only cases, 14 hosted Playwright passes and 120 automated axe/layout scans with zero reported axe violations, horizontal overflows or page errors. The participant required baseline checks before changing 2.0 and preservation of the existing deployment. [Test source](../../backend/src/test/java/com/hydrogrid) · [Browser source](../../e2e/tests) · [Release verification](../release-2.0.md#verification)
- **Verification, limits and lesson.** The [CI run](https://github.com/Manu577228/HydroGrid/actions/runs/45938609328) verifies the deployed source revision. A startup probe missed connection resets and a hosted transition revealed a keyboard timing issue. [Review](#review) links both corrections. Local fixtures and public smoke tests have separate permissions. The final audit adds a reproducible [accessibility command](../../e2e/accessibility.mjs) and a [nine-run study](../benchmarks.md) across three seeds and three workloads. It records critical coverage, overall service, p95 and assignment validity together.

The split release added the exact-origin regression and recorded 25 passing Maven tests, 17 passing isolated browser/API tests, 15 passing hosted Vercel checks, two private hosted skips and three Render fallback checks. The hosted 120-scan accessibility matrix reported no findings in the sampled states. [Detailed results](lifecycle/04-test.md) · [Split CI](https://github.com/Manu577228/HydroGrid/actions/runs/45970866151)

## Review

- **Objective and inputs.** Examine workspace authorization, source claims, atomic writes, offline synchronization, routes, layout, and the deployment boundary. The final brief requested an independent pass and evidence for every correction. [P5](#recorded-prompt-excerpts) · [P6](#recorded-prompt-excerpts)
- **Codex and configuration.** A separate Codex workstream examined source, design and verification artifacts, and the root integrated findings. Reviewers inherited `gpt-6.2-sol` at `ultra`. A focused workstream helped challenge assumptions about cross-scope reachability and evidence validity. [D4/D5/D6](MODEL_DECISION_LOG.md)
- **Result and human decision.** The review record distinguishes actual defects, corrections and known coverage limits. The participant authorized the prior live release and retained a separate approval gate for final publication. [Findings with status](REVIEW_FINDINGS.md) · [Keyboard correction](https://github.com/Manu577228/HydroGrid/pull/2)
- **Verification, limits and lesson.** Verify the [owner rejection test](../../e2e/tests/api.spec.mjs), [slow-route keyboard regression](../../e2e/tests/platform.spec.mjs), [security scope](../security.md) and [release CI](https://github.com/Manu577228/HydroGrid/actions/runs/45938609328). The review is a scoped source and application review. Put timing failures under deliberate delay and inspect authorization at the contract boundary.

## Document

- **Objective and inputs.** Give judges a short runnable route and engineers a way to verify each significant claim. Consolidate older records without rewriting development chronology. [P6](#recorded-prompt-excerpts)
- **Codex and configuration.** Codex inspected Git and historical run metadata, drafted versioned Markdown and checked references with `gpt-6.2-sol` at `ultra`. Linked evidence provides detail without overwhelming the introduction. [D6](MODEL_DECISION_LOG.md)
- **Result and human decision.** The participant requested a README, judge walkthrough, diagrammed architecture, API/setup/security/testing/deployment notes, reproducible comparisons and a prompt/decision trail. The pack replaces older lifecycle labels and keeps earlier commits as evidence. [First judging evidence](https://github.com/Manu577228/HydroGrid/commit/7dd5c064e41a7030b8167eb7dcab2f33b07d7645) · [README](../../README.md) · [Setup](../setup.md) · [API](../api.md) · [Testing](../testing.md) · [Traceability](TRACEABILITY_MATRIX.md)
- **Verification, limits and lesson.** Evidence links point to source and exact earlier PRs and CI. Original raw chats are private. The participant authorized publication to the deployment branch. The documentation can be opened from that public branch. Capture public-safe proof at each step so reviewers can verify the production claims independently.

## Ship

- **Objective and inputs.** Package a repeatable Compose build, host it on Render, use Neon PostgreSQL with PostGIS and TLS, deploy reviewed revisions and verify application readiness. [P3](#recorded-prompt-excerpts) · [P5](#recorded-prompt-excerpts)
- **Codex and configuration.** The root combined CLI health/deploy verification and GitHub repository metadata at `gpt-6.2-sol` / `ultra`. Provider-side status maps an exact revision to the hosted service. [D3/D5](MODEL_DECISION_LOG.md)
- **Result and human decision.** The participant chose Neon and authorized the prior 2.0 release. Public Render release `940edb064d90053414370addb871f6b33e997e93` passed release checks. Local Compose and additive Flyway migrations keep the release reproducible. [Render Blueprint](../../render.yaml) · [Neon cutover](https://github.com/Manu577228/HydroGrid/commit/ea9a2df98013966656fb65918270227a144e763d) · [2.0 PR](https://github.com/Manu577228/HydroGrid/pull/1) · [Fix PR](https://github.com/Manu577228/HydroGrid/pull/2)
- **Verification, limits and lesson.** [Health JSON](https://hydrogrid-demo-7v9f.onrender.com/api/health), [release pass](https://github.com/Manu577228/HydroGrid/actions/runs/45938609328), and the [deployment record](../deployment.md) distinguish live checks, the exact released commit and rollback. Free hosting can idle. Validate readiness and public scope separately from deployment status.

The participant made a dedicated Vercel frontend mandatory and approved the rollout. Codex reconnected the existing public Vercel site to the deployed Render API, configured a direct authenticated STOMP connection, and kept Neon and the combined Render fallback in place. [Frontend](https://hydrogrid-response.vercel.app/) · [API health through Vercel](https://hydrogrid-response.vercel.app/api/health) · [Render backend health](https://hydrogrid-demo-7v9f.onrender.com/api/health) · [Deployment record](../deployment.md) · [Hosted verification](../testing.md) · [Split release CI](https://github.com/Manu577228/HydroGrid/actions/runs/45970866151)

## Automate

- **Objective and inputs.** Preserve test, packaging, readiness and reproducible replay checks across repeated changes. [P2](#recorded-prompt-excerpts) · [P3](#recorded-prompt-excerpts) · [P6](#recorded-prompt-excerpts)
- **Codex and configuration.** The root used `gpt-6.2-sol` at `ultra` to wire Maven verification and a Compose/Playwright release job, harden startup checks, and record same-seed replay automation. Repository `AGENTS.md` and project-scoped Neon skills guide future work. [D2/D3/D5/D6](MODEL_DECISION_LOG.md)
- **Result and human decision.** Push/PR CI builds and probes the service, executes browser regression coverage, and retains failure traces. The benchmark runner emits comparable results for repeated seeds. Vercel builds from the approved `submission-final-audit` branch. Render follows `main` after PR #3 merged the tested split application. The final brief limits publishing and leaves scheduled monitoring unconfigured. [CI workflow](../../.github/workflows/ci.yml) · [Probe correction](https://github.com/Manu577228/HydroGrid/commit/8df1d6a61e8f6337c480c38211baec1a0a4d00f3) · [Benchmark runner](../../deploy/benchmark.mjs) · [Persistent instructions](../../AGENTS.md)
- **Verification, limits and lesson.** The [main CI run](https://github.com/Manu577228/HydroGrid/actions/runs/45938609328) shows the push-triggered checks and [benchmark results](../benchmarks.md) show both policies, including unfavorable seeds. The workflow checks application behavior and readiness. Long-running uptime and dependency monitoring require separate evidence. Bound readiness retries around the observed startup failures.

## Data and evidence limits

- P1–P6 are selected exact quotes. Source links and recorded metadata provide corroboration without exposing private records.
- Codex model selection shows one inherited configuration. The decision log separates the configuration and observed outcomes from retrospective task-fit rationale.
- Synthetic actions and benchmark times describe an exercise. Public geography, modeled weather, official bulletin data and read-only agency-feed results have their own freshness and permissions. [Operations guide](../operations.md)
- [Traceability](TRACEABILITY_MATRIX.md) tracks what the repository proves and what the participant or organizer still needs to confirm.
