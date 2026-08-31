import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useTheme } from '../context/ThemeContext'
import { MAX_SCORE } from '../constants/severityInterpretation'

// Mirrors MoodTrendChart.jsx's styling conventions so the two "trend over
// time" charts in the app read as the same visual language.

function formatAxisLabel(value) {
  if (!value) return ''
  return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

function formatFullDate(value) {
  if (!value) return ''
  return new Date(value).toLocaleDateString(undefined, { dateStyle: 'medium' })
}

const PALETTE = {
  light: {
    grid: '#d1dfea',
    axis: '#64748b',
    line: '#587599',
    tooltipBg: '#ffffff',
    tooltipBorder: '#d1dfea',
    tooltipText: '#334155',
  },
  dark: {
    grid: '#1e3a5f',
    axis: '#9bb0c7',
    line: '#aec3d6',
    tooltipBg: '#16283d',
    tooltipBorder: '#1e3a5f',
    tooltipText: '#e8eef5',
  },
}

export default function QuestionnaireTrendChart({ history, questionnaireType }) {
  const { theme } = useTheme()
  const colors = PALETTE[theme] ?? PALETTE.light
  const maxScore = MAX_SCORE[questionnaireType]

  // Backend/history array is newest-first (same convention as mood/journal
  // history elsewhere) — chart reads left-to-right chronologically.
  const chronological = [...history].reverse()
  const data = chronological.map((item) => ({
    ...item,
    label: formatAxisLabel(item.submittedAt),
    fullDate: formatFullDate(item.submittedAt),
  }))

  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: colors.axis }} />
          <YAxis domain={[0, maxScore]} tick={{ fontSize: 12, fill: colors.axis }} />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              borderColor: colors.tooltipBorder,
              backgroundColor: colors.tooltipBg,
              color: colors.tooltipText,
              fontSize: 13,
            }}
            labelStyle={{ color: colors.tooltipText }}
            labelFormatter={(_, payload) => {
              const full = payload?.[0]?.payload?.fullDate
              return full ? `Date: ${full}` : ''
            }}
            formatter={(value) => [`${value} / ${maxScore}`, 'Score']}
          />
          <Line
            type="monotone"
            dataKey="totalScore"
            stroke={colors.line}
            strokeWidth={2.5}
            dot={{ r: 3, fill: colors.line }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
