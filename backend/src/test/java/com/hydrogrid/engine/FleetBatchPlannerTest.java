package com.hydrogrid.engine;

import org.junit.jupiter.api.Test;
import java.util.*;
import com.hydrogrid.engine.HydroEngine.*;
import static org.junit.jupiter.api.Assertions.*;

class FleetBatchPlannerTest {
    @Test void preservesSpecialistWithoutDelayingEarlierIncident() {
        var engine = new HydroEngine();
        var node = engine.graph().nodes().getFirst().id();
        var requests = List.of(
                new FleetBatchPlanner.Request("first", node, new IncidentInput(4,false,false,0,false,"RESCUE",0)),
                new FleetBatchPlanner.Request("second", node, new IncidentInput(4,true,false,0,false,"MEDICAL",0)));
        var medical = new UnitInput("A", node, 4, Set.of("MEDICAL"), true);
        var general = new UnitInput("B", node, 4, Set.of("HIGH_CLEARANCE"), true);
        var planner = new FleetBatchPlanner(engine);
        var plan = planner.plan(requests, List.of(medical,general), Set.of(), engine);
        assertEquals(2, plan.size());
        assertEquals("B", plan.getFirst().plan().allocations().getFirst().unitId());
        assertEquals("A", plan.getLast().plan().allocations().getFirst().unitId());
        assertEquals(plan, planner.plan(requests, List.of(general,medical), Set.of(), engine));
    }
}
