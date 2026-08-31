const CARD_DEFS = [
  { key: 'totalMoodLogs', label: 'Mood check-ins', icon: '🙂' },
  { key: 'totalJournalEntries', label: 'Journal entries', icon: '📔' },
  { key: 'totalChatMessages', label: 'Chat messages', icon: '💬' },
  { key: 'highRiskCount', label: 'High-risk signals', icon: '💙' },
]

export default function SummaryStatsCards({ summary }) {
  const values = summary || {}

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {CARD_DEFS.map((card) => (
        <div
          key={card.key}
          className="rounded-2xl border border-brand-100 bg-white p-4 text-center shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)]"
        >
          <span className="text-xl">{card.icon}</span>
          <p className="mt-1 text-2xl font-semibold text-slate-800 dark:text-night-text">
            {values[card.key] ?? 0}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-night-muted">{card.label}</p>
        </div>
      ))}
    </div>
  )
}
