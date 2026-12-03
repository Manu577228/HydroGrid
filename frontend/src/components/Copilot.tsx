import { useState, useEffect, useRef } from 'react'
import { useMutation } from '@tanstack/react-query'
import { api } from '../api'
import { Button, ErrorNotice } from './ui'
import { Sparkles, ChevronDown, ChevronUp, Send, ShieldCheck, Bot, LoaderCircle } from 'lucide-react'

import './copilot.css'

const suggestions = ['Which incidents should I prioritize?', 'Available rescue units?', 'Shelter capacity?', 'Which roads are blocked?', 'What next?']
type Reply = Awaited<ReturnType<typeof api.copilotChat>>

export function Copilot({ offline }: { offline: boolean }) {
  const [expanded, setExpanded] = useState(true)
  const logRef = useRef<HTMLDivElement>(null)
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState<{ question: string; reply: Reply }[]>([])
  const chat = useMutation({
    mutationFn: (asked: string) => api.copilotChat(asked, messages[messages.length - 1]?.reply.topic ?? undefined),
    onSuccess: (reply, asked) => setMessages(previous => [...previous.slice(-9), { question: asked, reply }]),
  })
  useEffect(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight }, [messages, chat.isPending, expanded])
  const ask = (value: string) => {
    if (offline || chat.isPending || !value.trim()) return
    chat.mutate(value.trim())
    setQuestion('')
  }
  return <section className="panel copilot-shell" aria-label="AI Copilot">
    <button type="button" className="copilot-header" aria-expanded={expanded} aria-controls="copilot-body" onClick={() => setExpanded(!expanded)}>
      <span className="copilot-emblem"><Sparkles size={21} /></span>
      <span className="copilot-heading"><strong>AI Copilot</strong><small>Operational intelligence · Exercise workspace</small></span>
      <span className="copilot-state">{offline ? 'Offline' : 'Ready'}</span>
      {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
    </button>
    {expanded && <div id="copilot-body" className="copilot-body">
      <div className="copilot-safety"><ShieldCheck size={16} /> Read-only advisory · Human review required</div>
      <div className="copilot-suggestions">
        {suggestions.map(value => <button type="button" key={value} disabled={offline || chat.isPending} onClick={() => ask(value)}>{value}</button>)}
      </div>
      <div ref={logRef} role="log" aria-live="polite" className="copilot-log">
        {!messages.length && !chat.isPending && <div className="copilot-empty"><Bot size={28}/><strong>How can I help with this exercise?</strong><span>Review incident priorities, rescue capacity, shelter places or road closures.</span></div>}
        {messages.map((message, index) => <article key={index} className="copilot-turn">
          <div className="copilot-question">{message.question}</div>
          <div className="copilot-answer"><div className="copilot-author"><Bot size={16}/> HydroGrid intelligence</div>
            {message.reply.answer.split('\n').filter(line => line !== 'Human review required. Exercise only.').map((line, lineIndex) => <div key={lineIndex} className={line.startsWith('AI commentary') ? 'copilot-advice' : undefined}>{line.replace('AI commentary (verify against the snapshot):', 'Suggested review:').split(/(\*\*[^*]+\*\*)/g).map((part, partIndex) => part.startsWith('**') && part.endsWith('**') ? <strong key={partIndex}>{part.slice(2, -2)}</strong> : part)}</div>)}
            <small className="copilot-meta">{message.reply.mode === 'GROQ' ? (message.reply.model ?? 'Groq-assisted') : 'Deterministic engine'} · {new Date(message.reply.generatedAt).toLocaleTimeString()}</small>
          </div>
        </article>)}
        {chat.isPending && <div className="copilot-pending"><LoaderCircle size={16}/> Reviewing exercise snapshot…</div>}
      </div>
      {chat.isError && <ErrorNotice error={chat.error} />}
      <form className="copilot-composer" onSubmit={event => { event.preventDefault(); ask(question) }}>
        <label className="field-label">Ask Copilot
          <input value={question} maxLength={300} disabled={offline || chat.isPending} onChange={event => setQuestion(event.target.value)} placeholder="Ask about this exercise" />
        </label>
        <Button type="submit" disabled={offline || chat.isPending || !question.trim()}><Send size={16}/> Ask</Button>
      </form>
      <small className="copilot-privacy">{offline ? 'Reconnect to use Copilot.' : 'Synthetic exercise only. Do not enter personal information.'}</small>
    </div>}
  </section>
}
