import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getUserProfile, updateUserProfile } from '../api/userClient'
import Avatar from '../components/Avatar'

const GENDER_OPTIONS = [
  { value: '', label: 'Prefer not to say' },
  { value: 'FEMALE', label: 'Female' },
  { value: 'MALE', label: 'Male' },
  { value: 'OTHER', label: 'Other' },
]

// Loose phone check — digits, spaces, +, -, () — just enough to catch
// obvious typos without being overly strict about international formats.
const PHONE_PATTERN = /^[+\d][\d\s\-()]{6,19}$/

const EMPTY_FORM = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: '',
  emergencyContactName: '',
  emergencyContactPhone: '',
  bio: '',
}

export default function ProfilePage() {
  const { user } = useAuth()

  const [form, setForm] = useState({
    ...EMPTY_FORM,
    firstName: user?.firstName ?? '',
    lastName: user?.lastName ?? '',
  })
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [phoneError, setPhoneError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadProfile() {
      setLoadingProfile(true)
      setLoadError('')
      try {
        const data = await getUserProfile()
        if (!cancelled) {
          setForm((prev) => ({ ...prev, ...data }))
        }
      } catch {
        if (!cancelled) {
          // Expected until the backend adds GET /api/user/profile — the form
          // stays usable with whatever we already know from the auth token.
          setLoadError(
            "We couldn't load your saved profile details yet — this feature is still being connected on the backend. You can still fill this in below."
          )
        }
      } finally {
        if (!cancelled) setLoadingProfile(false)
      }
    }

    loadProfile()
    return () => {
      cancelled = true
    }
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (name === 'emergencyContactPhone') setPhoneError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaveError('')
    setSaveSuccess(false)
    setPhoneError('')

    if (form.emergencyContactPhone && !PHONE_PATTERN.test(form.emergencyContactPhone.trim())) {
      setPhoneError('Please enter a valid phone number.')
      return
    }

    setSaving(true)
    try {
      await updateUserProfile(form)
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
    } catch {
      // Expected until the backend adds PUT /api/user/profile.
      setSaveError(
        "We couldn't save your changes yet — the profile-saving feature is still being connected on the backend. Your form entries are safe here for now."
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800 dark:text-night-text">Profile</h1>
        <p className="mt-1 text-slate-500 dark:text-night-muted">
          View and update your personal information.
        </p>
      </div>

      <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)] sm:p-6">
        <div className="flex items-center gap-4">
          <Avatar firstName={form.firstName} lastName={form.lastName} />
          <div>
            <p className="font-medium text-slate-700 dark:text-night-text">
              {form.firstName || form.lastName
                ? `${form.firstName} ${form.lastName}`.trim()
                : 'Your profile'}
            </p>
            <p className="text-sm text-slate-500 dark:text-night-muted">{user?.email}</p>
          </div>
        </div>

        {loadingProfile ? (
          <p className="mt-6 text-sm text-slate-400 dark:text-night-muted">Loading your profile…</p>
        ) : (
          <>
            {loadError && (
              <div className="mt-6 rounded-lg bg-brand-50 px-4 py-3 text-sm text-brand-700 dark:bg-night-border/60 dark:text-night-muted">
                {loadError}
              </div>
            )}

            {saveError && (
              <div className="mt-4 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
                {saveError}
              </div>
            )}
            {saveSuccess && (
              <div className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                Your profile was saved.
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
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
                    value={form.lastName}
                    onChange={handleChange}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-night-border dark:bg-night-bg dark:text-night-text dark:focus:border-brand-400 dark:focus:ring-brand-700 sm:py-2.5 sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-night-muted">
                  Email
                </label>
                <input
                  type="email"
                  value={user?.email ?? ''}
                  disabled
                  className="mt-1 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-500 outline-none dark:border-night-border dark:bg-night-bg/60 dark:text-night-muted sm:py-2.5 sm:text-sm"
                />
                <p className="mt-1 text-xs text-slate-500 dark:text-night-muted">
                  Your email is used to sign in and can't be changed here.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="dateOfBirth"
                    className="block text-sm font-medium text-slate-600 dark:text-night-muted"
                  >
                    Date of birth
                  </label>
                  <input
                    id="dateOfBirth"
                    name="dateOfBirth"
                    type="date"
                    value={form.dateOfBirth}
                    onChange={handleChange}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-night-border dark:bg-night-bg dark:text-night-text dark:focus:border-brand-400 dark:focus:ring-brand-700 sm:py-2.5 sm:text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="gender"
                    className="block text-sm font-medium text-slate-600 dark:text-night-muted"
                  >
                    Gender
                  </label>
                  <select
                    id="gender"
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-night-border dark:bg-night-bg dark:text-night-text dark:focus:border-brand-400 dark:focus:ring-brand-700 sm:py-2.5 sm:text-sm"
                  >
                    {GENDER_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-dashed border-brand-200 p-4 dark:border-night-border">
                <p className="text-sm font-medium text-slate-700 dark:text-night-text">
                  Emergency contact
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-night-muted">
                  This contact may be referenced if MindSense AI detects signs of significant
                  emotional distress, so you have support close by.
                </p>

                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="emergencyContactName"
                      className="block text-sm font-medium text-slate-600 dark:text-night-muted"
                    >
                      Contact name
                    </label>
                    <input
                      id="emergencyContactName"
                      name="emergencyContactName"
                      type="text"
                      value={form.emergencyContactName}
                      onChange={handleChange}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-night-border dark:bg-night-bg dark:text-night-text dark:focus:border-brand-400 dark:focus:ring-brand-700 sm:py-2.5 sm:text-sm"
                      placeholder="e.g. Amaya Perera"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="emergencyContactPhone"
                      className="block text-sm font-medium text-slate-600 dark:text-night-muted"
                    >
                      Contact phone number
                    </label>
                    <input
                      id="emergencyContactPhone"
                      name="emergencyContactPhone"
                      type="tel"
                      value={form.emergencyContactPhone}
                      onChange={handleChange}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-night-border dark:bg-night-bg dark:text-night-text dark:focus:border-brand-400 dark:focus:ring-brand-700 sm:py-2.5 sm:text-sm"
                      placeholder="e.g. +94 71 234 5678"
                    />
                    {phoneError && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{phoneError}</p>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="bio"
                  className="block text-sm font-medium text-slate-600 dark:text-night-muted"
                >
                  Short bio (optional)
                </label>
                <textarea
                  id="bio"
                  name="bio"
                  rows={3}
                  value={form.bio}
                  onChange={handleChange}
                  className="mt-1 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-night-border dark:bg-night-bg dark:text-night-text dark:focus:border-brand-400 dark:focus:ring-brand-700 sm:text-sm"
                  placeholder="Tell us a bit about yourself"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-brand-500 py-3 font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-400 dark:hover:bg-brand-500 sm:w-auto sm:px-6 sm:py-2.5"
              >
                {saving ? 'Saving…' : 'Save changes'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
