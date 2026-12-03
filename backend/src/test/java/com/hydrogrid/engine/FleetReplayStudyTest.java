package com.hydrogrid.engine;

import org.junit.jupiter.api.Test;
import java.util.*;
import com.hydrogrid.engine.HydroEngine.*;
import static org.junit.jupiter.api.Assertions.*;

class FleetReplayStudyTest {
    @Test void pairedReplayIsDeterministicAndReportsTradeoffs() {
        var simulation = new DispatchSimulation(new HydroEngine());
        int criticalOld = 0, criticalNew = 0, servedOld = 0, servedNew = 0;
        for (int[] shape : new int[][]{{100,15,40,30},{150,12,70,50},{60,18,20,10}}) {
            for (long seed : new long[]{42,1337,7}) {
                var input = new ScenarioInput(seed,shape[0],shape[1],shape[2],shape[3]);
                var old = simulation.run(input);
                var batch = simulation.run(input,true);
                assertEquals(batch, simulation.run(input,true));
                assertEquals(old.incidents(),batch.incidents());
                assertEquals(old.units(),batch.units());
                assertEquals(old.baselineDispatches(),batch.baselineDispatches());
                assertEquals(old.hydroGridDispatches(),batch.hydroGridDispatches());
                var incidents = new HashMap<String,SimIncident>();
                for (var i : batch.incidents()) incidents.put(i.id(),i);
                var units = new HashMap<String,SimUnit>();
                for (var u : batch.units()) units.put(u.id(),u);
                var busy = new HashMap<String,Integer>();
                var groups = new HashMap<String,List<Dispatch>>();
                for (var d : batch.hydroGrid3Dispatches()) {
                    var i = incidents.get(d.incidentId());
                    var u = units.get(d.unitId());
                    assertTrue(d.dispatchMinute() >= i.availableMinute());
                    assertTrue(d.dispatchMinute() >= busy.getOrDefault(d.unitId(),0));
                    assertTrue(d.route().reachable());
                    assertTrue(Collections.disjoint(d.route().roadIds(),batch.summary().blockedRoadIds()));
                    if (i.medical() || i.hazard().equals("MEDICAL")) assertTrue(u.equipment().contains("MEDICAL"));
                    if (i.hazard().equals("FLOOD")) {
                        if (i.depthCm() >= 55) assertTrue(u.equipment().contains("BOAT"));
                        else assertTrue(u.equipment().contains("BOAT") || u.equipment().contains("HIGH_CLEARANCE"));
                    }
                    busy.put(d.unitId(),d.availableAgainMinute());
                    groups.computeIfAbsent(i.id(),k -> new ArrayList<>()).add(d);
                }
                int served = 0, critical = 0;
                for (var group : groups.values()) {
                    var i = incidents.get(group.getFirst().incidentId());
                    assertTrue(group.stream().mapToInt(d -> units.get(d.unitId()).capacity()).sum() >= i.people());
                    assertEquals(group.size(),group.stream().map(Dispatch::unitId).distinct().count());
                    assertEquals(1,group.stream().map(Dispatch::dispatchMinute).distinct().count());
                    if (group.stream().mapToInt(Dispatch::arrivalMinute).max().orElseThrow() <= batch.summary().horizonMinutes()) {
                        served++;
                        if (i.severity().equals("CRITICAL")) critical++;
                    }
                }
                assertEquals(served,batch.hydroGrid3().servedIncidents());
                assertEquals(critical,batch.hydroGrid3().criticalServed());
                assertEquals(shape[0], served + batch.hydroGrid3().unservedIncidents());
                criticalOld += old.hydroGrid3().criticalServed();
                criticalNew += critical;
                servedOld += old.hydroGrid3().servedIncidents();
                servedNew += served;
                System.out.printf(Locale.ROOT,"FLEET_STUDY seed=%d incidents=%d units=%d oldCritical=%d batchCritical=%d criticalTotal=%d oldServed=%d batchServed=%d oldMean=%s batchMean=%s%n",
                        seed,shape[0],shape[1],old.hydroGrid3().criticalServed(),critical,batch.hydroGrid3().criticalIncidents(),
                        old.hydroGrid3().servedIncidents(),served,old.hydroGrid3().averageResponseMinutes(),batch.hydroGrid3().averageResponseMinutes());
            }
        }
        System.out.printf(Locale.ROOT,"FLEET_STUDY_TOTAL oldCritical=%d batchCritical=%d oldServed=%d batchServed=%d%n",
                criticalOld,criticalNew,servedOld,servedNew);
    }
}
