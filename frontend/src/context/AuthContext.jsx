import { createContext, useContext, useEffect, useState } from 'react'
import axiosClient from '../api/axiosClient'
import { getUserProfile } from '../api/userClient'

const AuthContext = createContext(null)

const TOKEN_KEY = 'mindsense_token'
const USER_KEY = 'mindsense_user'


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

  
  const login = async (authResponse, profileHint = {}) => {
    const { token: newToken } = authResponse
    const decoded = decodeJwtPayload(newToken)

    
    localStorage.setItem(TOKEN_KEY, newToken)
    setToken(newToken)

    let profile = null
    try {
      profile = await getUserProfile()
    } catch {
      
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
