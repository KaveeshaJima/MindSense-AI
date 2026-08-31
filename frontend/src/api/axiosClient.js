import axios from 'axios'

// Backend base URL — Spring Boot runs on localhost:8082 (not the Spring default 8080)
const BASE_URL = 'http://localhost:8082/api'

const axiosClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})


const PUBLIC_AUTH_ENDPOINTS = [
  '/auth/register',
  '/auth/login',
  '/auth/verify-otp',
  '/auth/resend-otp',
]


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
