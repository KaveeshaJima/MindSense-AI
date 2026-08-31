

export const MAX_SCORE = {
  PHQ9: 27,
  GAD7: 21,
}

export const SEVERITY_INTERPRETATION = {
  PHQ9: {
    minimal: {
      range: '0–4',
      description: 'Very few or no depressive symptoms.',
    },
    mild: {
      range: '5–9',
      description:
        'Some depressive symptoms are present, but they are relatively low in severity.',
    },
    moderate: {
      range: '10–14',
      description: 'A noticeable level of depressive symptoms that may affect daily life.',
    },
    'moderately severe': {
      range: '15–19',
      description:
        'Many or stronger depressive symptoms, with potentially significant impact on daily functioning.',
    },
    severe: {
      range: '20–27',
      description:
        'A very high level of depressive symptoms and significant difficulty may be present.',
    },
  },
  GAD7: {
    minimal: {
      range: '0–4',
      description: 'Very few or no anxiety symptoms.',
    },
    mild: {
      range: '5–9',
      description:
        'Some anxiety symptoms are present, but they are relatively low in severity.',
    },
    moderate: {
      range: '10–14',
      description: 'A noticeable level of anxiety symptoms that may affect daily life.',
    },
    severe: {
      range: '15–21',
      description:
        'A very high level of anxiety symptoms and significant difficulty may be present.',
    },
  },
}


const LOW_TIER_RECOMMENDATION =
  'Keep checking in with yourself. Journaling or tracking your mood regularly can help you notice patterns early.'

const MODERATE_TIER_RECOMMENDATION =
  "Consider talking to someone you trust, or exploring MindSense AI's chatbot for support. If these feelings persist, speaking with a professional can help."

const HIGH_TIER_RECOMMENDATION =
  "What you're experiencing sounds significant. Please consider reaching out to a mental health professional, and know that support is available."

export function getSeverityTier(severityLevel) {
  const key = severityLevel?.toString().toLowerCase()
  if (key === 'moderately severe' || key === 'severe') return 'high'
  if (key === 'moderate') return 'moderate'
  return 'low' // minimal, mild, or an unrecognized value — default to the gentlest tone
}

export function getRecommendation(severityLevel) {
  const tier = getSeverityTier(severityLevel)
  if (tier === 'high') return HIGH_TIER_RECOMMENDATION
  if (tier === 'moderate') return MODERATE_TIER_RECOMMENDATION
  return LOW_TIER_RECOMMENDATION
}

export function getInterpretation(questionnaireType, severityLevel) {
  const key = severityLevel?.toString().toLowerCase()
  return SEVERITY_INTERPRETATION[questionnaireType]?.[key] || null
}
