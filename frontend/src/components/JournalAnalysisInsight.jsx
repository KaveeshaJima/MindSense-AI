import RiskBadge from './RiskBadge'
import { DISTRESS_LEVEL_CONTENT, EMOTION_INSIGHTS, EXTRA_SUPPORT_TEXT } from '../constants/journalInsights'
import { QUESTIONNAIRE_DISCLAIMER_TEXT } from '../constants/support'

// Renders the richer AI-analysis breakdown for one journal entry, purely
// from predictedLabel/riskLevel already returned by the backend — no new
// data, no new calls. Each of the 5 cards degrades independently if its
// underlying value is missing or unrecognized, rather than the whole
// component refusing to render (same defensive spirit as RiskBadge
// falling back to a neutral style for an unrecognized level instead of
// crashing).
export default function JournalAnalysisInsight({ predictedLabel, riskLevel }) {
  const insight = EMOTION_INSIGHTS[predictedLabel]
  const distressText = DISTRESS_LEVEL_CONTENT[riskLevel]
  const showExtraSupport = riskLevel === 'MODERATE' || riskLevel === 'HIGH'

  return (
    <div className="space-y-3">
      {insight && (
        <div className="rounded-2xl border border-brand-100 bg-white p-4 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-sm">
          <h4 className="text-sm font-semibold text-slate-800 dark:text-night-text">
            🧠 Emotional Insight
          </h4>
          <p className="mt-1.5 text-sm font-medium text-slate-700 dark:text-night-text">
            {insight.title}
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-night-muted">{insight.description}</p>
        </div>
      )}

      {distressText && (
        <div className="rounded-2xl border border-brand-100 bg-white p-4 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-slate-800 dark:text-night-text">
              📊 Emotional Distress
            </h4>
            <RiskBadge level={riskLevel} />
          </div>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-night-muted">{distressText}</p>
        </div>
      )}

      {insight && insight.tryToday.length > 0 && (
        <div className="rounded-2xl border border-brand-100 bg-white p-4 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-sm">
          <h4 className="text-sm font-semibold text-slate-800 dark:text-night-text">
            💡 What You Can Try
          </h4>
          <ul className="mt-2 space-y-1.5">
            {insight.tryToday.map((item, index) => (
              <li
                key={index}
                className="flex items-start gap-2 text-sm text-slate-600 dark:text-night-muted"
              >
                <span className="mt-0.5 text-brand-500 dark:text-brand-400" aria-hidden="true">
                  •
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {insight && (
        // Visually more prominent (tinted background, same brand tone
        // EmergencyContactCard uses for its own suggestion card) — this is
        // meant to read as the one actionable takeaway, not just another
        // list item.
        <div className="rounded-2xl border border-brand-200 bg-brand-50 p-4 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-sm">
          <h4 className="text-sm font-semibold text-brand-800 dark:text-brand-300">
            🎯 Your Small Step
          </h4>
          <p className="mt-1.5 text-sm font-medium text-brand-800 dark:text-night-text">
            {insight.smallStep}
          </p>
        </div>
      )}

      {showExtraSupport && (
        <div className="rounded-2xl border border-brand-100 bg-white p-4 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-sm">
          <h4 className="text-sm font-semibold text-slate-800 dark:text-night-text">
            🤝 Consider Extra Support
          </h4>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-night-muted">{EXTRA_SUPPORT_TEXT}</p>
        </div>
      )}

      <p className="text-xs italic text-slate-400 dark:text-night-muted">
        {QUESTIONNAIRE_DISCLAIMER_TEXT}
      </p>
    </div>
  )
}
