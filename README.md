![HydroGrid 2.0 — Every SOS Counts](docs/assets/hydrogrid-banner.svg)

# HydroGrid — Real-Time Disaster Response and Rescue Coordination Platform

<table>
  <tr>
    <td><img src="docs/assets/manu-bharadwaj.png" width="96" alt="Portrait of HydroGrid creator Manu Bharadwaj" /></td>
    <td><strong>Created and built by <a href="https://github.com/Manu577228">Manu Bharadwaj</a></strong><br />Solo developer · Built with Codex</td>
  </tr>
</table>

## Product Demo & Video Showcase

### 1. Arcade — Guided Product Walkthrough

Explore HydroGrid's interface and discover how its disaster-response workflows fit together through a guided product demonstration.

https://github.com/user-attachments/assets/1e6c2099-6455-421f-bc94-253c6927e29b

[**View the Arcade walkthrough**](https://app.arcade.software/share/videos/MP7xitoNReNRFvuzHRsM)

### 2. YouTube — Project Presentation

Discover the motivation behind HydroGrid, its core capabilities, and its development for the Build with Codex challenge by GeeksforGeeks.

https://github.com/user-attachments/assets/e1461283-8acb-4281-8648-a5d033703f4c

[**Watch the project presentation on YouTube**](https://youtu.be/IcKySsTgm60?si=2pmQiSN6Ya03ew2l)

---

**Every SOS Counts.** Practice the path from a citizen’s offline SOS to triage, dispatch, responder updates, and shelter admission. Then replay the same flood scenario under two dispatch policies and inspect the trade-offs.

[![HydroGrid checks on the submission branch](https://github.com/Manu577228/HydroGrid/actions/workflows/ci.yml/badge.svg?branch=submission-final-audit)](https://github.com/Manu577228/HydroGrid/actions/workflows/ci.yml?query=branch%3Asubmission-final-audit)

[Live Vercel app](https://hydrogrid-response.vercel.app/) · [Render fallback](https://hydrogrid-demo-7v9f.onrender.com/) · [Backend health](https://hydrogrid-demo-7v9f.onrender.com/api/health) · [Judge walkthrough](docs/demo.md)

[Codex Evidence Pack](docs/evidence/CODEX_EVIDENCE_PACK.md) · [Architecture](docs/architecture/README.md) · [Latest CI](https://github.com/Manu577228/HydroGrid/actions/workflows/ci.yml?query=branch%3Asubmission-final-audit) · [Benchmark results](docs/benchmarks.md) · [Documentation index](docs/README.md)

HydroGrid is an accountable disaster-response prototype for citizens, coordinators, responders, and shelter operators. A practice report survives interrupted connectivity. A coordinator can inspect its priority, compare equipped units and open routes, then approve a dispatch. Responders and shelter operators record separate milestones, which the dashboard and audit history reflect after commit. **Rescue operations in the exercise are synthetic.** Live Bengaluru shows independently sourced geographic and environmental information. For an emergency in India, use the official 112 service. [Emergency Response Support System](https://112.gov.in/)

**On this page** · [Try the exercise](#experience-hydrogrid-in-90-seconds) · [See the product](#product-showcase) · [Follow its workflows](#disaster-response-intelligence-loop) · [Understand the system](#system-architecture) · [Compare policies](#scientific-benchmark) · [Run locally](#run-the-demo) · [Review the full lifecycle](#complete-software-development-lifecycle--built-with-codex)

## Experience HydroGrid in 90 Seconds

| Time after load | Try this | Look for |
| --- | --- | --- |
| 0:00–0:20 | Open the [live demo](https://hydrogrid-response.vercel.app/) and choose **Start interactive demo**. Open **Citizen SOS**, select a map location or landmark, and send a fictional report. | The isolated practice workspace opens without registration. The SOS gets a delivery receipt. |
| 0:20–0:55 | Open **Command center**, select the new report, and inspect its priority, unit recommendation, and route. Choose a compatible report or seeded incident if a recommendation is unavailable. Review and confirm dispatch, then open **Responder console**. | Coordinator approval creates an assignment. The responder can mark departure, arrival, and completion. |
| 0:55–1:30 | Open **Shelters** to see capacity, **Analytics & audit** to see committed events, and **Simulation lab** to compare the included dispatch policies. | Reservations and admissions have separate counts. Both policies replay the same scenario inputs. |

Free hosting may need about a minute to wake before the first step. The extended walkthrough covers a real browser outage, reconnect and deduplication, an exercise flood detour, and a linked shelter check-in. Use Docker if the hosted service is unavailable. [Verified judge walkthrough](docs/demo.md) · [Two-minute demo storyboard](docs/demo-script.md) · [Local quick start](#run-the-demo)

## Product showcase

| Operations dashboard | Command center |
| --- | --- |
| ![Dark-theme exercise dashboard with seeded incident counts and severity charts](docs/screenshots/dashboard-preview.webp) | ![Command center with an incident queue, simulated flood map, and dispatch details](docs/screenshots/command.webp) |
| Time-window metrics and committed exercise activity. | Review priorities, route availability, and unit fit before dispatch. |

| Offline SOS | Dispatch simulation |
| --- | --- |
| ![Practice SOS outbox showing a saved report while the browser is offline](docs/screenshots/sos-queued.webp) | ![Simulation lab comparing FIFO and HydroGrid on a shared synthetic scenario](docs/screenshots/simulation-comparison.webp) |
| IndexedDB preserves the practice report until delivery. | Inspect coverage, elapsed response, utilization, and unserved reports. |

<img src="docs/screenshots/practice-sos-mobile.png" width="230" alt="Light-theme practice SOS on mobile with short reporting steps and a delivery status" />

[Full screenshot gallery, including light and dark themes](docs/showcase.md)

## Why this problem matters

A report can arrive late during a network outage. The team that receives it still has to assess urgency, find a vehicle with the right equipment and capacity, identify a viable route, and know whether a shelter can admit the group. Each role needs a shared view of the current state and a record of decisions. FEMA’s January 2011 incident-management guidance treats interoperable communications, resource coordination, and situational awareness as core capabilities. [FEMA Incident Management and Support Keystone](https://www.fema.gov/sites/default/files/2020-07/fema_incident_management_and_support_keystone-Jan2011.pdf)

| Publicly documented approach | What its own documentation emphasizes |
| --- | --- |
| Ushahidi | Configurable surveys and mapped submissions for crowd reporting and analysis. [Ushahidi surveys](https://docs.ushahidi.com/platform-user-manual/3.-configuring-your-deployment/3.3-surveys) |
| Sahana Eden | Humanitarian coordination across assets, requests and inventories, plus shelter check-in and check-out. [Sahana Eden archive](https://sahanafoundation.org/products/eden/) |
| HydroGrid | One repeatable flood exercise linking offline SOS, scored triage, hazard-aware dispatch, responder and shelter state, and a paired policy replay with an audit trail. [Engineering design](docs/engineering.md) · [Benchmark methodology](docs/benchmarks.md) |

The project contribution is the integration of those decisions into a small, reproducible exercise. The ranking rules, shortest-path algorithm, spatial queries, and transaction mechanisms are established techniques.

## Disaster response intelligence loop

```mermaid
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
```

A browser can use a manual practice location or, with permission, use GPS to suggest a nearby fictional site. The separate private field workspace can share a real device fix with authorized participants. Simulations generate independent scenario inputs. [Data and operator boundaries](docs/operations.md)

| Capability | Implementation and verification |
| --- | --- |
| Citizen, coordination, and responder | **Implemented and verified.** Offline SOS and mission outboxes, idempotent retries, routed recommendations, confirmation, and mission transition checks. [Browser tests](e2e/tests/browser.spec.mjs) · [API tests](e2e/tests/api.spec.mjs) |
| Shelter, dashboard, and audit | **Implemented and verified.** Transactional capacity and check-in, scoped dashboard and event feeds, incident detail and exports. [Backend integration](backend/src/test/java/com/hydrogrid/HydroGridIntegrationTest.java) · [Dashboard tests](e2e/tests/platform.spec.mjs) |
| Geospatial view and field test | **Implemented and verified within a bounded area.** Exercise routing excludes intersecting closures. Live Bengaluru uses a separate OSM extract, modeled weather, and sourced bulletins. Opt-in device sharing uses private field access. [Live and field tests](e2e/tests/live.spec.mjs) |
| Authentication and city operations | **Implemented and verified in isolated fixtures.** Citizen accounts, browser-owned demo roles, and separately configured agency roles. The authorized traffic feed provides sourced observations when available. [Security](docs/security.md) · [Scoped operations](docs/operations.md) |
| Policy evaluation | **Experimental.** Fixed-seed paired replay with timing and coverage distributions. [Measured study](docs/benchmarks.md) |
| Delivery | **Implemented and verified for the deployed revision.** Docker and Compose reproduce the service. GitHub Actions runs backend and release checks. Vercel serves the dedicated frontend. Render serves the API and the combined fallback with Neon PostgreSQL. [Deployment evidence](docs/deployment.md) |

### Offline SOS synchronization

The browser records the report and its identifier before sending. If connectivity fails before the receipt comes back, a later attempt uses the same identifier. The server can return the existing incident, and the browser records delivery once it receives that receipt.

```mermaid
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

[Offline and concurrency workflows](docs/workflows/README.md) · [Offline browser regression](e2e/tests/browser.spec.mjs) · [Data retention and session scope](docs/security.md)

### Disaster response coordination

- The coordinator inspects the incident’s severity, equipment requirements, route, and capacity before confirming an assignment. The backend rechecks eligibility under lock.
- The responder records departure, arrival and resolution. Each offline milestone keeps its client operation ID until the server replies.
- A shelter operator reserves space and records admission separately. The transaction moves reserved places into admitted places, so a check-in does not free the same places again.
- The dashboard and audit use committed state. A scoped STOMP event prompts the React query cache to refresh. Reconnection and polling recover missed updates.

[Dispatch, responder, shelter and real-time diagrams](docs/workflows/README.md) · [Transactional integration tests](backend/src/test/java/com/hydrogrid/HydroGridIntegrationTest.java)

## Algorithmic engineering and decision intelligence

HydroGrid combines graph algorithms, data structures, computational geometry, and constrained resource allocation to make disaster-response decisions explainable and reproducible.

| Algorithm / data structure | How HydroGrid uses it | Implementation |
| --- | --- | --- |
| State-augmented Dijkstra | Finds shortest-distance routes on a directed Bengaluru street graph while tracking active turn-restriction prefixes. | [geography.ts — findStreetRoute](frontend/src/geography.ts) |
| Trie (prefix tree) | Represents prohibited road-edge sequences, including multi-edge turn restrictions. | [geography.ts — graphFor](frontend/src/geography.ts) |
| Custom binary min-heap | Selects the lowest-distance street-routing candidate; insertion and extraction take O(log n). | [geography.ts — enqueue / dequeue](frontend/src/geography.ts) |
| Weighted Dijkstra | Minimizes estimated rescue travel time while excluding blocked roads; reconstructs the selected path. | [RoadNetwork.java — route](backend/src/main/java/com/hydrogrid/engine/RoadNetwork.java) |
| Greedy constrained resource allocation | Filters units by availability, equipment, capacity and reachability, then ranks eligible units by travel time and resource fit. | [HydroEngine.java — match](backend/src/main/java/com/hydrogrid/engine/HydroEngine.java) |
| All-pairs route precomputation | Runs pairwise Dijkstra searches once per simulation scenario and reuses the resulting routes during both policy replays. | [DispatchSimulation.java — routes](backend/src/main/java/com/hydrogrid/engine/DispatchSimulation.java) |
| Line–polygon intersection | Detects exercise roads crossing or lying inside flood polygons using Java geometry and PostGIS spatial predicates. | [RoadNetwork.java](backend/src/main/java/com/hydrogrid/engine/RoadNetwork.java) · [SpatialGraph.java](backend/src/main/java/com/hydrogrid/store/SpatialGraph.java) |
| Geospatial nearest-neighbor lookup | Maps coordinates to the nearest exercise graph node using PostGIS geography distance ordering. | [SpatialGraph.java — nearest](backend/src/main/java/com/hydrogrid/store/SpatialGraph.java) |
| Haversine formula | Estimates great-circle distances between geographic waypoints. | [RoadNetwork.java — greatCircleKm](backend/src/main/java/com/hydrogrid/engine/RoadNetwork.java) |
| Dynamic priority scheduling | Recomputes incident urgency using severity, affected people, medical needs, vulnerability, water depth and waiting time. | [HydroEngine.java — triage](backend/src/main/java/com/hydrogrid/engine/HydroEngine.java) · [DispatchSimulation.java — sortByPriority](backend/src/main/java/com/hydrogrid/engine/DispatchSimulation.java) |
| Fixed-time-step simulation | Models incident arrivals, offline delivery delays, vehicle availability, travel and service duration over 120 minutes. | [DispatchSimulation.java — replay](backend/src/main/java/com/hydrogrid/engine/DispatchSimulation.java) |
| Seeded pseudorandom generation | Uses SplittableRandom to generate reproducible incidents and fleet configurations shared by both dispatch policies. | [DispatchSimulation.java — run](backend/src/main/java/com/hydrogrid/engine/DispatchSimulation.java) |

### Visual guide to every algorithm

Each large, full-width Mermaid diagram below is rendered directly by GitHub (no tiny screenshots). **Blue** shows inputs or graph structure, **green** shows chosen paths or outputs, **amber** shows logic/state, and **red** shows rejected or prohibited options. Illustrations use small, invented examples to explain the implementation; they are not live geographic or rescue measurements.

#### 1. State-augmented Dijkstra — Bengaluru street routing

```mermaid
flowchart LR
    S(["Start landmark A"]) --> B["B<br/>2 km"]
    S --> C["C<br/>4 km"]
    B --> D["D<br/>+2 km"]
    C --> D
    D --> T(["Destination E<br/>+3 km"])
    S -. "Search state: vertex + active turn prefixes" .-> R["Restriction state"]
    R -. "Reject prohibited edge sequences" .-> D
    classDef start fill:#dbeafe,stroke:#2563eb,color:#1e3a8a,stroke-width:3px
    classDef route fill:#dcfce7,stroke:#16a34a,color:#14532d,stroke-width:3px
    classDef note fill:#fef3c7,stroke:#d97706,color:#78350f,stroke-width:2px
    class S start
    class B,D,T route
    class R note
```

**How HydroGrid uses it**

- **Used for:** selecting a shortest-distance path between landmarks on the bounded OpenStreetMap-derived, directed Bengaluru street snapshot.
- **How it works:** each queue entry stores `(current vertex, cumulative metres, active forbidden-turn prefixes, predecessor)`. An edge is skipped when extending a restriction prefix completes a forbidden turn.
- **Why the extra state matters:** reaching junction D with different preceding edges can permit different outgoing turns. The algorithm therefore keys its best distance by both the vertex and the active restriction prefixes.
- **Result:** the reconstructed landmark-to-landmark polyline and distance in metres, or `null` when no legal path exists. **Diagram is illustrative**, not a real Bengaluru road map.
- **Code:** [`findStreetRoute`](frontend/src/geography.ts).

#### 2. Trie (prefix tree) — prohibited turn sequences

```mermaid
flowchart TB
    X["Forbidden edge sequences"] --> R(("Root"))
    R --> E12["edge 12"]
    E12 --> E28["edge 28"]
    E28 --> E35["edge 35<br/>FORBIDDEN"]
    R --> E16["edge 16"]
    E16 --> E42["edge 42<br/>FORBIDDEN"]
    C["Candidate traverses 12 → 28 → 35"] --> Q["Prefix matched: reject edge 35"]
    E35 -.-> Q
    classDef prefix fill:#dbeafe,stroke:#2563eb,color:#1e40af,stroke-width:2px
    classDef bad fill:#fee2e2,stroke:#dc2626,color:#7f1d1d,stroke-width:3px
    classDef note fill:#fef3c7,stroke:#b45309,color:#78350f,stroke-width:2px
    class R,E12,E28,E16 prefix
    class E35,E42,Q bad
    class X,C note
```

**How HydroGrid uses it**

- **Used for:** encoding one-edge and multi-edge forbidden turns from the street snapshot without checking every restriction from scratch at every step.
- **How it works:** `graphFor` inserts sequences of *edge indices* into a prefix tree, marks terminal nodes as forbidden, and retains matching suffix-prefix states while exploring a route.
- **Result:** the street router rejects an edge only when it completes a prohibited sequence. Edge numbers are **illustrative**.
- **Code:** [`graphFor` and turn-prefix expansion](frontend/src/geography.ts).

#### 3. Binary min-heap — selecting the next best street candidate

```mermaid
flowchart TB
    A["Heap root<br/>A: 2 km"] --> B["B: 4 km"]
    A --> C["C: 3 km"]
    B --> D["D: 9 km"]
    B --> E["E: 7 km"]
    C --> F["F: 6 km"]
    C --> G["G: 8 km"]
    P["Insert lower-distance candidate<br/>bubble upward"] -.-> A
    A -. "Remove minimum; sift down" .-> O["Next candidate explored: A"]
    classDef root fill:#dcfce7,stroke:#16a34a,color:#14532d,stroke-width:3px
    classDef node fill:#dbeafe,stroke:#2563eb,color:#1e3a8a,stroke-width:2px
    classDef note fill:#fef3c7,stroke:#b45309,color:#78350f,stroke-width:2px
    class A,O root
    class B,C,D,E,F,G node
    class P note
```

**How HydroGrid uses it**

- **Used for:** prioritizing the lowest accumulated-distance candidate inside the TypeScript street-routing Dijkstra search.
- **How it works:** `enqueue` bubbles a candidate upward; `dequeue` removes the root and sifts the last entry down. Both operations take `O(log n)` for `n` queued entries.
- **Result:** the next candidate for relaxation is always the one with the smallest queued distance. This heap is separate from the Java router's standard `PriorityQueue`.
- **Code:** [`enqueue` / `dequeue`](frontend/src/geography.ts).

#### 4. Weighted Dijkstra — flood-aware rescue routing

```mermaid
flowchart LR
    A(["Depot A"]) -- "2 min" --> B["Junction B"]
    B -- "2 min" --> D(["Incident D"])
    A -- "3 min" --> C["Junction C"]
    C -- "3 min" --> D
    B -. "Flooded: CLOSED" .-> C
    L["Open path A → B → D = 4 min"] --- D
    classDef start fill:#dbeafe,stroke:#2563eb,color:#1e3a8a,stroke-width:3px
    classDef clear fill:#dcfce7,stroke:#16a34a,color:#14532d,stroke-width:3px
    classDef blocked fill:#fee2e2,stroke:#dc2626,color:#991b1b,stroke-width:2px
    class A start
    class B,D,L clear
    class C start
```

**How HydroGrid uses it**

- **Used for:** routing a rescue unit to a synthetic exercise incident while excluding roads intersecting active flood zones.
- **How it works:** Java Dijkstra relaxes every unblocked road with weight `distanceKm × 60 / speedKph`; a `PriorityQueue` orders arrival times and a predecessor map reconstructs the chosen road sequence.
- **Result:** reachable flag, road/node path, distance in kilometres, and estimated travel minutes; an isolated destination is reported unreachable.
- **Note:** edge times and closure in this diagram are illustrative, not live road conditions.
- **Code:** [`RoadNetwork.route`](backend/src/main/java/com/hydrogrid/engine/RoadNetwork.java).

#### 5. Greedy constrained resource allocation — choosing a rescue unit

```mermaid
flowchart TB
    I(["Incident: 5 people<br/>medical assistance"]) --> A{"Unit available<br/>and equipped?"}
    A -- "No" --> N["Reject"]
    A -- "Yes" --> B{"Route reachable?"}
    B -- "No" --> N
    B -- "Yes" --> C{"Capacity ≥ 5?"}
    C -- "No" --> N
    C -- "Yes" --> R["Score: travel minutes<br/>+ 0.35 × spare seats<br/>+ specialist penalties"]
    R --> W(["Rank ascending<br/>coordinator confirms"])
    classDef input fill:#dbeafe,stroke:#2563eb,color:#1e3a8a,stroke-width:2px
    classDef select fill:#dcfce7,stroke:#16a34a,color:#14532d,stroke-width:3px
    classDef reject fill:#fee2e2,stroke:#dc2626,color:#991b1b,stroke-width:2px
    class I,A,B,C input
    class R,W select
    class N reject
```

**How HydroGrid uses it**

- **Used for:** ranking eligible rescue units for an incident after equipment, availability, route reachability, and seat capacity constraints are satisfied.
- **How it works:** the scoring function adds route travel minutes, `0.35 × spareCapacity`, and penalties for reserving specialist boat/medical capability unnecessarily.
- **Result:** candidates sorted by score, then travel minutes and unit ID; the coordinator—not the greedy algorithm—approves the dispatch.
- **Limitation:** local greedy ranking does not solve global fleet assignment optimally.
- **Code:** [`HydroEngine.match`](backend/src/main/java/com/hydrogrid/engine/HydroEngine.java).

#### 6. All-pairs route precomputation — fair policy replay

```mermaid
flowchart LR
    G["Same exercise graph<br/>same blocked roads"] --> P["Run Dijkstra for every<br/>ordered node pair"]
    P --> M["Reusable route table<br/>A→A A→B A→C<br/>B→A B→B B→C<br/>C→A C→B C→C"]
    M --> F["FIFO policy"]
    M --> H["HydroGrid policy"]
    F --> X["Compare responses"]
    H --> X
    classDef input fill:#dbeafe,stroke:#2563eb,color:#1e3a8a,stroke-width:2px
    classDef table fill:#fef3c7,stroke:#d97706,color:#78350f,stroke-width:3px
    classDef result fill:#dcfce7,stroke:#16a34a,color:#14532d,stroke-width:2px
    class G,P input
    class M table
    class F,H,X result
```

**How HydroGrid uses it**

- **Used for:** computing routes once per simulation scenario and feeding the same routes to the FIFO baseline and HydroGrid policy.
- **How it works:** `routes` calls `engine.route(from, to, blockedRoadIds)` for each ordered pair of graph nodes; replay looks up the stored `Route` instead of rerunning Dijkstra on every dispatch.
- **Result:** shared travel feasibility and times across both policies, keeping routing differences out of the policy comparison.
- **Precision:** this is repeated single-pair Dijkstra, **not Floyd–Warshall**.
- **Code:** [`DispatchSimulation.routes`](backend/src/main/java/com/hydrogrid/engine/DispatchSimulation.java).

#### 7. Line–polygon intersection — identifying flooded roads

```mermaid
flowchart LR
    A["Road segment<br/>start → end"] --> T{"Crosses polygon edge<br/>or endpoint inside?"}
    F["Active flood-zone polygon"] --> T
    T -- "Yes" --> B["Mark road blocked"]
    T -- "No" --> C["Keep road traversable"]
    B --> D["Dijkstra skips blocked edge"]
    C --> E["Dijkstra may relax edge"]
    classDef geo fill:#dbeafe,stroke:#2563eb,color:#1e3a8a,stroke-width:2px
    classDef no fill:#fee2e2,stroke:#dc2626,color:#991b1b,stroke-width:2px
    classDef yes fill:#dcfce7,stroke:#16a34a,color:#14532d,stroke-width:2px
    class A,F,T geo
    class B,D no
    class C,E yes
```

**How HydroGrid uses it**

- **Used for:** converting active synthetic flood polygons into a set of exercise road IDs that routing must avoid.
- **How it works:** Java checks segment intersections with polygon edges and whether a road endpoint lies inside the polygon; the PostGIS-backed graph uses `ST_Intersects(road.path, zone.footprint)`.
- **Result:** an explicit blocked-road set handed to the rescue routing engine. Roads touching a flood zone can be excluded.
- **Code:** [`RoadNetwork.blockedRoads`](backend/src/main/java/com/hydrogrid/engine/RoadNetwork.java) · [`SpatialGraph`](backend/src/main/java/com/hydrogrid/store/SpatialGraph.java).

#### 8. Geospatial nearest-neighbor lookup — snap SOS to a graph node

```mermaid
flowchart TB
    P(["Reported GPS coordinate"]) --> G["PostGIS: geography nearest-neighbor<br/>ORDER BY position::geography &lt;-&gt; point"]
    G --> A["Node A: nearest"]
    G -. "Compare other nodes" .-> B["Node B"]
    G -. "Compare other nodes" .-> C["Node C"]
    A --> S(["Return graph node ID<br/>for downstream routing"])
    classDef input fill:#dbeafe,stroke:#2563eb,color:#1e3a8a,stroke-width:2px
    classDef winner fill:#dcfce7,stroke:#16a34a,color:#14532d,stroke-width:3px
    classDef other fill:#f1f5f9,stroke:#64748b,color:#334155,stroke-width:2px
    class P,G input
    class A,S winner
    class B,C other
```

**How HydroGrid uses it**

- **Used for:** mapping a practice report's latitude/longitude to an exercise road-graph node before matching and routing.
- **How it works:** a PostgreSQL/PostGIS geography nearest-neighbor `ORDER BY … <-> …, id LIMIT 1` query chooses the closest stored node with a deterministic ID tie-break.
- **Result:** one graph node representing the input point; it is an approximation, not a guarantee of road access.
- **Code:** [`SpatialGraph.nearest`](backend/src/main/java/com/hydrogrid/store/SpatialGraph.java).

#### 9. Haversine formula — geographic waypoint distances

```mermaid
flowchart LR
    A(["Waypoint A<br/>lat₁, lon₁"]) --> D["Convert coordinate differences<br/>from degrees to radians"]
    B(["Waypoint B<br/>lat₂, lon₂"]) --> D
    D --> H["Haversine / central angle<br/>Earth radius × angle"]
    H --> R(["Approximate great-circle km"])
    R --> E["Synthetic road length<br/>= great-circle km × 1.12"]
    classDef input fill:#dbeafe,stroke:#2563eb,color:#1e3a8a,stroke-width:2px
    classDef calc fill:#fef3c7,stroke:#d97706,color:#78350f,stroke-width:2px
    classDef output fill:#dcfce7,stroke:#16a34a,color:#14532d,stroke-width:3px
    class A,B input
    class D,H,E calc
    class R output
```

**How HydroGrid uses it**

- **Used for:** estimating straight-surface great-circle distances between the synthetic network's latitude/longitude waypoints.
- **How it works:** latitude and longitude deltas are converted to radians; the haversine expression calculates the central angle, scaled using Earth's approximate diameter of 12,742 km.
- **Result:** approximate kilometres. When creating exercise roads, HydroGrid multiplies this figure by `1.12` to allow for bends; this is **not measured road geometry**.
- **Code:** [`RoadNetwork.greatCircleKm` / `addRoad`](backend/src/main/java/com/hydrogrid/engine/RoadNetwork.java).

#### 10. Dynamic priority scheduling — triage changes over time

```mermaid
flowchart LR
    I["Incident report<br/>severity + people + medical<br/>vulnerability + depth"] --> S["Severity band base<br/>+ bounded factor points"]
    T["Elapsed waiting minutes"] --> S
    S --> P["Recalculate score<br/>at current replay minute"]
    P --> Q["Sort pending incidents<br/>highest score first"]
    Q --> D(["Try feasible unit dispatch"])
    classDef input fill:#dbeafe,stroke:#2563eb,color:#1e3a8a,stroke-width:2px
    classDef score fill:#fef3c7,stroke:#d97706,color:#78350f,stroke-width:3px
    classDef result fill:#dcfce7,stroke:#16a34a,color:#14532d,stroke-width:3px
    class I,T input
    class S,P score
    class Q,D result
```

**How HydroGrid uses it**

- **Used for:** calculating explainable urgency and ordering pending rescue incidents in the HydroGrid simulation replay.
- **How it works:** inferred/reported severity establishes a band; contributions include up to 20 points for people, 25 medical, 15 vulnerable, up to 8 water depth, and up to 30 waiting minutes. Band base is 0/100/200/300.
- **Result:** pending incidents sort by descending score every replay minute when dispatch is possible, with deterministic FIFO-style tie-breaking.
- **Comparison:** baseline FIFO uses report availability/creation order rather than dynamic score.
- **Code:** [`HydroEngine.triage`](backend/src/main/java/com/hydrogrid/engine/HydroEngine.java) · [`sortByPriority`](backend/src/main/java/com/hydrogrid/engine/DispatchSimulation.java).

#### 11. Fixed-time-step simulation — tracking the rescue clock

```mermaid
flowchart LR
    T0["Minute 0<br/>initialize fleet"] --> T1["Minute 1<br/>enqueue delivered SOS"]
    T1 --> T2["Minute 2<br/>check free units"]
    T2 --> T3["Minute 3<br/>match and dispatch"]
    T3 --> TN["… repeat each minute …"]
    TN --> T119["Minute 119<br/>last decision tick"]
    T119 --> M["Calculate 120-min<br/>outcome metrics"]
    classDef time fill:#dbeafe,stroke:#2563eb,color:#1e3a8a,stroke-width:2px
    classDef action fill:#dcfce7,stroke:#16a34a,color:#14532d,stroke-width:3px
    class T0,T1,T2,T119 time
    class T3,TN,M action
```

**How HydroGrid uses it**

- **Used for:** replaying incident arrivals, offline delivery delays, matching, travel, service and unit re-availability over a fixed 120-minute scenario.
- **How it works:** loop from minute `0` through `119`; add newly delivered incidents, identify available units, optionally reorder pending reports, dispatch eligible pairs, and update the unit's next free minute.
- **Result:** served/unserved counts, critical coverage, mean response minutes, and fleet utilization. An arrival is counted as served only when it is within the 120-minute horizon.
- **Code:** [`DispatchSimulation.replay`](backend/src/main/java/com/hydrogrid/engine/DispatchSimulation.java).

#### 12. Seeded pseudorandom generation — reproducible scenarios

```mermaid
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
    classDef seed fill:#dbeafe,stroke:#2563eb,color:#1e3a8a,stroke-width:3px
    classDef stream fill:#fef3c7,stroke:#d97706,color:#78350f,stroke-width:2px
    classDef output fill:#dcfce7,stroke:#16a34a,color:#14532d,stroke-width:3px
    class S,R seed
    class A,B stream
    class I,F,H,C output
```

**How HydroGrid uses it**

- **Used for:** generating identical synthetic incident and unit inputs every time a simulation is run with the same seed and scenario settings.
- **How it works:** Java `SplittableRandom(seed)` supplies split streams for incident and fleet generation; both policy replays consume the same generated incident list, unit list and precomputed route table.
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

## System architecture

```mermaid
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
```

- **Explainable ranking and routing.** Severity, incident factors, and waiting time produce a visible score. The engine filters by capacity, equipment, and reachability. PostGIS identifies exercise closures before the routing engine searches available roads.
- **Durable client retries.** IndexedDB outboxes keep synthetic SOS and mission actions on the device. The server reconciles client-generated IDs against scoped receipts.
- **Coordinated state changes.** Database locks and constraints protect assignments and shelter capacity. An after-commit event signals clients to refresh scoped state.

| Layer | Stack | Role |
| --- | --- | --- |
| Browser | React 19, TypeScript, Vite 7, Tailwind 4, Leaflet, Recharts, TanStack Query | Typed and responsive operational views |
| Offline and updates | Dexie, IndexedDB, Workbox, STOMP | Durable pending actions, cached shell, and event-driven refresh |
| Service and data | Java 21, Spring Boot, Spring Security, Spring Data JPA and JDBC, PostgreSQL 16, PostGIS, Flyway | Authorization, transactions, geographic queries, and repeatable migrations |
| Validation and release | Maven, Testcontainers, Playwright, Docker Compose, GitHub Actions, Vercel, Render, Neon | Reproducible tests and single-image delivery |

[Detailed C4 views](docs/architecture/README.md) · [ER and security views](docs/architecture/data-security.md) · [Deployment and CI architecture](docs/architecture/deployment.md) · [Operational sequences](docs/workflows/README.md) · [Stack and engineering trade-offs](docs/engineering.md)

## Scientific benchmark

### Simulation and policy comparison

```mermaid
flowchart LR
    A["Seed + workload configuration"] --> B["Generate one scenario"]
    B --> F["FIFO queue and nearest eligible unit"]
    B --> H["HydroGrid triage and unit-fit ranking"]
    F --> C["Compare matched replays with a 120-minute horizon"]
    H --> C
    C --> D["Critical coverage · served totals · latency · utilization"]
```

Three workloads and three seeds gave **nine paired runs**, each with a 120-minute simulation horizon. The policies share the same incident stream, offline delays, hazards, units, and eligibility constraints.

| Pooled result across nine runs | FIFO | HydroGrid |
| --- | ---: | ---: |
| Critical reports reached by horizon | 92 / 141 | 135 / 141 |
| Reports reached / unserved | 670 / 260 | 659 / 271 |
| Median simulated response for reached reports | 24 min | 18 min |
| p95 simulated response for reached reports | 80 min | 86 min |

HydroGrid reached 43 more critical reports and 11 fewer reports overall. The mean and median fell, while the p95 increased. These are synthetic replay outcomes measured among reports reached by the cutoff. [All per-seed results, chart, and reproduction](docs/benchmarks.md) · [Machine-readable study](docs/data/dispatch-study.json)

## Security, privacy, and test evidence

Citizen accounts, exercise roles, and private field and agency access use separate authorization. The exercise has a browser-held ownership proof. Real GPS sharing is opt-in and restricted to the private field test. Local security and browser tests cover session revocation, isolation, cross-workspace events, offline replay, and competing writes. [Security review](docs/security.md) · [Independent findings](docs/evidence/REVIEW_FINDINGS.md)

The split release passed **25 backend tests**, **17 local browser/API checks**, and **15 hosted Vercel Playwright checks**. The final sanity rerun passed **14 public Playwright checks** after an initial SOS delivery timeout and three successful focused retries. Two private write workflows passed against isolated fixtures. The Vercel frontend also passed **120** automated accessibility and layout scans. [Verification details](docs/testing.md) · [GitHub Actions on the deployment branch](https://github.com/Manu577228/HydroGrid/actions/workflows/ci.yml?query=branch%3Asubmission-final-audit)

## Run the demo

```sh
git clone --branch submission-final-audit --single-branch https://github.com/Manu577228/HydroGrid.git
cd HydroGrid
docker compose up --build -d --wait
curl --fail http://127.0.0.1:8080/api/health
```

Open [localhost:8080](http://127.0.0.1:8080/). Use another loopback port with `HYDROGRID_PORT` and stop with `docker compose down`. Docker Compose brings up a local PostGIS database and Flyway applies migrations during startup. [Fresh setup, test commands, and troubleshooting](docs/setup.md)

| Interface | Example entry points |
| --- | --- |
| Public | `GET /api/health`, `GET /api/live/alerts` |
| Browser-owned practice | `POST /api/auth/demo`, `POST /api/incidents`, `GET /api/dashboard`, `POST /api/simulation` |
| Account and field | Scoped account, field, and operations endpoints with separate credentials |
| Realtime | `/ws` with an authorized STOMP connection and subscription |

[API reference and synthetic examples](docs/api.md) · [Vercel, Render, Neon, and rollback](docs/deployment.md) · [Direct backend health](https://hydrogrid-demo-7v9f.onrender.com/api/health) · [2.0 release notes](docs/release-2.0.md)

## Complete Software Development Lifecycle — Built with Codex

```mermaid
flowchart LR
    U["Understand"] --> P["Plan"] --> B["Build"] --> T["Test"]
    T --> R["Review"] --> D["Document"] --> S["Ship"] --> A["Automate"]
    A -.->|"Evidence and feedback inform the next iteration"| U
```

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

## Repository map

| Path | Contents |
| --- | --- |
| [frontend](frontend/) | React routes, maps, IndexedDB, application styling |
| [backend](backend/) | API, authorization, spatial engine, migrations and integration tests |
| [e2e](e2e/) and [deploy](deploy/) | Browser and API regression suites, benchmark runner and startup |
| [Documentation index](docs/README.md) and [Evidence Pack](docs/evidence/CODEX_EVIDENCE_PACK.md) | Engineering, setup, data sources, verification and judging evidence |

## Limitations and responsible use

- HydroGrid is a practice tool. Use official emergency services for actual incidents. Dispatch, flood depth, closure polygons, and the exercise shelter register are synthetic.
- The sourced map covers a bounded part of central Bengaluru. Modeled weather and published bulletins have independent update cadences. The authenticated traffic source can return no recent reports. Use the issuing authorities for live safety decisions.
- Citizen accounts lack email verification and password recovery. Private operator enrollment requires local administrator configuration. Free hosting can sleep. The benchmark and isolated load checks establish prototype behavior.
- Production extension would require authorized event feeds and operators, verified identity recovery and retention policies, and field validation with an agency. [Security and residual risks](docs/security.md) · [Data attribution and roadmap](docs/attribution.md)

## Copyright and credits

**© 2026 Manu Bharadwaj. All rights reserved** in the original HydroGrid project materials he owns. [Copyright notice](COPYRIGHT.md)

OpenStreetMap contributors supply the bounded street extract under ODbL. Open-Meteo, NDMA SACHET, and Bengaluru Traffic Police via IUDX retain their respective terms. The landing artwork is an illustration. [Source attribution and acknowledgments](docs/attribution.md)

[Live HydroGrid](https://hydrogrid-response.vercel.app/) · [Render fallback](https://hydrogrid-demo-7v9f.onrender.com/) · [Public repository](https://github.com/Manu577228/HydroGrid) · [Codex Evidence Pack](docs/evidence/CODEX_EVIDENCE_PACK.md) · [Final checklist](docs/submission-checklist.md)
