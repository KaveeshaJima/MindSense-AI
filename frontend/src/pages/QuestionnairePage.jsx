import { useEffect, useState } from 'react'
import { axiosClient } from '../context/AuthContext'
import QuestionCard from '../components/QuestionCard'
import QuestionnaireIntro from '../components/QuestionnaireIntro'
import QuestionnaireResult from '../components/QuestionnaireResult'
import QuestionnaireHistorySection from '../components/QuestionnaireHistorySection'

const PHQ9_QUESTIONS = [
  'Little interest or pleasure in doing things',
  'Feeling down, depressed, or hopeless',
  'Trouble falling or staying asleep, or sleeping too much',
  'Feeling tired or having little energy',
  'Poor appetite or overeating',
  'Feeling bad about yourself — or that you are a failure',
  'Trouble concentrating on things',
  'Moving or speaking noticeably slowly, or being fidgety/restless',
  'Thoughts that you would be better off dead or of hurting yourself',
]

const GAD7_QUESTIONS = [
  'Feeling nervous, anxious, or on edge',
  'Not being able to stop or control worrying',
  'Worrying too much about different things',
  'Trouble relaxing',
  'Being so restless that it is hard to sit still',
  'Becoming easily annoyed or irritable',
  'Feeling afraid as if something awful might happen',
]

const TYPES = {
  PHQ9: { label: 'PHQ-9', questions: PHQ9_QUESTIONS },
  GAD7: { label: 'GAD-7', questions: GAD7_QUESTIONS },
}

// intro -> form -> result, per questionnaire type. Switching type or
// retaking always goes back through intro, so the "last 2 weeks" /
// "~2 minutes" / "not a diagnosis" framing is never skipped.
export default function QuestionnairePage() {
  const [type, setType] = useState('PHQ9')
  const [stage, setStage] = useState('intro')
  const [answers, setAnswers] = useState(Array(PHQ9_QUESTIONS.length).fill(null))
  const [result, setResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  const [history, setHistory] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [historyError, setHistoryError] = useState('')

  const questions = TYPES[type].questions

  const fetchHistory = async () => {
    setLoadingHistory(true)
    setHistoryError('')
    try {
      const { data } = await axiosClient.get('/questionnaire')
      setHistory(data)
    } catch {
      setHistoryError('Could not load your questionnaire history right now.')
    } finally {
      setLoadingHistory(false)
    }
  }

  useEffect(() => {
    fetchHistory()
  }, [])

  const handleTypeChange = (newType) => {
    setType(newType)
    setStage('intro')
    setAnswers(Array(TYPES[newType].questions.length).fill(null))
    setResult(null)
    setFormError('')
  }

  const handleAnswerChange = (index, value) => {
    setAnswers((prev) => {
      const next = [...prev]
      next[index] = value
      return next
    })
  }

  const handleRetake = () => {
    setStage('intro')
    setAnswers(Array(questions.length).fill(null))
    setResult(null)
    setFormError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    if (answers.some((a) => a === null)) {
      setFormError('Please answer every question before submitting.')
      return
    }

    setSubmitting(true)
    try {
      const { data } = await axiosClient.post('/questionnaire', {
        questionnaireType: type,
        answers,
      })
      setResult(data)
      setHistory((prev) => [data, ...prev])
      setStage('result')
    } catch (err) {
      setFormError(
        err.response?.data?.message || 'Could not submit the questionnaire. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const typeHistory = history.filter((item) => item.questionnaireType === type)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800 dark:text-night-text">
          Questionnaires
        </h1>
        <p className="mt-1 text-slate-500 dark:text-night-muted">
          PHQ-9 and GAD-7 are supportive screening tools, not a diagnosis.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {Object.entries(TYPES).map(([key, cfg]) => (
          <button
            key={key}
            type="button"
            onClick={() => handleTypeChange(key)}
            className={`min-h-[2.75rem] rounded-lg px-4 py-2 text-sm font-medium transition ${
              type === key
                ? 'bg-brand-500 text-white dark:bg-brand-400'
                : 'bg-brand-50 text-brand-700 hover:bg-brand-100 dark:bg-night-border dark:text-brand-300 dark:hover:bg-night-border'
            }`}
          >
            {cfg.label}
          </button>
        ))}
      </div>

      {stage === 'intro' && (
        <QuestionnaireIntro
          type={type}
          label={TYPES[type].label}
          onStart={() => setStage('form')}
        />
      )}

      {stage === 'form' && (
        <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)] sm:p-6">
          <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-slate-600 dark:bg-night-border/60 dark:text-night-muted">
            Over the last 2 weeks, how often have you been bothered by the following
            problems? Pick the option that best matches your experience for each one.
          </p>

          {formError && (
            <div className="mt-4 rounded-lg bg-rose-50 px-4 py-2.5 text-sm text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            {questions.map((question, index) => (
              <QuestionCard
                key={`${type}-${index}`}
                index={index}
                question={question}
                value={answers[index]}
                onChange={(value) => handleAnswerChange(index, value)}
              />
            ))}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-brand-500 py-3 font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-400 dark:hover:bg-brand-500 sm:w-auto sm:px-6 sm:py-2.5"
            >
              {submitting ? 'Submitting…' : `Submit ${TYPES[type].label}`}
            </button>
          </form>
        </div>
      )}

      {stage === 'result' && result && (
        <QuestionnaireResult result={result} label={TYPES[type].label} onRetake={handleRetake} />
      )}

      <div>
        <h2 className="text-lg font-semibold text-slate-800 dark:text-night-text">
          {TYPES[type].label} history
        </h2>

        {historyError && <p className="mt-2 text-sm text-rose-600 dark:text-rose-400">{historyError}</p>}

        {loadingHistory ? (
          <p className="mt-3 text-sm text-slate-400 dark:text-night-muted">Loading…</p>
        ) : (
          <div className="mt-3">
            <QuestionnaireHistorySection
              history={typeHistory}
              questionnaireType={type}
              label={TYPES[type].label}
            />
          </div>
        )}
      </div>
    </div>
  )
}
