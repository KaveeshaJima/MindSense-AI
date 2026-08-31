import axiosClient from './axiosClient'

// Thin service module for the analytics endpoint, following the same
// "one client per resource" pattern as userClient.js. Reuses the shared
// axios instance so the JWT interceptor / baseURL / 401 handling defined
// there apply automatically — no duplicated setup here.

const ALLOWED_RANGES = [7, 30, 90]

export async function getAnalytics(days = 30) {
  const safeDays = ALLOWED_RANGES.includes(days) ? days : 30
  const { data } = await axiosClient.get('/analytics', { params: { days: safeDays } })
  return data
}
