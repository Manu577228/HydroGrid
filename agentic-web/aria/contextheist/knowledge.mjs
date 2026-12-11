export const topics = [
  {
    "id": "overview",
    "title": "What is ContextHeist?",
    "tag": "PRODUCT",
    "keywords": "overview introduction project problem what contextheist innovation workflow handover",
    "answer": "ContextHeist turns incomplete workplace handovers into an investigation. Define explicit required answers, check what the source supports, ask AI to identify ambiguities, obtain confirmed clarifications, retest the same contract, and save the result. AI proposes questions; humans confirm missing information; evidence determines the score.",
    "source": "README.md#why-contextheist",
    "url": "https://github.com/Manu577228/ContextHeist/blob/c91b53705e7fcbff04fc3c2cbfcd797e7b0b499e/README.md#why-contextheist"
  },
  {
    "id": "demo",
    "title": "Friday release: 25% to 100%",
    "tag": "DEMO",
    "keywords": "demo friday release 25 100 recovery result four baseline coverage percent",
    "answer": "The fictional Friday release initially passed one of four requirements, or 25 percent. After human-confirmed repairs, all four passed, a gain of 75 percentage points. The Arena matched four answers and four citations. The later 100 to 100 percent comparison is a stability check with zero regressions, not another recovery.",
    "source": "README.md#what-the-evidence-actually-proves",
    "url": "https://github.com/Manu577228/ContextHeist/blob/c91b53705e7fcbff04fc3c2cbfcd797e7b0b499e/README.md#what-the-evidence-actually-proves"
  },
  {
    "id": "detective",
    "title": "AI Context Detective",
    "tag": "AI",
    "keywords": "ai detective gateway llm findings citations semantic ambiguity author questions",
    "answer": "With explicit consent, a Netlify Function calls Netlify AI Gateway using the configured model, default GPT-4o mini. The recorded Friday run produced four advisory findings, three high priority, and zero matched quotations. Missing information may legitimately have no citation. The author must confirm the actual answer; the model cannot certify operational facts.",
    "source": "README.md#built-on-netlify",
    "url": "https://github.com/Manu577228/ContextHeist/blob/c91b53705e7fcbff04fc3c2cbfcd797e7b0b499e/README.md#built-on-netlify"
  },
  {
    "id": "evidence",
    "title": "Deterministic evidence algorithm",
    "tag": "ALGORITHMS",
    "keywords": "algorithm literal evidence contract phrase matching normalize score formula verification complexity",
    "answer": "Each contract contains one to thirty questions and required evidence phrases. Normalize whitespace and case, scan source lines for the first containing the expected phrase, and report that source line. Coverage is one hundred times matched requirements divided by total valid requirements. Literal matches do not establish relevance or semantic correctness.",
    "source": "public/engine.mjs",
    "url": "https://github.com/Manu577228/ContextHeist/blob/c91b53705e7fcbff04fc3c2cbfcd797e7b0b499e/public/engine.mjs"
  },
  {
    "id": "arena",
    "title": "Blind Challenge Arena",
    "tag": "VERIFICATION",
    "keywords": "blind arena answer citation verify challenge source line automatic manual",
    "answer": "The Arena checks that both the user's answer and a captured source line contain the expected normalized phrase. Citation selection can be automatic or manual. The report distinguishes answer matches, citation matches and fully verified responses. This checks the explicit contract rather than independently certifying competence.",
    "source": "README.md#engineering--verification",
    "url": "https://github.com/Manu577228/ContextHeist/blob/c91b53705e7fcbff04fc3c2cbfcd797e7b0b499e/README.md#engineering--verification"
  },
  {
    "id": "repair",
    "title": "Human-confirmed repair and retest",
    "tag": "VERIFICATION",
    "keywords": "repair studio recovered retained regressed unresolved stability regression retest fixed contract",
    "answer": "Keep the original evidence requirements fixed. Recovered means missing before and matched now; retained means matched both times; regressed means matched before but missing now; unresolved means missing both times. Changing the contract invalidates comparison. The Friday release went from one of four to four of four, then a separate retest remained four of four.",
    "source": "README.md#engineering--verification",
    "url": "https://github.com/Manu577228/ContextHeist/blob/c91b53705e7fcbff04fc3c2cbfcd797e7b0b499e/README.md#engineering--verification"
  },
  {
    "id": "architecture",
    "title": "Netlify architecture",
    "tag": "SYSTEM DESIGN",
    "keywords": "architecture stack netlify functions gateway database frontend javascript backend model",
    "answer": "A native JavaScript browser application runs the deterministic checks and visualizations. With consent, server-side Netlify Functions call AI Gateway for semantic findings and managed PostgreSQL through Netlify Database for persistent investigation snapshots. AI and persistence are separate from the deterministic local engine.",
    "source": "README.md#built-on-netlify",
    "url": "https://github.com/Manu577228/ContextHeist/blob/c91b53705e7fcbff04fc3c2cbfcd797e7b0b499e/README.md#built-on-netlify"
  },
  {
    "id": "vault",
    "title": "Intelligence Vault and privacy",
    "tag": "SYSTEM DESIGN",
    "keywords": "vault storage database postgresql token privacy security save snapshot auth",
    "answer": "Vault saves and restores workspace-scoped snapshots. A browser-generated workspace token is hashed by the server and used in parameterized owner-scoped database queries. It is an access capability, not enterprise identity management. Never send confidential information, secrets, or private tokens to this guide.",
    "source": "README.md#trust-boundaries",
    "url": "https://github.com/Manu577228/ContextHeist/blob/c91b53705e7fcbff04fc3c2cbfcd797e7b0b499e/README.md#trust-boundaries"
  },
  {
    "id": "graph",
    "title": "Evidence graph and spatial visualization",
    "tag": "PRODUCT",
    "keywords": "graph visualization knowledge 3d map evidence intelligence spatial",
    "answer": "The graph visualizes the current evidence contract and the source lines that support its requirements. A selected node reveals its evidence; a spatial view presents the same underlying relationship. It is not an AI prediction of operational risk.",
    "source": "README.md#product-workspace",
    "url": "https://github.com/Manu577228/ContextHeist/blob/c91b53705e7fcbff04fc3c2cbfcd797e7b0b499e/README.md#product-workspace"
  },
  {
    "id": "answers",
    "title": "The four fictional release answers",
    "tag": "DEMO",
    "keywords": "answers pipeline staging url approver morgan lee rollback previous deployment",
    "answer": "The four required phrases are: approved release pipeline; the staging address staging dot example dot com, using HTTPS; Morgan Lee; and restore the previous deployment. These are fictional demonstration answers, not instructions for an actual production release.",
    "source": "README.md#what-the-evidence-actually-proves",
    "url": "https://github.com/Manu577228/ContextHeist/blob/c91b53705e7fcbff04fc3c2cbfcd797e7b0b499e/README.md#what-the-evidence-actually-proves"
  },
  {
    "id": "tests",
    "title": "Engineering evidence and limitations",
    "tag": "EVIDENCE",
    "keywords": "tests ci browser smoke verification limits production deployment credits 57 benchmark",
    "answer": "Application-code CI run 57 passed. Browser smoke covers navigation, imports, graph, motion, the Friday Arena and guided case, with AI and Vault transport mocked. Earlier live checks are separate checkpoints. Production deployment was paused under the team's operational-credit state, so repository and published UI may differ. Neither the fictional demo nor CI proves operational readiness.",
    "source": "README.md#engineering--verification",
    "url": "https://github.com/Manu577228/ContextHeist/blob/c91b53705e7fcbff04fc3c2cbfcd797e7b0b499e/README.md#engineering--verification"
  },
  {
    "id": "phoenix",
    "title": "Project Phoenix example",
    "tag": "EVIDENCE",
    "keywords": "phoenix 12 6 sample benchmark second case",
    "answer": "The separate fictional Phoenix case improved from six of twelve to twelve of twelve literal checks in the December 6 checkpoint, a gain of fifty percentage points. It must not be confused with the Friday release's one of four to four of four result.",
    "source": "docs/PHOENIX.md",
    "url": "https://github.com/Manu577228/ContextHeist/blob/c91b53705e7fcbff04fc3c2cbfcd797e7b0b499e/docs/PHOENIX.md"
  },
  {
    "id": "setup",
    "title": "Run locally",
    "tag": "REPRODUCIBILITY",
    "keywords": "setup installation npm test local run deploy netlify dev",
    "answer": "Clone the repository, run npm ci and npm test. Serve public with a local static server for the deterministic walkthrough. For server functions, link an authorized Netlify project and run netlify dev; configure AI Gateway and Database without committing credentials.",
    "source": "README.md#run-locally",
    "url": "https://github.com/Manu577228/ContextHeist/blob/c91b53705e7fcbff04fc3c2cbfcd797e7b0b499e/README.md#run-locally"
  }
];
