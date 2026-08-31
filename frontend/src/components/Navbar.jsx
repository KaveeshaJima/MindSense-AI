import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const navLinkClasses = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-brand-100 text-brand-700 dark:bg-night-border dark:text-brand-300'
      : 'text-slate-600 hover:bg-brand-50 hover:text-brand-600 dark:text-night-muted dark:hover:bg-night-surface dark:hover:text-brand-300'
  }`

const mobileNavLinkClasses = ({ isActive }) =>
  `block rounded-lg px-3 py-3 text-base font-medium transition ${
    isActive
      ? 'bg-brand-100 text-brand-700 dark:bg-night-border dark:text-brand-300'
      : 'text-slate-600 hover:bg-brand-50 hover:text-brand-600 dark:text-night-muted dark:hover:bg-night-surface dark:hover:text-brand-300'
  }`

const LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/journal', label: 'Journal' },
  { to: '/questionnaire', label: 'Questionnaire' },
  { to: '/chat', label: 'Chat' },
  { to: '/profile', label: 'Profile' },
  { to: '/settings', label: 'Settings' },
]

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    setMenuOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  // Admin link is entirely conditional on role, so a non-admin user never
  // sees it at all — not just blocked-on-click. Regular users must never
  // even receive this link in the rendered DOM.
  const links = user?.role === 'ADMIN' ? [...LINKS, { to: '/admin', label: 'Admin' }] : LINKS

  return (
    <header className="sticky top-0 z-10 border-b border-brand-100 bg-white/90 backdrop-blur dark:border-night-border dark:bg-night-bg/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-sm font-bold text-white dark:bg-brand-400">
            M
          </span>
          <span className="text-lg font-semibold text-slate-800 dark:text-night-text">
            MindSense AI
          </span>
        </div>

        {isAuthenticated && (
          <nav className="hidden items-center gap-1 md:flex">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} className={navLinkClasses}>
                {link.label}
              </NavLink>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              {user?.firstName && (
                <span className="hidden text-sm text-slate-500 dark:text-night-muted md:inline">
                  Hi, {user.firstName}
                </span>
              )}
              <button
                onClick={handleLogout}
                className="hidden rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-night-border dark:text-night-muted dark:hover:border-rose-800 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 md:inline-block"
              >
                Logout
              </button>
              <button
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Toggle menu"
                aria-expanded={menuOpen}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-brand-50 dark:border-night-border dark:text-night-muted dark:hover:bg-night-surface md:hidden"
              >
                {menuOpen ? (
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </>
          ) : (
            <NavLink to="/login" className={navLinkClasses}>
              Sign in
            </NavLink>
          )}
        </div>
      </div>

      {isAuthenticated && menuOpen && (
        <nav className="space-y-1 border-t border-brand-50 px-4 py-3 dark:border-night-border md:hidden">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={mobileNavLinkClasses}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
          <button
            onClick={handleLogout}
            className="block w-full rounded-lg px-3 py-3 text-left text-base font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
          >
            Logout
          </button>
        </nav>
      )}
    </header>
  )
}
