import RiskBadge from './RiskBadge'

function formatTime(value) {
  if (!value) return ''
  return new Date(value).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
}

/**
 * A single chat message bubble.
 *
 * sender: "USER" | "BOT"
 * messageText: the message content
 * detectedRiskLevel: optional — "LOW" | "MODERATE" | "HIGH" (rendered as a
 *   small badge next to bot messages only; the dedicated HIGH-risk crisis
 *   panel lives in ChatbotPage, not here, since that needs to interrupt the
 *   flow of the conversation rather than sit inside one bubble)
 * sentAt: optional timestamp
 */
export default function ChatBubble({ sender, messageText, detectedRiskLevel, sentAt }) {
  const isUser = sender === 'USER'

  return (
    <div className={`flex items-end gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isUser && (
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-500 text-sm text-white dark:bg-brand-400"
          aria-hidden="true"
        >
          🤖
        </div>
      )}

      <div className={`flex max-w-[80%] flex-col sm:max-w-[70%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`rounded-2xl px-4 py-2.5 text-sm shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:shadow-sm ${
            isUser
              ? 'rounded-br-sm bg-brand-500 text-white dark:bg-brand-400'
              : 'rounded-bl-sm border border-brand-100 bg-white text-slate-700 dark:border-night-border dark:bg-night-surface dark:text-night-text'
          }`}
        >
          <p className="whitespace-pre-wrap break-words">{messageText}</p>
        </div>

        <div className="mt-1 flex items-center gap-2 px-1">
          {sentAt && (
            <span className="text-[11px] text-slate-400 dark:text-night-muted">
              {formatTime(sentAt)}
            </span>
          )}
          {!isUser && detectedRiskLevel && (
            <RiskBadge level={detectedRiskLevel} />
          )}
        </div>
      </div>
    </div>
  )
}
