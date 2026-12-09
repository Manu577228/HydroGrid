# HydroGrid Open Agentic Desk

Separate Cognizant competition candidate, added 10 December 2026. Original GFG application, backend, database, deployment and evidence remain unchanged. This is a ChatGPT-assisted integration, not a newly verified Codex CLI session. No eligibility or deployment claim is made before acceptance.

## Run and publish

Node 22+, Bash and network access: `npm test`, `npm run build`. The build downloads the official Cognizant runtime and validator pinned to [349b090563e414c23acffd620d690e30dfa60952](https://github.com/cognizant-ai-labs/agentic-web/commit/349b090563e414c23acffd620d690e30dfa60952), preserves upstream licenses, generates network/discovery/bridge artifacts and reruns the official validator in check mode. Publish dist using a **separate Vercel project** with root directory agentic-web; vercel.json proxies only the two existing anonymous GET endpoints. Do not change the original Vercel project. Local static serving alone does not implement those proxies.

## Capability inventory

- Public health: existing DemoController GET /api/health; returns readiness and synthetic flag.
- Public graph: existing OperationsController GET /api/graph; anonymous exercise graph, projected to node labels, road IDs, endpoints, distance, speed and closure IDs.
- Route comparison: browser-only Dijkstra on one public graph snapshot, distance/speed baseline versus closures; not the existing Java dispatch engine, actual navigation or real rescue advice.
- Benchmark: historical 930 synthetic reports, 141 critical reports across nine scenarios, with tradeoffs; see original docs/3.0-release-evidence.md.
- No writes, authenticated workspace reads, GPS, dispatch, reservations, or private incident data. User-provided LLM provider credentials remain handled by upstream runtime. Public data can be sent to the selected provider. Bridge calls restricted to same origin pending explicit peer allowlist review. Outbound peer linking and external peer acceptance not implemented.

## Acceptance gates

CI unit tests and official validator must pass; deploy a separate HTTPS site; confirm the public JSON and runtime load, graph proxy and browser route results work, a real BYOK chat invokes tools, and private or operational requests are refused. Check published network with official tooling and record browser evidence. Review challenge rules for the start-period specification, open-source licensing and cross-event eligibility. Record a separate Cognizant demo and update that submission only after verification. No claim of independent conformance yet.
