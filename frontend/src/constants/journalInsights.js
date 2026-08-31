

export const EMOTION_INSIGHTS = {
  neutral: {
    title: 'Steady Today',
    description: "Your entry doesn't show strong signs of emotional distress today.",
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


export const DISTRESS_LEVEL_CONTENT = {
  LOW: 'Your entry shows some normal daily stress, but there are no strong indicators of significant emotional distress.',
  MODERATE:
    'Your entry contains several signs of stress or emotional difficulty. Taking some time to manage these feelings may be helpful.',
  HIGH: 'Your entry contains several indicators of significant emotional distress. Consider reaching out to someone you trust or a qualified mental-health professional.',
}


export const EXTRA_SUPPORT_TEXT =
  'If these feelings continue, become stronger, or start affecting your sleep, work, relationships, or daily activities, consider speaking with a qualified mental-health professional or another trusted person.'
