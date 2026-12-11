import { FormEvent, useEffect, useRef, useState } from 'react'
import { MessageCircle, Send, X } from 'lucide-react'
import { topicsFor, type Audience } from '@/src/lib/help/guide'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

function CometFace({ size = 36 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 36 36" className="flex-shrink-0">
      <path d="M2 6 L20 14 L12 22 Z" fill="#FFD23F" />
      <circle cx="21" cy="21" r="13" fill="#4DE2F0" />
      <circle cx="17" cy="19" r="2.2" fill="#0B1026" />
      <circle cx="26" cy="19" r="2.2" fill="#0B1026" />
      <path d="M17 25 Q21.5 29 26 25" stroke="#0B1026" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  )
}

/** Comet, the floating help guide. */
export function CometHelp({ audience }: { audience: Audience }) {
  const greeting =
    audience === 'kid'
      ? 'Hi pilot, I am Comet. Ask me how missions and stars work.'
      : 'Hi, I am Comet, your help guide. Ask me how to do anything in the app.'
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const suggestions = topicsFor(audience).slice(0, audience === 'kid' ? 3 : 4)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [messages, sending])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  async function ask(question: string) {
    const text = question.trim()
    if (!text || sending) return
    const next: ChatMessage[] = [...messages, { role: 'user', content: text }]
    setMessages(next)
    setInput('')
    setSending(true)
    try {
      const response = await fetch('/api/help/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audience, messages: next }),
      })
      if (!response.ok) throw new Error('Request failed')
      const data = await response.json()
      setMessages([...next, { role: 'assistant', content: data.reply }])
    } catch {
      setMessages([
        ...next,
        { role: 'assistant', content: 'I lost my signal for a moment. Please try again.' },
      ])
    } finally {
      setSending(false)
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    ask(input)
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-primary px-5 py-3.5 font-semibold text-primary-foreground shadow-lg hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
        Ask Comet
      </button>
    )
  }

  return (
    <section
      aria-label="Comet help guide"
      className="no-print fixed bottom-5 right-5 z-50 flex max-h-[min(560px,calc(100vh-40px))] w-[min(380px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl"
    >
      <header className="flex items-center gap-3 border-b bg-muted px-4 py-3">
        <CometFace />
        <div className="flex-1">
          <p className="font-display font-bold leading-tight">Comet</p>
          <p className="text-xs text-muted-foreground">Your help guide</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close help"
          className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-accent"
        >
          <X className="h-5 w-5" />
        </button>
      </header>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
        <p className="max-w-[85%] rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm">{greeting}</p>
        {messages.length === 0 && (
          <div className="flex flex-col items-start gap-2">
            {suggestions.map((topic) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => ask(topic.question)}
                className="min-h-[44px] rounded-full border border-primary px-4 py-2 text-left text-sm text-primary hover:bg-primary/10"
              >
                {topic.question}
              </button>
            ))}
          </div>
        )}
        {messages.map((message, index) => (
          <p
            key={index}
            className={
              message.role === 'user'
                ? 'ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-primary px-4 py-3 text-sm text-primary-foreground'
                : 'max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm'
            }
          >
            {message.content}
          </p>
        ))}
        {sending && (
          <p className="max-w-[85%] rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm text-muted-foreground">
            Comet is thinking…
          </p>
        )}
      </div>

      <form onSubmit={onSubmit} className="flex items-center gap-2 border-t p-3">
        <label htmlFor="comet-question" className="sr-only">
          Ask Comet a question
        </label>
        <input
          id="comet-question"
          ref={inputRef}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          maxLength={500}
          placeholder="Type your question"
          className="h-11 flex-1 rounded-xl border border-input px-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          aria-label="Send question"
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground disabled:opacity-50"
        >
          <Send className="h-5 w-5" />
        </button>
      </form>
    </section>
  )
}
