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
    private final GroqCopilot groq;
    private final org.springframework.transaction.support.TransactionTemplate snapshot;

    CopilotController(IncidentStore incidents, ShelterStore shelters, SessionStore sessions, SpatialGraph graph, GroqCopilot groq,
                      org.springframework.transaction.PlatformTransactionManager transactions) {
        this.incidents = incidents;
        this.shelters = shelters;
        this.sessions = sessions;
        this.graph = graph;
        this.groq = groq;
        this.snapshot = new org.springframework.transaction.support.TransactionTemplate(transactions);
        this.snapshot.setReadOnly(true);
        this.snapshot.setIsolationLevel(org.springframework.transaction.TransactionDefinition.ISOLATION_REPEATABLE_READ);
    }

    record Priority(UUID incidentId, String severity, int score, int people, boolean medical,
                    boolean vulnerable, boolean immediateDanger) {}
    record Briefing(String mode, Instant generatedAt, int openIncidents, int unassignedIncidents,
                    int criticalUnassigned, int availableUnits, int availableSeats,
                    int shelterPlaces, int blockedRoads, List<Priority> priorities, List<String> closedSegments, String advisory) {}
    record Allocation(String unitId, int people, double travelMinutes) {}
    record Explanation(UUID incidentId, String severity, int score, int people, boolean feasible,
                       List<Allocation> allocations, String advisory) {}

    record Summary(String mode, Briefing briefing, String narrative, String model) {}

    record ChatRequest(@jakarta.validation.constraints.NotBlank
                       @jakarta.validation.constraints.Size(max = 300) String question, @jakarta.validation.constraints.Size(max = 30) String contextTopic) {}
    record ChatReply(String mode, Instant generatedAt, String answer, String model, String topic) {}

    @PostMapping("/chat")
    public ChatReply chat(@AuthenticationPrincipal Jwt jwt,
                          @jakarta.validation.Valid @RequestBody ChatRequest request) {
        Briefing b = java.util.Objects.requireNonNull(snapshot.execute(status -> briefing(jwt)));
        String q = request.question().toLowerCase(java.util.Locale.ROOT);
        if (java.util.Set.of("why?", "why", "more details", "what next?", "what next").contains(q.strip())) {
            q = request.contextTopic() == null ? "" : request.contextTopic();
        }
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
            answer = "Blocked roads: " + b.blockedRoads() + ". Review the operating map for alternative routes."
                    + (b.closedSegments().isEmpty() ? "" : "\nClosed segments:\n- " + String.join("\n- ", b.closedSegments()));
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
            if (!b.priorities().isEmpty()) {
                answer += "\nTop pending incidents (ranked by triage score):";
                for (Priority p : b.priorities().stream().limit(5).toList()) {
                    answer += "\n- " + p.incidentId() + ": " + p.severity() + ", score " + p.score()
                            + ", people " + p.people() + (p.medical() ? ", medical" : "")
                            + (p.vulnerable() ? ", vulnerable" : "") + (p.immediateDanger() ? ", immediate danger" : "");
                }
            }
        } else {
            return new ChatReply("DETERMINISTIC", b.generatedAt(),
                    "Ask about incident priorities, fleet availability, shelter capacity or blocked roads.", null, null);
        }
        var narrative = reviewedAdvisory(topic, facts);
        return new ChatReply(narrative.isPresent() ? "GROQ" : "DETERMINISTIC", b.generatedAt(),
                answer + (narrative.isPresent() ? "\n\nAI commentary (verify against the snapshot): " + narrative.get().text() : "")
                        + "\nHuman review required. Exercise only.", narrative.map(GroqCopilot.Advisory::model).orElse(null), topic);
    }

    static List<String> reviewOptions(String topic) {
        return switch (topic) {
            case "shelter capacity" -> List.of("Verify remaining admission places at individual shelters before confirming a reservation.", "Review existing reservations and accessible shelter options.");
            case "road closures" -> List.of("Check affected segments on the operating map before reviewing a route.", "Recheck route feasibility against the current hazard snapshot.");
            case "fleet availability" -> List.of("Review equipment compatibility and reachable capacity for each pending incident.", "Compare available fleet capacity with reported headcounts using the allocation planner.");
            case "incident priorities" -> List.of("Review the highest-ranked pending reports and their triage factors.", "Check compatible reachable rescue capacity before confirming any assignment.");
            default -> List.of("Review pending reports alongside available fleet and shelter capacity.", "Check current road closures before reviewing rescue plans.");
        };
    }

    static java.util.Optional<String> approvedReview(String selection, List<String> options) {
        return switch (selection.strip()) {
            case "A" -> java.util.Optional.of(options.get(0));
            case "B" -> java.util.Optional.of(options.get(1));
            default -> java.util.Optional.empty();
        };
    }

    private java.util.Optional<GroqCopilot.Advisory> reviewedAdvisory(String topic, Object facts) {
        var options = reviewOptions(topic);
        return groq.selectReview(java.util.Map.of("topic", topic, "facts", facts,
                "metricDefinition", "shelterPlaces counts remaining admission places, not shelter sites",
                "A", options.get(0), "B", options.get(1)))
                .flatMap(a -> approvedReview(a.text(), options)
                        .map(text -> new GroqCopilot.Advisory(a.model(), text)));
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
        var narrative = reviewedAdvisory("overview", aggregate);
        return new Summary(narrative.isPresent() ? "GROQ" : "DETERMINISTIC", b,
                narrative.map(GroqCopilot.Advisory::text).orElse(b.advisory()), narrative.map(GroqCopilot.Advisory::model).orElse(null));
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
        var hazard = graph.snapshot(sessions.intensity(session));
        var labels = new java.util.HashMap<String, String>();
        hazard.nodes().forEach(n -> labels.put(n.id(), n.label()));
        var closedSegments = hazard.roads().stream().filter(r -> hazard.blockedRoadIds().contains(r.id()))
                .map(r -> labels.getOrDefault(r.from(), r.from()) + " — " + labels.getOrDefault(r.to(), r.to()))
                .sorted().limit(20).toList();
        return new Briefing("DETERMINISTIC", Instant.now(), open.size(), pending.size(),
                (int) pending.stream().filter(i -> "CRITICAL".equals(i.severity())).count(),
                units.size(), units.stream().mapToInt(u -> u.capacity()).sum(),
                shelters.list(session).stream().mapToInt(s -> s.available()).sum(),
                hazard.blockedRoadIds().size(), priorities, closedSegments,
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
