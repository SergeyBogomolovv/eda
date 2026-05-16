import { apiClient } from './api'

export const orderService = {
  create(payload) {
    return apiClient.post('/orders/', payload)
  },
  list() {
    return apiClient.get('/orders/')
  },
  detail(id) {
    return apiClient.get(`/orders/${id}/`)
  },
  cancel(id) {
    return apiClient.post(`/orders/${id}/cancel/`)
  },
  simulateStep(id) {
    return apiClient.post(`/orders/${id}/simulate-step/`)
  },
}
