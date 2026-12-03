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

import { useMutation, useQuery } from '@tanstack/react-query'
import {
  Activity, AlertTriangle, ArrowRight, BusFront, ChevronRight, CircleCheck, ClipboardList, Crosshair, FlaskConical,
  History, HousePlus, Layers, MapPin, MapPinned, Route as RouteIcon, Search, Siren, UserRound,
} from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, client } from '../api'
import { Copilot } from '../components/Copilot'
import { OperatingMap } from '../components/Map'
import { Button, cn, Empty, equipmentLabel, ErrorNotice, hazardLabels, Loading, Modal, PageTitle, PanelTitle, SeverityBadge, StatusBadge, timestamp } from '../components/ui'
import { useNetwork } from '../network'
import type { Incident, Severity } from '../types'
import './workflows.css'
import './command.css'

function Metric({ icon, label, value, detail, tone }: { icon: ReactNode; label: string; value: ReactNode; detail: string; tone?: string }) {
  return <article className="panel metric-card"><div className="metric-top"><span>{label}</span><span className={cn('metric-icon', tone)}>{icon}</span></div><strong>{value}</strong><small>{detail}</small></article>
}

export function CommandPage() {
  const { offline, live } = useNetwork()
  const incidents = useQuery({ queryKey: ['incidents'], queryFn: () => api.incidents(), enabled: !offline })
  const units = useQuery({ queryKey: ['units'], queryFn: () => api.units(), enabled: !offline })
  const graph = useQuery({ queryKey: ['graph'], queryFn: () => api.graph(), enabled: !offline })
  const shelters = useQuery({ queryKey: ['shelters'], queryFn: api.shelters, enabled: !offline })
  const clusters = useQuery({ queryKey: ['clusters'], queryFn: api.clusters, enabled: !offline })
  const [selectedId, setSelectedId] = useState<string>()
  const [params] = useSearchParams()
  const [filter, setFilter] = useState(params.has('incident') ? 'all' : 'active')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [band, setBand] = useState('')
  const [focus, setFocus] = useState(0)
  const [dispatchTarget, setDispatchTarget] = useState<{ incident: string; unit: string; label: string }>()
  const [unitId, setUnitId] = useState('')
  const [overrideOpen, setOverrideOpen] = useState(false)
  const [severity, setSeverity] = useState<Severity>('HIGH')
  const [overrideReason, setOverrideReason] = useState('Field verification')
  const [tab, setTab] = useState<'dispatch' | 'history'>('dispatch')
  const [confirmation, setConfirmation] = useState('')
  const detailsPanel = useRef<HTMLElement>(null)
  const all = [...(incidents.data ?? [])].sort((a, b) => b.score - a.score || Date.parse(a.createdAt) - Date.parse(b.createdAt))
  const active = all.filter((item) => item.status !== 'RESOLVED')
  const needle = search.trim().toLowerCase()
  const filtered = all.filter((item) =>
    (filter === 'all' || (filter === 'active' ? item.status !== 'RESOLVED' : item.status === filter)) &&
    (!band || item.severity === band) && (!category || item.hazard === category) &&
    (!needle || [item.id, item.summary, item.nodeId, graph.data?.nodes.find((node) => node.id === item.nodeId)?.label]
      .some((value) => value?.toLowerCase().includes(needle))))
  const requestedId = selectedId ?? params.get('incident')
  const selected = filtered.find((item) => item.id === requestedId) ?? filtered[0]
  const queryId = selected?.id ?? ''
  const recommendations = useQuery({
    queryKey: ['recommendations', queryId], queryFn: () => api.recommendations(queryId), enabled: Boolean(queryId && selected.status === 'REPORTED' && !offline),
  })
  const multiUnitPlan = useQuery({
    queryKey: ['multi-unit-plan', queryId],
    queryFn: () => api.multiUnitPlan(queryId),
    enabled: Boolean(queryId && selected?.status === 'REPORTED' && !offline && recommendations.data?.multiUnitRequired),
    refetchInterval: 15000,
  })
  const timeline = useQuery({
    queryKey: ['timeline', queryId], queryFn: () => api.timeline(queryId), enabled: Boolean(queryId && tab === 'history' && !offline),
  })
  const candidate = recommendations.data?.candidates.find((entry) => entry.unitId === unitId) ?? recommendations.data?.candidates[0]
  const recommendedUnit = units.data?.find((unit) => unit.id === candidate?.unitId)
  const related = clusters.data?.find((cluster) => cluster.incidentIds.includes(queryId))
  const relatedIncident = related && all.find((item) => item.id !== queryId && related.incidentIds.includes(item.id))
  const refresh = () => client.invalidateQueries({ predicate: (query) => query.queryKey[0] !== 'simulation' })
  const dispatch = useMutation({ mutationFn: ({ id, unit }: { id: string; unit: string }) => api.dispatch(id, unit), onSuccess: async () => { setDispatchTarget(undefined); setConfirmation('Unit dispatched. The mission is now in the responder console.'); await refresh() } })
  const fleetDispatch = useMutation({
    mutationFn: ({ id, unitIds }: { id: string; unitIds: string[] }) => api.multiUnitDispatch(id, unitIds),
    onSuccess: async () => { setConfirmation('Rescue fleet dispatched.'); await refresh() },
    onError: async () => { await refresh() },
  })
  const triage = useMutation({ mutationFn: ({ id, selectedSeverity, reason }: { id: string; selectedSeverity: Severity; reason: string }) => api.triage(id, selectedSeverity, reason), onSuccess: async () => { setOverrideOpen(false); await refresh() } })
  const grouping = useMutation({ mutationFn: api.group, onSuccess: async () => { setConfirmation('Reports grouped. Individual reports and headcounts are preserved.'); await refresh() } })
  useEffect(() => { setUnitId(''); setConfirmation(''); dispatch.reset(); fleetDispatch.reset(); grouping.reset(); triage.reset() }, [queryId])

  const onSelect = (id: string) => {
    if (!filtered.some((incident) => incident.id === id)) {
      setFilter('all')
      setSearch('')
      setCategory('')
      setBand('')
    }
    setSelectedId(id)
  }

  return <div className="command-workspace">
    <PageTitle icon={<Crosshair size={24} aria-hidden="true" />} title="Command center" description="Choose an SOS to review its urgency and send an available rescue team." actions={<>
      <Link to="/simulation" className="button button-outline button-normal"><FlaskConical size={16} /> Simulation lab</Link>
      <Link to="/sos" className="button button-primary button-normal"><Siren size={16} /> New SOS</Link>
    </>} />
    <div className="metrics-grid">
      <Metric label="Active incidents" value={incidents.data ? active.length : '—'} icon={<Siren size={18} />} detail="Open SOS reports" />
      <Metric label="Critical incidents" value={incidents.data ? active.filter((item) => item.severity === 'CRITICAL').length : '—'} icon={<AlertTriangle size={18} />} detail="Highest priority band" tone="metric-coral" />
      <Metric label="Available units" value={units.data ? units.data.filter((unit) => unit.status === 'AVAILABLE').length : '—'} icon={<BusFront size={18} />} detail={units.data ? 'Of ' + units.data.length + ' rescue units' : 'Rescue units'} />
      <Metric label="Shelter spaces" value={shelters.data ? shelters.data.reduce((spaces, shelter) => spaces + shelter.available, 0) : '—'} icon={<HousePlus size={18} />} detail="Available for admission" tone="metric-purple" />
    </div>
    {offline && <div className="notice"><Activity size={17} /> No connection. Live operations resume when HydroGrid is reachable.</div>}
    <div className="command-context"><span><Activity size={15}/> Synthetic exercise workspace</span><span>{graph.data ? `${graph.data.blockedRoadIds.length} blocked roads · ${graph.data.intensity}% flood intensity` : "Hazard snapshot pending"}</span></div>
    <div className="command-top">
      <section className="panel command-map-panel">
        <PanelTitle icon={<MapPinned size={17} />} title="Operating map" detail="Flood zones, closed roads, and rescue teams" actions={<span className={cn('connection-status', live && 'connection-live')}><i />{live ? 'Live' : offline ? 'Offline' : 'Connecting'}</span>} />
        {graph.data ? <OperatingMap graph={graph.data} incidents={active} units={units.data} shelters={shelters.data} selected={selected} route={dispatch.isSuccess ? undefined : candidate?.route} onSelect={onSelect} focus={focus} /> : offline ? <Empty>The map will load when connected.</Empty> : graph.isError ? <ErrorNotice error={graph.error} /> : <Loading label="Loading map" />}
        <div className="panel-footer"><Layers size={15} /> <span>{graph.data ? graph.data.blockedRoadIds.length + ' roads blocked at ' + graph.data.intensity + '% flood intensity' : 'Synthetic routes'}.</span><Link to="/simulation" className="text-link">Adjust hazard <ArrowRight size={14} /></Link></div>
      </section>
      <section className="panel incidents-panel">
        <PanelTitle icon={<ClipboardList size={17} />} title="Incident queue" detail={`${filtered.length} of ${all.length} reports · Highest priority first`} />
        <div className="command-toolbar">
          <label className="field-label"><span><Search size={14} aria-hidden="true" /> Find report</span><input type="search" placeholder="ID or location" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
          <label className="field-label">Status<select aria-label="Filter incidents" value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="active">Active</option><option value="all">All statuses</option><option value="REPORTED">Reported</option>
            <option value="ASSIGNED">Assigned</option><option value="EN_ROUTE">En route</option><option value="ON_SCENE">On scene</option><option value="RESOLVED">Resolved</option>
          </select></label>
          <label className="field-label">Severity<select value={band} onChange={(event) => setBand(event.target.value)}>
            <option value="">All severities</option>{['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((severity) => <option key={severity}>{severity}</option>)}
          </select></label>
          <label className="field-label">Category<select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All categories</option>{Object.entries(hazardLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select></label>
        </div>
        <div className="incident-list" aria-label="Incident queue">
          {filtered.map((item) => <IncidentRow key={item.id} incident={item} location={graph.data?.nodes.find(node => node.id === item.nodeId)?.label ?? item.nodeId} selected={selected?.id === item.id} onClick={() => setSelectedId(item.id)} />)}
          {!filtered.length && (offline ? <Empty>Incident reports will load when connected.</Empty> : incidents.isError ? <ErrorNotice error={incidents.error} /> : incidents.isPending ? <Loading label="Loading incidents" /> : <Empty>No reports match this filter.</Empty>)}
        </div>
        {selected && <div className="panel-footer">
          <Button variant="outline" size="sm" onClick={() => {
            detailsPanel.current?.focus({ preventScroll: true })
            detailsPanel.current?.scrollIntoView({ block: 'start' })
          }}><Crosshair size={16} /> Review selected report</Button>
          {graph.data && <Button variant="ghost" size="sm" onClick={() => setFocus((count) => count + 1)}><MapPin size={15} /> Focus on map</Button>}
        </div>}
      </section>
    </div>
    {selected && <section ref={detailsPanel} tabIndex={-1} className="panel operation-panel" aria-label="Selected incident">
      <PanelTitle icon={<Crosshair size={17} />} title={selected.summary} detail={hazardLabels[selected.hazard] + ' · ' + selected.nodeId + ' · ' + selected.people + ' people'} actions={<div className="flex items-center gap-2"><SeverityBadge severity={selected.severity} /><StatusBadge status={selected.status} /></div>} />
      <div className="tabs" role="group" aria-label="Incident details"><button type="button" aria-pressed={tab === 'dispatch'} className={tab === 'dispatch' ? 'current' : ''} onClick={() => setTab('dispatch')}><RouteIcon size={16} /> Dispatch</button><button type="button" aria-pressed={tab === 'history'} className={tab === 'history' ? 'current' : ''} onClick={() => setTab('history')}><History size={16} /> Timeline</button></div>
      {tab === 'dispatch' ? <div className="incident-detail-grid">
        <div>
          <div className="section-heading"><h3>What sets the priority</h3><strong>{selected.score} points</strong></div>
          <dl className="compact-list">{selected.reasons?.map((reason) => <div key={reason.label}><dt>{reason.label}</dt><dd>{reason.points > 0 ? '+' : ''}{reason.points}</dd></div>)}</dl>
          <Button variant="outline" size="sm" disabled={offline} onClick={() => { setSeverity(selected.severity); setOverrideOpen(true) }}>Review severity</Button>
          {selected.groupId ? <p className="muted small">Group {selected.groupId.slice(0, 8)}. Reports remain separate.</p> : related && relatedIncident && <div className="related-report"><strong>Potentially related SOS</strong><p>{relatedIncident.summary} · {Math.round(related.distanceMeters)} m away</p><Button variant="outline" size="sm" disabled={grouping.isPending || offline} onClick={() => grouping.mutate(related.incidentIds)}>Confirm group</Button><ErrorNotice error={grouping.error} /></div>}
        </div>
        <div>
          <div className="section-heading"><h3>Dispatch recommendation</h3></div>
          {selected.status === 'REPORTED' ? <>
            {recommendations.isPending && !offline && <Loading label="Checking eligible units" />}
            <ErrorNotice error={recommendations.error} />
            {candidate ? <>
              <label className="field-label">Rescue unit<select aria-label="Rescue unit" value={candidate.unitId} onChange={(event) => setUnitId(event.target.value)}>
                {recommendations.data?.candidates.map((item) => <option key={item.unitId} value={item.unitId}>{units.data?.find((unit) => unit.id === item.unitId)?.name ?? item.unitId} · {item.route.travelMinutes.toFixed(1)} min · {item.spareCapacity} spare places</option>)}
              </select></label>
              <div className="route-summary"><RouteIcon size={17} /><div><strong>{candidate.route.distanceKm.toFixed(2)} km · {candidate.route.travelMinutes.toFixed(1)} min</strong><small>Simulated route through accessible roads</small></div></div>
              {recommendedUnit && <p className="muted small">Equipment on board · {equipmentLabel(recommendedUnit.equipment)}</p>}
              <Button disabled={dispatch.isPending || offline} onClick={() => setDispatchTarget({ incident: selected.id, unit: candidate.unitId, label: recommendedUnit?.name ?? 'Selected unit' })}><ArrowRight size={17} /> Dispatch unit</Button>
            </> : recommendations.data && <div className="notice"><AlertTriangle size={17} />{recommendations.data.reason}</div>}
            {!offline && recommendations.data?.multiUnitRequired && <section aria-label="Multi-unit rescue plan">
              <div className="section-heading"><h3>Multi-unit rescue plan</h3></div>
              <p className="muted small">Simulated advisory plan only. No units are reserved or dispatched.</p>
              {multiUnitPlan.isPending && <Loading label="Calculating combined rescue capacity" />}
              <ErrorNotice error={multiUnitPlan.error} />
              {multiUnitPlan.data && !multiUnitPlan.isError && (multiUnitPlan.data.feasible ? <>
                <p>{multiUnitPlan.data.allocated} / {multiUnitPlan.data.requested} places planned</p>
                <ul>{multiUnitPlan.data.allocations.map((allocation) => <li key={allocation.unitId}>
                  {units.data?.find((unit) => unit.id === allocation.unitId)?.name ?? allocation.unitId} · {allocation.people} people · {allocation.route.travelMinutes.toFixed(1)} min
                </li>)}</ul>
              </> : <p className="muted small">No complete eligible allocation is available.</p>)}
              <ErrorNotice error={fleetDispatch.error} />
              {multiUnitPlan.data?.feasible && multiUnitPlan.data.allocations.length > 1 && !multiUnitPlan.isError &&
                <Button disabled={fleetDispatch.isPending || multiUnitPlan.isFetching || offline} onClick={() => {
                  const plan = multiUnitPlan.data
                  if (plan && window.confirm('Dispatch ' + plan.allocations.length + ' rescue units for ' + plan.requested + ' people?')) {
                    fleetDispatch.mutate({ id: selected.id, unitIds: plan.allocations.map(a => a.unitId) })
                  }
                }}>Confirm fleet dispatch</Button>}
              <Button disabled={multiUnitPlan.isFetching} onClick={() => void multiUnitPlan.refetch()}>Refresh plan</Button>
            </section>}
          </> : <div className="route-summary">
            <CircleCheck size={18} /><div>
              <strong>{units.data?.find((unit) => unit.id === selected.assignedUnitId)?.name ?? 'Mission recorded'}</strong>
              {selected.status === 'RESOLVED' ? <small>Response completed</small> : <Link to={'/responder?mission=' + encodeURIComponent(selected.id)} className="text-link">Open this mission <ArrowRight size={14} /></Link>}
            </div>
          </div>}
          {confirmation && <div className="notice notice-success" role="status"><CircleCheck size={17} />{confirmation}</div>}
          <ErrorNotice error={dispatch.error} />
        </div>
      </div> : <div className="timeline-panel">
        {timeline.data?.map((item) => <div key={item.id} className="timeline-event"><span /><div><strong>{item.type.replaceAll('_', ' ').toLowerCase()}</strong><p>{item.detail}</p></div><time dateTime={item.createdAt}>{timestamp(item.createdAt)}</time></div>)}
        {timeline.isPending && !offline && <Loading label="Loading timeline" />}
        {timeline.data?.length === 0 && <Empty>No events recorded.</Empty>}
        {offline && !timeline.data && <Empty>The timeline loads when connected.</Empty>}
        <ErrorNotice error={timeline.error} />
      </div>}
    </section>}
    <Copilot offline={offline} />
    <Modal open={Boolean(dispatchTarget)} onOpenChange={(open) => { if (!open && !dispatch.isPending) setDispatchTarget(undefined) }}
      title="Confirm exercise dispatch" description={dispatchTarget ? 'Assign ' + dispatchTarget.label + ' to this report?' : 'Confirm the selected assignment.'}>
      <ErrorNotice error={dispatch.error} />
      <div className="modal-actions">
        <Button variant="outline" disabled={dispatch.isPending} onClick={() => setDispatchTarget(undefined)}>Cancel</Button>
        <Button disabled={!dispatchTarget || dispatch.isPending || offline} onClick={() => {
          if (dispatchTarget) dispatch.mutate({ id: dispatchTarget.incident, unit: dispatchTarget.unit })
        }}>{dispatch.isPending ? 'Assigning…' : 'Confirm dispatch'}</Button>
      </div>
    </Modal>
    <Modal open={overrideOpen} onOpenChange={setOverrideOpen} title="Review incident severity" description="The selected band and review are recorded in the incident timeline.">
      <form className="form-stack" onSubmit={(event) => { event.preventDefault(); if (selected) triage.mutate({ id: selected.id, selectedSeverity: severity, reason: overrideReason }) }}>
        <label className="field-label">Severity band<select value={severity} onChange={(event) => setSeverity(event.target.value as Severity)}>{['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((value) => <option key={value}>{value}</option>)}</select></label>
        <label className="field-label">Review reason<select value={overrideReason} onChange={(event) => setOverrideReason(event.target.value)}><option>Field verification</option><option>Conditions changed</option><option>Report correction</option></select></label>
        <ErrorNotice error={triage.error} />
        <div className="modal-actions"><Button variant="outline" onClick={() => setOverrideOpen(false)}>Cancel</Button><Button type="submit" disabled={triage.isPending || offline}>Save severity</Button></div>
      </form>
    </Modal>
  </div>
}

function IncidentRow({ incident, location, selected, onClick }: { incident: Incident; location: string; selected: boolean; onClick: () => void }) {
  return <button type="button" className={cn('incident-row', 'command-severity-' + incident.severity.toLowerCase(), selected && 'incident-selected')} aria-pressed={selected} onClick={onClick}>
    <span className="incident-row-main"><span className="incident-row-title">{incident.summary}</span><span className="incident-row-meta"><MapPin size={13} />{location}<span>·</span><UserRound size={13} />{incident.people}<span>·</span>{incident.score} pts</span></span>
    <span className="incident-row-end"><SeverityBadge severity={incident.severity} /><StatusBadge status={incident.status} /><ChevronRight size={15} /></span>
  </button>
}
