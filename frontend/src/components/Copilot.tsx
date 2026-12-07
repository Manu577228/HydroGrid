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

import { useState, useEffect, useId, useRef, type Ref } from 'react'
import { useMutation } from '@tanstack/react-query'
import { ArrowUpRight, Bot, ChevronDown, ChevronUp, LoaderCircle, RefreshCw, Send, ShieldCheck, Sparkles, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api, type CopilotQuestion, type CopilotReply } from '../api'
import { compactId, uuidPattern } from '../intelligence'
import type { Unit } from '../types'
import { Button, ErrorNotice, SeverityBadge } from './ui'

import './copilot.css'

const suggestions = ['Which incidents should I prioritize?', 'Available rescue units?', 'Global fleet plan?', 'Shelter capacity?', 'Which roads are blocked?']
const allocationQuestion = 'Explain the rescue allocation for this incident.'
type ChatContext = Omit<CopilotQuestion, 'question'>
type ConversationTurn = { id: number; question: string; reply: CopilotReply }
type CopilotUnit = Pick<Unit, 'id' | 'name'>

export function Copilot({ offline, controlRef, selectedIncidentId, units }: {
  offline: boolean
  controlRef?: Ref<HTMLButtonElement>
  selectedIncidentId?: string
  units?: CopilotUnit[]
}) {
  const [expanded, setExpanded] = useState(true)
  const bodyId = useId()
  const logRef = useRef<HTMLDivElement>(null)
  const nextTurn = useRef(0)
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState<ConversationTurn[]>([])
  const [context, setContext] = useState<ChatContext>({})
  const chat = useMutation({
    mutationFn: api.copilotChat,
    onSuccess: (reply, asked) => {
      const turn = { id: nextTurn.current++, question: asked.question, reply }
      setMessages((previous) => [...previous.slice(-9), turn])
      setContext({
        contextTopic: reply.topic ?? undefined,
        contextIncidentId: reply.incidentId && uuidPattern.test(reply.incidentId) ? reply.incidentId : undefined,
      })
      setQuestion((draft) => draft.trim() === asked.question ? '' : draft)
    },
  })
  useEffect(() => { if (expanded && logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight }, [messages, expanded])
  const ask = (value: string, activeContext: ChatContext = context) => {
    if (offline || chat.isPending || !value.trim()) return
    chat.mutate({ ...activeContext, question: value.trim() })
  }
  const explain = (incidentId: string) => ask(allocationQuestion, { contextIncidentId: incidentId })
  return <section className="panel copilot-shell" aria-label="AI Copilot">
    <h2>
      <button ref={controlRef} type="button" className="copilot-header" aria-expanded={expanded} aria-controls={bodyId} onClick={() => setExpanded((value) => !value)}>
        <span className="copilot-emblem"><Sparkles size={20} aria-hidden="true" /></span>
        <span className="copilot-heading">AI Copilot<small>Exercise workspace</small></span>
        {offline && <span className="copilot-state">Offline</span>}
        {expanded ? <ChevronUp size={18} aria-hidden="true" /> : <ChevronDown size={18} aria-hidden="true" />}
      </button>
    </h2>
    <div id={bodyId} className="copilot-body" hidden={!expanded}>
      <div className="copilot-safety"><ShieldCheck size={16} aria-hidden="true" /> Read-only advisory · Human review required</div>
      <div className="copilot-suggestions" role="group" aria-label="Suggested questions">
        {suggestions.map((value) => <button type="button" key={value} disabled={offline || chat.isPending} onClick={() => ask(value, {})}>{value}</button>)}
        {selectedIncidentId && <button type="button" disabled={offline || chat.isPending} onClick={() => explain(selectedIncidentId)}>Explain selected allocation</button>}
        {context.contextTopic && <button type="button" disabled={offline || chat.isPending} onClick={() => ask('What next?')}>What next?</button>}
      </div>
      <div ref={logRef} role="log" aria-label="Copilot conversation" tabIndex={messages.length ? 0 : undefined} className="copilot-log">
        {!messages.length && !chat.isPending && !chat.isError && <div className="copilot-empty"><Bot size={24} aria-hidden="true" /><span>{offline ? 'Reconnect to ask about the exercise.' : 'Choose a question or ask about the current exercise.'}</span></div>}
        {messages.map((message) => <article key={message.id} className="copilot-turn">
          <div className="copilot-question">{message.question}</div>
          <CopilotAnswer reply={message.reply} units={units} explain={explain} canAsk={!offline && !chat.isPending} />
        </article>)}
      </div>
      {chat.isPending && <div className="copilot-pending" role="status"><span className="copilot-spinner"><LoaderCircle size={16} aria-hidden="true" /></span> Reviewing exercise snapshot…</div>}
      {chat.isError && <div className="copilot-error">
        <ErrorNotice error={chat.error} />
        <Button size="sm" variant="outline" disabled={offline} onClick={() => { if (chat.variables) chat.mutate(chat.variables) }}><RefreshCw size={15} aria-hidden="true" /> Retry last question</Button>
      </div>}
      {context.contextIncidentId && <div className="copilot-context">
        <span>Following <IncidentLink id={context.contextIncidentId} /></span>
        <Button size="sm" variant="ghost" disabled={chat.isPending} onClick={() => setContext({})}><X size={14} aria-hidden="true" /> Clear incident context</Button>
      </div>}
      <form className="copilot-composer" onSubmit={event => { event.preventDefault(); ask(question) }}>
        <label className="field-label">Ask Copilot
          <input value={question} maxLength={300} disabled={offline} aria-describedby={`${bodyId}-privacy`} onChange={event => setQuestion(event.target.value)} placeholder="Ask about this exercise" />
        </label>
        <Button type="submit" disabled={offline || chat.isPending || !question.trim()}><Send size={16} aria-hidden="true" /> Ask</Button>
      </form>
      <small className="copilot-privacy" id={`${bodyId}-privacy`}>Use synthetic exercise details only. Leave personal information out.</small>
    </div>
  </section>
}

function IncidentLink({ id }: { id: string }) {
  return <Link className="text-link" to={`/incidents?id=${encodeURIComponent(id)}`}>Incident {compactId(id)} <ArrowUpRight size={13} aria-hidden="true" /></Link>
}

function CopilotAnswer({ reply, units, explain, canAsk }: {
  reply: CopilotReply
  units?: CopilotUnit[]
  explain: (incidentId: string) => void
  canAsk: boolean
}) {
  const allocation = reply.allocation
  const references = (reply.references ?? []).filter((reference) => uuidPattern.test(reference.incidentId) && reference.incidentId !== allocation?.incidentId)
  const lines = reply.answer.split('\n').filter((line) => line.trim() && line !== 'Human review required. Exercise only.')
  const legacyPrefix = 'AI commentary (verify against the snapshot):'
  const answer = lines.filter((line) => !line.startsWith(legacyPrefix)).join('\n')
  const review = reply.reviewSuggestion ?? lines.find((line) => line.startsWith(legacyPrefix))?.slice(legacyPrefix.length).trim()
  return <div className="copilot-answer">
    <div className="copilot-author"><Bot size={16} aria-hidden="true" /> HydroGrid intelligence</div>
    <p className="copilot-answer-text">{answer}</p>
    {references.length > 0 && <div className="copilot-answer-section">
      <h3>Referenced incidents</h3>
      <ul className="copilot-data-list">
        {references.map((reference) => <li key={reference.incidentId}>
          <div><IncidentLink id={reference.incidentId} /><div className="copilot-reference-facts"><SeverityBadge severity={reference.severity} /> <span>{reference.score} points · {reference.people} {reference.people === 1 ? 'person' : 'people'}</span></div></div>
          <Button size="sm" variant="outline" disabled={!canAsk} aria-label={`Explain allocation for incident ${compactId(reference.incidentId)}`} onClick={() => explain(reference.incidentId)}>Explain allocation</Button>
        </li>)}
      </ul>
    </div>}
    {allocation && <div className="copilot-answer-section">
      <h3>Rescue allocation</h3>
      {uuidPattern.test(allocation.incidentId) && <IncidentLink id={allocation.incidentId} />}
      <p>{allocation.advisory}</p>
      {allocation.feasible && allocation.allocations.length > 0 && <ul className="copilot-data-list" aria-label="Proposed rescue units">
        {allocation.allocations.map((assignment) => <li key={assignment.unitId}>
          <strong>{units?.find((unit) => unit.id === assignment.unitId)?.name ?? `Unit ${compactId(assignment.unitId)}`}</strong>
          <span>{assignment.people} {assignment.people === 1 ? 'person' : 'people'} · {assignment.travelMinutes.toFixed(1)} min estimated</span>
        </li>)}
      </ul>}
    </div>}
    {review && <div className="copilot-advice"><strong>Suggested review</strong><p>{review}</p></div>}
    <small className="copilot-meta">{reply.mode === 'GROQ' ? (reply.model ?? 'Groq-assisted') : 'Deterministic engine'} · <time dateTime={reply.generatedAt}>{new Date(reply.generatedAt).toLocaleTimeString()}</time></small>
  </div>
}
