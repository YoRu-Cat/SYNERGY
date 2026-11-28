import { ArrowLeft, Check, CheckCheck, CircleAlert, Inbox, Loader2, MessageCircle, Pause, Play, RotateCw, Search, SendHorizontal } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { usePage } from '../../components/layout/AppLayout'
import { Avatar } from '../../components/ui/Avatar'
import { Button, ButtonLink, IconButton } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { EmptyState } from '../../components/ui/Page'
import { useApp } from '../../context/AppState'
import { usePrefs } from '../../context/PrefsContext'
import { getPerson } from '../../data/players'
import type { Conversation, Message } from '../../data/social'
import { useHaptics } from '../../lib/haptics'
import { cn } from '../../lib/utils'

function StatusLine({ m, onRetry }: { m: Message; onRetry: () => void }) {
  if (m.status === 'failed') {
    return (
      <p className="mt-1 flex items-center justify-end gap-1.5 text-caption font-medium text-danger">
        <Icon as={CircleAlert} size={13} /> Not sent ·
        <button type="button" onClick={onRetry} className="inline-flex items-center gap-1 underline underline-offset-2">
          <Icon as={RotateCw} size={12} /> Retry
        </button>
      </p>
    )
  }
  const map = {
    sending: { icon: Loader2, label: 'Sending…', cls: 'animate-spin' },
    sent: { icon: Check, label: 'Sent', cls: '' },
    read: { icon: CheckCheck, label: 'Read', cls: 'text-accent' },
  } as const
  const s = map[m.status ?? 'sent']
  return (
    <p className="mt-1 flex items-center justify-end gap-1 text-caption text-ink-2">
      <Icon as={s.icon} size={13} className={s.cls} /> {s.label} · {m.time}
    </p>
  )
}

function VoiceNote({ m, mine }: { m: Message; mine: boolean }) {
  const { prefs } = usePrefs()
  const [playing, setPlaying] = useState(false)
  const [showText, setShowText] = useState(false)
  const bars = [6, 12, 18, 10, 22, 14, 8, 16, 20, 12, 6, 14, 18, 9, 5, 12, 16, 8]
  useEffect(() => {
    if (!playing) return
    const t = window.setTimeout(() => setPlaying(false), (m.voice ?? 5) * 1000)
    return () => window.clearTimeout(t)
  }, [playing, m.voice])
  const captions = prefs.captions || showText
  return (
    <div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? 'Pause voice note' : `Play voice note, ${m.voice} seconds`}
          className={cn('grid size-9 shrink-0 place-items-center rounded-full', mine ? 'bg-bg text-ink' : 'bg-ink text-bg')}
        >
          <Icon as={playing ? Pause : Play} size={16} />
        </button>
        <span aria-hidden className="flex h-6 items-center gap-[3px]">
          {bars.map((h, i) => (
            <span key={i} className={cn('w-[3px] rounded-full', mine ? 'bg-bg/70' : 'bg-ink/45', playing && 'animate-pulse')} style={{ height: h }} />
          ))}
        </span>
        <span className="text-caption tabular-nums opacity-80">0:{String(m.voice ?? 0).padStart(2, '0')}</span>
      </div>
      {captions ? (
        <p className="mt-2 border-t border-current/15 pt-2 text-label italic">
          <span className="sr-only">Caption: </span>“{m.text}”
        </p>
      ) : (
        <button type="button" onClick={() => setShowText(true)} className="mt-1.5 text-caption underline underline-offset-2 opacity-80">
          Show caption
        </button>
      )}
    </div>
  )
}

function ChatList({ convos, activeId }: { convos: Conversation[]; activeId?: string }) {
  const [q, setQ] = useState('')
  const shown = convos.filter((c) => (getPerson(c.withId)?.name ?? '').toLowerCase().includes(q.toLowerCase()) || c.about?.label.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="flex h-full flex-col">
      <div className="p-3">
        <div className="field-box">
          <Icon as={Search} size={17} className="text-ink-2" />
          <label htmlFor="chat-search" className="sr-only">
            Search chats
          </label>
          <input id="chat-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chats" />
        </div>
      </div>
      <ul className="flex-1 overflow-y-auto px-2 pb-2" aria-label="Chats">
        {shown.map((c) => {
          const who = getPerson(c.withId)
          const last = c.messages[c.messages.length - 1]
          const active = c.id === activeId
          return (
            <li key={c.id}>
              <Link
                to={`/app/messages/${c.id}`}
                aria-current={active ? 'page' : undefined}
                className={cn('flex items-start gap-3 rounded-[16px] p-3 transition-colors', active ? 'bg-accent/10' : 'hover:bg-ink/4')}
              >
                <Avatar initials={who?.initials ?? '?'} size={48} online={who?.online} ring={active} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className={cn('truncate text-ink', c.unread ? 'font-bold' : 'font-semibold')}>{who?.name}</p>
                    <span className="shrink-0 text-caption text-ink-2">{last?.time}</span>
                  </div>
                  {c.about && <p className="truncate text-caption font-medium text-ink-2">About: {c.about.label}</p>}
                  <p className={cn('truncate text-label', c.unread ? 'font-medium text-ink' : 'text-ink-2')}>
                    {last ? (last.from === 'me' ? 'You: ' : '') + (last.voice ? 'Voice note' : last.text) : 'No messages yet'}
                  </p>
                </div>
                {c.unread > 0 && (
                  <span className="mt-1 grid min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-bold leading-5 text-on-accent">
                    {c.unread}
                    <span className="sr-only"> unread</span>
                  </span>
                )}
              </Link>
            </li>
          )
        })}
        {shown.length === 0 && <li className="p-4 text-center text-ink-2">No chats match “{q}”.</li>}
      </ul>
    </div>
  )
}

function ChatPane({ c }: { c: Conversation }) {
  const { sendMessage, retryMessage, markRead, online } = useApp()
  const buzz = useHaptics()
  const who = getPerson(c.withId)
  const [text, setText] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    markRead(c.id)
  }, [c.id, markRead])
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [c.messages.length])

  const send = () => {
    const t = text.trim()
    if (!t || !online) return
    sendMessage(c.id, t)
    buzz('tap')
    setText('')
  }
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <ButtonLink to="/app/messages" variant="ghost" className="btn-icon lg:hidden" aria-label="Back to chats">
          <Icon as={ArrowLeft} size={20} />
        </ButtonLink>
        <Avatar initials={who?.initials ?? '?'} size={40} online={who?.online} />
        <div className="min-w-0 flex-1">
          <Link to={`/app/players/${c.withId}`} className="font-semibold text-ink hover:underline">
            {who?.name}
          </Link>
          <p className="text-caption text-ink-2">{who?.online ? 'Online now' : 'Usually replies within an hour'}</p>
        </div>
        {c.about && (
          <Link to={c.about.to} className="chip max-md:hidden">
            About: {c.about.label}
          </Link>
        )}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-5" role="log" aria-label={`Conversation with ${who?.name}`} aria-live="polite">
        {c.messages.length === 0 && (
          <p className="mx-auto mt-10 max-w-[320px] text-center text-ink-2">Say hi to {who?.name.split(' ')[0]}. Mention a sport and a time to get a quick yes.</p>
        )}
        {c.messages.map((m) => {
          const mine = m.from === 'me'
          return (
            <div key={m.id} className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
              <div className="max-w-[72%] max-md:max-w-[88%]">
                <div
                  className={cn(
                    'rounded-[18px] px-4 py-2.5',
                    mine ? 'rounded-br-[6px] bg-ink text-bg' : 'rounded-bl-[6px] bg-surface text-ink shadow-[inset_0_0_0_1px_var(--line)]',
                    m.status === 'failed' && 'opacity-70',
                  )}
                >
                  {m.voice ? <VoiceNote m={m} mine={mine} /> : <p className="whitespace-pre-wrap">{m.text}</p>}
                </div>
                {mine ? (
                  <StatusLine m={m} onRetry={() => retryMessage(c.id, m.id)} />
                ) : (
                  <p className="mt-1 text-caption text-ink-2">{m.time}</p>
                )}
              </div>
            </div>
          )
        })}
        <div ref={endRef} />
      </div>

      <form
        className="border-t border-line p-3"
        onSubmit={(e) => {
          e.preventDefault()
          send()
        }}
      >
        {!online && <p className="mb-2 text-label font-medium text-warning">Messaging is paused while you're offline.</p>}
        <div className="flex items-end gap-2">
          <label htmlFor="composer" className="sr-only">
            Message {who?.name}
          </label>
          <textarea
            id="composer"
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKey}
            disabled={!online}
            placeholder={`Message ${who?.name.split(' ')[0]}…`}
            className="max-h-32 min-h-11 flex-1 resize-none rounded-btn bg-surface px-4 py-2.5 text-body text-ink shadow-[inset_0_0_0_1px_var(--line-strong)] outline-none placeholder:text-ink-3 focus:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_4px_color-mix(in_srgb,var(--accent)_16%,transparent)] disabled:bg-sec"
          />
          <IconButton type="submit" label="Send message" icon={SendHorizontal} variant="primary" disabled={!text.trim() || !online} tooltipSide="top" />
        </div>
        <p className="mt-1.5 text-caption text-ink-2 max-md:hidden">Enter to send · Shift Enter for a new line</p>
      </form>
    </div>
  )
}

export default function Messages() {
  const { id } = useParams()
  const { conversations } = useApp()
  const navigate = useNavigate()
  usePage('Messages')
  const active = conversations.find((c) => c.id === id)

  useEffect(() => {
    if (id && !active) navigate('/app/messages', { replace: true })
  }, [id, active, navigate])

  if (conversations.length === 0) {
    return (
      <EmptyState icon={Inbox} title="No messages yet" body="When you message a player or a seller, the chat shows up here." className="mx-auto max-w-[720px]">
        <ButtonLink to="/app/players" variant="primary">
          Find players
        </ButtonLink>
      </EmptyState>
    )
  }

  return (
    <div className="ts-stack glass-card mx-auto grid h-[calc(100dvh-140px)] min-h-[520px] max-w-[1240px] grid-cols-[340px_1fr] overflow-hidden rounded-panel max-lg:grid-cols-1 max-md:h-[calc(100dvh-200px)]">
      <aside className={cn('border-r border-line max-lg:border-r-0', active && 'ts-hide max-lg:hidden')} aria-label="Chats list">
        <ChatList convos={conversations} activeId={active?.id} />
      </aside>
      <section className={cn('min-w-0', !active && 'max-lg:hidden')} aria-label="Chat">
        {active ? (
          <ChatPane key={active.id} c={active} />
        ) : (
          <div className="grid h-full place-items-center p-6 text-center">
            <div>
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-ink/6 text-ink-2">
                <Icon as={MessageCircle} size={26} />
              </span>
              <h2 className="mt-4 text-h1 text-ink">Pick a chat</h2>
              <p className="mt-1 text-ink-2">Choose a conversation on the left, or start one from a player's profile.</p>
              <Button variant="secondary" className="mt-5" onClick={() => navigate('/app/players')}>
                Find players
              </Button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
