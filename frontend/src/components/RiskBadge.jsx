// Color-coded pill for questionnaire severity levels and (future) AI risk
// levels. Covers both the PHQ-9/GAD-7 severityLevel strings and the
// riskLevel values the AI service will eventually return (LOW/MEDIUM/HIGH).
// These stay semantically bright/clear in both themes for safety reasons —
// they are intentionally NOT muted like the rest of the palette.
const STYLES = {
  minimal:
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
  mild:
    'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950/50 dark:text-yellow-300 dark:border-yellow-800',
  moderate:
    'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800',
  'moderately severe':
    'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800',
  severe:
    'bg-red-100 text-red-800 border-red-300 dark:bg-red-950/70 dark:text-red-200 dark:border-red-700',
  low: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
  medium:
    'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800',
  high: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-950/70 dark:text-red-200 dark:border-red-700',
}

export default function RiskBadge({ level }) {
  if (!level) return null
  const key = level.toString().toLowerCase()
  const classes =
    STYLES[key] ||
    'bg-slate-100 text-slate-600 border-slate-200 dark:bg-night-surface dark:text-night-muted dark:border-night-border'

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${classes}`}
    >
      {level}
    </span>
  )
}
