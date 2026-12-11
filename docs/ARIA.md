# ARIA — HydroGrid Research & Intelligence Ambassador

ARIA is an optional, read-only documentation guide. It does not alter the rescue application or the Open Agentic Web protocol. The source-linked text guide is implemented; live ElevenLabs voice provisioning is pending account selection. No public voice conversations or ElevenLabs costs have been enabled by this commit.

## Explore

- [Open ARIA on the Agentic Desk](https://hydrogrid-agentic-desk.vercel.app/aria/) — Vercel reported the ARIA implementation commit ready in production on December 11, 2026; live browser interaction has not yet been independently checked.
- [Guide source](../agentic-web/aria/index.html) — interactive static guide, served through the Agentic Desk build.
- [Complete original documentation](https://github.com/Manu577228/HydroGrid/blob/01d58fc5b84eb51305862153c1e616dbd0f9dc46/README.md) — pinned snapshot of all 1,572 lines.
- [Curated question answers](../agentic-web/aria/knowledge.mjs) — source-linked content covering twelve algorithms, beam search, architecture, benchmarks, offline reliability and setup.
- [Voice agent configuration](aria/agent-config.json) · [System prompt](aria/prompt.md).

To run locally, from the repository root use `python3 -m http.server 8000 --directory agentic-web`, then open `http://localhost:8000/aria/`. The existing Agentic Desk production build copies this directory into `dist/aria/`; verify the deployed revision before publishing a live URL. The text guide runs without a model or API key. Search selects a curated topic rather than generating a new answer.

## Activate Anvi voice

1. Select the intended ElevenLabs billing workspace. Create ARIA with the provided system prompt and greeting; choose Anvi (voice ID recorded in configuration).
2. Attach the full pinned README as text or a URL knowledge document, plus release evidence and the beam planner source. Enable RAG and source attribution; verify retrieval of benchmark and algorithm facts.
3. Limit sessions to 180 seconds, disable file uploads, review recording/retention settings, and verify workspace credit and concurrency controls before public access. Public access must be explicitly enabled by the owner. A per-session cap does not cap aggregate usage.
4. Test technical questions, unknown facts and real-emergency redirection. Only after successful testing and owner approval, set the non-secret public agent ID in `agentic-web/aria/voice-config.mjs`; update the README banner status. Never commit an API key. The official widget loads only when the visitor presses Enable voice guide.
5. Verify the HTTPS deployed page and a real microphone conversation before advertising a live agent. Prefer the official ElevenLabs share link if custom hosting is unnecessary.

## Three experiences

- Interactive voice: prepared integration, not yet provisioned.
- Video presenter: the existing HydroGrid product walkthrough is available in the main README; no new HeyGen presenter has been generated.
- Narrated chapters: curated text chapters are ready for approved Anvi narration; no substitute audio has been generated.

## Scope

Synthetic exercise only. No dispatch, reservations, private workspace access or claims of actual lives saved. For actual emergencies in India call [112](https://112.gov.in/). Use the original documents for full technical evidence. This guide is supplementary and is not a verified Codex CLI session or a new competition submission.
