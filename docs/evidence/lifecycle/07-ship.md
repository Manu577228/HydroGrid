# Ship

## HydroGrid 3.0 extension — 4 December 2026

- Historical 2.0 split deployment records below are retained. Do not treat a public URL or successful GitHub merge as proof of 3.0 production deployment.
- Integrated release evidence: [PR #56](https://github.com/Manu577228/HydroGrid/pull/56), [PR #58](https://github.com/Manu577228/HydroGrid/pull/58), [PR #59](https://github.com/Manu577228/HydroGrid/pull/59), [PR #60](https://github.com/Manu577228/HydroGrid/pull/60); main CI [CI 47228526230](https://github.com/Manu577228/HydroGrid/actions/runs/47228526230) passed at `f25b1a4`.
- Before publication, obtain provider-side deployment IDs and exact SHA for Vercel and Render; verify Neon connectivity without revealing secrets. Check signed-out UI, REST health, secure WebSocket delivery, offline replay and rollback route.
- Participant reported the custom domain `hydrogrid.is-pro.dev`; this pass did not independently verify it or exact served revision. Record a timestamped health result separately from deployment provenance.
- Do not merge or deploy from this documentation branch without participant approval. [Deployment guide](../../deployment.md).

---

## Historical 2.0 stage record

**Status** · The combined Render fallback and the dedicated Vercel rollout are live and verified at the deployment record’s revisions. The participant authorized publication of this documentation to the submission branch.

The participant chose Neon PostgreSQL and approved successive releases, including the dedicated frontend. Codex prepared Git changes, checked provider revision status, ran deployment verification and recorded recovery scope. The original combined build was reviewed through PRs #1 and #2. Vercel follows `submission-final-audit`. The Render service now follows `main`, where PR #3 merged the same tested application files. [Release PR](https://github.com/Manu577228/HydroGrid/pull/1) · [Keyboard correction PR](https://github.com/Manu577228/HydroGrid/pull/2) · [Release record](../../deployment.md)

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#111111","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#555555","signalColor":"#111111","signalTextColor":"#111111","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
sequenceDiagram
    actor P as Participant
    participant B as Browser
    participant Git as GitHub release branches
    participant C as GitHub Actions
    participant V as Vercel frontend
    participant R as Render application
    participant N as Neon PostGIS
    P->>Git: Approve release update
    par Checks
        Git->>C: Push triggers backend and release jobs
    and Provider builds
        Git->>V: Vite build from frontend root
        Git->>R: Docker build and startup
        R->>N: TLS connection and Flyway migrations
    end
    Note over C,R: CI and provider builds have separate runs and statuses
    B->>V: Load frontend and request same-origin API
    V->>R: Rewrite API request over HTTPS
    B->>R: Open STOMP directly over WSS
    R-->>P: Confirm readiness and exact provider release
```

## Packaged and deployed environments

| Environment | Topology | Evidence |
| --- | --- | --- |
| Local reproducible release | Compose starts PostGIS, builds React and the Java application, and serves static pages, REST and sockets through one loopback origin. | [Compose and Docker build](../../../compose.yaml) · [Setup](../../setup.md) |
| Historical combined release | Render built the root Dockerfile at 940edb0. Neon carried the database and applied Flyway migrations. | [CI](https://github.com/Manu577228/HydroGrid/actions/runs/45938609328) · [Historical deploy record](../../release-2.0.md) |
| Verified split rollout | The Vercel frontend rewrites `/api/*` to Render while handling account cookies in the browser’s first-party scope. Browser STOMP connects directly to Render WSS. Neon keeps PostGIS persistent. Render also serves its combined fallback. | [Integration commit](https://github.com/Manu577228/HydroGrid/commit/5d08129b5e08847322d509318c9fd637c7f0c883) · [Recorded provider deploy IDs](../../deployment.md) · [Rewrites](../../../frontend/vercel.json) · [Render blueprint](../../../render.yaml) |

## Verification gates and recovery

1. Match the source revision and exact provider build, then inspect the separate [CI result](https://github.com/Manu577228/HydroGrid/actions/runs/45970866151). The engineering acceptance gate checks both provider health URLs and an actual browser, since Render’s landing-page probe does not prove Neon readiness. [Vercel health](https://hydrogrid-response.vercel.app/api/health) · [Render health](https://hydrogrid-demo-7v9f.onrender.com/api/health)
2. Exercise mobile navigation, scoped REST and direct STOMP. Check the host-only Secure/HttpOnly/Strict cookie attributes and confirm direct cross-site request rejection. Private GPS and agency write fixtures remain local. [Production smoke and CI](../../testing.md) · [Security](../../security.md)
3. The startup build applies versioned Flyway migrations and checks the seeded graph on the health endpoint. A cold free-host wake can interrupt an initial browser run. Retry through readiness and re-run the functional checks. [Migrations](../../../backend/src/main/resources/db/migration) · [Deployment troubleshooting](../../deployment.md)
4. If a corrective release must roll back, choose a prior artifact with compatible schema and access rules. Image rollback keeps the existing database and migration history. The earlier V3 artifact started against V5 in isolated Compose, but lacked the newer owner-proof protection. That narrow test does not approve a production rollback. [Tested recovery limit](../../deployment.md#recover-or-roll-back)

[Live Vercel frontend](https://hydrogrid-response.vercel.app/) · [Combined Render fallback](https://hydrogrid-demo-7v9f.onrender.com/) · [Production topology and verification diagrams](../../architecture/README.md)

**Recorded Codex configuration** · `gpt-6.2-sol` / `ultra`. Provider-specific commands and scoped browser checks gave direct evidence for rollout behavior and preserved participant approval. [D3, D5 and D7](../MODEL_DECISION_LOG.md) · [Automate](08-automate.md)
