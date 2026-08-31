import { createContext, useContext, useEffect, useState } from 'react'
import axiosClient from '../api/axiosClient'
import { getUserProfile } from '../api/userClient'

const AuthContext = createContext(null)

const TOKEN_KEY = 'mindsense_token'
const USER_KEY = 'mindsense_user'

// Decodes a JWT payload without verifying the signature — good enough here
// since we only read the email/name for display, the backend still enforces
// real auth on every protected request.
function decodeJwtPayload(token) {
  try {
    const payload = token.split('.')[1]
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(decodeURIComponent(escape(json)))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(USER_KEY)
    return stored ? JSON.parse(stored) : null
  })

  useEffect(() => {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token)
    } else {
      localStorage.removeItem(TOKEN_KEY)
    }
  }, [token])

  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user))
    } else {
      localStorage.removeItem(USER_KEY)
    }
  }, [user])

  // Called after a successful /api/auth/login or /api/auth/register response.
  // The backend only returns { token, message } — we decode the token to
  // recover the email as an immediate fallback, then fetch the real profile
  // (GET /api/user/profile) to get everything else, role included. This is
  // now async: callers should `await login(...)` before navigating so the
  // role is already in state by the time a role-gated route renders.
  const login = async (authResponse, profileHint = {}) => {
    const { token: newToken } = authResponse
    const decoded = decodeJwtPayload(newToken)

    // Write the token to localStorage directly (not just via the sync
    // effect below) so axiosClient's request interceptor — which reads
    // straight from localStorage — picks it up immediately for the
    // profile fetch a few lines down. The effect only commits after this
    // render finishes, which would be too late for a call made from
    // inside this same function.
    localStorage.setItem(TOKEN_KEY, newToken)
    setToken(newToken)

    let profile = null
    try {
      profile = await getUserProfile()
    } catch {
      // Profile fetch failed — fall back to the JWT/profileHint data below
      // rather than blocking login entirely on a secondary request.
    }

    setUser({
      email: profile?.email ?? decoded?.sub ?? profileHint.email ?? null,
      firstName: profile?.firstName ?? profileHint.firstName ?? null,
      lastName: profile?.lastName ?? profileHint.lastName ?? null,
      role: profile?.role ?? null,
    })
  }

  const logout = () => {
    setToken(null)
    setUser(null)
  }

  const value = {
    token,
    user,
    isAuthenticated: Boolean(token),
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}

export { axiosClient }
