import axiosClient from './axiosClient'



const ALLOWED_RANGES = [7, 30, 90]

export async function getAnalytics(days = 30) {
  const safeDays = ALLOWED_RANGES.includes(days) ? days : 30
  const { data } = await axiosClient.get('/analytics', { params: { days: safeDays } })
  return data
}
