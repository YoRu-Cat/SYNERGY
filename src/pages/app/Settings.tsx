import { Accessibility, ChevronRight, LogOut, Monitor, Moon, Play, Sun } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { AccessibilityPanel } from '../../components/a11y/AccessibilityPanel'
import { usePage } from '../../components/layout/AppLayout'
import { Art } from '../../components/layout/Art'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { Segmented } from '../../components/ui/Segmented'
import { ToggleRow } from '../../components/ui/Toggle'
import { useApp } from '../../context/AppState'
import { usePrefs } from '../../context/PrefsContext'
import { ThemeScope, useTheme, type Theme, type ThemePref } from '../../context/ThemeContext'
import { cn } from '../../lib/utils'

function MiniPreview({ theme }: { theme: Theme }) {
  return (
    <ThemeScope theme={theme} className="relative h-full overflow-hidden">
      <Art name="topo-screen" className="absolute inset-0 size-full object-cover opacity-60" />
      <div className="relative flex h-full gap-1.5 p-2">
        <div className="glass-card w-5 rounded-[6px]" />
        <div className="flex flex-1 flex-col gap-1.5">
          <div className="glass-thin h-3 rounded-[4px]" />
          <div className="grid flex-1 grid-cols-2 gap-1.5">
            <div className="glass-card rounded-[6px]" />
            <div className="glass-card rounded-[6px] p-1">
              <div className="h-1.5 w-2/3 rounded-full bg-accent" />
            </div>
          </div>
        </div>
      </div>
    </ThemeScope>
  )
}

function ThemeCard({ value, label, icon, current, onPick }: { value: ThemePref; label: string; icon: typeof Sun; current: ThemePref; onPick: (v: ThemePref) => void }) {
  const on = current === value
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={() => onPick(value)}
      className={cn('rounded-[18px] p-2 text-left transition-colors', on ? 'bg-accent/8 shadow-[inset_0_0_0_2px_var(--accent)]' : 'shadow-[inset_0_0_0_1px_var(--line-strong)] hover:bg-ink/4')}
    >
      <div className="h-28 overflow-hidden rounded-[12px] shadow-[inset_0_0_0_1px_var(--line)]">
        {value === 'system' ? (
          <div className="grid h-full grid-cols-2">
            <MiniPreview theme="light" />
            <MiniPreview theme="dark" />
          </div>
        ) : (
          <MiniPreview theme={value} />
        )}
      </div>
      <span className="mt-2 flex items-center gap-2 px-1 pb-1 font-semibold text-ink">
        <Icon as={icon} size={17} /> {label}
      </span>
    </button>
  )
}

export function AppearanceSettings() {
  usePage('Settings')
  const { pref, setPref } = useTheme()
  const { prefs, set } = usePrefs()
  const { simulateOffline, setSimulateOffline, signOut } = useApp()
  const navigate = useNavigate()

  return (
    <div className="mx-auto max-w-[820px] space-y-5">
      <SettingsTabs active="appearance" />
      <section className="glass-card rounded-panel p-6" aria-labelledby="theme-h">
        <h2 id="theme-h" className="text-h2 text-ink">
          Theme
        </h2>
        <p className="text-label text-ink-2">Dark mode uses exactly the same layouts.</p>
        <div role="radiogroup" aria-labelledby="theme-h" className="mt-4 grid grid-cols-3 gap-3 max-sm:grid-cols-1">
          <ThemeCard value="light" label="Light" icon={Sun} current={pref} onPick={setPref} />
          <ThemeCard value="dark" label="Dark" icon={Moon} current={pref} onPick={setPref} />
          <ThemeCard value="system" label="Match system" icon={Monitor} current={pref} onPick={setPref} />
        </div>
      </section>

      <section className="glass-card rounded-panel px-6 py-3" aria-label="Motion and effects">
        <ToggleRow title="Reduce motion" description="Turns off parallax, floating props and the loading animation." checked={prefs.reduceMotion} onChange={(v) => set('reduceMotion', v)} />
        <div className="border-t border-line" />
        <ToggleRow title="Performance mode" description="Solid surfaces instead of glass blur. Faster on older laptops." checked={prefs.performance} onChange={(v) => set('performance', v)} />
        <div className="border-t border-line" />
        <ToggleRow title="Background effects" description="Topographic lines and the soft glow behind screens." checked={prefs.backgroundEffects} onChange={(v) => set('backgroundEffects', v)} />
        <div className="border-t border-line" />
        <Link to="/app/settings/accessibility" className="-mx-2 flex items-center justify-between gap-4 rounded-[12px] px-2 py-3 hover:bg-ink/4">
          <span>
            <span className="block font-medium text-ink">Text size</span>
            <span className="block text-label text-ink-2">{prefs.textSize}% · change it in Accessibility</span>
          </span>
          <Icon as={ChevronRight} size={18} className="text-ink-2" />
        </Link>
      </section>

      <section className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-panel px-6 py-4" aria-labelledby="replay-h">
        <div>
          <p id="replay-h" className="font-medium text-ink">
            Loading intro
          </p>
          <p className="text-label text-ink-2">Watch the handshake intro again, with sound.</p>
        </div>
        <Button icon={Play} onClick={() => navigate('/?intro=1')}>
          Replay intro
        </Button>
      </section>

      <section className="glass-card rounded-panel px-6 py-3" aria-label="Demo tools">
        <ToggleRow
          title="Simulate offline"
          description="For the demo: shows the offline banner and pauses joining and messaging."
          checked={simulateOffline}
          onChange={setSimulateOffline}
        />
      </section>

      <div className="flex justify-between">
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
      </div>
    </div>
  )
}

function SettingsTabs({ active }: { active: 'appearance' | 'accessibility' }) {
  const navigate = useNavigate()
  return (
    <Segmented
      label="Settings section"
      value={active}
      onChange={(v) => navigate(v === 'appearance' ? '/app/settings' : '/app/settings/accessibility')}
      options={[
        { value: 'appearance', label: 'Appearance', icon: Sun },
        { value: 'accessibility', label: 'Accessibility', icon: Accessibility },
      ]}
    />
  )
}

export function AccessibilitySettings() {
  usePage('Accessibility')
  return (
    <div className="mx-auto max-w-[820px] space-y-5">
      <SettingsTabs active="accessibility" />
      <AccessibilityPanel />
    </div>
  )
}
