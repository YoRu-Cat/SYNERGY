import {
  ArrowRight,
  CalendarPlus,
  CalendarDays,
  Grid2x2,
  List,
  Lock,
  Mail,
  Plus,
  Search,
  Trash2,
  TriangleAlert,
  Flag,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { ArtTile } from '../components/cards/ArtTile'
import { ListingCard, ListingRow } from '../components/cards/ListingCard'
import { PlayerCard } from '../components/cards/PlayerCard'
import { SessionCard, SessionRow } from '../components/cards/SessionCard'
import { NavRail } from '../components/layout/NavRail'
import { ScreenBackground } from '../components/layout/ScreenBackground'
import { TopBar } from '../components/layout/TopBar'
import { Wordmark } from '../components/layout/Wordmark'
import { Avatar, AvatarStack } from '../components/ui/Avatar'
import { Button, IconButton } from '../components/ui/Button'
import { Chip, RemovableChip, SkillPill, StatusPill } from '../components/ui/Chip'
import { DropdownChip } from '../components/ui/DropdownChip'
import { PasswordField, TextField } from '../components/ui/Input'
import { Keys } from '../components/ui/Kbd'
import { DialogPanel, Modal } from '../components/ui/Modal'
import { ProgressBar, SkeletonCard } from '../components/ui/Progress'
import { Segmented } from '../components/ui/Segmented'
import { ToastView, useToast } from '../components/ui/Toast'
import { Switch, ToggleRow } from '../components/ui/Toggle'
import { Tooltip } from '../components/ui/Tooltip'
import { ThemeScope, useTheme, type Theme } from '../context/ThemeContext'
import { listings } from '../data/listings'
import { players } from '../data/players'
import { sessions } from '../data/sessions'
import type { ArtName, Status } from '../data/types'

const STATUSES: Status[] = ['open', 'almost-full', 'full', 'pending', 'sold', 'suspended', 'approved', 'reported', 'draft', 'online', 'joined']
const ARTS: ArtName[] = ['football', 'cricket-ball', 'shuttlecock', 'racket', 'dumbbell']
const SWATCHES = [
  ['bg', '--bg'],
  ['surface', '--surface'],
  ['tile', '--tile'],
  ['ink', '--ink'],
  ['ink-2', '--ink-2'],
  ['ink-3', '--ink-3'],
  ['accent', '--accent'],
  ['danger', '--danger'],
  ['warning', '--warning'],
  ['success', '--success'],
] as const

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-10 first:border-t-0 first:pt-2">
      <div className="mb-6 flex items-baseline gap-3">
        <h2 className="text-display text-ink">{title}</h2>
        {note && <p className="text-label text-ink-2">{note}</p>}
      </div>
      {children}
    </section>
  )
}

function Label({ children }: { children: ReactNode }) {
  return <p className="mb-2 text-caption font-semibold uppercase tracking-[0.08em] text-ink-3">{children}</p>
}

function KitBody({ theme, onOpenModal }: { theme: Theme; onOpenModal: () => void }) {
  const toast = useToast()
  const [skill, setSkill] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate')
  const [view, setView] = useState<'list' | 'grid'>('grid')
  const [tab, setTab] = useState<'upcoming' | 'mine' | 'hosting'>('upcoming')
  const [sports, setSports] = useState<string[]>(['Football'])
  const [sport, setSport] = useState<string | null>('Football')
  const [dist, setDist] = useState<string | null>(null)
  const [t1, setT1] = useState(true)
  const [t2, setT2] = useState(false)
  const [email, setEmail] = useState('')

  const toggleSport = (s: string) => setSports((xs) => (xs.includes(s) ? xs.filter((x) => x !== s) : [...xs, s]))

  return (
    <div className="mx-auto max-w-[1280px] px-10 pb-16 pt-10 max-md:px-4">
      <header className="mb-8 flex items-center justify-between gap-4">
        <div>
          <p className="text-label font-semibold uppercase tracking-[0.12em] text-ink-2">Component kit · {theme}</p>
          <h1 className="mt-1 text-hero text-ink">
            {theme === 'light' ? 'Light' : 'Dark'} theme
          </h1>
        </div>
        <Wordmark size={28} />
      </header>

      {/* ---------- Tokens ---------- */}
      <Section title="Colour" note="6 : 3 : 1 — surfaces, ink, accent only for the one primary action">
        <div className="grid grid-cols-5 gap-3 max-md:grid-cols-2">
          {SWATCHES.map(([name, v]) => (
            <div key={name} className="glass-card overflow-hidden rounded-[16px]">
              <div className="h-16 shadow-[inset_0_-1px_0_var(--line)]" style={{ background: `var(${v})` }} />
              <div className="px-3 py-2">
                <p className="text-label font-semibold text-ink">{name}</p>
                <p className="text-caption text-ink-2">{v}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="relative mt-6 overflow-hidden rounded-panel p-8">
          <ScreenBackground position="absolute" className="z-0" />
          <div className="relative grid grid-cols-3 gap-4 max-md:grid-cols-1">
            <div className="glass-thin rounded-card p-5">
              <p className="font-semibold">Glass · thin</p>
              <p className="text-label text-ink-2">Top bar, chips, inputs. Blur 16.</p>
            </div>
            <div className="glass-card rounded-card p-5">
              <p className="font-semibold">Glass · card</p>
              <p className="text-label text-ink-2">Cards, rail, panels. Blur 24.</p>
            </div>
            <div className="glass-overlay rounded-card p-5">
              <p className="font-semibold">Glass · overlay</p>
              <p className="text-label text-ink-2">Modals, menus, toasts. Blur 40.</p>
            </div>
          </div>
        </div>
      </Section>

      {/* ---------- Type ---------- */}
      <Section title="Type" note="Outfit 600 for headings, Inter for UI. Minimum 12px.">
        <div className="grid grid-cols-[120px_1fr] items-baseline gap-x-6 gap-y-4">
          <Label>Hero 44/52</Label>
          <p className="font-display text-hero font-semibold">Find your game.</p>
          <Label>Display 32/40</Label>
          <p className="font-display text-display font-semibold">Sessions this week</p>
          <Label>H1 24/32</Label>
          <p className="font-display text-h1 font-semibold">Friday football</p>
          <Label>H2 18/26</Label>
          <p className="font-display text-h2 font-semibold">Players near you</p>
          <Label>Body 14/22</Label>
          <p className="text-body">Model Town ground, Block C. Bring a white and a dark shirt.</p>
          <Label>Label 13/18</Label>
          <p className="text-label font-medium">Skill level</p>
          <Label>Caption 12/16</Label>
          <p className="text-caption text-ink-2">Posted 2 h ago · 1.1 km away</p>
        </div>
      </Section>

      {/* ---------- Buttons ---------- */}
      <Section title="Buttons" note="Height 44, radius 12. One primary per screen.">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" icon={CalendarPlus}>Create session</Button>
          <Button variant="secondary">Find players</Button>
          <Button variant="ghost">Skip for now</Button>
          <Button variant="danger" icon={Flag}>Report</Button>
          <Button variant="danger-filled" icon={Trash2}>Delete user</Button>
          <Button variant="primary" disabled>Create account</Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button variant="primary" size="lg" iconRight={ArrowRight}>Get started — it's free</Button>
          <Button size="sm" icon={Plus}>Small</Button>
          <IconButton label="Search" icon={Search} variant="secondary" shortcut={['Ctrl', 'K']} />
          <IconButton label="Create session" icon={Plus} variant="primary" shortcut={['Ctrl', 'N']} />
        </div>
      </Section>

      {/* ---------- Inputs ---------- */}
      <Section title="Inputs" note="Label above, helper or specific error below.">
        <div className="grid grid-cols-3 gap-x-6 gap-y-5 max-md:grid-cols-1">
          <TextField label="Email" icon={Mail} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} helper="We never show your email to other players." />
          <TextField label="Email (focus)" icon={Mail} defaultValue="ali.raza@" forceState="focus" helper="Focus: accent ring + glow." />
          <TextField label="Email (error)" icon={Mail} defaultValue="ali.raza@example.com" error="This email already has an account. Log in instead?" />
          <TextField label="Display name (valid)" defaultValue="Ali Raza" valid helper="Looks good." />
          <TextField label="Area (disabled)" defaultValue="Model Town" disabled helper="Set during onboarding." />
          <PasswordField label="Password" icon={Lock} defaultValue="hunter22" helper="At least 8 characters, one number." />
        </div>
      </Section>

      {/* ---------- Chips & pills ---------- */}
      <Section title="Chips & pills" note="Status is always icon + word.">
        <div className="space-y-6">
          <div>
            <Label>Chips · default / selected / removable / dropdown</Label>
            <div className="flex flex-wrap items-center gap-2">
              {['Football', 'Cricket', 'Badminton', 'Padel'].map((s) => (
                <Chip key={s} selected={sports.includes(s)} onClick={() => toggleSport(s)}>
                  {s}
                </Chip>
              ))}
              <RemovableChip label="Within 3 km" onRemove={() => undefined}>
                Within 3 km
              </RemovableChip>
              <DropdownChip
                label="Sport"
                value={sport}
                onChange={setSport}
                anyLabel="Any sport"
                options={['Football', 'Cricket', 'Badminton', 'Padel'].map((s) => ({ value: s, label: s }))}
              />
              <DropdownChip
                label="Distance"
                value={dist}
                onChange={setDist}
                anyLabel="Any distance"
                options={[
                  { value: '1', label: 'Within 1 km' },
                  { value: '3', label: 'Within 3 km' },
                  { value: '5', label: 'Within 5 km' },
                ]}
              />
            </div>
          </div>
          <div>
            <Label>Status pills</Label>
            <div className="flex flex-wrap gap-2">
              {STATUSES.map((s) => (
                <StatusPill key={s} status={s} />
              ))}
            </div>
          </div>
          <div>
            <Label>Skill pills</Label>
            <div className="flex flex-wrap gap-2">
              <SkillPill skill="Beginner" />
              <SkillPill skill="Intermediate" />
              <SkillPill skill="Advanced" />
            </div>
          </div>
        </div>
      </Section>

      {/* ---------- Controls ---------- */}
      <Section title="Controls">
        <div className="grid grid-cols-2 gap-8 max-md:grid-cols-1">
          <div className="space-y-5">
            <div>
              <Label>Segmented control</Label>
              <Segmented
                label="Skill level"
                value={skill}
                onChange={setSkill}
                options={[
                  { value: 'Beginner', label: 'Beginner' },
                  { value: 'Intermediate', label: 'Intermediate' },
                  { value: 'Advanced', label: 'Advanced' },
                ]}
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Segmented
                label="Sessions"
                size="sm"
                value={tab}
                onChange={setTab}
                options={[
                  { value: 'upcoming', label: 'Upcoming' },
                  { value: 'mine', label: 'Mine' },
                  { value: 'hosting', label: 'Hosting' },
                ]}
              />
              <Segmented
                label="View"
                size="sm"
                iconOnly
                value={view}
                onChange={setView}
                options={[
                  { value: 'list', label: 'List view', icon: List },
                  { value: 'grid', label: 'Grid view', icon: Grid2x2 },
                ]}
              />
            </div>
            <div>
              <Label>Kbd</Label>
              <div className="flex flex-wrap items-center gap-4 text-label text-ink-2">
                <span className="flex items-center gap-2"><Keys keys={['Ctrl', 'K']} /> Search</span>
                <span className="flex items-center gap-2"><Keys keys={['Ctrl', 'N']} /> New</span>
                <span className="flex items-center gap-2"><Keys keys={['?']} /> Shortcuts</span>
                <span className="flex items-center gap-2"><Keys keys={['Esc']} /> Close</span>
              </div>
            </div>
            <div>
              <Label>Tooltip</Label>
              <div className="flex items-center gap-10 pt-10">
                <Tooltip label="Create session" shortcut={['Ctrl', 'N']} open>
                  <Button variant="secondary" icon={CalendarDays}>Hover me</Button>
                </Tooltip>
                <Tooltip label="Join is paused while you're offline">
                  <Button variant="secondary">Live tooltip</Button>
                </Tooltip>
              </div>
            </div>
          </div>
          <div className="glass-card rounded-card px-5 py-2">
            <ToggleRow title="Reduce motion" description="Turns off parallax, floating and the loading animation." checked={t1} onChange={setT1} />
            <div className="border-t border-line" />
            <ToggleRow title="Performance mode" description="Solid surfaces instead of glass blur." checked={t2} onChange={setT2} />
            <div className="border-t border-line" />
            <div className="flex items-center justify-between py-3">
              <p className="font-medium text-ink-3">Disabled</p>
              <Switch checked={false} onChange={() => undefined} label="Disabled example" disabled />
            </div>
          </div>
        </div>
      </Section>

      {/* ---------- Feedback ---------- */}
      <Section title="Feedback" note="Toasts live in an aria-live region; Undo for 5 s.">
        <div className="grid grid-cols-2 gap-8 max-md:grid-cols-1">
          <div className="space-y-3">
            <Label>Toast</Label>
            <ToastView title="You're in! Friday football, 6 PM" description="We'll remind you 2 hours before." onUndo={() => undefined} onClose={() => undefined} />
            <ToastView tone="danger" title="Message not sent" description="Check your connection." action={{ label: 'Retry', onClick: () => undefined }} onClose={() => undefined} />
            <div className="flex flex-wrap gap-2 pt-2">
              <Button
                size="sm"
                onClick={() =>
                  toast.show({
                    title: "You're in! Friday football, 6 PM",
                    description: 'We saved your spot.',
                    onUndo: () => toast.show({ title: 'Undone. You left Friday football.', tone: 'info' }),
                  })
                }
              >
                Show live toast
              </Button>
              <Button size="sm" onClick={onOpenModal}>
                Open live dialog
              </Button>
            </div>
          </div>
          <div className="space-y-5">
            <div>
              <Label>Progress</Label>
              <div className="space-y-3">
                <ProgressBar value={7} max={10} label="7 of 10 joined" />
                <ProgressBar value={8} max={10} tone="warning" label="8 of 10 joined" />
                <ProgressBar value={4} max={4} tone="danger" label="4 of 4 joined" />
                <ProgressBar value={64} label="Loading" tone="ink" size="sm" />
              </div>
            </div>
            <div>
              <Label>Skeleton card</Label>
              <SkeletonCard />
            </div>
          </div>
        </div>
      </Section>

      {/* ---------- Avatars ---------- */}
      <Section title="Avatars">
        <div className="flex flex-wrap items-end gap-5">
          <Avatar initials="AR" size={96} />
          <Avatar initials="HN" size={56} online />
          <Avatar initials="SB" size={48} ring />
          <Avatar initials="UF" size={40} online />
          <Avatar initials="ZK" size={32} />
          <Avatar initials="BA" size={24} />
          <div className="ml-4">
            <AvatarStack ids={sessions[0].playerIds} max={4} size={32} />
          </div>
        </div>
      </Section>

      {/* ---------- Navigation ---------- */}
      <Section title="Navigation" note="Rail 104px · top bar 64px · 12px gaps">
        <div className="relative h-[620px] overflow-hidden rounded-panel shadow-[inset_0_0_0_1px_var(--line)]">
          <ScreenBackground position="absolute" className="z-0" />
          <NavRail active="players" className="absolute bottom-3 left-3 top-3" />
          <TopBar title="Find players" back="/app" className="absolute left-[128px] right-3 top-3" />
          <div className="absolute left-[152px] right-6 top-[100px] grid grid-cols-3 gap-4">
            {[0, 1, 2].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </div>
        <div className="mt-4 flex gap-4">
          <div className="relative h-[700px] w-[128px] shrink-0">
            <NavRail admin active="moderate" className="absolute inset-y-0 left-0" />
          </div>
          <p className="self-center text-label text-ink-2">Admin variant adds Moderate. Active item: accent tint, accent icon, left indicator bar.</p>
        </div>
      </Section>

      {/* ---------- Cards ---------- */}
      <Section title="Cards">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(calc(280px*var(--ts)),1fr))] items-start gap-5">
          <PlayerCard player={players[0]} />
          <PlayerCard player={players[3]} />
          <SessionCard session={sessions[0]} joined />
          <SessionCard session={sessions[3]} />
          <ListingCard listing={listings[0]} />
          <ListingCard listing={listings[7]} />
        </div>
        <div className="mt-6 grid grid-cols-2 gap-5 max-md:grid-cols-1">
          <div className="glass-card rounded-card p-3">
            <Label>Compact session</Label>
            <SessionRow session={sessions[0]} joined />
            <SessionRow session={sessions[1]} />
            <SessionRow session={sessions[3]} />
          </div>
          <div className="glass-card rounded-card p-3">
            <Label>Compact listing</Label>
            <ListingRow listing={listings[0]} />
            <ListingRow listing={listings[1]} />
            <ListingRow listing={listings[3]} />
          </div>
        </div>
        <div className="mt-6">
          <Label>Art tiles</Label>
          <div className="grid grid-cols-5 gap-4 max-md:grid-cols-2">
            {ARTS.map((a) => (
              <ArtTile key={a} art={a} className="aspect-square" />
            ))}
          </div>
        </div>
      </Section>

      {/* ---------- Dialog ---------- */}
      <Section title="Dialog" note="Overlay glass, scrim blur, Esc closes, focus trapped. Safe left, risky right.">
        <div className="relative grid place-items-center overflow-hidden rounded-panel py-14">
          <div className="absolute inset-0 bg-[var(--scrim)]" />
          <DialogPanel
            className="relative"
            icon={TriangleAlert}
            iconTone="warning"
            title="Leave Friday football?"
            description="Your spot goes to the next person on the waiting list. You can undo for 5 seconds."
            onClose={() => undefined}
            footer={
              <>
                <Button variant="secondary">Stay in</Button>
                <Button variant="danger-filled">Leave session</Button>
              </>
            }
          />
        </div>
      </Section>
    </div>
  )
}

export default function Kit() {
  const { resolved, toggle } = useTheme()
  const [mode, setMode] = useState<'both' | 'light' | 'dark'>('both')
  const [modal, setModal] = useState(false)
  const shown: Theme[] = mode === 'both' ? ['light', 'dark'] : [mode]

  return (
    <div className="min-h-dvh">
      <div className="glass-thin sticky top-3 z-40 mx-3 mt-3 flex items-center gap-4 rounded-card px-4 py-2.5">
        <Wordmark size={20} />
        <span className="text-label text-ink-2">/kit — every component, light and dark</span>
        <div className="ml-auto flex items-center gap-3">
          <Segmented
            label="Show themes"
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'both', label: 'Both' },
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
          />
          <Button size="sm" variant="ghost" onClick={toggle}>
            App theme: {resolved}
          </Button>
        </div>
      </div>

      {shown.map((t) => (
        <ThemeScope key={t} theme={t} className="relative isolate">
          <KitBody theme={t} onOpenModal={() => setModal(true)} />
        </ThemeScope>
      ))}

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        icon={Flag}
        iconTone="danger"
        title="Report this listing?"
        description="Tell us what's wrong. The seller won't see who reported it."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModal(false)}>
              Cancel
            </Button>
            <Button variant="danger-filled" onClick={() => setModal(false)}>
              Send report
            </Button>
          </>
        }
      >
        <div className="flex flex-wrap gap-2">
          {['Looks fake', 'Wrong price', 'Offensive', 'Already sold'].map((r) => (
            <Chip key={r}>{r}</Chip>
          ))}
        </div>
      </Modal>
    </div>
  )
}
