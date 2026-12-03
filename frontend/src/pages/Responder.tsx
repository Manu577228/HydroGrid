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

import { ArrowRight, BusFront, CircleCheck, ClipboardCheck, MapPin, Navigation, Radio, Route as RouteIcon, Users, WifiOff } from 'lucide-react'
import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router-dom'
import { api, getSession } from '../api'
import { OperatingMap } from '../components/Map'
import { Button, Empty, equipmentLabel, ErrorNotice, Loading, PageTitle, PanelTitle, SeverityBadge, StatusBadge, statusLabels } from '../components/ui'
import { useNetwork } from '../network'
import { queueMission, retryQueuedAction, useQueue } from '../offline'
import { useSnapshot } from '../snapshots'
import type { IncidentStatus } from '../types'
import './workflows.css'
import './responder.css'

const nextStatus: Partial<Record<IncidentStatus, IncidentStatus>> = { ASSIGNED: 'EN_ROUTE', EN_ROUTE: 'ON_SCENE', ON_SCENE: 'RESOLVED' }
const nextLabels: Partial<Record<IncidentStatus, string>> = { ASSIGNED: 'Mark en route', EN_ROUTE: 'Mark on scene', ON_SCENE: 'Complete mission' }
const milestones = [
  { status: 'ASSIGNED', icon: ClipboardCheck },
  { status: 'EN_ROUTE', icon: Navigation },
  { status: 'ON_SCENE', icon: MapPin },
  { status: 'RESOLVED', icon: CircleCheck },
] as const

export function ResponderPage() {
  const { offline } = useNetwork()
  const incidents = useSnapshot(['incidents', 'responder'], () => api.incidents('RESPONDER'))
  const units = useSnapshot(['units', 'responder'], () => api.units('RESPONDER'))
  const graph = useSnapshot(['graph', 'responder'], () => api.graph('RESPONDER'))
  const outbox = useQueue()
  const queue = outbox.filter((action) => action.kind === 'mission' && action.session === getSession())
  const archived = outbox.filter((action) => action.kind === 'mission' && action.session !== getSession() && action.status !== 'sent').length
  const [selectedId, setSelectedId] = useState<string>()
  const [error, setError] = useState<unknown>()
  const [saving, setSaving] = useState(false)
  const [searchParams] = useSearchParams()
  const missions = (incidents.data ?? []).filter((incident) => incident.status !== 'REPORTED')
  const requestedId = selectedId ?? searchParams.get('mission')
  const selected = missions.find((incident) => incident.id === requestedId) ?? missions.find((incident) => incident.status !== 'RESOLVED') ?? missions[0]
  const queryClient = useQueryClient()
  const multi = Boolean(selected && !selected.assignedUnitId)
  const assignments = useQuery({
    queryKey: ['unit-assignments', selected?.id],
    queryFn: () => api.unitAssignments(selected!.id),
    enabled: multi && !offline,
    refetchInterval: 15000,
  })
  const [selectedUnitId, setSelectedUnitId] = useState<string>()
  const assignment = assignments.data?.find(a => a.unitId === selectedUnitId) ?? assignments.data?.[0]
  const unit = units.data?.find((entry) => entry.id === (multi ? assignment?.unitId : selected?.assignedUnitId))
  const from = unit?.nodeId ?? ''
  const to = selected?.nodeId ?? ''
  const route = useSnapshot(['route', from, to], () => api.route(from, to), Boolean(from && to && selected?.status !== 'RESOLVED'))
  const missionQueue = queue.filter((action) => (action.payload as { incidentId: string }).incidentId === selected?.id)
  const pending = missionQueue.filter((action) => action.status === 'pending')
  const failed = missionQueue.slice().reverse().find((action) => action.status === 'failed')
  const shownStatus = !multi && pending.length ? (pending[pending.length - 1].payload as { status: IncidentStatus }).status : selected?.status
  const next = shownStatus ? nextStatus[shownStatus] : undefined
  const currentStage = milestones.findIndex(({ status }) => status === shownStatus)

  async function update() {
    if (!selected || !next || multi) return
    setSaving(true)
    setError(undefined)
    try { await queueMission(selected.id, next) }
    catch (problem) { setError(problem) }
    finally { setSaving(false) }
  }

  async function updateUnit(unitId: string, status: IncidentStatus) {
    if (!selected || saving) return
    setSaving(true)
    setError(undefined)
    try {
      await queueMission(selected.id, status, unitId)
      if (!offline) await queryClient.invalidateQueries({ queryKey: ['unit-assignments', selected.id] })
    } catch (problem) { setError(problem) }
    finally { setSaving(false) }
  }

  const locationLabel = (id: string) => graph.data?.nodes.find(node => node.id === id)?.label ?? id
  const activeCount = missions.filter(item => item.status !== 'RESOLVED').length
  const unsentCount = queue.filter(action => action.status !== 'sent').length

  return <div className="responder-workspace">
    <PageTitle icon={<Radio size={24} aria-hidden="true" />} title="Responder console" description="Check a rescue team’s route, then mark when it leaves, arrives, and completes the mission." />
    <div className="responder-overview" aria-label="Mission overview">
      <div className="panel"><Radio size={18}/><span>Active missions<strong>{incidents.data ? activeCount : "—"}</strong></span></div>
      <div className="panel"><CircleCheck size={18}/><span>Completed<strong>{incidents.data ? missions.length - activeCount : "—"}</strong></span></div>
      <div className="panel"><ClipboardCheck size={18}/><span>Unsent updates<strong>{unsentCount}</strong></span></div>
    </div>
    {offline && <div className="notice"><WifiOff size={17} /> Offline. Mission updates stay on this device until you reconnect.</div>}
    {archived > 0 && <div className="notice" role="status"><ClipboardCheck size={16} />{archived} unsent mission updates are saved from the previous exercise. Their original assignments cannot be resumed.</div>}
    <div className="workspace-split wide-first responder-map-layout">
      <section className="panel">
        <PanelTitle icon={<RouteIcon size={17} />} title="Mission route" detail="Simulated travel through the current road network" />
        {graph.data ? <OperatingMap graph={graph.data} incidents={selected ? [selected] : []} units={unit ? [unit] : []} selected={selected} route={route.data} /> : offline ? <Empty>Connect once to save the road graph on this device.</Empty> : graph.isError ? <ErrorNotice error={graph.error} /> : <Loading label="Loading mission map" />}
        {route.data && selected?.status !== 'RESOLVED' && <div className="panel-footer"><RouteIcon size={16} /><span>{route.data.reachable ? route.data.distanceKm.toFixed(2) + ' km · ' + route.data.travelMinutes.toFixed(1) + ' simulated minutes' : 'No accessible route at the current flood intensity.'}</span></div>}
        <ErrorNotice error={route.error} />
      </section>
      <section className="panel">
        <PanelTitle icon={<Radio size={17} />} title="Assigned missions" detail={missions.filter((item) => item.status !== 'RESOLVED').length + ' in progress'} />
        <div className="mission-list">
          {missions.map((item) => <button type="button" className={'mission-row' + (selected?.id === item.id ? ' incident-selected' : '')} key={item.id} aria-pressed={selected?.id === item.id} onClick={() => { setSelectedId(item.id); setError(undefined) }}>
            <div><strong>{item.summary}</strong><small>{locationLabel(item.nodeId)} · {item.people} people</small></div><span className="responder-badges"><SeverityBadge severity={item.severity}/><StatusBadge status={item.status} /></span>
          </button>)}
          {!missions.length && (offline ? <Empty>No missions saved on this device.</Empty> : incidents.isError ? <ErrorNotice error={incidents.error} /> : incidents.isPending ? <Loading label="Loading assignments" /> : <Empty><Link to="/command" className="text-link">Dispatch a unit in the command center <ArrowRight size={14} /></Link></Empty>)}
        </div>
      </section>
    </div>
    {selected && shownStatus && <section className="panel responder-detail">
      <PanelTitle icon={<ClipboardCheck size={18} />} title={selected.summary} detail={multi ? "Fleet mission · aggregate progress" : "Single-unit mission"} actions={<SeverityBadge severity={selected.severity} />} />
      <div className="panel-body side-stack">
        <div className="mission-facts">
          <span><MapPin size={17} />{locationLabel(selected.nodeId)}</span><span><Users size={17} />{selected.people} people affected</span>
          {unit && <span><BusFront size={17} />{unit.name} · {equipmentLabel(unit.equipment)}</span>}
        </div>
        {multi && <section aria-label="Fleet assignments">
          <h3>Individual rescue units</h3>
          {offline && <p>Fleet updates are queued on this device and synchronized when connected. Previously loaded assignments are required.</p>}
          <ErrorNotice error={assignments.error} />
          {!offline && assignments.isPending && <Loading label="Loading fleet assignments" />}
          {assignments.data?.map(a => <div key={a.unitId} className="mission-row">
            <div><button type="button" aria-pressed={assignment?.unitId === a.unitId} onClick={() => setSelectedUnitId(a.unitId)}>{units.data?.find(u => u.id === a.unitId)?.name ?? a.unitId}</button>
              <small>{a.allocatedPeople} people · {statusLabels[a.status]}</small></div>
            {nextStatus[a.status] && <Button disabled={saving || missionQueue.some(action => action.status !== 'sent' && (action.payload as { unitId?: string }).unitId === a.unitId)} onClick={() => void updateUnit(a.unitId, nextStatus[a.status]!)}>{nextLabels[a.status]}</Button>}
          </div>)}
        </section>}
        <div className="mission-progress" role="group" aria-label="Mission milestones">
          {milestones.map(({ status, icon: Icon }, index) => <span key={status} className={index <= currentStage ? 'stage-complete' : ''} aria-current={index === currentStage ? 'step' : undefined}>
            <i>{index < currentStage ? <CircleCheck size={16} aria-hidden="true" /> : <Icon size={16} aria-hidden="true" />}</i>{statusLabels[status]}
          </span>)}
        </div>
        <ErrorNotice error={error ?? failed?.error} />
        {pending.length > 0 && <div className="notice" role="status"><WifiOff size={17} /> {pending.length} mission update{pending.length === 1 ? '' : 's'} awaiting sync.</div>}
        {failed && <div><Button variant="outline" size="sm" onClick={() => void retryQueuedAction(failed.clientId).catch(setError)}>Retry mission update</Button></div>}
        {shownStatus === 'RESOLVED' && pending.length === 0 && <p role="status" className="notice notice-success"><CircleCheck size={17} /> Mission completion recorded.</p>}
        {next && !multi && <div><Button className="responder-action" size="lg" disabled={saving} onClick={() => void update()}><ArrowRight size={16} />{nextLabels[shownStatus]}</Button></div>}
      </div>
    </section>}
  </div>
}
