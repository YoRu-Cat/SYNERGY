import { Check, Circle, Lock, Mail, User } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/layout/AuthLayout'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { PasswordField, TextField } from '../../components/ui/Input'
import { useApp } from '../../context/AppState'
import { useHaptics } from '../../lib/haptics'
import { cn } from '../../lib/utils'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const TAKEN = ['ali.raza@example.com', 'hamza.n@example.com', 'taken@example.com']

/** Create account [02]. Button stays disabled until the password rules pass. Email-taken state [02b]. */
export default function Signup() {
  const { signIn, updateProfile } = useApp()
  const navigate = useNavigate()
  const buzz = useHaptics()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})

  const rules = [
    { label: 'At least 8 characters', ok: password.length >= 8 },
    { label: 'One number', ok: /\d/.test(password) },
    { label: 'One letter', ok: /[a-z]/i.test(password) },
  ]
  const passOk = rules.every((r) => r.ok)

  const submit = () => {
    const e: typeof errors = {}
    if (name.trim().length < 2) e.name = 'Add your name so players know who you are.'
    if (!EMAIL_RE.test(email.trim())) e.email = 'That email is missing something, like “@” or “.com”.'
    else if (TAKEN.includes(email.trim().toLowerCase())) e.email = 'taken'
    setErrors(e)
    if (e.name || e.email) {
      buzz('error')
      document.getElementById(e.name ? 'su-name' : 'su-email')?.focus()
      return
    }
    signIn(email.trim(), true)
    updateProfile({ name: name.trim(), email: email.trim(), initials: name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase() })
    buzz('success')
    navigate('/onboarding/1')
  }

  return (
    <AuthLayout title="Create account">
      <h1 className="text-display text-ink">Create your account</h1>
      <p className="mt-1 text-ink-2">Free for players. Takes about a minute.</p>
      <form
        noValidate
        className="mt-6 space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <TextField id="su-name" label="Full name" icon={User} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} placeholder="Ali Raza" />
        <div>
          <TextField
            id="su-email"
            label="Email"
            type="email"
            icon={Mail}
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (errors.email) setErrors((x) => ({ ...x, email: undefined }))
            }}
            error={errors.email === 'taken' ? 'This email already has an account.' : errors.email}
            placeholder="you@example.com"
          />
          {errors.email === 'taken' && (
            <p className="mt-1.5 text-caption text-ink-2">
              <Link to="/login" className="font-semibold text-ink underline underline-offset-4">
                Log in instead
              </Link>{' '}
              or use another email.
            </p>
          )}
        </div>
        <div>
          <PasswordField id="su-pass" label="Password" icon={Lock} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <ul className="mt-2.5 space-y-1" aria-label="Password rules" aria-live="polite">
            {rules.map((r) => (
              <li key={r.label} className={cn('flex items-center gap-2 text-label', r.ok ? 'font-medium text-success' : 'text-ink-2')}>
                <Icon as={r.ok ? Check : Circle} size={15} strokeWidth={r.ok ? 2.5 : 1.75} />
                {r.label}
                <span className="sr-only">{r.ok ? ', done' : ', not yet'}</span>
              </li>
            ))}
          </ul>
        </div>
        <Button type="submit" variant="primary" size="lg" className="w-full" disabled={!passOk}>
          Create account
        </Button>
      </form>
      <p className="mt-6 text-center text-ink-2">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-ink underline underline-offset-4">
          Log in
        </Link>
      </p>
      <p className="mt-4 text-center text-caption text-ink-2">Demo: try “taken@example.com” to see the email-already-used state.</p>
    </AuthLayout>
  )
}
