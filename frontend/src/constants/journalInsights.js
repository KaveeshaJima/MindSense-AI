// Content templates for the richer journal-analysis display
// (JournalAnalysisInsight.jsx). Purely presentation content over fields
// the backend already returns (predictedLabel, riskLevel) — no new AI
// calls, no new data.
//
// Framing rule that applies to every string in this file: never
// diagnostic. "Your journal suggests..." / "you may be experiencing...",
// never "you have X." Matches the same non-diagnostic tone already used
// in the chatbot's safety prompt, QuestionnaireResult's severity
// interpretation, and the crisis panels.
//
// The model only ever produces these 4 labels (confirmed repeatedly this
// session, incl. the Week 5 fine-tuning / GoEmotions label mapping) — do
// not add entries for categories it doesn't actually output.

export const EMOTION_INSIGHTS = {
  neutral: {
    title: 'Steady Today',
    description: "Your entry doesn't show strong signs of emotional distress today.",
    // Deliberately affirming rather than a "try this" fix — a neutral
    // entry isn't a problem to solve, so this stays to one light item
    // instead of the 2-3 suggestions the other labels get.
    tryToday: [
      'Keep noticing how you’re feeling — regular check-ins like this one help you spot patterns early.',
    ],
    smallStep:
      'Keep up your regular check-ins — that consistency is what helps you notice changes early, good or hard.',
  },
  stress: {
    title: 'Stress & Pressure',
    description: 'Your journal suggests you may be feeling stretched or under pressure right now.',
    tryToday: [
      'Break one problem down into a single small step you can take today, rather than trying to solve everything at once.',
      'Try to protect your usual sleep routine, even if the day feels hectic.',
      'If this feeling continues, consider reaching out to someone you trust.',
    ],
    smallStep:
      'Choose one task to complete in the next 20–30 minutes instead of trying to solve everything today.',
  },
  anxiety: {
    title: 'Anxiety & Worry',
    description: 'Your journal contains signs of worry, uncertainty, and difficulty relaxing.',
    tryToday: [
      'Try a slow breathing exercise — inhale for 4 counts, hold for 7, exhale for 8.',
      'Write down one specific worry, then note one small action that’s actually within your control.',
    ],
    smallStep:
      'Try a few rounds of slow breathing: in for 4 counts, hold for 7, out for 8.',
  },
  depression: {
    title: 'Low Mood',
    description:
      'Your journal suggests you may be experiencing low mood or carrying a heavier emotional weight than usual.',
    tryToday: [
      'Do one small enjoyable activity today, even if you don’t feel like it at first — it doesn’t need to be big.',
      'Try not to isolate — a short message or call to someone you trust can help.',
    ],
    smallStep:
      'Pick one small, enjoyable thing to do today, even briefly — starting small is still starting.',
  },
}

// Independent of the emotion label — keyed by riskLevel exactly as the
// backend sends it (LOW / MODERATE / HIGH).
export const DISTRESS_LEVEL_CONTENT = {
  LOW: 'Your entry shows some normal daily stress, but there are no strong indicators of significant emotional distress.',
  MODERATE:
    'Your entry contains several signs of stress or emotional difficulty. Taking some time to manage these feelings may be helpful.',
  HIGH: 'Your entry contains several indicators of significant emotional distress. Consider reaching out to someone you trust or a qualified mental-health professional.',
}

// Shown only for MODERATE/HIGH — a separate, softer nudge toward
// professional support in general, distinct from EmergencyContactCard
// (which is this specific user's saved contact, HIGH-only, opt-in only).
// Both can appear together for a HIGH-risk opted-in user; they serve
// different purposes and aren't meant to be merged.
export const EXTRA_SUPPORT_TEXT =
  'If these feelings continue, become stronger, or start affecting your sleep, work, relationships, or daily activities, consider speaking with a qualified mental-health professional or another trusted person.'
