import { AlertCircle, CheckCircle2, Eye, EyeOff, type LucideIcon } from 'lucide-react'
import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { Icon } from './Icon'

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label: string
  helper?: ReactNode
  /** A specific message, shown in danger under the field. */
  error?: string
  valid?: boolean
  icon?: LucideIcon
  trailing?: ReactNode
  /** Visual state override for /kit only. */
  forceState?: 'focus'
  hideLabel?: boolean
  containerClassName?: string
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, helper, error, valid, icon, trailing, forceState, hideLabel, containerClassName, id, disabled, className, ...rest },
  ref,
) {
  const autoId = useId()
  const inputId = id ?? autoId
  const msgId = `${inputId}-msg`
  const state = disabled ? 'disabled' : error ? 'error' : forceState ? forceState : valid ? 'valid' : undefined
  const message = error ?? helper

  return (
    <div className={cn('flex flex-col gap-1.5', containerClassName)}>
      <label htmlFor={inputId} className={cn('text-label font-medium text-ink', hideLabel && 'sr-only', disabled && 'text-ink-3')}>
        {label}
      </label>
      <div className="field-box" data-state={state}>
        {icon && <Icon as={icon} size={18} className="shrink-0 text-ink-2" />}
        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? msgId : undefined}
          className={className}
          {...rest}
        />
        {valid && !error && <Icon as={CheckCircle2} size={18} className="shrink-0 text-success" />}
        {trailing}
      </div>
      {message && (
        <p
          id={msgId}
          className={cn('flex items-start gap-1.5 text-caption', error ? 'font-medium text-danger' : 'text-ink-2')}
        >
          {error && <Icon as={AlertCircle} size={14} className="mt-px shrink-0" />}
          {message}
        </p>
      )}
    </div>
  )
})

/** Password field with a show/hide eye button. */
export const PasswordField = forwardRef<HTMLInputElement, Omit<TextFieldProps, 'type' | 'trailing'>>(
  function PasswordField(props, ref) {
    const [show, setShow] = useState(false)
    return (
      <TextField
        ref={ref}
        type={show ? 'text' : 'password'}
        autoComplete="current-password"
        {...props}
        trailing={
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? 'Hide password' : 'Show password'}
            aria-pressed={show}
            disabled={props.disabled}
            className="-mr-2 grid size-9 shrink-0 place-items-center rounded-[10px] text-ink-2 hover:bg-ink/6 hover:text-ink"
          >
            <Icon as={show ? EyeOff : Eye} size={18} />
          </button>
        }
      />
    )
  },
)
