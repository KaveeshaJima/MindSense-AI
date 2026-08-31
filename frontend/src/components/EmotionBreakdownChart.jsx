import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { useTheme } from '../context/ThemeContext'

// Calm, non-alarming colors per emotion — deliberately not a red/amber/
// green "warning" gradient, since this is a wellness dashboard, not an
// incident monitor. Kept as its own palette rather than reusing
// RiskBadge's colors, because this chart encodes *emotion label*
// (neutral/stress/anxiety/depression), a different axis of meaning from
// RiskTrendChart's *risk level* (low/moderate/high) — reusing the same
// colors for both would visually imply a 1:1 mapping that doesn't exist
// (e.g. "anxiety" isn't always MODERATE risk).
const EMOTION_COLORS = {
  light: {
    neutral: '#8aa4c2',
    stress: '#e8b76a',
    anxiety: '#e2935f',
    depression: '#b06b78',
  },
  dark: {
    neutral: '#6f8bab',
    stress: '#d9a75c',
    anxiety: '#cf8354',
    depression: '#a05c6b',
  },
}

const LABEL_TEXT = {
  neutral: 'Neutral',
  stress: 'Stress',
  anxiety: 'Anxiety',
  depression: 'Depression',
}

export default function EmotionBreakdownChart({ emotionBreakdown = [] }) {
  const { theme } = useTheme()
  const colors = EMOTION_COLORS[theme] ?? EMOTION_COLORS.light

  const data = emotionBreakdown
    .filter((entry) => entry.count > 0)
    .map((entry) => ({
      key: entry.label,
      name: LABEL_TEXT[entry.label] || entry.label,
      value: entry.count,
    }))

  if (data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-2xl border border-dashed border-brand-200 px-4 text-center text-sm text-slate-500 dark:border-night-border dark:text-night-muted">
        Not enough data yet — write a few journal entries to see your emotional patterns.
      </div>
    )
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={45}
            outerRadius={75}
            paddingAngle={2}
          >
            {data.map((entry) => (
              <Cell key={entry.key} fill={colors[entry.key] || colors.neutral} stroke="none" />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              borderColor: theme === 'dark' ? '#1e3a5f' : '#d1dfea',
              backgroundColor: theme === 'dark' ? '#16283d' : '#ffffff',
              color: theme === 'dark' ? '#e8eef5' : '#334155',
              fontSize: 13,
            }}
            formatter={(value, name) => [value, name]}
          />
          <Legend
            wrapperStyle={{
              fontSize: 12,
              color: theme === 'dark' ? '#9bb0c7' : '#64748b',
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
