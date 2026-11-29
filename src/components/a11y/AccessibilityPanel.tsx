import { Bold, Captions, Contrast, Eye, Focus, Hand, Music, RotateCcw, Type, Vibrate, Volume2, Wind } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { DEFAULT_PREFS, usePrefs, type ColorBlindMode, type NarrationSpeed, type Prefs, type TextSize } from '../../context/PrefsContext'
import { canVibrate, useHaptics } from '../../lib/haptics'
import { cn } from '../../lib/utils'
import { Button } from '../ui/Button'
import { StatusPill } from '../ui/Chip'
import { Icon } from '../ui/Icon'
import { Segmented } from '../ui/Segmented'
import { useToast } from '../ui/Toast'
import { Switch } from '../ui/Toggle'

const CB_MODES: Array<{ value: ColorBlindMode; label: string; note: string; dots: string[] }> = [
  { value: 'off', label: 'Off', note: 'Standard colours', dots: ['#5B6FA8', '#A8823F', '#B4564F', '#5E8B68'] },
  { value: 'red-weak', label: 'Red-weak', note: 'Protanopia', dots: ['#0072B2', '#E69F00', '#D55E00', '#56B4E9'] },
  { value: 'green-weak', label: 'Green-weak', note: 'Deuteranopia', dots: ['#0072B2', '#E69F00', '#D55E00', '#56B4E9'] },
  { value: 'blue-weak', label: 'Blue-weak', note: 'Tritanopia', dots: ['#D55E00', '#CC79A7', '#000000', '#009E73'] },
  { value: 'greyscale', label: 'Greyscale', note: 'No colour at all', dots: ['#222222', '#666666', '#999999', '#CCCCCC'] },
  { value: 'high-contrast', label: 'High contrast', note: 'Black, white, yellow focus', dots: ['#000000', '#FFD400', '#0047FF', '#FFFFFF'] },
]

function Row({ icon, title, description, control, children, id }: { icon: typeof Eye; title: string; description?: ReactNode; control?: ReactNode; children?: ReactNode; id: string }) {
  return (
    <div className="border-b border-line py-5 last:border-0">
      <div className="flex items-start gap-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-ink/5 text-ink-2">
          <Icon as={icon} size={19} />
        </span>
        <div className="min-w-0 flex-1">
          <p id={`${id}-t`} className="font-semibold text-ink">
            {title}
          </p>
          {description && (
            <p id={`${id}-d`} className="text-label text-ink-2">
              {description}
            </p>
          )}
          {children && <div className="mt-3">{children}</div>}
        </div>
        {control && <div className="shrink-0 pt-1">{control}</div>}
      </div>
    </div>
  )
}

/**
 * Accessibility settings [18a]. Every control changes the app for real, is saved in localStorage
 * and works before login.
 */
export function AccessibilityPanel() {
  const { prefs, set, reset } = usePrefs()
  const toast = useToast()
  const buzz = useHaptics()
  const before = useRef<Prefs>(prefs)

  useEffect(() => {
    before.current = prefs
  })

  const sw = (key: 'bold' | 'narration' | 'haptics' | 'captions' | 'sound' | 'strongFocus' | 'reduceMotion', id: string) => (
    <Switch checked={prefs[key]} onChange={(v) => set(key, v)} labelledBy={`${id}-t`} describedBy={`${id}-d`} />
  )

  const setColorBlind = (v: ColorBlindMode) => {
    const prev = prefs.colorBlind
    if (v === prev) return
    set('colorBlind', v)
    toast.show({
      title: v === 'off' ? 'Colour-blind mode is off.' : `${CB_MODES.find((m) => m.value === v)?.label} colours are on.`,
      description: 'Status colours and the accent changed across the app.',
      tone: 'info',
      onUndo: () => set('colorBlind', prev),
    })
  }

  const testNarration = () => {
    if (!('speechSynthesis' in window)) {
      toast.show({ title: "This browser can't speak. Captions still show.", tone: 'danger' })
      return
    }
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance('Create session, button. Starts a new game.')
    u.rate = { slow: 0.8, normal: 1, fast: 1.3 }[prefs.narrationSpeed]
    window.speechSynthesis.speak(u)
  }

  return (
    <div className="space-y-5">
      <section className="glass-card rounded-panel px-6 py-2" aria-labelledby="see-h">
        <h2 id="see-h" className="pt-4 text-h2 text-ink">
          Seeing
        </h2>
        <Row id="ts" icon={Type} title="Text size" description="Makes all text bigger. Layouts reflow, nothing gets cut off.">
          <Segmented<string>
            label="Text size"
            value={String(prefs.textSize)}
            onChange={(v) => set('textSize', Number(v) as TextSize)}
            options={[
              { value: '100', label: '100%' },
              { value: '125', label: '125%' },
              { value: '150', label: '150%' },
              { value: '200', label: '200%' },
            ]}
          />
          <p className="mt-3 rounded-[14px] bg-ink/4 px-4 py-3 text-body text-ink" aria-hidden>
            Friday football · 6 PM · 3 spots left
          </p>
        </Row>
        <Row id="bold" icon={Bold} title="Bold text" description="Makes body text heavier and easier to read." control={sw('bold', 'bold')} />
        <Row id="cb" icon={Eye} title="Colour-blind mode" description="Swaps the status and accent colours. Status always shows an icon and a word too.">
          <div role="radiogroup" aria-labelledby="cb-t" className="grid grid-cols-3 gap-2 max-md:grid-cols-2">
            {CB_MODES.map((m) => {
              const on = prefs.colorBlind === m.value
              return (
                <button
                  key={m.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setColorBlind(m.value)}
                  className={cn(
                    'rounded-[14px] px-3 py-2.5 text-left transition-colors',
                    on ? 'bg-accent/10 shadow-[inset_0_0_0_2px_var(--accent)]' : 'shadow-[inset_0_0_0_1px_var(--line-strong)] hover:bg-ink/4',
                  )}
                >
                  <span className="flex gap-1" aria-hidden>
                    {m.dots.map((d, i) => (
                      <span key={i} className="size-3.5 rounded-full ring-1 ring-ink/20" style={{ background: d }} />
                    ))}
                  </span>
                  <span className="mt-1.5 block font-semibold text-ink">{m.label}</span>
                  <span className="block text-caption text-ink-2">{m.note}</span>
                </button>
              )
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Preview of status colours">
            <StatusPill status="open" />
            <StatusPill status="almost-full" />
            <StatusPill status="full" />
            <StatusPill status="joined" />
          </div>
        </Row>
        <Row id="focus" icon={Focus} title="Strong focus ring" description="A thick 3px outline around whatever has keyboard focus." control={sw('strongFocus', 'focus')} />
      </section>

      <section className="glass-card rounded-panel px-6 py-2" aria-labelledby="hear-h">
        <h2 id="hear-h" className="pt-4 text-h2 text-ink">
          Hearing and touch
        </h2>
        <Row
          id="narr"
          icon={Volume2}
          title="Screen narration"
          description="Reads out what you focus or point at, with a caption bar. Press Ctrl to stop."
          control={sw('narration', 'narr')}
        >
          {prefs.narration && (
            <div className="flex flex-wrap items-center gap-3">
              <Segmented<NarrationSpeed>
                label="Narration speed"
                size="sm"
                value={prefs.narrationSpeed}
                onChange={(v) => set('narrationSpeed', v)}
                options={[
                  { value: 'slow', label: 'Slow' },
                  { value: 'normal', label: 'Normal' },
                  { value: 'fast', label: 'Fast' },
                ]}
              />
              <Button size="sm" variant="secondary" icon={Volume2} onClick={testNarration} data-hint="Plays a sample sentence.">
                Test it
              </Button>
            </div>
          )}
        </Row>
        <Row id="cap" icon={Captions} title="Captions" description="Shows text for voice notes and anything with sound." control={sw('captions', 'cap')} />
        <Row id="snd" icon={Music} title="Sound effects" description="Plays the dap sound when the hands meet in the intro." control={sw('sound', 'snd')} />
        {canVibrate ? (
          <Row id="hap" icon={Vibrate} title="Haptic feedback" description="A short buzz when something works, a long one when it doesn't." control={sw('haptics', 'hap')}>
            {prefs.haptics && (
              <div className="flex max-w-[360px] items-center gap-3">
                <label htmlFor="hap-s" className="text-label text-ink-2">
                  Strength
                </label>
                <input
                  id="hap-s"
                  type="range"
                  min={10}
                  max={100}
                  step={10}
                  value={prefs.hapticStrength}
                  onChange={(e) => set('hapticStrength', Number(e.target.value))}
                  onMouseUp={() => buzz('success')}
                  onKeyUp={() => buzz('success')}
                  aria-valuetext={`${prefs.hapticStrength}%`}
                  className="flex-1 accent-[var(--accent)]"
                />
                <span className="w-10 text-right text-label tabular-nums text-ink">{prefs.hapticStrength}%</span>
              </div>
            )}
          </Row>
        ) : (
          <Row id="hap" icon={Hand} title="Haptic feedback" description="This device can't vibrate, so haptics are hidden. They work on most Android phones." />
        )}
      </section>

      <section className="glass-card rounded-panel px-6 py-2" aria-labelledby="move-h">
        <h2 id="move-h" className="pt-4 text-h2 text-ink">
          Movement
        </h2>
        <Row
          id="rm"
          icon={Wind}
          title="Reduce motion"
          description="Turns off parallax, the scrolling band, floating props and the loading animation. Also follows your device setting."
          control={sw('reduceMotion', 'rm')}
        />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-label text-ink-2">
          <Icon as={Contrast} size={16} /> Settings are saved on this device and work before you log in.
        </p>
        <Button
          variant="secondary"
          icon={RotateCcw}
          onClick={() => {
            const prev = before.current
            reset()
            toast.show({
              title: 'Accessibility settings reset to default.',
              tone: 'info',
              onUndo: () => (Object.keys(DEFAULT_PREFS) as Array<keyof Prefs>).forEach((k) => set(k, prev[k] as never)),
            })
          }}
        >
          Reset to default
        </Button>
      </div>
    </div>
  )
}
