package com.hydrogrid.api;

import com.hydrogrid.api.Models.Status;
import com.hydrogrid.store.IncidentStore;
import com.hydrogrid.store.ShelterStore;
import com.hydrogrid.store.SessionStore;
import com.hydrogrid.store.SpatialGraph;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.web.bind.annotation.*;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/copilot")
@PreAuthorize("hasRole('COORDINATOR')")
class CopilotController {
    private final IncidentStore incidents;
    private final ShelterStore shelters;
    private final SessionStore sessions;
    private final SpatialGraph graph;
    private final GeminiCopilot gemini;
    private final org.springframework.transaction.support.TransactionTemplate snapshot;

    CopilotController(IncidentStore incidents, ShelterStore shelters, SessionStore sessions, SpatialGraph graph, GeminiCopilot gemini,
                      org.springframework.transaction.PlatformTransactionManager transactions) {
        this.incidents = incidents;
        this.shelters = shelters;
        this.sessions = sessions;
        this.graph = graph;
        this.gemini = gemini;
        this.snapshot = new org.springframework.transaction.support.TransactionTemplate(transactions);
        this.snapshot.setReadOnly(true);
        this.snapshot.setIsolationLevel(org.springframework.transaction.TransactionDefinition.ISOLATION_REPEATABLE_READ);
    }

    record Priority(UUID incidentId, String severity, int score, int people, boolean medical,
                    boolean vulnerable, boolean immediateDanger) {}
    record Briefing(String mode, Instant generatedAt, int openIncidents, int unassignedIncidents,
                    int criticalUnassigned, int availableUnits, int availableSeats,
                    int shelterPlaces, int blockedRoads, List<Priority> priorities, String advisory) {}
    record Allocation(String unitId, int people, double travelMinutes) {}
    record Explanation(UUID incidentId, String severity, int score, int people, boolean feasible,
                       List<Allocation> allocations, String advisory) {}

    record Summary(String mode, Briefing briefing, String narrative, String model) {}

    record ChatRequest(@jakarta.validation.constraints.NotBlank
                       @jakarta.validation.constraints.Size(max = 300) String question) {}
    record ChatReply(String mode, Instant generatedAt, String answer, String model) {}

    @PostMapping("/chat")
    public ChatReply chat(@AuthenticationPrincipal Jwt jwt,
                          @jakarta.validation.Valid @RequestBody ChatRequest request) {
        Briefing b = java.util.Objects.requireNonNull(snapshot.execute(status -> briefing(jwt)));
        String q = request.question().toLowerCase(java.util.Locale.ROOT);
        // Only a fixed intent and aggregate counts leave this service, never raw user text.
        String topic;
        String answer;
        Object facts;
        if (q.contains("shelter")) {
            topic = "shelter capacity";
            facts = java.util.Map.of("shelterPlaces", b.shelterPlaces());
            answer = "Available shelter places: " + b.shelterPlaces() + ". Verify admission capacity before moving people.";
        } else if (q.contains("road") || q.contains("route")) {
            topic = "road closures";
            facts = java.util.Map.of("blockedRoads", b.blockedRoads());
            answer = "Blocked roads: " + b.blockedRoads() + ". Review the operating map for specific routes.";
        } else if (q.contains("unit") || q.contains("fleet") || q.contains("vehicle")) {
            topic = "fleet availability";
            facts = java.util.Map.of("availableUnits", b.availableUnits(), "availableSeats", b.availableSeats());
            answer = "Available units: " + b.availableUnits() + "; total seats: " + b.availableSeats()
                    + ". Compatibility and reachability must be checked per incident.";
        } else if (q.contains("priority") || q.contains("priorit") || q.contains("critical") || q.contains("incident") || q.contains("brief") || q.contains("summary")) {
            topic = "incident priorities";
            facts = java.util.Map.of("openIncidents", b.openIncidents(), "unassignedIncidents", b.unassignedIncidents(),
                    "criticalUnassigned", b.criticalUnassigned());
            answer = "Open incidents: " + b.openIncidents() + "; unassigned: " + b.unassignedIncidents()
                    + "; critical unassigned: " + b.criticalUnassigned() + ". Review the priority queue.";
        } else {
            return new ChatReply("DETERMINISTIC", b.generatedAt(),
                    "Ask about incident priorities, fleet availability, shelter capacity or blocked roads.", null);
        }
        var narrative = gemini.summarize(java.util.Map.of("topic", topic, "facts", facts));
        return new ChatReply(narrative.isPresent() ? "GEMINI" : "DETERMINISTIC", b.generatedAt(),
                answer + (narrative.isPresent() ? "\n\nAI commentary (verify against the snapshot): " + narrative.get().text() : "")
                        + "\nHuman review required. Exercise only.", narrative.map(GeminiCopilot.Advisory::model).orElse(null));
    }

    @GetMapping("/summary")
    public Summary summary(@AuthenticationPrincipal Jwt jwt) {
        Briefing b = java.util.Objects.requireNonNull(snapshot.execute(status -> briefing(jwt)));
        var aggregate = java.util.Map.of(
                "openIncidents", b.openIncidents(),
                "unassignedIncidents", b.unassignedIncidents(),
                "criticalUnassigned", b.criticalUnassigned(),
                "availableUnits", b.availableUnits(),
                "availableSeats", b.availableSeats(),
                "shelterPlaces", b.shelterPlaces(),
                "blockedRoads", b.blockedRoads());
        var narrative = gemini.summarize(aggregate);
        return new Summary(narrative.isPresent() ? "GEMINI" : "DETERMINISTIC", b,
                narrative.map(GeminiCopilot.Advisory::text).orElse(b.advisory()), narrative.map(GeminiCopilot.Advisory::model).orElse(null));
    }

    @GetMapping("/briefing")
    @Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
    public Briefing briefing(@AuthenticationPrincipal Jwt jwt) {
        UUID session = OperationsController.session(jwt);
        var open = incidents.list(session, false).stream().filter(i -> i.status() != Status.RESOLVED).toList();
        var pending = open.stream().filter(i -> i.status() == Status.REPORTED).toList();
        var units = incidents.units(session).stream().filter(u -> "AVAILABLE".equals(u.status())).toList();
        var priorities = pending.stream().limit(10).map(i -> new Priority(i.id(), i.severity(), i.score(),
                i.people(), i.medical(), i.vulnerable(), i.immediateDanger())).toList();
        return new Briefing("DETERMINISTIC", Instant.now(), open.size(), pending.size(),
                (int) pending.stream().filter(i -> "CRITICAL".equals(i.severity())).count(),
                units.size(), units.stream().mapToInt(u -> u.capacity()).sum(),
                shelters.list(session).stream().mapToInt(s -> s.available()).sum(),
                graph.snapshot(sessions.intensity(session)).blockedRoadIds().size(), priorities,
                "Exercise snapshot only. Review priority reports and verify conditions before dispatch. Available seats do not imply compatible or reachable capacity.");
    }

    @GetMapping("/incidents/{id}")
    @Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
    public Explanation explain(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        UUID session = OperationsController.session(jwt);
        var incident = incidents.detail(session, id);
        if (incident.status() != Status.REPORTED) {
            return new Explanation(id, incident.severity(), incident.score(), incident.people(), false,
                    List.of(), "Incident is already assigned or resolved; review its mission status.");
        }
        var plan = incidents.multiUnitPlan(session, id);
        return new Explanation(id, incident.severity(), incident.score(), incident.people(), plan.feasible(),
                plan.allocations().stream().map(a -> new Allocation(a.unitId(), a.people(),
                        a.route().travelMinutes())).toList(),
                plan.feasible() ? "Advisory plan only. A coordinator must review and confirm through the existing dispatch workflow."
                        : "No compatible reachable fleet covers the reported headcount in this snapshot. Escalate for coordinator review.");
    }
}
