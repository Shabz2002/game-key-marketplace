import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import FormField from '../components/FormField'
import { errorMessage } from '../lib/api'
import { useAuth } from '../lib/auth-context'

export default function LoginPage() {
  const { user, login } = useAuth()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Already signed in (or just signed in): go where the user wanted to go
  if (user) return <Navigate to={from} replace />

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(email.trim(), password)
    } catch (err) {
      setError(errorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-(--radius-card) bg-brand-card p-6">
      <h1 className="text-2xl font-bold">Sign in</h1>
      {from !== '/' && (
        <p className="mt-2 text-sm text-brand-muted">Please sign in to continue.</p>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <FormField label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" />
        <FormField
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
        />

        {error && <p className="rounded-lg bg-red-500/20 px-3 py-2 text-sm text-red-200">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-brand-primary py-3 font-semibold hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-brand-muted">
        New here?{' '}
        <Link to="/register" state={location.state} className="font-semibold text-brand-accent hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  )
}