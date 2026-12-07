/*
 * ╔═════════════════════════════════════════════════════════════════════════════════════╗
 * ║                                                                                     ║
 * ║  █   █  ███  █   █ █   █     ████  █   █  ███  ████   ███  ████  █   █  ███    ███  ║
 * ║  ██ ██ █   █ ██  █ █   █     █   █ █   █ █   █ █   █ █   █ █   █ █   █ █   █     █  ║
 * ║  █ █ █ █████ █ █ █ █   █     ████  █████ █████ ████  █████ █   █ █ █ █ █████     █  ║
 * ║  █   █ █   █ █  ██ █   █     █   █ █   █ █   █ █  █  █   █ █   █ ██ ██ █   █ █   █  ║
 * ║  █   █ █   █ █   █  ███      ████  █   █ █   █ █   █ █   █ ████  █   █ █   █  ███   ║
 * ║                                                                                     ║
 * ║  HYDROGRID    — Designed & Developed                                                ║
 * ║                                                                                     ║
 * ║  AUTHOR    : Manu Bharadwaj                                                         ║
 * ║  GITHUB    : https://github.com/Manu577228                                          ║
 * ║  YOUTUBE   : https://www.youtube.com/@code-with-Bharadwaj                           ║
 * ║  PORTFOLIO : https://manu-bharadwaj-portfolio.vercel.app/                           ║
 * ║                                                                                     ║
 * ║  © 2026 Manu Bharadwaj. All rights reserved.                                        ║
 * ║                                                                                     ║
 * ╚═════════════════════════════════════════════════════════════════════════════════════╝
 */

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

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartNoAxesCombined, Download } from 'lucide-react'
import type { Simulation, SimulationDispatch, SimulationMetrics } from '../types'
import { Button, PanelTitle } from './ui'

import './benchmark.css'

function formatMinutes(value: number | null) { return value === null ? '—' : value.toFixed(1) + ' min' }
function median(values: number[]) {
  if (!values.length) return null
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle]
}
function responseDetails(result: Simulation, dispatches: SimulationDispatch[]) {
  const records = new Map(result.incidents.map((incident) => [incident.id, incident]))
  const responses: number[] = []
  const criticalWaits: number[] = []
  const finalArrivals = new Map<string, SimulationDispatch>()
  for (const dispatch of dispatches) {
    if (dispatch.arrivalMinute >= (finalArrivals.get(dispatch.incidentId)?.arrivalMinute ?? -1)) finalArrivals.set(dispatch.incidentId, dispatch)
  }
  let people = 0
  for (const dispatch of finalArrivals.values()) {
    const incident = records.get(dispatch.incidentId)
    if (!incident || dispatch.arrivalMinute > result.summary.horizonMinutes) continue
    people += incident.people
    responses.push(dispatch.arrivalMinute - incident.createdMinute)
    if (incident.severity === 'CRITICAL') criticalWaits.push(dispatch.dispatchMinute - incident.createdMinute)
  }
  return { people, response: formatMinutes(median(responses)), criticalWait: formatMinutes(median(criticalWaits)) }
}
function percent(value: number) { return value.toFixed(1) + '%' }
function criticalCoverage(metrics: SimulationMetrics) {
  return metrics.criticalIncidents ? metrics.criticalServedPercent : null
}
const metrics: { label: string; value: (metrics: SimulationMetrics) => string | number }[] = [
  { label: 'Average response time', value: (result) => formatMinutes(result.averageResponseMinutes) },
  { label: 'Critical incidents served', value: (result) => result.criticalIncidents > 0
    ? result.criticalServed + ' / ' + result.criticalIncidents + ' (' + percent(result.criticalServedPercent) + ')'
    : 'No critical reports' },
  { label: 'Resource utilization', value: (result) => percent(result.utilizationPercent) },
  { label: 'Unserved incidents', value: (result) => result.unservedIncidents },
  { label: 'All incidents served', value: (result) => result.servedIncidents },
]

function download(result: Simulation) {
  const href = URL.createObjectURL(new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = href
  link.download = 'hydrogrid-seed-' + result.scenario.seed + '.json'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(href), 500)
}

export function Benchmark({ result }: { result: Simulation }) {
  const fifo = responseDetails(result, result.baselineDispatches)
  const hydroGrid = responseDetails(result, result.hydroGridDispatches)
  const fleet = result.hydroGrid3Dispatches ? responseDetails(result, result.hydroGrid3Dispatches) : undefined
  const points = [
    { name: 'Critical served', FIFO: criticalCoverage(result.baseline), HydroGrid: criticalCoverage(result.hydroGrid), Fleet: result.hydroGrid3 && criticalCoverage(result.hydroGrid3) },
    { name: 'Units utilized', FIFO: result.baseline.utilizationPercent, HydroGrid: result.hydroGrid.utilizationPercent, Fleet: result.hydroGrid3?.utilizationPercent },
  ]
  return <section className="panel benchmark" aria-label="Dispatch strategy comparison">
    <PanelTitle icon={<ChartNoAxesCombined size={18} />} title="Dispatch strategy comparison" detail={'Seed ' + result.scenario.seed + ' · ' + result.scenario.incidents + ' incidents · ' + result.scenario.units + ' units'} actions={<Button variant="outline" size="sm" onClick={() => download(result)}><Download size={15} /> Export JSON</Button>} />
    <div className="benchmark-strategies">
      {[{ name: 'FIFO', description: 'Arrival order', metrics: result.baseline, tone: 'fifo' },
        { name: 'HydroGrid 2.0', description: 'Priority dispatch', metrics: result.hydroGrid, tone: 'priority' },
        ...(result.hydroGrid3 ? [{ name: 'HydroGrid 3.0', description: 'Fleet allocation', metrics: result.hydroGrid3, tone: 'fleet' }] : [])].map(item => <article key={item.name} className={'benchmark-strategy benchmark-' + item.tone}>
          <strong>{item.name}</strong><small>{item.description}</small>
          <span className="benchmark-rate">{item.metrics.criticalIncidents ? percent(item.metrics.criticalServedPercent) : '—'}</span>
          <small>{item.metrics.criticalIncidents ? item.metrics.criticalServed + ' / ' + item.metrics.criticalIncidents + ' critical incidents served' : 'No critical reports in this run'}</small>
          <div className="benchmark-meter" aria-hidden="true"><span style={{width: Math.max(0, Math.min(100, item.metrics.criticalServedPercent)) + '%'}}/></div>
          <small>{item.metrics.servedIncidents} served · {item.metrics.unservedIncidents} unserved</small>
        </article>)}
    </div>
    <div className="benchmark-grid">
      <div className="table-scroll benchmark-table-wrap"><table className="data-table benchmark-table">
        <caption className="sr-only">Dispatch outcomes for simulation seed {result.scenario.seed}</caption>
        <thead><tr><th scope="col">Metric</th><th scope="col">FIFO</th><th scope="col">HydroGrid 2.0</th>{result.hydroGrid3 && <th scope="col">HydroGrid 3.0</th>}</tr></thead><tbody>
        {metrics.map(({ label, value }) => <tr key={label}><th scope="row">{label}</th><td>{value(result.baseline)}</td><td>{value(result.hydroGrid)}</td>{result.hydroGrid3 && <td>{value(result.hydroGrid3)}</td>}</tr>)}
        <tr><th scope="row">Median response time</th><td>{fifo.response}</td><td>{hydroGrid.response}</td>{result.hydroGrid3 && <td>{fleet?.response ?? '—'}</td>}</tr>
        <tr><th scope="row">Median critical wait before dispatch</th><td>{fifo.criticalWait}</td><td>{hydroGrid.criticalWait}</td>{result.hydroGrid3 && <td>{fleet?.criticalWait ?? '—'}</td>}</tr>
        <tr><th scope="row">People at served incidents</th><td>{fifo.people}</td><td>{hydroGrid.people}</td>{result.hydroGrid3 && <td>{fleet?.people ?? '—'}</td>}</tr>
      </tbody></table></div>
      <div className="benchmark-chart" aria-hidden="true">
        <ResponsiveContainer width="100%" height={238} minWidth={130}>
          <BarChart accessibilityLayer={false} data={points} maxBarSize={28} margin={{ top: 16, right: 12, bottom: 5, left: 0 }}>
            <CartesianGrid stroke="var(--line)" strokeDasharray="4 4" vertical={false} />
            <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
            <YAxis width={43} domain={[0, 100]} tickFormatter={(value) => value + '%'} tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }} />
            <Tooltip formatter={(value) => typeof value === 'number' ? percent(value) : value} cursor={{ fill: 'var(--line)' }} contentStyle={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 8, color: 'var(--text)' }} labelStyle={{ color: 'var(--text)' }} />
            <Legend formatter={(value) => <span style={{ color: 'var(--text)' }}>{value}</span>} wrapperStyle={{ fontSize: 12, paddingTop: 9 }} />
            <Bar dataKey="FIFO" fill="var(--benchmark-fifo)" legendType="circle" radius={[4, 4, 0, 0]} isAnimationActive={false} />
            <Bar dataKey="HydroGrid" name="HydroGrid 2.0" fill="var(--benchmark-priority)" legendType="circle" radius={[4, 4, 0, 0]} isAnimationActive={false} />
            {result.hydroGrid3 && <Bar dataKey="Fleet" name="HydroGrid 3.0" fill="var(--benchmark-fleet)" legendType="circle" radius={[4, 4, 0, 0]} isAnimationActive={false} />}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
    <div className="panel-footer">All strategies use the same synthetic incidents, fleet and road closures over {result.summary.horizonMinutes} simulated minutes. Response times cover served incidents.</div>
  </section>
}
