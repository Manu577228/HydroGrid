import { useState, useEffect, useId, useRef, type Ref } from 'react'
import { useMutation } from '@tanstack/react-query'
import { api } from '../api'
import { Button, ErrorNotice } from './ui'
import { Sparkles, ChevronDown, ChevronUp, Send, ShieldCheck, Bot, LoaderCircle, RefreshCw } from 'lucide-react'

import './copilot.css'

const suggestions = ['Which incidents should I prioritize?', 'Available rescue units?', 'Shelter capacity?', 'Which roads are blocked?', 'What next?']
type Reply = Awaited<ReturnType<typeof api.copilotChat>>

export function Copilot({ offline, controlRef }: { offline: boolean; controlRef?: Ref<HTMLButtonElement> }) {
  const [expanded, setExpanded] = useState(true)
  const bodyId = useId()
  const logRef = useRef<HTMLDivElement>(null)
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState<{ question: string; reply: Reply }[]>([])
  const chat = useMutation({
    mutationFn: (asked: string) => api.copilotChat(asked, messages[messages.length - 1]?.reply.topic ?? undefined),
    onSuccess: (reply, asked) => {
      setMessages((previous) => [...previous.slice(-9), { question: asked, reply }])
      setQuestion((draft) => draft.trim() === asked ? '' : draft)
    },
  })
  useEffect(() => { if (expanded && logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight }, [messages, expanded])
  const ask = (value: string) => {
    if (offline || chat.isPending || !value.trim()) return
    chat.mutate(value.trim())
  }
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
        {suggestions.map(value => <button type="button" key={value} disabled={offline || chat.isPending} onClick={() => ask(value)}>{value}</button>)}
      </div>
      <div ref={logRef} role="log" aria-label="Copilot conversation" tabIndex={messages.length ? 0 : undefined} className="copilot-log">
        {!messages.length && !chat.isPending && !chat.isError && <div className="copilot-empty"><Bot size={24} aria-hidden="true" /><span>{offline ? 'Reconnect to ask about the exercise.' : 'Choose a question or ask about the current exercise.'}</span></div>}
        {messages.map((message, index) => <article key={index} className="copilot-turn">
          <div className="copilot-question">{message.question}</div>
          <div className="copilot-answer"><div className="copilot-author"><Bot size={16} aria-hidden="true" /> HydroGrid intelligence</div>
            {message.reply.answer.split('\n').filter(line => line !== 'Human review required. Exercise only.').map((line, lineIndex) => <div key={lineIndex} className={line.startsWith('AI commentary') ? 'copilot-advice' : undefined}>{line.replace('AI commentary (verify against the snapshot):', 'Suggested review:').split(/(\*\*[^*]+\*\*)/g).map((part, partIndex) => part.startsWith('**') && part.endsWith('**') ? <strong key={partIndex}>{part.slice(2, -2)}</strong> : part)}</div>)}
            <small className="copilot-meta">{message.reply.mode === 'GROQ' ? (message.reply.model ?? 'Groq-assisted') : 'Deterministic engine'} · <time dateTime={message.reply.generatedAt}>{new Date(message.reply.generatedAt).toLocaleTimeString()}</time></small>
          </div>
        </article>)}
      </div>
      {chat.isPending && <div className="copilot-pending" role="status"><span className="copilot-spinner"><LoaderCircle size={16} aria-hidden="true" /></span> Reviewing exercise snapshot…</div>}
      {chat.isError && <div className="copilot-error">
        <ErrorNotice error={chat.error} />
        <Button size="sm" variant="outline" disabled={offline} onClick={() => ask(chat.variables ?? '')}><RefreshCw size={15} aria-hidden="true" /> Retry last question</Button>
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
