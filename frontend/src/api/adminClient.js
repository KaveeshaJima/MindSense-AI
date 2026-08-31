import axiosClient from './axiosClient'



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


export async function deleteAdminUser(userId) {
  await axiosClient.delete(`/admin/users/${userId}`)
}
