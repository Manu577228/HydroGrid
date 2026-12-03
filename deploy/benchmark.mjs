/*
 *  ╔══════════════════════════════════════════════════════════════════╗
 *  ║                                                                  ║
 *  ║              ███╗   ███╗ █████╗ ███╗   ██╗██╗   ██╗              ║
 *  ║              ████╗ ████║██╔══██╗████╗  ██║██║   ██║              ║
 *  ║              ██╔████╔██║███████║██╔██╗ ██║██║   ██║              ║
 *  ║              ██║╚██╔╝██║██╔══██║██║╚██╗██║██║   ██║              ║
 *  ║              ██║ ╚═╝ ██║██║  ██║██║ ╚████║╚██████╔╝              ║
 *  ║              ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝               ║
 *  ║                                                                  ║
 *  ║                            HYDRO GRID                            ║
 *  ║                                                                  ║
 *  ╠══════════════════════════════════════════════════════════════════╣
 *  ║                                                                  ║
 *  ║  AUTHOR     : Manu Bharadwaj                                     ║
 *  ║  GITHUB     : https://github.com/Manu577228                      ║
 *  ║  YOUTUBE    : https://www.youtube.com/@code-with-Bharadwaj       ║
 *  ║  PORTFOLIO  : https://manu-bharadwaj-portfolio.vercel.app/       ║
 *  ║  DEPLOYMENT : https://hydrogrid-response.vercel.app/             ║
 *  ║                                                                  ║
 *  ║  © 2026 Manu Bharadwaj. All rights reserved.                     ║
 *  ║                                                                  ║
 *  ╚══════════════════════════════════════════════════════════════════╝
 */

import { randomBytes, randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';

const base = process.env.HYDROGRID_BASE_URL ?? 'http://127.0.0.1:8080';
const session = randomUUID();
const request = async (path, body, headers) => {
  const response = await fetch(new URL(path, base), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${path} returned HTTP ${response.status}`);
  return response.json();
};

const { token } = await request('/api/auth/demo', { role: 'COORDINATOR' }, {
  'X-Demo-Session': session,
  'X-Demo-Owner': randomBytes(32).toString('hex'),
});
const headers = { Authorization: `Bearer ${token}` };
const inputs = { incidents: 100, units: 15, floodIntensity: 40, networkDisruption: 30 };
const seeds = [42, 1337, 7];
const scenarios = [
  { name: 'reference', ...inputs },
  { name: 'flood-surge', incidents: 150, units: 12, floodIntensity: 70, networkDisruption: 50 },
  { name: 'lighter-demand', incidents: 60, units: 18, floodIntensity: 20, networkDisruption: 10 },
];

function studyMetrics(result, metrics, dispatches, fleet = false) {
  const incidents = new Map(result.incidents.map((incident) => [incident.id, incident]));
  const units = new Map(result.units.map((unit) => [unit.id, unit]));
  const blocked = new Set(result.summary.blockedRoadIds);
  const assigned = new Map();
  let peopleReached = 0;
  const nextAvailable = new Map();
  const responseMinutes = [];
  let invalidAssignments = 0;
  for (const dispatch of dispatches) {
    const incident = incidents.get(dispatch.incidentId);
    const unit = units.get(dispatch.unitId);
    const medical = incident.medical || incident.hazard === 'MEDICAL';
    const deepFlood = incident.hazard === 'FLOOD' && incident.depthCm >= 55;
    const shallowFlood = incident.hazard === 'FLOOD' && !deepFlood;
    const boat = unit.equipment.includes('BOAT');
    if ((!fleet && assigned.has(incident.id)) || dispatch.dispatchMinute < incident.availableMinute
        || dispatch.dispatchMinute < (nextAvailable.get(unit.id) ?? 0)
        || !dispatch.route.reachable || dispatch.route.roadIds.some((road) => blocked.has(road))
        || (!fleet && unit.capacity < incident.people) || (medical && !unit.equipment.includes('MEDICAL'))
        || (deepFlood && !boat) || (shallowFlood && !boat && !unit.equipment.includes('HIGH_CLEARANCE'))) {
      invalidAssignments++;
    }
    const group = assigned.get(incident.id) ?? [];
    group.push(dispatch);
    assigned.set(incident.id, group);
    nextAvailable.set(unit.id, dispatch.availableAgainMinute);
  }
  for (const [id, group] of assigned) {
    const incident = incidents.get(id);
    const capacity = group.reduce((sum, d) => sum + units.get(d.unitId).capacity, 0);
    if (capacity < incident.people || new Set(group.map(d => d.unitId)).size !== group.length
        || new Set(group.map(d => d.dispatchMinute)).size !== 1) invalidAssignments++;
    const arrival = Math.max(...group.map(d => d.arrivalMinute));
    if (arrival <= result.summary.horizonMinutes) {
      responseMinutes.push(arrival - incident.createdMinute);
      peopleReached += incident.people;
    }
  }
  responseMinutes.sort((a, b) => a - b);
  if (responseMinutes.length !== metrics.servedIncidents) throw new Error('Replay totals do not match the arrival trace');
  const middle = Math.floor(responseMinutes.length / 2);
  const median = responseMinutes.length % 2 ? responseMinutes[middle]
    : (responseMinutes[middle - 1] + responseMinutes[middle]) / 2;
  return {
    ...metrics,
    medianResponseMinutes: responseMinutes.length ? median : null,
    p95ResponseMinutes: responseMinutes[Math.ceil(responseMinutes.length * 0.95) - 1] ?? null,
    invalidAssignments,
    peopleReached,
    responseMinutes,
  };
}

if (process.argv.includes('--study')) {
  const runs = [];
  for (const { name, ...scenario } of scenarios) {
    for (const seed of seeds) {
      const start = performance.now();
      const result = await request('/api/simulation', { seed, ...scenario }, headers);
      const requestMs = Math.round((performance.now() - start) * 100) / 100;
      runs.push({
        name, scenario: result.scenario, summary: result.summary, requestMs,
        fifo: studyMetrics(result, result.baseline, result.baselineDispatches),
        hydroGrid: studyMetrics(result, result.hydroGrid, result.hydroGridDispatches),
        hydroGrid3: studyMetrics(result, result.hydroGrid3, result.hydroGrid3Dispatches, true),
      });
    }
  }
  console.log(JSON.stringify({ schema: 2, runs }, null, 2));
} else {

  console.log('# HydroGrid dispatch benchmark');
  console.log('');
  console.log('100 synthetic reports, 15 units, 40% flood intensity, and 30% network disruption. The replay horizon is 120 minutes.');
  console.log('');
  console.log('| Seed | Strategy | Offline reports | Average response (min) | Critical served | Fleet utilization | Unserved |');
  console.log('| ---: | --- | ---: | ---: | ---: | ---: | ---: |');
  for (const seed of seeds) {
    const result = await request('/api/simulation', { seed, ...inputs }, headers);
    for (const [label, metrics] of [['FIFO', result.baseline], ['HydroGrid 2.0', result.hydroGrid], ['HydroGrid 3.0', result.hydroGrid3]]) {
      const average = metrics.averageResponseMinutes?.toFixed(2) ?? '—';
      const critical = `${metrics.criticalServed}/${metrics.criticalIncidents}`;
      const utilization = `${metrics.utilizationPercent.toFixed(2)}%`;
      console.log(`| ${seed} | ${label} | ${result.summary.offlineReports} | ${average} | ${critical} | ${utilization} | ${metrics.unservedIncidents} |`);
    }
  }
}
