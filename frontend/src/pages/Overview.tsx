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

import {
  ArrowRight, ArrowUpRight, Braces, CloudUpload, Crosshair, FlaskConical,
  Github, HousePlus, MapPinned, Radio, ShieldCheck, Siren, Workflow,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const workflow = [
  { title: 'Report an SOS', copy: 'Keep a practice report on the device through a network outage and synchronize it when the connection returns.', icon: CloudUpload, to: '/sos' },
  { title: 'Triage and dispatch', copy: 'Review priority, compare unit fit and pick a route that avoids mapped exercise hazards.', icon: Crosshair, to: '/command' },
  { title: 'Advance the mission', copy: 'Record departure, arrival and completion. Offline progress syncs with the incident timeline.', icon: Radio, to: '/responder' },
  { title: 'Coordinate shelter', copy: 'Reserve capacity and check people in, with separate space counts for both steps.', icon: HousePlus, to: '/shelters' },
]

const capabilities = [
  {
    icon: FlaskConical, title: 'Compare response strategies', to: '/simulation', action: 'Open simulation lab',
    detail: 'Compare FIFO, HydroGrid 2.0 and HydroGrid 3.0 under identical incidents, road conditions and resource constraints.',
  },
  {
    icon: MapPinned, title: 'Explore Bengaluru', to: '/live', action: 'View live Bengaluru',
    detail: 'Inspect mapped streets, current weather model estimates and official bulletins. Each layer carries its source and update time.',
  },
  {
    icon: Workflow, title: 'Review the exercise record', to: '/analytics', action: 'Open analytics and audit',
    detail: 'Review incident activity, mission outcomes and the operational decisions behind the results.',
  },
]

export function Overview() {
  return <>
    <section className="landing-hero" aria-labelledby="landing-title">
      <div className="landing-lead">
        <div className="landing-context"><ShieldCheck size={15} aria-hidden="true" /> Disaster response exercise</div>
        <h1 id="landing-title">Coordinate a <em>flood response.</em></h1>
        <p>Follow a Bengaluru exercise from the first SOS through triage, rescue dispatch and shelter admission. See how field updates synchronize after a connection returns.</p>
        <div className="landing-actions">
          <Link className="button button-primary button-lg" to="/command">Open command center <ArrowRight size={17} aria-hidden="true" /></Link>
          <Link className="button button-outline button-lg" to="/sos"><Siren size={17} aria-hidden="true" /> Practice SOS</Link>
        </div>
        <span className="landing-instant">The exercise is available without an account.</span>
      </div>
      <figure className="landing-scene">
        <img src="/hydrogrid-aerial.webp" width={1774} height={887} alt="Illustration of a flooded canal and road bridge at dusk" fetchPriority="high" />
        <figcaption><MapPinned size={15} aria-hidden="true" /><span>Bengaluru-inspired exercise illustration</span></figcaption>
      </figure>
    </section>

    <section className="landing-section" aria-labelledby="workflow-title">
      <header><h2 id="workflow-title">Exercise workflow</h2></header>
      <ol className="landing-flow">
        {workflow.map(({ title, copy, icon: Icon, to }) => <li key={title}><Link to={to} className="landing-stage">
          <span className="landing-stage-icon"><Icon size={20} aria-hidden="true" /></span>
          <span><strong>{title}</strong><small>{copy}</small></span>
          <ArrowUpRight className="landing-stage-arrow" size={16} aria-hidden="true" />
        </Link></li>)}
      </ol>
    </section>

    <section className="landing-section" aria-labelledby="capability-title">
      <header><h2 id="capability-title">Simulation and operational evidence</h2></header>
      <div className="landing-capabilities">
        {capabilities.map(({ icon: Icon, title, detail, action, to }) => <article key={title}>
          <span className="landing-stage-icon"><Icon size={21} aria-hidden="true" /></span>
          <h3>{title}</h3><p>{detail}</p>
          <Link to={to}>{action}<ArrowRight size={15} aria-hidden="true" /></Link>
        </article>)}
      </div>
    </section>

    <section className="landing-project" aria-labelledby="project-title">
      <article><Braces size={21} aria-hidden="true" /><div><h2 id="project-title">About HydroGrid</h2>
        <p>HydroGrid uses React, Spring Boot, PostgreSQL and PostGIS to test offline reporting, spatial routing and coordinated response. The simulation lab compares dispatch strategies using repeatable scenario inputs.</p>
        <a href="https://github.com/Manu577228/HydroGrid" target="_blank" rel="noreferrer"><Github size={15} aria-hidden="true" /> View project on GitHub <ArrowUpRight size={14} aria-hidden="true" /></a>
      </div></article>
      <article><ShieldCheck size={21} aria-hidden="true" /><div><h2>Exercise boundaries</h2>
        <p>Practice reports and missions stay in the exercise workspace. Live Bengaluru lists its data sources and their coverage. In India, use the official 112 number for emergencies.</p>
        <Link to="/operations">Official information channels <ArrowRight size={15} aria-hidden="true" /></Link>
      </div></article>
    </section>

    <footer className="landing-footer">
      <strong>HydroGrid</strong>
      <nav aria-label="Account options"><Link to="/login">Sign in</Link><Link to="/register">Create account</Link></nav>
    </footer>
  </>
}
