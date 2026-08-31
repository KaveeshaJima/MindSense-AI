import { useEffect, useState } from 'react'
import { axiosClient } from '../context/AuthContext'
import RiskBadge from '../components/RiskBadge'
import EmergencyContactCard from '../components/EmergencyContactCard'
import JournalAnalysisInsight from '../components/JournalAnalysisInsight'

function formatDateTime(value) {
  if (!value) return ''
  return new Date(value).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export default function JournalPage() {
  const [entries, setEntries] = useState([])
  const [content, setContent] = useState('')
  const [loadingList, setLoadingList] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [listError, setListError] = useState('')
  const [formError, setFormError] = useState('')

  // Entries whose full insight breakdown is currently shown. The
  // just-submitted entry's id is added here right after a successful
  // save (see handleSubmit) so it starts expanded — every other entry
  // starts collapsed and is toggled individually via the "View insight"
  // button, same click-to-reveal spirit as MoodHistoryList's inline
  // edit/delete rows.
  const [expandedIds, setExpandedIds] = useState(new Set())

  const toggleExpanded = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const fetchEntries = async () => {
    setLoadingList(true)
    setListError('')
    try {
      const { data } = await axiosClient.get('/journal')
      setEntries(data)
    } catch {
      setListError('Could not load your journal entries right now.')
    } finally {
      setLoadingList(false)
    }
  }

  useEffect(() => {
    fetchEntries()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    if (content.trim().length < 10) {
      setFormError('Journal entries need to be at least 10 characters long.')
      return
    }

    setSubmitting(true)
    try {
      // The backend response today is { id, content, createdAt }. It will
      // soon also include AI analysis fields (e.g. label, riskLevel) — since
      // we spread the whole response object into state, those extra fields
      // will show up automatically once the backend adds them, no changes
      // needed here.
      const { data } = await axiosClient.post('/journal', { content: content.trim() })
      setEntries((prev) => [data, ...prev])
      setContent('')
      // Full insight breakdown is most useful right at submission — start
      // this entry expanded rather than making the user immediately hunt
      // for a "View insight" toggle on the thing they just wrote.
      setExpandedIds((prev) => new Set(prev).add(data.id))
    } catch (err) {
      setFormError(
        err.response?.data?.message || 'Could not save your journal entry. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800 dark:text-night-text">
          Journal
        </h1>
        <p className="mt-1 text-slate-500 dark:text-night-muted">
          A private space to write down what's on your mind.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-brand-100 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)] sm:p-6"
      >
        {formError && (
          <div className="mb-4 rounded-lg bg-rose-50 px-4 py-2.5 text-sm text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
            {formError}
          </div>
        )}
        <label htmlFor="content" className="block text-sm font-medium text-slate-600 dark:text-night-muted">
          New entry
        </label>
        <textarea
          id="content"
          rows={5}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="mt-1 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-night-border dark:bg-night-bg dark:text-night-text dark:focus:border-brand-400 dark:focus:ring-brand-700 sm:text-sm"
          placeholder="Write freely — how was your day, what's been on your mind..."
        />
        <div className="mt-3 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs text-slate-400 dark:text-night-muted">
            {content.length} characters (min. 10)
          </span>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-brand-500 px-6 py-3 font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-400 dark:hover:bg-brand-500 sm:py-2.5"
          >
            {submitting ? 'Saving…' : 'Save entry'}
          </button>
        </div>
      </form>

      <div>
        <h2 className="text-lg font-semibold text-slate-800 dark:text-night-text">
          Past entries
        </h2>

        {listError && <p className="mt-2 text-sm text-rose-600 dark:text-rose-400">{listError}</p>}

        {loadingList ? (
          <p className="mt-3 text-sm text-slate-400 dark:text-night-muted">Loading…</p>
        ) : entries.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-night-muted">
            No journal entries yet — write your first one above.
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {entries.map((entry) => {
              const hasAnalysis = Boolean(entry.predictedLabel && entry.riskLevel)
              const isExpanded = expandedIds.has(entry.id)

              return (
                <li
                  key={entry.id}
                  className="rounded-2xl border border-brand-100 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-400 dark:text-night-muted">
                      {formatDateTime(entry.createdAt)}
                    </span>
                    {(entry.riskLevel || entry.predictedLabel) && (
                      <div className="flex items-center gap-2">
                        {entry.predictedLabel && (
                          <span className="text-xs font-medium text-slate-500 dark:text-night-muted">
                            {entry.predictedLabel}
                          </span>
                        )}
                        <RiskBadge level={entry.riskLevel} />
                      </div>
                    )}
                  </div>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-700 dark:text-night-muted">
                    {entry.content}
                  </p>

                  {/* Always shown for an opted-in HIGH-risk entry,
                      independent of the insight toggle below — this is
                      urgent, specific-contact information and shouldn't
                      be hidden behind an extra click. */}
                  {entry.riskLevel === 'HIGH' && (
                    <div className="mt-3">
                      <EmergencyContactCard
                        contactName={entry.emergencyContactName}
                        contactPhone={entry.emergencyContactPhone}
                      />
                    </div>
                  )}

                  {hasAnalysis && (
                    <>
                      <button
                        type="button"
                        onClick={() => toggleExpanded(entry.id)}
                        aria-expanded={isExpanded}
                        className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand-600 transition hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200"
                      >
                        <span
                          className={`inline-block transition-transform duration-200 ${
                            isExpanded ? 'rotate-90' : ''
                          }`}
                          aria-hidden="true"
                        >
                          ▸
                        </span>
                        {isExpanded ? 'Hide insight' : 'View insight'}
                      </button>

                      {isExpanded && (
                        <div className="mt-3">
                          <JournalAnalysisInsight
                            predictedLabel={entry.predictedLabel}
                            riskLevel={entry.riskLevel}
                          />
                        </div>
                      )}
                    </>
                  )}

                  {!entry.riskLevel && !entry.predictedLabel && (
                    <p className="mt-2 text-xs italic text-slate-300 dark:text-night-muted">
                      AI analysis will appear here once the AI service is connected.
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
