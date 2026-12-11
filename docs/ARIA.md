# ARIA — HydroGrid Research & Intelligence Ambassador

ARIA is an optional, read-only documentation guide. It does not alter the rescue application or the Open Agentic Web protocol. The source-linked guide and Anvi voice agent are configured. A 64-second successful conversation is recorded by ElevenLabs. Public calls use the owner's allowance.

## Explore

- [Talk to ARIA directly](https://elevenlabs.io/app/talk-to?agent_id=agent_4501m9hxw3taf9qsa94pw397p1kw) — ElevenLabs-hosted voice conversation.
- [Open ARIA on the Agentic Desk](https://hydrogrid-agentic-desk.vercel.app/aria/) — Vercel reported the ARIA implementation commit ready in production on December 11, 2026; live browser interaction has not yet been independently checked.
- [Guide source](../agentic-web/aria/index.html) — interactive static guide, served through the Agentic Desk build.
- [Complete original documentation](https://github.com/Manu577228/HydroGrid/blob/01d58fc5b84eb51305862153c1e616dbd0f9dc46/README.md) — pinned snapshot of all 1,572 lines.
- [Curated question answers](../agentic-web/aria/knowledge.mjs) — source-linked content covering twelve algorithms, beam search, architecture, benchmarks, offline reliability and setup.
- [Voice agent configuration](aria/agent-config.json) · [System prompt](aria/prompt.md).

To run locally, from the repository root use `python3 -m http.server 8000 --directory agentic-web`, then open `http://localhost:8000/aria/`. The existing Agentic Desk production build copies this directory into `dist/aria/`; verify the deployed revision before publishing a live URL. The text guide runs without a model or API key. Search selects a curated topic rather than generating a new answer.

## Voice configuration

Anvi is configured with the exact voice ID in the agent configuration; RAG uses three pinned public documents, with a 180-second maximum session and file uploads disabled. Public calls are processed by ElevenLabs. The hosted guide loads the voice widget only after an explicit click. The owner should set a daily call cap and concurrency limit, disable bursting if appropriate, and review recording and retention settings in the ElevenLabs dashboard. Those account controls were not changed by this commit. Never enter credentials or personal data.

## Three experiences

- Interactive voice: configured; direct conversation and embedded widget entry points.
- Video presenter: the existing HydroGrid product walkthrough is available in the main README; no new HeyGen presenter has been generated.
- Narrated chapters: curated text chapters are ready for approved Anvi narration; no substitute audio has been generated.

## Scope

Synthetic exercise only. No dispatch, reservations, private workspace access or claims of actual lives saved. For actual emergencies in India call [112](https://112.gov.in/). Use the original documents for full technical evidence. This guide is supplementary and is not a verified Codex CLI session or a new competition submission.
