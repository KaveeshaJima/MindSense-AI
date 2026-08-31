const SCALE = [
  {
    value: 0,
    label: 'Not at all',
    subtext: 'Did not experience this in the last 2 weeks',
  },
  {
    value: 1,
    label: 'Several days',
    subtext: 'Experienced this on some days, but not most days, in the last 2 weeks',
  },
  {
    value: 2,
    label: 'More than half the days',
    subtext: 'Experienced this on more than half the days in the last 2 weeks',
  },
  {
    value: 3,
    label: 'Nearly every day',
    subtext: 'Experienced this almost every day in the last 2 weeks',
  },
]

export default function QuestionCard({ index, question, value, onChange }) {
  return (
    <div className="rounded-xl border border-slate-200 p-4 dark:border-night-border sm:p-5">
      <p className="text-sm font-medium text-slate-700 dark:text-night-text">
        {index + 1}. {question}
      </p>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {SCALE.map((option) => {
          const selected = value === option.value
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              aria-pressed={selected}
              className={`min-h-[3.25rem] rounded-lg border px-3 py-2.5 text-left transition ${
                selected
                  ? 'border-brand-500 bg-brand-500 text-white dark:border-brand-400 dark:bg-brand-400'
                  : 'border-slate-200 text-slate-600 hover:border-brand-300 hover:bg-brand-50 dark:border-night-border dark:text-night-muted dark:hover:border-brand-400 dark:hover:bg-night-border'
              }`}
            >
              <span className="block text-sm font-semibold">{option.label}</span>
              <span
                className={`mt-0.5 block text-xs leading-snug ${
                  selected
                    ? 'text-white/90'
                    : 'text-slate-400 dark:text-night-muted'
                }`}
              >
                {option.subtext}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
