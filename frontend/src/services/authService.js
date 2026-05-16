import { apiClient, setAuthToken } from './api'

export const authService = {
  async login(credentials) {
    const data = await apiClient.post('/auth/login/', credentials)
    setAuthToken(data.token)
    return data.user
  },
  async register(payload) {
    const data = await apiClient.post('/auth/register/', payload)
    setAuthToken(data.token)
    return data.user
  },
  async logout() {
    try {
      await apiClient.post('/auth/logout/')
    } finally {
      setAuthToken(null)
    }
  },
  me() {
    return apiClient.get('/auth/me/')
  },
  updateProfile(payload) {
    return apiClient.patch('/auth/me/', payload)
  },
}
