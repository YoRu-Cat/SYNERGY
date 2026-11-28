import { Accessibility, CalendarDays, ChevronRight, Keyboard, Rocket, Search, ShieldCheck, ShoppingBag, ThumbsDown, ThumbsUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import { usePage } from '../../components/layout/AppLayout'
import { ShortcutList } from '../../components/overlays/ShortcutsDialog'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { Panel } from '../../components/ui/Page'
import { cn } from '../../lib/utils'

interface Article {
  id: string
  cat: string
  title: string
  steps: string[]
}

const CATS = [
  { id: 'start', label: 'Getting started', icon: Rocket, blurb: 'Your profile, finding players, first game' },
  { id: 'sessions', label: 'Sessions', icon: CalendarDays, blurb: 'Joining, hosting, waiting lists' },
  { id: 'market', label: 'Marketplace', icon: ShoppingBag, blurb: 'Buying, selling, staying safe' },
  { id: 'safety', label: 'Safety & accessibility', icon: ShieldCheck, blurb: 'Reports, text size, narration' },
]

const ARTICLES: Article[] = [
  {
    id: 'join',
    cat: 'sessions',
    title: 'How to join a session',
    steps: [
      'Open Sessions from the rail (or press Ctrl 3).',
      'Pick a session. Open and Almost full ones still have spots; the bar shows how many.',
      'Check when, where, who and the cost, then press Join session.',
      "You'll see “You're in” with Undo for 5 seconds, in case you tapped by mistake.",
      'If it is full, press Join waiting list. We tell you your place and message you if a spot opens.',
    ],
  },
  {
    id: 'host',
    cat: 'sessions',
    title: 'How to host a game',
    steps: [
      'Press Create session on Home or Sessions (or Ctrl N).',
      'Choose the sport, date and time. Past dates are blocked.',
      'Pick a place from the suggestions and set a player limit of at least 2.',
      'Check the live preview on the right, then press Create session.',
    ],
  },
  {
    id: 'find',
    cat: 'start',
    title: 'Finding players near you',
    steps: ['Open Players (Ctrl 2).', 'Use the Sport, Skill, Distance and Availability filters.', 'If nobody shows up, press Widen to 5 km.', 'Press Message to say hi, or Invite to add them to one of your sessions.'],
  },
  {
    id: 'sell',
    cat: 'market',
    title: 'Selling your gear',
    steps: ['Go to Market and press Sell gear.', 'Add up to 5 photos under 5 MB each. Bigger photos can be resized for you.', 'Use the price hint to pick a fair price.', 'Submit for review. Most listings go live in about 2 hours.'],
  },
  {
    id: 'buy',
    cat: 'market',
    title: 'Buying safely',
    steps: ['Message the seller first if you have questions.', 'Choose Meet and pick up, or Seller delivers (you add an address).', 'Confirm. You can cancel free for 30 minutes.', 'Meet in a public place and check the item before you pay.'],
  },
  {
    id: 'a11y',
    cat: 'safety',
    title: 'Making Synergy easier to use',
    steps: [
      'Open Settings → Accessibility (Ctrl Alt A). It also works before you log in.',
      'Set text size up to 200%. Pages reflow so nothing is cut off.',
      'Turn on Screen narration to hear what you focus. Press Ctrl to stop it.',
      'Pick a Colour-blind mode, or High contrast for black, white and yellow focus.',
    ],
  },
  {
    id: 'report',
    cat: 'safety',
    title: 'Reporting a player or listing',
    steps: ['Open their profile, or the listing’s … menu.', 'Choose Report and pick a reason.', 'We review every report within 24 hours. They never see who reported them.'],
  },
  {
    id: 'profile',
    cat: 'start',
    title: 'Setting up your profile',
    steps: ['Click your avatar in the top bar.', 'Add your sports, skill and area.', 'Press Save. If you leave without saving, we ask first.'],
  },
]

export default function Help() {
  usePage('Help centre')
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<string | null>(null)
  const [openId, setOpenId] = useState('join')
  const [vote, setVote] = useState<Record<string, 'yes' | 'no'>>({})

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return ARTICLES.filter((a) => (!cat || a.cat === cat) && (!s || `${a.title} ${a.steps.join(' ')}`.toLowerCase().includes(s)))
  }, [q, cat])
  const article = ARTICLES.find((a) => a.id === openId) ?? ARTICLES[0]

  return (
    <div className="mx-auto max-w-[1100px] space-y-6">
      <div className="glass-card rounded-panel p-8 text-center max-md:p-5">
        <h2 className="text-display text-ink">How can we help?</h2>
        <div className="field-box mx-auto mt-5 max-w-[560px]">
          <Icon as={Search} size={18} className="text-ink-2" />
          <label htmlFor="help-q" className="sr-only">
            Search help articles
          </label>
          <input id="help-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “waiting list” or “text size”" />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1" role="group" aria-label="Categories">
        {CATS.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={cat === c.id}
            onClick={() => setCat(cat === c.id ? null : c.id)}
            className={cn('glass-card lift rounded-card p-5 text-left', cat === c.id && 'shadow-[inset_0_0_0_2px_var(--ink)]')}
          >
            <span className="grid size-10 place-items-center rounded-[12px] bg-ink/5 text-ink">
              <Icon as={c.icon} size={20} />
            </span>
            <span className="mt-3 block font-semibold text-ink">{c.label}</span>
            <span className="block text-label text-ink-2">{c.blurb}</span>
          </button>
        ))}
      </div>

      <div className="ts-stack grid grid-cols-[320px_minmax(0,1fr)] gap-5 max-lg:grid-cols-1">
        <Panel className="h-fit p-3" aria-labelledby="art-list">
          <h3 id="art-list" className="px-2 pb-2 pt-2 text-h2 text-ink">
            Articles {cat && <span className="text-label font-normal text-ink-2">· {CATS.find((c) => c.id === cat)?.label}</span>}
          </h3>
          <ul aria-live="polite">
            {list.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  aria-current={a.id === openId ? 'true' : undefined}
                  onClick={() => setOpenId(a.id)}
                  className={cn('flex w-full items-center justify-between gap-2 rounded-[12px] px-3 py-2.5 text-left', a.id === openId ? 'bg-ink/7 font-semibold text-ink' : 'text-ink hover:bg-ink/4')}
                >
                  {a.title}
                  <Icon as={ChevronRight} size={16} className="text-ink-3" />
                </button>
              </li>
            ))}
            {list.length === 0 && <li className="px-3 py-4 text-ink-2">No articles match. Try another word.</li>}
          </ul>
        </Panel>

        <Panel className="p-7" aria-labelledby="article-h">
          <p className="text-caption font-semibold uppercase tracking-[0.08em] text-ink-2">{CATS.find((c) => c.id === article.cat)?.label}</p>
          <h3 id="article-h" className="mt-1 text-display text-ink">
            {article.title}
          </h3>
          <ol className="mt-6 space-y-4">
            {article.steps.map((s, i) => (
              <li key={i} className="flex gap-4">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink font-display text-[15px] font-semibold text-bg">{i + 1}</span>
                <p className="pt-1 text-ink">{s}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-line pt-5">
            {vote[article.id] ? (
              <p role="status" className="font-medium text-ink">
                {vote[article.id] === 'yes' ? 'Thanks! Glad it helped.' : "Thanks. We'll improve this article."}
              </p>
            ) : (
              <>
                <p className="font-medium text-ink">Was this helpful?</p>
                <Button size="sm" icon={ThumbsUp} onClick={() => setVote((v) => ({ ...v, [article.id]: 'yes' }))}>
                  Yes
                </Button>
                <Button size="sm" icon={ThumbsDown} onClick={() => setVote((v) => ({ ...v, [article.id]: 'no' }))}>
                  No
                </Button>
              </>
            )}
          </div>
        </Panel>
      </div>

      <Panel aria-labelledby="keys-h" className="p-6">
        <div className="mb-3 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-[12px] bg-ink/5 text-ink">
            <Icon as={Keyboard} size={20} />
          </span>
          <div>
            <h3 id="keys-h" className="text-h2 text-ink">
              Keyboard cheat sheet
            </h3>
            <p className="text-label text-ink-2">Press ? or Ctrl / anywhere to open it.</p>
          </div>
          <Icon as={Accessibility} size={20} className="ml-auto text-ink-3" />
        </div>
        <ShortcutList />
      </Panel>
    </div>
  )
}
