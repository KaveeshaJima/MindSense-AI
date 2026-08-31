
export default function EmergencyContactCard({ contactName, contactPhone }) {
  if (!contactName || !contactPhone) return null

  return (
    <div className="rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:text-night-text dark:shadow-sm">
      <p className="font-medium">💙 You don't have to face this alone.</p>
      <p className="mt-1 text-brand-700 dark:text-night-muted">
        Your saved emergency contact: <strong>{contactName}</strong>
      </p>
      <a
        href={`tel:${contactPhone}`}
        className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600 dark:bg-brand-400 dark:hover:bg-brand-500"
      >
        📞 Call {contactName}
      </a>
    </div>
  )
}
