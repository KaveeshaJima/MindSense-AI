import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useTheme } from '../context/ThemeContext'

// Categorical colors per source type — deliberately its own palette,
// distinct from RiskTrendChart's low/moderate/high severity colors, since
// this chart encodes *where* an alert came from, not *how severe* it was
// (same reasoning EmotionBreakdownChart uses for not reusing RiskBadge's
// colors).
const SOURCE_COLORS = {
  light: { JOURNAL: '#8aa4c2', CHAT: '#e2935f', QUESTIONNAIRE: '#b06b78' },
  dark: { JOURNAL: '#6f8bab', CHAT: '#cf8354', QUESTIONNAIRE: '#a05c6b' },
}

const LABELS = { JOURNAL: 'Journal', CHAT: 'Chat', QUESTIONNAIRE: 'Questionnaire' }

export default function AdminSourceTypeChart({ riskAlertsBySourceType }) {
  const { theme } = useTheme()
  const colors = SOURCE_COLORS[theme] ?? SOURCE_COLORS.light
  const tickColor = theme === 'dark' ? '#9bb0c7' : '#64748b'
  const map = riskAlertsBySourceType || {}

  const data = Object.keys(LABELS).map((key) => ({
    key,
    name: LABELS[key],
    count: map[key] ?? 0,
  }))

  const hasAnyData = data.some((d) => d.count > 0)

  if (!hasAnyData) {
    return (
      <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-brand-200 px-4 text-center text-sm text-slate-500 dark:border-night-border dark:text-night-muted">
        No risk alerts recorded yet.
      </div>
    )
  }

  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#1e3a5f' : '#d1dfea'} />
          <XAxis dataKey="name" tick={{ fontSize: 12, fill: tickColor }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: tickColor }} />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              borderColor: theme === 'dark' ? '#1e3a5f' : '#d1dfea',
              backgroundColor: theme === 'dark' ? '#16283d' : '#ffffff',
              color: theme === 'dark' ? '#e8eef5' : '#334155',
              fontSize: 13,
            }}
          />
          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.key} fill={colors[entry.key]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
