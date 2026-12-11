# ARIA — HydroGrid voice guide

[Open ARIA](https://hydrogrid-voice-guide.vercel.app/) · [Original product](https://hydrogrid-response.vercel.app/)

ARIA is an independent, read-only documentation companion with 24 curated answers, 124 selected public documentation passages and seven spoken chapters. Default browser speech prefers Google Indian English Female, then Google US English and system voices. Adjustable 0.92× pace, preview, voice selection, opt-in microphone and continuous turn-taking. No visitor API key or paid speech integration. Optional Heart mode downloads a model; browser availability and latency vary. The guide is deterministic retrieval, not an unrestricted LLM. No live dispatch, shelter writes, or private data access. HydroGrid is a synthetic exercise, not emergency services; for an actual emergency in India call 112.

Run from repo root: `python3 -m http.server 8000`, then open `http://localhost:8000/ambassador/`. Original application and existing Agentic Desk remain separate and unchanged.

Verification: 12 retrieval regressions passed, including greeting, overview, beam search, offline SOS and emergency boundary. JavaScript syntax and DOM IDs checked; actual browser rendering, microphone and audible playback remain unverified.
