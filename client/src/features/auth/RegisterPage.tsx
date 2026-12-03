import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { useRegister } from '../../api/auth'
import { Button } from '../../components/ui/Button'
import { Alert } from '../../components/ui/ErrorState'
import { TextField } from '../../components/ui/TextField'
import { ApiError } from '../../lib/apiError'
import { useAppSelector } from '../../store'
import { AuthLayout } from './AuthLayout'
import { fieldErrors, registerSchema, type RegisterForm } from './schemas'

const empty: RegisterForm = { name: '', email: '', password: '', confirmPassword: '' }

export default function RegisterPage() {
  const isLoggedIn = useAppSelector((s) => !!s.auth.token)
  const navigate = useNavigate()
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const register = useRegister()

  if (isLoggedIn) return <Navigate to="/invoices" replace />

  const set = (key: keyof RegisterForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const parsed = registerSchema.safeParse(form)
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error))
      return
    }
    setErrors({})

    const { confirmPassword: _, ...body } = parsed.data
    register.mutate(body, {
      onSuccess: () => navigate('/invoices', { replace: true }),
      onError: (err) => {
        // e.g. "email already registered" comes back as a field error
        if (err instanceof ApiError && err.fieldErrors.length) {
          setErrors(Object.fromEntries(err.fieldErrors.map((f) => [f.field, f.message])))
        }
      },
    })
  }

  const apiError =
    register.error instanceof ApiError && !register.error.fieldErrors.length ? register.error : null

  return (
    <AuthLayout
      title="Create an account"
      subtitle="Create an account to be able to use the app."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-brand-600 hover:underline dark:text-brand-300">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {apiError && <Alert>{apiError.message}</Alert>}

        <TextField label="Name" autoComplete="name" value={form.name} onChange={set('name')} error={errors.name} autoFocus />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={set('email')}
          error={errors.email}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={set('password')}
          error={errors.password}
        />
        <TextField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={set('confirmPassword')}
          error={errors.confirmPassword}
        />

        <Button type="submit" className="w-full" disabled={register.isPending}>
          {register.isPending ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthLayout>
  )
}