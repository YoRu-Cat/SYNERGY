import { Info, Lock, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/layout/AuthLayout'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { PasswordField, TextField } from '../../components/ui/Input'
import { useToast } from '../../components/ui/Toast'
import { useApp } from '../../context/AppState'
import { useHaptics } from '../../lib/haptics'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Log in [01]. Wrong password state [01b]. Any email + password works, except the password "wrong". */
export default function Login() {
  const { signIn } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const buzz = useHaptics()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [keep, setKeep] = useState(true)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [busy, setBusy] = useState(false)

  const submit = () => {
    const e: typeof errors = {}
    if (!email.trim()) e.email = 'Enter the email you signed up with.'
    else if (!EMAIL_RE.test(email.trim())) e.email = 'That email is missing something, like “@” or “.com”.'
    if (!password) e.password = 'Enter your password.'
    else if (password === 'wrong' || password.length < 4) e.password = "That password doesn't match this email. Check Caps Lock, or reset it below."
    setErrors(e)
    if (e.email || e.password) {
      buzz('error')
      document.getElementById(e.email ? 'login-email' : 'login-password')?.focus()
      return
    }
    setBusy(true)
    window.setTimeout(() => {
      signIn(email.trim(), keep)
      buzz('success')
      const from = (location.state as { from?: string } | null)?.from
      navigate(from && from.startsWith('/app') ? from : '/app', { replace: true })
    }, 450)
  }

  return (
    <AuthLayout title="Log in">
      <h1 className="text-display text-ink">Welcome back</h1>
      <p className="mt-1 text-ink-2">Log in to find your next game.</p>
      <form
        noValidate
        className="mt-6 space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <TextField
          id="login-email"
          label="Email"
          type="email"
          icon={Mail}
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          placeholder="you@example.com"
        />
        <PasswordField
          id="login-password"
          label="Password"
          icon={Lock}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <div className="flex items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-label text-ink">
            <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} className="size-4 accent-[var(--accent)]" />
            Keep me logged in
          </label>
          <button
            type="button"
            className="rounded-[6px] text-label font-semibold text-ink underline-offset-4 hover:underline"
            onClick={() =>
              toast.show({
                title: EMAIL_RE.test(email.trim()) ? `Reset link sent to ${email.trim()}` : 'Enter your email first, then press Forgot password.',
                tone: EMAIL_RE.test(email.trim()) ? 'success' : 'info',
              })
            }
          >
            Forgot password?
          </button>
        </div>
        <Button type="submit" variant="primary" size="lg" className="w-full" disabled={busy}>
          {busy ? 'Logging in…' : 'Log in'}
        </Button>
      </form>
      <p className="mt-6 text-center text-ink-2">
        New to Synergy?{' '}
        <Link to="/signup" className="font-semibold text-ink underline underline-offset-4">
          Create account
        </Link>
      </p>
      <p className="mt-5 flex items-start gap-2 rounded-[12px] bg-ink/4 px-3 py-2.5 text-caption text-ink-2">
        <Icon as={Info} size={14} className="mt-px" />
        <span>
          Demo: any email and password logs you in. Emails starting with “admin” get the admin account. Type “wrong” as the password to see the error.
        </span>
      </p>
    </AuthLayout>
  )
}
