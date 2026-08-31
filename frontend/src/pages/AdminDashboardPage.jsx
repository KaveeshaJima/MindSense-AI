import { Fragment, useEffect, useState } from 'react'
import { deleteAdminUser, getAdminRiskAlerts, getAdminStats, getAdminUsers } from '../api/adminClient'
import { useAuth } from '../context/AuthContext'
import AdminSourceTypeChart from '../components/AdminSourceTypeChart'
import AdminStatsCards from '../components/AdminStatsCards'
import RiskBadge from '../components/RiskBadge'

const RANGE_OPTIONS = [
  { value: 7, label: '7 days' },
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
]

function formatDateTime(value) {
  if (!value) return ''
  return new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

function formatDate(value) {
  if (!value) return ''
  return new Date(value).toLocaleDateString(undefined, { dateStyle: 'medium' })
}

export default function AdminDashboardPage() {
  const { user: currentAdmin } = useAuth()

  const [stats, setStats] = useState(null)
  const [statsLoading, setStatsLoading] = useState(true)
  const [statsError, setStatsError] = useState('')

  const [users, setUsers] = useState([])
  const [usersLoading, setUsersLoading] = useState(true)
  const [usersError, setUsersError] = useState('')

  const [range, setRange] = useState(30)
  const [alerts, setAlerts] = useState([])
  const [alertsLoading, setAlertsLoading] = useState(true)
  const [alertsError, setAlertsError] = useState('')

  // Permanent-delete flow for the Users table. The stored auth user has no
  // `id` (see AuthContext.jsx), so the "is this my own account" check below
  // compares by email instead — same value the backend token was decoded
  // from at login.
  const [deletingUserId, setDeletingUserId] = useState(null)
  const [confirmEmailInput, setConfirmEmailInput] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [deleteSubmitting, setDeleteSubmitting] = useState(false)
  const [deleteSuccessMessage, setDeleteSuccessMessage] = useState('')

  const startDelete = (userId) => {
    setDeletingUserId(userId)
    setConfirmEmailInput('')
    setDeleteError('')
    setDeleteSuccessMessage('')
  }

  const cancelDelete = () => {
    setDeletingUserId(null)
    setConfirmEmailInput('')
    setDeleteError('')
  }

  const confirmDelete = async (targetUser) => {
    if (confirmEmailInput.trim() !== targetUser.email) return

    setDeleteSubmitting(true)
    setDeleteError('')
    try {
      await deleteAdminUser(targetUser.id)
      setUsers((prev) => prev.filter((u) => u.id !== targetUser.id))
      setDeletingUserId(null)
      setConfirmEmailInput('')
      setDeleteSuccessMessage(`${targetUser.email} was permanently deleted.`)
      // Auto-clear the success banner rather than leaving it up forever.
      setTimeout(() => setDeleteSuccessMessage(''), 5000)
    } catch (err) {
      setDeleteError(
        err.response?.data?.message || 'Could not delete this user right now. Please try again.'
      )
    } finally {
      setDeleteSubmitting(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    async function loadStats() {
      setStatsLoading(true)
      setStatsError('')
      try {
        const data = await getAdminStats()
        if (!cancelled) setStats(data)
      } catch {
        if (!cancelled) setStatsError('Could not load system stats right now.')
      } finally {
        if (!cancelled) setStatsLoading(false)
      }
    }
    loadStats()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function loadUsers() {
      setUsersLoading(true)
      setUsersError('')
      try {
        const data = await getAdminUsers()
        if (!cancelled) setUsers(data)
      } catch {
        if (!cancelled) setUsersError('Could not load users right now.')
      } finally {
        if (!cancelled) setUsersLoading(false)
      }
    }
    loadUsers()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function loadAlerts() {
      setAlertsLoading(true)
      setAlertsError('')
      try {
        const data = await getAdminRiskAlerts(range)
        if (!cancelled) setAlerts(data)
      } catch {
        if (!cancelled) setAlertsError('Could not load risk alerts right now.')
      } finally {
        if (!cancelled) setAlertsLoading(false)
      }
    }
    loadAlerts()
    return () => {
      cancelled = true
    }
  }, [range])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800 dark:text-night-text">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-slate-500 dark:text-night-muted">
          System-wide counts and risk-alert metadata only — never the actual content of any
          journal entry, chat message, or questionnaire answer.
        </p>
      </div>

      {/* System stats */}
      <div className="space-y-4">
        {statsError && <p className="text-sm text-rose-600 dark:text-rose-400">{statsError}</p>}

        {statsLoading ? (
          <div className="flex h-24 items-center justify-center rounded-2xl border border-brand-100 bg-white text-sm text-slate-400 dark:border-night-border dark:bg-night-surface dark:text-night-muted">
            Loading stats…
          </div>
        ) : (
          <>
            <AdminStatsCards stats={stats} />

            <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)] sm:p-6">
              <h3 className="text-base font-semibold text-slate-800 dark:text-night-text">
                Risk alerts by source
              </h3>
              <p className="mt-0.5 text-xs text-slate-400 dark:text-night-muted">
                All-time totals across every user.
              </p>
              <div className="mt-4">
                <AdminSourceTypeChart riskAlertsBySourceType={stats?.riskAlertsBySourceType} />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Recent risk alerts */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-night-text">
            Recent Risk Alerts
          </h2>

          <div className="inline-flex rounded-xl border border-brand-100 bg-white p-1 dark:border-night-border dark:bg-night-surface">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setRange(opt.value)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  range === opt.value
                    ? 'bg-brand-500 text-white dark:bg-brand-400'
                    : 'text-slate-500 hover:bg-brand-50 hover:text-brand-600 dark:text-night-muted dark:hover:bg-night-border dark:hover:text-brand-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {alertsError && <p className="text-sm text-rose-600 dark:text-rose-400">{alertsError}</p>}

        <div className="rounded-2xl border border-brand-100 bg-white shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)]">
          {alertsLoading ? (
            <p className="p-5 text-sm text-slate-400 dark:text-night-muted">Loading…</p>
          ) : alerts.length === 0 ? (
            <p className="p-5 text-sm text-slate-500 dark:text-night-muted">
              No risk alerts in this period.
            </p>
          ) : (
            // Horizontal scroll on narrow screens rather than squeezing
            // columns — same approach as the Users table below.
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400 dark:border-night-border dark:text-night-muted">
                    <th className="px-5 py-3 font-medium">User</th>
                    <th className="px-5 py-3 font-medium">Source</th>
                    <th className="px-5 py-3 font-medium">Risk level</th>
                    <th className="px-5 py-3 font-medium">When</th>
                  </tr>
                </thead>
                <tbody>
                  {alerts.map((alert) => (
                    <tr
                      key={alert.id}
                      className="border-b border-slate-100 last:border-0 dark:border-night-border/60"
                    >
                      <td className="px-5 py-3 text-slate-700 dark:text-night-text">
                        {alert.userFirstName || `User #${alert.userId}`}
                      </td>
                      <td className="px-5 py-3 text-slate-600 dark:text-night-muted">
                        {alert.sourceType}
                      </td>
                      <td className="px-5 py-3">
                        <RiskBadge level={alert.riskLevel} />
                      </td>
                      <td className="px-5 py-3 text-slate-500 dark:text-night-muted">
                        {formatDateTime(alert.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Users */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-night-text">Users</h2>

        {usersError && <p className="text-sm text-rose-600 dark:text-rose-400">{usersError}</p>}

        {deleteSuccessMessage && (
          <p className="rounded-lg bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
            {deleteSuccessMessage}
          </p>
        )}

        <div className="rounded-2xl border border-brand-100 bg-white shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)]">
          {usersLoading ? (
            <p className="p-5 text-sm text-slate-400 dark:text-night-muted">Loading…</p>
          ) : users.length === 0 ? (
            <p className="p-5 text-sm text-slate-500 dark:text-night-muted">No users found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400 dark:border-night-border dark:text-night-muted">
                    <th className="px-5 py-3 font-medium">Name</th>
                    <th className="px-5 py-3 font-medium">Email</th>
                    <th className="px-5 py-3 font-medium">Role</th>
                    <th className="px-5 py-3 font-medium">Joined</th>
                    <th className="px-5 py-3 text-right font-medium">Mood logs</th>
                    <th className="px-5 py-3 text-right font-medium">Journal</th>
                    <th className="px-5 py-3 text-right font-medium">Questionnaires</th>
                    <th className="px-5 py-3 text-right font-medium">High-risk</th>
                    <th className="px-5 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    // Defense in depth: the backend rejects self-delete and
                    // admin-delete regardless, but we hide the control from
                    // view too rather than relying on that guard alone.
                    // Stored auth user has no id, so we compare by email.
                    const canDelete = u.role !== 'ADMIN' && u.email !== currentAdmin?.email
                    const isConfirming = deletingUserId === u.id

                    return (
                      <Fragment key={u.id}>
                        <tr
                          className="border-b border-slate-100 last:border-0 dark:border-night-border/60"
                        >
                          <td className="px-5 py-3 text-slate-700 dark:text-night-text">
                            {u.firstName} {u.lastName}
                          </td>
                          <td className="px-5 py-3 text-slate-600 dark:text-night-muted">{u.email}</td>
                          <td className="px-5 py-3">
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                                u.role === 'ADMIN'
                                  ? 'border-brand-200 bg-brand-50 text-brand-700 dark:border-night-border dark:bg-night-border dark:text-brand-300'
                                  : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-night-border dark:bg-night-bg dark:text-night-muted'
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-slate-500 dark:text-night-muted">
                            {formatDate(u.createdAt)}
                          </td>
                          <td className="px-5 py-3 text-right text-slate-600 dark:text-night-muted">
                            {u.moodLogCount}
                          </td>
                          <td className="px-5 py-3 text-right text-slate-600 dark:text-night-muted">
                            {u.journalEntryCount}
                          </td>
                          <td className="px-5 py-3 text-right text-slate-600 dark:text-night-muted">
                            {u.questionnaireCount}
                          </td>
                          <td className="px-5 py-3 text-right font-medium text-slate-700 dark:text-night-text">
                            {u.highRiskAlertCount}
                          </td>
                          <td className="px-5 py-3 text-right">
                            {canDelete ? (
                              <button
                                type="button"
                                onClick={() => (isConfirming ? cancelDelete() : startDelete(u.id))}
                                className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                              >
                                {isConfirming ? 'Cancel' : 'Delete'}
                              </button>
                            ) : (
                              <span className="text-xs text-slate-300 dark:text-night-muted">—</span>
                            )}
                          </td>
                        </tr>

                        {isConfirming && (
                          <tr
                            className="border-b border-slate-100 bg-rose-50/60 last:border-0 dark:border-night-border/60 dark:bg-rose-950/20"
                          >
                            <td colSpan={9} className="px-5 py-4">
                              <div className="max-w-xl space-y-3">
                                <p className="text-sm font-medium text-rose-700 dark:text-rose-400">
                                  Permanently delete {u.firstName} {u.lastName} ({u.email})?
                                </p>
                                <p className="text-xs text-slate-500 dark:text-night-muted">
                                  This removes their account and all associated mood logs, journal
                                  entries, chat history, questionnaire responses, and risk alerts.
                                  This action cannot be undone.
                                </p>

                                {deleteError && (
                                  <p className="text-xs text-rose-600 dark:text-rose-400">{deleteError}</p>
                                )}

                                <div>
                                  <label
                                    htmlFor={`confirm-email-${u.id}`}
                                    className="block text-xs font-medium text-slate-600 dark:text-night-muted"
                                  >
                                    Type <span className="font-semibold">{u.email}</span> to confirm
                                  </label>
                                  <input
                                    id={`confirm-email-${u.id}`}
                                    type="text"
                                    value={confirmEmailInput}
                                    onChange={(e) => setConfirmEmailInput(e.target.value)}
                                    autoComplete="off"
                                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-100 dark:border-night-border dark:bg-night-bg dark:text-night-text dark:focus:border-rose-500 dark:focus:ring-rose-900/40"
                                    placeholder={u.email}
                                  />
                                </div>

                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={confirmEmailInput.trim() !== u.email || deleteSubmitting}
                                    onClick={() => confirmDelete(u)}
                                    className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-rose-500 dark:hover:bg-rose-600"
                                  >
                                    {deleteSubmitting ? 'Deleting…' : 'Permanently delete'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={cancelDelete}
                                    disabled={deleteSubmitting}
                                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-night-border dark:text-night-muted dark:hover:bg-night-border"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
