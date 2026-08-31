import axiosClient from './axiosClient'


export async function getUserProfile() {
  try {
    const { data } = await axiosClient.get('/user/profile')
    return data
  } catch (err) {
    console.warn(
      '[userClient] GET /user/profile failed — this endpoint is not built on the backend yet.',
      err
    )
    throw err
  }
}

export async function updateUserProfile(profile) {
  try {
    const { data } = await axiosClient.put('/user/profile', profile)
    return data
  } catch (err) {
    console.warn(
      '[userClient] PUT /user/profile failed — this endpoint is not built on the backend yet.',
      err
    )
    throw err
  }
}
