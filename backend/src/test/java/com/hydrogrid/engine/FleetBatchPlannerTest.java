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

    @Test void acceptsBoundedNoncriticalDelayToPreserveSpecialist() {
        var engine = new HydroEngine();
        var planner = new FleetBatchPlanner(engine);
        var requests = List.of(
                new FleetBatchPlanner.Request("first", "rescue", new IncidentInput(4,false,false,0,false,"RESCUE",0)),
                new FleetBatchPlanner.Request("second", "medical", new IncidentInput(4,true,false,0,true,"MEDICAL",0)));
        var specialist = new UnitInput("A", "near", 4, Set.of("MEDICAL"), true);
        var general = new UnitInput("B", "far", 4, Set.of("HIGH_CLEARANCE"), true);
        java.util.function.BiFunction<String,String,Route> routes = (from,to) ->
                new Route(true,List.of(from,to),List.of(),List.of(),1,from.equals("near") ? 1 : 3);
        var plan = planner.plan(requests,List.of(specialist,general),routes);
        assertEquals(2,plan.size());
        assertEquals("B",plan.getFirst().plan().allocations().getFirst().unitId());
        assertEquals("A",plan.getLast().plan().allocations().getFirst().unitId());
        assertEquals(plan,planner.plan(requests,List.of(general,specialist),routes));
    }

    @Test void neverDelaysCriticalIncidentToImproveCoverage() {
        var planner = new FleetBatchPlanner(new HydroEngine());
        var requests = List.of(
                new FleetBatchPlanner.Request("first","rescue",new IncidentInput(4,false,false,0,true,"RESCUE",0)),
                new FleetBatchPlanner.Request("second","medical",new IncidentInput(4,true,false,0,true,"MEDICAL",0)));
        var specialist = new UnitInput("A","near",4,Set.of("MEDICAL"),true);
        var general = new UnitInput("B","far",4,Set.of("HIGH_CLEARANCE"),true);
        var plan = planner.plan(requests,List.of(specialist,general),(from,to) ->
                new Route(true,List.of(from,to),List.of(),List.of(),1,from.equals("near") ? 1 : 3));
        assertEquals(1,plan.size());
        assertEquals("A",plan.getFirst().plan().allocations().getFirst().unitId());
    }
}
