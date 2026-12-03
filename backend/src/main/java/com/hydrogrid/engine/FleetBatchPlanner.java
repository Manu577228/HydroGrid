package com.hydrogrid.engine;

import java.util.*;
import com.hydrogrid.engine.HydroEngine.*;
import java.util.function.BiFunction;

/**
 * Bounded read-only batch heuristic. Preserve supplied priority order;
 * use a bounded beam across feasible alternatives, preferring critical
 * coverage, total coverage, then lower summed last-arrival times.
 * Never delay a critical incident relative to its fastest plan; allow
 * up to two minutes of slack for other incidents in this experiment.
 * This is not a globally optimal solver or a reservation.
 */
public final class FleetBatchPlanner {
    private static final int BEAM_WIDTH = 8;
    private static final int LOOKAHEAD = 8;
    private final MultiUnitOptimizer optimizer;
    private final HydroEngine engine;
    public FleetBatchPlanner(HydroEngine engine) {
        this.engine = Objects.requireNonNull(engine);
        optimizer = new MultiUnitOptimizer(engine);
    }
    public record Request(String id, String node, IncidentInput incident, boolean critical) {
        public Request(String id, String node, IncidentInput incident) {
            this(id, node, incident, incident.immediateDanger() || incident.depthCm() >= 100);
        }
    }
    public record Assignment(String incidentId, MultiUnitOptimizer.Plan plan) {}

    public List<Assignment> plan(List<Request> requests, List<UnitInput> units, Set<String> blockedRoads,
                                 HydroEngine engine) {
        var cache = new HashMap<String, Map<String, Route>>();
        return plan(requests, units, (from, to) -> cache.computeIfAbsent(from, k -> new HashMap<>())
                .computeIfAbsent(to, k -> engine.route(from, to, blockedRoads)));
    }

    List<Assignment> plan(List<Request> requests, List<UnitInput> units,
                          BiFunction<String, String, Route> routes) {
        if (requests.size() > 250 || units.size() > 40)
            throw new IllegalArgumentException("Maximum 250 requests and 40 units");
        var ids = new HashSet<String>();
        for (var request : requests)
            if (!ids.add(request.id())) throw new IllegalArgumentException("Duplicate request ID");
        ids.clear();
        for (var unit : units)
            if (!ids.add(unit.id())) throw new IllegalArgumentException("Duplicate unit ID");
        var available = new ArrayList<>(units);
        var assignments = new ArrayList<Assignment>();
        for (int i = 0; i < requests.size() && !available.isEmpty(); i++) {
            var request = requests.get(i);
            var initial = optimizer.plan(request.node(), request.incident(), available, routes);
            if (!initial.feasible()) continue;
            var best = select(requests.subList(i, Math.min(requests.size(), i + LOOKAHEAD + 1)),
                    available, routes);
            assignments.add(new Assignment(request.id(), best));
            available = remaining(available, best);
        }
        return List.copyOf(assignments);
    }

    private record State(ArrayList<UnitInput> available, MultiUnitOptimizer.Plan first,
                         int critical, int covered, double arrivalSum) {}

    private MultiUnitOptimizer.Plan select(List<Request> window, ArrayList<UnitInput> units,
                                           BiFunction<String, String, Route> routes) {
        var beam = List.of(new State(units, null, 0, 0, 0));
        var ranking = Comparator.comparingInt(State::critical).reversed()
                .thenComparing(Comparator.comparingInt(State::covered).reversed())
                .thenComparingDouble(State::arrivalSum);
        for (var request : window) {
            var next = new ArrayList<State>();
            boolean critical = request.critical() || "CRITICAL".equals(engine.triage(request.incident()).severity());
            for (var state : beam) {
                var initial = optimizer.plan(request.node(), request.incident(), state.available(), routes);
                if (!initial.feasible()) {
                    next.add(state);
                    continue;
                }
                var candidates = new LinkedHashSet<MultiUnitOptimizer.Plan>();
                candidates.add(initial);
                for (var allocation : initial.allocations()) {
                    var subset = state.available().stream()
                            .filter(u -> !u.id().equals(allocation.unitId())).toList();
                    var candidate = optimizer.plan(request.node(), request.incident(), subset, routes);
                    if (candidate.feasible()
                            && arrival(candidate) <= arrival(initial) + (critical ? 0 : 2)
                            && candidate.allocations().size() <= initial.allocations().size())
                        candidates.add(candidate);
                }
                for (var candidate : candidates) {
                    next.add(new State(remaining(state.available(), candidate),
                            state.first() == null ? candidate : state.first(),
                            state.critical() + (critical ? 1 : 0), state.covered() + 1,
                            state.arrivalSum() + arrival(candidate)));
                }
            }
            // Stable sorting preserves deterministic candidate generation order on ties.
            next.sort(ranking);
            beam = List.copyOf(next.subList(0, Math.min(BEAM_WIDTH, next.size())));
        }
        return beam.getFirst().first();
    }

    private static ArrayList<UnitInput> remaining(List<UnitInput> units, MultiUnitOptimizer.Plan plan) {
        var used = new HashSet<String>();
        for (var allocation : plan.allocations()) used.add(allocation.unitId());
        var remaining = new ArrayList<UnitInput>();
        for (var unit : units) if (!used.contains(unit.id())) remaining.add(unit);
        return remaining;
    }

    private static double arrival(MultiUnitOptimizer.Plan plan) {
        return plan.allocations().stream().mapToDouble(a -> a.route().travelMinutes()).max().orElse(0);
    }
}
