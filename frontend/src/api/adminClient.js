import axiosClient from './axiosClient'

// Thin service module for the admin endpoints, following the same
// "one client per resource" pattern as analyticsClient.js / userClient.js.
// The real authorization boundary is the backend's
// .requestMatchers("/api/admin/**").hasRole("ADMIN") rule — this client
// adds no special handling beyond what the shared axios instance already
// does (JWT attach, 401 clears session).

const ALLOWED_RANGES = [7, 30, 90]

export async function getAdminStats() {
  const { data } = await axiosClient.get('/admin/stats')
  return data
}

export async function getAdminUsers() {
  const { data } = await axiosClient.get('/admin/users')
  return data
}

export async function getAdminRiskAlerts(days = 30) {
  const safeDays = ALLOWED_RANGES.includes(days) ? days : 30
  const { data } = await axiosClient.get('/admin/risk-alerts', { params: { days: safeDays } })
  return data
}

// Permanently deletes a USER-role account and all of their associated data.
// Irreversible — the backend enforces the self-delete/admin-delete guards
// server-side regardless of what the UI already hides, so this call can
// still come back with a 4xx if those are violated; callers should surface
// err.response?.data?.message rather than assuming success.
export async function deleteAdminUser(userId) {
  await axiosClient.delete(`/admin/users/${userId}`)
}
