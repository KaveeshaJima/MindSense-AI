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

// Consumes the backend-aggregated analytics.moodTrend array
// ({ date, averageMoodScore }, one point per day that has a log) rather
// than the raw per-check-in points MoodChart.jsx renders. Kept as a
// separate component (MoodChart.jsx is untouched and still works, just no
// longer wired into DashboardPage) since the data shape and the "one
// point per day" semantics are genuinely different from a raw log list.

function formatAxisLabel(value) {
  if (!value) return ''
  // date arrives as "YYYY-MM-DD" (LocalDate, no time component)
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

function formatFullDate(value) {
  if (!value) return ''
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    dateStyle: 'medium',
  })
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

export default function MoodTrendChart({ moodTrend = [] }) {
  const { theme } = useTheme()
  const colors = PALETTE[theme] ?? PALETTE.light

  const data = moodTrend.map((point) => ({
    ...point,
    label: formatAxisLabel(point.date),
    fullDate: formatFullDate(point.date),
  }))

  if (data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-2xl border border-dashed border-brand-200 text-center text-sm text-slate-500 dark:border-night-border dark:text-night-muted">
        No mood data for this period — log a check-in to see your trend here.
      </div>
    )
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: colors.axis }} />
          <YAxis domain={[1, 10]} tick={{ fontSize: 12, fill: colors.axis }} />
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
            formatter={(value) => [Number(value).toFixed(1), 'Avg. mood']}
          />
          <Line
            type="monotone"
            dataKey="averageMoodScore"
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
