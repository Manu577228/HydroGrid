// Curated excerpts from the pinned public HydroGrid documentation. No model or live operation.
export const topics = [
  {
    "id": "overview",
    "title": "The 90-second product story",
    "tag": "PRODUCT",
    "keywords": "overview introduction demo what is innovation hydrogrid sos citizen rescue workflow",
    "answer": "HydroGrid is a synthetic disaster-response practice platform. A citizen submits an exercise SOS, even with intermittent connectivity. A coordinator inspects explainable triage, eligible units and routes, then explicitly approves dispatch. Responders record milestones and shelter operators manage admission. The database and audit history reflect committed changes. HydroGrid is not an emergency service.",
    "source": "README.md#experience-hydrogrid-in-90-seconds",
    "url": "https://github.com/Manu577228/HydroGrid/blob/01d58fc5b84eb51305862153c1e616dbd0f9dc46/README.md#experience-hydrogrid-in-90-seconds"
  },
  {
    "id": "architecture",
    "title": "System architecture",
    "tag": "SYSTEM DESIGN",
    "keywords": "architecture stack backend frontend react spring java postgres neon vercel render websocket postgis",
    "answer": "The React and TypeScript client uses Leaflet, TanStack Query, Workbox and Dexie IndexedDB. Vercel serves the frontend and proxies REST to Render-hosted Spring Boot (Java 21); scoped STOMP updates travel over WSS. PostgreSQL/PostGIS on Neon stores transactional operational and geographic state. Database locks, constraints and a transactional outbox protect committed transitions. Kafka and Redis are optional infrastructure.",
    "source": "README.md#system-architecture",
    "url": "https://github.com/Manu577228/HydroGrid/blob/01d58fc5b84eb51305862153c1e616dbd0f9dc46/README.md#system-architecture"
  },
  {
    "id": "algorithms",
    "title": "All twelve documented algorithms",
    "tag": "ALGORITHMS",
    "keywords": "12 twelve algorithms dsa list trie heap dijkstra graph haversine simulation allocation",
    "answer": "1. State-augmented Dijkstra; 2. Trie for prohibited turn sequences; 3. Binary min-heap; 4. Weighted Dijkstra; 5. Greedy constrained resource allocation; 6. All-pairs route precomputation; 7. Line–polygon intersection; 8. Geospatial nearest-neighbor lookup; 9. Haversine formula; 10. Dynamic priority scheduling; 11. Fixed-time-step simulation; 12. Seeded pseudorandom generation. Beam search is an additional experimental 3.0 fleet advisory, not a replacement for these twelve.",
    "source": "README.md#algorithmic-engineering-and-decision-intelligence",
    "url": "https://github.com/Manu577228/HydroGrid/blob/01d58fc5b84eb51305862153c1e616dbd0f9dc46/README.md#algorithmic-engineering-and-decision-intelligence"
  },
  {
    "id": "beam",
    "title": "How beam search works",
    "tag": "ALGORITHMS",
    "keywords": "beam search batch fleet planner lookahead width heuristic critical fastest alternative multi unit",
    "answer": "FleetBatchPlanner preserves the supplied request order. It uses beam width 8 and a lookahead constant of 8 (current request plus up to eight subsequent requests). It expands feasible multi-unit alternatives by excluding individual initially selected units, allowing no extra arrival time for critical incidents and up to two minutes for noncritical incidents, with no increase in allocation count. Rank states by critical coverage, then total coverage, then smaller summed last-arrival time. Retain at most eight states, select the first assignment, remove its units, and repeat. This is a bounded read-only advisory, not a globally optimal solver or a reservation.",
    "source": "backend/src/main/java/com/hydrogrid/engine/FleetBatchPlanner.java",
    "url": "https://github.com/Manu577228/HydroGrid/blob/01d58fc5b84eb51305862153c1e616dbd0f9dc46/backend/src/main/java/com/hydrogrid/engine/FleetBatchPlanner.java"
  },
  {
    "id": "street",
    "title": "Why street routing tracks turn prefixes",
    "tag": "ALGORITHMS",
    "keywords": "street route state augmented dijkstra trie prohibited turns min heap legal route bengaluru",
    "answer": "The TypeScript street router searches states consisting of a junction and active prohibited-turn prefix IDs. A Trie tracks edge sequences; a custom binary min-heap selects the least-distance candidate. A cheaper arrival at a junction may be unusable because a next edge completes a forbidden sequence. In the documented example the legal A→C→D→E route is 800 metres; a shorter arrival at D is rejected when it would complete a prohibited turn. This is distinct from the synthetic flood rescue graph.",
    "source": "README.md#1-state-augmented-dijkstra--bengaluru-street-routing",
    "url": "https://github.com/Manu577228/HydroGrid/blob/01d58fc5b84eb51305862153c1e616dbd0f9dc46/README.md#1-state-augmented-dijkstra--bengaluru-street-routing"
  },
  {
    "id": "flood",
    "title": "Flood-aware routing",
    "tag": "ALGORITHMS",
    "keywords": "weighted dijkstra flood closed blocked roads polygon route travel minutes intersection",
    "answer": "The Java rescue graph minimizes estimated travel minutes using distance in kilometres multiplied by 60 divided by speed in kilometres per hour. Active flood polygons block intersecting roads; Dijkstra excludes those edges. If unreachable it returns an empty path. The README's small illustrative graph changes from a 4-minute route to a 7-minute detour when A–T closes. These are synthetic modeled routes, not safe real-world directions.",
    "source": "README.md#4-weighted-dijkstra--flood-aware-rescue-routing",
    "url": "https://github.com/Manu577228/HydroGrid/blob/01d58fc5b84eb51305862153c1e616dbd0f9dc46/README.md#4-weighted-dijkstra--flood-aware-rescue-routing"
  },
  {
    "id": "allocation",
    "title": "Triage and resource fit",
    "tag": "ALGORITHMS",
    "keywords": "triage urgency priority greedy resource matching equipment capacity fit score waiting",
    "answer": "Urgency uses a severity band and bounded factors including affected people, medical need, vulnerability, water depth and waiting. Unit selection filters availability, equipment, capacity and reachability, then ranks by estimated travel time + 0.35 × spare seats + specialist-equipment penalties. A coordinator approves dispatch; local greedy ranking does not guarantee global optimality.",
    "source": "README.md#explainable-allocation-and-reproducible-evaluation",
    "url": "https://github.com/Manu577228/HydroGrid/blob/01d58fc5b84eb51305862153c1e616dbd0f9dc46/README.md#explainable-allocation-and-reproducible-evaluation"
  },
  {
    "id": "benchmark",
    "title": "What the benchmark really shows",
    "tag": "EVIDENCE",
    "keywords": "benchmark results metrics fifo 138 141 930 654 670 comparison performance critical served",
    "answer": "Nine paired seeded scenarios contain 930 synthetic reports, including 141 critical reports, with the same 120-minute horizon. FIFO reached 92/141 critical and 670/930 overall. HydroGrid 2.0 reached 135/141 and 659/930. Initial 3.0 multi-unit reached 138/141 and 648/930. Experimental beam reached 138/141 and 654/930: six additional overall reports versus initial 3.0, but no critical gain and fewer total reports than FIFO. These are synthetic replays, not lives saved or production guarantees.",
    "source": "docs/3.0-release-evidence.md#dispatch-simulation",
    "url": "https://github.com/Manu577228/HydroGrid/blob/01d58fc5b84eb51305862153c1e616dbd0f9dc46/docs/3.0-release-evidence.md#dispatch-simulation"
  },
  {
    "id": "offline",
    "title": "Offline and transactional reliability",
    "tag": "SYSTEM DESIGN",
    "keywords": "offline indexeddb outbox reliability retry durable idempotency kafka redis transactional reconnect",
    "answer": "Browser IndexedDB outboxes retain pending synthetic SOS and mission actions across connectivity interruptions. Server receipts reconcile client-generated IDs within scope. Database locks and constraints protect assignments and shelter capacity; a transactional PostgreSQL outbox records state changes and relays committed invalidations to scoped subscribers. Reconnect refreshes authoritative REST state. Optional Kafka and Redis support event streaming and public-data caching.",
    "source": "README.md#system-architecture",
    "url": "https://github.com/Manu577228/HydroGrid/blob/01d58fc5b84eb51305862153c1e616dbd0f9dc46/README.md#system-architecture"
  },
  {
    "id": "load",
    "title": "Load and streaming evidence",
    "tag": "EVIDENCE",
    "keywords": "load tests performance throughput latency k6 streaming kafka 76209 200 4.70",
    "answer": "The recorded local k6 study reports 76,209 HTTP requests and 152,412 checks with zero observed failures; the exact running SHA and host utilization were not independently captured. Separate streaming CI runs observed 200/200 synthetic receipts, 81.71 events/s burst drain throughput and 1.73 seconds p95 receipt latency after optimization. These are scoped local/CI measurements, not production capacity or reliability promises.",
    "source": "docs/3.0-release-evidence.md",
    "url": "https://github.com/Manu577228/HydroGrid/blob/01d58fc5b84eb51305862153c1e616dbd0f9dc46/docs/3.0-release-evidence.md"
  },
  {
    "id": "safety",
    "title": "Safety and responsible use",
    "tag": "BOUNDARIES",
    "keywords": "emergency real disaster dispatch live safety privacy private credentials emergency service 112 rescue",
    "answer": "HydroGrid is a synthetic practice prototype, not a real emergency service. ARIA only explains public documentation; it cannot dispatch, reserve shelters, access private incidents, or confirm that a real route is safe. For actual emergencies in India, call 112. Do not share private information or credentials.",
    "source": "README.md#limitations-and-responsible-use",
    "url": "https://github.com/Manu577228/HydroGrid/blob/01d58fc5b84eb51305862153c1e616dbd0f9dc46/README.md#limitations-and-responsible-use"
  },
  {
    "id": "setup",
    "title": "Run and reproduce the project",
    "tag": "REPRODUCIBILITY",
    "keywords": "install setup run local docker compose github ci tests reproduce",
    "answer": "Use the complete setup section for prerequisites, Docker Compose, optional Kafka/Redis, environment settings and test commands. The repository includes Maven, Testcontainers, Playwright and GitHub Actions verification. Reproduce experiments with the documented seeds and settings, and keep synthetic results separate from live deployment claims.",
    "source": "README.md#complete-setup--from-zero-to-a-working-application",
    "url": "https://github.com/Manu577228/HydroGrid/blob/01d58fc5b84eb51305862153c1e616dbd0f9dc46/README.md#complete-setup--from-zero-to-a-working-application"
  }
];
export const sourceRevision = "01d58fc5b84eb51305862153c1e616dbd0f9dc46";
export function findTopic(query) {
  const text=String(query).toLowerCase().trim();
  if (!text) return null;
  const words=[...new Set(text.match(/[a-z0-9]+/g)||[])].filter(w=>w.length>2&&!['the','how','what','does','can','you','about','please','explain','tell','with','and','for','hydrogrid'].includes(w));
  if(/\b(actual|real|urgent)\b.*\b(emergency|rescue|dispatch)\b|\b(call|dial)\s+112\b|\bdispatch\s+(a|an|the|me|my)\b/.test(text)) return topics.find(t=>t.id==='safety');
  let winner=null,best=0;
  for(const t of topics){const vocabulary=new Set((t.title+' '+t.keywords).toLowerCase().match(/[a-z0-9]+/g)||[]);const score=words.reduce((s,w)=>s+(vocabulary.has(w)?1:0),0);if(score>best){winner=t;best=score;}}
  return winner;
}
