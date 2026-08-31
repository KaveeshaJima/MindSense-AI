import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useTheme } from '../context/ThemeContext'

// Same emerald/orange/red families RiskBadge.jsx uses for low/medium/high,
// so a risk level means the same color everywhere in the app.
const RISK_COLORS = {
  light: {
    low: '#10b981',
    moderate: '#f97316',
    high: '#dc2626',
    grid: '#d1dfea',
    axis: '#64748b',
    tooltipBg: '#ffffff',
    tooltipBorder: '#d1dfea',
    tooltipText: '#334155',
  },
  dark: {
    low: '#34d399',
    moderate: '#fb923c',
    high: '#f87171',
    grid: '#1e3a5f',
    axis: '#9bb0c7',
    tooltipBg: '#16283d',
    tooltipBorder: '#1e3a5f',
    tooltipText: '#e8eef5',
  },
}

function formatAxisLabel(value) {
  if (!value) return ''
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

export default function RiskTrendChart({ riskTrend = [] }) {
  const { theme } = useTheme()
  const colors = RISK_COLORS[theme] ?? RISK_COLORS.light

  const hasAnyData = riskTrend.some((d) => d.low + d.moderate + d.high > 0)

  const data = riskTrend.map((point) => ({
    ...point,
    label: formatAxisLabel(point.date),
  }))

  if (data.length === 0 || !hasAnyData) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-brand-200 px-4 text-center text-sm text-slate-400 dark:border-night-border dark:text-night-muted">
        No risk signals for this period — that's a good thing.
      </div>
    )
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: colors.axis }} interval="preserveStartEnd" />
          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: colors.axis }} />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              borderColor: colors.tooltipBorder,
              backgroundColor: colors.tooltipBg,
              color: colors.tooltipText,
              fontSize: 13,
            }}
            labelStyle={{ color: colors.tooltipText }}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: colors.axis }} />
          <Bar dataKey="low" stackId="risk" name="Low" fill={colors.low} radius={[0, 0, 0, 0]} />
          <Bar dataKey="moderate" stackId="risk" name="Moderate" fill={colors.moderate} />
          <Bar dataKey="high" stackId="risk" name="High" fill={colors.high} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
