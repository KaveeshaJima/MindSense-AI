// Colored circle avatar showing initials — no image upload in this phase.
const COLORS = [
  'bg-brand-500 dark:bg-brand-400',
  'bg-emerald-500 dark:bg-emerald-500',
  'bg-orange-500 dark:bg-orange-500',
]

function colorFor(seed) {
  if (!seed) return COLORS[0]
  const code = seed.charCodeAt(0) || 0
  return COLORS[code % COLORS.length]
}

export default function Avatar({ firstName, lastName, size = 'lg' }) {
  const initials = `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.toUpperCase() || '?'
  const sizeClasses = size === 'lg' ? 'h-20 w-20 text-2xl' : 'h-10 w-10 text-sm'

  return (
    <div
      className={`flex ${sizeClasses} shrink-0 items-center justify-center rounded-full font-semibold text-white ${colorFor(
        firstName
      )}`}
      aria-hidden="true"
    >
      {initials}
    </div>
  )
}
