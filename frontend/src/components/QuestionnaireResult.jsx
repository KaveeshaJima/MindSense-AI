import { Link } from 'react-router-dom'
import RiskBadge from './RiskBadge'
import EmergencyContactCard from './EmergencyContactCard'
import {
  MAX_SCORE,
  getInterpretation,
  getRecommendation,
  getSeverityTier,
} from '../constants/severityInterpretation'
import { CRISIS_HELPLINE_TEXT, QUESTIONNAIRE_DISCLAIMER_TEXT } from '../constants/support'

export default function QuestionnaireResult({ result, label, onRetake }) {
  const { questionnaireType, totalScore, severityLevel } = result
  const maxScore = MAX_SCORE[questionnaireType]
  const interpretation = getInterpretation(questionnaireType, severityLevel)
  const recommendation = getRecommendation(severityLevel)
  const tier = getSeverityTier(severityLevel)

  return (
    <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(107,140,174,0.35)] dark:border-night-border dark:bg-night-surface dark:shadow-[0_4px_20px_-4px_rgba(15,27,46,0.6)] sm:p-6">
      <h2 className="text-lg font-semibold text-slate-800 dark:text-night-text">
        Your {label} result
      </h2>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <div>
          <span className="text-3xl font-semibold text-slate-800 dark:text-night-text">
            {totalScore}
          </span>
          <span className="text-lg text-slate-400 dark:text-night-muted"> / {maxScore}</span>
        </div>
        <RiskBadge level={severityLevel} />
      </div>

      {interpretation && (
        <p className="mt-3 text-sm text-slate-600 dark:text-night-muted">
          <strong className="text-slate-700 dark:text-night-text">
            {severityLevel} ({interpretation.range}):
          </strong>{' '}
          {interpretation.description}
        </p>
      )}

      <div
        className={`mt-4 rounded-xl px-4 py-3 text-sm ${
          tier === 'high'
            ? 'border border-brand-200 bg-brand-50 text-brand-800 dark:border-night-border dark:bg-night-surface dark:text-night-text'
            : 'bg-brand-50 text-slate-600 dark:bg-night-border/60 dark:text-night-muted'
        }`}
      >
        {tier === 'high' && <p className="font-medium">💙 You're not alone</p>}
        <p className={tier === 'high' ? 'mt-1' : ''}>{recommendation}</p>
        {tier === 'high' && <p className="mt-2 font-semibold">{CRISIS_HELPLINE_TEXT}</p>}
      </div>

      {tier === 'high' && (
        <div className="mt-3">
          <EmergencyContactCard
            contactName={result.emergencyContactName}
            contactPhone={result.emergencyContactPhone}
          />
        </div>
      )}

      {(tier === 'moderate' || tier === 'high') && (
        <Link
          to="/chat"
          className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-brand-500 py-3 font-medium text-white transition hover:bg-brand-600 dark:bg-brand-400 dark:hover:bg-brand-500 sm:w-auto sm:px-6 sm:py-2.5"
        >
          Go to Chat
        </Link>
      )}

      <p className="mt-4 text-xs italic text-slate-400 dark:text-night-muted">
        {QUESTIONNAIRE_DISCLAIMER_TEXT}
      </p>

      <button
        type="button"
        onClick={onRetake}
        className="mt-4 text-sm font-medium text-brand-600 underline-offset-2 hover:underline dark:text-brand-300"
      >
        Take this again
      </button>
    </div>
  )
}
