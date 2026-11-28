import { useId, type ReactNode } from 'react'
import { cn } from '../../lib/utils'

interface SwitchProps {
  checked: boolean
  onChange: (v: boolean) => void
  label?: string
  labelledBy?: string
  describedBy?: string
  disabled?: boolean
  className?: string
}

/** On/off switch (role="switch"). Pass `label` when there is no visible label. */
export function Switch({ checked, onChange, label, labelledBy, describedBy, disabled, className }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200',
        checked ? 'bg-accent' : 'bg-ink/18',
        disabled && 'cursor-not-allowed opacity-50',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          'block size-6 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.25)] transition-transform duration-200',
          checked ? 'translate-x-5' : 'translate-x-0',
        )}
      />
    </button>
  )
}

/** A settings row: title + description on the left, switch on the right. */
export function ToggleRow({
  title,
  description,
  checked,
  onChange,
  disabled,
  extra,
}: {
  title: string
  description?: ReactNode
  checked: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
  extra?: ReactNode
}) {
  const id = useId()
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p id={`${id}-t`} className="font-medium text-ink">
          {title}
        </p>
        {description && (
          <p id={`${id}-d`} className="text-label text-ink-2">
            {description}
          </p>
        )}
        {extra}
      </div>
      <Switch
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        labelledBy={`${id}-t`}
        describedBy={description ? `${id}-d` : undefined}
      />
    </div>
  )
}
