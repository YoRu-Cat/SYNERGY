import { LogOut, Save, TriangleAlert } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useBlocker, useNavigate } from 'react-router-dom'
import { usePage } from '../../components/layout/AppLayout'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { TextField } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { Panel } from '../../components/ui/Page'
import { Segmented } from '../../components/ui/Segmented'
import { useToast } from '../../components/ui/Toast'
import { useApp } from '../../context/AppState'
import type { Skill, Sport } from '../../data/types'
import { useHaptics } from '../../lib/haptics'

const SPORTS: Sport[] = ['Football', 'Badminton', 'Cricket', 'Padel', 'Tennis', 'Basketball', 'Gym', 'Running']
const AREAS = ['Model Town', 'Johar Town', 'Gulberg III', 'DHA Phase 5', 'Garden Town', 'Faisal Town', 'Iqbal Town', 'Cantt']

/** My profile edit [14]. The rail highlights nothing here. Leaving with changes asks first [14b]. */
export default function Profile() {
  usePage('My profile')
  const { profile, updateProfile, signOut, isAdmin, user } = useApp()
  const toast = useToast()
  const buzz = useHaptics()
  const navigate = useNavigate()

  const [name, setName] = useState(profile.name)
  const [area, setArea] = useState(profile.area)
  const [bio, setBio] = useState(profile.bio ?? '')
  const [sports, setSports] = useState<Sport[]>(profile.sports)
  const [skill, setSkill] = useState<Skill>(profile.skill)
  const [tried, setTried] = useState(false)

  const dirty =
    name !== profile.name || area !== profile.area || bio !== (profile.bio ?? '') || skill !== profile.skill || sports.join() !== profile.sports.join()
  const nameError = name.trim().length < 2 ? 'Your name needs at least 2 letters.' : undefined
  const sportsError = sports.length === 0 ? 'Pick at least one sport so we can match you.' : undefined

  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname)

  useEffect(() => {
    if (!dirty) return
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', onUnload)
    return () => window.removeEventListener('beforeunload', onUnload)
  }, [dirty])

  const save = (): boolean => {
    setTried(true)
    if (nameError || sportsError) {
      buzz('error')
      return false
    }
    updateProfile({ name: name.trim(), area, bio: bio.trim(), sports, skill, initials: name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase() })
    buzz('success')
    toast.show({ title: 'Profile saved.' })
    return true
  }

  const reset = () => {
    setName(profile.name)
    setArea(profile.area)
    setBio(profile.bio ?? '')
    setSports(profile.sports)
    setSkill(profile.skill)
    setTried(false)
  }

  const initials = name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?'

  return (
    <div className="mx-auto max-w-[820px] space-y-5">
      {isAdmin && (
        <Panel aria-label="Admin account">
          <p className="text-ink-2">
            You're signed in as an admin ({user?.email}). This page edits the demo player profile.
          </p>
        </Panel>
      )}
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
        className="space-y-5"
      >
        <Panel className="p-6" aria-labelledby="you-h">
          <div className="flex items-center gap-5">
            <Avatar initials={initials} size={96} />
            <div>
              <h2 id="you-h" className="text-h1 text-ink">
                {name || 'Your name'}
              </h2>
              <p className="text-ink-2">{area}, Lahore</p>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-5 max-sm:grid-cols-1">
            <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} error={tried ? nameError : undefined} autoComplete="name" />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="area" className="text-label font-medium text-ink">
                Area
              </label>
              <div className="field-box">
                <select id="area" value={area} onChange={(e) => setArea(e.target.value)}>
                  {AREAS.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
              </div>
              <p className="text-caption text-ink-2">Players see distance, never your exact address.</p>
            </div>
          </div>
          <label htmlFor="bio" className="mt-5 block text-label font-medium text-ink">
            About you
          </label>
          <textarea
            id="bio"
            rows={3}
            maxLength={160}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            aria-describedby="bio-count"
            className="mt-1.5 w-full resize-none rounded-btn bg-surface px-3.5 py-2.5 text-ink shadow-[inset_0_0_0_1px_var(--line-strong)] outline-none focus:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_4px_color-mix(in_srgb,var(--accent)_16%,transparent)]"
          />
          <p id="bio-count" className="text-right text-caption text-ink-2">
            {bio.length}/160
          </p>
        </Panel>

        <Panel className="p-6" aria-labelledby="play-h">
          <h2 id="play-h" className="text-h2 text-ink">
            How you play
          </h2>
          <p className="mt-4 mb-2 text-label font-medium text-ink">Sports</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Sports" aria-describedby={tried && sportsError ? 'sports-err' : undefined}>
            {SPORTS.map((s) => (
              <Chip key={s} selected={sports.includes(s)} onClick={() => setSports((xs) => (xs.includes(s) ? xs.filter((x) => x !== s) : [...xs, s]))}>
                {s}
              </Chip>
            ))}
          </div>
          {tried && sportsError && (
            <p id="sports-err" className="mt-2 text-caption font-medium text-danger">
              {sportsError}
            </p>
          )}
          <p className="mt-5 mb-2 text-label font-medium text-ink">Skill level</p>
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
        </Panel>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            variant="ghost"
            icon={LogOut}
            onClick={() => {
              signOut()
              navigate('/')
            }}
          >
            Log out
          </Button>
          <div className="flex items-center gap-3">
            {dirty && <span className="text-label text-ink-2" aria-live="polite">Unsaved changes</span>}
            <Button variant="secondary" disabled={!dirty} onClick={reset}>
              Undo changes
            </Button>
            <Button type="submit" variant="primary" icon={Save} disabled={!dirty}>
              Save
            </Button>
          </div>
        </div>
      </form>

      <Modal
        open={blocker.state === 'blocked'}
        onClose={() => blocker.reset?.()}
        icon={TriangleAlert}
        iconTone="warning"
        title="Save your changes?"
        description="You've edited your profile but haven't saved it."
        footer={
          <>
            <Button variant="secondary" onClick={() => blocker.reset?.()}>
              Keep editing
            </Button>
            <div className="flex gap-2">
              <Button
                variant="danger"
                onClick={() => {
                  reset()
                  blocker.proceed?.()
                }}
              >
                Discard
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  if (save()) blocker.proceed?.()
                  else blocker.reset?.()
                }}
              >
                Save
              </Button>
            </div>
          </>
        }
      />
    </div>
  )
}
