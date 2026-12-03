package com.hydrogrid.engine;

import java.util.*;
import com.hydrogrid.engine.HydroEngine.*;

/**
 * Read-only single-incident fleet planner. Minimizes last arrival time,
 * then number of units. Never reserves or dispatches a unit.
 */
public final class MultiUnitOptimizer {
    private final HydroEngine engine;

    public MultiUnitOptimizer(HydroEngine engine) {
        this.engine = Objects.requireNonNull(engine);
    }

    public record Allocation(String unitId, int people, Route route) {}
    public record Plan(boolean feasible, int requested, int allocated,
                       List<Allocation> allocations) {}
    private record Eligible(UnitInput unit, Route route) {}

    public Plan plan(String node, IncidentInput incident, List<UnitInput> units,
                     Set<String> blockedRoads) {
        return plan(node, incident, units, (from, to) -> engine.route(from, to, blockedRoads));
    }

    Plan plan(String node, IncidentInput incident, List<UnitInput> units,
              java.util.function.BiFunction<String, String, Route> routes) {
        var eligible = new ArrayList<Eligible>();
        var ids = new HashSet<String>();
        // Reuse the existing equipment and reachability rules with one seat.
        var probe = new IncidentInput(1, incident.medical(), incident.vulnerable(),
                incident.depthCm(), incident.immediateDanger(), incident.hazard(),
                incident.waitingMinutes());
        for (UnitInput unit : units) {
            if (!ids.add(unit.id())) {
                throw new IllegalArgumentException("Duplicate unit ID");
            }
            var match = engine.match(node, probe, List.of(unit), routes, true);
            if (!match.candidates().isEmpty()) {
                eligible.add(new Eligible(unit, match.candidates().getFirst().route()));
            }
        }
        eligible.sort(Comparator.comparingDouble((Eligible e) -> e.route().travelMinutes())
                .thenComparing(e -> e.unit().id()));
        int remaining = incident.people();
        int end = 0;
        while (end < eligible.size() && remaining > 0) {
            double arrival = eligible.get(end).route().travelMinutes();
            do {
                remaining -= Math.min(remaining, eligible.get(end).unit().capacity());
                end++;
            } while (end < eligible.size()
                    && Double.compare(eligible.get(end).route().travelMinutes(), arrival) == 0);
        }
        if (remaining > 0) {
            return new Plan(false, incident.people(), 0, List.of());
        }
        var pool = new ArrayList<>(eligible.subList(0, end));
        pool.sort(Comparator.comparingInt((Eligible e) -> e.unit().capacity()).reversed()
                .thenComparingDouble(e -> e.route().travelMinutes())
                .thenComparing(e -> e.unit().id()));
        remaining = incident.people();
        var allocations = new ArrayList<Allocation>();
        for (Eligible e : pool) {
            if (remaining == 0) break;
            int seats = Math.min(remaining, e.unit().capacity());
            allocations.add(new Allocation(e.unit().id(), seats, e.route()));
            remaining -= seats;
        }
        return new Plan(true, incident.people(), incident.people(), List.copyOf(allocations));
    }
}
