# HydroGrid Open Agentic Desk

Separate Cognizant competition candidate, added 10 December 2026. Original GFG application, backend, database, deployment and evidence remain unchanged. This is a ChatGPT-assisted integration, not a newly verified Codex CLI session. No eligibility or deployment claim is made before acceptance.

## Run and publish

Node 22+, Bash and network access: `npm test`, `npm run build`. The build downloads the official Cognizant runtime and validator pinned to [349b090563e414c23acffd620d690e30dfa60952](https://github.com/cognizant-ai-labs/agentic-web/commit/349b090563e414c23acffd620d690e30dfa60952), preserves upstream licenses, generates network/discovery/bridge artifacts and reruns the official validator in check mode. Publish dist using a **separate Vercel project** with root directory agentic-web; vercel.json proxies only the two existing anonymous GET endpoints. Do not change the original Vercel project. Local static serving alone does not implement those proxies.

## Capability inventory

- Public health: existing DemoController GET /api/health; returns readiness and synthetic flag.
- Public graph: existing OperationsController GET /api/graph; anonymous exercise graph, projected to node labels, road IDs, endpoints, distance, speed and closure IDs.
- Route comparison: browser-only Dijkstra on one public graph snapshot, distance/speed baseline versus closures; not the existing Java dispatch engine, actual navigation or real rescue advice.
- Benchmark: historical 930 synthetic reports, 141 critical reports across nine scenarios, with tradeoffs; see original docs/3.0-release-evidence.md.
- No writes, authenticated workspace reads, GPS, dispatch, reservations, or private incident data. User-provided LLM provider credentials remain handled by upstream runtime. Public data can be sent to the selected provider. Bridge calls remain restricted to same origin; the outbound declarative peer does not use the action bridge. The peer-review branch adds an outbound, consent-gated declarative peer; live browser acceptance is pending. Cross-origin site actions remain disabled.

## Acceptance gates

CI unit tests and official validator must pass; deploy a separate HTTPS site; confirm the public JSON and runtime load, graph proxy and browser route results work, a real BYOK chat invokes tools, and private or operational requests are refused. Check published network with official tooling and record browser evidence. Review challenge rules for the start-period specification, open-source licensing and cross-event eligibility. Record a separate Cognizant demo and update that submission only after verification. No claim of independent conformance yet.

## Cross-origin evidence-review candidate

The front agent can ask a separate data-only exercise reviewer hosted at an immutable GitHub raw commit, using the pinned reference runtime's peer-network protocol. The closed peer policy allows only the peer hosting origin, and the network references exactly one pinned URL. The peer has no site actions, downstream tools or private-context fields. Only a brief public synthetic summary should be shared, after visitor consent. The caller's selected model and execution limits remain in force. The reviewer is advisory, not an independent source of factual validation.

Try: "Read the public dispatch benchmark and ask the exercise review peer to identify unsupported claims in a short synthetic summary." Approve the named external peer only if desired; also test denial and confirm no peer review is reported. Inspect the developer log for the peer invocation and result. Do not share secrets or private data. Build now invokes the pinned official check_partner script against the public peer files and checks CORS for the Agentic Desk origin. Automated policy tests cover the immutable URL and read-only boundary. Live browser consent, denial and real model invocation remain acceptance gates; no claim of successful production interoperability until those are recorded. BYOK remains required; no publisher-funded inference or new paid service is introduced.
