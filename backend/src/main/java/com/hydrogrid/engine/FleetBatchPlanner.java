package com.hydrogrid.engine;

import java.util.*;
import com.hydrogrid.engine.HydroEngine.*;
import java.util.function.BiFunction;

/**
 * Bounded read-only batch heuristic. Preserve supplied priority order;
 * compare the ordinary greedy plan with alternatives excluding one of
 * its units. Prefer alternatives that allow more subsequent incidents
 * to be fully covered without delaying the current incident.
 * This is not a globally optimal solver or a reservation.
 */
public final class FleetBatchPlanner {
    private final MultiUnitOptimizer optimizer;
    public FleetBatchPlanner(HydroEngine engine) {
        optimizer = new MultiUnitOptimizer(engine);
    }
    public record Request(String id, String node, IncidentInput incident) {}
    public record Assignment(String incidentId, MultiUnitOptimizer.Plan plan) {}

    public List<Assignment> plan(List<Request> requests, List<UnitInput> units, Set<String> blockedRoads,
                                 HydroEngine engine) {
        return plan(requests, units, (from, to) -> engine.route(from, to, blockedRoads));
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
            var best = initial;
            // Bound lookahead to the next eight priority-ordered incidents.
            var later = requests.subList(i + 1, Math.min(requests.size(), i + 9));
            int bestCoverage = coverage(later, remaining(available, initial), routes);
            for (var allocation : initial.allocations()) {
                var subset = available.stream().filter(u -> !u.id().equals(allocation.unitId())).toList();
                var candidate = optimizer.plan(request.node(), request.incident(), subset, routes);
                if (!candidate.feasible() || arrival(candidate) > arrival(initial)
                        || candidate.allocations().size() > initial.allocations().size()) continue;
                int score = coverage(later, remaining(available, candidate), routes);
                if (score > bestCoverage) {
                    best = candidate;
                    bestCoverage = score;
                }
            }
            assignments.add(new Assignment(request.id(), best));
            available = remaining(available, best);
        }
        return List.copyOf(assignments);
    }

    private int coverage(List<Request> later, ArrayList<UnitInput> available,
                         BiFunction<String, String, Route> routes) {
        int count = 0;
        for (var request : later) {
            var plan = optimizer.plan(request.node(), request.incident(), available, routes);
            if (plan.feasible()) {
                count++;
                available = remaining(available, plan);
            }
        }
        return count;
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
