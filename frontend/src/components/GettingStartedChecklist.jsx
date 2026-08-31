import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { axiosClient } from '../context/AuthContext'
import { getUserProfile } from '../api/userClient'

const DISMISS_KEY = 'mindsense_onboarding_dismissed'


const CORE_ITEMS = [
  { key: 'mood', label: 'Log your first mood', to: null },
  { key: 'journal', label: 'Write a journal entry', to: '/journal' },
  { key: 'questionnaire', label: 'Complete a questionnaire', to: '/questionnaire' },
  { key: 'chat', label: 'Chat with the AI assistant', to: '/chat' },
]


const OPTIONAL_ITEM = { key: 'emergencyContact', label: 'Add an emergency contact', to: '/profile' }

export default function GettingStartedChecklist({ onDismissedChange }) {
  const navigate = useNavigate()

  const [dismissed, setDismissed] = useState(() => localStorage.getItem(DISMISS_KEY) === 'true')
  const [loading, setLoading] = useState(true)
  const [completion, setCompletion] = useState({
    mood: false,
    journal: false,
    questionnaire: false,
    chat: false,
    emergencyContact: false,
  })

  
  useEffect(() => {
    onDismissedChange?.(dismissed)
    
  }, [dismissed])

  useEffect(() => {
    if (dismissed) return

    let cancelled = false

    async function loadCompletion() {
      setLoading(true)

      
      const [moodResult, journalResult, questionnaireResult, chatResult, profileResult] =
        await Promise.allSettled([
          axiosClient.get('/mood'),
          axiosClient.get('/journal'),
          axiosClient.get('/questionnaire'),
          axiosClient.get('/chat/conversations'),
          getUserProfile(),
        ])

      if (cancelled) return

      const hasItems = (result) =>
        result.status === 'fulfilled' &&
        Array.isArray(result.value?.data) &&
        result.value.data.length > 0

      const profile = profileResult.status === 'fulfilled' ? profileResult.value : null
      const hasEmergencyContact = Boolean(
        profile?.emergencyContactName?.trim() && profile?.emergencyContactPhone?.trim()
      )

      setCompletion({
        mood: hasItems(moodResult),
        journal: hasItems(journalResult),
        questionnaire: hasItems(questionnaireResult),
        chat: hasItems(chatResult),
        emergencyContact: hasEmergencyContact,
      })
      setLoading(false)
    }

    loadCompletion()
    return () => {
      cancelled = true
    }
  }, [dismissed])

  const handleDismiss = () => {
    
    try {
      localStorage.setItem(DISMISS_KEY, 'true')
    } catch (err) {
      console.warn('Could not persist onboarding dismissal to localStorage:', err)
    }
    setDismissed(true)
  }

  const handleItemClick = (item) => {
    if (item.key === 'mood') {
      document
        .getElementById('mood-checkin-card')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    navigate(item.to)
  }

  if (dismissed) {
    return null
  }

  const coreDone = CORE_ITEMS.filter((item) => completion[item.key]).length
  const allCoreDone = coreDone === CORE_ITEMS.length

  return (
    <div className="relative rounded-2xl border border-brand-100 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)] sm:p-6">
      {}
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss getting started checklist"
        className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-brand-50 hover:text-slate-600 dark:text-night-muted dark:hover:bg-night-border dark:hover:text-night-text"
      >
        ✕
      </button>

      {loading ? (
        <p className="text-sm text-slate-400 dark:text-night-muted">Loading…</p>
      ) : allCoreDone ? (
        <div className="py-2 text-center">
          <p className="text-2xl">🎉</p>
          <p className="mt-2 font-medium text-slate-700 dark:text-night-text">You're all set!</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-night-muted">
            You've explored every core feature of MindSense AI. Keep checking in whenever you
            need to.
          </p>
        </div>
      ) : (
        <>
          <div className="pr-6">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-night-text">
              Getting Started
            </h2>
            <p className="mt-0.5 text-xs text-slate-400 dark:text-night-muted">
              {coreDone} of {CORE_ITEMS.length} complete
            </p>
          </div>

          <ul className="mt-4 space-y-1.5">
            {CORE_ITEMS.map((item) => (
              <ChecklistRow
                key={item.key}
                label={item.label}
                done={completion[item.key]}
                onClick={() => handleItemClick(item)}
              />
            ))}
          </ul>

          <div className="mt-3 border-t border-slate-100 pt-3 dark:border-night-border">
            <ChecklistRow
              label={OPTIONAL_ITEM.label}
              done={completion.emergencyContact}
              onClick={() => handleItemClick(OPTIONAL_ITEM)}
              optional
            />
          </div>
        </>
      )}
    </div>
  )
}

function ChecklistRow({ label, done, onClick, optional = false }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className={`flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-brand-50 dark:hover:bg-night-border ${
          optional ? 'opacity-80' : ''
        }`}
      >
        <span
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 text-xs ${
            done
              ? 'border-brand-500 bg-brand-500 text-white dark:border-brand-400 dark:bg-brand-400'
              : 'border-slate-300 text-transparent dark:border-night-border'
          }`}
        >
          ✓
        </span>
        <span
          className={`text-sm ${
            done
              ? 'text-slate-400 line-through dark:text-night-muted'
              : 'text-slate-700 dark:text-night-text'
          }`}
        >
          {label}
          {optional && (
            <span className="ml-1.5 text-xs font-normal text-slate-400 dark:text-night-muted">
              (optional)
            </span>
          )}
        </span>
      </button>
    </li>
  )
}
