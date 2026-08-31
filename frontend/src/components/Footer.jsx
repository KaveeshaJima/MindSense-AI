import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { CHATBOT_DISCLAIMER_TEXT, CRISIS_HELPLINE_TEXT } from '../constants/support'


const CURRENT_YEAR = new Date().getFullYear()

const AUTHENTICATED_QUICK_LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/journal', label: 'Journal' },
  { to: '/chat', label: 'Chat' },
]

export default function Footer() {
  const { isAuthenticated } = useAuth()

  return (
    <footer className="mt-10 border-t border-brand-100 bg-brand-50/60 dark:border-night-border dark:bg-night-surface/40">
      <div className="mx-auto max-w-6xl space-y-5 px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          {/* Brand + disclaimer */}
          <div className="max-w-sm">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500 text-xs font-bold text-white dark:bg-brand-400">
                M
              </span>
              <span className="text-sm font-semibold text-slate-800 dark:text-night-text">
                MindSense AI
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-night-muted">
              {CHATBOT_DISCLAIMER_TEXT}
            </p>
          </div>

          {/* Quick links */}
          <nav className="flex flex-col gap-1.5 text-sm sm:items-end">
            <NavLink
              to="/terms"
              className="text-slate-500 transition hover:text-brand-600 dark:text-night-muted dark:hover:text-brand-300"
            >
              Terms & Conditions
            </NavLink>
            {isAuthenticated &&
              AUTHENTICATED_QUICK_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className="text-slate-500 transition hover:text-brand-600 dark:text-night-muted dark:hover:text-brand-300"
                >
                  {link.label}
                </NavLink>
              ))}
          </nav>
        </div>

        {}
        <div className="border-t border-brand-100 pt-4 dark:border-night-border">
          <p className="text-xs text-brand-700 dark:text-night-muted">
            If you're in crisis, please reach out — {CRISIS_HELPLINE_TEXT}
          </p>
        </div>

        <p className="text-xs text-slate-400 dark:text-night-muted">
          © {CURRENT_YEAR} MindSense AI
        </p>
      </div>
    </footer>
  )
}
