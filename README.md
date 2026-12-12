<p align="center">
  <img src="docs/assets/readme-v3/hero.svg" width="100%" alt="HydroGrid 3.0 — Every SOS counts. Real-time disaster response and rescue coordination, created and built by Manu Bharadwaj.">
</p>

<h1 align="center">HydroGrid 3.0</h1>
<h3 align="center"><b>Real-Time Disaster Response and Rescue Coordination Platform</b></h3>
<p align="center"><i>Every SOS counts — from an offline citizen report to a human-confirmed rescue, a responder milestone and a shelter bed.</i></p>

<p align="center">
  <img src="https://raw.githubusercontent.com/Manu577228/HydroGrid/main/docs/assets/manu-bharadwaj.png" width="120" alt="Portrait of HydroGrid creator Manu Bharadwaj">
</p>

<p align="center"><b>Created and built by <a href="https://github.com/Manu577228">Manu Bharadwaj</a></b><br><i>Solo developer · Built with Codex · HydroGrid 3.0</i></p>

<p align="center">
  <a href="https://hydrogrid-response.vercel.app/"><b>Live app</b></a> ·
  <a href="docs/demo.md"><b>Judge walkthrough</b></a> ·
  <a href="#algorithmic-engineering-and-decision-intelligence"><b>12 animated algorithms</b></a> ·
  <a href="docs/evidence/CODEX_EVIDENCE_PACK.md"><b>Codex Evidence Pack</b></a>
</p>


<p align="center"><a href="https://hydrogrid-voice-guide.vercel.app/"><img src="docs/assets/aria-voice-guide.svg" width="100%" alt="ARIA — HydroGrid monochrome technical voice guide"></a></p>

## Meet ARIA — HydroGrid intelligence ambassador

[**Talk to ARIA — fast Google-preferred voice**](https://hydrogrid-voice-guide.vercel.app/) · [Setup and boundaries](docs/VOICE_GUIDE.md) · [Source](ambassador/index.html)

Explore 24 curated answers, 124 public documentation passages and seven spoken chapters. Browser speech prefers Google Indian English Female, then Google US English; optional Heart neural speech is slower. No visitor API key or paid TTS integration. ARIA is read-only and cannot dispatch rescue or access private incidents. HydroGrid is a synthetic practice application, not an emergency service.

[Original ARIA neural guide](https://hydrogrid-agentic-desk.vercel.app/aria/) · [Agent configuration](docs/aria/agent-config.json) · [Original technical answers](agentic-web/aria/knowledge.mjs)

## Judge quick start — five-minute review

**HydroGrid is a synthetic disaster-response practice platform, not an emergency service.** For actual emergencies in India, call [112](https://112.gov.in/).

| Review priority | Open directly |
| --- | --- |
| Try the product | [Live exercise](https://hydrogrid-response.vercel.app/) · [90-second walkthrough](#experience-hydrogrid-in-90-seconds) |
| Watch the demo | [Full product video](https://drive.google.com/file/d/1FmsFFsrT8vD9kF-BMhG-OohGTDQN_t1L/view?usp=drive_link) · [Judge guide](docs/demo.md) |
| Test the agent | [Agentic AI Desk](https://hydrogrid-agentic-desk.vercel.app/) · [Access instructions](#public-navigation-and-judge-access--11-december-2026-ist) (visitor's own Groq API key required) |
| Review technical depth | [12 animated algorithms](#algorithmic-engineering-and-decision-intelligence) · [Architecture](#system-architecture) |
| Check measured results | [Scientific benchmark](#scientific-benchmark) · [Security and tests](#security-privacy-and-test-evidence) |
| Review competition evidence | [Codex Evidence Pack](docs/evidence/CODEX_EVIDENCE_PACK.md) · [Cognizant Agentic Web](#open-agentic-web--cognizant-open-agentic-web-challenge) |
| Reproduce locally | [Complete setup](#complete-setup--from-zero-to-a-working-application) |

The full original documentation follows. Existing illustrated section numbers are retained as artwork identifiers, not the reading order.

<p align="center"><img src="docs/assets/readme-v3/sec-03.svg" width="100%" alt="Section 3 of 22 — Start here — project at a glance"></p>

## Start here — project at a glance

- **What:** A full-stack disaster-response practice platform that connects a citizen's SOS to human-confirmed rescue dispatch, responder milestones and shelter admission.
- **Why:** Connectivity failures, competing rescue requests, limited fleet capacity and blocked roads make coordination difficult.
- **Who:** Citizens, coordinators, responders and shelter operators, with separately authorized private field and agency workflows.
- **How:** Durable browser outboxes, deterministic triage and graph algorithms, transactional state changes, scoped real-time updates and reproducible simulations.
- **What is new in 3.0:** Fleet-wide advisory, multi-instance real-time delivery, observability, optional Kafka event streaming and Redis public-data caching.
- **What it is not:** An operational emergency dispatch service. Exercise incidents and rescue outcomes are synthetic. Use [112](https://112.gov.in/) for real emergencies in India.

### Quick navigation

- [Product demonstrations](#product-demo--video-showcase)
- [Try the exercise](#experience-hydrogrid-in-90-seconds)
- [Step-by-step role guide](#step-by-step-role-guide)
- [Algorithms and worked examples](#algorithmic-engineering-and-decision-intelligence)
- [System architecture](#system-architecture)
- [Kafka and Redis](#optional-kafka-and-redis-infrastructure)
- [Scientific benchmarks](#scientific-benchmark)
- [Security and tests](#security-privacy-and-test-evidence)
- [Local setup](#run-the-demo)
- [Codex lifecycle](#complete-software-development-lifecycle--built-with-codex)
- [Competition evidence](#built-with-codex--competition-evidence)
- [Limitations](#limitations-and-responsible-use)

### Verified engineering highlights

- **Dispatch:** 138/141 critical reports reached in the experimental 3.0 beam advisory, compared with 92/141 under FIFO; overall coverage trade-offs are documented below.
- **Load:** 76,209 local HTTP requests with zero failures in the recorded load study.
- **Streaming:** 200/200 synthetic event receipts, 81.71 events/s observed burst drain throughput, 1.73 s p95 receipt latency.
- **Optimization:** 4.70× observed throughput and 83.1% lower p95 receipt latency versus the original relay in separate CI runs.
- **Verification:** [Main CI](https://github.com/Manu577228/HydroGrid/actions/runs/47293114852) passed. These are revision-specific local and CI measurements, not production guarantees.

<p align="center">
  <a href="https://drive.google.com/file/d/1FmsFFsrT8vD9kF-BMhG-OohGTDQN_t1L/view?usp=drive_link">
    <img src="docs/assets/readme-v3/product-full-demo.svg" width="100%" alt="HydroGrid 3.0 — Product Full Demo. Click to watch the complete video on Google Drive.">
  </a>
</p>

<p align="center"><a href="https://drive.google.com/file/d/1FmsFFsrT8vD9kF-BMhG-OohGTDQN_t1L/view?usp=drive_link"><b>Product full demo</b></a></p>

---

**Every SOS Counts.** Practice the path from a citizen’s offline SOS to triage, dispatch, responder updates, and shelter admission. Then replay the same flood scenario under multiple dispatch policies and inspect the trade-offs.

[![HydroGrid checks on main](https://github.com/Manu577228/HydroGrid/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Manu577228/HydroGrid/actions/workflows/ci.yml?query=branch%3Amain)

[Live Vercel app](https://hydrogrid-response.vercel.app/) · [Render fallback](https://hydrogrid-demo-7v9f.onrender.com/) · [Backend health](https://hydrogrid-demo-7v9f.onrender.com/api/health) · [Judge walkthrough](docs/demo.md)

[Codex Evidence Pack](docs/evidence/CODEX_EVIDENCE_PACK.md) · [Architecture](docs/architecture/README.md) · [Latest CI](https://github.com/Manu577228/HydroGrid/actions/workflows/ci.yml?query=branch%3Amain) · [Benchmark results](docs/benchmarks.md) · [Documentation index](docs/README.md)

HydroGrid is an accountable disaster-response prototype for citizens, coordinators, responders, and shelter operators. A practice report survives interrupted connectivity. A coordinator can inspect its priority, compare equipped units and open routes, then approve a dispatch. Responders and shelter operators record separate milestones, which the dashboard and audit history reflect after commit. **Rescue operations in the exercise are synthetic.** Live Bengaluru shows independently sourced geographic and environmental information. For an emergency in India, use the official 112 service. [Emergency Response Support System](https://112.gov.in/)

**On this page** · [Try the exercise](#experience-hydrogrid-in-90-seconds) · [See the product](#product-showcase) · [Follow its workflows](#disaster-response-intelligence-loop) · [Understand the system](#system-architecture) · [Compare policies](#scientific-benchmark) · [Run locally](#run-the-demo) · [Review the full lifecycle](#complete-software-development-lifecycle--built-with-codex)

<p align="center"><img src="docs/assets/readme-v3/sec-06.svg" width="100%" alt="Section 6 of 22 — Experience HydroGrid in 90 Seconds"></p>

## Experience HydroGrid in 90 Seconds

| Time after load | Try this | Look for |
| --- | --- | --- |
| 0:00–0:20 | Open the [live demo](https://hydrogrid-response.vercel.app/) and choose **Start interactive demo**. Open **Citizen SOS**, select a map location or landmark, and send a fictional report. | The isolated practice workspace opens without registration. The SOS gets a delivery receipt. |
| 0:20–0:55 | Open **Command center**, select the new report, and inspect its priority, unit recommendation, and route. Choose a compatible report or seeded incident if a recommendation is unavailable. Review and confirm dispatch, then open **Responder console**. | Coordinator approval creates an assignment. The responder can mark departure, arrival, and completion. |
| 0:55–1:30 | Open **Shelters** to see capacity, **Analytics & audit** to see committed events, and **Simulation lab** to compare the included dispatch policies. | Reservations and admissions have separate counts. The compared policies replay the same scenario inputs. |

Free hosting may need about a minute to wake before the first step. The extended walkthrough covers a real browser outage, reconnect and deduplication, an exercise flood detour, and a linked shelter check-in. Use Docker if the hosted service is unavailable. [Verified judge walkthrough](docs/demo.md) · [Two-minute demo storyboard](docs/demo-script.md) · [Local quick start](#run-the-demo)

## Open Agentic Web — Cognizant Open Agentic Web Challenge

**HydroGrid Open Agentic Desk** is a dedicated, deployed extension of HydroGrid 3.0 for the [Cognizant Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/). It preserves the original GFG / Build with Codex application and evidence, adding a portable, browser-executed, read-only agent that grounds disaster exercise questions in public HydroGrid data.

**[Launch Agentic Desk](https://hydrogrid-agentic-desk.vercel.app/)** · [Original HydroGrid 3.0](https://hydrogrid-response.vercel.app/) · [Agent manifest](https://hydrogrid-agentic-desk.vercel.app/agent-manifest.json) · [Portable network JSON](https://hydrogrid-agentic-desk.vercel.app/hydrogrid.network.json) · [Source and setup](agentic-web/README.md) · [Official MVP specification](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md)


### Public navigation and judge access — 11 December 2026 (IST)

The original [HydroGrid production website](https://hydrogrid-response.vercel.app/) now includes an **Agentic AI Desk** link in its desktop public navigation and the Intelligence section of its workspace sidebar and mobile navigation drawer. It opens the independent Agentic Desk in a new tab, without changing existing exercise workflows, backend authorization, database configuration or adding frontend dependencies.

1. Open HydroGrid and select **Agentic AI Desk** (on mobile: open the navigation menu, then Intelligence).
2. In the Agentic Desk provider settings, configure your own Groq API key and select the supported model (the developer used `openai/gpt-oss-120b`).
3. Ask the reproducible route question below or query exercise status, road closures and historical dispatch evidence.

**Access and credentials:** Both website interfaces are publicly deployed, but AI inference currently uses bring-your-own-key (BYOK). Each visitor must supply a compatible provider key; the developer's key is not shared with visitors. Public keyless inference, a server-side Groq proxy and associated usage controls have not been implemented. Do not enter private incident or account information in the agent.

| Release check | Recorded result |
| --- | --- |
| Navigation integration | [PR #67](https://github.com/Manu577228/HydroGrid/pull/67), merged at [b07a3d6](https://github.com/Manu577228/HydroGrid/commit/b07a3d66e64663f9fdde78c1ddb7b5e9b36d4d5b) |
| Production domain | Vercel production READY and public alias independently matched to the merge commit after an explicit production deployment |
| Mobile access | Developer confirmed the navigation works on iPhone |
| Repeat agent test | Developer supplied a Groq key and reported matching N01 → N08 results: 7.76 minutes in both scenarios, N01 → N02 → N03 → N08, roads R01, R02, R30 |
| [Post-merge CI #434](https://github.com/Manu577228/HydroGrid/actions/runs/48634519896) | Final outcome not recorded in this navigation update |

The repeated route response matches the earlier documented deterministic reference; it is a developer-reported functional check, not independent inspection of raw model tool calls or proof of keyless public inference.

### Architecture and implementation

![Open Agentic Web — illustrated execution trace](docs/assets/readme-v3/visual-agentic-architecture.svg)

<details>
<summary>Detailed agentic architecture — complete technical diagram</summary>

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#e05252","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#b77777","signalColor":"#e05252","signalTextColor":"#e05252","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart TB
    User["Visitor · synthetic exercise only"]
    subgraph Browser["Cognizant browser runtime · separate Vercel site"]
        direction TB
        UI["Agentic Desk · chat and provider settings"]
        Runtime["Reference runtime · portable Neuro SAN network"]
        Tools["Four typed read-only website actions"]
        UI --> Runtime --> Tools
        Manifest["Public manifest and network JSON"] --> Runtime
        Tools --> Graph["Public health and graph reads"]
        Tools --> Route["Browser Dijkstra · baseline vs closures"]
        Graph --> Route
        Tools --> Evidence["Historical synthetic benchmark"]
    end
    User --> UI
    Runtime <-->|"Visitor-selected inference"| Model["LLM provider · BYOK"]
    Graph -->|"Anonymous GET only"| Proxy["Vercel API rewrites"]
    Proxy --> API["Existing HydroGrid Spring Boot API"]
    API --> Store["PostGIS · exercise graph"]
    Git["GitHub · pinned official runtime"] --> CI["Eight tests and official validator"] --> Browser
    classDef mono fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    class User,UI,Runtime,Tools,Manifest,Graph,Route,Evidence,Model,Proxy,API,Store,Git,CI mono
    linkStyle default stroke:#e05252,stroke-width:3px
```

</details>

- Official Cognizant reference runtime and validator pinned to [upstream revision 349b090](https://github.com/cognizant-ai-labs/agentic-web/commit/349b090563e414c23acffd620d690e30dfa60952), with upstream license notices preserved.
- Data-only Neuro SAN network, public manifest, generated discovery and bridge artifacts, browser orchestration and visitor-controlled inference.
- Real model exercised by the developer: `openai/gpt-oss-120b`, on 10 December 2026 (IST); no mock inference in that session.
- Dedicated HTTPS Vercel deployment from [merge commit 7fc6d40](https://github.com/Manu577228/HydroGrid/commit/7fc6d40c4f4f01bb9054baff403b145179e864c9). Production and original HydroGrid are separate projects.

| Website action | Grounded capability |
| --- | --- |
| `get_exercise_status` | Public readiness and synthetic-exercise flag |
| `get_exercise_graph` | Public modeled road network, labels and closure IDs |
| `compare_exercise_routes` | Baseline versus closure-aware Dijkstra travel-time estimates on one graph snapshot |
| `get_dispatch_evidence` | Historical paired synthetic simulation results and tradeoffs |

The route tool is a browser distance/speed calculation, not the Java dispatch engine or real navigation advice. No private incidents, GPS, account tokens, dispatch, SOS submissions or shelter writes are exposed. The chosen inference provider receives chat messages and public tool data; users should not put private information into chat. The December 12 release adds an outbound declarative evidence-review peer; approved peer interaction is evidenced by the developer session below, and bridge reads remain restricted to same origin.

### Cross-origin evidence review — 12 December 2026 (merged and deployed)

[Interoperability PR #68](https://github.com/Manu577228/HydroGrid/pull/68) · [Peer network source](agentic-web/peer/exercise_review.network.json) · [Peer manifest](agentic-web/peer/agent-manifest.json) · [Trust-boundary tests](agentic-web/tests/peer.test.mjs)

The Cognizant edition adds a consent-gated, declarative **Exercise Evidence Reviewer** hosted on a separate HTTPS origin (GitHub raw), pinned to an immutable commit. HydroGrid retrieves public synthetic evidence locally and can ask this peer to review a short summary for unsupported claims and missing assumptions. The peer runs in the caller's browser using the caller-selected inference provider; it is not an independent organization or an independent source of factual verification.

```mermaid
flowchart LR
    A["HydroGrid Agentic Desk"] --> B["Public exercise evidence"]
    B --> C{"Visitor consents?"}
    C -->|Approve| D["Pinned peer manifest and network"]
    D --> E["Caller browser executes reviewer"]
    E --> F["Advisory evidence checklist"]
    C -->|Decline| G["No peer review"]
```

| Mechanism | Implemented mechanism |
| --- | --- |
| Cross-origin composition | Fixed HTTPS peer network URL and public manifest, network definition and links file |
| Origin policy | Closed allowlist; only the designated peer hosting origin |
| Consent and privacy | Reference runtime consent; instructions restrict requests to brief public synthetic summaries |
| Peer capabilities | Declarative review only; no downstream tools, private-context fields, site actions or writes |
| Build verification | Pinned official partner checker checks public artifacts and CORS; new regression tests check peer configuration |
| Inference | Existing visitor-provided key; no additional paid service introduced |

**Judge acceptance prompt:** “Read the public dispatch benchmark and ask the exercise review peer to identify unsupported claims in a short synthetic summary. Show the peer's findings separately from HydroGrid's original results.”

Approve the named peer if desired, inspect the developer log for invocation and result, and repeat with consent declined. No real emergency or private incident data should be supplied.

**Verified release:** PR #68 merged at [82786e6](https://github.com/Manu577228/HydroGrid/commit/82786e686e3072a116127a00923aad15167c66b9). Pre-merge [Agentic Web CI](https://github.com/Manu577228/HydroGrid/actions/runs/48974431250) and [HydroGrid CI](https://github.com/Manu577228/HydroGrid/actions/runs/48974431235) passed, including npm test and npm run build (official network validator and partner checker). Post-merge [Agentic Web CI](https://github.com/Manu577228/HydroGrid/actions/runs/48974758751) and [HydroGrid CI](https://github.com/Manu577228/HydroGrid/actions/runs/48974758652) also passed. Vercel production deployment dpl_FQZT43S5jxCEAb878n16Ac9kD8WA was independently checked via the Vercel deployment API: READY, Git SHA 82786e6, public alias hydrogrid-agentic-desk.vercel.app assigned. Developer-supplied live browser evidence of approved real-model peer interaction is recorded below; consent denial and independent raw-trace verification remain outstanding. Cross-origin site-action bridges remain restricted to same origin; independent third-party peer interoperability and comprehensive specification conformance are not established. The original GFG / Build with Codex application is unchanged.

#### Live cross-origin browser acceptance — 12 December 2026, approximately 18:20 IST

Developer-supplied browser transcript and three screenshots show the deployed Agentic Desk using **real LLM (openai/gpt-oss-120b)**, four connected website actions, the HydroGrid concierge and the separately hosted Exercise Evidence Reviewer partner network. The transcript records the runtime consent card for `raw.githubusercontent.com`, explicit approval ("Allowed"), and a separate peer-review findings table. The partner panel shows the pinned network at revision `5156cc37742a64674f47815929648df100a1f522`.

| Acceptance check | Observed result |
| --- | --- |
| Real-model session and public benchmark response | Observed in developer screenshots and transcript |
| Named cross-origin partner and runtime consent | Observed; approved in transcript |
| Separate peer-review response | Observed in screenshots and transcript |
| Consent rejection | Not yet tested |
| Raw runtime tool-call trace | Not independently inspected |
| Peer reasoning accuracy | Partial; one methodological error identified |

**Paired simulation caveat:** The peer correctly identified the critical-priority versus total-served trade-off, but incorrectly treated the policy rows as disjoint populations and summed their served counts (503 critical, 2,631 total). All four alternative policies are evaluated on the same 930 synthetic reports, including 141 critical reports, across nine scenarios. Counts must be compared per policy, not added across policies. This is a peer interpretation error, not evidence of inconsistent benchmark data. The reviewer is advisory and does not independently validate the benchmark or real-world rescue outcomes. Future acceptance should explicitly communicate shared denominators and test refusal/denial behavior.

### Live acceptance evidence — 10 December 2026 (IST)

| Verification | Observed result |
| --- | --- |
| [Agentic CI](https://github.com/Manu577228/HydroGrid/actions/runs/48399097769) | Eight automated tests, official network build and validator check passed |
| [Original application post-merge CI](https://github.com/Manu577228/HydroGrid/actions/runs/48400087730) | Backend, release and streaming jobs passed |
| Production hosting | Vercel READY; deployed Git revision verified |
| Website, manifest, network and runtime entry | HTTP 200 through Vercel fetch |
| Public API | Health UP, synthetic true; graph endpoint HTTP 200 |
| Real browser interaction | Developer screenshots and transcript show real GPT-OSS-120B and four registered actions |
| Exact route comparison | Independently recomputed from the hosted graph; matches the developer's second response |

**Reproducible route test:** Ask “Compare the route from N01 to N08 using website_compare_exercise_routes. Return the exact tool results, including baseline and closure-aware travel times. Do not estimate.”

| Scenario | Reachable | Minutes | Nodes | Roads |
| --- | --- | ---: | --- | --- |
| Baseline | Yes | 7.76 | N01 → N02 → N03 → N08 | R01, R02, R30 |
| Closure-aware | Yes | 7.76 | N01 → N02 → N03 → N08 | R01, R02, R30 |

The hosted graph had zero blocked roads, so the identical results are expected. The assistant's earlier broad answer estimated 4–5 minutes for this pair, inconsistent with the deterministic result; the exact follow-up corrects that estimate. Raw LLM tool-call traces, behavior under nonzero hosted closures, independent signed-out access and external peer interoperability remain unverified. Screenshots show the actual developer session, not proof of every runtime behavior.

### Screenshot evidence — real browser session

Developer captures from 10 December 2026 (IST), showing the deployed Cognizant edition with a real model and its connected tools. [Original captures and evidence notes](docs/evidence/cognizant/README.md).

<p align="center"><img src="docs/evidence/cognizant/01-real-llm-road-status.webp" width="100%" alt="Real LLM connection and exercise road-status response"></p>

<p align="center"><em>Figure 1 — Real LLM connection and exercise road-status response.</em></p>

<p align="center"><img src="docs/evidence/cognizant/02-browser-interface.webp" width="100%" alt="Agentic Desk browser interface and connected website actions"></p>

<p align="center"><em>Figure 2 — Agentic Desk browser interface and connected website actions.</em></p>

<p align="center"><img src="docs/evidence/cognizant/03-exact-route-result.webp" width="100%" alt="Exact N01 to N08 route comparison — 7.76 minutes in both scenarios"></p>

<p align="center"><em>Figure 3 — Exact N01 to N08 route comparison — 7.76 minutes in both scenarios.</em></p>

### Competition scope

This integration was added separately on 10 December 2026 with ChatGPT assistance; it is not represented as historical Codex CLI evidence. The original HydroGrid implementation, demo and GFG evidence remain distinct. Official validator success and the live test support the technical submission, but organizer eligibility, licensing requirements, cross-event originality rules and final judging are not independently certified.

### HydroGrid in six languages

| Language | *Every SOS counts* | *What it is* | *What it is not* |
| --- | --- | --- | --- |
| **English** | Every SOS counts | Real-time disaster response and rescue coordination | A practice exercise — not a real emergency service |
| **ಕನ್ನಡ** | ಪ್ರತಿ SOS ಮುಖ್ಯ | ನೈಜ-ಸಮಯದ ವಿಪತ್ತು ಪ್ರತಿಕ್ರಿಯೆ ಮತ್ತು ರಕ್ಷಣಾ ಸಮನ್ವಯ | ಅಭ್ಯಾಸ ಮಾತ್ರ — ನಿಜವಾದ ತುರ್ತು ಸೇವೆಯಲ್ಲ |
| **हिन्दी** | हर SOS मायने रखता है | रीयल-टाइम आपदा प्रतिक्रिया और बचाव समन्वय | केवल अभ्यास — वास्तविक आपातकालीन सेवा नहीं |
| **తెలుగు** | ప్రతి SOS ముఖ్యమే | రియల్-టైమ్ విపత్తు ప్రతిస్పందన & రక్షణ సమన్వయం | కేవలం అభ్యాసం — నిజమైన అత్యవసర సేవ కాదు |
| **தமிழ்** | ஒவ்வொரு SOS-ம் முக்கியம் | நிகழ்நேர பேரிடர் மீட்பு ஒருங்கிணைப்பு | பயிற்சி மட்டுமே — உண்மையான அவசர சேவை அல்ல |
| **മലയാളം** | ഓരോ SOS-ഉം പ്രധാനം | തത്സമയ ദുരന്ത പ്രതികരണവും രക്ഷാ ഏകോപനവും | പരിശീലനം മാത്രം — യഥാർത്ഥ അടിയന്തര സേവനമല്ല |

> **In an emergency in India, call [112](https://112.gov.in/).** · ತುರ್ತು: 112 · आपातकाल: 112 · అత్యవసరం: 112 · அவசரம்: 112 · അടിയന്തരം: 112

<details>
<summary><b>Typography system used in this README's graphics</b></summary>

| Role | Typeface | Where you see it |
| --- | --- | --- |
| **Headings** | ***Isometra*** | Hero, all 22 section banners, every algorithm GIF title |
| **Body and translations** | *Playwrite NG Modern* | Sub-titles, GIF trace panels, English captions |
| **Notes** | *Indie Flower* | Note cards and handwritten annotations inside GIFs |
| **Signature** | *Mr De Haviland* | Hero, banners, GIF footers and the closing signature |
| **Symbols** | *Noto Sans Symbols* | Section icons, ① – ⑫ step markers |
| **Indian scripts** | *Noto Sans Kannada · Devanagari · Telugu · Tamil · Malayalam* | Six-language captions |

All fonts are embedded as subsets inside the SVGs (GitHub blocks external web fonts), and baked into the GIFs, so the typography renders identically everywhere. Fonts are from Google Fonts under the SIL Open Font License.
</details>

<p align="center"><img src="docs/assets/readme-v3/sec-01.svg" width="100%" alt="Section 1 of 22 — Technology stack — what powers HydroGrid 3.0"></p>

## Technology stack — what powers HydroGrid 3.0

The stack below distinguishes application dependencies, infrastructure, external data and engineering tools. Kafka and Redis are optional extensions, not requirements for the ordinary exercise.

| Layer | Technologies | Purpose |
| --- | --- | --- |
| Frontend | React 19.2.4, TypeScript 5.9.3, Vite 7.3.8, React DOM, React Router 7 | UI, typed code, build and navigation |
| Styling and UI | Tailwind CSS 4.1.18, Radix Dialog, Lucide React, class-variance-authority, clsx, tailwind-merge, Inter and Manrope | Responsive accessible interface, icons and typography |
| Client data | TanStack React Query 5, Dexie 4, dexie-react-hooks, IndexedDB | Server-state queries and durable offline operations |
| PWA | vite-plugin-pwa, Workbox, service workers, web app manifest | Offline application shell and installation |
| Maps and charts | Leaflet 1.9.4, React Leaflet 5, Recharts 3.7 | Spatial display, analytics and simulation visualization |
| Backend | Java 21, Spring Boot 3.5.16, Spring MVC, Bean Validation, Maven | REST API, business rules and build |
| Security | Spring Security OAuth2 Resource Server, JWT, scoped authorization | Authentication and workspace isolation |
| Real time | Spring WebSocket, STOMP, @stomp/stompjs | Scoped live updates |
| Persistence | PostgreSQL 16, PostGIS 3.5, JDBC, Spring Data JPA, Hibernate Spatial, Flyway, PostgreSQL JDBC driver | Transactions, spatial queries and schema migrations |
| Serialization | Jackson | JSON API and event payloads |
| Event streaming | Apache Kafka 4.0.0, Spring Kafka | Optional outbox relay, audit consumer and dead-letter handling |
| Shared cache | Redis 7.4, Spring Data Redis | Optional public traffic snapshot cache |
| Observability | Spring Boot Actuator, Micrometer, Prometheus, OpenTelemetry/OTLP, Grafana | Health, metrics, tracing and dashboards |
| Testing | Spring Boot Test, JUnit Jupiter, Testcontainers, Playwright, axe-core | Unit, database, browser and accessibility checks |
| Packaging and CI | Docker, Docker Compose v2, Git, GitHub, GitHub Actions, Node.js 24, npm | Reproducible builds and automated verification |
| Hosting | Vercel, Render, Neon | Public frontend, Java API and managed PostgreSQL |
| Public data | OpenStreetMap, Open-Meteo, NDMA SACHET, Bengaluru Traffic Police via IUDX | Attributed street, weather, bulletin and traffic information |
| Development assistance | Codex, repository AGENTS.md, recorded MCP workflows | Development lifecycle and traceable engineering evidence |

<p align="center"><img src="docs/assets/readme-v3/sec-02.svg" width="100%" alt="Section 2 of 22 — Complete setup — from zero to a working application"></p>

## Complete setup — from zero to a working application

<p align="center"><img src="docs/assets/readme-v3/note-setup.svg" width="100%" alt="Note: Docker is the easiest path; the hosted demo needs no installation."></p>

**Start here if you have never run HydroGrid before.** Choose one installation path. Docker is recommended because it builds the frontend, Java API and spatial database together. The public demo requires no installation.

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#e05252","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#b77777","signalColor":"#e05252","signalTextColor":"#e05252","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart TD
    A["Start here"] --> B{"How do you want to use HydroGrid?"}
    B -->|"Just explore"| C["Open hosted demo"]
    B -->|"Run locally"| D["Install Git and Docker"]
    B -->|"Develop code"| E["Install Java 21, Maven and Node 24"]
    D --> F["Clone main branch"]
    F --> G["Start Docker Compose"]
    G --> H["PostGIS ready + Flyway migrations"]
    H --> I["Health API returns UP"]
    E --> J["Start development database"]
    J --> K["Run Spring Boot and Vite"]
    K --> L["Open localhost:5173"]
    I --> M["Open localhost:8080"]
    M --> N["Try synthetic SOS and rescue workflow"]
    L --> N
    C --> N
    G -.-> O["Optional Kafka + Redis"]
    G -.-> P["Optional monitoring"]
    classDef blue fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef cyan fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef green fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef amber fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef violet fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    class A,B blue
    class D,E,F,J,K cyan
    class C,I,L,M,N green
    class G,H amber
    class O,P violet
    linkStyle default stroke:#e05252,stroke-width:3px
```

| Path | Who should choose it? | Entry point |
| --- | --- | --- |
| **A — Hosted demo** | Judges and visitors | [Open HydroGrid](https://hydrogrid-response.vercel.app/) |
| **B — Docker** | First-time local users | [Steps 1–5](#step-1--install-the-required-tools) |
| **C — Native development** | Developers editing source | [Step 7](#step-7--run-frontend-and-backend-separately) |
| **D — Extended infrastructure** | Developers evaluating streaming or telemetry | [Steps 6 and 8](#step-6--enable-kafka-and-redis-optional) |

### Step 1 — Install the required tools

- **Git:** Install from [git-scm.com](https://git-scm.com/downloads) to download the repository.
- **Docker:** Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) on macOS/Windows, or Docker Engine with Compose v2 on Linux.
- **Start Docker:** Ensure the daemon is running before opening your terminal.
- **ARM / Apple Silicon:** Enable amd64 emulation if required. The PostGIS image is configured for Linux amd64.
- **Windows:** The shell examples use POSIX syntax; use WSL2 with Docker integration for commands containing `export`, shell substitutions or inline environment variables.
- **No cloud credentials needed:** The ordinary synthetic exercise uses local data and does not require a paid API key.

**Verify the installation:**

```sh
git --version
docker --version
docker compose version
docker info
```

**Expected result:** Git and Docker report their versions, Compose v2 is available, and Docker reports server information without a daemon connection error.

### Step 2 — Download the project

Open a terminal in the folder where you want to keep the source.

```sh
git clone --branch main --single-branch https://github.com/Manu577228/HydroGrid.git
cd HydroGrid
git status
```

- **What this does:** Downloads the current main branch and enters the project directory.
- **Check:** The root contains `compose.yaml`, `Dockerfile`, `frontend/`, `backend/`, `e2e/` and `docs/`.
- **Already cloned?** Use your existing checkout. Review local changes with `git status` before updating.

### Step 3 — Build and start the complete application

From the repository root:

```sh
docker compose up -d --build --wait
docker compose ps
```

- **`--build`:** Builds React assets and packages them into the Java application.
- **`-d`:** Runs containers in the background.
- **`--wait`:** Waits for services to be running or healthy.
- **Database:** PostgreSQL/PostGIS starts first. Flyway applies the application schema during Java startup.
- **Persistence:** The named database volume retains local exercise data across normal restarts.
- **First run:** Image downloads and compilation may take several minutes.

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#e05252","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#b77777","signalColor":"#e05252","signalTextColor":"#e05252","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart LR
    A["Docker Compose"] --> B["PostGIS 16 / 3.5"]
    A --> C["Node 24 builds React"]
    C --> D["Java 21 + Spring Boot"]
    B -->|"Database healthy"| D
    D --> E["Flyway migrations"]
    E --> F["REST + STOMP + UI"]
    F --> G["Browser :8080"]
    B --> H[("Persistent volume")]
    classDef blue fill:#f5f5f5,stroke:#111111,color:#111111
    classDef teal fill:#f5f5f5,stroke:#111111,color:#111111
    classDef green fill:#f5f5f5,stroke:#111111,color:#111111
    class A,C,D blue
    class B,E,H teal
    class F,G green
    linkStyle default stroke:#e05252,stroke-width:3px
```

### Step 4 — Verify the application is ready

```sh
curl --fail --silent --show-error --retry 25 --retry-delay 2 --retry-all-errors http://127.0.0.1:8080/api/health
```

**Expected response:**

```json
{"status":"UP","synthetic":true}
```

- **UP:** The application can read its seeded spatial data.
- **Synthetic:** The rescue exercise is simulated, not a real emergency service.
- **If the request fails:** Run `docker compose logs --tail=100 app db` and check the troubleshooting section below.
- **Open the UI:** [http://127.0.0.1:8080/](http://127.0.0.1:8080/).

### Step 5 — Try the first complete rescue exercise

- **Citizen:** Select **Start interactive demo**, open the citizen workflow and submit a synthetic SOS.
- **Coordinator:** Review the incident, inspect eligible rescue options and confirm a dispatch.
- **Responder:** Open the assigned mission and record progress through the supported milestones.
- **Shelter:** Inspect capacity and complete the supported arrival/admission workflow.
- **Offline test:** In a local exercise, disconnect the browser network, queue a supported action, reconnect and verify reconciliation.
- **Analytics:** Inspect the simulation and compare policies using the same seeded scenario.

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#e05252","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#b77777","signalColor":"#e05252","signalTextColor":"#e05252","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart LR
    A["Citizen SOS"] --> B["Triage and routing"]
    B --> C["Coordinator confirms"]
    C --> D["Responder mission"]
    D --> E["Shelter admission"]
    E --> F["Audit and analytics"]
    A -.-> G["Offline queue"]
    G -->|"Reconnect"| B
    classDef red fill:#f5f5f5,stroke:#111111,color:#111111
    classDef blue fill:#f5f5f5,stroke:#111111,color:#111111
    classDef green fill:#f5f5f5,stroke:#111111,color:#111111
    classDef cyan fill:#f5f5f5,stroke:#111111,color:#111111
    class A red
    class B,C,D blue
    class E,F green
    class G cyan
    linkStyle default stroke:#e05252,stroke-width:3px
```

**Important:** Use the practice workspace, not private field or agency endpoints. For a detailed role walkthrough see [demo.md](docs/demo.md).

### Step 6 — Enable Kafka and Redis (optional)

**Skip this step for the ordinary exercise.** Use it to explore the optional streaming and shared public-data cache.

```sh
docker compose -f compose.yaml -f compose.streaming.yaml up -d --build --wait
docker compose -f compose.yaml -f compose.streaming.yaml ps
curl --fail http://127.0.0.1:8080/api/health
```

- **Kafka:** Publishes committed outbox events and supports an idempotent audit consumer.
- **Redis:** Caches public Bengaluru traffic snapshots for up to five minutes.
- **PostgreSQL:** Remains the authoritative store.
- **Verify Kafka:** `docker compose -f compose.yaml -f compose.streaming.yaml exec kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --list`
- **Verify Redis:** `docker compose -f compose.yaml -f compose.streaming.yaml exec redis redis-cli ping` should return `PONG`.
- **Safety:** The overlay is local-only, single broker and unauthenticated. Do not expose it publicly or mix enabled and disabled replicas.

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#e05252","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#b77777","signalColor":"#e05252","signalTextColor":"#e05252","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart LR
    A["Committed Java transaction"] --> B[("PostgreSQL outbox")]
    B --> C["Existing STOMP relay"]
    C --> D["Browser refresh"]
    B --> E["Optional Kafka relay"]
    E --> F["Kafka topic"]
    F --> G["Audit consumer"]
    G --> H[("Unique receipts")]
    F -.-> I["Retry / DLT"]
    J["Public traffic provider"] --> K["Optional Redis cache"]
    K --> L["Public traffic view"]
    classDef blue fill:#f5f5f5,stroke:#111111,color:#111111
    classDef teal fill:#f5f5f5,stroke:#111111,color:#111111
    classDef red fill:#f5f5f5,stroke:#111111,color:#111111
    classDef green fill:#f5f5f5,stroke:#111111,color:#111111
    class A,B,C,D blue
    class E,F,G,H teal
    class I red
    class J,K,L green
    linkStyle default stroke:#e05252,stroke-width:3px
```

**Further reading:** [Streaming setup, replica overlay, failure tests and measured benchmark](docs/streaming.md).

### Step 7 — Run frontend and backend separately

**Use this path for active development.** Stop the ordinary Compose app first if it is no longer needed. Install [JDK 21](https://adoptium.net/), [Maven 3.9+](https://maven.apache.org/download.cgi) and [Node.js 24](https://nodejs.org/).

```sh
java -version
mvn -version
node --version
npm --version
```

**Terminal 1 — Database (repository root):**

```sh
docker compose -p hydrogrid-dev -f compose.yaml -f compose.development.yaml up -d --wait db
```

- Starts only PostGIS, exposed locally on port **5433**.
- Leave the database container running.

**Terminal 2 — Backend (repository root):**

```sh
cd backend
PORT=8081 SPRING_DATASOURCE_PASSWORD="${HYDROGRID_DB_PASSWORD:-hydrogrid-local-only}" mvn spring-boot:run
```

- Starts Spring Boot on **8081**, using the development database.
- Leave the process running. Verify from another terminal with `curl --fail http://127.0.0.1:8081/api/health`.

**Terminal 3 — Frontend (repository root):**

```sh
cd frontend
npm ci
npm run dev
```

- Installs locked dependencies and starts Vite.
- Open [http://127.0.0.1:5173/](http://127.0.0.1:5173/). Use the exact origin printed by Vite for cookie authentication.

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#e05252","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#b77777","signalColor":"#e05252","signalTextColor":"#e05252","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart LR
    A["Browser :5173"] --> B["Vite dev server"]
    B -->|"/api and /ws proxy"| C["Spring Boot :8081"]
    C --> D[("PostGIS :5433")]
    classDef cyan fill:#f5f5f5,stroke:#111111,color:#111111
    classDef blue fill:#f5f5f5,stroke:#111111,color:#111111
    classDef green fill:#f5f5f5,stroke:#111111,color:#111111
    class A,B cyan
    class C blue
    class D green
    linkStyle default stroke:#e05252,stroke-width:3px
```

**Note:** Use the packaged Docker release to verify production service-worker and offline behavior.

### Step 8 — Start observability (optional)

Use a separate local project; stop other services occupying the same ports first. Generate local credentials once and retain them for restarts.

```sh
export HYDROGRID_MONITORING_TOKEN="$(openssl rand -hex 32)"
export HYDROGRID_GRAFANA_PASSWORD="$(openssl rand -hex 24)"
docker compose -p hydrogrid-monitor -f compose.yaml -f compose.monitoring.yaml up -d --build --wait
```

- **Grafana:** [localhost:3000](http://127.0.0.1:3000/) — sign in as `admin` with your generated password.
- **Prometheus:** [localhost:9090/targets](http://127.0.0.1:9090/targets) — verify the HydroGrid scrape target.
- **Jaeger:** [localhost:16686](http://127.0.0.1:16686/) — inspect recent traces.
- **Exercise:** Submit a synthetic action, wait for scrapes, and inspect the HydroGrid dashboards.
- **Details:** [Monitoring guide](docs/monitoring.md).

### Step 9 — Configure optional settings securely

| Variable | Purpose |
| --- | --- |
| `HYDROGRID_PORT` | Local application port; defaults to 8080 |
| `HYDROGRID_DB_PASSWORD` | Local database password; set before first initialization |
| `HYDROGRID_JWT_SECRET` | Stable signing secret; at least 32 UTF-8 bytes |
| `HYDROGRID_IUDX_CLIENT_ID` / `HYDROGRID_IUDX_CLIENT_SECRET` | Authorized traffic data |
| `HYDROGRID_FIELD_ACCESS_CODE` | Private field access |
| `HYDROGRID_OPERATOR_ACCOUNTS` | Independently enrolled operator configuration |
| `HYDROGRID_KAFKA_ENABLED` / `HYDROGRID_KAFKA_BOOTSTRAP` | Optional broker connection |
| `HYDROGRID_REDIS_ENABLED` / `HYDROGRID_REDIS_URL` | Optional public snapshot cache |
| `HYDROGRID_BASE_URL` | Browser tests and benchmark target |

- **Never commit credentials.** Keep production values in the hosting platform secret store.
- **Private fixtures:** Follow [setup.md](docs/setup.md) and [operations.md](docs/operations.md).
- **Public deployment:** Follow [deployment.md](docs/deployment.md) for Vercel, Render and Neon configuration.

### Step 10 — Build, test and reproduce evidence

Run these commands from the repository root. Docker must be running for Testcontainers; start the local release app before browser tests and benchmarks.

| Check | Command | Purpose |
| --- | --- | --- |
| Backend | `(cd backend && mvn -B -ntp verify)` | Java and database integration |
| Frontend | `(cd frontend && npm ci && npm run build)` | Type checking and production build |
| Browser | `(cd e2e && npm ci && npx playwright install chromium && npm test)` | End-to-end workflows |
| Accessibility | `(cd e2e && npm run check:accessibility)` | Sampled axe/layout checks |
| Benchmark | `node deploy/benchmark.mjs` | Synthetic comparison |
| Paired study | `node deploy/benchmark.mjs --study` | Repeated seeded workloads |

- **Linux browser dependencies:** Use `npx playwright install --with-deps chromium` if required.
- **Private-role tests:** Configure the local-only fixtures in [setup.md](docs/setup.md).
- **Do not target production:** Exercise tests can write synthetic data.
- **Audit results:** [Testing report](docs/testing.md), [release evidence](docs/3.0-release-evidence.md) and [Codex Evidence Pack](docs/evidence/CODEX_EVIDENCE_PACK.md).

### Step 11 — Troubleshoot common problems

| Symptom | What to do |
| --- | --- |
| Docker daemon unavailable | Start Docker Desktop or Docker Engine; run `docker info`. |
| Port 8080 occupied | Run `HYDROGRID_PORT=8088 docker compose -p hydrogrid-alt up -d --build --wait`; use port 8088 in health checks. |
| Database not ready | Inspect `docker compose logs db app`; verify architecture support and credentials. |
| Password changed after initialization | The existing volume retains its original database credentials. Restore matching settings. |
| Frontend login fails | Use the exact Vite origin and its API proxy. |
| WebSocket unavailable | Check proxy upgrade support and backend connectivity. |
| Kafka/Redis unavailable | Inspect the streaming overlay logs; ordinary local setup does not require them. |
| External public feed missing | Check source status; the synthetic exercise remains separate. |

### Step 12 — Stop the application safely

**Standard Docker setup:**

```sh
docker compose down
```

**Streaming setup:**

```sh
docker compose -f compose.yaml -f compose.streaming.yaml down
```

**Native development:** Stop Vite and Maven with Ctrl+C, then:

```sh
docker compose -p hydrogrid-dev -f compose.yaml -f compose.development.yaml down
```

**Monitoring setup:**

```sh
docker compose -p hydrogrid-monitor -f compose.yaml -f compose.monitoring.yaml down
```

- **Normal shutdown retains data.** Named volumes are not removed by these commands.
- **Destructive reset:** Only add `-v` if you deliberately want to delete that project's local volumes. Check the project name first.

---

<p align="center"><img src="docs/assets/readme-v3/sec-05.svg" width="100%" alt="Section 5 of 22 — HydroGrid 3.0 — engineering upgrade"></p>

## HydroGrid 3.0 — engineering upgrade

The 3.0 release candidate extends the existing exercise without changing its human-confirmed dispatch workflow or production hosting topology.

| Upgrade | Implementation and observed evidence |
| --- | --- |
| Distributed real-time updates | PostgreSQL transactional outbox, per-instance broker receipts and workspace-scoped STOMP. Two local application containers passed abrupt replica termination, restart, state reconciliation and resumed delivery. |
| Fleet intelligence | Bounded beam search for global advisory allocation. Nine paired simulations covered 138/141 critical reports and 654/930 reports overall, versus 138 and 648 for the initial 3.0 multi-unit policy. |
| Command center | Coordinator-only fleet advisory shows proposed units, capacity, arrival estimates and unplanned reports. No units are reserved automatically. |
| Grounded Copilot | Global fleet coverage is calculated from a local read-only workspace snapshot; private allocation facts are not sent to the AI provider. |
| Observability | Optional local Prometheus, Grafana and Jaeger stack with protected management access. |
| Performance | Local k6 runs observed 76,209 HTTP requests with zero failures; 100 virtual users reached 219.64 requests/s and 28.17 ms workload p95. |

These are synthetic simulation and isolated local test results, not real emergency outcomes or production capacity guarantees. The existing production dispatcher is unchanged. Database failover and exactly-once client delivery are not claimed.

[Measured release evidence](docs/3.0-release-evidence.md) · [Engineering roadmap](HYDROGRID_ROADMAP.md) · [Local monitoring](docs/monitoring.md)

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#e05252","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#b77777","signalColor":"#e05252","signalTextColor":"#e05252","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart LR
    UI["Command center / Copilot"] --> API["Scoped REST API"]
    API --> P["Read-only fleet advisory"]
    P --> DB[("PostgreSQL / PostGIS")]
    API -->|"Confirmed writes"| DB
    DB --> O["Transactional outbox"]
    O --> A["Instance A relay"]
    O --> B["Instance B relay"]
    A --> S["Scoped STOMP invalidation"]
    B --> S
    S --> UI
    UI -->|"Reconnect / refresh"| API
    classDef blue fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef cyan fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef teal fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef green fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef red fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef violet fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    class UI,A cyan
    class API,P,B teal
    class DB,O blue
    class S green
    linkStyle default stroke:#e05252,stroke-width:3px
```


<p align="center"><img src="docs/assets/readme-v3/sec-07.svg" width="100%" alt="Section 7 of 22 — Step-by-step role guide"></p>

## Step-by-step role guide

### 1. Citizen — submit an exercise SOS

- Start the interactive demo to obtain an isolated practice workspace.
- Open Citizen SOS and choose a fictional location or landmark.
- Enter the hazard, urgency, affected people and relevant conditions.
- Submit the report; the browser saves a stable client operation ID before attempting delivery.
- If offline, leave the report queued. Reconnect and let the outbox retry with the same ID.
- A server receipt identifies the incident; only then does the browser mark the action delivered.

### 2. Coordinator — inspect and approve

- Open the command center and select a pending incident.
- Read its priority factors rather than treating the score as an unexplained prediction.
- Inspect equipment requirements, available capacity and reachable routes.
- Compare the suggested units and the read-only fleet advisory.
- Confirm an eligible dispatch manually; the backend revalidates constraints in a transaction.
- If no eligible route or unit exists, leave the report unassigned rather than inventing a recommendation.

### 3. Responder — record progress

- Open the responder console in the appropriate workspace.
- Review the assigned mission and record departure, arrival and completion as separate milestones.
- Offline milestone writes retain their operation IDs for retry.
- The backend validates allowed state transitions and scope before committing.

### 4. Shelter operator — manage capacity

- Inspect shelter capacity and existing reservations.
- Reserve places for an eligible group.
- Record admission separately from reservation.
- Transactional checks prevent competing writes from allocating the same capacity twice.

### 5. Analyst — inspect evidence

- Open the dashboard and audit view to inspect committed activity.
- Run the simulation lab with a fixed seed and compare policies under identical inputs.
- Examine critical coverage, total served, unserved reports and response latency together.
- Treat simulated outcomes as experimental evidence, not real rescue results.

### 6. Live Bengaluru — separate sourced view

- Inspect the bounded OpenStreetMap-derived street network, modeled weather and sourced bulletins.
- Authorized traffic observations may be unavailable or stale; check timestamps and attribution.
- Private device location and agency actions require their own access; they are not part of the anonymous exercise.
- Never interpret the exercise flood polygons as actual road closures.

<p align="center"><img src="docs/assets/readme-v3/sec-08.svg" width="100%" alt="Section 8 of 22 — Product showcase"></p>

## Product showcase

Short walkthroughs from HydroGrid’s original practice workspace (2.0 media retained as historical examples).

| Operations dashboard | Command center |
| --- | --- |
| ![Practice dashboard walkthrough shows incident and fleet totals, the exercise map, and the critical incident queue.](docs/assets/readme-gifs/dashboard.gif) | ![Command center walkthrough selects a ranked SOS, inspects the route, and reviews the River 02 recommendation.](docs/assets/readme-gifs/command.gif) |
| Time-window metrics and committed exercise activity. | Review priorities, route availability, and unit fit before dispatch. |

| Offline SOS | Dispatch simulation |
| --- | --- |
| ![Practice SOS is saved on the device, appears as queued offline, and is ready for delivery after reconnect.](docs/assets/readme-gifs/sos-offline.gif) | ![Simulation lab shows the scenario seed, playback controls, and a FIFO versus HydroGrid comparison for the exercise run.](docs/assets/readme-gifs/simulation.gif) |
| IndexedDB preserves the practice report until delivery. | Inspect coverage, elapsed response, utilization, and unserved reports. |

<img src="docs/assets/readme-gifs/sos-mobile.gif" width="300" alt="Mobile practice SOS walkthrough shows selecting hazard and urgency, choosing a landmark, and adding people, depth, and conditions." />

[Full screenshot gallery, including light and dark themes](docs/showcase.md)

<p align="center"><img src="docs/assets/readme-v3/sec-09.svg" width="100%" alt="Section 9 of 22 — Why this problem matters"></p>

## Why this problem matters

A report can arrive late during a network outage. The team that receives it still has to assess urgency, find a vehicle with the right equipment and capacity, identify a viable route, and know whether a shelter can admit the group. Each role needs a shared view of the current state and a record of decisions. FEMA’s January 2011 incident-management guidance treats interoperable communications, resource coordination, and situational awareness as core capabilities. [FEMA Incident Management and Support Keystone](https://www.fema.gov/sites/default/files/2020-07/fema_incident_management_and_support_keystone-Jan2011.pdf)

| Publicly documented approach | What its own documentation emphasizes |
| --- | --- |
| Ushahidi | Configurable surveys and mapped submissions for crowd reporting and analysis. [Ushahidi surveys](https://docs.ushahidi.com/platform-user-manual/3.-configuring-your-deployment/3.3-surveys) |
| Sahana Eden | Humanitarian coordination across assets, requests and inventories, plus shelter check-in and check-out. [Sahana Eden archive](https://sahanafoundation.org/products/eden/) |
| HydroGrid | One repeatable flood exercise linking offline SOS, scored triage, hazard-aware dispatch, responder and shelter state, and a paired policy replay with an audit trail. [Engineering design](docs/engineering.md) · [Benchmark methodology](docs/benchmarks.md) |

The project contribution is the integration of those decisions into a small, reproducible exercise. The ranking rules, shortest-path algorithm, spatial queries, and transaction mechanisms are established techniques.

<p align="center"><img src="docs/assets/readme-v3/sec-10.svg" width="100%" alt="Section 10 of 22 — Disaster response intelligence loop"></p>

## Disaster response intelligence loop

![response workflow — illustrated execution trace](docs/assets/readme-v3/visual-response-workflow.svg)

[Original animation](docs/assets/readme-gifs/response-workflow.gif)

<details>
<summary>Detailed response workflow — complete technical diagram</summary>

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#e05252","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#b77777","signalColor":"#e05252","signalTextColor":"#e05252","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart LR
    A["Practice SOS<br/>Choose an exercise location"] --> B["IndexedDB outbox<br/>Retry with the same request ID"]
    B --> C["API receipt and triage"]
    C --> D["Filter eligible units<br/>Find an open route"]
    D --> E["Coordinator confirms dispatch"]
    E --> F["Responder records milestones"]
    F --> G["Shelter reserves and admits"]
    E --> H["Committed audit and dashboard"]
    F --> H
    G --> H
    classDef blue fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef cyan fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef teal fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef green fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef red fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef violet fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    class A cyan
    class B teal
    class C,E,F violet
    class D blue
    class G,H green
    linkStyle default stroke:#e05252,stroke-width:3px
```


</details>

A browser can use a manual practice location or, with permission, use GPS to suggest a nearby fictional site. The separate private field workspace can share a real device fix with authorized participants. Simulations generate independent scenario inputs. [Data and operator boundaries](docs/operations.md)

| Capability | Implementation and verification |
| --- | --- |
| Citizen, coordination, and responder | **Implemented and verified.** Offline SOS and mission outboxes, idempotent retries, routed recommendations, confirmation, and mission transition checks. [Browser tests](e2e/tests/browser.spec.mjs) · [API tests](e2e/tests/api.spec.mjs) |
| Shelter, dashboard, and audit | **Implemented and verified.** Transactional capacity and check-in, scoped dashboard and event feeds, incident detail and exports. [Backend integration](backend/src/test/java/com/hydrogrid/HydroGridIntegrationTest.java) · [Dashboard tests](e2e/tests/platform.spec.mjs) |
| Geospatial view and field test | **Implemented and verified within a bounded area.** Exercise routing excludes intersecting closures. Live Bengaluru uses a separate OSM extract, modeled weather, and sourced bulletins. Opt-in device sharing uses private field access. [Live and field tests](e2e/tests/live.spec.mjs) |
| Authentication and city operations | **Implemented and verified in isolated fixtures.** Citizen accounts, browser-owned demo roles, and separately configured agency roles. The authorized traffic feed provides sourced observations when available. [Security](docs/security.md) · [Scoped operations](docs/operations.md) |
| Policy evaluation | **Experimental.** Fixed-seed paired replay with timing and coverage distributions. [Measured study](docs/benchmarks.md) |
| Delivery | **Implemented and verified for the repository revision.** Docker and Compose reproduce the service. GitHub Actions runs backend and release checks. Vercel serves the dedicated frontend. Render serves the API and the combined fallback with Neon PostgreSQL. [Deployment evidence](docs/deployment.md) |

### Offline SOS synchronization

The browser records the report and its identifier before sending. If connectivity fails before the receipt comes back, a later attempt uses the same identifier. The server can return the existing incident, and the browser records delivery once it receives that receipt.

![offline sync — illustrated execution trace](docs/assets/readme-v3/visual-offline-sync.svg)

[Original animation](docs/assets/readme-gifs/offline-sync.gif)

<details>
<summary>Detailed synchronization sequence</summary>

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#e05252","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#b77777","signalColor":"#e05252","signalTextColor":"#e05252","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
sequenceDiagram
    participant C as Citizen SOS
    participant Q as IndexedDB outbox
    participant A as Scoped REST API
    participant D as PostGIS exercise store
    C->>Q: Save pending report with one client ID
    Note over Q: Pending report survives reload
    loop While pending and connected
        Q->>A: Submit or retry with the same client ID
        A->>D: Insert scoped report or read its existing receipt
        alt Receipt returned
            D-->>A: Current incident
            A-->>Q: Receipt and incident ID
            Q->>Q: Mark sent
        else Connection or temporary server failure
            Q->>Q: Keep pending for retry
        end
    end
```

</details>

[Offline and concurrency workflows](docs/workflows/README.md) · [Offline browser regression](e2e/tests/browser.spec.mjs) · [Data retention and session scope](docs/security.md)

### Disaster response coordination

- The coordinator inspects the incident’s severity, equipment requirements, route, and capacity before confirming an assignment. The backend rechecks eligibility under lock.
- The responder records departure, arrival and resolution. Each offline milestone keeps its client operation ID until the server replies.
- A shelter operator reserves space and records admission separately. The transaction moves reserved places into admitted places, so a check-in does not free the same places again.
- The dashboard and audit use committed state. A scoped STOMP event prompts the React query cache to refresh. Reconnection and polling recover missed updates.

[Dispatch, responder, shelter and real-time diagrams](docs/workflows/README.md) · [Transactional integration tests](backend/src/test/java/com/hydrogrid/HydroGridIntegrationTest.java)

<p align="center"><img src="docs/assets/readme-v3/sec-11.svg" width="100%" alt="Section 11 of 22 — Algorithmic engineering and decision intelligence"></p>

## Algorithmic engineering and decision intelligence

HydroGrid combines graph algorithms, data structures, computational geometry, and constrained resource allocation to make disaster-response decisions explainable and reproducible.

| Algorithm / data structure | How HydroGrid uses it | Implementation |
| --- | --- | --- |
| State-augmented Dijkstra | Finds shortest-distance routes on a directed Bengaluru street graph while tracking active turn-restriction prefixes. | [geography.ts — findStreetRoute](frontend/src/geography.ts) |
| Trie (prefix tree) | Represents prohibited road-edge sequences, including multi-edge turn restrictions. | [geography.ts — graphFor](frontend/src/geography.ts) |
| Custom binary min-heap | Selects the lowest-distance street-routing candidate; insertion and extraction take O(log n). | [geography.ts — enqueue / dequeue](frontend/src/geography.ts) |
| Weighted Dijkstra | Minimizes estimated rescue travel time while excluding blocked roads; reconstructs the selected path. | [RoadNetwork.java — route](backend/src/main/java/com/hydrogrid/engine/RoadNetwork.java) |
| Greedy constrained resource allocation | Filters units by availability, equipment, capacity and reachability, then ranks eligible units by travel time and resource fit. | [HydroEngine.java — match](backend/src/main/java/com/hydrogrid/engine/HydroEngine.java) |
| All-pairs route precomputation | Runs pairwise Dijkstra searches once per simulation scenario and reuses the resulting routes during the policy replays. | [DispatchSimulation.java — routes](backend/src/main/java/com/hydrogrid/engine/DispatchSimulation.java) |
| Line–polygon intersection | Detects exercise roads crossing or lying inside flood polygons using Java geometry and PostGIS spatial predicates. | [RoadNetwork.java](backend/src/main/java/com/hydrogrid/engine/RoadNetwork.java) · [SpatialGraph.java](backend/src/main/java/com/hydrogrid/store/SpatialGraph.java) |
| Geospatial nearest-neighbor lookup | Maps coordinates to the nearest exercise graph node using PostGIS geography distance ordering. | [SpatialGraph.java — nearest](backend/src/main/java/com/hydrogrid/store/SpatialGraph.java) |
| Haversine formula | Estimates great-circle distances between geographic waypoints. | [RoadNetwork.java — greatCircleKm](backend/src/main/java/com/hydrogrid/engine/RoadNetwork.java) |
| Dynamic priority scheduling | Recomputes incident urgency using severity, affected people, medical needs, vulnerability, water depth and waiting time. | [HydroEngine.java — triage](backend/src/main/java/com/hydrogrid/engine/HydroEngine.java) · [DispatchSimulation.java — sortByPriority](backend/src/main/java/com/hydrogrid/engine/DispatchSimulation.java) |
| Fixed-time-step simulation | Models incident arrivals, offline delivery delays, vehicle availability, travel and service duration over 120 minutes. | [DispatchSimulation.java — replay](backend/src/main/java/com/hydrogrid/engine/DispatchSimulation.java) |
| Seeded pseudorandom generation | Uses SplittableRandom to generate reproducible incidents and fleet configurations shared by both dispatch policies. | [DispatchSimulation.java — run](backend/src/main/java/com/hydrogrid/engine/DispatchSimulation.java) |

### Visual guide to every algorithm

<p align="center"><img src="docs/assets/readme-v3/note-algos.svg" width="100%" alt="Note"></p>

The worked examples use small illustrative graphs and seeded exercise data. Each short animation follows a concrete input through to the result.

#### 1. State-augmented Dijkstra — Bengaluru street routing

> *ಸ್ಥಿತಿ-ವರ್ಧಿತ ಡೈಕ್ಸ್ಟ್ರಾ — ಬೀದಿ ಮಾರ್ಗ ನಿರ್ಧಾರ · स्थिति-संवर्धित डाइक्स्ट्रा — सड़क मार्ग निर्धारण · స్థితి-వర్ధిత డైక్‌స్ట్రా — వీధి మార్గ నిర్ణయం · நிலை-மேம்படுத்திய டைக்ஸ்ட்ரா — தெரு வழித்தடம் · അവസ്ഥ-വർദ്ധിത ഡൈക്സ്ട്ര — തെരുവ് റൂട്ടിംഗ്*

![Dijkstra compares two arrivals at D. The 700 m route completes a forbidden turn, so the legal route via C and D wins at 800 m.](docs/assets/readme-gifs-mono/street-dijkstra.gif)

[View static diagram](docs/assets/algorithms/street-dijkstra.svg)

In this invented street network, the goal is to travel from **A to E**. Arrow labels give the directed edge index and its length. The prohibited edge sequences are `[0, 1, 4]`, `[0, 6]`, and `[1, 5]`. Each queued candidate carries its junction, accumulated metres, matching restriction prefixes and predecessor.

| Candidate removed from the min-heap | Active prefixes on arrival | What the router does |
| --- | --- | --- |
| A · 0 m | None | Queue B at 200 m via edge 0 and C at 300 m via edge 2. |
| B · 200 m | `[0]` | Queue D at 400 m via edge 1. Reject B → F because edge 6 completes `[0, 6]`. |
| C · 300 m | None | Queue D at 500 m via edge 3 with no active prefixes. This is a distinct search state at D. |
| D · 400 m | `[0, 1]`, `[1]` | Reject D → E because edge 4 completes `[0, 1, 4]`. Reject D → F because edge 5 completes `[1, 5]`. |
| D · 500 m | None | Queue E at 800 m via edge 4 and F at 900 m via edge 5. Both edges are legal for this arrival at D. |
| E · 800 m | None | Stop and follow the predecessors back through D, C and A. Return A → C → D → E and 800 m. |

HydroGrid uses the junction and active prefix IDs together to look up the best distance. Keeping the 500 m arrival at D lets the router find the legal route. The browser uses this search on the bounded, OpenStreetMap-derived Bengaluru snapshot. [`findStreetRoute`](frontend/src/geography.ts)

#### 2. Trie (prefix tree) — prohibited turn sequences

> *ಟ್ರೈ (ಪೂರ್ವಪದ ವೃಕ್ಷ) — ನಿಷೇಧಿತ ತಿರುವು ಅನುಕ್ರಮಗಳು · ट्राई (उपसर्ग वृक्ष) — निषिद्ध मोड़ अनुक्रम · ట్రై (ఉపసర్గ వృక్షం) — నిషేధిత మలుపు క్రమాలు · ட்ரை (முன்னொட்டு மரம்) — தடைசெய்யப்பட்ட திருப்ப வரிசைகள் · ട്രൈ (പ്രിഫിക്സ് ട്രീ) — നിരോധിത തിരിവ് ശ്രേണികൾ*

![The trie follows edges 0 and 1, keeps prefixes 0–1 and 1 active, and rejects edge 4 when it completes the prohibited sequence 0–1–4.](docs/assets/readme-gifs-mono/restriction-trie.gif)

[View static diagram](docs/assets/algorithms/restriction-trie.svg)

The trie stores **edge indices**. In the street example above, `[0, 1, 4]` and `[0, 6]` share the branch for edge 0. The final node for each prohibited sequence is marked forbidden.

- **Follow edge 0 from A to B.** Start prefix `[0]` from the root.
- **Follow edge 1 from B to D.** Extend `[0]` to `[0, 1]` and start `[1]` from the root. Both match suffixes of the route so far.
- **Try edge 4 from D.** The `[1]` prefix drops because it has no edge-4 child. The other prefix extends to `[0, 1, 4]`, so the candidate is rejected. Trying edge 5 from the same state would complete `[1, 5]` and also be rejected.
- **Reach D on edges 2 and 3 instead.** Neither edge starts a prefix, so the active set stays empty. Edge 4 starts no prefix either and can be taken to E.

The router repeats this lookup for each candidate edge, carrying forward matching prefixes and starting any new prefix keyed by that edge. [`graphFor` and `findStreetRoute`](frontend/src/geography.ts)

#### 3. Binary min-heap — selecting the next best street candidate

> *ಬೈನರಿ ಮಿನ್-ಹೀಪ್ — ಮುಂದಿನ ಉತ್ತಮ ಅಭ್ಯರ್ಥಿ · बाइनरी मिन-हीप — अगला सर्वश्रेष्ठ उम्मीदवार · బైనరీ మిన్-హీప్ — తదుపరి ఉత్తమ అభ్యర్థి · பைனரி மின்-ஹீப் — அடுத்த சிறந்த வேட்பாளர் · ബൈനറി മിൻ-ഹീപ്പ് — അടുത്ത മികച്ച സ്ഥാനാർത്ഥി*

![Insert a 350 m candidate, then extract the 300 m root. The 350 m candidate becomes the new root after sifting.](docs/assets/readme-gifs-mono/min-heap.gif)

[View static diagram](docs/assets/algorithms/min-heap.svg)

The example uses accumulated distances in **metres** as the heap keys. The tree and its array show the same candidates in level order.

| Operation | Array and result |
| --- | --- |
| Start | `[300, 500, 400, 900, 700]`. The root is 300 m. |
| Insert 350 m | Append at index 5. Move it above its 400 m parent at index 2, then stop below the 300 m root. The array is `[300, 500, 350, 900, 700, 400]`. |
| Extract the minimum | Return 300 m and use the last entry, 400 m, to fill the root vacancy. Compare the root’s children, 500 m and 350 m. Promote the smaller child and place 400 m in its vacated slot. The array is now `[350, 500, 400, 900, 700]`. |

The custom TypeScript **min-heap** inserts and extracts in worst-case `O(log n)` time for `n` queued candidates. After extraction, Dijkstra checks that the candidate still matches the state’s best known distance before expanding its outgoing edges. [`enqueue`, `dequeue` and `findStreetRoute`](frontend/src/geography.ts)

#### 4. Weighted Dijkstra — flood-aware rescue routing

> *ತೂಕದ ಡೈಕ್ಸ್ಟ್ರಾ — ಪ್ರವಾಹ-ಅರಿವಿನ ರಕ್ಷಣಾ ಮಾರ್ಗ · भारित डाइक्स्ट्रा — बाढ़-सजग बचाव मार्ग · భారిత డైక్‌స్ట్రా — వరద-అవగాహన రక్షణ మార్గం · எடையிட்ட டைக்ஸ்ட்ரா — வெள்ள-விழிப்பு மீட்பு வழி · ഭാരിത ഡൈക്സ്ട്ര — പ്രളയ-ബോധമുള്ള രക്ഷാ റൂട്ട്*

![The original 4-minute route uses A–T. After flooding closes A–T, weighted Dijkstra finds a 7-minute detour through B.](docs/assets/readme-gifs-mono/weighted-dijkstra.gif)

[View static diagram](docs/assets/algorithms/weighted-dijkstra.svg)

The depot is S and the incident is T. Each road costs `distanceKm × 60 / speedKph` minutes. A 1.5 km road at 30 km/h, for example, gives S–B a cost of 3 minutes. Flooding closes A–T in both directions.

| Extract from the min-priority queue | Check the neighboring roads | Queue after the step, lowest time first |
| --- | --- | --- |
| S at 0 min | Set A to 2 and B to 3, both via S. | A (2), B (3) |
| A at 2 min | Skip closed A–T. The route via A reaches B in 4 minutes, so B keeps its 3-minute time. | B (3) |
| B at 3 min | Set T to `3 + 4 = 7` via B. Neither S nor A gets a better time. | T (7) |
| T at 7 min | Stop and follow predecessors T, B, S. | Empty |

Reverse the predecessor chain to get **S → B → T in 7 minutes**. Before the closure, S → A → T took 4 minutes. If the queue empties before reaching T, HydroGrid returns an unreachable result with an empty path. [`RoadNetwork.route`](backend/src/main/java/com/hydrogrid/engine/RoadNetwork.java)

#### 5. Greedy constrained resource allocation — choosing a rescue unit

> *ನಿರ್ಬಂಧಿತ ಸಂಪನ್ಮೂಲ ಹಂಚಿಕೆ — ರಕ್ಷಣಾ ತಂಡ ಆಯ್ಕೆ · बाधित संसाधन आवंटन — बचाव इकाई चयन · నిర్బంధిత వనరుల కేటాయింపు — రక్షణ బృంద ఎంపిక · கட்டுப்பாட்டு வள ஒதுக்கீடு — மீட்புக் குழு தேர்வு · നിയന്ത്രിത വിഭവ വിന്യാസം — രക്ഷാ യൂണിറ്റ് തിരഞ്ഞെടുപ്പ്*

![A medical SOS for five people filters out a unit without medical gear. M1 scores 7.00 and ranks ahead of M2 at 7.75.](docs/assets/readme-gifs-mono/unit-fit.gif)

<details>
<summary>Static unit selection diagram</summary>

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#e05252","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#b77777","signalColor":"#e05252","signalTextColor":"#e05252","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart TB
    I(["Incident: 5 people<br/>medical assistance"]) --> A{"Unit available<br/>and equipped?"}
    A -- "No" --> N["Reject"]
    A -- "Yes" --> B{"Route reachable?"}
    B -- "No" --> N
    B -- "Yes" --> C{"Capacity ≥ 5?"}
    C -- "No" --> N
    C -- "Yes" --> R["Score: travel minutes<br/>+ 0.35 × spare seats<br/>+ specialist penalties"]
    R --> W(["Rank ascending<br/>coordinator confirms"])
    classDef input fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef select fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:3px
    classDef reject fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    class I,A,B,C input
    class R,W select
    class N reject
    linkStyle default stroke:#e05252,stroke-width:3px
```

</details>

**How HydroGrid uses it**

- **Used for:** ranking eligible rescue units for an incident after equipment, availability, route reachability, and seat capacity constraints are satisfied.
- **How it works:** the scoring function adds route travel minutes, `0.35 × spareCapacity`, and penalties for reserving specialist boat/medical capability unnecessarily.
- **Result:** candidates sorted by score, then travel minutes and unit ID; the coordinator—not the greedy algorithm—approves the dispatch.
- **Limitation:** local greedy ranking does not solve global fleet assignment optimally.
- **Code:** [`HydroEngine.match`](backend/src/main/java/com/hydrogrid/engine/HydroEngine.java).

#### 6. All-pairs route precomputation — fair policy replay

> *ಎಲ್ಲಾ-ಜೋಡಿ ಮಾರ್ಗ ಪೂರ್ವಗಣನೆ — ನ್ಯಾಯಯುತ ಮರುಪ್ರದರ್ಶನ · सर्व-युग्म मार्ग पूर्वगणना — निष्पक्ष नीति पुनरावृत्ति · అన్ని-జతల మార్గ ముందస్తు గణన — న్యాయమైన పునఃప్రదర్శన · அனைத்து-இணை வழி முன்கணிப்பு — நியாயமான மறுஓட்டம் · എല്ലാ-ജോഡി റൂട്ട് മുൻകണക്കുകൂട്ടൽ — നീതിയുക്ത പുനരാവർത്തനം*

![Close A–T, precompute all 16 route pairs, and reuse the 7-minute route from S to T in both simulation policies.](docs/assets/readme-gifs-mono/all-pairs.gif)

[View static diagram](docs/assets/algorithms/all-pairs.svg)

1. **Fix the closures.** In the four-node example, the scenario blocks `A–T` before route computation. Dijkstra skips that road, so `S → B → T` takes `3 + 4 = 7 min` and `A → B → T` takes `2 + 4 = 6 min`.
2. **Store each ordered pair.** The simulator calls `engine.route(from, to, blockedRoadIds)` for all `4 × 4 = 16` origin–destination pairs, including same-node routes at zero minutes. Each `Route` stores reachability, path and travel time. The matrix displays the travel times.
3. **Reuse the routes in both replays.** When either policy considers a unit at `S` for an incident at `T`, `routes.get("S").get("T")` returns the stored 7-minute route via `B`. If `B–T` is also closed, the recomputed `S → T` entry has `reachable=false`, and both replays skip that candidate.

[Route precomputation and replay](backend/src/main/java/com/hydrogrid/engine/DispatchSimulation.java) · [Dijkstra and route reconstruction](backend/src/main/java/com/hydrogrid/engine/RoadNetwork.java)

#### 7. Line–polygon intersection — identifying flooded roads

> *ರೇಖೆ–ಬಹುಭುಜ ಛೇದನ — ಮುಳುಗಿದ ರಸ್ತೆಗಳ ಗುರುತು · रेखा–बहुभुज प्रतिच्छेदन — बाढ़ग्रस्त सड़कों की पहचान · రేఖ–బహుభుజి ఖండన — మునిగిన రహదారుల గుర్తింపు · கோடு–பலகோண வெட்டு — வெள்ளச் சாலைகளை அடையாளம் காணுதல் · രേഖ–ബഹുഭുജ ഛേദനം — വെള്ളം കയറിയ റോഡുകൾ കണ്ടെത്തൽ*

![R04 lies outside active flood polygon F01. R05 crosses its boundary twice and is blocked.](docs/assets/readme-gifs-mono/flood-intersection.gif)

[View static diagram](docs/assets/algorithms/flood-intersection.svg)

1. At flood intensity **30**, the exercise activates only **F01 (Canal overflow)**. In the map, `R04` connects `N05` to `N06` and `R05` connects `N06` to `N07`.
2. `R04` has no point in common with F01 and stays open. Both endpoints of `R05` are outside F01, but the line enters and leaves the polygon, so `R05` is blocked.
3. The blocked-road set for the full exercise graph at this intensity is **`{R05}`**. Dijkstra skips that road when it evaluates neighbors.

The exercise database uses `ST_Intersects` on the road geometry and flood footprint. The simulation checks each polygon boundary segment for intersection, then checks whether either road endpoint lies inside. Boundary contact alone is sufficient. [`SpatialGraph`](backend/src/main/java/com/hydrogrid/store/SpatialGraph.java) · [`RoadNetwork.blockedRoads`](backend/src/main/java/com/hydrogrid/engine/RoadNetwork.java)

#### 8. Geospatial nearest-neighbor lookup — snap SOS to a graph node

> *ಸಮೀಪದ ನೆರೆ ಹುಡುಕಾಟ — SOS ಅನ್ನು ಗ್ರಾಫ್ ನೋಡ್‌ಗೆ ಜೋಡಿಸು · निकटतम पड़ोसी खोज — SOS को ग्राफ़ नोड से जोड़ें · సమీప పొరుగు శోధన — SOSను గ్రాఫ్ నోడ్‌కు జతచేయి · அருகிலுள்ள அண்டை தேடல் — SOS-ஐ வரைபட முனையுடன் இணை · ഏറ്റവും അടുത്ത അയൽ തിരയൽ — SOS ഗ്രാഫ് നോഡിലേക്ക്*

![The exercise SOS is compared with nearby nodes. N06 is closest at 311 m, so the report snaps to N06.](docs/assets/readme-gifs-mono/nearest-node.gif)

[View static diagram](docs/assets/algorithms/nearest-node.svg)

A practice report at **12.9800° N, 77.6120° E** becomes a WGS 84 point with longitude first in `ST_MakePoint`. PostGIS ranks all 16 exercise nodes by spherical distance from this point. The closest three are **N06 (Market Cross), ≈311 m**, **N07 (Canal Bridge), ≈813 m**, and **N02 (North Junction), ≈1,055 m**.

The query orders by `position::geography <-> point`, then by node ID to break ties, and returns one row with `LIMIT 1`. **N06** becomes the report's graph endpoint for routing and unit matching. [`SpatialGraph.nearest`](backend/src/main/java/com/hydrogrid/store/SpatialGraph.java) · [PostGIS distance operator](https://postgis.net/docs/geometry_distance_knn.html)

#### 9. Haversine formula — geographic waypoint distances

> *ಹ್ಯಾವರ್ಸೈನ್ ಸೂತ್ರ — ಭೌಗೋಳಿಕ ದೂರ · हैवरसाइन सूत्र — भौगोलिक दूरी · హావర్‌సైన్ సూత్రం — భౌగోళిక దూరం · ஹேவர்சைன் சூத்திரம் — புவியியல் தூரம் · ഹാവെർസൈൻ സൂത്രവാക്യം — ഭൂമിശാസ്ത്ര ദൂരം*

![Waypoint coordinates give a central angle and a 1.123 km great-circle arc. The bend allowance yields a 1.258 km exercise road length.](docs/assets/readme-gifs-mono/haversine.gif)

[View static diagram](docs/assets/algorithms/haversine.svg)

1. Start with **N06 (12.9806° N, 77.6092° E)** and **N07 (12.9788° N, 77.6194° E)**. Convert the latitude and longitude differences to radians. `Δφ ≈ −0.0000314159 rad` and `Δλ ≈ 0.000178024 rad`.
2. With `φ₁` and `φ₂` in radians, compute `a = sin²(Δφ/2) + cos(φ₁) cos(φ₂) sin²(Δλ/2) ≈ 7.77014 × 10⁻⁹`. The central angle is `θ = 2 asin(√a) ≈ 0.000176297 rad`.
3. Multiply by Earth’s modeled radius. `6,371 km × θ ≈ 1.123187 km` along the sphere. HydroGrid combines the factor of two and radius in `12_742 × asin(√a)`.
4. For exercise road **R05**, apply the bend allowance to the unrounded distance and round to three decimals. `round(1.123186628… × 1.12, 3) = 1.258 km`. [`RoadNetwork.greatCircleKm` and `addRoad`](backend/src/main/java/com/hydrogrid/engine/RoadNetwork.java)

#### 10. Dynamic priority scheduling — triage changes over time

> *ಕ್ರಿಯಾಶೀಲ ಆದ್ಯತೆ ವೇಳಾಪಟ್ಟಿ — ಸಮಯದೊಂದಿಗೆ ಬದಲಾಗುವ ತುರ್ತು · गतिशील प्राथमिकता निर्धारण — समय के साथ बदलती तात्कालिकता · డైనమిక్ ప్రాధాన్య షెడ్యూలింగ్ — కాలంతో మారే అత్యవసరత · இயங்கு முன்னுரிமை அட்டவணை — நேரத்துடன் மாறும் அவசரம் · ചലനാത്മക മുൻഗണനാ ക്രമീകരണം — സമയത്തിനൊപ്പം മാറുന്ന അടിയന്തരത*

![Report A leads at minute 26. Scores tie at minute 33. At minute 34, report B moves first with 139 points while A stays at 138.](docs/assets/readme-gifs-mono/triage-priority.gif)

<details>
<summary>Static priority scheduling diagram</summary>

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#e05252","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#b77777","signalColor":"#e05252","signalTextColor":"#e05252","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart LR
    I["Incident report<br/>severity + people + medical<br/>vulnerability + depth"] --> S["Severity band base<br/>+ bounded factor points"]
    T["Elapsed waiting minutes"] --> S
    S --> P["Recalculate score<br/>at current replay minute"]
    P --> Q["Sort pending incidents<br/>highest score first"]
    Q --> D(["Try feasible unit dispatch"])
    classDef input fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef score fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:3px
    classDef result fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:3px
    class I,T input
    class S,P score
    class Q,D result
    linkStyle default stroke:#e05252,stroke-width:3px
```

</details>

**How HydroGrid uses it**

- **Used for:** calculating explainable urgency and ordering pending rescue incidents in the HydroGrid simulation replay.
- **How it works:** inferred/reported severity establishes a band; contributions include up to 20 points for people, 25 medical, 15 vulnerable, up to 8 water depth, and up to 30 waiting minutes. Band base is 0/100/200/300.
- **Result:** pending incidents sort by descending score every replay minute when dispatch is possible, with deterministic FIFO-style tie-breaking.
- **Comparison:** baseline FIFO uses report availability/creation order rather than dynamic score.
- **Code:** [`HydroEngine.triage`](backend/src/main/java/com/hydrogrid/engine/HydroEngine.java) · [`sortByPriority`](backend/src/main/java/com/hydrogrid/engine/DispatchSimulation.java).

#### 11. Fixed-time-step simulation — tracking the rescue clock

> *ಸ್ಥಿರ-ಕಾಲಹಂತ ಅನುಕರಣೆ — ರಕ್ಷಣಾ ಗಡಿಯಾರ · स्थिर-समय-चरण अनुकरण — बचाव घड़ी · స్థిర-కాల-దశ అనుకరణ — రక్షణ గడియారం · நிலையான நேர-படி உருவகப்படுத்தல் — மீட்புக் கடிகாரம் · സ്ഥിര-സമയഘട്ട സിമുലേഷൻ — രക്ഷാ ഘടികാരം*

![In the seeded exercise the unit dispatches at minute 5, reaches the report at minute 11, and is available again at minute 21.](docs/assets/readme-gifs-mono/replay-timeline.gif)

<details>
<summary>Static simulation clock diagram</summary>

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#e05252","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#b77777","signalColor":"#e05252","signalTextColor":"#e05252","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart LR
    T0["Minute 0<br/>initialize fleet"] --> T1["Minute 1<br/>enqueue delivered SOS"]
    T1 --> T2["Minute 2<br/>check free units"]
    T2 --> T3["Minute 3<br/>match and dispatch"]
    T3 --> TN["… repeat each minute …"]
    TN --> T119["Minute 119<br/>last decision tick"]
    T119 --> M["Calculate 120-min<br/>outcome metrics"]
    classDef time fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef action fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:3px
    class T0,T1,T2,T119 time
    class T3,TN,M action
    linkStyle default stroke:#e05252,stroke-width:3px
```

</details>

**How HydroGrid uses it**

- **Used for:** replaying incident arrivals, offline delivery delays, matching, travel, service and unit re-availability over a fixed 120-minute scenario.
- **How it works:** loop from minute `0` through `119`; add newly delivered incidents, identify available units, optionally reorder pending reports, dispatch eligible pairs, and update the unit's next free minute.
- **Result:** served/unserved counts, critical coverage, mean response minutes, and fleet utilization. An arrival is counted as served only when it is within the 120-minute horizon.
- **Code:** [`DispatchSimulation.replay`](backend/src/main/java/com/hydrogrid/engine/DispatchSimulation.java).

#### 12. Seeded pseudorandom generation — reproducible scenarios

> *ಬೀಜಾಧಾರಿತ ಯಾದೃಚ್ಛಿಕ ಉತ್ಪಾದನೆ — ಪುನರುತ್ಪಾದಿಸಬಹುದಾದ ಸನ್ನಿವೇಶಗಳು · बीज-आधारित छद्म-यादृच्छिक उत्पादन — पुनरुत्पादनीय परिदृश्य · విత్తన-ఆధారిత యాదృచ్ఛిక ఉత్పత్తి — పునరుత్పాదక దృశ్యాలు · விதை-அடிப்படை போலி-சீரற்ற உருவாக்கம் — மீளுருவாக்கக் காட்சிகள் · സീഡ് അധിഷ്ഠിത വ്യാജ-യാദൃച്ഛിക ഉത്പാദനം — പുനരുത്പാദിപ്പിക്കാവുന്ന സാഹചര്യങ്ങൾ*

![Seed 42 generates three incidents and two starting units. FIFO and HydroGrid each replay the same scenario.](docs/assets/readme-gifs-mono/seed-replay.gif)

<details>
<summary>Static seeded generation diagram</summary>

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#e05252","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#b77777","signalColor":"#e05252","signalTextColor":"#e05252","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart TB
    S(["Scenario seed<br/>e.g. 42"]) --> R["SplittableRandom"]
    R --> A["Split stream A<br/>incidents, urgency,<br/>arrival and offline delay"]
    R --> B["Split stream B<br/>unit nodes, capacity,<br/>equipment rotation"]
    A --> I["Fixed scenario inputs"]
    B --> I
    I --> F["FIFO policy replay"]
    I --> H["HydroGrid policy replay"]
    F --> C["Compare like-for-like metrics"]
    H --> C
    classDef seed fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:3px
    classDef stream fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef output fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:3px
    class S,R seed
    class A,B stream
    class I,F,H,C output
    linkStyle default stroke:#e05252,stroke-width:3px
```

</details>

**How HydroGrid uses it**

- **Used for:** generating identical synthetic incident and unit inputs every time a simulation is run with the same seed and scenario settings.
- **How it works:** Java `SplittableRandom(seed)` supplies split streams for incident and fleet generation; the policy replays consume the same generated incident list, unit list and precomputed route table.
- **Result:** repeatable FIFO-versus-HydroGrid experiments whose differences come from scheduling/matching policies, not different random scenarios.
- **Boundary:** a seed ensures reproducibility, not real-world predictive validity.
- **Code:** [`DispatchSimulation.run` / `incidents` / `units`](backend/src/main/java/com/hydrogrid/engine/DispatchSimulation.java).

---

### Two distinct routing engines

- **Flood-aware rescue routing:** Java Dijkstra minimizes estimated travel minutes (distance in km × 60 / speed in km/h) on a bounded synthetic exercise graph. Blocked edges are excluded and disconnected destinations are reported as unreachable.
- **Bengaluru street routing:** TypeScript Dijkstra minimizes road distance on a bounded OpenStreetMap-derived directed graph. A Trie tracks active prohibited-turn prefixes, and a custom min-heap manages candidates. The search state includes both the vertex and active restriction prefixes, rather than the vertex alone.

### Explainable allocation and reproducible evaluation

- **Resource-fit ranking:** Estimated travel minutes + 0.35 × spare capacity + specialist-equipment penalties. Equipment, capacity and route feasibility are checked before ranking; the coordinator retains final dispatch authority.
- **Priority-aware dispatch:** Severity bands and bounded urgency contributions produce inspectable scores, with deterministic tie-breaking.
- **Paired policy evaluation:** The same seeded scenario is replayed under FIFO and HydroGrid policies, supporting up to 250 incidents and 40 units over a 120-minute horizon. Metrics include critical coverage, response time, utilization and served/unserved incidents.
- **Engineering boundaries:** Greedy allocation does not guarantee a globally optimal fleet assignment. Exercise closures and rescue outcomes are synthetic; the separate sourced street graph does not establish real-world road safety or rescue effectiveness.

[Engineering details](docs/engineering.md) · [Backend architecture](docs/architecture/backend.md) · [Benchmark methodology and results](docs/benchmarks.md)

<p align="center"><img src="docs/assets/readme-v3/sec-12.svg" width="100%" alt="Section 12 of 22 — System architecture"></p>

## System architecture

![system architecture — illustrated execution trace](docs/assets/readme-v3/visual-system-architecture.svg)

[Original animation](docs/assets/readme-gifs/system-architecture.gif)

<details>
<summary>Detailed system architecture — complete technical diagram</summary>

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#e05252","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#b77777","signalColor":"#e05252","signalTextColor":"#e05252","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart TB
    Users["Citizens · coordinators · responders · shelter operators"]
    subgraph Browser["Presentation and offline storage"]
        direction LR
        Web["React · TanStack Query · Leaflet"]
        Worker["Workbox app shell"]
        Outbox["Dexie · IndexedDB outbox"]
        Worker --> Web
        Web <--> Outbox
    end
    subgraph Hosting["Production network"]
        direction TB
        Vercel["Vercel HTTPS · static site and /api rewrite"]
        subgraph Render["Render · Spring Boot and combined fallback"]
            direction LR
            Api["REST and STOMP"]
            Gate["Security · role and workspace checks"]
            Core["Operations · audit · deterministic engines"]
            Api --> Gate --> Core
        end
        Vercel <-->|"Proxied REST"| Api
    end
    Users --> Web
    Web <-->|"HTTPS and secure account cookie"| Vercel
    Web <-->|"Direct WSS · scoped updates after commit"| Api
    Core <-->|"JDBC · transactions and spatial queries"| Sql["Neon · PostgreSQL and PostGIS"]
    Web -.->|"Modeled weather"| Weather["Open-Meteo"]
    Core -.->|"Official notices and gated road events"| Feeds["NDMA SACHET · IUDX"]
    Git["GitHub release branches"] -->|"Vercel production branch"| Vercel
    Git -->|"Render tracks main"| Render
    Git -->|"Runs checks"| CI["GitHub Actions"]
    classDef blue fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef cyan fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef teal fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef green fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef red fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef violet fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    class Users,Web cyan
    class Browser,Hosting,Vercel,Render violet
    class Worker,Gate,Weather,Feeds red
    class Outbox,Sql blue
    class Api,Core teal
    class Git,CI green
    linkStyle default stroke:#e05252,stroke-width:3px
```


</details>

- **Explainable ranking and routing.** Severity, incident factors, and waiting time produce a visible score. The engine filters by capacity, equipment, and reachability. PostGIS identifies exercise closures before the routing engine searches available roads.
- **Durable client retries.** IndexedDB outboxes keep synthetic SOS and mission actions on the device. The server reconciles client-generated IDs against scoped receipts.
- **Coordinated state changes.** Database locks and constraints protect assignments and shelter capacity. A transactional PostgreSQL outbox records updates with state changes; each instance relays committed invalidations to scoped STOMP subscribers. Reconnect refreshes authoritative REST state.

| Layer | Stack | Role |
| --- | --- | --- |
| Browser | React 19, TypeScript, Vite 7, Tailwind 4, Leaflet, Recharts, TanStack Query | Typed and responsive operational views |
| Offline and updates | Dexie, IndexedDB, Workbox, STOMP | Durable pending actions, cached shell, and event-driven refresh |
| Service and data | Java 21, Spring Boot, Spring Security, Spring Data JPA and JDBC, PostgreSQL 16, PostGIS, Flyway | Authorization, transactions, geographic queries, and repeatable migrations |
| Validation and release | Maven, Testcontainers, Playwright, Docker Compose, GitHub Actions, Vercel, Render, Neon | Reproducible tests and single-image delivery |

[Detailed C4 views](docs/architecture/README.md) · [ER and security views](docs/architecture/data-security.md) · [Deployment and CI architecture](docs/architecture/deployment.md) · [Operational sequences](docs/workflows/README.md) · [Stack and engineering trade-offs](docs/engineering.md)

<p align="center"><img src="docs/assets/readme-v3/sec-13.svg" width="100%" alt="Section 13 of 22 — Optional Kafka and Redis infrastructure"></p>

## Optional Kafka and Redis infrastructure

<p align="center"><img src="docs/assets/readme-v3/note-streaming.svg" width="100%" alt="Note"></p>

### Optional streaming architecture — event and cache paths

![Optional Kafka and STOMP event paths — conceptual execution trace](docs/assets/readme-v3/visual-streaming-architecture.svg)

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#e05252","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#b77777","signalColor":"#e05252","signalTextColor":"#e05252","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart LR
    UI["React / PWA"] --> API["Spring Boot REST"]
    API --> DB[("PostgreSQL / PostGIS")]
    DB --> OUT["Committed outbox"]
    OUT --> STOMP["Scoped STOMP"]
    STOMP --> UI
    OUT --> RELAY["Optional Kafka relay"]
    RELAY --> K["Kafka topic"]
    K --> AUDIT["Idempotent audit consumer"]
    AUDIT --> DB
    K -.-> DLT["Retry / dead-letter topic"]
    API --> CACHE[("Optional Redis public cache")]
    API -.-> FEED["Public traffic provider"]
    classDef blue fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef cyan fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef teal fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef green fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef red fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef amber fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    class UI,STOMP cyan
    class API,RELAY teal
    class DB,OUT blue
    class AUDIT green
    class CACHE,DLT red
    class K,FEED amber
    linkStyle default stroke:#e05252,stroke-width:3px
```



The opt-in streaming overlay adds an at-least-once Kafka outbox relay, idempotent audit receipts, retry/dead-letter handling, and Redis caching of public Bengaluru traffic snapshots. PostgreSQL remains authoritative and existing scoped STOMP delivery is independent. See [streaming setup, limitations and measured CI results](docs/streaming.md). The local single-broker overlay is not a production HA deployment.

### Streaming internals — step by step

- A scoped application transaction writes the business state and a realtime outbox event together.
- The optional Kafka relay reads committed pending rows with affected-row locking and skip-locked selection.
- It submits up to 100 events per batch, keyed by session ID, with a default 250 ms polling delay.
- Only acknowledged sends receive a publication timestamp; uncertain sends remain eligible for replay.
- The audit consumer validates the event and inserts a unique event receipt. Repeated IDs do not create duplicate receipts.
- Failed consumption is retried before dead-letter publication. Topic access and retention must be restricted in production.
- Existing scoped PostgreSQL/STOMP delivery remains independent; Kafka is not the dispatch engine or a replacement for authoritative state.

### Redis cache — step by step

- The public Bengaluru traffic feed checks its local snapshot and optional shared Redis cache.
- A fresh successful public snapshot can be reused across instances for up to five minutes.
- On cache miss or cache failure, the application can fall back to the provider and local cache behavior.
- Private SOS, GPS and credentials are not cached by this integration.
- Account rate limiting remains PostgreSQL-backed.
- Redis connectivity and API availability during outages were tested; actual provider fallback and cache speed have not been independently measured.

### Run optional streaming locally

```sh
docker compose -f compose.yaml -f compose.streaming.yaml up -d --build --wait
```

- Kafka and Redis are disabled by default without the overlay.
- The overlay is a local single-broker setup, not production high availability.
- See [streaming documentation](docs/streaming.md) for replica configuration, benchmark reproduction and limitations.
- Do not expose the local broker or cache publicly.

<p align="center"><img src="docs/assets/readme-v3/sec-14.svg" width="100%" alt="Section 14 of 22 — Observed streaming benchmark"></p>

## Observed streaming benchmark (2026-12-04)

[CI run 47291219432](https://github.com/Manu577228/HydroGrid/actions/runs/47291219432), revision `a13c6f8506f23d09b3f23409a213bc0df3d0c078`: all three jobs passed. The 200-event synthetic burst delivered 200 receipts in 11.52 seconds (17.37 events/s observed drain throughput); mean receipt latency 5.57 s, p95 10.27 s. Sequential health probes (200 per mode) measured mean/p95 3.073/3.678 ms disabled and 3.671/4.311 ms enabled. This is a single CI runner observation, not a production capacity or dispatch latency claim. Redis cache speed was not measured. The relay's batch size and polling delay limit burst drain rate; the existing scoped PostgreSQL/STOMP path remains independent.

### Optimized streaming benchmark (2026-12-04)

[Verified CI run 47291816563](https://github.com/Manu577228/HydroGrid/actions/runs/47291816563), revision `c5f9b2b3df0a074e3ff9e1c6b20d3ac3073a5210`: all three jobs passed.

| Synthetic burst metric | Baseline | Tuned relay |
|---|---:|---:|
| Receipts | 200/200 | 200/200 |
| Observed drain throughput | 17.37 events/s | 81.71 events/s |
| Mean receipt latency | 5.57 s | 1.12 s |
| P95 receipt latency | 10.27 s | 1.73 s |
| Observed drain time | 11.52 s | 2.45 s |

Observed throughput increased 4.70x and P95 receipt latency decreased 83.1%. Tuned health probes measured mean/p95 2.913/3.410 ms disabled and 2.999/3.461 ms enabled (200 requests per mode). Separate CI runs, synthetic bursts and sequential probes limit causal and production-capacity conclusions. Redis cache acceleration remains unmeasured.

<p align="center"><img src="docs/assets/readme-v3/sec-15.svg" width="100%" alt="Section 15 of 22 — Scientific benchmark"></p>

## Scientific benchmark

### Historical 2.0 simulation and policy comparison

![paired benchmark — illustrated execution trace](docs/assets/readme-v3/visual-paired-benchmark.svg)

[Original animation](docs/assets/readme-gifs/paired-benchmark.gif)

<details>
<summary>Detailed comparison workflow</summary>

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#e05252","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#b77777","signalColor":"#e05252","signalTextColor":"#e05252","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart LR
    A["Seed + workload configuration"] --> B["Generate one scenario"]
    B --> F["FIFO queue and nearest eligible unit"]
    B --> H["HydroGrid triage and unit-fit ranking"]
    F --> C["Compare matched replays with a 120-minute horizon"]
    H --> C
    C --> D["Critical coverage · served totals · latency · utilization"]
    classDef blue fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef cyan fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef teal fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef green fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef red fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef violet fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    class A cyan
    class B teal
    class F,C violet
    class H green
    class D blue
    linkStyle default stroke:#e05252,stroke-width:3px
```


</details>

Three workloads and three seeds gave **nine paired runs**, each with a 120-minute simulation horizon. The policies share the same incident stream, offline delays, hazards, units, and eligibility constraints.

| Pooled result across nine runs | FIFO | HydroGrid |
| --- | ---: | ---: |
| Critical reports reached by horizon | 92 / 141 | 135 / 141 |
| Reports reached / unserved | 670 / 260 | 659 / 271 |
| Median simulated response for reached reports | 24 min | 18 min |
| p95 simulated response for reached reports | 80 min | 86 min |

HydroGrid reached 43 more critical reports and 11 fewer reports overall. The mean and median fell, while the p95 increased. These are synthetic replay outcomes measured among reports reached by the cutoff. [All per-seed results, chart, and reproduction](docs/benchmarks.md) · [Machine-readable study](docs/data/dispatch-study.json)

### 3.0 paired fleet advisory study

| Policy | Critical served | Total served | Unserved |
| --- | ---: | ---: | ---: |
| FIFO | 92/141 | 670/930 | 260 |
| HydroGrid 2.0 | 135/141 | 659/930 | 271 |
| Initial 3.0 multi-unit | 138/141 | 648/930 | 282 |
| Experimental 3.0 beam advisory | 138/141 | 654/930 | 276 |

The beam advisory serves six more reports than the initial multi-unit policy in these nine synthetic replays, without increasing critical coverage. It is a bounded heuristic, not a globally optimal or automatically executed dispatch policy. [Full results and trade-offs](docs/3.0-release-evidence.md)

<p align="center"><img src="docs/assets/readme-v3/sec-16.svg" width="100%" alt="Section 16 of 22 — Security, privacy, and test evidence"></p>

## Security, privacy, and test evidence

Citizen accounts, exercise roles, and private field and agency access use separate authorization. The exercise has a browser-held ownership proof. Real GPS sharing is opt-in and restricted to the private field test. Local security and browser tests cover session revocation, isolation, cross-workspace events, offline replay, and competing writes. [Security review](docs/security.md) · [Independent findings](docs/evidence/REVIEW_FINDINGS.md)

The historical 2.0 split release passed **25 backend tests**, **17 local browser/API checks**, and **15 hosted Vercel Playwright checks**. The final sanity rerun passed **14 public Playwright checks** after an initial SOS delivery timeout and three successful focused retries. Two private write workflows passed against isolated fixtures. The Vercel frontend also passed **120** automated accessibility and layout scans. [Verification details](docs/testing.md) · [GitHub Actions on the deployment branch](https://github.com/Manu577228/HydroGrid/actions/workflows/ci.yml?query=branch%3Asubmission-final-audit)

The integrated 3.0 code at `4f5e1d6` passed [CI #332](https://github.com/Manu577228/HydroGrid/actions/runs/47225483839): **54 backend tests and 28 browser/API checks**. The [final audit](https://github.com/Manu577228/HydroGrid/actions/runs/47225519517) recorded **160 accessibility scans with zero detected issues**, zero frontend runtime and Playwright dependency advisories, and three Java packages with remaining advisory matches. The full frontend dependency tree retains six findings, including one critical. Scanner completion does not establish vulnerability-free software or full WCAG compliance. HydroGrid 3.0 is live at the [production application](https://hydrogrid-response.vercel.app/), with working operation confirmed by the developer on 10 December 2026. The exact hosted commit has not been independently matched to the CI revision above.

### Security assessment — methodology and coverage (10 December 2026)

A read-only, AI-assisted manual source-code review was performed using **OpenAI ChatGPT (GPT-6.2)** and the authenticated **GitHub connector** to retrieve the repository inventory and selected security-sensitive files at [revision `21e0355`](https://github.com/Manu577228/HydroGrid/tree/21e03555718ef52a371824644d64e3e968e141fb). The review covered authentication, JWT handling, authorization entry points, WebSocket isolation, browser token storage, deployment defaults and CI/CD configuration. It was a reporting-only assessment, not a penetration test or automated SAST scan.

| Tool / method | Purpose | Evidence / status |
| --- | --- | --- |
| ChatGPT + GitHub connector | Manual static review of selected source and configuration files | Performed on 10 December 2026 |
| `npm audit` | Frontend and end-to-end dependency advisories | Historical [release audit](https://github.com/Manu577228/HydroGrid/actions/runs/47225519517) |
| Maven `dependency:list` + [OSV API](https://osv.dev/) | Resolved Java runtime dependency advisory matching | Historical [release audit workflow](.github/workflows/release-audit.yml) |
| Maven verification + Playwright | Backend and browser/API regression checks | Historical [CI evidence](https://github.com/Manu577228/HydroGrid/actions/runs/47225483839) |
| [CodeQL](https://github.com/github/codeql), [Semgrep CE](https://github.com/semgrep/semgrep) | Automated static security analysis | Recommended; not executed in this review |
| [Trivy](https://github.com/aquasecurity/trivy), [Gitleaks](https://github.com/gitleaks/gitleaks), [OSV-Scanner](https://github.com/google/osv-scanner) | Dependencies, configuration and secret scanning | Recommended; not executed in this review |
| [OWASP ZAP](https://www.zaproxy.org/) | Dynamic web application security testing | Recommended for authorized isolated environments; not executed |

**Preliminary manual review results:** 7 observations (4 medium, 3 low; no critical or high findings established in the reviewed code). These are provisional security and hardening observations, not validated CVSS scores or confirmed exploits. Detailed findings are retained privately for maintainer review. This result is separate from, and does not supersede, the historical dependency advisories documented above, including the critical advisory in the full frontend dependency tree.

**Limitations:** Full repository-wide data-flow analysis, fresh dependency advisory scanning, Git-history secret scanning, fuzzing and dynamic exploitation testing were not performed. No application code, configuration or dependencies were changed during the assessment. No certification or guarantee of security is implied. See [security documentation](docs/security.md) and [testing evidence](docs/testing.md) for existing controls and residual risks.

<p align="center"><img src="docs/assets/readme-v3/sec-17.svg" width="100%" alt="Section 17 of 22 — Run the demo"></p>

## Run the demo

```sh
git clone --branch main --single-branch https://github.com/Manu577228/HydroGrid.git
cd HydroGrid
docker compose up --build -d --wait
curl --fail http://127.0.0.1:8080/api/health
```

Open [localhost:8080](http://127.0.0.1:8080/). Use another loopback port with `HYDROGRID_PORT` and stop with `docker compose down`. Docker Compose brings up a local PostGIS database and Flyway applies migrations during startup. [Fresh setup, test commands, and troubleshooting](docs/setup.md)

| Interface | Example entry points |
| --- | --- |
| Public | `GET /api/health`, `GET /api/live/alerts` |
| Browser-owned practice | `POST /api/auth/demo`, `POST /api/incidents`, `GET /api/dashboard`, `GET /api/fleet/advisory` (coordinator), `POST /api/simulation` |
| Account and field | Scoped account, field, and operations endpoints with separate credentials |
| Realtime | `/ws` with an authorized STOMP connection and subscription |

[API reference and synthetic examples](docs/api.md) · [Vercel, Render, Neon, and rollback](docs/deployment.md) · [Direct backend health](https://hydrogrid-demo-7v9f.onrender.com/api/health) · [3.0 release evidence](docs/3.0-release-evidence.md) · [Historical 2.0 release notes](docs/release-2.0.md)

<p align="center"><img src="docs/assets/readme-v3/sec-18.svg" width="100%" alt="Section 18 of 22 — Complete Software Development Lifecycle — Built with Codex"></p>

## Complete Software Development Lifecycle — Built with Codex

![development lifecycle — illustrated execution trace](docs/assets/readme-v3/visual-development-lifecycle.svg)

[Original animation](docs/assets/readme-gifs/development-lifecycle.gif)

<details>
<summary>Static development lifecycle</summary>

```mermaid
%%{init: {"theme":"base","themeVariables":{"darkMode":false,"background":"#ffffff","mainBkg":"#ffffff","primaryColor":"#ffffff","primaryTextColor":"#111111","primaryBorderColor":"#111111","secondaryColor":"#eeeeee","tertiaryColor":"#f5f5f5","lineColor":"#e05252","textColor":"#111111","fontFamily":"Arial, Helvetica, sans-serif","fontSize":"16px","clusterBkg":"#f5f5f5","clusterBorder":"#333333","edgeLabelBackground":"#ffffff","actorBkg":"#ffffff","actorBorder":"#111111","actorTextColor":"#111111","actorLineColor":"#b77777","signalColor":"#e05252","signalTextColor":"#e05252","labelBoxBkgColor":"#ffffff","labelBoxBorderColor":"#111111","labelTextColor":"#111111","noteBkgColor":"#eeeeee","noteBorderColor":"#333333","noteTextColor":"#111111","activationBkgColor":"#eeeeee","activationBorderColor":"#111111","sequenceNumberColor":"#ffffff","attributeBackgroundColorOdd":"#ffffff","attributeBackgroundColorEven":"#eeeeee"}}}%%
flowchart LR
    U["Understand"] --> P["Plan"] --> B["Build"] --> T["Test"]
    T --> R["Review"] --> D["Document"] --> S["Ship"] --> A["Automate"]
    A -.->|"Evidence and feedback inform the next iteration"| U
    classDef blue fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef cyan fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef teal fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef green fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef red fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    classDef violet fill:#f5f5f5,stroke:#111111,color:#111111,stroke-width:2px
    class U,A cyan
    class P,B teal
    class T,R violet
    class D blue
    class S green
    linkStyle default stroke:#e05252,stroke-width:3px
```


</details>

| Stage | What changed | Codex contribution | Verified outcome |
| --- | --- | --- | --- |
| [Understand](docs/evidence/lifecycle/01-understand.md) | Scoped the flood-response bottlenecks and public exercise boundaries. | Read the briefs, traced stakeholder needs, and checked the actual data sources. | A guest exercise, sourced Bengaluru view, and separately gated field access. |
| [Plan](docs/evidence/lifecycle/02-plan.md) | Defined the owned workspace, offline client, spatial service and shared release. | Mapped repository contracts, risks and acceptance checks. | Versioned API, schema, testing and deployment design with traceable decisions. |
| [Build](docs/evidence/lifecycle/03-build.md) | Implemented SOS, routing, dispatch, missions, shelters, analytics and replay. | Delegated independent frontend, backend and engine implementation. | Reviewable changes in source, five additive migrations, and working deployments. |
| [Test](docs/evidence/lifecycle/04-test.md) | Verified isolation, outage recovery, dispatch contention and browser flows. | Ran Maven, Testcontainers, Playwright and axe against the appropriate environments. | 25 Java tests and 17 local Playwright checks passed in the split-release verification. |
| [Review](docs/evidence/lifecycle/05-review.md) | Investigated races, authorization boundaries, accessibility and package advisories. | Reviewed source, read CI logs, and repeated named regressions. | Corrections and scope limits recorded with source, commits, and tests. |
| [Document](docs/evidence/lifecycle/06-document.md) | Built this guide, architecture views, workflow diagrams, and submission evidence. | Cross-checked diagrams and links against implementation and release evidence. | A judge can trace a product claim to its source and reproduction instructions. |
| [Ship](docs/evidence/lifecycle/07-ship.md) | Connected Vercel to the Render API and Neon-backed state, retaining the combined app. | Verified exact provider revisions, public health, WebSockets and auth. | The Vercel app, Render API and fallback are publicly reachable. |
| [Automate](docs/evidence/lifecycle/08-automate.md) | Connected pushes and PRs to verification and the approved branch to deployment. | Configured CI and verified migration, event and retry behavior. | Git-triggered Vercel deploy and successful backend and image-release jobs. |

<p align="center"><img src="docs/assets/readme-v3/sec-19.svg" width="100%" alt="Section 19 of 22 — Built with Codex — Competition Evidence"></p>

## Built with Codex — Competition Evidence

**The 1-Month Build Challenge — Build with Codex.** The Evidence Pack records the request, engineering decisions, implementation, and verification for **Understand → Plan → Build → Test → Review → Document → Ship → Automate**. It distinguishes terminal and browser work, parallel Codex agents, repository instructions, Neon skills and MCP configuration, and external delivery services. Local session metadata shows `gpt-6.2-sol` with `ultra` for the recorded root turns and inherited subagent settings. It documents the absence of measured model switching or comparative reasoning runs. [Evidence Pack](docs/evidence/CODEX_EVIDENCE_PACK.md) · [Capability matrix](docs/evidence/CAPABILITY_MATRIX.md) · [Model decision log](docs/evidence/MODEL_DECISION_LOG.md)

| Judging criterion | Evidence |
| --- | --- |
| Lifecycle Coverage and Depth · 30 | [Eight stages and their artifacts](docs/evidence/CODEX_EVIDENCE_PACK.md) |
| Codex Capability Use and Fit · 25 | [Recorded usage and oversight](docs/evidence/CAPABILITY_MATRIX.md) · [Persistent AGENTS.md](AGENTS.md) |
| Model and Reasoning Discipline · 20 | [Verified settings and limitations](docs/evidence/MODEL_DECISION_LOG.md) |
| Working Result and Engineering Craft · 15 | [Test report](docs/testing.md) · [Release PR](https://github.com/Manu577228/HydroGrid/pull/1) · [Regression PR](https://github.com/Manu577228/HydroGrid/pull/2) · [Workflow](.github/workflows/ci.yml) |
| Problem Worth Solving and Originality · 10 | [Judge walkthrough](docs/demo.md) · [Paired dispatch study](docs/benchmarks.md) |

[Full traceability matrix](docs/evidence/TRACEABILITY_MATRIX.md) · [Submission branch history](https://github.com/Manu577228/HydroGrid/commits/submission-final-audit/) · [Submission checklist](docs/submission-checklist.md)

<p align="center"><img src="docs/assets/readme-v3/sec-20.svg" width="100%" alt="Section 20 of 22 — Repository map"></p>

## Repository map

| Path | Contents |
| --- | --- |
| [frontend](frontend/) | React routes, maps, IndexedDB, application styling |
| [backend](backend/) | API, authorization, spatial engine, migrations and integration tests |
| [e2e](e2e/) and [deploy](deploy/) | Browser and API regression suites, benchmark runner and startup |
| [Documentation index](docs/README.md) and [Evidence Pack](docs/evidence/CODEX_EVIDENCE_PACK.md) | Engineering, setup, data sources, verification and judging evidence |

<p align="center"><img src="docs/assets/readme-v3/sec-21.svg" width="100%" alt="Section 21 of 22 — Limitations and responsible use"></p>

## Limitations and responsible use

<p align="center"><img src="docs/assets/readme-v3/note-safety.svg" width="100%" alt="Note"></p>

- HydroGrid is a practice tool. Use official emergency services for actual incidents. Dispatch, flood depth, closure polygons, and the exercise shelter register are synthetic.
- The sourced map covers a bounded part of central Bengaluru. Modeled weather and published bulletins have independent update cadences. The authenticated traffic source can return no recent reports. Use the issuing authorities for live safety decisions.
- Citizen accounts lack email verification and password recovery. Private operator enrollment requires local administrator configuration. Free hosting can sleep. The benchmark and isolated load checks establish prototype behavior.
- Production extension would require authorized event feeds and operators, verified identity recovery and retention policies, and field validation with an agency. [Security and residual risks](docs/security.md) · [Data attribution and roadmap](docs/attribution.md)

<p align="center"><img src="docs/assets/readme-v3/sec-22.svg" width="100%" alt="Section 22 of 22 — Copyright and credits"></p>

## Copyright and credits

**© 2026 Manu Bharadwaj.** HydroGrid’s original code, documentation, and project assets are available under the [MIT License](LICENSE). You can use, modify, and share them, including commercially, while keeping the copyright and license notices. The creator portrait has separate display permission. [Copyright and asset notices](COPYRIGHT.md)

OpenStreetMap contributors supply the bounded street extract under ODbL. Open-Meteo, NDMA SACHET, and Bengaluru Traffic Police via IUDX retain their respective terms. The landing artwork is an illustration. [Source attribution and acknowledgments](docs/attribution.md)

[Live HydroGrid](https://hydrogrid-response.vercel.app/) · [Render fallback](https://hydrogrid-demo-7v9f.onrender.com/) · [Public repository](https://github.com/Manu577228/HydroGrid) · [Codex Evidence Pack](docs/evidence/CODEX_EVIDENCE_PACK.md) · [Final checklist](docs/submission-checklist.md)

---

<p align="center"><img src="docs/assets/readme-v3/signature.svg" width="520" alt="Signature of Manu Bharadwaj"></p>

<p align="center"><i>Thank you · ಧನ್ಯವಾದಗಳು · धन्यवाद · ధన్యవాదాలు · நன்றி · നന്ദി</i></p>

<p align="center"><a href="https://github.com/Manu577228?tab=repositories"><b>Explore my other engineering projects and algorithm repositories</b></a></p>

