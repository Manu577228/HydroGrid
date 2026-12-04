# Automate

## HydroGrid 3.0 extension — 4 December 2026

- CI checks build, test and combined image readiness. [PR #47](https://github.com/Manu577228/HydroGrid/pull/47) adds a local management exposure check; [PR #48](https://github.com/Manu577228/HydroGrid/pull/48) adds bounded k6 smoke; [PR #58](https://github.com/Manu577228/HydroGrid/pull/58) adds on-demand dependency and accessibility audit; [PR #60](https://github.com/Manu577228/HydroGrid/pull/60) migrates action runtimes to Node 24.
- [Recovery script](../../../deploy/check-replica-recovery.mjs) provides repeatable disposable two-replica SIGKILL checks and cleanup. Explicit confirmation protects existing resources.
- Application automation: committed outbox relay, independent receipts, retries and REST reconciliation. These mechanisms do not guarantee exactly-once client delivery.
- Local telemetry stack startup is recorded; dashboard and end-to-end trace evidence remains outstanding. [Release evidence](../../3.0-release-evidence.md).
- [CI 47226455074](https://github.com/Manu577228/HydroGrid/actions/runs/47226455074) records an earlier Compose startup failure; [CI 47228526230](https://github.com/Manu577228/HydroGrid/actions/runs/47228526230) later passed. Do not erase failure history or infer the cause.
- CI automation and runtime retries are not proof of additional Codex scheduled tasks or agent usage.

---

## Historical 2.0 stage record

**Status** · The repository runs CI and runtime automation described here. Hosted deployments follow the approved tracked branch. The evidence does not record a Codex schedule or an automated Codex PR review.

Codex added Maven, container and Playwright checks, addressed startup transient errors, and extended benchmark and accessibility tooling. Provider Git integrations publish approved branch updates. Persistent instructions carry commands and boundaries into subsequent Codex sessions. The participant directed the free-host and approved-release requirements. [AGENTS.md](../../../AGENTS.md) · [Versioned CI](../../../.github/workflows/ci.yml) · [Recorded capability use](../CAPABILITY_MATRIX.md)

## Engineering lifecycle automation

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#111111","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#555555","signalColor":"#111111","signalTextColor":"#111111","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart LR
    A["Push or pull request"] --> Backend["Maven and disposable PostGIS"]
    A --> Release["Build release image and start Compose"]
    Release --> Ready["Bounded API readiness check"]
    Ready --> PW["Chromium browser and API suite"]
    PW --> Logs["Publish CI result or retain failure traces"]
    Backend --> Logs
    Logs --> Fix["Reviewer diagnoses and fixes failed invariant"]
    Fix --> A
    P["Approved provider branch update"] --> V["Vercel and Render provider builds"]
    V --> Smoke["Compare revisions and verify public paths"]
```

| Trigger | Inputs and execution | Output, failure handling and evidence |
| --- | --- | --- |
| GitHub push or pull request | On Ubuntu, Java 21 executes Maven verification. The release job installs locked Node packages and Chromium, builds Compose and probes the API with bounded retries. | Tests affect the run result. Failure prints service logs and retains browser traces, and cleanup always runs. [Workflow](../../../.github/workflows/ci.yml) · [Successful split CI](https://github.com/Manu577228/HydroGrid/actions/runs/45970866151) |
| On-demand benchmark | A Node tool requests paired policies from the configured running app with fixed seeds and sizes, and checks trace consistency. | A failed run surfaces a non-success response or invariant failure. Successful runs export inputs and comparative results. [Runner](../../../deploy/benchmark.mjs) · [Raw study](../../data/dispatch-study.json) |
| On-demand accessibility scan | Playwright and axe inspect specified themes, viewports and data-backed page states. | Browser exceptions, overflow or axe findings fail the runner. [Scanner](../../../e2e/accessibility.mjs) · [Verification scope](../../testing.md) |
| Approved provider branch update | Vercel builds the frontend from `submission-final-audit`. Render builds the combined Java container from `main`. The apps use the existing managed database and environment configuration. | Provider status identifies the revision. Public health, browser, cookie and WSS checks verify the result. CI and provider builds run separately. [Delivery and rollback](../../deployment.md) |

## Runtime automation

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#111111","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#555555","signalColor":"#111111","signalTextColor":"#111111","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart LR
    A["App startup or connection returns"] --> B["Replay saved actions in creation order"]
    B --> C{"Server acknowledges"}
    C -->|yes| D["Mark delivered and reconcile collections"]
    C -->|transient failure| E["Keep action pending for retry"]
    C -->|rejected| F["Show failed action and explicit retry"]
    W["STOMP drops or token renews"] --> S["Reconnect, re-read server state"]
    W --> P["Poll while visible and disconnected"]
    E --> B
```

Workbox precaches the shell. The page-level Dexie synchronization coordinator handles boot, intervals, connectivity changes and explicit retries. An app opened or reopened with connectivity can replay retained actions. The STOMP adapter reconnects and refetches. The visible exercise falls back to HTTP polling when a live socket is unavailable. [Outbox](../../../frontend/src/offline.ts) · [Page network state](../../../frontend/src/network.tsx) · [Realtime client](../../../frontend/src/api.ts)

Flyway applies migrations on app startup. Spring jobs expire inactive exercise sessions, private field records, old account sessions and eligible operator records. Scheduled jobs run when the application is awake. Retention and source limits are described in the security and operations docs. [Migrations](../../../backend/src/main/resources/db/migration) · [Exercise cleanup](../../../backend/src/main/java/com/hydrogrid/store/SessionStore.java) · [Field cleanup](../../../backend/src/main/java/com/hydrogrid/api/FieldController.java) · [Account and operator cleanup](../../../backend/src/main/java/com/hydrogrid/api)

## Improvement and acceptance

A transient connection reset originally broke readiness. The correction retries all transient errors within a bounded window. Follow-up source tooling converts one-off accessibility and benchmark checks into repeatable commands. Versioned automation passes on the named release and preserves inspectable outputs. [Probe fix](https://github.com/Manu577228/HydroGrid/commit/8df1d6a61e8f6337c480c38211baec1a0a4d00f3) · [Reproducible tooling commit](https://github.com/Manu577228/HydroGrid/commit/2adc58bc9ae2b385768767dcead4d3e919e4776a)

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#111111","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#555555","signalColor":"#111111","signalTextColor":"#111111","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart LR
    U["Understand"] --> P["Plan"] --> B["Build"] --> T["Test"]
    T --> R["Review"] --> D["Document"] --> S["Ship"] --> A["Automate"]
    A -->|Evidence and failures inform the next scope| U
```

**Recorded Codex configuration** · `gpt-6.2-sol` / `ultra`. Tool and provider behavior was verified directly. [Model choices D2, D3, D5–D8](../MODEL_DECISION_LOG.md) · [Stage evidence index](../CODEX_EVIDENCE_PACK.md)
