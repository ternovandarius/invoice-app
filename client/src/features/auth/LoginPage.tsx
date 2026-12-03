import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useLogin } from '../../api/auth'
import { Button } from '../../components/ui/Button'
import { Alert } from '../../components/ui/ErrorState'
import { TextField } from '../../components/ui/TextField'
import { ApiError } from '../../lib/apiError'
import { useAppSelector } from '../../store'
import { AuthLayout } from './AuthLayout'
import { fieldErrors, loginSchema, type LoginForm } from './schemas'

const DEMO = { email: 'demo@example.com', password: 'password123' }

export default function LoginPage() {
  const isLoggedIn = useAppSelector((s) => !!s.auth.token)
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/invoices'

  const [form, setForm] = useState<LoginForm>({ email: '', password: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const login = useLogin()

  if (isLoggedIn) return <Navigate to={from} replace />

  const set = (key: keyof LoginForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  function submit(values: LoginForm) {
    const parsed = loginSchema.safeParse(values)
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error))
      return
    }
    setErrors({})
    login.mutate(parsed.data, { onSuccess: () => navigate(from, { replace: true }) })
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    submit(form)
  }

  const apiError = login.error instanceof ApiError ? login.error : null

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Sign in to see your invoices."
      footer={
        <>
          Don't have an account?{' '}
          <Link to="/register" className="font-medium text-brand-600 hover:underline dark:text-brand-300">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {apiError && <Alert>{apiError.message}</Alert>}

        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={set('email')}
          error={errors.email}
          autoFocus
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={set('password')}
          error={errors.password}
        />

        <Button type="submit" className="w-full" disabled={login.isPending}>
          {login.isPending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <div className="mt-6 rounded-md bg-brand-50 px-3 py-2.5 text-xs text-stone-600 dark:bg-brand-500/10 dark:text-stone-300">
        Demo account: <span className="font-medium">{DEMO.email}</span> /{' '}
        <span className="font-medium">{DEMO.password}</span>
        <button
          type="button"
          className="font-medium text-brand-600 hover:underline dark:text-brand-300"
          onClick={() => {
            setForm(DEMO)
            submit(DEMO)
          }}
        >
        Use
        </button>
      </div>
    </AuthLayout>
  )
}