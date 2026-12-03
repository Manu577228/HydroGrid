import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { api } from '../api'
import { Button, ErrorNotice, PanelTitle } from './ui'
import { Sparkles } from 'lucide-react'

const suggestions = ['Which incidents should I prioritize?', 'Available rescue units?', 'Shelter capacity?', 'Which roads are blocked?', 'What next?']
type Reply = Awaited<ReturnType<typeof api.copilotChat>>

export function Copilot({ offline }: { offline: boolean }) {
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState<{ question: string; reply: Reply }[]>([])
  const chat = useMutation({
    mutationFn: (asked: string) => api.copilotChat(asked, messages[messages.length - 1]?.reply.topic ?? undefined),
    onSuccess: (reply, asked) => setMessages(previous => [...previous.slice(-9), { question: asked, reply }]),
  })
  const ask = (value: string) => {
    if (offline || chat.isPending || !value.trim()) return
    chat.mutate(value.trim())
    setQuestion('')
  }
  return <section className="panel" aria-label="AI Copilot" style={{ padding: '1rem', marginBottom: '1rem' }}>
    <PanelTitle icon={<Sparkles size={17} />} title="AI Copilot" detail="Exercise advisory only · Human review required" />
    <p>Ask about priorities, rescue capacity, shelters or road closures. Do not enter personal information.</p>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
      {suggestions.map(value => <Button key={value} disabled={offline || chat.isPending} onClick={() => ask(value)}>{value}</Button>)}
    </div>
    <div role="log" aria-live="polite" style={{ maxHeight: '22rem', overflowY: 'auto' }}>
      {messages.map((message, index) => <article key={index} style={{ padding: '0.75rem 0' }}>
        <strong>{message.question}</strong>
        <div style={{ whiteSpace: 'pre-wrap' }}>{message.reply.answer.split('\n').map((line, lineIndex) => <div key={lineIndex}>{line.split(/(\*\*[^*]+\*\*)/g).map((part, partIndex) => part.startsWith('**') && part.endsWith('**') ? <strong key={partIndex}>{part.slice(2, -2)}</strong> : part)}</div>)}</div>
        <small>{message.reply.mode === 'GROQ' ? (message.reply.model ?? 'Groq-assisted') : 'Deterministic engine'} · {new Date(message.reply.generatedAt).toLocaleTimeString()}</small>
      </article>)}
      {chat.isPending && <p>Preparing advisory response…</p>}
    </div>
    {chat.isError && <ErrorNotice error={chat.error} />}
    <form onSubmit={event => { event.preventDefault(); ask(question) }} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'end' }}>
      <label className="field-label" style={{ flex: 1 }}>Ask Copilot
        <input value={question} maxLength={300} disabled={offline || chat.isPending} onChange={event => setQuestion(event.target.value)} placeholder="Ask about this exercise" />
      </label>
      <Button type="submit" disabled={offline || chat.isPending || !question.trim()}>Ask</Button>
    </form>
    {offline && <p>Copilot requires a connection to HydroGrid.</p>}
  </section>
}
