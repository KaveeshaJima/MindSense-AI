import axios from 'axios'

// Backend base URL — Spring Boot runs on localhost:8082 (not the Spring default 8080)
const BASE_URL = 'http://localhost:8082/api'

const axiosClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Endpoints that must never carry an Authorization header — they're
// unauthenticated by design (SecurityConfig permits them via permitAll()).
// A stale/expired token left in localStorage from a previous session would
// otherwise get attached here and rejected by JwtAuthFilter with a 401
// before the request ever reaches permitAll() logic on the backend.
const PUBLIC_AUTH_ENDPOINTS = [
  '/auth/register',
  '/auth/login',
  '/auth/verify-otp',
  '/auth/resend-otp',
]

// Attach the JWT (if present) to every outgoing request, except the public
// auth endpoints above.
axiosClient.interceptors.request.use((config) => {
  const isPublicAuthEndpoint = PUBLIC_AUTH_ENDPOINTS.some((path) => config.url?.startsWith(path))

  if (!isPublicAuthEndpoint) {
    const token = localStorage.getItem('mindsense_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }

  return config
})

// If the backend ever responds 401 (expired/invalid token), clear the stored
// session so ProtectedRoute sends the user back to /login on next render.
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('mindsense_token')
      localStorage.removeItem('mindsense_user')
    }
    return Promise.reject(error)
  }
)

export default axiosClient
