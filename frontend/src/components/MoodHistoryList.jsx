import { useEffect, useState } from 'react'
import { axiosClient } from '../context/AuthContext'

// Duplicated from MoodCheckIn.jsx rather than extracted into a shared
// constant — a 10-item cosmetic emoji array used in exactly two places
// isn't worth a shared module.
const FACES = ['😞', '😔', '😕', '😐', '🙂', '🙂', '😊', '😄', '😁', '🤩']

function formatDateTime(value) {
  if (!value) return ''
  return new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

export default function MoodHistoryList({ onChanged, refreshKey, onCountChange }) {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [listError, setListError] = useState('')

  const [editingId, setEditingId] = useState(null)
  const [editScore, setEditScore] = useState(5)
  const [editNote, setEditNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [rowError, setRowError] = useState('')

  const [confirmingDeleteId, setConfirmingDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchEntries = async () => {
    setLoading(true)
    setListError('')
    try {
      const { data } = await axiosClient.get('/mood')
      setEntries(data)
      onCountChange?.(data.length)
    } catch {
      setListError('Could not load your mood history right now.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEntries()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey])

  const startEdit = (entry) => {
    setConfirmingDeleteId(null)
    setRowError('')
    setEditingId(entry.id)
    setEditScore(entry.moodScore)
    setEditNote(entry.note || '')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setRowError('')
  }

  const saveEdit = async (id) => {
    setSaving(true)
    setRowError('')
    try {
      const { data } = await axiosClient.put(`/mood/${id}`, {
        moodScore: Number(editScore),
        note: editNote.trim() || undefined,
      })
      setEntries((prev) => prev.map((e) => (e.id === id ? data : e)))
      setEditingId(null)
      onChanged?.()
    } catch (err) {
      setRowError(
        err.response?.data?.message || 'Could not save your changes. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  const startDeleteConfirm = (id) => {
    setEditingId(null)
    setConfirmingDeleteId(id)
  }

  const cancelDelete = () => setConfirmingDeleteId(null)

  const confirmDelete = async (id) => {
    setDeleting(true)
    setRowError('')
    try {
      await axiosClient.delete(`/mood/${id}`)
      setEntries((prev) => prev.filter((e) => e.id !== id))
      setConfirmingDeleteId(null)
      onChanged?.()
    } catch (err) {
      setRowError(
        err.response?.data?.message || 'Could not delete this entry. Please try again.'
      )
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)] sm:p-6">
      <h2 className="text-lg font-semibold text-slate-800 dark:text-night-text">Mood history</h2>

      {listError && <p className="mt-2 text-sm text-rose-600 dark:text-rose-400">{listError}</p>}

      {loading ? (
        <p className="mt-3 text-sm text-slate-400 dark:text-night-muted">Loading…</p>
      ) : entries.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500 dark:text-night-muted">
          No mood check-ins yet — log one above to start your history.
        </p>
      ) : (
        <ul className="mt-3 space-y-3">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="rounded-xl border border-slate-200 p-4 dark:border-night-border"
            >
              {editingId === entry.id ? (
                <div>
                  <div className="flex items-center justify-between text-sm text-slate-500 dark:text-night-muted">
                    <span>Low</span>
                    <span className="text-2xl">{FACES[editScore - 1]}</span>
                    <span>High</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={editScore}
                    onChange={(e) => setEditScore(e.target.value)}
                    className="mt-2 h-3 w-full accent-brand-500 dark:accent-brand-400"
                  />
                  <div className="mt-1 text-center text-sm font-medium text-brand-700 dark:text-brand-300">
                    Mood score: {editScore} / 10
                  </div>

                  <textarea
                    rows={2}
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    placeholder="Anything on your mind?"
                    className="mt-3 w-full resize-none rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-night-border dark:bg-night-bg dark:text-night-text dark:focus:border-brand-400 dark:focus:ring-brand-700"
                  />

                  {rowError && (
                    <p className="mt-2 text-sm text-rose-600 dark:text-rose-400">{rowError}</p>
                  )}

                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => saveEdit(entry.id)}
                      disabled={saving}
                      className="rounded-xl bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-400 dark:hover:bg-brand-500"
                    >
                      {saving ? 'Saving…' : 'Save'}
                    </button>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      disabled={saving}
                      className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-brand-50 dark:border-night-border dark:text-night-muted dark:hover:bg-night-border"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : confirmingDeleteId === entry.id ? (
                <div>
                  <p className="text-sm text-slate-700 dark:text-night-text">
                    Delete this entry? This can't be undone.
                  </p>
                  {rowError && (
                    <p className="mt-2 text-sm text-rose-600 dark:text-rose-400">{rowError}</p>
                  )}
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => confirmDelete(entry.id)}
                      disabled={deleting}
                      className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-rose-500 dark:hover:bg-rose-600"
                    >
                      {deleting ? 'Deleting…' : 'Delete'}
                    </button>
                    <button
                      type="button"
                      onClick={cancelDelete}
                      disabled={deleting}
                      className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-brand-50 dark:border-night-border dark:text-night-muted dark:hover:bg-night-border"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{FACES[entry.moodScore - 1]}</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-night-text">
                        {entry.moodScore} / 10
                      </span>
                      <span className="text-xs text-slate-400 dark:text-night-muted">
                        {formatDateTime(entry.loggedAt)}
                      </span>
                    </div>
                    {entry.note && (
                      <p className="mt-1 whitespace-pre-wrap break-words text-sm italic text-slate-500 dark:text-night-muted">
                        {entry.note}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(entry)}
                      aria-label="Edit this entry"
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-brand-50 hover:text-brand-600 dark:text-night-muted dark:hover:bg-night-border dark:hover:text-brand-300"
                    >
                      ✏️
                    </button>
                    <button
                      type="button"
                      onClick={() => startDeleteConfirm(entry.id)}
                      aria-label="Delete this entry"
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:text-night-muted dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
