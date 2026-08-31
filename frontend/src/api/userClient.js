import axiosClient from './axiosClient'

// Thin service module for the user-profile endpoints, following the same
// "one client per resource" pattern as axiosClient.js. Reuses the shared
// axios instance so the JWT interceptor / baseURL / 401 handling defined
// there apply automatically — no duplicated setup here.
//
// NOTE: these endpoints (GET/PUT /api/user/profile) do not exist on the
// backend yet as of this writing (Week 4 frontend polish pass). The naming
// below matches what's planned so this file is a clean drop-in once the
// Spring Boot side adds the User entity fields (dateOfBirth, gender,
// emergencyContactName, emergencyContactPhone, bio) and the controller.
// Until then, calls will 404/fail — callers should handle that gracefully.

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
