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

import { useMutation, useQuery } from '@tanstack/react-query'
import { BedDouble, Building2, CircleCheck, HeartPulse, HousePlus, Link2, MapPinned, Plus, Route, Search, Ticket, UsersRound, WifiOff } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api, client, uuid } from '../api'
import { OperatingMap } from '../components/Map'
import { Button, Empty, ErrorNotice, Loading, Modal, PageTitle, PanelTitle } from '../components/ui'
import { useNetwork } from '../network'
import './workflows.css'

export function ShelterPage() {
  const { offline } = useNetwork()
  const shelters = useQuery({ queryKey: ['shelters'], queryFn: api.shelters, enabled: !offline })
  const incidents = useQuery({ queryKey: ['incidents'], queryFn: () => api.incidents(), enabled: !offline })
  const graph = useQuery({ queryKey: ['graph'], queryFn: () => api.graph(), enabled: !offline })
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('')
  const [reservationOpen, setReservationOpen] = useState(false)
  const [people, setPeople] = useState(1)
  const [incidentId, setIncidentId] = useState('')
  const [clientId, setClientId] = useState('')
  const all = shelters.data ?? []
  const totals = all.reduce((total, site) => ({
    capacity: total.capacity + site.capacity, admitted: total.admitted + site.admitted,
    reserved: total.reserved + site.reserved, available: total.available + site.available,
  }), { capacity: 0, admitted: 0, reserved: 0, available: 0 })
  const visible = all.filter((site) => site.name.toLowerCase().includes(search.trim().toLowerCase()) &&
    (!filter || (filter === 'limited' ? site.available <= site.capacity * .2 : site.type === filter)))
  const selected = visible.find((entry) => entry.id === params.get('shelter')) ?? visible[0]
  const id = selected?.id ?? ''
  const recommendations = useQuery({ queryKey: ['shelter-recommendations', incidentId], queryFn: () => api.shelterRecommendations(incidentId), enabled: Boolean(incidentId && reservationOpen && !offline) })
  const recommended = recommendations.data?.find((entry) => entry.shelter.available >= people)
  const reservations = useQuery({ queryKey: ['reservations', id], queryFn: () => api.reservations(id), enabled: Boolean(id && !offline) })
  const refresh = () => client.invalidateQueries({ predicate: (query) => ['shelters', 'reservations'].includes(String(query.queryKey[0])) })
  const reserve = useMutation({ mutationFn: () => api.reserve(id, { people, clientId, incidentId: incidentId || undefined }), onSuccess: async () => { setReservationOpen(false); await refresh() } })
  const admit = useMutation({ mutationFn: (reservationId: string) => api.admit(id, reservationId), onSuccess: refresh })

  function selectShelter(next: string) {
    const changed = new URLSearchParams(params)
    changed.set('shelter', next)
    setParams(changed, { replace: true })
    admit.reset()
    reserve.reset()
  }

  function openReservation() {
    setClientId(uuid())
    setPeople(1)
    setIncidentId('')
    reserve.reset()
    setReservationOpen(true)
  }

  return <>
    <PageTitle icon={<HousePlus size={24} aria-hidden="true" />} title="Shelter management" description="Choose a shelter, reserve places for an incident, then check people in when they arrive." />
    {offline && <div className="notice" role="status"><WifiOff size={17} aria-hidden="true" /> Reconnect to refresh availability, reserve places, or record arrivals.</div>}
    <dl className="shelter-overview panel" aria-label="Exercise admission capacity">
      {Object.entries({ 'Available places': totals.available, 'Reserved places': totals.reserved, 'Admitted people': totals.admitted, 'Total places': totals.capacity }).map(([label, value]) =>
        <div key={label}><dt>{label}</dt><dd>{shelters.data ? value : '—'}</dd></div>)}
    </dl>
    <div className="workspace-split shelter-workspace">
      <section className="panel shelter-map-panel">
        <PanelTitle icon={<MapPinned size={17} />} title="Shelter map" detail={selected ? 'Selected: ' + selected.name : 'Exercise facility locations'} />
        {graph.data ? <OperatingMap graph={graph.data} shelters={visible} selectedShelterId={selected?.id} className="shelter-map" onSelectShelter={selectShelter} />
          : offline ? <Empty>Reconnect to load the exercise map.</Empty> : graph.isError ? <ErrorNotice error={graph.error} /> : <Loading label="Loading shelter map" />}
      </section>
      <section className="panel shelter-directory">
        <PanelTitle icon={<HousePlus size={17} />} title="Shelter locations" detail={shelters.data ? `${visible.length} of ${all.length} locations` : undefined} />
        <div className="shelter-tools" role="group" aria-label="Filter shelters">
          <label className="field-label"><span><Search size={15} aria-hidden="true" /> Search shelters</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
          <label className="field-label">Shelter filter<select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="">All shelters</option><option value="RELIEF">Relief shelters</option><option value="MEDICAL">Medical shelters</option><option value="limited">At or below 20% capacity available</option>
          </select></label>
        </div>
        <div className="shelter-directory-list">
          {visible.map((shelter) => <button className="shelter-option" key={shelter.id} type="button" aria-pressed={selected?.id === shelter.id} onClick={() => selectShelter(shelter.id)}>
            <span className="shelter-option-heading">
              <span className="shelter-option-name">{shelter.type === 'MEDICAL' ? <HeartPulse size={17} aria-hidden="true" /> : <Building2 size={17} aria-hidden="true" />}<strong>{shelter.name}</strong></span>
              <span className={'tag ' + (shelter.type === 'MEDICAL' ? 'tag-medium' : 'tag-neutral')}>{shelter.type === 'MEDICAL' ? 'Medical' : 'Relief'}</span>
            </span>
            <span className="shelter-option-capacity"><strong>{shelter.available}</strong> of {shelter.capacity} places available</span>
            <span className="capacity-bar shelter-capacity" aria-hidden="true">
              <span className="shelter-admitted" style={{ width: shelter.admitted * 100 / Math.max(1, shelter.capacity) + '%' }} />
              <span className="shelter-reserved" style={{ width: shelter.reserved * 100 / Math.max(1, shelter.capacity) + '%' }} />
            </span>
            <span className="shelter-meta"><span><Ticket size={15} aria-hidden="true" />{shelter.reserved} reserved</span><span><UsersRound size={15} aria-hidden="true" />{shelter.admitted} admitted</span>
              {shelter.available <= shelter.capacity * .2 && <span className="tag tag-high">Limited space</span>}</span>
          </button>)}
        </div>
        {shelters.data && visible.length === 0 && <Empty>{all.length ? 'No shelters match the filters.' : 'No shelters are configured for this exercise.'}</Empty>}
        {!shelters.data && offline && <Empty>Reconnect to load shelter locations.</Empty>}
        {shelters.isPending && !offline && <Loading label="Loading shelters" />}
        <ErrorNotice error={shelters.error} />
      </section>
    </div>
    {selected && <section className="panel shelter-reservations" aria-label="Shelter reservations and arrivals">
      <PanelTitle icon={<BedDouble size={18} />} title={selected.name} detail="Reservations and arrivals" actions={<Button disabled={offline || selected.available < 1} onClick={openReservation}><Plus size={17} /> Reserve spaces</Button>} />
      <div className="panel-body">
        {reservations.data?.length ? <table className="data-table compact-table reservation-results" role="table">
          <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Reservation</th><th scope="col" role="columnheader">Incident</th><th scope="col" role="columnheader">People</th><th scope="col" role="columnheader">Status</th><th scope="col" role="columnheader">Action</th></tr></thead><tbody role="rowgroup">
          {reservations.data.map((entry) => <tr role="row" key={entry.id}>
            <th scope="row" role="rowheader" className="mono"><span className="compact-cell-label" aria-hidden="true">Reservation</span>{entry.id.slice(0, 8)}</th>
            <td role="cell"><span className="compact-cell-label" aria-hidden="true">Incident</span>{incidents.data?.find((item) => item.id === entry.incidentId)?.summary ?? (entry.incidentId ? entry.incidentId.slice(0, 8) : 'Walk-in')}</td>
            <td role="cell"><span className="compact-cell-label" aria-hidden="true">People</span>{entry.people}</td>
            <td role="cell"><span className={'tag ' + (entry.status === 'ADMITTED' ? 'tag-green' : 'tag-medium')}>{entry.status === 'ADMITTED' ? 'Admitted' : 'Reserved'}</span></td>
            <td role="cell">{entry.status === 'RESERVED' && <Button variant="outline" size="sm" disabled={admit.isPending || offline} onClick={() => admit.mutate(entry.id)}><CircleCheck size={15} /> Check in</Button>}</td>
          </tr>)}
        </tbody></table> : reservations.isPending && !offline ? <Loading label="Loading reservations" /> : !reservations.isError && <Empty>{offline ? 'Reservation records load when connected.' : 'No reservations at this shelter.'}</Empty>}
        <ErrorNotice error={reservations.error ?? admit.error} />
        {admit.isSuccess || reserve.isSuccess ? <div className="notice notice-success" role="status"><CircleCheck size={17} /> {admit.isSuccess ? 'Arrival recorded.' : 'Reservation saved.'}</div> : null}
      </div>
    </section>}
    <Modal open={reservationOpen} onOpenChange={setReservationOpen} title="Reserve shelter spaces" description={selected ? selected.available + ' places available at ' + selected.name + '.' : 'Choose the required number of spaces.'}>
      <form className="form-stack" onSubmit={(event) => { event.preventDefault(); reserve.mutate() }}>
        <label className="field-label"><span><Link2 size={15} aria-hidden="true" /> Link to an incident</span><select value={incidentId} onChange={(event) => {
          setIncidentId(event.target.value)
          setPeople(incidents.data?.find((item) => item.id === event.target.value)?.people ?? 1)
        }}><option value="">Walk-in reservation</option>{incidents.data?.filter((item) => item.status !== 'RESOLVED').map((item) => <option key={item.id} value={item.id}>{item.summary} · {item.nodeId}</option>)}</select></label>
        {incidentId && recommendations.isPending && !offline && <Loading label="Checking reachable shelters" />}
        {recommended && <div className="route-summary"><Route size={17} /><div><strong>{recommended.shelter.name}</strong><small>Recommended · {recommended.route.travelMinutes.toFixed(1)} simulated minutes · {recommended.shelter.available} places</small></div>{recommended.shelter.id !== id && <Button variant="outline" size="sm" disabled={reserve.isPending} onClick={() => { selectShelter(recommended.shelter.id); setSearch(''); setFilter(''); setClientId(uuid()) }}>Use shelter</Button>}</div>}
        {incidentId && recommendations.data && !recommended && <p className="muted small">No reachable shelter suits this incident and headcount.</p>}
        <ErrorNotice error={recommendations.error} />
        <label className="field-label"><span><UsersRound size={15} aria-hidden="true" /> Places to reserve</span><input type="number" min="1" max={Math.min(200, selected?.available ?? 0)} required value={people || ''} onChange={(event) => setPeople(Number(event.target.value))} /></label>
        <ErrorNotice error={reserve.error} />
        <div className="modal-actions"><Button variant="outline" onClick={() => setReservationOpen(false)}>Cancel</Button><Button type="submit" disabled={reserve.isPending || offline}>Confirm reservation</Button></div>
      </form>
    </Modal>
  </>
}
