package com.hydrogrid.engine;

import org.junit.jupiter.api.Test;
import java.util.*;
import com.hydrogrid.engine.HydroEngine.*;
import static org.junit.jupiter.api.Assertions.*;

class MultiUnitOptimizerTest {
    private final HydroEngine engine = new HydroEngine();
    private final MultiUnitOptimizer optimizer = new MultiUnitOptimizer(engine);
    private final String node = engine.graph().nodes().getFirst().id();

    private UnitInput unit(String id, int capacity, boolean available, String... equipment) {
        return new UnitInput(id, node, capacity, Set.of(equipment), available);
    }

    private IncidentInput flood(int people) {
        return new IncidentInput(people, false, false, 90, true, "FLOOD", 0);
    }

    @Test void combinesCapacityAndMinimizesUnitCount() {
        var plan = optimizer.plan(node, flood(18), List.of(
                unit("A", 10, true, "BOAT"), unit("B", 8, true, "BOAT"),
                unit("C", 4, true, "BOAT")), Set.of());
        assertTrue(plan.feasible());
        assertEquals(18, plan.allocated());
        assertEquals(2, plan.allocations().size());
        assertEquals(18, plan.allocations().stream().mapToInt(MultiUnitOptimizer.Allocation::people).sum());
    }

    @Test void excludesBusyAndIncompatibleUnits() {
        var plan = optimizer.plan(node, flood(12), List.of(
                unit("A", 8, true, "BOAT"), unit("B", 20, false, "BOAT"),
                unit("C", 20, true, "HIGH_CLEARANCE")), Set.of());
        assertFalse(plan.feasible());
        assertEquals(0, plan.allocated());
        assertTrue(plan.allocations().isEmpty());
    }

    @Test void rejectsDuplicateUnitIds() {
        var a = unit("A", 8, true, "BOAT");
        assertThrows(IllegalArgumentException.class,
                () -> optimizer.plan(node, flood(12), List.of(a, a), Set.of()));
    }

    @Test void deterministicTieBreak() {
        var a = unit("A", 8, true, "BOAT");
        var b = unit("B", 8, true, "BOAT");
        assertEquals(optimizer.plan(node, flood(5), List.of(a,b), Set.of()),
                optimizer.plan(node, flood(5), List.of(b,a), Set.of()));
        assertEquals("A", optimizer.plan(node, flood(5), List.of(b,a), Set.of())
                .allocations().getFirst().unitId());
    }
}
