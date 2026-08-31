import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { axiosClient, useAuth } from '../context/AuthContext'

const RESEND_COOLDOWN_SECONDS = 60

export default function VerifyOtpPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Passed via route state from RegisterPage's navigate('/verify-otp', {
  // state: { email } }) — same pattern LoginPage already uses for its
  // post-login redirect target (location.state?.from).
  const email = location.state?.email

  const [otpCode, setOtpCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [resendCooldown, setResendCooldown] = useState(0)
  const [resending, setResending] = useState(false)
  const [resendMessage, setResendMessage] = useState('')

  useEffect(() => {
    // No email in state — most likely someone landed here directly rather
    // than via Register, so there's nothing to verify against. Send them
    // back rather than show a form with nowhere to submit to.
    if (!email) {
      navigate('/register', { replace: true })
    }
  }, [email, navigate])

  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [resendCooldown])

  const handleCodeChange = (e) => {
    // Digits only, capped at 6 — a single input is enough here, no need
    // for 6 separate boxes for a one-shot code entry.
    setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await axiosClient.post('/auth/verify-otp', { email, otpCode })
      // This response DOES include a real token (unlike register's), so
      // login() here fetches the profile correctly and logs the user in.
      await login(data, { email })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Could not verify your code. Please check it and try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    setError('')
    setResendMessage('')
    setResending(true)
    try {
      await axiosClient.post('/auth/resend-otp', { email })
      setResendMessage('A new code has been sent to your email.')
      setResendCooldown(RESEND_COOLDOWN_SECONDS)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not resend a code right now. Please try again.'
      )
    } finally {
      setResending(false)
    }
  }

  if (!email) {
    return null
  }

  return (
    <div className="flex min-h-[calc(100svh-64px)] items-center justify-center px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border border-brand-100 bg-white p-6 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)] sm:p-8">
        <h1 className="text-2xl font-semibold text-slate-800 dark:text-night-text">
          Verify your email
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-night-muted">
          We sent a 6-digit code to{' '}
          <span className="font-medium text-slate-700 dark:text-night-text">{email}</span>.
          Enter it below to finish creating your account.
        </p>

        {error && (
          <div className="mt-4 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
            {error}
          </div>
        )}
        {resendMessage && !error && (
          <div className="mt-4 rounded-lg bg-brand-50 px-4 py-3 text-sm text-brand-700 dark:bg-night-border dark:text-brand-300">
            {resendMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="otpCode"
              className="block text-sm font-medium text-slate-600 dark:text-night-muted"
            >
              Verification code
            </label>
            <input
              id="otpCode"
              name="otpCode"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
              value={otpCode}
              onChange={handleCodeChange}
              placeholder="123456"
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-center text-lg tracking-[0.5em] text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-night-border dark:bg-night-bg dark:text-night-text dark:focus:border-brand-400 dark:focus:ring-brand-700"
            />
            <p className="mt-1 text-xs text-slate-400 dark:text-night-muted">
              Code expires 10 minutes after it's sent.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || otpCode.length !== 6}
            className="w-full rounded-xl bg-brand-500 py-3 font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-400 dark:hover:bg-brand-500 sm:py-2.5"
          >
            {loading ? 'Verifying…' : 'Verify and continue'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-500 dark:text-night-muted">
          Didn't get a code?{' '}
          <button
            type="button"
            onClick={handleResend}
            disabled={resending || resendCooldown > 0}
            className="font-medium text-brand-600 hover:underline disabled:cursor-not-allowed disabled:opacity-60 disabled:no-underline dark:text-brand-300"
          >
            {resendCooldown > 0
              ? `Resend code (${resendCooldown}s)`
              : resending
                ? 'Sending…'
                : 'Resend code'}
          </button>
        </div>

        <p className="mt-4 text-center text-sm text-slate-500 dark:text-night-muted">
          <Link to="/register" className="font-medium text-brand-600 hover:underline dark:text-brand-300">
            Use a different email
          </Link>
        </p>
      </div>
    </div>
  )
}
