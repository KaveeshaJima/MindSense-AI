import RiskBadge from './RiskBadge'
import QuestionnaireTrendChart from './QuestionnaireTrendChart'

function formatDateTime(value) {
  if (!value) return ''
  return new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

// Chart vs. list is decided here rather than left to the caller: a
// questionnaire is answered far less often than mood/journal entries, so
// with only 1-2 points a line chart is mostly empty space and a plain
// list reads more clearly. Once there's an actual trend to show (3+
// points), the chart earns its place — and the list stays underneath
// either way, since exact dates/scores are still useful detail a chart
// alone doesn't give you.
export default function QuestionnaireHistorySection({ history, questionnaireType, label }) {
  if (history.length === 0) {
    return (
      <div className="flex h-24 items-center justify-center rounded-2xl border border-dashed border-brand-200 px-4 text-center text-sm text-slate-500 dark:border-night-border dark:text-night-muted">
        Complete this again in a few weeks to see how things are trending.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {history.length >= 3 && (
        <QuestionnaireTrendChart history={history} questionnaireType={questionnaireType} />
      )}

      <ul className="space-y-2">
        {history.map((item) => (
          <li
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-100 bg-white px-4 py-3 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)]"
          >
            <span className="text-xs text-slate-400 dark:text-night-muted">
              {formatDateTime(item.submittedAt)}
            </span>
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-600 dark:text-night-muted">
                Score: <strong>{item.totalScore}</strong>
              </span>
              <RiskBadge level={item.severityLevel} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
