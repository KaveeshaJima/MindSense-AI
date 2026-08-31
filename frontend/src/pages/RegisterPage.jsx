import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { axiosClient } from '../context/AuthContext'

export default function RegisterPage() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [agreedToTerms, setAgreedToTerms] = useState(false)

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      // agreedToTerms is tracked as its own piece of state (it's a UI gate
      // on the submit button, not a form field) so it has to be merged
      // into the payload explicitly here — it was never part of `form`.
      const { data } = await axiosClient.post('/auth/register', {
        ...form,
        acceptedTerms: agreedToTerms,
      })
      // Registration no longer logs the user in directly — the backend
      // doesn't return a token here anymore, since the account isn't
      // usable until the emailed OTP is verified. Hand off to that step.
      navigate('/verify-otp', { state: { email: data.email || form.email } })
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Could not create your account. Please check your details and try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100svh-64px)] items-center justify-center px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border border-brand-100 bg-white p-6 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)] sm:p-8">
        <h1 className="text-2xl font-semibold text-slate-800 dark:text-night-text">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-night-muted">
          Start tracking your mood and wellbeing with MindSense AI. We'll email you a
          6-digit code to verify your address before your account is ready to use.
        </p>

        {error && (
          <div className="mt-4 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="firstName"
                className="block text-sm font-medium text-slate-600 dark:text-night-muted"
              >
                First name
              </label>
              <input
                id="firstName"
                name="firstName"
                type="text"
                required
                value={form.firstName}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-night-border dark:bg-night-bg dark:text-night-text dark:focus:border-brand-400 dark:focus:ring-brand-700 sm:py-2.5 sm:text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="lastName"
                className="block text-sm font-medium text-slate-600 dark:text-night-muted"
              >
                Last name
              </label>
              <input
                id="lastName"
                name="lastName"
                type="text"
                required
                value={form.lastName}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-night-border dark:bg-night-bg dark:text-night-text dark:focus:border-brand-400 dark:focus:ring-brand-700 sm:py-2.5 sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-slate-600 dark:text-night-muted"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={form.email}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-night-border dark:bg-night-bg dark:text-night-text dark:focus:border-brand-400 dark:focus:ring-brand-700 sm:py-2.5 sm:text-sm"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-slate-600 dark:text-night-muted"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-night-border dark:bg-night-bg dark:text-night-text dark:focus:border-brand-400 dark:focus:ring-brand-700 sm:py-2.5 sm:text-sm"
              placeholder="••••••••"
            />
          </div>

          <div className="flex items-start gap-2">
            <input
              id="agreedToTerms"
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-brand-500 focus:ring-brand-400 dark:border-night-border dark:bg-night-bg"
            />
            <label htmlFor="agreedToTerms" className="text-sm text-slate-600 dark:text-night-muted">
              I have read and agree to the{' '}
              <Link
                to="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-brand-600 hover:underline dark:text-brand-300"
              >
                Terms &amp; Conditions
              </Link>
              {/* Opens in a new tab so filled-in registration fields above
                  are never lost by navigating away from this page. */}
            </label>
          </div>

          <button
            type="submit"
            disabled={loading || !agreedToTerms}
            className="w-full rounded-xl bg-brand-500 py-3 font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-400 dark:hover:bg-brand-500 sm:py-2.5"
          >
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500 dark:text-night-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-brand-600 hover:underline dark:text-brand-300">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
