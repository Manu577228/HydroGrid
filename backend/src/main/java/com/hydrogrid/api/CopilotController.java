package com.hydrogrid.api;

import com.hydrogrid.api.Models.Incident;
import com.hydrogrid.api.Models.Status;
import com.hydrogrid.store.IncidentStore;
import com.hydrogrid.store.SessionStore;
import com.hydrogrid.store.ShelterStore;
import com.hydrogrid.store.SpatialGraph;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/copilot")
@PreAuthorize("hasRole('COORDINATOR')")
class CopilotController {
    private static final String SHELTERS = "shelter capacity";
    private static final String ROADS = "road closures";
    private static final String FLEET = "fleet availability";
    private static final String FLEET_PLAN = "global fleet plan";
    private static final String PRIORITIES = "incident priorities";
    private static final String INCIDENT = "incident explanation";
    private static final Pattern INCIDENT_ID = Pattern.compile(
            "(?<![a-f0-9])[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}(?![a-f0-9])");
    private static final Pattern FOLLOW_UP = Pattern.compile(
            "^(why|how|more details|tell me more|what next|how many|is that enough)[?.! ]*$");
    private static final Pattern SCOPED_FOLLOW_UP = Pattern.compile(
            "\\b(that report|that incident|this report|this incident|its route|its allocation|reach it|cover it)\\b");

    private final IncidentStore incidents;
    private final ShelterStore shelters;
    private final SessionStore sessions;
    private final SpatialGraph graph;
    private final GroqCopilot groq;
    private final TransactionTemplate snapshot;

    CopilotController(IncidentStore incidents, ShelterStore shelters, SessionStore sessions, SpatialGraph graph,
                      GroqCopilot groq, PlatformTransactionManager transactions) {
        this.incidents = incidents;
        this.shelters = shelters;
        this.sessions = sessions;
        this.graph = graph;
        this.groq = groq;
        this.snapshot = new TransactionTemplate(transactions);
        this.snapshot.setReadOnly(true);
        this.snapshot.setIsolationLevel(TransactionDefinition.ISOLATION_REPEATABLE_READ);
    }

    record Priority(UUID incidentId, String severity, int score, int people, boolean medical,
                    boolean vulnerable, boolean immediateDanger) {}
    record Briefing(String mode, Instant generatedAt, int openIncidents, int unassignedIncidents,
                    int criticalUnassigned, int availableUnits, int availableSeats, int shelterPlaces,
                    int blockedRoads, List<Priority> priorities, List<String> closedSegments, String advisory,
                    int shelterLocations) {}
    record Allocation(String unitId, int people, double travelMinutes) {}
    record Explanation(UUID incidentId, String severity, int score, int people, boolean feasible,
                       List<Allocation> allocations, String advisory) {}
    record Summary(String mode, Briefing briefing, String narrative, String model) {}
    record ChatRequest(@NotBlank @Size(max = 300) String question, @Size(max = 30) String contextTopic,
                       UUID contextIncidentId) {}
    record ChatReply(String mode, Instant generatedAt, String answer, String model, String topic, UUID incidentId,
                     List<Priority> references, Explanation allocation, String reviewSuggestion) {}
    private record IncidentBrief(Priority priority, Explanation allocation) {}

    @PostMapping("/chat")
    public ChatReply chat(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody ChatRequest request) {
        UUID session = OperationsController.session(jwt);
        String question = request.question().strip().toLowerCase(Locale.ROOT);
        String topic = chatTopic(question, request.contextTopic());
        if (FLEET_PLAN.equals(topic)) {
            // Local facts only; no workspace identifiers or allocation details sent to the provider.
            var result = Objects.requireNonNull(snapshot.execute(status -> {
                var plan = incidents.fleetAdvisory(session);
                var pending = incidents.list(session, false).stream()
                        .collect(java.util.stream.Collectors.toMap(Incident::id, i -> i));
                var covered = plan.assignments().stream().map(a -> pending.get(UUID.fromString(a.incidentId())))
                        .filter(Objects::nonNull).toList();
                var uncovered = plan.unplannedIncidentIds().stream().map(id -> pending.get(UUID.fromString(id)))
                        .filter(Objects::nonNull).toList();
                long criticalCovered = covered.stream().filter(i -> "CRITICAL".equals(i.severity())).count();
                long criticalUnplanned = uncovered.stream().filter(i -> "CRITICAL".equals(i.severity())).count();
                var refs = java.util.stream.Stream.concat(uncovered.stream(), covered.stream())
                        .limit(5).map(CopilotController::priority).toList();
                int allocatedUnits = plan.assignments().stream().mapToInt(a -> a.plan().allocations().size()).sum();
                String answer = ("Global fleet advisory: %d of %d considered reports have a complete allocation. "
                        + "%d of %d available units are proposed. Critical reports covered: %d; critical reports unplanned: %d. "
                        + "Unplanned reports: %d; outside planning limit: %d. "
                        + "This is a snapshot, not a reservation or dispatch. Review the command center global fleet advisory for full vehicle allocations.")
                        .formatted(covered.size(), plan.considered(), allocatedUnits, plan.availableUnits(),
                                criticalCovered, criticalUnplanned, uncovered.size(), plan.omittedIncidents());
                return new ChatReply("DETERMINISTIC", plan.generatedAt(), answer + "\nHuman review required. Exercise only.",
                        null, FLEET_PLAN, null, refs, null, null);
            }));
            return result;
        }
        UUID requested = incidentId(question, topic, request.contextIncidentId());
        if (requested != null) {
            var result = Objects.requireNonNull(snapshot.execute(status -> {
                Incident incident = incidents.detail(session, requested);
                return new IncidentBrief(priority(incident), explanation(session, incident));
            }));
            var facts = result.priority();
            String answer = ("%s severity. Triage score %d. %d people reported. "
                    + "Medical need: %s. Vulnerability: %s. Immediate danger: %s.")
                    .formatted(facts.severity(), facts.score(), facts.people(), yesNo(facts.medical()),
                            yesNo(facts.vulnerable()), yesNo(facts.immediateDanger()));
            return reply(Instant.now(), answer, INCIDENT, requested, List.of(facts), result.allocation());
        }
        if (topic == null || INCIDENT.equals(topic)) {
            return new ChatReply("DETERMINISTIC", Instant.now(),
                    "Ask about incident priorities, fleet availability, global fleet planning, shelter capacity or blocked roads. Choose an incident reference to review its allocation.",
                    null, null, null, List.of(), null, null);
        }
        Briefing briefing = Objects.requireNonNull(snapshot.execute(status -> briefingFor(session)));
        var references = PRIORITIES.equals(topic) ? briefing.priorities().stream().limit(5).toList() : List.<Priority>of();
        return reply(briefing.generatedAt(), aggregateAnswer(topic, briefing), topic, null, references, null);
    }

    private static String yesNo(boolean present) {
        return present ? "yes" : "no";
    }

    private static String chatTopic(String question, String context) {
        if (question.contains("global fleet") || question.contains("fleet plan") || question.contains("fleet coverage")) return FLEET_PLAN;
        if (question.contains("shelter") || question.contains("admission")) return SHELTERS;
        if (SCOPED_FOLLOW_UP.matcher(question).find()) return INCIDENT;
        if (question.contains("road") || question.contains("route") || question.contains("reach")) return ROADS;
        if (question.contains("unit") || question.contains("fleet") || question.contains("vehicle")
                || question.contains("seat") || question.contains("allocation")) return FLEET;
        if (question.contains("priorit") || question.contains("critical") || question.contains("incident")
                || question.contains("brief") || question.contains("summary")) return PRIORITIES;
        if (FOLLOW_UP.matcher(question).matches() && context != null) {
            return switch (context) {
                case SHELTERS, ROADS, FLEET, FLEET_PLAN, PRIORITIES, INCIDENT -> context;
                default -> null;
            };
        }
        return null;
    }

    private static UUID incidentId(String question, String topic, UUID context) {
        var reference = INCIDENT_ID.matcher(question);
        if (reference.find()) return UUID.fromString(reference.group());
        if (context == null || SHELTERS.equals(topic)) return null;
        if (INCIDENT.equals(topic) || ROADS.equals(topic) || FLEET.equals(topic)) return context;
        return null;
    }

    private static String aggregateAnswer(String topic, Briefing briefing) {
        return switch (topic) {
            case SHELTERS -> "Available shelter places: %d across %d shelter locations. Places measure remaining admission capacity."
                    .formatted(briefing.shelterPlaces(), briefing.shelterLocations());
            case ROADS -> "Blocked roads: " + briefing.blockedRoads() + ". Review the operating map for alternatives."
                    + (briefing.closedSegments().isEmpty() ? "" : "\nClosed segments:\n- "
                    + String.join("\n- ", briefing.closedSegments()));
            case FLEET -> "Available units: %d. Total seats: %d. Check compatibility and reachability per incident."
                    .formatted(briefing.availableUnits(), briefing.availableSeats());
            case PRIORITIES -> "Open incidents: %d. Unassigned: %d. Critical unassigned: %d. Pending references are ordered by triage score."
                    .formatted(briefing.openIncidents(), briefing.unassignedIncidents(), briefing.criticalUnassigned());
            default -> throw new IllegalArgumentException("Unknown exercise briefing topic");
        };
    }

    private ChatReply reply(Instant generatedAt, String answer, String topic, UUID incidentId,
                            List<Priority> references, Explanation allocation) {
        var review = reviewedAdvisory(topic);
        return new ChatReply(review.isPresent() ? "GROQ" : "DETERMINISTIC", generatedAt,
                answer + "\nHuman review required. Exercise only.",
                review.map(GroqCopilot.Advisory::model).orElse(null), topic, incidentId, references, allocation,
                review.map(GroqCopilot.Advisory::text).orElse(null));
    }

    static List<String> reviewOptions(String topic) {
        return switch (topic) {
            case SHELTERS -> List.of("Verify remaining admission places at individual shelters before confirming a reservation.",
                    "Review existing reservations and accessible shelter options.");
            case ROADS -> List.of("Check affected segments on the operating map before reviewing a route.",
                    "Recheck route feasibility against the current hazard snapshot.");
            case FLEET -> List.of("Review equipment compatibility and reachable capacity for each pending incident.",
                    "Compare available fleet capacity with reported headcounts using the allocation planner.");
            case PRIORITIES -> List.of("Review the highest-ranked pending reports and their triage factors.",
                    "Check compatible reachable rescue capacity before confirming any assignment.");
            case INCIDENT -> List.of("Review the reported conditions and triage factors for this incident.",
                    "Compare reachable capacity and equipment before reviewing this allocation.");
            default -> List.of("Review pending reports alongside available fleet and shelter capacity.",
                    "Check current road closures before reviewing rescue plans.");
        };
    }

    static Optional<String> approvedReview(String selection, List<String> options) {
        return switch (selection.strip()) {
            case "A" -> Optional.of(options.get(0));
            case "B" -> Optional.of(options.get(1));
            default -> Optional.empty();
        };
    }

    private Optional<GroqCopilot.Advisory> reviewedAdvisory(String topic) {
        var options = reviewOptions(topic);
        // The provider receives only a fixed topic and approved choices, even when the request contains private text.
        return groq.selectReview(topic, options)
                .flatMap(a -> approvedReview(a.text(), options).map(text -> new GroqCopilot.Advisory(a.model(), text)));
    }

    @GetMapping("/summary")
    public Summary summary(@AuthenticationPrincipal Jwt jwt) {
        UUID session = OperationsController.session(jwt);
        Briefing briefing = Objects.requireNonNull(snapshot.execute(status -> briefingFor(session)));
        var review = reviewedAdvisory("overview");
        return new Summary(review.isPresent() ? "GROQ" : "DETERMINISTIC", briefing,
                review.map(GroqCopilot.Advisory::text).orElse(briefing.advisory()),
                review.map(GroqCopilot.Advisory::model).orElse(null));
    }

    @GetMapping("/briefing")
    @Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
    public Briefing briefing(@AuthenticationPrincipal Jwt jwt) {
        return briefingFor(OperationsController.session(jwt));
    }

    private Briefing briefingFor(UUID session) {
        var open = incidents.list(session, false).stream().filter(i -> i.status() != Status.RESOLVED).toList();
        var pending = open.stream().filter(i -> i.status() == Status.REPORTED).toList();
        var units = incidents.units(session).stream().filter(unit -> "AVAILABLE".equals(unit.status())).toList();
        var priorities = pending.stream().limit(10).map(CopilotController::priority).toList();
        var shelterList = shelters.list(session);
        var hazard = graph.snapshot(sessions.intensity(session));
        var labels = new HashMap<String, String>();
        hazard.nodes().forEach(node -> labels.put(node.id(), node.label()));
        var closedSegments = hazard.roads().stream().filter(road -> hazard.blockedRoadIds().contains(road.id()))
                .map(road -> labels.getOrDefault(road.from(), road.from()) + " — " + labels.getOrDefault(road.to(), road.to()))
                .sorted().limit(20).toList();
        return new Briefing("DETERMINISTIC", Instant.now(), open.size(), pending.size(),
                (int) pending.stream().filter(incident -> "CRITICAL".equals(incident.severity())).count(),
                units.size(), units.stream().mapToInt(unit -> unit.capacity()).sum(),
                shelterList.stream().mapToInt(shelter -> shelter.available()).sum(), hazard.blockedRoadIds().size(),
                priorities, closedSegments,
                "Exercise snapshot only. Review priority reports and verify conditions before dispatch. Available seats do not imply compatible or reachable capacity.",
                shelterList.size());
    }

    private static Priority priority(Incident incident) {
        return new Priority(incident.id(), incident.severity(), incident.score(), incident.people(), incident.medical(),
                incident.vulnerable(), incident.immediateDanger());
    }

    @GetMapping("/incidents/{id}")
    @Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
    public Explanation explain(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        UUID session = OperationsController.session(jwt);
        return explanation(session, incidents.detail(session, id));
    }

    private Explanation explanation(UUID session, Incident incident) {
        UUID id = incident.id();
        if (incident.status() != Status.REPORTED) {
            return new Explanation(id, incident.severity(), incident.score(), incident.people(), false,
                    List.of(), "Incident is already assigned or resolved. Review its mission status.");
        }
        var plan = incidents.multiUnitPlan(session, id);
        return new Explanation(id, incident.severity(), incident.score(), incident.people(), plan.feasible(),
                plan.allocations().stream().map(entry -> new Allocation(entry.unitId(), entry.people(),
                        entry.route().travelMinutes())).toList(),
                plan.feasible() ? "Advisory plan only. A coordinator must review and confirm through the existing dispatch workflow."
                        : "No compatible reachable fleet covers the reported headcount in this snapshot. Escalate for coordinator review.");
    }
}
