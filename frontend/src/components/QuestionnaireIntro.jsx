const INTRO_COPY = {
  PHQ9: {
    what: 'PHQ-9 is a widely-used 9-question screening tool for depression symptoms.',
  },
  GAD7: {
    what: 'GAD-7 is a widely-used 7-question screening tool for anxiety symptoms.',
  },
}

export default function QuestionnaireIntro({ type, label, onStart }) {
  const copy = INTRO_COPY[type]

  return (
    <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)] sm:p-6">
      <h2 className="text-lg font-semibold text-slate-800 dark:text-night-text">
        Before you start — {label}
      </h2>

      <p className="mt-2 text-sm text-slate-600 dark:text-night-muted">{copy?.what}</p>

      <ul className="mt-4 space-y-2 text-sm text-slate-600 dark:text-night-muted">
        <li className="flex items-start gap-2">
          <span aria-hidden="true">🕑</span>
          <span>Takes about 2 minutes.</span>
        </li>
        <li className="flex items-start gap-2">
          <span aria-hidden="true">📅</span>
          <span>
            Answer based on how you've felt over the <strong>last 2 weeks</strong> specifically —
            not today, and not "in general."
          </span>
        </li>
        <li className="flex items-start gap-2">
          <span aria-hidden="true">💡</span>
          <span>
            This is a self-reflection tool, not a diagnosis. It's meant to help you notice
            patterns, not to label you.
          </span>
        </li>
      </ul>

      <button
        type="button"
        onClick={onStart}
        className="mt-5 w-full rounded-xl bg-brand-500 py-3 font-medium text-white transition hover:bg-brand-600 dark:bg-brand-400 dark:hover:bg-brand-500 sm:w-auto sm:px-6 sm:py-2.5"
      >
        Start {label}
      </button>
    </div>
  )
}
