import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArtTile } from '../../components/cards/ArtTile'
import { AuthLayout } from '../../components/layout/AuthLayout'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { ProgressBar } from '../../components/ui/Progress'
import { useApp } from '../../context/AppState'
import { sportArt } from '../../data/sessions'
import type { Skill, Sport } from '../../data/types'
import { useHaptics } from '../../lib/haptics'
import { cn } from '../../lib/utils'

const SPORTS: Sport[] = ['Football', 'Badminton', 'Cricket', 'Padel', 'Basketball', 'Gym']
const AREAS = ['Model Town', 'Johar Town', 'Gulberg III', 'DHA Phase 5', 'Garden Town', 'Faisal Town', 'Iqbal Town', 'Cantt']
const SKILLS: Array<{ value: Skill; blurb: string; bars: number }> = [
  { value: 'Beginner', blurb: 'Learning the basics. Here to have fun.', bars: 1 },
  { value: 'Intermediate', blurb: 'Play regularly and know the rules well.', bars: 2 },
  { value: 'Advanced', blurb: 'Competitive. Club or team level.', bars: 3 },
]
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const TIMES = ['Morning', 'Afternoon', 'Evening']

// Answers survive moving between steps.
const draft = { sports: [] as Sport[], skill: 'Intermediate' as Skill, area: 'Model Town', availability: ['Fri-Evening', 'Sat-Morning', 'Sat-Evening'] }

/** Onboarding /onboarding/1–3 [03, 03b, 03c]: sports → skill + area → availability. */
export default function Onboarding() {
  const { step: raw } = useParams()
  const step = Number(raw)
  const navigate = useNavigate()
  const { user, saveOnboarding, signIn } = useApp()
  const buzz = useHaptics()
  const [sports, setSports] = useState<Sport[]>(draft.sports)
  const [skill, setSkill] = useState<Skill>(draft.skill)
  const [area, setArea] = useState(draft.area)
  const [avail, setAvail] = useState<string[]>(draft.availability)
  const [tried, setTried] = useState(false)

  if (![1, 2, 3].includes(step)) return <Navigate to="/onboarding/1" replace />

  const persist = () => Object.assign(draft, { sports, skill, area, availability: avail })
  const finish = () => {
    persist()
    if (!user) signIn('new.player@example.com', true)
    saveOnboarding({ sports, skill, area, availability: avail })
    buzz('success')
    navigate('/app')
  }
  const next = () => {
    if (step === 1 && sports.length === 0) {
      setTried(true)
      buzz('error')
      return
    }
    persist()
    if (step < 3) navigate(`/onboarding/${step + 1}`)
    else finish()
  }
  const back = () => {
    persist()
    if (step > 1) navigate(`/onboarding/${step - 1}`)
    else navigate('/signup')
  }

  const titles = ['What do you play?', 'How good are you?', 'When are you free?']
  const subs = ['Pick as many as you like. We use this to suggest games.', "Be honest. We'll match you with similar players.", 'Tap the times that usually work. You can change this later.']

  return (
    <AuthLayout title={`Step ${step} of 3`} width={step === 3 ? 640 : 560}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-label font-semibold text-ink-2" aria-live="polite">
          Step {step} of 3
        </p>
        <button type="button" onClick={finish} className="rounded-[6px] text-label font-semibold text-ink-2 underline-offset-4 hover:text-ink hover:underline">
          Skip for now
        </button>
      </div>
      <ProgressBar value={step} max={3} label={`Step ${step} of 3`} tone="ink" size="sm" className="mt-2" />
      <h1 className="mt-6 text-display text-ink">{titles[step - 1]}</h1>
      <p className="mt-1 text-ink-2">{subs[step - 1]}</p>

      <div className="mt-6">
        {step === 1 && (
          <>
            <div className="grid grid-cols-3 gap-3 max-sm:grid-cols-2" role="group" aria-label="Sports" aria-describedby={tried && !sports.length ? 'sp-err' : undefined}>
              {SPORTS.map((s) => {
                const on = sports.includes(s)
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setSports((xs) => (on ? xs.filter((x) => x !== s) : [...xs, s]))}
                    className={cn('relative rounded-[18px] p-1.5 text-left transition-colors', on ? 'bg-ink/6 shadow-[inset_0_0_0_2px_var(--ink)]' : 'shadow-[inset_0_0_0_1px_var(--line-strong)] hover:bg-ink/4')}
                  >
                    <ArtTile art={sportArt[s]} className="h-20 rounded-[14px]" propClassName="p-2" />
                    <span className="flex items-center justify-between px-1.5 pb-1 pt-2 font-semibold text-ink">
                      {s}
                      <span className={cn('grid size-5 place-items-center rounded-full', on ? 'bg-ink text-bg' : 'shadow-[inset_0_0_0_1.5px_var(--line-strong)]')}>
                        {on && <Icon as={Check} size={13} strokeWidth={3} />}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
            {tried && !sports.length && (
              <p id="sp-err" className="mt-3 text-caption font-medium text-danger">
                Pick at least one sport, or press Skip for now.
              </p>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <div role="radiogroup" aria-label="Skill level" className="space-y-2.5">
              {SKILLS.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  role="radio"
                  aria-checked={skill === s.value}
                  onClick={() => setSkill(s.value)}
                  className={cn('flex w-full items-center gap-4 rounded-[16px] p-4 text-left', skill === s.value ? 'bg-ink/6 shadow-[inset_0_0_0_2px_var(--ink)]' : 'shadow-[inset_0_0_0_1px_var(--line-strong)] hover:bg-ink/4')}
                >
                  <svg width="24" height="22" viewBox="0 0 24 22" aria-hidden className="text-ink">
                    {[0, 1, 2].map((i) => (
                      <rect key={i} x={i * 8.5} y={14 - i * 7} width="6" height={8 + i * 7} rx="2" fill="currentColor" opacity={i < s.bars ? 1 : 0.2} />
                    ))}
                  </svg>
                  <span className="flex-1">
                    <span className="block font-semibold text-ink">{s.value}</span>
                    <span className="block text-label text-ink-2">{s.blurb}</span>
                  </span>
                </button>
              ))}
            </div>
            <label htmlFor="ob-area" className="mt-5 block text-label font-medium text-ink">
              Your area
            </label>
            <div className="field-box mt-1.5">
              <select id="ob-area" value={area} onChange={(e) => setArea(e.target.value)}>
                {AREAS.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </div>
            <p className="mt-1.5 text-caption text-ink-2">We only show distance to other players, never your address.</p>
          </>
        )}

        {step === 3 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] border-separate border-spacing-1.5">
              <caption className="sr-only">Pick the days and times you are usually free</caption>
              <thead>
                <tr>
                  <td />
                  {DAYS.map((d) => (
                    <th key={d} scope="col" className="text-caption font-semibold text-ink-2">
                      {d}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TIMES.map((t) => (
                  <tr key={t}>
                    <th scope="row" className="pr-2 text-left text-label font-medium text-ink">
                      {t}
                    </th>
                    {DAYS.map((d) => {
                      const key = `${d}-${t}`
                      const on = avail.includes(key)
                      return (
                        <td key={key}>
                          <button
                            type="button"
                            aria-pressed={on}
                            aria-label={`${d} ${t.toLowerCase()}`}
                            onClick={() => setAvail((xs) => (on ? xs.filter((x) => x !== key) : [...xs, key]))}
                            className={cn('grid h-11 w-full place-items-center rounded-[10px] transition-colors', on ? 'bg-ink text-bg' : 'bg-ink/5 text-transparent hover:bg-ink/10')}
                          >
                            <Icon as={Check} size={16} strokeWidth={2.5} />
                          </button>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-label text-ink-2" aria-live="polite">
              {avail.length} {avail.length === 1 ? 'time' : 'times'} picked
            </p>
          </div>
        )}
      </div>

      <div className="mt-8 flex items-center justify-between gap-3">
        <Button variant="ghost" icon={ArrowLeft} onClick={back}>
          Back
        </Button>
        <Button variant="primary" iconRight={step < 3 ? ArrowRight : Check} onClick={next}>
          {step < 3 ? 'Continue' : 'Finish'}
        </Button>
      </div>
    </AuthLayout>
  )
}
