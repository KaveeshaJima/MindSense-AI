// Calm, non-urgent suggestion card — NOT an automated action. The system
// never dials or messages anyone itself; this is a plain tel: link the
// user taps themselves, styled the same gentle blue/brand tone as the
// crisis helpline blocks elsewhere (ChatbotPage's CrisisSupportPanel,
// QuestionnaireResult's high-tier block) rather than anything red/urgent.
//
// Renders null when either prop is missing so call sites can render it
// unconditionally — the opt-in + has-contact-saved logic is already fully
// resolved server-side (these props are only ever populated by the
// backend when both conditions are true).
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
