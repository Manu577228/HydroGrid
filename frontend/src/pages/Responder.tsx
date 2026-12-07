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

import { ArrowRight, BusFront, CircleCheck, ClipboardCheck, LocateFixed, MapPin, Navigation, Radio, Route as RouteIcon, Users, WifiOff } from 'lucide-react'
import { useState } from 'react'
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
  const [error, setError] = useState<unknown>()
  const [saving, setSaving] = useState(false)
  const [searchParams, setSearchParams] = useSearchParams()
  const missions = (incidents.data ?? []).filter((incident) => incident.status !== 'REPORTED')
  const requestedId = searchParams.get('mission')
  const selected = missions.find((incident) => incident.id === requestedId) ?? missions.find((incident) => incident.status !== 'RESOLVED') ?? missions[0]
  const missionId = selected?.id ?? ''
  const multi = Boolean(selected && !selected.assignedUnitId)
  const assignments = useSnapshot(['unit-assignments', missionId], () => api.unitAssignments(missionId), multi, 15000)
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

  function selectMission(id: string) {
    const changed = new URLSearchParams(searchParams)
    changed.set('mission', id)
    setSearchParams(changed, { replace: true })
    setSelectedUnitId(undefined)
    setError(undefined)
  }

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
    } catch (problem) { setError(problem) }
    finally { setSaving(false) }
  }

  const locationLabel = (id: string) => graph.data?.nodes.find(node => node.id === id)?.label ?? id
  const activeCount = missions.filter(item => item.status !== 'RESOLVED').length
  const unsentCount = queue.filter(action => action.status !== 'sent').length

  return <div className="responder-workspace">
    <PageTitle icon={<Radio size={24} aria-hidden="true" />} title="Responder console" description="Check a rescue team’s route, then mark when it leaves, arrives, and completes the mission." />
    <dl className="responder-overview panel" aria-label="Mission overview">
      <div><dt><Radio size={16} aria-hidden="true" /> Active missions</dt><dd>{incidents.data ? activeCount : '—'}</dd></div>
      <div><dt><CircleCheck size={16} aria-hidden="true" /> Completed</dt><dd>{incidents.data ? missions.length - activeCount : '—'}</dd></div>
      <div><dt><ClipboardCheck size={16} aria-hidden="true" /> Unsent updates</dt><dd>{unsentCount}</dd></div>
    </dl>
    {offline && <div className="notice" role="status"><WifiOff size={17} aria-hidden="true" /> Offline. Mission updates stay on this device until you reconnect.</div>}
    {archived > 0 && <div className="notice" role="status"><ClipboardCheck size={16} />{archived} unsent mission updates are saved from the previous exercise. Their original assignments cannot be resumed.</div>}
    <div className="responder-map-layout">
      <section className="panel responder-map-panel">
        <PanelTitle icon={<RouteIcon size={17} />} title="Mission route" detail={unit ? 'Route for ' + unit.name : 'Current exercise road network'} />
        {graph.data ? <OperatingMap graph={graph.data} incidents={selected ? [selected] : []} units={unit ? [unit] : []} selected={selected} route={route.data} className="responder-route-map" /> : offline ? <Empty>Connect once to save the road graph on this device.</Empty> : graph.isError ? <ErrorNotice error={graph.error} /> : <Loading label="Loading mission map" />}
        {from && to && selected?.status !== 'RESOLVED' && !route.error && <div className="panel-footer" role="status"><RouteIcon size={16} aria-hidden="true" /><span>{route.data ? (route.data.reachable ? route.data.distanceKm.toFixed(2) + ' km · ' + route.data.travelMinutes.toFixed(1) + ' simulated minutes' : 'No accessible route at the current flood intensity.') : offline ? 'No route saved for this unit and destination.' : 'Calculating route…'}</span></div>}
        <ErrorNotice error={route.error} />
      </section>
      {selected && shownStatus && <section className="panel responder-detail">
      <PanelTitle icon={<ClipboardCheck size={18} />} title={selected.summary} detail={multi ? "Fleet mission · aggregate progress" : "Single-unit mission"} actions={<SeverityBadge severity={selected.severity} />} />
      <div className="panel-body side-stack">
        <div className="mission-facts">
          <span><MapPin size={17} />{locationLabel(selected.nodeId)}</span><span><Users size={17} />{selected.people} people affected</span>
          {unit && <span><BusFront size={17} />{unit.name} · {equipmentLabel(unit.equipment)}</span>}
        </div>
        <div className="mission-progress" role="group" aria-label="Mission milestones">
          {milestones.map(({ status, icon: Icon }, index) => <span key={status} className={index <= currentStage ? 'stage-complete' : ''} aria-current={index === currentStage ? 'step' : undefined}>
            <i>{index < currentStage ? <CircleCheck size={16} aria-hidden="true" /> : <Icon size={16} aria-hidden="true" />}</i>{statusLabels[status]}
          </span>)}
        </div>
        {multi && <section className="responder-fleet" aria-label="Fleet assignments">
          <h3>Individual rescue units</h3>
          <ErrorNotice error={assignments.error} />
          {!assignments.data?.length && (offline ? <Empty>Connect to save this mission’s unit assignments on this device.</Empty> : assignments.isPending ? <Loading label="Loading fleet assignments" /> : !assignments.isError && <Empty>No units assigned.</Empty>)}
          {assignments.data?.map((entry) => {
            const name = units.data?.find((candidate) => candidate.id === entry.unitId)?.name ?? entry.unitId
            const action = missionQueue.find((item) => item.status !== 'sent' && (item.payload as { unitId?: string }).unitId === entry.unitId)
            const nextUnitStatus = nextStatus[entry.status]
            const active = assignment?.unitId === entry.unitId
            return <div key={entry.unitId} className="responder-unit">
              <div><strong>{name}</strong><small>{entry.allocatedPeople} people · {statusLabels[entry.status]}</small></div>
              {action && <span className={'tag ' + (action.status === 'failed' ? 'tag-critical' : 'tag-medium')}>{action.status === 'failed' ? 'Needs retry' : 'Awaiting sync'}</span>}
              <div className="responder-unit-actions">
                <Button size="sm" variant="outline" aria-label={'Show route for ' + name} aria-pressed={active} onClick={() => setSelectedUnitId(entry.unitId)}><LocateFixed size={15} aria-hidden="true" /> Route</Button>
                {nextUnitStatus && <Button size="sm" aria-label={nextLabels[entry.status] + ' for ' + name} disabled={saving || Boolean(action)} onClick={() => void updateUnit(entry.unitId, nextUnitStatus)}>{nextLabels[entry.status]}</Button>}
              </div>
            </div>
          })}
        </section>}
        <ErrorNotice error={error ?? failed?.error} />
        {pending.length > 0 && <div className="notice" role="status"><WifiOff size={17} /> {pending.length} mission update{pending.length === 1 ? '' : 's'} awaiting sync.</div>}
        {failed && <div><Button variant="outline" size="sm" onClick={() => void retryQueuedAction(failed.clientId).catch(setError)}>Retry mission update</Button></div>}
        {shownStatus === 'RESOLVED' && pending.length === 0 && <p role="status" className="notice notice-success"><CircleCheck size={17} /> Mission completion recorded.</p>}
        {next && !multi && <div><Button className="responder-action" size="lg" disabled={saving} onClick={() => void update()}><ArrowRight size={16} />{nextLabels[shownStatus]}</Button></div>}
      </div>
      </section>}
    </div>
    <section className="panel responder-missions">
      <PanelTitle icon={<Radio size={17} />} title="Assigned missions" detail={incidents.data ? `${activeCount} in progress` : undefined} />
      <div className="mission-list">
        {missions.map((item) => <button type="button" className="responder-mission" key={item.id} aria-pressed={selected?.id === item.id} onClick={() => selectMission(item.id)}>
          <span><strong>{item.summary}</strong><small>{locationLabel(item.nodeId)} · {item.people} people</small></span><span className="responder-badges"><SeverityBadge severity={item.severity}/><StatusBadge status={item.status} /></span>
        </button>)}
        {!missions.length && (offline ? <Empty>No missions saved on this device.</Empty> : incidents.isError ? <ErrorNotice error={incidents.error} /> : incidents.isPending ? <Loading label="Loading assignments" /> : <Empty><Link to="/command" className="text-link">Dispatch a unit in the command center <ArrowRight size={14} /></Link></Empty>)}
      </div>
    </section>
  </div>
}
