import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { axiosClient } from '../context/AuthContext'
import ToggleSwitch from '../components/ToggleSwitch'
import { getUserProfile, updateUserProfile } from '../api/userClient'

const EMPTY_PASSWORD_FORM = { currentPassword: '', newPassword: '', confirmPassword: '' }

// Same key GettingStartedChecklist.jsx writes on dismiss — kept as a
// literal here rather than a shared constant since these are the only two
// places that touch it and it's a plain client-side preference, not a
// piece of app state worth its own module.
const ONBOARDING_DISMISS_KEY = 'mindsense_onboarding_dismissed'

export default function SettingsPage() {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  // Read once at mount, same pattern the checklist itself uses for its own
  // dismissed flag — this link only needs to exist at all when there's
  // something to bring back; it's not meant to react live to changes made
  // in another tab.
  const [onboardingDismissed] = useState(
    () => localStorage.getItem(ONBOARDING_DISMISS_KEY) === 'true'
  )

  const [profile, setProfile] = useState(null)
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [passwordForm, setPasswordForm] = useState(EMPTY_PASSWORD_FORM)
  const [changingPassword, setChangingPassword] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function loadProfile() {
      setLoadingProfile(true)
      try {
        const data = await getUserProfile()
        if (!cancelled) setProfile(data)
      } catch {
        // Same graceful fallback ProfilePage uses — the toggle just stays
        // disabled (no contact info to check) rather than breaking the page.
        if (!cancelled) setProfile(null)
      } finally {
        if (!cancelled) setLoadingProfile(false)
      }
    }

    loadProfile()
    return () => {
      cancelled = true
    }
  }, [])

  const hasEmergencyContact = Boolean(
    profile?.emergencyContactName?.trim() && profile?.emergencyContactPhone?.trim()
  )

  const handleToggle = async (nextValue) => {
    if (!hasEmergencyContact || !profile) return

    setError('')
    const previous = profile

    // Send the FULL previously-loaded profile back, not just this one
    // field. ProfileService.updateProfile() overwrites gender/
    // emergencyContact*/bio unconditionally from whatever's in the request
    // body — only firstName/lastName and this new flag are null-guarded.
    // A partial { emergencyContactAlertEnabled } payload would silently
    // wipe the user's saved emergency contact and other profile fields
    // the moment they touch this toggle.
    setProfile((prev) => ({ ...prev, emergencyContactAlertEnabled: nextValue }))
    setSaving(true)
    try {
      await updateUserProfile({ ...previous, emergencyContactAlertEnabled: nextValue })
    } catch {
      setProfile(previous)
      setError('Could not save this setting right now. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleEmailNotificationsToggle = async (nextValue) => {
    if (!profile) return

    setError('')
    const previous = profile

    // Same full-payload guard as the emergency-contact toggle above —
    // ProfileService overwrites profile fields unconditionally from
    // whatever's in the request body, so a partial payload here would
    // wipe other saved profile fields.
    setProfile((prev) => ({ ...prev, emailNotificationsEnabled: nextValue }))
    setSaving(true)
    try {
      await updateUserProfile({ ...previous, emailNotificationsEnabled: nextValue })
    } catch {
      setProfile(previous)
      setError('Could not save this setting right now. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = (e) => {
    const { name, value } = e.target
    setPasswordForm((prev) => ({ ...prev, [name]: value }))
    setPasswordError('')
  }

  const handleShowChecklist = () => {
    // Clear rather than set-to-false, so GettingStartedChecklist's own
    // dismissed check (localStorage.getItem(...) === 'true') reads it as
    // never-dismissed. Navigating to /dashboard fully remounts the
    // checklist, so it re-fetches completion state fresh rather than
    // showing anything cached from before.
    localStorage.removeItem(ONBOARDING_DISMISS_KEY)
    navigate('/dashboard')
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    setPasswordError('')
    setPasswordSuccess(false)

    if (passwordForm.newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.')
      return
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New password and confirmation do not match.')
      return
    }

    setChangingPassword(true)
    try {
      await axiosClient.put('/auth/change-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      })
      setPasswordForm(EMPTY_PASSWORD_FORM)
      setPasswordSuccess(true)
      setTimeout(() => setPasswordSuccess(false), 3000)
    } catch (err) {
      setPasswordError(
        err.response?.data?.message || 'Could not change your password. Please try again.'
      )
    } finally {
      setChangingPassword(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800 dark:text-night-text">
          Settings
        </h1>
        <p className="mt-1 text-slate-500 dark:text-night-muted">
          Manage how MindSense AI looks and feels for you.
        </p>
      </div>

      <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)]">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-medium text-slate-700 dark:text-night-text">Dark mode</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-night-muted">
              Switch between a light and dark appearance. Your choice is saved on this
              device.
            </p>
          </div>
          <ToggleSwitch
            id="dark-mode-toggle"
            label="Dark mode"
            checked={isDark}
            onChange={toggleTheme}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)]">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-medium text-slate-700 dark:text-night-text">
              Emergency Contact During Crisis
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-night-muted">
              If enabled, and a high-risk moment is detected, MindSense AI will show your
              saved emergency contact as a quick option to reach out to them yourself. We
              will never contact them automatically — this is always your choice, and only
              appears as a suggestion for you to act on if you want to.
            </p>

            {!loadingProfile && !hasEmergencyContact && (
              <p className="mt-2 text-sm text-brand-700 dark:text-brand-300">
                Add an emergency contact in your Profile first.{' '}
                <Link to="/profile" className="font-medium underline underline-offset-2">
                  Go to Profile
                </Link>
              </p>
            )}

            {error && <p className="mt-2 text-sm text-rose-600 dark:text-rose-400">{error}</p>}
          </div>

          <ToggleSwitch
            id="emergency-contact-toggle"
            label="Emergency Contact During Crisis"
            checked={Boolean(profile?.emergencyContactAlertEnabled)}
            onChange={handleToggle}
            disabled={loadingProfile || !hasEmergencyContact || saving}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)]">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-medium text-slate-700 dark:text-night-text">Email Notifications</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-night-muted">
              Receive occasional emails from MindSense AI, like your welcome message and any
              important account updates.
            </p>
          </div>
          <ToggleSwitch
            id="email-notifications-toggle"
            label="Email Notifications"
            checked={profile?.emailNotificationsEnabled ?? true}
            onChange={handleEmailNotificationsToggle}
            disabled={loadingProfile || !profile || saving}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)]">
        <p className="font-medium text-slate-700 dark:text-night-text">Change Password</p>
        <p className="mt-1 text-sm text-slate-500 dark:text-night-muted">
          Choose a new password to sign in with.
        </p>

        {passwordError && (
          <div className="mt-3 rounded-lg bg-rose-50 px-4 py-2.5 text-sm text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
            {passwordError}
          </div>
        )}
        {passwordSuccess && (
          <div className="mt-3 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            Your password was changed.
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="currentPassword"
              className="block text-sm font-medium text-slate-600 dark:text-night-muted"
            >
              Current password
            </label>
            <input
              id="currentPassword"
              name="currentPassword"
              type="password"
              value={passwordForm.currentPassword}
              onChange={handlePasswordChange}
              autoComplete="current-password"
              required
              className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-night-border dark:bg-night-bg dark:text-night-text dark:focus:border-brand-400 dark:focus:ring-brand-700 sm:py-2.5 sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="newPassword"
                className="block text-sm font-medium text-slate-600 dark:text-night-muted"
              >
                New password
              </label>
              <input
                id="newPassword"
                name="newPassword"
                type="password"
                value={passwordForm.newPassword}
                onChange={handlePasswordChange}
                autoComplete="new-password"
                minLength={8}
                required
                className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-night-border dark:bg-night-bg dark:text-night-text dark:focus:border-brand-400 dark:focus:ring-brand-700 sm:py-2.5 sm:text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-slate-600 dark:text-night-muted"
              >
                Confirm new password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={passwordForm.confirmPassword}
                onChange={handlePasswordChange}
                autoComplete="new-password"
                minLength={8}
                required
                className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-night-border dark:bg-night-bg dark:text-night-text dark:focus:border-brand-400 dark:focus:ring-brand-700 sm:py-2.5 sm:text-sm"
              />
            </div>
          </div>

          <p className="text-xs text-slate-400 dark:text-night-muted">
            At least 8 characters.
          </p>

          <button
            type="submit"
            disabled={changingPassword}
            className="w-full rounded-xl bg-brand-500 py-3 font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-400 dark:hover:bg-brand-500 sm:w-auto sm:px-6 sm:py-2.5"
          >
            {changingPassword ? 'Changing…' : 'Change password'}
          </button>
        </form>
      </div>

      {/* Only rendered when there's actually something to bring back —
          hidden entirely for a user who never dismissed the checklist, so
          this doesn't clutter Settings with a dead control. */}
      {onboardingDismissed && (
        <p className="text-center text-sm text-slate-500 dark:text-night-muted">
          <button
            type="button"
            onClick={handleShowChecklist}
            className="font-medium text-brand-600 hover:underline dark:text-brand-300"
          >
            Show getting started checklist
          </button>
        </p>
      )}

      <p className="text-center text-sm text-slate-500 dark:text-night-muted">
        <Link to="/terms" className="font-medium text-brand-600 hover:underline dark:text-brand-300">
          Terms &amp; Conditions
        </Link>
      </p>
    </div>
  )
}
