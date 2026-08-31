import { useEffect, useRef, useState } from 'react'
import { axiosClient } from '../context/AuthContext'
import ChatBubble from '../components/ChatBubble'
import EmergencyContactCard from '../components/EmergencyContactCard'
import {
  CHATBOT_DISCLAIMER_TEXT,
  CRISIS_HELPLINE_TEXT,
  CRISIS_SUPPORT_MESSAGE,
} from '../constants/support'

const WELCOME_MESSAGE = "Hi, I'm here to listen. What's on your mind today?"

// A calm, non-alarming panel shown alongside a bot reply that the backend
// flagged as HIGH risk. Deliberately avoids red/siren styling — this is
// meant to feel supportive, not scary.
function CrisisSupportPanel() {
  return (
    <div className="ml-10 max-w-[80%] rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:text-night-text dark:shadow-sm sm:max-w-[70%]">
      <p className="font-medium">💙 You're not alone</p>
      <p className="mt-1 text-brand-700 dark:text-night-muted">{CRISIS_SUPPORT_MESSAGE}</p>
      <p className="mt-2 font-semibold">{CRISIS_HELPLINE_TEXT}</p>
    </div>
  )
}

function makeTempId() {
  // Good enough for a client-only key on an optimistic bubble — replaced by
  // real ids once we have server data, never persisted or sent anywhere.
  return `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export default function ChatbotPage() {
  const [conversationId, setConversationId] = useState(null)
  const [messages, setMessages] = useState([])
  const [loadingInitial, setLoadingInitial] = useState(true)
  const [inputValue, setInputValue] = useState('')
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')

  const messagesEndRef = useRef(null)

  useEffect(() => {
    const loadInitialConversation = async () => {
      setLoadingInitial(true)
      try {
        const { data: conversations } = await axiosClient.get('/chat/conversations')

        if (!conversations || conversations.length === 0) {
          // No history yet — the empty-state welcome message covers this.
          setLoadingInitial(false)
          return
        }

        // Response is most-recent-first per the API contract.
        const mostRecent = conversations[0]

        try {
          const { data: history } = await axiosClient.get(`/chat/${mostRecent.id}`)
          setConversationId(mostRecent.id)
          setMessages(history)
        } catch {
          // History fetch failed — fail gracefully into a fresh conversation
          // rather than showing a broken page.
          setConversationId(null)
          setMessages([])
        }
      } catch {
        // Conversations list failed to load — same graceful fallback.
        setConversationId(null)
        setMessages([])
      } finally {
        setLoadingInitial(false)
      }
    }

    loadInitialConversation()
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending])

  const handleSend = async () => {
    const text = inputValue.trim()
    if (!text || sending) return

    setSendError('')

    const optimisticMessage = {
      id: makeTempId(),
      sender: 'USER',
      messageText: text,
      detectedRiskLevel: null,
      sentAt: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, optimisticMessage])
    setInputValue('')
    setSending(true)

    try {
      const { data } = await axiosClient.post('/chat', {
        message: text,
        conversationId,
      })

      setConversationId(data.conversationId)
      setMessages((prev) => [
        ...prev,
        {
          id: makeTempId(),
          sender: 'BOT',
          messageText: data.botReply,
          detectedRiskLevel: data.detectedRiskLevel,
          sentAt: new Date().toISOString(),
          // Only ever populated by the backend on this live POST response
          // (opt-in + saved-contact conditions checked server-side) — a
          // conversation reloaded from GET /chat/:id won't carry these,
          // since that history endpoint wasn't part of this change.
          emergencyContactName: data.emergencyContactName,
          emergencyContactPhone: data.emergencyContactPhone,
        },
      ])
    } catch (err) {
      // Don't lose what the user typed — drop the optimistic bubble and put
      // the text back in the input so they can retry without retyping it.
      setMessages((prev) => prev.filter((m) => m.id !== optimisticMessage.id))
      setInputValue(text)
      setSendError(
        err.response?.data?.message || "Couldn't send that message. Please try again."
      )
    } finally {
      setSending(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex h-[calc(100svh-8rem)] flex-col space-y-4 sm:h-[calc(100svh-9rem)]">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800 dark:text-night-text">Chat</h1>
        <p className="mt-1 text-slate-500 dark:text-night-muted">
          A safe space to talk through how you're feeling.
        </p>
      </div>

      {/* Persistent, low-key disclaimer — always visible while chatting */}
      <div className="rounded-xl border border-brand-100 bg-brand-50/60 px-4 py-2 text-xs text-brand-700 dark:border-night-border dark:bg-night-surface/60 dark:text-night-muted">
        {CHATBOT_DISCLAIMER_TEXT}
      </div>

      <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)]">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {loadingInitial ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-400 dark:text-night-muted">
              Loading…
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="text-3xl">💬</span>
              <p className="mt-3 max-w-sm text-sm text-slate-500 dark:text-night-muted">
                {WELCOME_MESSAGE}
              </p>
            </div>
          ) : (
            messages.map((message) => (
              <div key={message.id} className="space-y-2">
                <ChatBubble
                  sender={message.sender}
                  messageText={message.messageText}
                  detectedRiskLevel={message.detectedRiskLevel}
                  sentAt={message.sentAt}
                />
                {message.sender === 'BOT' && message.detectedRiskLevel === 'HIGH' && (
                  <>
                    <CrisisSupportPanel />
                    <div className="ml-10 max-w-[80%] sm:max-w-[70%]">
                      <EmergencyContactCard
                        contactName={message.emergencyContactName}
                        contactPhone={message.emergencyContactPhone}
                      />
                    </div>
                  </>
                )}
              </div>
            ))
          )}

          {sending && (
            <div className="flex items-end gap-2">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-500 text-sm text-white dark:bg-brand-400"
                aria-hidden="true"
              >
                🤖
              </div>
              <div className="rounded-2xl rounded-bl-sm border border-brand-100 bg-white px-4 py-2.5 text-sm text-slate-400 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:text-night-muted dark:shadow-sm">
                <span className="inline-flex gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current" />
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {sendError && (
          <div className="mx-4 mb-2 rounded-lg bg-rose-50 px-4 py-2.5 text-sm text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 sm:mx-6">
            {sendError}
          </div>
        )}

        <div className="border-t border-brand-100 p-3 dark:border-night-border sm:p-4">
          <div className="flex items-end gap-2">
            <textarea
              rows={1}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={sending || loadingInitial}
              placeholder="Type a message… (Enter to send, Shift+Enter for a new line)"
              className="max-h-32 flex-1 resize-none rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-night-border dark:bg-night-bg dark:text-night-text dark:focus:border-brand-400 dark:focus:ring-brand-700"
            />
            <button
              type="button"
              onClick={handleSend}
              disabled={sending || loadingInitial || !inputValue.trim()}
              className="rounded-xl bg-brand-500 px-5 py-2.5 font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-400 dark:hover:bg-brand-500"
            >
              {sending ? '…' : 'Send'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
