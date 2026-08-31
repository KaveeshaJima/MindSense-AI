import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getAnalytics } from '../api/analyticsClient'
import MoodCheckIn from '../components/MoodCheckIn'
import MoodHistoryList from '../components/MoodHistoryList'
import GettingStartedChecklist from '../components/GettingStartedChecklist'
import MoodTrendChart from '../components/MoodTrendChart'
import EmotionBreakdownChart from '../components/EmotionBreakdownChart'
import RiskTrendChart from '../components/RiskTrendChart'
import SummaryStatsCards from '../components/SummaryStatsCards'

const QUICK_LINKS = [
  {
    to: '/journal',
    title: 'Journal',
    description: 'Write down your thoughts and reflect on your day.',
    icon: '📔',
  },
  {
    to: '/questionnaire',
    title: 'Questionnaires',
    description: 'Take a PHQ-9 or GAD-7 check-in.',
    icon: '📝',
  },
  {
    to: '/chat',
    title: 'Chatbot',
    description: 'Talk it through with a supportive AI companion, any time.',
    icon: '💬',
  },
]

const RANGE_OPTIONS = [
  { value: 7, label: '7 days' },
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
]

// Same key GettingStartedChecklist.jsx writes on dismiss and SettingsPage.jsx
// already reads/clears for its own re-show link — duplicated as a literal
// here rather than a shared constant, matching the reasoning already noted
// in SettingsPage.jsx (a plain client-side preference, not worth a shared
// module for two call sites, now three).
const ONBOARDING_DISMISS_KEY = 'mindsense_onboarding_dismissed'

export default function DashboardPage() {
  const { user } = useAuth()

  const [range, setRange] = useState(30)
  const [analytics, setAnalytics] = useState(null)
  const [analyticsLoading, setAnalyticsLoading] = useState(true)
  const [analyticsError, setAnalyticsError] = useState('')
  const [moodHistoryRefreshKey, setMoodHistoryRefreshKey] = useState(0)
  const [moodHistoryExpanded, setMoodHistoryExpanded] = useState(false)
  const [moodHistoryCount, setMoodHistoryCount] = useState(null)
  const [onboardingDismissed, setOnboardingDismissed] = useState(false)
  // Bumped to force-remount GettingStartedChecklist when the user brings it
  // back from here (see handleShowChecklist) — a fresh mount re-reads the
  // (now-cleared) localStorage flag and re-fetches completion state, the
  // same effective reset SettingsPage's own re-show link gets for free by
  // fully navigating to /dashboard.
  const [checklistResetKey, setChecklistResetKey] = useState(0)

  const fetchAnalytics = async (days) => {
    setAnalyticsLoading(true)
    setAnalyticsError('')
    try {
      const data = await getAnalytics(days)
      setAnalytics(data)
    } catch {
      setAnalyticsError('Could not load your analytics right now.')
    } finally {
      setAnalyticsLoading(false)
    }
  }

  useEffect(() => {
    fetchAnalytics(range)
  }, [range])

  // The mood check-in widget itself is untouched (still POSTs /mood
  // directly and manages its own loading/success/error state) — this
  // re-pulls analytics (so a fresh check-in shows up in the Mood trend
  // chart) and nudges MoodHistoryList to refetch (so it shows up in the
  // history list too) without needing a page reload.
  const handleMoodLogged = () => {
    fetchAnalytics(range)
    setMoodHistoryRefreshKey((prev) => prev + 1)
  }

  // Editing/deleting a mood log doesn't change analytics enough to be
  // worth a full re-fetch on its own for THIS component (MoodHistoryList
  // already updates its own list locally) — but analytics IS stale now,
  // so refresh it too.
  const handleMoodHistoryChanged = () => {
    fetchAnalytics(range)
  }

  // Same action Settings' own "Show getting started checklist" link
  // performs — clearing the flag here just avoids the extra trip through
  // Settings. Bumping checklistResetKey force-remounts the checklist so it
  // re-reads the cleared flag and re-fetches completion state fresh, same
  // as if the user had navigated to /dashboard from Settings.
  const handleShowChecklist = () => {
    try {
      localStorage.removeItem(ONBOARDING_DISMISS_KEY)
    } catch (err) {
      console.warn('Could not clear onboarding dismissal from localStorage:', err)
    }
    setChecklistResetKey((prev) => prev + 1)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800 dark:text-night-text">
          Welcome{user?.firstName ? `, ${user.firstName}` : ''} 👋
        </h1>
        <p className="mt-1 text-slate-500 dark:text-night-muted">
          This is your space to check in, reflect, and track your wellbeing.
        </p>
      </div>

      {/* Mood check-in + Getting Started sit side by side on large screens
          (grid-cols reserves space for the checklist only while it's
          actually showing — see onDismissedChange below) and stack on
          mobile, checklist second. Mood check-in keeps a capped width via
          lg:max-w-2xl on its own column whether or not the checklist is
          present, so dismissing it doesn't leave a lopsided-looking gap
          — it reflows to a clean single column instead.

          Neither column has an outer section heading here anymore — both
          MoodCheckIn and GettingStartedChecklist already render their own
          heading inside their own card ("How are you feeling?" /
          "Getting Started"), so an outer "Mood check-in" label above just
          the left card used to push its box down without anything
          matching on the right, which is what actually made the row read
          as misaligned. Self-labeled card + self-labeled card keeps both
          boxes starting at the same y position, the same relationship
          the Analytics/Quick-links sections below already use with their
          own single heading per section. */}
      <div
        className={`grid grid-cols-1 gap-6 lg:items-start ${
          onboardingDismissed ? '' : 'lg:grid-cols-[minmax(0,42rem)_1fr]'
        }`}
      >
        <div className="space-y-3 lg:max-w-2xl">
          <div id="mood-checkin-card">
            <MoodCheckIn onLogged={handleMoodLogged} />
          </div>

          {/* Trigger only appears once we know there's something to show —
              no dead-end "(0)" click, no flash of an uncounted label. The
              panel below is always mounted regardless (so MoodHistoryList's
              own fetch/edit/delete state is never lost or reset by
              expanding/collapsing) — only its visibility is toggled by CSS. */}
          {moodHistoryCount > 0 && (
            <button
              type="button"
              onClick={() => setMoodHistoryExpanded((prev) => !prev)}
              aria-expanded={moodHistoryExpanded}
              aria-controls="mood-history-panel"
              className="inline-flex items-center gap-1 rounded-lg px-1 py-1 text-sm font-medium text-brand-600 transition hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200"
            >
              <span
                className={`inline-block transition-transform duration-200 ${
                  moodHistoryExpanded ? 'rotate-90' : ''
                }`}
                aria-hidden="true"
              >
                ▸
              </span>
              {moodHistoryExpanded ? 'Hide mood history' : `View mood history (${moodHistoryCount})`}
            </button>
          )}

          <div
            id="mood-history-panel"
            className={`grid transition-all duration-300 ease-in-out ${
              moodHistoryExpanded ? 'mt-2 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="overflow-hidden">
              <MoodHistoryList
                onChanged={handleMoodHistoryChanged}
                refreshKey={moodHistoryRefreshKey}
                onCountChange={setMoodHistoryCount}
              />
            </div>
          </div>
        </div>

        <div>
          <GettingStartedChecklist
            key={checklistResetKey}
            onDismissedChange={setOnboardingDismissed}
          />

          {/* Only shown once the checklist itself has actually gone away —
              a small, quiet affordance in the same spot it used to occupy,
              rather than a full card competing with Mood Check-in.
              Same underlying action as Settings' own re-show link, just a
              more convenient second entry point — that link stays in place
              too. */}
          {onboardingDismissed && (
            <button
              type="button"
              onClick={handleShowChecklist}
              className="text-sm text-slate-400 underline decoration-dotted underline-offset-2 transition hover:text-slate-600 dark:text-night-muted dark:hover:text-night-text"
            >
              Show getting started checklist
            </button>
          )}
        </div>
      </div>

      {/* Analytics section — mood + AI-derived emotional analysis, combined */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-night-text">Analytics</h2>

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

        {analyticsError && (
          <p className="text-sm text-rose-600 dark:text-rose-400">{analyticsError}</p>
        )}

        {analyticsLoading ? (
          <div className="flex h-40 items-center justify-center rounded-2xl border border-brand-100 bg-white text-sm text-slate-400 dark:border-night-border dark:bg-night-surface dark:text-night-muted">
            Loading analytics…
          </div>
        ) : (
          <>
            <SummaryStatsCards summary={analytics?.summary} />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)] sm:p-6">
                <h3 className="text-base font-semibold text-slate-800 dark:text-night-text">
                  Mood trend
                </h3>
                <div className="mt-4">
                  <MoodTrendChart moodTrend={analytics?.moodTrend} />
                </div>
              </div>

              <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)] sm:p-6">
                <h3 className="text-base font-semibold text-slate-800 dark:text-night-text">
                  Emotional patterns
                </h3>
                <p className="mt-0.5 text-xs text-slate-400 dark:text-night-muted">
                  From journal entries only — see the note on chat data in Risk trend below.
                </p>
                <div className="mt-4">
                  <EmotionBreakdownChart emotionBreakdown={analytics?.emotionBreakdown} />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)] sm:p-6">
              <h3 className="text-base font-semibold text-slate-800 dark:text-night-text">
                Risk trend
              </h3>
              <p className="mt-0.5 text-xs text-slate-400 dark:text-night-muted">
                Combines both journal entries and chat messages.
              </p>
              <div className="mt-4">
                <RiskTrendChart riskTrend={analytics?.riskTrend} />
              </div>
            </div>
          </>
        )}
      </div>

      <div>
        <h2 className="text-lg font-semibold text-slate-800 dark:text-night-text">
          Quick links
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_LINKS.map((link) =>
            link.disabled ? (
              <div
                key={link.title}
                className="cursor-not-allowed rounded-2xl border border-dashed border-brand-200 bg-white/60 p-5 opacity-70 dark:border-night-border dark:bg-night-surface/40"
              >
                <span className="text-2xl">{link.icon}</span>
                <h3 className="mt-2 font-medium text-slate-700 dark:text-night-text">
                  {link.title}
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-night-muted">
                  {link.description}
                </p>
              </div>
            ) : (
              <Link
                key={link.title}
                to={link.to}
                className="rounded-2xl border border-brand-100 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_28px_-4px_rgba(107,140,174,0.45)] dark:bg-night-surface dark:border-night-border dark:shadow-sm dark:hover:shadow-md"
              >
                <span className="text-2xl">{link.icon}</span>
                <h3 className="mt-2 font-medium text-slate-700 dark:text-night-text">
                  {link.title}
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-night-muted">
                  {link.description}
                </p>
              </Link>
            )
          )}
        </div>
      </div>
    </div>
  )
}
