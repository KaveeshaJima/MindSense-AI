import { useState } from 'react'
import { axiosClient } from '../context/AuthContext'

const FACES = ['😞', '😔', '😕', '😐', '🙂', '🙂', '😊', '😄', '😁', '🤩']

export default function MoodCheckIn({ onLogged }) {
  const [moodScore, setMoodScore] = useState(5)
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess(false)
    setLoading(true)
    try {
      const { data } = await axiosClient.post('/mood', {
        moodScore: Number(moodScore),
        note: note.trim() || undefined,
      })
      setNote('')
      setSuccess(true)
      onLogged?.(data)
      setTimeout(() => setSuccess(false), 2500)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not save your check-in. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-brand-100 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)] sm:p-6"
    >
      <h2 className="text-lg font-semibold text-slate-800 dark:text-night-text">
        How are you feeling?
      </h2>
      <p className="mt-1 text-sm text-slate-500 dark:text-night-muted">
        Log a quick mood check-in.
      </p>

      {error && (
        <div className="mt-3 rounded-lg bg-rose-50 px-4 py-2.5 text-sm text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
          {error}
        </div>
      )}
      {success && (
        <div className="mt-3 rounded-lg bg-brand-50 px-4 py-2.5 text-sm text-brand-700 dark:bg-night-border dark:text-brand-300">
          Mood logged, thanks for checking in.
        </div>
      )}

      <div className="mt-5">
        <div className="flex items-center justify-between text-sm text-slate-500 dark:text-night-muted">
          <span>Low</span>
          <span className="text-2xl">{FACES[moodScore - 1]}</span>
          <span>High</span>
        </div>
        <input
          type="range"
          min={1}
          max={10}
          value={moodScore}
          onChange={(e) => setMoodScore(e.target.value)}
          className="mt-2 h-3 w-full accent-brand-500 dark:accent-brand-400"
        />
        <div className="mt-1 text-center text-sm font-medium text-brand-700 dark:text-brand-300">
          Mood score: {moodScore} / 10
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="note" className="block text-sm font-medium text-slate-600 dark:text-night-muted">
          Note (optional)
        </label>
        <textarea
          id="note"
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="mt-1 w-full resize-none rounded-xl border border-slate-200 px-4 py-2.5 text-base text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-night-border dark:bg-night-bg dark:text-night-text dark:focus:border-brand-400 dark:focus:ring-brand-700 sm:text-sm"
          placeholder="Anything on your mind?"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-4 w-full rounded-xl bg-brand-500 py-3 font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-400 dark:hover:bg-brand-500 sm:w-auto sm:px-6 sm:py-2.5"
      >
        {loading ? 'Saving…' : 'Log mood'}
      </button>
    </form>
  )
}
